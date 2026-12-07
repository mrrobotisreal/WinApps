// @vitest-environment jsdom
/**
 * MM171: the first-party client's consent states, outbox and beacon, against the analytics
 * service's contract (media-manipulator-analytics internal/handlers/{capture,count,consent}.go).
 */
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

type Call = { url: string; body: Record<string, unknown>; via: "fetch" | "beacon" };
let calls: Call[] = [];
let region = "gdpr";
let pending: Promise<unknown>[] = [];

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/;

async function load(opts: { key?: string } = {}) {
  vi.resetModules();
  vi.stubEnv("NEXT_PUBLIC_ANALYTICS_WRITE_KEY", opts.key ?? "wk_test");
  vi.stubEnv("NEXT_PUBLIC_ANALYTICS_BASE_URL", "https://analytics.test");
  return import("./client");
}

const flushMicro = async () => {
  await new Promise((r) => setTimeout(r, 0));
  await Promise.all(pending);
};
const bodies = (path: string) => calls.filter((c) => c.url.endsWith(path)).map((c) => c.body);
const events = () => bodies("/v1/capture").flatMap((b) => b.events as Array<Record<string, unknown>>);

beforeEach(() => {
  calls = [];
  pending = [];
  localStorage.clear();
  sessionStorage.clear();
  vi.stubGlobal(
    "fetch",
    vi.fn(async (url: string, init?: RequestInit) => {
      if (url.endsWith("/v1/consent/region")) return new Response(JSON.stringify({ region_group: region, country_code: region === "us" ? "US" : "DE" }));
      calls.push({ url, body: JSON.parse(String(init?.body)), via: "fetch" });
      return new Response("{}", { status: 202 });
    })
  );
  Object.defineProperty(navigator, "sendBeacon", {
    configurable: true,
    value: (url: string, blob: Blob) => {
      pending.push(blob.text().then((t) => calls.push({ url, body: JSON.parse(t), via: "beacon" })));
      return true;
    },
  });
  vi.spyOn(window, "requestAnimationFrame").mockImplementation((cb) => (cb(0), 0));
});
afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe("consent states", () => {
  it("opt-in region: the bar shows, only /v1/count is sent, nothing is stored", async () => {
    region = "gdpr";
    const c = await load();
    c.initAnalytics();
    c.pageView("/about");
    await flushMicro();
    await flushMicro();
    expect(c.getConsent()).toBe("ask");
    expect(c.isBarOpen()).toBe(true);
    c.track("ui_interaction", { name: "resume", action: "click" });
    await flushMicro();
    expect(bodies("/v1/count")).toEqual([{ kind: "page_view", pathname: "/about", page_type: "about" }]);
    expect(bodies("/v1/capture")).toEqual([]);
    expect(Object.keys(localStorage)).toEqual([]);
    // A second view of the same path is not counted twice; a new path is.
    c.pageView("/about");
    c.pageView("/projects/sumrak");
    await flushMicro();
    expect(bodies("/v1/count").map((b) => b.pathname)).toEqual(["/about", "/projects/sumrak"]);
  });

  it("outside opt-in (US): no bar, full tracking, the implied notice is recorded once", async () => {
    region = "us";
    const c = await load();
    c.pageView("/");
    c.initAnalytics();
    await flushMicro();
    await flushMicro();
    expect(c.getConsent()).toBe("granted");
    expect(c.isBarOpen()).toBe(false);
    const [consent] = bodies("/v1/consent");
    expect(consent).toMatchObject({ mechanism: "implied_notice", action: "granted", analytics: true, region_group: "us", advertising: null });
    expect(consent.banner_version).toBeTruthy();
    expect(consent.policy_version).toBeTruthy();
    expect(localStorage.getItem("wa.a.vid")).toMatch(UUID);
    await c.flush();
    const names = events().map((e) => e.event_name);
    expect(names).toEqual(["session_start", "page_view"]);
    expect(bodies("/v1/count")).toEqual([]);
  });

  it("Allow after the bar: full tracking from that page on, with the choice stored and recorded", async () => {
    region = "other";
    const c = await load();
    c.initAnalytics();
    c.pageView("/contact");
    await flushMicro();
    await flushMicro();
    c.choose(true);
    await flushMicro();
    expect(c.getConsent()).toBe("granted");
    expect(c.isBarOpen()).toBe(false);
    expect(JSON.parse(localStorage.getItem("wa.consent")!).a).toBe("granted");
    expect(bodies("/v1/consent")[0]).toMatchObject({ mechanism: "banner", action: "granted", analytics: true, region_group: "other" });
    await c.flush();
    expect(events().map((e) => e.event_name)).toEqual(["session_start", "page_view"]);
  });

  it("No thanks: count only, nothing but the choice in storage; reopening and allowing is a grant", async () => {
    region = "gdpr";
    const c = await load();
    c.initAnalytics();
    c.pageView("/");
    await flushMicro();
    await flushMicro();
    c.choose(false);
    await flushMicro();
    expect(c.getConsent()).toBe("denied");
    expect(Object.keys(localStorage)).toEqual(["wa.consent"]);
    expect(bodies("/v1/consent")[0]).toMatchObject({ action: "denied", analytics: false });
    c.track("page_view", {});
    expect(bodies("/v1/capture")).toEqual([]);
    c.reopen();
    expect(c.isBarOpen()).toBe(true);
    expect(c.takeFocusBar()).toBe(true);
    c.choose(true, "preferences");
    await flushMicro();
    expect(bodies("/v1/consent")[1]).toMatchObject({ action: "granted", mechanism: "preferences" });
  });

  it("withdrawing deletes the visitor id and the queue", async () => {
    region = "us";
    const c = await load();
    c.pageView("/");
    c.initAnalytics();
    await flushMicro();
    await flushMicro();
    c.track("ui_interaction", { name: "resume", action: "click" });
    c.choose(false, "preferences");
    await flushMicro();
    expect(bodies("/v1/consent")[1]).toMatchObject({ action: "withdrawn" });
    expect(localStorage.getItem("wa.a.vid")).toBeNull();
    expect(Object.keys(localStorage).filter((k) => k.startsWith("wa.a."))).toEqual([]);
    await c.flush();
    expect(bodies("/v1/capture")).toEqual([]);
  });

  it("a stored choice is used without asking the region again", async () => {
    localStorage.setItem("wa.consent", JSON.stringify({ a: "granted" }));
    const c = await load();
    c.initAnalytics();
    expect(c.getConsent()).toBe("granted");
    expect(vi.mocked(fetch).mock.calls.some(([u]) => String(u).endsWith("/region"))).toBe(false);
  });

  it("an unknown region (failed lookup) asks", async () => {
    vi.mocked(fetch).mockImplementationOnce(async () => {
      throw new Error("offline");
    });
    const c = await load();
    c.initAnalytics();
    await flushMicro();
    await flushMicro();
    expect(c.getConsent()).toBe("ask");
  });

  it("no write key: consent works, capture is a silent no-op", async () => {
    region = "us";
    const c = await load({ key: "" });
    c.pageView("/");
    c.initAnalytics();
    await flushMicro();
    await flushMicro();
    expect(c.getConsent()).toBe("granted");
    await c.flush();
    expect(bodies("/v1/capture")).toEqual([]);
  });
});

