"use client";

import Link from "next/link";
import type { ComponentProps } from "react";
import { trackNavigation } from "@/lib/analytics";

/** An internal next/link that reports a `navigation` event (destination + where the click came from). */
export function TrackedNavLink({ href, source, onClick, ...rest }: ComponentProps<typeof Link> & { href: string; source: string }) {
  return (
    <Link
      href={href}
      onClick={(e) => {
        trackNavigation(href, source);
        onClick?.(e);
      }}
      {...rest}
    />
  );
}
