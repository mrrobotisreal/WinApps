import { CountUp } from "@/components/magicui/count-up";
import { MagicCard } from "@/components/magicui/magic-card";
import type { Project } from "@/content/schema";
import { cn } from "@/lib/utils";

/**
 * MM162: the project's headline figures on a dark stage. The first figure leads at display
 * size; the rest sit in a ruled grid, each counting up from 0 the first time it scrolls into
 * view (CountUp) under a Magic Card spotlight that follows the pointer. The figures and labels
 * are the content file's own, unchanged.
 */
export function ShowcaseNumbers({ numbers }: { numbers: Project["numbers"] }) {
  if (numbers.length === 0) return null;
  return (
    <MagicCard className="dark wa-stage" color="var(--show-accent)" wash="10%" gradientSize={420}>
      <dl className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4">
        {numbers.map((n, i) => (
          <div
            key={n.label}
            className={cn(
              "flex flex-col-reverse justify-end gap-1 border-(--show-edge) p-4 sm:p-5",
              "border-t [&:nth-child(-n+2)]:border-t-0 sm:[&:nth-child(-n+3)]:border-t-0 lg:[&:nth-child(-n+4)]:border-t-0",
              "border-l [&:nth-child(2n+1)]:border-l-0 sm:[&:nth-child(2n+1)]:border-l sm:[&:nth-child(3n+1)]:border-l-0 lg:[&:nth-child(3n+1)]:border-l lg:[&:nth-child(4n+1)]:border-l-0"
            )}
          >
            <dt className="text-sm text-(--show-muted)">{n.label}</dt>
            <dd
              className={cn(
                "font-semibold tabular-nums tracking-[-0.02em] text-(--show-text)",
                i === 0 ? "text-3xl text-(--show-accent) sm:text-4xl" : "text-2xl sm:text-3xl"
              )}
            >
              <CountUp value={n.value} />
            </dd>
          </div>
        ))}
      </dl>
    </MagicCard>
  );
}
