import { AiFillGithub, AiFillLinkedin, AiFillMediumSquare, AiFillYoutube } from "react-icons/ai";
import { FaXTwitter } from "react-icons/fa6";
import { SiLinktree } from "react-icons/si";
import { Dock } from "@/components/magicui/dock";
import { TrackedLink } from "@/components/site";
import type { Link } from "@/content/schema";

const ICONS: Record<string, React.ComponentType<{ className?: string }>> = {
  LinkedIn: AiFillLinkedin,
  GitHub: AiFillGithub,
  Medium: AiFillMediumSquare,
  X: FaXTwitter,
  YouTube: AiFillYoutube,
  Linktree: SiLinktree,
};

/** The profile's social links in a Magic UI Dock (same hrefs, rel="me" and social tracking as SocialLinks). */
export function SocialDock({ links, className }: { links: Link[]; className?: string }) {
  return (
    <Dock className={className}>
      {links.map((link) => {
        const Icon = ICONS[link.label];
        return (
          <li key={link.href} className="flex items-end">
            <TrackedLink
              href={link.href}
              kind="social"
              trackLabel={link.label}
              track={`dock:${link.label.toLowerCase()}`}
              target="_blank"
              rel="noopener noreferrer me"
              aria-label={link.label}
              className="wa-dock-item grid place-items-center rounded-full bg-white/10 text-white hover:bg-white/20 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--show-accent)"
            >
              {Icon ? <Icon className="size-1/2" /> : link.label}
            </TrackedLink>
          </li>
        );
      })}
    </Dock>
  );
}
