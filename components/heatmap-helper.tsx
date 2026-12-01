"use client";

import { useEffect } from "react";
import { isHeatmapPreview } from "@/lib/heatmap/preview";

/**
 * MM172: the `?heatmap=1` client island, mounted once in Providers. It renders nothing. Inside
 * the admin's framed preview it fetches the measuring code (lib/heatmap/helper.ts, its own
 * chunk) and starts answering the parent; everywhere else it does nothing at all.
 */
export function HeatmapHelper() {
  useEffect(() => {
    if (!isHeatmapPreview()) return;
    let stop: (() => void) | undefined;
    let cancelled = false;
    import("@/lib/heatmap/helper")
      .then((m) => {
        if (!cancelled) stop = m.startHeatmapHelper();
      })
      .catch(() => {});
    return () => {
      cancelled = true;
      stop?.();
    };
  }, []);
  return null;
}
