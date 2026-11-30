import { afterEach, describe, expect, it, vi } from "vitest";
import { GET } from "./route";
import { MM_JOBS_UPSTREAM, parseMmJobs } from "@/lib/mm-jobs";

const ok = (body: unknown, init?: ResponseInit) =>
  vi.fn(async () => new Response(typeof body === "string" ? body : JSON.stringify(body), { status: 200, ...init }));

afterEach(() => vi.unstubAllGlobals());

describe("GET /api/mm-jobs (MM161)", () => {
  it("passes the count through with a 30 s shared cache, fetching upstream with a 30 s revalidate", async () => {
    const upstream = ok({ jobsCompleted: 1234, asOf: "2026-11-30T17:00:00Z" });
    vi.stubGlobal("fetch", upstream);
    const res = await GET();
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ jobsCompleted: 1234, asOf: "2026-11-30T17:00:00Z" });
    expect(res.headers.get("cache-control")).toBe("public, s-maxage=30, stale-while-revalidate=60");
    const [url, init] = upstream.mock.calls[0] as unknown as [string, RequestInit & { next?: { revalidate?: number } }];
    expect(url).toBe(MM_JOBS_UPSTREAM);
    expect(init.next?.revalidate).toBe(30);
    expect(init.signal).toBeInstanceOf(AbortSignal);
  });

  it("passes only jobsCompleted and asOf, whatever else upstream sends", async () => {
    vi.stubGlobal("fetch", ok({ jobsCompleted: 7, asOf: "2026-11-30T17:00:00Z", byTool: { gif: 3 }, internal: "x" }));
    const body = await (await GET()).json();
    expect(Object.keys(body).sort()).toEqual(["asOf", "jobsCompleted"]);
  });

  it.each([500, 502, 503, 404])("turns an upstream %i into an uncached 503", async (status) => {
    vi.stubGlobal("fetch", ok({ jobsCompleted: 5, asOf: "2026-11-30T17:00:00Z" }, { status }));
    const res = await GET();
    expect(res.status).toBe(503);
    expect(res.headers.get("cache-control")).toBe("no-store");
  });

  it.each([
    ["non-JSON", "<html>bad gateway</html>"],
    ["a string count", { jobsCompleted: "12", asOf: "2026-11-30T17:00:00Z" }],
    ["a zero count", { jobsCompleted: 0, asOf: "2026-11-30T17:00:00Z" }],
    ["a missing asOf", { jobsCompleted: 12 }],
    ["an unparseable asOf", { jobsCompleted: 12, asOf: "soon" }],
    ["an array", [1, 2]],
    ["null", "null"],
  ])("turns a malformed body (%s) into a 503", async (_name, body) => {
    vi.stubGlobal("fetch", ok(body));
    expect((await GET()).status).toBe(503);
  });

  it("turns a network failure or timeout into a 503", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => Promise.reject(new DOMException("timed out", "TimeoutError"))));
    expect((await GET()).status).toBe(503);
  });
});

describe("parseMmJobs", () => {
  it("accepts a positive whole count with an RFC 3339 timestamp", () => {
    expect(parseMmJobs({ jobsCompleted: 679, asOf: "2026-11-30T17:20:21Z" })).toEqual({ jobsCompleted: 679, asOf: "2026-11-30T17:20:21Z" });
  });

  it("rejects fractions, NaN, Infinity and negatives", () => {
    for (const n of [1.5, Number.NaN, Number.POSITIVE_INFINITY, -3]) {
      expect(parseMmJobs({ jobsCompleted: n, asOf: "2026-11-30T17:20:21Z" })).toBeNull();
    }
  });
});
