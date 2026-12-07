/**
 * MM171: WinApps' first-party analytics client, a slim port of media-manipulator-ui's SDK
 * (lib/analytics transport, queue, session, identity, engagement; lib/consent regions and
 * audit). It reports to the Media Manipulator analytics service; the server stamps
 * property='winapps' from the write key (NEXT_PUBLIC_ANALYTICS_WRITE_KEY) and from the
 * Origin for the keyless /v1/count and /v1/consent. The contract is the service's
 * docs/EVENT_CATALOG.md and internal/ingest; this module never invents a field.
 *
 * Consent (ticket MM171 decision 4):
 *  - `pending`  until the stored choice or GET /v1/consent/region answers. Nothing is sent.
 *  - `ask`      an opt-in region (anything but `us`; `unknown` counts) with no choice yet: the
 *               bar shows, each page sends only the cookieless POST /v1/count, nothing is stored.
 *  - `denied`   the visitor said no: /v1/count only, the choice is the one thing stored.
 *  - `granted`  said yes, or the US (implied notice, recorded once): a visitor id in
 *               localStorage, 30-minute sessions, the outbox, page_view/page_leave and, after
 *               idle, the engagement chunk (section dwell, heatmap clicks, interactions, vitals).
 *  - `off`      not on winapps.io and no NEXT_PUBLIC_ANALYTICS_BASE_URL (local dev, previews):
 *               no first-party network at all, and PostHog behaves as before.
 * Pre-consent events are not buffered: on Allow the current page gets its page_view then.
 *
 * No write key means capture is a silent no-op; consent, the bar and /v1/count still work.
 * Every call is fail-safe: nothing here throws into a React effect or handler.
 */
import { LABEL, isAction, toValue, type Action } from "./shared";
import { isHeatmapPreview } from "@/lib/heatmap/preview";

export type Props = Record<string, unknown>;
export type Ctx = { url?: string; pathname?: string; page_type?: string };
export type Consent = "pending" | "off" | "ask" | "granted" | "denied";
type Ev = {
  insert_id: string;
  event_name: string;
  event_ts: string;
  visitor_id: string;
  session_id: string;
  context: Ctx;
  properties?: Props;
};
type Session = { id: string; last: number; utm?: Record<string, string> };

const KEY = process.env.NEXT_PUBLIC_ANALYTICS_WRITE_KEY || "";
const BASE = (process.env.NEXT_PUBLIC_ANALYTICS_BASE_URL || "https://analytics.media-manipulator.com").replace(/\/$/, "");
/** Bump when the bar's words change; the server keeps it with each consent record. */
export const BANNER_VERSION = "wa-1";
export const POLICY_VERSION = "2026-12-01";

const CONSENT = "wa.consent";
const VID = "wa.a.vid";
const SES = "wa.a.session";
const OB = "wa.a.ob.";
const IDLE_MS = 30 * 60 * 1000;
const DAY_MS = 864e5;

const has = typeof window !== "undefined";

export function uuid(): string {
  try {
    return crypto.randomUUID();
  } catch {
    const b = crypto.getRandomValues(new Uint8Array(16));
    b[6] = (b[6] & 15) | 64;
    b[8] = (b[8] & 63) | 128;
    const h = [...b].map((x) => x.toString(16).padStart(2, "0")).join("");
    return `${h.slice(0, 8)}-${h.slice(8, 12)}-${h.slice(12, 16)}-${h.slice(16, 20)}-${h.slice(20)}`;
  }
}

const ls = {
  get: (k: string) => {
    try {
      return localStorage.getItem(k);
    } catch {
      return null;
    }
  },
  set: (k: string, v: string) => {
    try {
      localStorage.setItem(k, v);
    } catch {}
  },
  del: (k: string) => {
    try {
      localStorage.removeItem(k);
    } catch {}
  },
  keys: () => {
    try {
      return Object.keys(localStorage);
    } catch {
      return [] as string[];
    }
  },
};
const json = <T>(raw: string | null): T | null => {
  try {
    return raw ? (JSON.parse(raw) as T) : null;
  } catch {
    return null;
  }
};

/* ---- state ---------------------------------------------------------------- */

