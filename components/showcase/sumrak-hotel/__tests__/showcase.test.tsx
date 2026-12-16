// @vitest-environment jsdom
import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { hotel } from "@/content/sumrak-hotel";
import { hotelStops } from "@/content/sumrak-hotel-guide";
import { HotelShowcase } from "..";

// Layout is covered in the browser. Avoid invoking Next's Tailwind pipeline from jsdom.
vi.mock("../hotel.module.css", () => ({ default: {} }));

vi.mock("@/components/showcase/game-cinema.module.css", () => ({ default: {} }));

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

let container: HTMLDivElement;
let root: Root;
const find = <E extends HTMLElement = HTMLElement>(selector: string) => container.querySelector<E>(selector)!;
const click = (selector: string) => act(() => find(selector).click());

beforeEach(() => {
  container = document.createElement("div");
  document.body.appendChild(container);
  root = createRoot(container);
  vi.spyOn(HTMLMediaElement.prototype, "play").mockResolvedValue();
  vi.spyOn(HTMLMediaElement.prototype, "pause").mockImplementation(() => {});
  act(() => root.render(<HotelShowcase />));
  // jsdom has neither the native dialog methods nor a playback engine.
  const dialog = find<HTMLDialogElement>("dialog");
  HTMLDialogElement.prototype.showModal = () => { dialog.open = true; };
  dialog.close = () => { dialog.open = false; };
});

afterEach(() => {
  act(() => root.unmount());
  container.remove();
  Reflect.deleteProperty(HTMLDialogElement.prototype, "showModal");
  vi.restoreAllMocks();
});

describe("the Сумрак Hotel showcase", () => {
  it("offers live play and the public archive while keeping media idle and endings hidden", () => {
    expect(find("audio[src], video[src], video source[src]")).toBeNull();
    expect(find("#rooms details[open]")).toBeNull();
    expect(find("h1").textContent).toContain("Sumrak Hotel");
    expect(find(`header a[href="${hotel.url}"]`)).toBeTruthy();
    expect(find(`header a[href="${hotel.archive}"]`)).toBeTruthy();
    expect(find(`footer a[href="${hotel.url}"]`)).toBeTruthy();
    expect(container.textContent).not.toMatch(/coming soon|lichtenau/i);
    expect(find('[data-track="hotel.trailer"]').getAttribute("href")).toBe(hotel.film.src);
  });

  it("hides the opening frame when the first play is a jump to a floor", () => {
    const video = find<HTMLVideoElement>("dialog video");
    let onFrame: VideoFrameRequestCallback;
    video.requestVideoFrameCallback = (callback) => {
      onFrame = callback;
      return 1;
    };
    video.cancelVideoFrameCallback = vi.fn();
    const present = (mediaTime: number) => onFrame(0, { mediaTime } as VideoFrameCallbackMetadata);
    click('[data-track="hotel.chapter"]');
    expect(video.play).toHaveBeenCalledOnce();
    present(0.067);
    expect(video.hasAttribute("data-cue-pending")).toBe(true);
    present(hotelStops[0].time);
    expect(video.hasAttribute("data-cue-pending")).toBe(false);
  });

  it("keeps the mobile picker, keyboard selection, translation and scene links in sync", () => {
    const picker = find<HTMLSelectElement>("#register select");
    act(() => {
      picker.value = "8";
      picker.dispatchEvent(new Event("change", { bubbles: true }));
    });
    expect(find('[role="tab"][aria-selected="true"]').id).toBe(hotelStops[8].id);
    const key = (selector: string, key: string) => act(() => {
      find(selector).dispatchEvent(new KeyboardEvent("keydown", { key, bubbles: true }));
    });
    click("#register-entry summary");
    click("#register-entry details button");
    expect(find("#register-entry blockquote").lang).toBe("en");
    key("#register-entry details button", "t");
    expect(find("#register-entry blockquote").lang).toBe("ru");
    key("#floor-09", "ArrowDown");
    expect(picker.value).toBe("9");
    expect(find("#register-entry details[open]")).toBeNull();
    key("#floor-10", "End");
    expect(document.activeElement).toBe(find("#town"));
    expect(find("#register-entry summary")).toBeNull();
    expect(find('[data-track="hotel.chapter"]').getAttribute("href")).toBe(`${hotel.film.src}#t=124`);
  });

  it("pauses a voice when opening a chapter and switches both video and captions for the graphics reel", () => {
    click("#floor-09");
    click('#register-entry [data-track="hotel.audio"]');
    const audio = find<HTMLAudioElement>("#register-entry audio");
    expect(audio.src).toContain(hotelStops[8].voice.clip);
    click('[data-track="hotel.chapter"]');
    expect(audio.pause).toHaveBeenCalledOnce();
    const video = find<HTMLVideoElement>("video");
    expect(video.currentTime).toBe(hotelStops[8].time);
    expect(video.getAttribute("src")).toBe(hotel.film.src);
    const seek = (seconds: number) => act(() => {
      video.currentTime = seconds;
      video.dispatchEvent(new Event("seeked"));
    });
    seek(67);
    expect(find("dialog p[lang=ru]").textContent).toBe(hotelStops[8].voice.ru);
    expect(find("dialog p[lang=ru] + p").textContent).toBe(hotelStops[8].voice.en);
    seek(72.25);
    expect(find("dialog p[lang=ru]")).toBeNull();
    click('button[aria-label="Close trailer"]');
    expect(find<HTMLDialogElement>("dialog").open).toBe(false);
    click('[data-track="hotel.graphics"]');
    expect(find("dialog p[lang=ru]")).toBeNull();
    expect(video.currentTime).toBe(0);
    expect(video.getAttribute("src")).toBe(hotel.reel.src);
    expect(find("dialog a").getAttribute("href")).toBe(hotel.reel.src);
    expect(find("track[srclang=ru]").getAttribute("src")).toContain("graphics.ru.vtt");
  });
});
