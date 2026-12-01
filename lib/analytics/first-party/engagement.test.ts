// @vitest-environment jsdom
/**
 * MM171: section dwell, heatmap clicks and data-track interactions, checked against the
 * analytics service's closed contract (internal/ingest/engagement.go).
 */
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { ACTIONS, LABEL, SECTION_ID, VALUE } from "./shared";

/** The server's checks, restated (engagement.go): off-contract means rejected. */
function onContract(name: string, p: Record<string, unknown>): string {
  const keys = Object.keys(p);
  const allowed: Record<string, string[]> = {
    section_dwell: ["sections", "order", "deepest", "page_height_px", "viewport_bucket"],
    heatmap_click: ["section", "x", "y", "viewport_bucket", "label", "rage"],
    ui_interaction: ["name", "action", "value"],
  };
  for (const k of keys) if (!allowed[name].includes(k)) return `unknown ${k}`;
  const bucket = (v: unknown) => ["sm", "md", "lg"].includes(v as string);
  if (name === "section_dwell") {
    const s = p.sections as Record<string, number>;
    const ids = Object.keys(s);
    if (!ids.length || ids.length > 40) return "sections size";
    for (const id of ids) if (!SECTION_ID.test(id) || !Number.isInteger(s[id]) || s[id] < 0 || s[id] > 3_600_000) return "section";
    if (!SECTION_ID.test(p.deepest as string)) return "deepest";
    if (!Number.isInteger(p.page_height_px) || (p.page_height_px as number) < 0) return "height";
    if (!bucket(p.viewport_bucket)) return "bucket";
    const order = p.order as string[] | undefined;
    if (order && (new Set(order).size !== order.length || order.some((id) => !(id in s)))) return "order";
  }
  if (name === "heatmap_click") {
    if (!SECTION_ID.test(p.section as string)) return "section";
    for (const a of ["x", "y"]) if (typeof p[a] !== "number" || (p[a] as number) < 0 || (p[a] as number) > 1) return a;
    if (!bucket(p.viewport_bucket)) return "bucket";
    if (!LABEL.test(p.label as string)) return "label";
    if ("rage" in p && typeof p.rage !== "boolean") return "rage";
  }
  if (name === "ui_interaction") {
    if (!LABEL.test(p.name as string)) return "name";
    if (!ACTIONS.includes(p.action as never)) return "action";
    if ("value" in p && !VALUE.test(p.value as string)) return "value";
  }
  return "";
}

type Tracked = [string, Record<string, unknown>];
let tracked: Tracked[] = [];

let generation = 0;

async function setup(html: string) {
  vi.resetModules();
  tracked = [];
  document.body.innerHTML = html;
  // Each test's module instance records only while it is the current one: instances started
  // by earlier tests still listen on this jsdom window.
  const mine = ++generation;
  const rec = (t: Tracked) => void (mine === generation && tracked.push(t));
  vi.doMock("./client", async (orig) => {
    const real = await orig<typeof import("./client")>();
    return {
      ...real,
      track: (name: string, props: Record<string, unknown>) => rec([name, props]),
      interact: (name: string, action: string, value?: string) => rec(["ui_interaction", value ? { name, action, value } : { name, action }]),
    };
  });
  return import("./engagement");
}

class NoopObserver {
  observe() {}
  disconnect() {}
}

beforeEach(() => {
  vi.useFakeTimers();
  vi.stubGlobal("IntersectionObserver", NoopObserver);
  // web-vitals is not under test here.
  vi.doMock("web-vitals/attribution", () => ({ onCLS() {}, onFCP() {}, onINP() {}, onLCP() {}, onTTFB() {} }));
  Object.defineProperty(window, "innerWidth", { configurable: true, value: 390 });
  Object.defineProperty(window, "innerHeight", { configurable: true, value: 800 });
});
afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
  vi.doUnmock("./client");
  vi.doUnmock("web-vitals/attribution");
});

