"use client";

import Link from "next/link";
import { useEffect, useRef, useSyncExternalStore } from "react";
import { choose, closeBar, getConsent, isBarOpen, subscribe, takeFocusBar } from "@/lib/analytics/first-party/client";
import { site } from "@/content/site";

const copy = site.copy.labels.consent;

/**
 * MM171: the minimal consent bar (loaded with the client chunk by AnalyticsProvider). Shown only in opt-in regions (anything but the US) until the
 * visitor answers, and again from the footer's "Privacy choices". Fixed to the bottom of the
 * viewport and overlaying the page, so it never moves content (CLS 0). It simply appears; no
 * entrance motion. Not modal: the page stays usable and only the cookieless count runs until
 * an answer. Esc hides it for now without choosing (the choice on file, or none, stands).
 */
export function ConsentBar() {
  const open = useSyncExternalStore(subscribe, isBarOpen, () => false);
  const consent = useSyncExternalStore(subscribe, getConsent, () => "pending" as const);
  const first = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (open && takeFocusBar()) first.current?.focus();
  }, [open]);

  if (!open) return null;
  return (
    <section
      role="region"
      aria-label={copy.region}
      data-section="consent-bar"
      data-dwell="off"
      onKeyDown={(e) => {
        if (e.key === "Escape") closeBar();
      }}
      className="wa-consent fixed inset-x-0 bottom-0 z-[80] px-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] sm:px-4"
    >
      <div className="mx-auto flex max-w-3xl flex-col gap-3 rounded-2xl border border-border bg-background/95 px-4 py-3 text-foreground shadow-[0_12px_40px_-12px_rgb(0_0_0/0.45)] backdrop-blur supports-[backdrop-filter]:bg-background/85 sm:flex-row sm:items-center sm:gap-4">
        <p className="flex-1 text-sm leading-snug">
          {copy.message}{" "}
          <Link href="/privacy" data-track="consent.privacy" className="font-medium underline underline-offset-4 hover:text-(--wa-consent-ink) focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--wa-consent-ink)">
            {copy.privacy}
          </Link>
        </p>
        <div className="flex shrink-0 gap-2">
          <button
            ref={first}
            type="button"
            data-track="consent.decline"
            onClick={() => choose(false, consent === "ask" ? "banner" : "preferences")}
            className="h-10 flex-1 rounded-full border border-border px-4 text-sm font-semibold hover:bg-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--wa-consent-ink) sm:flex-none"
          >
            {copy.decline}
          </button>
          <button
            type="button"
            data-track="consent.allow"
            onClick={() => choose(true, consent === "ask" ? "banner" : "preferences")}
            className="h-10 flex-1 rounded-full bg-(--wa-consent-fill) px-5 text-sm font-semibold text-(--wa-consent-on-fill) hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--wa-consent-ink) sm:flex-none"
          >
            {copy.allow}
          </button>
        </div>
      </div>
    </section>
  );
}
