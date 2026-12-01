"use client";

import dynamic from "next/dynamic";
import { usePathname } from "next/navigation";
import { useEffect, useSyncExternalStore } from "react";
import { attachViaHook, drainQueue } from "@/lib/analytics";
import { consentStore, loadClient, pageView } from "@/lib/analytics/first-party";
import { isHeatmapPreview } from "@/lib/heatmap/preview";

type PostHog = (typeof import("posthog-js"))["default"];
let posthog: PostHog | null = null;

/** The consent bar ships with the client chunk, not the first load; it renders only when asked. */
const ConsentBar = dynamic(() => import("@/components/consent-bar").then((m) => m.ConsentBar), { ssr: false });

/**
 * Starts the first-party SDK (MM171) right after hydration: lib/analytics/first-party/client
 * is its own chunk (consent, a page view on every route), and the consent bar comes with it.
 * Then loads posthog-js (dynamic import, off the critical path) and hands the client to
 * lib/analytics. Page views to PostHog are sent by AnalyticsPageView with content page names,
 * so automatic pageview capture is off.
 *
 * MM171 decision 6: PostHog loads only with analytics consent: `granted` (an opt-in region that
 * said yes, or the US) or `off` (not winapps.io: local dev and previews, as before). A decline
 * or a withdrawal drops its queue and opts it out. MM173 removes PostHog.
 *
 * MM172: inside the admin's framed heatmap preview (`?heatmap=1` in a frame) nothing starts —
 * no first-party client, no consent bar, no PostHog — so admin previews never count as visits.
 */
export function AnalyticsProvider() {
  if (isHeatmapPreview()) return null;
  return <Tracker />;
}

function Tracker() {
  const pathname = usePathname();
  const consent = useSyncExternalStore(consentStore.subscribe, consentStore.get, consentStore.server);
  const allowed = consent === "granted" || consent === "off";

  useEffect(() => {
    void loadClient().catch(() => {});
  }, []);
  useEffect(() => {
    if (pathname) pageView(pathname);
  }, [pathname]);

  useEffect(() => {
    if (consent === "denied") {
      drainQueue();
      posthog?.opt_out_capturing();
      attachViaHook(null);
    }
  }, [consent]);

  useEffect(() => {
    const key = process.env.NEXT_PUBLIC_POSTHOG_KEY;
    if (!key || !allowed) return;
    let cancelled = false;

    import("posthog-js").then(({ default: ph }) => {
      if (cancelled) return;
      if (posthog) {
        // Consent given again after a withdrawal in this tab.
        ph.opt_in_capturing();
        attachViaHook(ph);
        return;
      }
      posthog = ph;
      ph.init(key, {
        api_host: process.env.NEXT_PUBLIC_POSTHOG_HOST || "https://us.i.posthog.com",
        capture_pageview: false,
        capture_pageleave: true,
        autocapture: true,
        persistence: "localStorage+cookie",
        cross_subdomain_cookie: true,
        session_recording: { maskAllInputs: true },
        loaded: (loaded) => {
          if (process.env.NODE_ENV === "development") loaded.debug();
          loaded.register({ website_version: "2.0.0", platform: "web", framework: "nextjs" });
          loaded.startSessionRecording();
          attachViaHook(loaded);
        },
      });
    });

    return () => {
      cancelled = true;
    };
  }, [allowed]);

  return consent === "pending" ? null : <ConsentBar />;
}