let consent: Consent = "pending";
let barOpen = false;
let focusBar = false;
let region = "unknown";
let country = "";
let started = false;
let visitor = "";
let newVisitor = false;
let queue: Ev[] = [];
let timer: ReturnType<typeof setTimeout> | undefined;
let backoff = 0;
let tab = "";
let page: (Ctx & { path: string }) | null = null;
let pvPath = "";
let sentInitial = false;
let counted = "";
let lastExplicit = 0;
/** The pathname of the document's hard load: where web vitals are measured. */
export const landingPath = (() => {
  try {
    return new URL((performance.getEntriesByType("navigation")[0] as PerformanceNavigationTiming).name).pathname;
  } catch {
    return has ? location.pathname : "/";
  }
})();
/** Last pointer/key/wheel/scroll input, for "active" time (here 5 s, the dwell chunk 30 s). */
let lastInput = Date.now();
export const lastInputAt = () => lastInput;
let seg = { start: Date.now(), active: 0, visible: 0, leaves: 0 };
let maxScroll = 0;
const subs = new Set<() => void>();
const leaveHooks: Array<(ctx: Ctx) => void> = [];
const pageHooks: Array<() => void> = [];

const emit = () => subs.forEach((f) => f());
export const subscribe = (f: () => void) => (subs.add(f), () => void subs.delete(f));
export const getConsent = () => consent;
export const isBarOpen = () => barOpen;
/** Read once by the bar: true when it was opened by a person (focus moves into it). */
export const takeFocusBar = () => [focusBar, (focusBar = false)][0];
/** Storage is allowed (the redirect pages' own visit marker uses this). */
export const canStore = () => consent === "granted" || consent === "off";
export const onLeave = (f: (ctx: Ctx) => void) => void leaveHooks.push(f);
export const onPage = (f: () => void) => void pageHooks.push(f);
export const pageContext = (): Ctx => (page ? { url: page.url, pathname: page.pathname, page_type: page.page_type } : {});

/** winapps.io (or an explicit analytics base, for local verification) talks to the service. */
const networked = () =>
  has && (/(^|\.)winapps\.io$/.test(location.hostname) || !!process.env.NEXT_PUBLIC_ANALYTICS_BASE_URL);

/** A route family for page_type (a vocabulary, not a CHECK; the count endpoint keys on it). */
export function pageType(path: string): string {
  const top = path.split("/")[1] || "";
  if (!top) return "home";
  if (/privacy|terms/.test(path)) return "legal";
  if (top === "projects") return path.split("/").length > 2 ? "project" : "projects";
  return ["about", "blog", "contact", "portfolio", "download", "redirects"].includes(top) ? top : "other";
}

/* ---- device and attribution context (sent once per batch) ------------------ */

function batchContext(): Props {
  const ua = navigator.userAgent;
  const w = innerWidth;
  const b = ([
    ["Edge", /Edg\/(\d+)/],
    ["Opera", /OPR\/(\d+)/],
    ["Samsung Internet", /SamsungBrowser\/(\d+)/],
    ["Firefox", /Firefox\/(\d+)/],
    ["Chrome", /Chrome\/(\d+)/],
    ["Safari", /Version\/(\d+).*Safari/],
  ] as const).find(([, re]) => re.test(ua));
  const os = /Windows NT/.test(ua)
    ? "Windows"
    : /iPhone|iPod/.test(ua)
      ? "iOS"
      : /iPad/.test(ua) || (/Mac OS X/.test(ua) && navigator.maxTouchPoints > 1)
        ? "iPadOS"
        : /Android/.test(ua)
          ? "Android"
          : /Mac OS X/.test(ua)
            ? "macOS"
            : /CrOS/.test(ua)
              ? "ChromeOS"
              : /Linux/.test(ua)
                ? "Linux"
                : "other";
  const ctx: Props = {
    referrer: document.referrer || undefined,
    utm: json<Session>(ls.get(SES))?.utm,
    device_type: w < 768 ? "mobile" : w < 1024 ? "tablet" : "desktop",
    browser: b ? b[0] : "other",
    browser_version: b ? ua.match(b[1])?.[1] : undefined,
    os,
    viewport_width: w,
    viewport_height: innerHeight,
    locale: navigator.language,
    timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
    connection_type: (navigator as { connection?: { effectiveType?: string } }).connection?.effectiveType,
  };
  return ctx;
}

