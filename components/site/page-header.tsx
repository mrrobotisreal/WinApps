import Link from "next/link";
import { site } from "@/content/site";
import { GradientHeading } from "./gradient-heading";

export const linkClass =
  "text-orange-600 hover:text-purple-800 dark:text-orange-400 dark:hover:text-purple-300";

interface Crumb {
  label: string;
  href?: string;
}

/** Breadcrumb trail (Home first) and the page's h1, with an optional intro. Without a title, only the trail (the page renders its own h1). */
export function PageHeader({ title, crumbs = [], intro }: { title?: string; crumbs?: Crumb[]; intro?: string }) {
  const trail: Crumb[] = [{ label: site.copy.labels.home, href: "/" }, ...crumbs];
  return (
    <header data-section="header" className="space-y-6">
      <nav aria-label="Breadcrumb">
        <ol className="flex flex-wrap items-center gap-x-2 text-sm">
          {trail.map((crumb, i) => (
            <li key={crumb.label} className="flex items-center gap-2">
              {i > 0 && <span aria-hidden>/</span>}
              {crumb.href ? (
                <Link href={crumb.href} data-track={`crumb:${i === 0 ? "home" : crumb.href.split("/").filter(Boolean).join(".")}`} className={linkClass}>
                  {crumb.label}
                </Link>
              ) : (
                <span className="text-muted-foreground" aria-current="page">
                  {crumb.label}
                </span>
              )}
            </li>
          ))}
        </ol>
      </nav>
      {title && (
        <div className="text-center space-y-4">
          <GradientHeading text={title} />
          {intro && <p className="text-lg text-muted-foreground max-w-2xl mx-auto">{intro}</p>}
        </div>
      )}
    </header>
  );
}