describe("envelope, outbox and beacon", () => {
  async function granted() {
    localStorage.setItem("wa.consent", JSON.stringify({ a: "granted" }));
    const c = await load();
    c.initAnalytics();
    c.pageView("/projects/sumrak");
    return c;
  }

  it("sends the capture envelope the server parses (key in header and body, per-event ids)", async () => {
    const c = await granted();
    c.interact("nav.theme", "toggle", "dark");
    await c.flush();
    const [call] = calls.filter((x) => x.url === "https://analytics.test/v1/capture");
    expect(call.via).toBe("fetch");
    const init = vi.mocked(fetch).mock.calls.find(([u]) => u === "https://analytics.test/v1/capture")![1]!;
    expect((init.headers as Record<string, string>)["X-MM-Write-Key"]).toBe("wk_test");
    expect(init.keepalive).toBe(true);
    expect(init.credentials).toBe("omit");
    const b = call.body as { write_key: string; sent_at: string; sdk: { name: string }; context: Record<string, unknown>; events: Array<Record<string, unknown>> };
    expect(b.write_key).toBe("wk_test");
    expect(Date.parse(b.sent_at)).not.toBeNaN();
    expect(b.sdk.name).toBe("winapps-web");
    expect(b).not.toHaveProperty("property");
    expect(b.context).toMatchObject({ device_type: expect.any(String), viewport_width: expect.any(Number) });
    for (const e of b.events) {
      expect(e.insert_id).toMatch(UUID);
      expect(e.visitor_id).toMatch(UUID);
      expect(e.session_id).toMatch(UUID);
      expect(Date.parse(String(e.event_ts))).not.toBeNaN();
      expect(e.context).toMatchObject({ pathname: "/projects/sumrak", page_type: "project" });
    }
    expect(b.events.at(-1)).toMatchObject({ event_name: "ui_interaction", properties: { name: "nav.theme", action: "toggle", value: "dark" } });
  });

  it("drops off-contract interactions on the client (name, action, value)", async () => {
    const c = await granted();
    c.interact("Not A Name", "click");
    c.interact("ok", "explode" as never);
    c.interact("ok", "click", "Free text value!");
    await c.flush();
    const ui = events().filter((e) => e.event_name === "ui_interaction");
    expect(ui).toEqual([expect.objectContaining({ properties: { name: "ok", action: "click" } })]);
  });

  it("mirrors the queue to a localStorage outbox and a new page load adopts an orphan", async () => {
    const c = await granted();
    c.interact("resume", "click");
    const key = Object.keys(localStorage).find((k) => k.startsWith("wa.a.ob."))!;
    expect(JSON.parse(localStorage.getItem(key)!).length).toBeGreaterThan(0);
    const orphan = localStorage.getItem(key)!;
    // The tab dies before flushing; a new document adopts its outbox.
    localStorage.setItem("wa.a.ob.deadbeef", orphan);
    localStorage.removeItem(key);
    calls = [];
    const next = await load();
    next.initAnalytics();
    await next.flush();
    expect(localStorage.getItem("wa.a.ob.deadbeef")).toBeNull();
    expect(events().some((e) => (e.properties as Record<string, unknown>)?.name === "resume")).toBe(true);
  });

  it("pagehide sends page_leave by sendBeacon with the key in the body", async () => {
    const c = await granted();
    void c;
    window.dispatchEvent(new Event("pagehide"));
    await flushMicro();
    // Clients imported by earlier tests still listen on this jsdom window; this test's own batch
    // is the one that opened the session.
    const beacon = calls.filter(
      (x) => x.via === "beacon" && x.url.endsWith("/v1/capture") && (x.body.events as Array<{ event_name: string }>).some((e) => e.event_name === "session_start")
    ).slice(-1);
    expect(beacon.length).toBe(1);
    expect(beacon[0].body.write_key).toBe("wk_test");
    const leave = (beacon[0].body.events as Array<Record<string, unknown>>).find((e) => e.event_name === "page_leave")!;
    expect(Object.keys(leave.properties as object).sort()).toEqual(["active_ms", "duration_ms", "max_scroll_pct", "slice", "visible_ms"]);
    expect(leave.context).toMatchObject({ pathname: "/projects/sumrak" });
  });

  it("a route change closes the previous page with its own context", async () => {
    const c = await granted();
    c.pageView("/about");
    await c.flush();
    const leave = events().find((e) => e.event_name === "page_leave")!;
    expect(leave.context).toMatchObject({ pathname: "/projects/sumrak" });
    const views = events().filter((e) => e.event_name === "page_view");
    expect(views.map((v) => [(v.context as Record<string, unknown>).pathname, (v.properties as Record<string, unknown>).is_initial])).toEqual([
      ["/projects/sumrak", true],
      ["/about", false],
    ]);
  });

  it("re-queues on 5xx and drops on 400", async () => {
    const c = await granted();
    vi.mocked(fetch).mockImplementationOnce(async () => new Response("", { status: 503 }));
    await c.flush();
    calls = [];
    await c.flush();
    expect(events().length).toBeGreaterThan(0);
    c.interact("resume", "click");
    vi.mocked(fetch).mockImplementationOnce(async () => new Response("", { status: 400 }));
    await c.flush();
    calls = [];
    await c.flush();
    expect(events()).toEqual([]);
  });

  it("page types follow the route families", async () => {
    const c = await load();
    expect(["/", "/projects", "/projects/sumrak", "/projects/voizy/privacy-policy", "/privacy", "/blog/x", "/redirects/photos/albums/paris"].map(c.pageType)).toEqual([
      "home",
      "projects",
      "project",
      "legal",
      "legal",
      "blog",
      "redirects",
    ]);
  });
});
