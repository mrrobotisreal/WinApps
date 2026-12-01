/**
 * MM172: the admin heatmap preview. The Media Manipulator admin panel
 * (admin.media-manipulator.com, Pages → WinApps → a page → Click heatmap) frames a real page as
 * `<path>?heatmap=1` and asks it where its `[data-section]` boxes are. While a page is that
 * preview it must not count as a visit: the analytics provider starts neither the first-party
 * client nor PostHog, and the client's own init refuses too (consent stays `pending`, which
 * sends nothing and shows no bar).
 *
 * Both conditions are required: `?heatmap=1` on a top-level tab is an ordinary visit. The
 * answer is fixed for the life of the document (the preview takes no input, so it never
 * navigates). Tiny and dependency-free: first-load code imports it.
 */

export const HEATMAP_QUERY_FLAG = "heatmap";

/** The admin panel's origin: the only parent the helper talks to in production. */
export const ADMIN_ORIGIN = "https://admin.media-manipulator.com";

let cached: boolean | null = null;

/** True when this document is the admin's framed heatmap preview. */
export function isHeatmapPreview(): boolean {
  if (cached !== null) return cached;
  if (typeof window === "undefined") return false;
  try {
    cached = window.parent !== window && new URLSearchParams(window.location.search).get(HEATMAP_QUERY_FLAG) === "1";
  } catch {
    cached = false;
  }
  return cached;
}

/**
 * The admin origin, plus any `http://localhost:<port>` under `next dev` (the literal NODE_ENV
 * check folds away in a production build).
 */
export function isAllowedParentOrigin(origin: string): boolean {
  if (origin === ADMIN_ORIGIN) return true;
  if (process.env.NODE_ENV === "development") return /^http:\/\/localhost(:\d{1,5})?$/.test(origin);
  return false;
}

/** Test hook: forget the cached answer. */
export function resetHeatmapPreviewForTests(): void {
  cached = null;
}
