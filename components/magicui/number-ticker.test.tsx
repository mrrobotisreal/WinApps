// @vitest-environment jsdom
/**
 * MM161: the WinApps copy of the MM145 ticker. It rests on startValue until in view, then
 * counts up through intermediate numbers and lands exactly on value; a later value ticks from
 * where it is, never from zero again.
 */
import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, describe, expect, it, vi } from "vitest";

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

let inView = false;
vi.mock("motion/react", async (importOriginal) => {
  const actual = await importOriginal<typeof import("motion/react")>();
  return { ...actual, useInView: () => inView };
});

import { NumberTicker } from "./number-ticker";

let root: Root | null = null;
let host: HTMLDivElement | null = null;

function mount(node: React.ReactNode) {
  host = document.createElement("div");
  document.body.appendChild(host);
  root = createRoot(host);
  act(() => root!.render(node));
  return host.querySelector<HTMLSpanElement>("[data-testid=n]")!;
}

async function settle(el: HTMLElement, target: string) {
  const seen = new Set<string>();
  const deadline = Date.now() + 8000;
  while (el.textContent !== target && Date.now() < deadline) {
    seen.add(el.textContent ?? "");
    await new Promise((r) => setTimeout(r, 16));
  }
  return seen;
}

afterEach(() => {
  act(() => root?.unmount());
  host?.remove();
  root = null;
  inView = false;
});

describe("NumberTicker", () => {
  it("rests on startValue (not the real number) before it is in view", () => {
    expect(mount(<NumberTicker data-testid="n" startValue={0} value={1234} />).textContent).toBe("0");
  });

  it("counts up through intermediate numbers and lands exactly on value, locale-formatted", async () => {
    inView = true;
    const el = mount(<NumberTicker data-testid="n" value={1234} />);
    const seen = await settle(el, "1,234");
    expect(el.textContent).toBe("1,234");
    const intermediate = [...seen].map((s) => Number(s.replace(/,/g, ""))).filter((n) => n > 0 && n < 1234);
    expect(intermediate.length).toBeGreaterThan(5);
  }, 10_000);

  it("ticks from the old value to a new one, never back through zero", async () => {
    inView = true;
    const el = mount(<NumberTicker data-testid="n" startValue={679} value={679} />);
    expect(el.textContent).toBe("679");
    act(() => root!.render(<NumberTicker data-testid="n" startValue={679} value={690} />));
    const seen = await settle(el, "690");
    expect(el.textContent).toBe("690");
    expect([...seen].map(Number).every((n) => n >= 679)).toBe(true);
  }, 10_000);
});
