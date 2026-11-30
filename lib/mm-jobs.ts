/**
 * Media Manipulator's public job count (MM161), shared by the same-origin proxy
 * (app/api/mm-jobs/route.ts) and the live line on the MM project page.
 *
 * Upstream: `GET https://api.media-manipulator.com/api/stats/public` → `{ jobsCompleted, asOf }`
 * (MM145; every completed server job plus Motion exports, cached 30 s by the API).
 */
export const MM_JOBS_UPSTREAM = "https://api.media-manipulator.com/api/stats/public";
export const MM_JOBS_PATH = "/api/mm-jobs";
/** One upstream call per window, and the page polls on the same beat. */
export const MM_JOBS_TTL_SECONDS = 30;

export interface MmJobs {
  jobsCompleted: number;
  asOf: string;
}

/**
 * A real, positive count and a parseable timestamp, or nothing. A counter that shows 0 or a
 * dash is a claim the product cannot back up, so anything else renders nothing.
 */
export function parseMmJobs(body: unknown): MmJobs | null {
  if (!body || typeof body !== "object" || Array.isArray(body)) return null;
  const { jobsCompleted, asOf } = body as Record<string, unknown>;
  if (typeof jobsCompleted !== "number" || !Number.isSafeInteger(jobsCompleted) || jobsCompleted <= 0) return null;
  if (typeof asOf !== "string" || Number.isNaN(Date.parse(asOf))) return null;
  // Only these two fields ever leave this function, whatever else the body carries.
  return { jobsCompleted, asOf };
}
