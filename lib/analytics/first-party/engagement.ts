/**
 * MM171: the engagement half of the WinApps SDK, in its own chunk. The client imports it after
 * idle and only once analytics consent is granted. Four measurements, each in the analytics
 * service's closed contract (internal/ingest/engagement.go; docs/EVENT_CATALOG.md, MM169):
 *
 *  - section_dwell  one per page leave: ms per `[data-section]`, counted while the tab is
 *                   visible, the section is ≥ 50% on screen (or fills ≥ 50% of the viewport)
 *                   and the visitor gave input in the last 30 s. `data-dwell="off"` opts out
 *                   (the sticky nav, fixed overlays).
 *  - heatmap_click  every primary pointer click (drags > 8 px and keyboard clicks have no
 *                   position and are skipped): the nearest section, x/y as fractions of its box,
 *                   the viewport bucket and the element's label (data-track, else tag:role,
 *                   else `other`; never text, URLs or input values). Rage: 3 within 600 ms and 24 px.
 *  - ui_interaction a click on a `[data-track]` element, unless the component already reported it
 *                   (form fields, media and `data-track-auto="off"` report their own); and the
 *                   first mouse hover per page of a `[data-track-hover]` element (marquee pause, lens).
 *  - web_vital      LCP, INP, CLS, FCP and TTFB via `web-vitals/attribution`, a further lazy chunk.
 */
import { interact, justInteracted, landingPath, lastInputAt, onLeave, onPage, track, type Ctx } from "./client";
import { LABEL, SECTION_ID, isAction, viewportBucket } from "./shared";

type Sec = { el: Element; id: string; order: number; on: boolean };

let secs: Sec[] = [];
let ms: Record<string, number> = {};
let seen: Record<string, number> = {};
let deepest = -1;
let deepestId = "";
let height = 0;
let io: IntersectionObserver | null = null;
let hovered = new WeakSet<Element>();

/** Re-read the page's sections (after a route change the DOM is a new page). */
function scan() {
  io?.disconnect();
  io = new IntersectionObserver(
    (entries) => {
      for (const e of entries) {
        const s = secs.find((x) => x.el === e.target);
        if (!s) continue;
        const vh = innerHeight || 1;
        s.on = e.isIntersecting && (e.intersectionRatio >= 0.5 || e.intersectionRect.height >= vh * 0.5);
        if (e.isIntersecting && s.order > deepest) {
          deepest = s.order;
          deepestId = s.id;
        }
      }
    },
    { threshold: [0, 0.25, 0.5, 0.75, 1] }
  );
  const els = [...document.querySelectorAll("[data-section]")];
  secs = els
    .map((el, order) => ({ el, id: el.getAttribute("data-section") ?? "", order, on: false }))
    .filter((s) => SECTION_ID.test(s.id) && s.el.getAttribute("data-dwell") !== "off");
  secs.forEach((s) => io!.observe(s.el));
}

function tick() {
  height = document.documentElement.scrollHeight;
  if (document.visibilityState !== "visible" || Date.now() - lastInputAt() > 30_000) return;
  for (const s of secs) {
    if (!s.on) continue;
    ms[s.id] = (ms[s.id] ?? 0) + 1000;
    seen[s.id] ??= s.order;
  }
}

/** The page segment ended: one section_dwell, skipped when no section has time. */
export function dwellProps(): Record<string, unknown> | null {
  const ids = Object.keys(ms)
    .filter((id) => ms[id] > 0)
    .sort((a, b) => ms[b] - ms[a])
    .slice(0, 40);
  if (!ids.length) return null;
  const sections: Record<string, number> = {};
  for (const id of ids) sections[id] = Math.min(3_600_000, Math.round(ms[id] / 100) * 100);
  return {
    sections,
    order: ids.sort((a, b) => seen[a] - seen[b]),
    deepest: deepestId || ids[ids.length - 1],
    page_height_px: Math.max(0, Math.min(1_000_000, Math.round(height || document.documentElement.scrollHeight))),
    viewport_bucket: viewportBucket(innerWidth),
  };
}

function leave(ctx: Ctx) {
  const props = dwellProps();
  if (props) track("section_dwell", props, ctx);
  ms = {};
  seen = {};
}

/* ---- heatmap ----------------------------------------------------------------- */

const FIELDS = "a,button,input,select,textarea,summary,label,[role]";

/** The element's stable label: data-track, else tag:role, else `other`. */
export function labelFor(target: Element | null): string {
  const tracked = target?.closest("[data-track]")?.getAttribute("data-track") ?? "";
  if (LABEL.test(tracked)) return tracked;
  const el = target?.closest(FIELDS) ?? target;
  if (!el) return "other";
  const role = el.getAttribute("role");
  const label = el.tagName.toLowerCase() + (role ? `:${role.toLowerCase()}` : "");
  return LABEL.test(label) ? label : "other";
}

