"use client";

import { forwardRef } from "react";
import { trackExternalLink, trackResumeDownload, trackSocialClick } from "@/lib/analytics";
import { fit, linkName } from "@/lib/analytics/first-party/shared";

type Kind = "external" | "social" | "resume";

interface TrackedLinkProps extends React.AnchorHTMLAttributes<HTMLAnchorElement> {
  href: string;
  /** Label sent with the event (defaults to the link text if it is a string). */
  trackLabel?: string;
  kind?: Kind;
  /** MM171: the `data-track` name (`^[a-z0-9_.:-]{1,64}$`); defaults to `email`, `social:<label>`, `resume` or `link:<host>`. */
  track?: string;
}

/** An <a> that reports its click (external link, social profile or resume download). */
export const TrackedLink = forwardRef<HTMLAnchorElement, TrackedLinkProps>(function TrackedLink(
  { href, trackLabel, kind = "external", track, onClick, children, ...rest },
  ref
) {
  const label = trackLabel ?? (typeof children === "string" ? children : href);
  const name = fit(track ?? linkName(href, kind, label));
  return (
    <a
      ref={ref}
      href={href}
      data-track={name}
      onClick={(e) => {
        if (kind === "social") trackSocialClick(label, "click", href, name);
        else if (kind === "resume") trackResumeDownload(href.split(".").pop() ?? "file", name);
        else trackExternalLink(href, label, name);
        onClick?.(e);
      }}
      {...rest}
    >
      {children}
    </a>
  );
});
