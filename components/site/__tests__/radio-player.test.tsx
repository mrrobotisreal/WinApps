// @vitest-environment jsdom
/**
 * MM160: the backlit radio player (ported from Media Manipulator's MM158) and the Сумрак
 * AudioGroup that uses it.
 *
 * jsdom has no media pipeline, no Web Audio and no canvas: play()/pause() are faked to flip
 * `paused` and fire the media events, AudioContext is a fake that counts its graph, and the
 * canvas's 2D context is absent (the waveform draws nothing, the player still works).
 * winapps has no Testing Library, so the tests render with react-dom/client and React's act.
 */
import { act, type ComponentProps } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const trackFeatureUsage = vi.hoisted(() => vi.fn());
vi.mock("@/lib/analytics", () => ({ trackFeatureUsage }));

import { sumrak } from "@/content/projects/sumrak";
import { site } from "@/content/site";
import { AudioGroup } from "../audio-player";
import { boltPoints, decimatePeaks } from "../lightning-waveform";
import { analyserFor, resetRadioAudioForTests } from "../radio-audio";
import { RadioPlayer, formatClock } from "../radio-player";

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

const COPY = site.copy.labels.radioPlayer;
const voices = sumrak.sections.find((s) => s.id === "voices")!;

const paused = new WeakMap<HTMLMediaElement, boolean>();

function fakeMedia() {
  const proto = HTMLMediaElement.prototype;
  vi.spyOn(proto, "paused", "get").mockImplementation(function (this: HTMLMediaElement) {
    return paused.get(this) ?? true;
  });
  vi.spyOn(proto, "play").mockImplementation(function (this: HTMLMediaElement) {
    if (paused.get(this) === false) return Promise.resolve();
    paused.set(this, false);
    this.dispatchEvent(new Event("play"));
    return Promise.resolve();
  });
  vi.spyOn(proto, "pause").mockImplementation(function (this: HTMLMediaElement) {
    if (paused.get(this) ?? true) return;
    paused.set(this, true);
    this.dispatchEvent(new Event("pause"));
  });
  vi.spyOn(proto, "load").mockImplementation(function (this: HTMLMediaElement) {
    paused.set(this, true);
    this.dispatchEvent(new Event("emptied"));
  });
  const times = new WeakMap<HTMLMediaElement, number>();
  vi.spyOn(proto, "currentTime", "get").mockImplementation(function (this: HTMLMediaElement) {
    return times.get(this) ?? 0;
  });
  vi.spyOn(proto, "currentTime", "set").mockImplementation(function (this: HTMLMediaElement, v: number) {
    times.set(this, v);
  });
  vi.spyOn(proto, "duration", "get").mockReturnValue(NaN);
}

class FakeAudioContext {
  static made = 0;
  static sources = 0;
  state = "suspended";
  destination = {};
  resume = vi.fn(() => {
    this.state = "running";
    return Promise.resolve();
  });
  constructor() {
    FakeAudioContext.made++;
  }
  createAnalyser() {
    return { fftSize: 2048, connect: vi.fn(), getFloatTimeDomainData: vi.fn() };
  }
  createMediaElementSource() {
    FakeAudioContext.sources++;
    return { connect: vi.fn() };
  }
}

let root: Root | null = null;
let host: HTMLDivElement | null = null;

function render(ui: React.ReactNode) {
  host = document.createElement("div");
  document.body.appendChild(host);
  root = createRoot(host);
  act(() => root!.render(ui));
  return host;
}

function unmount() {
  if (root) act(() => root!.unmount());
  host?.remove();
  root = null;
  host = null;
}

function player(props: Partial<ComponentProps<typeof RadioPlayer>> = {}) {
  return render(
    <RadioPlayer label="Mr. Wintrow: The Last Exit (English)" copy={COPY} durationHint={45} {...props}>
      <source src="/sumrak/voices/mr-wintrow-en.webm" type="audio/webm" />
    </RadioPlayer>,
  );
}

const $ = (el: ParentNode, testId: string) => el.querySelector<HTMLElement>(`[data-testid="${testId}"]`)!;
const $$ = (el: ParentNode, testId: string) => Array.from(el.querySelectorAll<HTMLElement>(`[data-testid="${testId}"]`));
const audioOf = (el: ParentNode) => el.querySelector("audio")!;