describe("heatmap clicks", () => {
  it("positions a click as fractions of its section, labelled by data-track", async () => {
    const m = await setup(`<section data-section="hero"><a data-track="cta.hero:email" href="#">x</a></section>`);
    const sec = document.querySelector("section")!;
    sec.getBoundingClientRect = () => ({ left: 100, top: 200, width: 400, height: 200 }) as DOMRect;
    const p = m.clickProps(document.querySelector("a")!, 200, 250, false);
    expect(p).toEqual({ section: "hero", x: 0.25, y: 0.25, viewport_bucket: "sm", label: "cta.hero:email" });
    expect(onContract("heatmap_click", p)).toBe("");
  });

  it("clamps to 0-1 and falls back to body, tag:role and other; never text or URLs", async () => {
    const m = await setup(`<div><button role="tab">Секретный текст</button><span id="s">hello@example.com</span><a href="https://x.test/?q=1">link</a></div>`);
    const p = m.clickProps(document.querySelector("button")!, -50, 99999, true);
    expect(p).toMatchObject({ section: "body", label: "button:tab", rage: true });
    expect(p.x).toBeGreaterThanOrEqual(0);
    expect(p.y).toBeLessThanOrEqual(1);
    expect(onContract("heatmap_click", p)).toBe("");
    expect(m.labelFor(document.getElementById("s"))).toBe("span");
    expect(m.labelFor(document.querySelector("a"))).toBe("a");
    expect(m.labelFor(null)).toBe("other");
  });

  it("rage: the third click within 600 ms and 24 px", async () => {
    const m = await setup("");
    expect(m.isRage(0, 10, 10)).toBe(false);
    expect(m.isRage(200, 15, 12)).toBe(false);
    expect(m.isRage(400, 12, 18)).toBe(true);
    expect(m.isRage(1500, 12, 18)).toBe(false);
    expect(m.isRage(1600, 200, 200)).toBe(false);
  });

  it("a real click is tracked once as heatmap_click and once as ui_interaction", async () => {
    const m = await setup(`<section data-section="hero"><button data-track="resume.pdf">PDF</button><button data-track="nav.theme" aria-pressed="false">t</button><select data-track="voice.language"></select></section>`);
    m.startEngagement();
    const [pdf, theme] = document.querySelectorAll("button");
    pdf.dispatchEvent(new MouseEvent("click", { bubbles: true, button: 0, detail: 1, clientX: 5, clientY: 5 }));
    theme.dispatchEvent(new MouseEvent("click", { bubbles: true, button: 0, detail: 1, clientX: 5, clientY: 5 }));
    document.querySelector("select")!.dispatchEvent(new MouseEvent("click", { bubbles: true, button: 0, detail: 1 }));
    // A keyboard activation (detail 0) has no position: no heatmap click, still an interaction.
    pdf.dispatchEvent(new MouseEvent("click", { bubbles: true, button: 0, detail: 0 }));
    const heat = tracked.filter(([n]) => n === "heatmap_click");
    const ui = tracked.filter(([n]) => n === "ui_interaction").map(([, p]) => p);
    expect(heat.map(([, p]) => p.label)).toEqual(["resume.pdf", "nav.theme", "voice.language"]);
    expect(ui).toEqual([
      { name: "resume.pdf", action: "click" },
      { name: "nav.theme", action: "toggle" },
      { name: "resume.pdf", action: "click" },
    ]);
    for (const [n, p] of tracked) expect(onContract(n, p)).toBe("");
  });

  it("data-track-hover reports the first mouse hover per page only", async () => {
    const m = await setup(`<div data-track="marquee.tech" data-track-hover="pause"><span>x</span></div>`);
    m.startEngagement();
    const span = document.querySelector("span")!;
    for (let i = 0; i < 3; i++) span.dispatchEvent(new PointerEvent("pointerover", { bubbles: true, pointerType: "mouse" }));
    span.dispatchEvent(new PointerEvent("pointerover", { bubbles: true, pointerType: "touch" }));
    expect(tracked).toEqual([["ui_interaction", { name: "marquee.tech", action: "pause" }]]);
  });
});

describe("section dwell", () => {
  it("counts visible, active time per section and sends one capped, ordered map at leave", async () => {
    const m = await setup(`<section data-section="hero"></section><section data-section="work"></section><nav data-section="nav" data-dwell="off"></nav>`);
    const observers: Array<(e: Partial<IntersectionObserverEntry>[]) => void> = [];
    vi.stubGlobal(
      "IntersectionObserver",
      class {
        constructor(cb: (e: Partial<IntersectionObserverEntry>[]) => void) {
          observers.push(cb);
        }
        observe() {}
        disconnect() {}
      }
    );
    vi.spyOn(document, "visibilityState", "get").mockReturnValue("visible");
    const [hero, work, nav] = document.querySelectorAll("[data-section]");
    m.startEngagement();
    const see = (el: Element, ratio: number) =>
      observers.at(-1)!([{ target: el, isIntersecting: ratio > 0, intersectionRatio: ratio, intersectionRect: { height: ratio * 300 } as DOMRect }]);
    see(hero, 1);
    see(nav, 1);
    window.dispatchEvent(new Event("keydown"));
    vi.advanceTimersByTime(3000);
    see(hero, 0.2);
    see(work, 0.6);
    vi.advanceTimersByTime(2000);
    const p = m.dwellProps()!;
    expect(p.sections).toEqual({ hero: 3000, work: 2000 });
    expect(p.order).toEqual(["hero", "work"]);
    expect(p.deepest).toBe("work");
    expect(p.viewport_bucket).toBe("sm");
    expect(onContract("section_dwell", p)).toBe("");
    vi.unstubAllGlobals();
  });

  it("stops counting 30 s after the last input, and sends nothing when no section has time", async () => {
    const m = await setup(`<section data-section="hero"></section>`);
    let cb: ((e: Partial<IntersectionObserverEntry>[]) => void) | undefined;
    vi.stubGlobal(
      "IntersectionObserver",
      class {
        constructor(c: typeof cb) {
          cb = c;
        }
        observe() {}
        disconnect() {}
      }
    );
    vi.spyOn(document, "visibilityState", "get").mockReturnValue("visible");
    expect(m.dwellProps()).toBeNull();
    m.startEngagement();
    cb!([{ target: document.querySelector("section")!, isIntersecting: true, intersectionRatio: 1, intersectionRect: { height: 300 } as DOMRect }]);
    vi.advanceTimersByTime(60_000);
    // lastInputAt is the module's load time: 30 s of credit, then nothing.
    expect((m.dwellProps()!.sections as Record<string, number>).hero).toBeLessThanOrEqual(31_000);
    vi.unstubAllGlobals();
  });
});
