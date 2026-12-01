/**
 * MM172: framing headers from next.config.ts, evaluated with Next's own path and has/missing
 * matchers. Every page may be framed by this origin only; `?heatmap=1` (the Media Manipulator
 * admin's heatmap preview) also admits the admin origin; a path never gets two CSP headers.
 */
import { describe, expect, it } from "vitest";
import { getPathMatch } from "next/dist/shared/lib/router/utils/path-match";
import { matchHas } from "next/dist/shared/lib/router/utils/prepare-destination";
import type { RouteHas } from "next/dist/lib/load-custom-routes";
import nextConfig from "../../next.config";

type Rule = { source: string; has?: RouteHas[]; missing?: RouteHas[]; headers: { key: string; value: string }[] };

async function headersFor(url: string): Promise<Record<string, string>> {
  const [pathname, search = ""] = url.split("?");
  const query = Object.fromEntries(new URLSearchParams(search));
  const req = { headers: {} } as unknown as Parameters<typeof matchHas>[0];
  const out: Record<string, string> = {};
  const seen: Record<string, number> = {};
  for (const rule of (await nextConfig.headers!()) as Rule[]) {
    if (!getPathMatch(rule.source)(pathname)) continue;
    if ((rule.has || rule.missing) && !matchHas(req, query, rule.has, rule.missing)) continue;
    for (const h of rule.headers) {
      const k = h.key.toLowerCase();
      out[k] = h.value;
      seen[k] = (seen[k] ?? 0) + 1;
    }
  }
  for (const [k, n] of Object.entries(seen)) expect(n, `${url}: ${k} set ${n}x`).toBe(1);
  return out;
}

describe("framing headers", () => {
  it.each(["/", "/projects/sumrak", "/about", "/blog/x", "/privacy", "/?heatmap=0", "/?heatmaps=1", "/fonts/a.woff2"])(
    "%s may be framed by this site only",
    async (url) => {
      expect((await headersFor(url))["content-security-policy"]).toBe("frame-ancestors 'self';");
    }
  );

  it.each(["/", "/projects/sumrak", "/about?utm_source=x"])("%s with ?heatmap=1 admits the admin origin only", async (path) => {
    const url = path.includes("?") ? `${path}&heatmap=1` : `${path}?heatmap=1`;
    expect((await headersFor(url))["content-security-policy"]).toBe("frame-ancestors 'self' https://admin.media-manipulator.com;");
  });

  it("keeps the immutable cache rule on assets", async () => {
    expect((await headersFor("/sumrak/a.webp"))["cache-control"]).toBe("public, max-age=31536000, immutable");
  });

  it("sets no X-Frame-Options", async () => {
    expect((await headersFor("/"))["x-frame-options"]).toBeUndefined();
  });
});