const click = async (el: Element) => {
  await act(async () => {
    el.dispatchEvent(new MouseEvent("click", { bubbles: true }));
  });
};
const key = async (el: Element, k: string) => {
  await act(async () => {
    el.dispatchEvent(new KeyboardEvent("keydown", { key: k, bubbles: true, cancelable: true }));
  });
};
/** React tracks an input's value; set it through the native setter so onChange sees the change. */
const changeValue = (el: HTMLInputElement | HTMLSelectElement, value: string) => {
  const proto = el instanceof HTMLSelectElement ? HTMLSelectElement.prototype : HTMLInputElement.prototype;
  act(() => {
    Object.getOwnPropertyDescriptor(proto, "value")!.set!.call(el, value);
    el.dispatchEvent(new Event(el instanceof HTMLSelectElement ? "change" : "input", { bubbles: true }));
  });
};

beforeEach(() => {
  fakeMedia();
  // jsdom has no canvas backend: the waveform's no-context path (draws nothing).
  vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue(null);
  resetRadioAudioForTests();
  FakeAudioContext.made = 0;
  FakeAudioContext.sources = 0;
  trackFeatureUsage.mockClear();
});
afterEach(() => {
  unmount();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

describe("RadioPlayer (MM160)", () => {
  it("wraps a real <audio> with the sources, preload=none, lang and the accessible name", () => {
    const c = player({ lang: "en" });
    const audio = audioOf(c);
    expect(audio.getAttribute("preload")).toBe("none");
    expect(audio.getAttribute("lang")).toBe("en");
    expect(audio.hasAttribute("controls")).toBe(false);
    expect(audio.querySelector("source")?.getAttribute("src")).toBe("/sumrak/voices/mr-wintrow-en.webm");
    const group = $(c, "radio-player");
    expect(group.getAttribute("role")).toBe("group");
    expect(group.getAttribute("aria-label")).toBe("Mr. Wintrow: The Last Exit (English)");
    expect(group.getAttribute("dir")).toBe("ltr");
    expect(group.className).toMatch(/\bmm-radio\b/);
    expect(c.querySelector("canvas")?.getAttribute("aria-hidden")).toBe("true");
    expect(c.textContent).toContain("On air");
  });

  it("the button toggles the element and its label", async () => {
    vi.stubGlobal("AudioContext", undefined);
    const c = player();
    const audio = audioOf(c);
    const button = $(c, "radio-toggle");
    expect(button.getAttribute("aria-label")).toBe("Play Mr. Wintrow: The Last Exit (English)");
    await click(button);
    expect(audio.paused).toBe(false);
    expect(button.getAttribute("aria-label")).toBe("Pause Mr. Wintrow: The Last Exit (English)");
    expect($(c, "radio-player").hasAttribute("data-playing")).toBe(true);
    await click(button);
    expect(audio.paused).toBe(true);
    expect(button.getAttribute("aria-label")).toBe("Play Mr. Wintrow: The Last Exit (English)");
  });

  it("the seek bar sets currentTime, with an aria-valuetext", () => {
    const c = player();
    const audio = audioOf(c);
    const seek = $(c, "radio-seek") as HTMLInputElement;
    expect(seek.getAttribute("aria-label")).toBe("Seek Mr. Wintrow: The Last Exit (English)");
    expect(seek.getAttribute("aria-valuetext")).toBe("0:00 of 0:45");
    changeValue(seek, "12");
    expect(audio.currentTime).toBe(12);
    expect(seek.getAttribute("aria-valuetext")).toBe("0:12 of 0:45");
  });

  it("keyboard: arrows seek 5 s, Home/End jump, Space plays and pauses", async () => {
    vi.stubGlobal("AudioContext", undefined);
    const c = player();
    const audio = audioOf(c);
    const seek = $(c, "radio-seek");
    await key(seek, "ArrowRight");
    expect(audio.currentTime).toBe(5);
    await key(seek, "ArrowRight");
    await key(seek, "ArrowLeft");
    expect(audio.currentTime).toBe(5);
    await key(seek, "ArrowLeft");
    await key(seek, "ArrowLeft");
    expect(audio.currentTime).toBe(0);
    await key(seek, "PageUp");
    expect(audio.currentTime).toBe(15);
    await key(seek, "End");
    expect(audio.currentTime).toBe(45);
    await key(seek, "Home");
    expect(audio.currentTime).toBe(0);
    await key(seek, " ");
    expect(audio.paused).toBe(false);
    await key(seek, " ");
    expect(audio.paused).toBe(true);
  });

  it("builds the analyser once, on the first play, and resumes the suspended context", async () => {
    vi.stubGlobal("AudioContext", FakeAudioContext);
    const c = player();
    expect(FakeAudioContext.made).toBe(0);
    const button = $(c, "radio-toggle");
    for (let i = 0; i < 3; i++) {
      await click(button);
      await click(button);
    }
    expect(FakeAudioContext.made).toBe(1);
    expect(FakeAudioContext.sources).toBe(1);
    // The same element again (a language switch reloads it): the WeakMap hands back the node.
    const audio = audioOf(c);
    expect(analyserFor(audio)).toBe(analyserFor(audio));
    expect(FakeAudioContext.sources).toBe(1);
  });

  it("falls back without Web Audio: no AudioContext, or one that throws", async () => {
    vi.stubGlobal("AudioContext", undefined);
    let c = player();
    await click($(c, "radio-toggle"));
    expect(audioOf(c).paused).toBe(false);
    expect(analyserFor(audioOf(c))).toBeNull();
    unmount();

    vi.stubGlobal(
      "AudioContext",
      class {
        constructor() {
          throw new Error("no audio device");
        }
      },
    );
    c = player();
    await click($(c, "radio-toggle"));
    expect(audioOf(c).paused).toBe(false);
    expect($(c, "radio-player").hasAttribute("data-playing")).toBe(true);
  });

  it("formats the clock and decimates the waveform by peaks", () => {
    expect(formatClock(0)).toBe("0:00");
    expect(formatClock(114.6)).toBe("1:54");
    expect(formatClock(192)).toBe("3:12");
    expect(formatClock(NaN)).toBe("0:00");
    const out = new Float32Array(4);
    decimatePeaks([0.1, -0.5, 0.2, 0.3, 0, 0.05, -0.1, 0.9], out);
    expect(Array.from(out).map((v) => Math.round(v * 100) / 100)).toEqual([-0.5, 0.3, 0.05, 0.9]);
    expect(boltPoints(100)).toBe(48);
    expect(boltPoints(420)).toBe(70);
    expect(boltPoints(2000)).toBe(96);
  });
});

describe("the bolt animates only while playing (MM160)", () => {
  it("runs rAF while playing, settles to a still frame on pause, and draws the procedural bolt", async () => {
    vi.stubGlobal("AudioContext", undefined);
    const ctx = new Proxy({} as Record<string | symbol, unknown>, {
      get: (t, k) => (k in t ? t[k] : (t[k] = vi.fn())),
      set: (t, k, v) => ((t[k] = v), true),
    });
    vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue(ctx as unknown as CanvasRenderingContext2D);
    vi.spyOn(HTMLCanvasElement.prototype, "getBoundingClientRect").mockReturnValue({ width: 420, height: 48 } as DOMRect);
    const queue: FrameRequestCallback[] = [];
    vi.stubGlobal("requestAnimationFrame", (cb: FrameRequestCallback) => queue.push(cb));
    vi.stubGlobal("cancelAnimationFrame", () => undefined);
    const frames = (n: number) => {
      for (let i = 0; i < n && queue.length; i++) queue.shift()!(i * 16);
    };

    const c = player();
    frames(40);
    expect(queue).toHaveLength(0);
    const strokes = () => (ctx.stroke as ReturnType<typeof vi.fn>).mock.calls.length;
    const atRest = strokes();
    expect(atRest).toBeGreaterThan(0);

    await click($(c, "radio-toggle"));
    frames(30);
    expect(queue).toHaveLength(1);
    expect(strokes()).toBeGreaterThan(atRest + 30 * 3);

    await click($(c, "radio-toggle"));
    frames(200);
    expect(queue).toHaveLength(0);
  });
});

describe("AudioGroup with the radio player (MM160)", () => {
  beforeEach(() => vi.stubGlobal("AudioContext", undefined));

  const group = () =>
    render(
      <AudioGroup
        clips={voices.audio!}
        languages={voices.audioLanguages}
        label={site.copy.labels.audioLanguage}
        playerCopy={COPY}
      />,
    );

  it("renders a radio player per scene, named by title and language, with no native controls", () => {
    const c = group();
    const players = $$(c, "radio-player");
    expect(players.map((p) => p.getAttribute("aria-label"))).toEqual([
      "Mr. Wintrow: The Last Exit (English)",
      "Obsidian: The Tower at Vaelmoor (English)",
    ]);
    for (const a of c.querySelectorAll("audio")) {
      expect(a.hasAttribute("controls")).toBe(false);
      expect(a.getAttribute("preload")).toBe("none");
    }
    expect(audioOf(c).querySelector("source")?.getAttribute("src")).toBe("/sumrak/voices/mr-wintrow-en.webm");
  });

  it("fires the play event once per clip + language and complete on end", async () => {
    const c = group();
    const [first] = $$(c, "radio-toggle");
    await click(first);
    await click(first);
    await click(first);
    const plays = trackFeatureUsage.mock.calls.filter(([, p]) => p.action === "play");
    expect(plays).toEqual([["voice_demo", { action: "play", clip: "Mr. Wintrow: The Last Exit", lang: "en" }]]);
    act(() => {
      c.querySelectorAll("audio")[0].dispatchEvent(new Event("ended"));
    });
    expect(trackFeatureUsage.mock.calls.filter(([, p]) => p.action === "complete")).toEqual([
      ["voice_demo", { action: "complete", clip: "Mr. Wintrow: The Last Exit", lang: "en" }],
    ]);
  });

  it("plays one clip at a time", async () => {
    const c = group();
    const [a, b] = Array.from(c.querySelectorAll("audio"));
    const [ta, tb] = $$(c, "radio-toggle");
    await click(ta);
    expect(a.paused).toBe(false);
    await click(tb);
    expect(b.paused).toBe(false);
    expect(a.paused).toBe(true);
    expect(ta.getAttribute("aria-label")).toMatch(/^Play /);
  });

  it("a language switch reloads both scenes on the same elements and reports a new play", async () => {
    const c = group();
    const [a, b] = Array.from(c.querySelectorAll("audio"));
    await click($$(c, "radio-toggle")[0]);
    changeValue(c.querySelector("select")!, "ru");
    expect(trackFeatureUsage).toHaveBeenCalledWith("voice_demo", { action: "language", lang: "ru" });
    const [a2, b2] = Array.from(c.querySelectorAll("audio"));
    expect(a2).toBe(a);
    expect(b2).toBe(b);
    expect(a.paused).toBe(true);
    for (const [el, scene] of [
      [a, "mr-wintrow"],
      [b, "obsidian"],
    ] as const) {
      expect(el.getAttribute("lang")).toBe("ru");
      expect(Array.from(el.querySelectorAll("source")).map((s) => s.getAttribute("src"))).toEqual([
        `/sumrak/voices/${scene}-ru.webm`,
        `/sumrak/voices/${scene}-ru.m4a`,
      ]);
    }
    expect($$(c, "radio-player").map((p) => p.getAttribute("aria-label"))).toEqual([
      "Mr. Wintrow: The Last Exit (Русский)",
      "Obsidian: The Tower at Vaelmoor (Русский)",
    ]);
    await click($$(c, "radio-toggle")[0]);
    expect(trackFeatureUsage.mock.calls.filter(([, p]) => p.action === "play").map(([, p]) => p.lang)).toEqual(["en", "ru"]);
  });
});

describe("Apple engine: AAC first for the analyser (Web Audio reads WebM/Opus as silence there)", () => {
  it("keeps the caller's order everywhere else, and moves audio/mp4 first when asked", async () => {
    const { orderSources } = await import("../radio-player");
    const kids = [<source key="w" src="/a.webm" type='audio/webm; codecs="opus"' />, <source key="m" src="/a.m4a" type="audio/mp4" />];
    expect(orderSources(kids, false)).toBe(kids);
    const reordered = orderSources(kids, true) as React.ReactElement<{ src: string }>[];
    expect(reordered.map((c) => c.props.src)).toEqual(["/a.m4a", "/a.webm"]);
  });

  it("detects Apple's engine by its vendor string AND GestureEvent (jsdom has only the first)", async () => {
    const { prefersAacForAnalyser } = await import("../radio-player");
    expect(prefersAacForAnalyser()).toBe(false); // jsdom: Apple vendor string, no GestureEvent
    const w = window as { GestureEvent?: unknown };
    w.GestureEvent = function GestureEvent() {};
    try {
      expect(prefersAacForAnalyser()).toBe(true);
      const spy = vi.spyOn(navigator, "vendor", "get").mockReturnValue("Google Inc.");
      expect(prefersAacForAnalyser()).toBe(false);
      spy.mockRestore();
    } finally {
      delete w.GestureEvent;
    }
  });
});
