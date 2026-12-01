"use client";

import { reopen } from "@/lib/analytics/first-party";
import { site } from "@/content/site";

/** MM171: "Privacy choices" (footer, /privacy): reopens the consent bar, with focus in it. */
export function PrivacyChoicesButton({ className, children }: { className?: string; children?: React.ReactNode }) {
  return (
    <button type="button" data-track="consent.reopen" data-track-action="open" onClick={reopen} className={className}>
      {children ?? site.copy.labels.consent.choices}
    </button>
  );
}
