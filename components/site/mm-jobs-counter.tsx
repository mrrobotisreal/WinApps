"use client";

import { useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import { useAfterIdle } from "@/components/magicui/use-after-idle";
import { site } from "@/content/site";
import { formatCount } from "@/lib/format-count";
import { MM_JOBS_PATH, MM_JOBS_TTL_SECONDS, parseMmJobs, type MmJobs } from "@/lib/mm-jobs";
import { cn } from "@/lib/utils";

/**
 * MM161: the live "N jobs completed on Media Manipulator" line on the MM project page.
 *
 * - Reads the same-origin proxy `/api/mm-jobs` (never the MM API directly) on mount, then
 *   every 30 s while the tab is visible; a tab that comes back after 30 s asks at once.
 * - FAILS SILENT: until the first good body, or if the proxy never answers, it renders
 *   nothing. The number is never faked, so there is no static fallback and no 0 or dash.
 *   A later failed poll keeps the last real number on screen.
 * - The NumberTicker (and with it `motion`) is a lazy chunk fetched after idle, never part
 *   of the first load (components/magicui/motion-split.test.ts). The line appears once the
 *   number and the chunk are both in, so it counts up 0 → N in one motion; if the chunk
 *   fails, or there is no IntersectionObserver, the plain number shows instead.
 * - The ticker and the live dot animate even with "Reduce motion" on (Mitch, 2026-11-28);
 *   the root carries `.wa-motion-always` (app/globals.css).
 */
const LOCALE = "en-US";
const NUMBER_CLASS = "font-semibold text-mm-coral";

/** The number as plain text, in the ticker's own box, so a swap between the two shifts nothing. */
function PlainNumber({ value }: { value: number }) {
  return <span className={cn("inline-block tabular-nums", NUMBER_CLASS)}>{formatCount(value, LOCALE)}</span>;
}

const NumberTicker = dynamic(() => import("@/components/magicui/number-ticker").then((m) => m.NumberTicker), {
  ssr: false,
  // The count-up starts from 0, so the frame or two before the ticker mounts shows 0 as well.
  loading: () => <PlainNumber value={0} />,
});

const POLL_MS = MM_JOBS_TTL_SECONDS * 1000;

/** The latest real count, polled every 30 s while the tab is visible; null until one arrives. */
export function useMmJobs(): MmJobs | null {
  const [data, setData] = useState<MmJobs | null>(null);
  const lastFetch = useRef(0);

  useEffect(() => {
    let live = true;
    const load = async () => {
      lastFetch.current = Date.now();
      try {
        const res = await fetch(MM_JOBS_PATH, { credentials: "omit" });
        if (!res.ok) return;
        const stats = parseMmJobs(await res.json());
        if (live && stats) setData(stats);
      } catch {
        // Offline or a bad body: keep whatever real number is already on screen.
      }
    };
    const tick = () => {
      if (!document.hidden) void load();
    };
    const onVisible = () => {
      if (!document.hidden && Date.now() - lastFetch.current >= POLL_MS) void load();
    };
    void load();
    const id = window.setInterval(tick, POLL_MS);
    document.addEventListener("visibilitychange", onVisible);
    return () => {
      live = false;
      window.clearInterval(id);
      document.removeEventListener("visibilitychange", onVisible);
    };
  }, []);

  return data;
}

/** Whether the ticker chunk is in: null while it loads, then true, or false if it cannot run. */
function useTickerChunk(): boolean | null {
  const idle = useAfterIdle();
  const [ready, setReady] = useState<boolean | null>(null);
  useEffect(() => {
    if (!idle) return;
    let live = true;
    if (typeof IntersectionObserver === "undefined") {
      queueMicrotask(() => live && setReady(false));
    } else {
      import("@/components/magicui/number-ticker").then(
        () => live && setReady(true),
        () => live && setReady(false)
      );
    }
    return () => {
      live = false;
    };
  }, [idle]);
  return ready;
}

function LiveDot() {
  return (
    <span aria-hidden="true" className="relative inline-flex size-2 shrink-0">
      <span className="absolute inset-0 animate-ping rounded-full bg-mm-coral-dot opacity-60" />
      <span className="relative inline-flex size-2 rounded-full bg-mm-coral-dot" />
    </span>
  );
}

export function MmJobsCounter({ className }: { className?: string }) {
  const data = useMmJobs();
  const ticker = useTickerChunk();
  if (!data || ticker === null) return null;

  return (
    <p
      className={cn(
        "wa-motion-always inline-flex items-center gap-2.5 rounded-full border bg-card px-3 py-1 text-sm text-muted-foreground",
        className
      )}
      data-testid="mm-jobs-counter"
    >
      <LiveDot />
      <span aria-hidden="true">
        {ticker ? (
          <NumberTicker startValue={0} value={data.jobsCompleted} locale={LOCALE} className={NUMBER_CLASS} />
        ) : (
          <PlainNumber value={data.jobsCompleted} />
        )}{" "}
        {site.copy.labels.mmJobsCompleted}
      </span>
      <span className="sr-only">
        {formatCount(data.jobsCompleted, LOCALE)} {site.copy.labels.mmJobsCompleted}
      </span>
    </p>
  );
}

export default MmJobsCounter;