/* ---- identity and sessions (only ever reached with consent) ----------------- */

function session(): string {
  const now = Date.now();
  let s = json<Session>(ls.get(SES));
  if (!s?.id || now - s.last > IDLE_MS) {
    const q = new URLSearchParams(location.search);
    const utm: Record<string, string> = {};
    for (const k of ["source", "medium", "campaign", "term", "content"]) {
      const v = q.get(`utm_${k}`)?.trim();
      if (v) utm[k] = v.slice(0, 128);
    }
    s = { id: uuid(), last: now, utm: Object.keys(utm).length ? utm : undefined };
    // The landing: which page the session entered on (the sessionizer prefers this event).
    queue.push(raw("session_start", s.id, { entry_pathname: page?.pathname ?? location.pathname, is_first_session_guess: newVisitor }));
    newVisitor = false;
    persist();
    schedule();
  }
  s.last = now;
  ls.set(SES, JSON.stringify(s));
  return s.id;
}

function raw(name: string, sid: string, properties?: Props, context = pageContext()): Ev {
  return { insert_id: uuid(), event_name: name, event_ts: new Date().toISOString(), visitor_id: visitor, session_id: sid, context, properties };
}

/* ---- queue, outbox, transport --------------------------------------------- */

/** Queue one event. A no-op without consent or without a write key. */
export function track(name: string, properties?: Props, context?: Ctx): void {
  if (consent !== "granted" || !KEY || !has || !networked()) return;
  try {
    const sid = session();
    queue.push(raw(name, sid, properties, context));
    // A bounded outbox: past 500 the oldest go (a day offline is the only way to get here).
    if (queue.length > 500) queue.splice(0, queue.length - 500);
    persist();
    // Late events (CLS and INP report as the page is hidden) go at once, by beacon.
    if (document.visibilityState === "hidden") beacon();
    else schedule();
  } catch {}
}

function persist() {
  if (consent !== "granted" || !tab) return;
  if (queue.length) ls.set(OB + tab, JSON.stringify(queue));
  else ls.del(OB + tab);
}

/** Adopt outboxes left by closed tabs; a double delivery is deduped on insert_id. */
function adopt() {
  for (const k of ls.keys()) {
    if (!k.startsWith(OB) || k === OB + tab) continue;
    const old = json<Ev[]>(ls.get(k)) ?? [];
    ls.del(k);
    queue.push(...old.filter((e) => e?.insert_id && e.event_name && Date.now() - Date.parse(e.event_ts) < DAY_MS));
  }
}

function schedule(ms = 2000) {
  if (!timer && queue.length) timer = setTimeout(flush, ms);
}

/** Up to 50 events and ~48 KB: under the 64 KB keepalive/beacon quota and the server's 100. */
function take(): Ev[] {
  let bytes = 0;
  let n = 0;
  while (n < queue.length && n < 50) {
    bytes += JSON.stringify(queue[n]).length;
    if (n && bytes > 48000) break;
    n++;
  }
  const batch = queue.splice(0, n);
  persist();
  return batch;
}

const body = (events: Ev[]) =>
  JSON.stringify({
    write_key: KEY,
    sent_at: new Date().toISOString(),
    sdk: { name: "winapps-web", version: "1.0.0" },
    context: batchContext(),
    events,
  });
const CAPTURE = `${BASE}/v1/capture`;
const post = (b: string) =>
  fetch(CAPTURE, {
    method: "POST",
    keepalive: true,
    credentials: "omit",
    headers: { "Content-Type": "application/json", "X-MM-Write-Key": KEY },
    body: b,
  });

/** One batch over keepalive fetch; 429/5xx/network go back to the queue with backoff, other 4xx drop. */
export async function flush(): Promise<void> {
  timer = undefined;
  if (!queue.length) return;
  const batch = take();
  let status = 0;
  try {
    status = (await post(body(batch))).status;
  } catch {}
  if (status === 0 || status === 429 || status >= 500) {
    queue.unshift(...batch);
    persist();
    backoff = Math.min(backoff + 1, 5);
  } else backoff = 0;
  schedule(2000 * 2 ** backoff);
}

