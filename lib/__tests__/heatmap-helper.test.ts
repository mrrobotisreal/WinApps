// @vitest-environment jsdom
/**
 * MM172: the admin heatmap preview. The helper answers only inside a frame with `?heatmap=1`,
 * only to the admin origin, with every valid `[data-section]` box in document coordinates; and
 * while a page is that preview the first-party client sends and stores nothing.
 */
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { isAllowedParentOrigin, isHeatmapPreview, resetHeatmapPreviewForTests } from "@/lib/heatmap/preview";
import { PING_MESSAGE, SECTIONS_MESSAGE, measureSections, startHeatmapHelper } from "@/lib/heatmap/helper";

const ADMIN = "https://admin.media-manipulator.com";

const setUrl = (search: string) => window.history.replaceState(null, "", `/projects/sumrak${search}`);

function framed(post: ReturnType<typeof vi.fn>) {
  const parent = { postMessage: post } as unknown as Window;
  vi.spyOn(window, "parent", "get").mockReturnValue(parent);
  return parent;
}

function box(el: Element, r: { left: number; top: number; width: number; height: number }) {
  (el as HTMLElement).getBoundingClientRect = () =>
    ({ ...r, right: r.left + r.width, bottom: r.top + r.height, x: r.left, y: r.top, toJSON: () => r }) as DOMRect;
}

beforeEach(() => {
  resetHeatmapPreviewForTests();
  document.body.innerHTML = "";
  localStorage.clear();
});
afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
  setUrl("");
});

describe("isHeatmapPreview", () => {
  it("needs both the flag and a parent frame", () => {
    setUrl("?heatmap=1");
    expect(isHeatmapPreview()).toBe(false);
    resetHeatmapPreviewForTests();
    framed(vi.fn());
    setUrl("");
    expect(isHeatmapPreview()).toBe(false);
    resetHeatmapPreviewForTests();
    setUrl("?heatmap=1");
    expect(isHeatmapPreview()).toBe(true);
  });

  it("allows only the admin origin outside next dev", () => {
    expect(isAllowedParentOrigin(ADMIN)).toBe(true);
    expect(isAllowedParentOrigin("http://localhost:3172")).toBe(false);
    expect(isAllowedParentOrigin("https://admin.media-manipulator.com.evil.io")).toBe(false);
  });
});

describe("helper", () => {
  it("measures valid visible sections in document coordinates", () => {
    document.body.innerHTML = '<section data-section="hero"></section><section data-section="Bad"></section><section data-section="gallery"></section>';
    const [hero, bad, gallery] = Array.from(document.querySelectorAll("[data-section]"));
    box(hero, { left: 0, top: -50, width: 1440, height: 700 });
    box(bad, { left: 0, top: 0, width: 10, height: 10 });
    box(gallery, { left: 0, top: 0, width: 0, height: 0 });
    vi.spyOn(window, "scrollY", "get").mockReturnValue(50);
    expect(measureSections()).toEqual([{ id: "hero", x: 0, y: 0, w: 1440, h: 700 }]);
  });

  it("posts to the admin origin and answers its pings only", () => {
    const post = vi.fn();
    const parent = framed(post);
    vi.spyOn(document, "referrer", "get").mockReturnValue(`${ADMIN}/pages/~`);
    document.body.innerHTML = '<section data-section="hero"></section>';
    box(document.querySelector("section")!, { left: 0, top: 0, width: 390, height: 500 });
    const stop = startHeatmapHelper();
    expect(post).toHaveBeenCalledTimes(1);
    expect(post.mock.calls[0][1]).toBe(ADMIN);
    expect(post.mock.calls[0][0]).toMatchObject({ type: SECTIONS_MESSAGE, rects: [{ id: "hero", x: 0, y: 0, w: 390, h: 500 }] });
    window.dispatchEvent(new MessageEvent("message", { data: { type: PING_MESSAGE }, origin: "https://evil.io", source: parent }));
    expect(post).toHaveBeenCalledTimes(1);
    window.dispatchEvent(new MessageEvent("message", { data: { type: PING_MESSAGE }, origin: ADMIN, source: parent }));
    expect(post).toHaveBeenCalledTimes(2);
    stop();
  });

  it("stays silent for any other parent", () => {
    const post = vi.fn();
    framed(post);
    vi.spyOn(document, "referrer", "get").mockReturnValue("https://evil.io/");
    startHeatmapHelper()();
    expect(post).not.toHaveBeenCalled();
  });
});

describe("first-party client inside the preview", () => {
  it("makes no request, stores nothing and stays pending", async () => {
    framed(vi.fn());
    setUrl("?heatmap=1");
    vi.resetModules();
    vi.stubEnv("NEXT_PUBLIC_ANALYTICS_WRITE_KEY", "wk_test");
    vi.stubEnv("NEXT_PUBLIC_ANALYTICS_BASE_URL", "https://analytics.test");
    const fetchSpy = vi.fn(async () => new Response("{}"));
    vi.stubGlobal("fetch", fetchSpy);
    const beacon = vi.fn(() => true);
    Object.defineProperty(navigator, "sendBeacon", { configurable: true, value: beacon });
    const c = await import("@/lib/analytics/first-party/client");
    c.initAnalytics();
    c.pageView("/projects/sumrak");
    c.track("ui_interaction", { name: "resume", action: "click" });
    await new Promise((r) => setTimeout(r, 10));
    expect(c.getConsent()).toBe("pending");
    expect(c.isBarOpen()).toBe(false);
    expect(fetchSpy).not.toHaveBeenCalled();
    expect(beacon).not.toHaveBeenCalled();
    expect(Object.keys(localStorage)).toEqual([]);
  });
});
