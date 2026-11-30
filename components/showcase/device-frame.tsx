import type { ReactNode } from "react";
import type { Media } from "@/content/schema";
import { cn } from "@/lib/utils";

/**
 * MM162: device frames for showcase screenshots, adapted from Magic UI `android` and `safari`
 * (https://magicui.design/r/android.json, /safari.json). Drawn in CSS (`.wa-phone`,
 * `.wa-browser` in app/globals.css) instead of the registry's fixed-size SVGs, so the frame
 * fits whatever the screenshot's own size is and adds no image request. Dark hardware in both
 * themes. The browser frame shows the real address of the page in the capture.
 */
export function PhoneFrame({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div className={cn("wa-phone", className)}>
      <div className="wa-phone-screen">
        <span className="wa-phone-cam" aria-hidden="true" />
        {children}
      </div>
    </div>
  );
}

export function BrowserFrame({ url, children, className }: { url: string; children: ReactNode; className?: string }) {
  return (
    <div className={cn("wa-browser", className)}>
      <div className="flex h-8 items-center gap-3 border-b border-[#2A3038] bg-[#1A1D22] px-3" aria-hidden="true">
        <span className="flex gap-1.5">
          <span className="size-2.5 rounded-full bg-[#3a3f47]" />
          <span className="size-2.5 rounded-full bg-[#3a3f47]" />
          <span className="size-2.5 rounded-full bg-[#3a3f47]" />
        </span>
        <span className="mx-auto max-w-[70%] truncate rounded-md bg-[#0A0B0D] px-3 py-0.5 font-mono text-[11px] text-[#8B95A5]">
          {url}
        </span>
        <span className="w-[42px]" />
      </div>
      {children}
    </div>
  );
}

/** The frame a showcase uses for one media item. */
export function framed(kind: "phone" | "browser", item: Media, url: string | undefined, body: ReactNode) {
  return kind === "phone" ? <PhoneFrame>{body}</PhoneFrame> : <BrowserFrame url={url ?? ""}>{body}</BrowserFrame>;
}