/** Teardown: everything goes by sendBeacon (text/plain, no preflight; the key rides in the body). */
function beacon() {
  if (timer) clearTimeout(timer);
  timer = undefined;
  while (queue.length) {
    const b = body(take());
    let ok = false;
    try {
      ok = navigator.sendBeacon(CAPTURE, new Blob([b], { type: "text/plain;charset=UTF-8" }));
    } catch {}
    if (!ok) post(b).catch(() => {});
  }
}

/* ---- the page lifecycle ----------------------------------------------------- */

function tick() {
  if (document.visibilityState !== "visible") return;
  seg.visible += 1000;
  if (document.hasFocus() && Date.now() - lastInput <= 5000) seg.active += 1000;
}

function scrolled() {
  const doc = document.documentElement;
  const max = doc.scrollHeight - innerHeight;
  maxScroll = Math.max(maxScroll, max <= 0 ? 100 : Math.min(100, Math.round((scrollY / max) * 100)));
}

let touched = 0;
function input() {
  const now = Date.now();
  lastInput = now;
  // Keep a reader's session alive (throttled: one storage write per 5 s).
  if (consent === "granted" && now - touched > 5000) {
    touched = now;
    try {
      session();
    } catch {}
  }
}

/**
 * Close the current page segment: page_leave (and the dwell chunk's section_dwell) with the
 * page's own context. Runs on a route change and whenever the tab is hidden; a later segment
 * of the same page (the visitor came back) is sent only when it has a second of visible time.
 */
function leave() {
  if (consent !== "granted" || !page) return;
  if (seg.leaves && seg.visible < 1000) return;
  const ctx = pageContext();
  track("page_leave", { active_ms: seg.active, visible_ms: seg.visible, duration_ms: Date.now() - seg.start, max_scroll_pct: maxScroll, slice: true }, ctx);
  leaveHooks.forEach((f) => {
    try {
      f(ctx);
    } catch {}
  });
  seg = { start: Date.now(), active: 0, visible: 0, leaves: seg.leaves + 1 };
}

function view() {
  if (!page) return;
  if (consent === "granted" && pvPath !== page.path) {
    pvPath = page.path;
    track("page_view", { page_title: document.title, is_initial: !sentInitial });
    sentInitial = true;
  } else if ((consent === "ask" || consent === "denied") && counted !== page.path && networked()) {
    // The identifier-free floor: pathname and route family, nothing else.
    counted = page.path;
    send("/v1/count", { kind: "page_view", pathname: page.path, page_type: page.page_type });
  }
}

/** A route rendered (the provider calls this on every pathname). */
export function pageView(path: string): void {
  if (!has || page?.path === path) return;
  leave();
  page = { path, pathname: path, url: location.origin + path + location.search, page_type: pageType(path) };
  seg = { start: Date.now(), active: 0, visible: 0, leaves: 0 };
  maxScroll = 0;
  if (started) scrolled();
  pageHooks.forEach((f) => f());
  // The first view goes at once (a bounce must still count); later ones wait a frame for the
  // new document.title.
  if (sentInitial) requestAnimationFrame(view);
  else view();
}

/** An interaction with a `data-track` name (or a mapped lib/analytics call). */
export function interact(name: string, action: Action, value?: string): void {
  lastExplicit = Date.now();
  if (!LABEL.test(name) || !isAction(action)) return;
  const v = toValue(value);
  track("ui_interaction", v ? { name, action, value: v } : { name, action });
}
/** True right after an explicit interaction: the click listener then skips its own. */
export const justInteracted = () => Date.now() - lastExplicit < 150;

/* ---- consent ------------------------------------------------------------------ */

function send(path: string, payload: Props) {
  try {
    const b = JSON.stringify(payload);
    if (navigator.sendBeacon?.(BASE + path, new Blob([b], { type: "text/plain;charset=UTF-8" }))) return;
    fetch(BASE + path, { method: "POST", keepalive: true, credentials: "omit", body: b }).catch(() => {});
  } catch {}
}

