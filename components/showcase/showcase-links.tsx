import Link from "next/link";
import { ExternalLink } from "lucide-react";
import { InteractiveHoverContent, interactiveHoverClass } from "@/components/magicui/interactive-hover-button";
import { TrackedLink } from "@/components/site";
import type { Link as LinkData } from "@/content/schema";

/**
 * MM162: a project's links as Magic UI Interactive Hover buttons in the brand's fill. Same
 * hrefs, labels, new-tab behaviour and click tracking as LinkRow.
 */
export function ShowcaseLinks({ links, className }: { links: LinkData[]; className?: string }) {
  if (links.length === 0) return null;
  return (
    <ul className={className ?? "flex flex-wrap gap-3"}>
      {links.map((link) => (
        <li key={link.href}>
          {link.external ? (
            <TrackedLink href={link.href} trackLabel={link.label} target="_blank" rel="noopener noreferrer" className={interactiveHoverClass()}>
              <InteractiveHoverContent icon={<ExternalLink className="size-4 shrink-0" />}>{link.label}</InteractiveHoverContent>
            </TrackedLink>
          ) : (
            <Link href={link.href} className={interactiveHoverClass()}>
              <InteractiveHoverContent>{link.label}</InteractiveHoverContent>
            </Link>
          )}
        </li>
      ))}
    </ul>
  );
}