const clamp = (n: number) => Math.round(Math.min(1, Math.max(0, Number.isFinite(n) ? n : 0)) * 1000) / 1000;

/** heatmap_click props for a click at client (x, y) on target. */
export function clickProps(target: Element, x: number, y: number, rage: boolean): Record<string, unknown> {
  const sec = target.closest("[data-section]");
  const id = sec?.getAttribute("data-section") ?? "";
  let fx: number;
  let fy: number;
  if (sec && SECTION_ID.test(id)) {
    const r = sec.getBoundingClientRect();
    fx = (x - r.left) / (r.width || 1);
    fy = (y - r.top) / (r.height || 1);
  } else {
    const d = document.documentElement;
    fx = (x + scrollX) / (d.scrollWidth || 1);
    fy = (y + scrollY) / (d.scrollHeight || 1);
  }
  const props: Record<string, unknown> = {
    section: sec && SECTION_ID.test(id) ? id : "body",
    x: clamp(fx),
    y: clamp(fy),
    viewport_bucket: viewportBucket(innerWidth),
    label: labelFor(target),
  };
  if (rage) props.rage = true;
  return props;
}

let down = { x: 0, y: 0 };
let recent: Array<{ t: number; x: number; y: number }> = [];

/** Three or more clicks within 600 ms inside a 24 px radius. */
export function isRage(t: number, x: number, y: number): boolean {
  recent = recent.filter((c) => t - c.t <= 600);
  recent.push({ t, x, y });
  return recent.filter((c) => Math.hypot(c.x - x, c.y - y) <= 24).length >= 3;
}

function onClickCapture(e: MouseEvent) {
  if (e.button !== 0 || e.detail === 0 || !(e.target instanceof Element)) return;
  if (Math.hypot(e.clientX - down.x, e.clientY - down.y) > 8) return;
  track("heatmap_click", clickProps(e.target, e.clientX, e.clientY, isRage(e.timeStamp, e.clientX, e.clientY)));
}

/** Bubble phase on window: after React's handlers, so a component's own report wins. */
function onClick(e: MouseEvent) {
  if (!(e.target instanceof Element) || justInteracted()) return;
  const el = e.target.closest("[data-track]");
  // Form fields and media report their own changes (data-track-auto="off" marks the rest).
  if (!el || el.matches("input,select,textarea,option,video,audio") || el.getAttribute("data-track-auto") === "off") return;
  const name = el.getAttribute("data-track") ?? "";
  const action = el.getAttribute("data-track-action") || (el.hasAttribute("aria-pressed") ? "toggle" : "click");
  if (isAction(action)) interact(name, action, el.getAttribute("data-track-value") ?? undefined);
}

function onHover(e: PointerEvent) {
  if (e.pointerType === "touch" || !(e.target instanceof Element)) return;
  const el = e.target.closest("[data-track-hover]");
  if (!el || hovered.has(el)) return;
  hovered.add(el);
  const action = el.getAttribute("data-track-hover") || "hover";
  if (isAction(action)) interact(el.getAttribute("data-track") ?? "", action);
}

/* ---- web vitals ---------------------------------------------------------------- */

function vitals() {
  import("web-vitals/attribution")
    .then(({ onCLS, onFCP, onINP, onLCP, onTTFB }) => {
      const nav = (performance.getEntriesByType("navigation")[0] as PerformanceNavigationTiming | undefined)?.type || "unknown";
      const send = (m: import("web-vitals/attribution").MetricWithAttribution) => {
        const a = m.attribution as { target?: string; interactionTarget?: string; largestShiftTarget?: string };
        const target = a.target ?? a.interactionTarget ?? a.largestShiftTarget;
        track("web_vital", {
          metric: m.name,
          value: Math.round(m.value * 100) / 100,
          rating: m.rating,
          navigation_type: nav,
          pathname: landingPath,
          ...(["LCP", "INP", "CLS"].includes(m.name) ? { debug_target: (target || "(not set)").slice(0, 512) } : {}),
        });
      };
      onCLS(send);
      onINP(send);
      onLCP(send);
      onFCP(send);
      onTTFB(send);
    })
    .catch(() => {});
}

let running = false;
export function startEngagement(): void {
  if (running) return;
  running = true;
  scan();
  onPage(() => {
    hovered = new WeakSet();
    deepest = -1;
    deepestId = "";
    scan();
    // Late-mounting sections (dynamic islands) join on a second look.
    setTimeout(scan, 600);
  });
  onLeave(leave);
  setInterval(tick, 1000);
  addEventListener("pointerdown", (e) => (down = { x: e.clientX, y: e.clientY }), { capture: true, passive: true });
  addEventListener("click", onClickCapture, { capture: true, passive: true });
  addEventListener("click", onClick, { passive: true });
  addEventListener("pointerover", onHover, { passive: true });
  vitals();
}
