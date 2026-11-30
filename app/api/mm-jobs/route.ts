import { MM_JOBS_TTL_SECONDS, MM_JOBS_UPSTREAM, parseMmJobs } from "@/lib/mm-jobs";

/**
 * MM161: a same-origin proxy for Media Manipulator's public job count, so the browser never
 * calls the MM API (no CORS change on either side) and every visitor shares one upstream call
 * per 30 s:
 *
 *  - the server fetch sits in Next's data cache for 30 s (`next.revalidate`), and
 *  - the response is CDN-cacheable for 30 s, then served stale for up to 60 s while it
 *    refreshes (browsers ignore `s-maxage`, so each poll asks the edge, never a stale tab cache).
 *
 * The body is validated and rebuilt from its two fields. Any upstream failure (network,
 * timeout, non-2xx, malformed JSON or shape) is a 503 that is never cached; the page then
 * renders nothing.
 */
const OK_CACHE = `public, s-maxage=${MM_JOBS_TTL_SECONDS}, stale-while-revalidate=${MM_JOBS_TTL_SECONDS * 2}`;
const UPSTREAM_TIMEOUT_MS = 5000;

function unavailable() {
  return Response.json({ error: "unavailable" }, { status: 503, headers: { "Cache-Control": "no-store" } });
}

export async function GET() {
  try {
    const res = await fetch(MM_JOBS_UPSTREAM, {
      headers: { Accept: "application/json" },
      next: { revalidate: MM_JOBS_TTL_SECONDS },
      signal: AbortSignal.timeout(UPSTREAM_TIMEOUT_MS),
    });
    if (!res.ok) return unavailable();
    const stats = parseMmJobs(await res.json());
    if (!stats) return unavailable();
    return Response.json(stats, { headers: { "Cache-Control": OK_CACHE } });
  } catch {
    return unavailable();
  }
}
