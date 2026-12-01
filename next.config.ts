import type { NextConfig } from "next";

/**
 * MM172: framing. Until now the site sent no framing header at all, so any site could frame it.
 * Every route may now be framed by this origin only, except the admin heatmap preview: the
 * Media Manipulator admin panel frames a real page as `<path>?heatmap=1`, and only that request
 * also admits the admin origin (and, under `next dev` only, a localhost admin). The two rules
 * split on the query flag with `has` / `missing`, so a path never gets two frame-ancestors.
 * `next.config.test.ts` evaluates them with Next's own matchers.
 */
export const ADMIN_FRAME_ORIGIN = "https://admin.media-manipulator.com";
const ADMIN_FRAME_ANCESTORS =
  process.env.NODE_ENV === "development" ? `${ADMIN_FRAME_ORIGIN} http://localhost:*` : ADMIN_FRAME_ORIGIN;
const HEATMAP_QUERY = [{ type: "query" as const, key: "heatmap", value: "1" }];

const nextConfig: NextConfig = {
  async headers() {
    // Content-addressed by filename and never edited in place: cache for a year.
    const immutable = [{ key: "Cache-Control", value: "public, max-age=31536000, immutable" }];
    const rules = ["/fonts/:path*", "/sumrak/:path*", "/media-manipulator/:path*", "/creatv/:path*"].map((source) => ({
      source,
      headers: immutable,
    }));
    return [
      ...rules,
      {
        source: "/:path*",
        missing: HEATMAP_QUERY,
        headers: [{ key: "Content-Security-Policy", value: "frame-ancestors 'self';" }],
      },
      {
        source: "/:path*",
        has: HEATMAP_QUERY,
        headers: [{ key: "Content-Security-Policy", value: `frame-ancestors 'self' ${ADMIN_FRAME_ANCESTORS};` }],
      },
    ];
  },
  async rewrites() {
    // Markdown twins of each project, role and in-repo blog page (for /llms.txt readers).
    return [
      { source: "/blog/:slug.md", destination: "/md/blog/:slug" },
      { source: "/projects/:slug.md", destination: "/md/projects/:slug" },
      { source: "/portfolio/:slug.md", destination: "/md/portfolio/:slug" },
    ];
  },
  async redirects() {
    return [
      { source: "/projects/rss-today", destination: "/projects", permanent: true },
      { source: "/projects/media-manipulator-pro", destination: "/projects/media-manipulator", permanent: true },
      { source: "/projects/aspire-to-expand", destination: "/projects", permanent: true },
      { source: "/about/mitchell-wintrow", destination: "/about", permanent: true },
      { source: "/products/journey-app", destination: "/projects/journey-app", permanent: true },
      { source: "/portfolio/flashmock", destination: "/portfolio/mirror", permanent: true },
      { source: "/portfolio/double-raven", destination: "/portfolio/double-raven-2025", permanent: true },
    ];
  },
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "winapps-solutions-llc.s3.us-west-2.amazonaws.com",
        port: "",
        pathname: "/**",
      },
      {
        protocol: "https",
        hostname: "pub-c0247ba91a4a415a9ff6d54583d7667c.r2.dev",
        port: "",
        pathname: "/**",
      },
      {
        protocol: "https",
        hostname: "pub-78793ece177d4113887533c21c99d3b4.r2.dev",
        port: "",
        pathname: "/**",
      },
      {
        protocol: "https",
        hostname: "pub-2c90fb271b9b4f08bffffbf1179f9627.r2.dev",
        port: "",
        pathname: "/**",
      },
      {
        protocol: "https",
        hostname: "pub-5e3f5f69f6bd4f2fb6bc741e03f34851.r2.dev",
        port: "",
        pathname: "/**",
      },
    ],
  },
};

export default nextConfig;
