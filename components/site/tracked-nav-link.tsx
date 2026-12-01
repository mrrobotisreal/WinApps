"use client";

import Link from "next/link";
import type { ComponentProps } from "react";
import { trackNavigation } from "@/lib/analytics";
import { navName } from "@/lib/analytics/first-party/shared";

/**
 * An internal next/link that reports a `navigation` event (destination + where the click came
 * from); MM171: its `data-track` is `nav.<source>:<path>`, the same name the event carries.
 */
export function TrackedNavLink({ href, source, onClick, ...rest }: ComponentProps<typeof Link> & { href: string; source: string }) {
  return (
    <Link
      href={href}
      data-track={navName(href, source)}
      onClick={(e) => {
        trackNavigation(href, source);
        onClick?.(e);
      }}
      {...rest}
    />
  );
}