function afterIdle(f: () => void) {
  const w = window as Window & { requestIdleCallback?: (cb: () => void, o?: { timeout: number }) => number };
  if (w.requestIdleCallback) w.requestIdleCallback(f, { timeout: 3000 });
  else setTimeout(f, 300);
}

function start() {
  consent = "granted";
  tab ||= uuid().slice(0, 8);
  visitor = ls.get(VID) || "";
  if (!/^[0-9a-f-]{36}$/.test(visitor)) {
    visitor = uuid();
    newVisitor = true;
    ls.set(VID, visitor);
  }
  adopt();
  persist();
  if (!started) {
    started = true;
    for (const t of ["pointerdown", "keydown", "wheel", "touchstart", "scroll"]) addEventListener(t, input, { passive: true });
    addEventListener("scroll", scrolled, { passive: true });
    setInterval(tick, 1000);
    const hide = () => {
      leave();
      beacon();
    };
    addEventListener("pagehide", hide);
    document.addEventListener("visibilitychange", () => document.visibilityState === "hidden" && hide());
    addEventListener("online", () => schedule(0));
    scrolled();
    // Dwell, heatmap clicks, data-track interactions and web vitals: their own chunk, after idle.
    afterIdle(() => void import("./engagement").then((m) => m.startEngagement()).catch(() => {}));
  }
  schedule();
}

/** Record a choice: stored in localStorage, posted to /v1/consent, applied at once. */
export function choose(allow: boolean, mechanism: "banner" | "preferences" | "implied_notice" = "banner"): void {
  const prev = json<{ a: string }>(ls.get(CONSENT))?.a;
  const action = !prev ? (allow ? "granted" : "denied") : prev === "granted" ? (allow ? "updated" : "withdrawn") : allow ? "granted" : "updated";
  ls.set(CONSENT, JSON.stringify({ a: allow ? "granted" : "denied", m: mechanism, at: Date.now() }));
  barOpen = false;
  if (allow) start();
  else {
    // Withdrawn: forget the visitor and drop anything unsent.
    queue = [];
    for (const k of ls.keys()) if (k.startsWith("wa.a.")) ls.del(k);
    visitor = "";
    consent = "denied";
  }
  if (networked())
    send("/v1/consent", {
      visitor_id: visitor || undefined,
      occurred_at: new Date().toISOString(),
      region_group: region,
      country_code: country || undefined,
      mechanism,
      action,
      analytics: allow,
      advertising: null,
      gpc_present: (navigator as { globalPrivacyControl?: boolean }).globalPrivacyControl === true,
      banner_version: BANNER_VERSION,
      policy_version: POLICY_VERSION,
    });
  view();
  emit();
}

/** "Privacy choices": show the bar again, with focus in it. */
export function reopen(): void {
  barOpen = focusBar = true;
  emit();
}
export function closeBar(): void {
  barOpen = false;
  emit();
}

let inited = false;
/** Resolve consent once per document: the stored choice, else the region. */
export function initAnalytics(): void {
  if (inited || !has) return;
  // MM172: the admin's framed heatmap preview is not a visit. Consent stays `pending`: no
  // region lookup, no count, no capture, no bar, and PostHog never loads.
  if (isHeatmapPreview()) return;
  inited = true;
  const stored = json<{ a: string }>(ls.get(CONSENT))?.a;
  if (stored === "granted" || stored === "denied") {
    if (stored === "granted") start();
    else consent = "denied";
    view();
    emit();
    return;
  }
  if (!networked()) {
    consent = "off";
    emit();
    return;
  }
  const ctl = new AbortController();
  const t = setTimeout(() => ctl.abort(), 3000);
  fetch(`${BASE}/v1/consent/region`, { credentials: "omit", signal: ctl.signal })
    .then((r) => (r.ok ? r.json() : {}))
    .catch(() => ({}))
    .then((d: { region_group?: string; country_code?: string }) => {
      clearTimeout(t);
      region = ["gdpr", "us", "other"].includes(d.region_group ?? "") ? d.region_group! : "unknown";
      country = d.country_code ?? "";
      // Only the US is notice-and-opt-out; `unknown` (a failed lookup) asks, like everywhere else.
      if (region === "us") return choose(true, "implied_notice");
      consent = "ask";
      barOpen = true;
      view();
      emit();
    });
}
