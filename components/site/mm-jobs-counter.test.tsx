// @vitest-environment jsdom
/** MM161: the live jobs line fails silent and never shows a number it did not receive. */
import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

// The idle gate opens at once; jsdom has no IntersectionObserver, so the plain number shows.
vi.mock("@/components/magicui/use-after-idle", () => ({ useAfterIdle: () => true }));

import { MmJobsCounter } from "./mm-jobs-counter";

let root: Root;
let host: HTMLDivElement;

beforeEach(() => {
  vi.useFakeTimers({ toFake: ["setInterval", "clearInterval"] });
  host = document.createElement("div");
  document.body.appendChild(host);
  root = createRoot(host);
});

afterEach(() => {
  act(() => root.unmount());
  host.remove();
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status });
const flush = () => act(async () => {
  for (let i = 0; i < 5; i++) await new Promise((r) => setTimeout(r, 0));
});

describe("MmJobsCounter", () => {
  it("shows the live count from the same-origin proxy with the full sentence for screen readers", async () => {
    const fetchMock = vi.fn(async () => json({ jobsCompleted: 1234, asOf: "2026-11-30T17:00:00Z" }));
    vi.stubGlobal("fetch", fetchMock);
    act(() => root.render(<MmJobsCounter />));
    await flush();
    expect(fetchMock).toHaveBeenCalledWith("/api/mm-jobs", { credentials: "omit" });
    const line = host.querySelector("[data-testid=mm-jobs-counter]")!;
    expect(line.className).toMatch(/wa-motion-always/);
    expect(line.querySelector(".sr-only")!.textContent).toBe("1,234 jobs completed on Media Manipulator");
    expect(line.querySelector("[aria-hidden=true]:not(.relative)")!.textContent).toBe("1,234 jobs completed on Media Manipulator");
  });

  it("renders nothing on a 503 and nothing while loading (never a fake 0)", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => json({ error: "unavailable" }, 503)));
    act(() => root.render(<MmJobsCounter />));
    await flush();
    expect(host.innerHTML).toBe("");

    vi.stubGlobal("fetch", vi.fn(() => new Promise<Response>(() => {})));
    act(() => root.render(<MmJobsCounter key="b" />));
    await flush();
    expect(host.innerHTML).toBe("");
  });

  it("polls every 30 s while visible, skips hidden ticks, and keeps the last real number on a failed poll", async () => {
    let n = 100;
    let fail = false;
    const fetchMock = vi.fn(async () => (fail ? json({}, 503) : json({ jobsCompleted: n, asOf: "2026-11-30T17:00:00Z" })));
    vi.stubGlobal("fetch", fetchMock);
    act(() => root.render(<MmJobsCounter />));
    await flush();
    expect(fetchMock).toHaveBeenCalledTimes(1);

    n = 105;
    act(() => vi.advanceTimersByTime(30_000));
    await flush();
    expect(fetchMock).toHaveBeenCalledTimes(2);
    expect(host.querySelector(".sr-only")!.textContent).toMatch(/^105 /);

    Object.defineProperty(document, "hidden", { configurable: true, get: () => true });
    act(() => vi.advanceTimersByTime(30_000));
    await flush();
    expect(fetchMock).toHaveBeenCalledTimes(2);
    Object.defineProperty(document, "hidden", { configurable: true, get: () => false });

    fail = true;
    act(() => vi.advanceTimersByTime(30_000));
    await flush();
    expect(fetchMock).toHaveBeenCalledTimes(3);
    expect(host.querySelector(".sr-only")!.textContent).toMatch(/^105 /);
  });
});
