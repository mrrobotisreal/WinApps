import { R2 } from "../cdn";
import { Project } from "../schema";

// AA47 (media_manipulator docs/admin-app): MM Admin and the monitor, Media Manipulator's private
// admin app. Every fact below is read from the code at session time (2026-12-03); the numbers
// carry their sources. Nothing private: no hosts beyond the public domains, no thresholds.
export const mmAdmin = Project.parse({
  slug: "mm-admin",
  name: "MM Admin",
  tier: "standard",
  status: "active",
  role: "Creator, sole engineer",
  start: "2026-11",
  end: null,
  tagline: "Media Manipulator's admin panel on my phone, and a monitor that rings when it breaks.",
  summary: [
    "MM Admin is a private Android app, built for one user, that carries every section of Media Manipulator's analytics admin panel in a pocket, and the receiving end of a monitor that watches the whole product. Seventy rules run every minute against the database, the metrics and the server itself; when one finds something Critical, the phone rings through Do Not Disturb and keeps ringing until I acknowledge it.",
    "It is sideloaded, not on any store. The same analytics service now also measures this portfolio, so one switch in the app moves every chart between Media Manipulator and WinApps.",
  ],
  sections: [
    {
      id: "overview",
      heading: "What it is",
      paragraphs: [
        "Media Manipulator already had a first-party analytics service and a web admin panel. What it did not have was a way to know, at two in the morning, that the API had stopped answering or that a payment webhook was failing. MM Admin is that: a phone app with the whole panel on it, and a monitor inside the analytics service that decides what deserves a notification and how loudly.",
        "The film above was recorded in the panel's and the app's demo modes, so every number in it is sample data. It runs through the web panel first and then the same screens on the phone.",
      ],
    },
    {
      id: "phone",
      heading: "The whole panel on a phone",
      paragraphs: [
        "Five tabs: Today, Alerts, Live, Dashboards and More. Dashboards holds 24 sections, matching the web panel: Overview, Pages, Explore, Tools, Acquisition, Campaigns, Revenue, Darkroom, Motion, Aperture, Medi, Voices, Geography, Errors, Web Vitals, Consent, Reviews, Feedback, Funnels, Paths, Cohorts, Events, Insights and System, with drill-downs into single sessions and visitors. A property switcher moves the app between Media Manipulator and this site; the sections that only exist for Media Manipulator hide themselves instead of asking for data that is not there. Pages lists every page with views, read-through, active time and scroll, and each page opens to its section dwell, its Core Web Vitals and its click hot spots. Reviews is the moderation queue, every approve or reject confirmed first; Feedback is the private thumbs-up and thumbs-down inbox per tool.",
        "Live refreshes every 15 seconds. Two home-screen widgets show today's visitors, jobs, sign-ups, revenue and open incidents with a 24-hour sparkline, and an optional ongoing notification keeps a one-line ticker of who is online, updated by silent pushes only when a number changes. The app asks for a fingerprint or the screen lock on open and after five minutes away, keeps the last data it saw so it still opens with no signal, and blocks screenshots and screen recording everywhere except a demo mode that answers every request from realistic fake data.",
        "The motion is deliberate: numbers roll like an odometer when they change, charts draw themselves in, a border beam runs around a card while it is polling, and cards answer a press with a spotlight, with haptics on the buttons. The System view draws the analytics pipeline as a live diagram, each worker coloured by how recently it last ran.",
      ],
    },
    {
      id: "monitor",
      heading: "A monitor that rings",
      paragraphs: [
        "The monitor is a worker inside the analytics service. Every minute it reads Postgres, Prometheus, the service's own metrics, `nvidia-smi`, systemd unit state and a set of dependency and certificate probes, and evaluates 70 rules: server errors and slow responses, failing and stuck jobs, disk, memory and GPU temperature, the analytics pipeline's own data loss, billing that has stopped working, AI spend, abuse and security signals, traffic drops and spikes, and milestones worth a smile. Rules are code with tunable parameters, never ad-hoc queries, and every change to one, from the phone or the web, is written to an audit log.",
        "Firing rules group into one incident instead of a storm, and a known cause suppresses its effects: when the API is down, the error and job alarms it explains are recorded under it and stay silent. A Critical incident goes out on its own alarm channel, played on the alarm stream by a small Kotlin module so it is heard in silent mode too, rings through Do Not Disturb, repeats until it is acknowledged from the notification or the incident screen, and sends an email if nobody has after 15 minutes. Everything below Critical waits through quiet hours and arrives as one morning summary. A test phone can only register as a test device, so it never receives a real alert.",
        "Apart from two day-one Criticals (a burst of API errors, and the monitor itself going blind), every rule ships in shadow mode, where it records what it would have sent without sending it, and is armed only after a backtest against past data and a review of its shadow log. An Alert quality page then keeps each armed rule honest: how often it fired, how often the alert was opened, how long it took to open and to acknowledge, and how many fixed themselves before anyone looked.",
      ],
      bullets: [
        "Six Android notification channels: Critical alarms, Warnings, Revenue, Activity, Recaps and Status",
        "Incidents with notes, snooze and maintenance mode, and runbook text on every rule",
        "Rules, settings, the shadow log and arming on the phone and on the web, every change audited",
      ],
    },
    {
      id: "events",
      heading: "Sign-ups, subscribers and recaps",
      paragraphs: [
        "Business events come from the main Go API through a transactional outbox: a row is written with the change it describes (inside the same database transaction for billing), then delivered at least once to the monitor, which drops duplicates. Nine kinds travel that way, among them a new sign-up, a new subscriber or plan change, a failed payment, a cancellation, a contact-form message, a new review and a tool-feedback report. No payload carries an email, a name, a user id or a payment detail.",
        "Recaps arrive on their own channel. The daily one at eight in the morning and the evening check-in, which compares today so far with the same time yesterday and stays silent when nothing moved, are numbers only and cost nothing to make. The weekly and monthly recaps add an AI section written by the panel's own insights engine from computed facts it has to cite; the numbers go out first, and the section's cost is shown on the recap.",
      ],
    },
    {
      id: "watchdog",
      heading: "A watchdog outside the server",
      paragraphs: [
        "A monitor running on the server cannot report that the server is gone. That job belongs to a Cloudflare Worker, built and next to be deployed, which probes the site, the API, the analytics service and the monitor's own heartbeat every minute from Cloudflare's network. When they stop answering it sends the alarm push and the escalation email itself, takes the acknowledgement from the phone, reports the outage back to the monitor once everything recovers, and has a drill mode that fails one probe on purpose so the whole path can be tested without taking anything down.",
      ],
    },
    {
      id: "web-panel",
      heading: "The same controls on the web",
      paragraphs: [
        "The web admin panel gained the monitor's pages too: Alerts with the incident list and each incident's timeline, Recaps, Rules and settings, and Alert quality. The phone and the panel read the same API and parse it with the same Zod schemas: a sync script copies the panel's schemas and helpers into the app, and the app's gates fail when the copy drifts.",
      ],
    },
    {
      id: "analytics",
      heading: "First-party analytics for two sites",
      paragraphs: [
        "Under all of it is Media Manipulator's own analytics service in Go and Postgres: consent-gated events from the website and the Android app, rollups, funnels, cohorts, heatmaps and Web Vitals. It now serves two properties, Media Manipulator and this portfolio. The server stamps the property from the write key or the request's origin and never trusts the client to say which site it is, and anything that does not ask for a property gets Media Manipulator, so every existing number stayed exactly as it was.",
      ],
    },
    {
      id: "stack",
      heading: "How it is built",
      paragraphs: [
        "Expo SDK 57 and React Native 0.86 in TypeScript, with Expo Router, NativeWind on Darkroom's design tokens, TanStack Query for server data, Zustand and MMKV for local state, Reanimated for the motion, and charts drawn with react-native-svg and d3. Firebase Auth signs in against an allowlist, Firebase Cloud Messaging carries the pushes, and Crashlytics catches crashes. Two local Expo modules in Kotlin do what JavaScript cannot: the alarm ringer and the secure-window switch for demo mode.",
        "Builds are local and the release is a sideloaded APK; JavaScript changes ship over the air with EAS Update on a native-fingerprint runtime version, so a change that needs a new binary cannot slip out as an update. More than 1,700 Jest tests cover the app.",
      ],
    },
  ],
  numbers: [
    // media-manipulator-analytics internal/monitor/rules/selftest.go all(): 70 registered rules
    // (incl. the self-test; registry checked by rules_test.go TestDefaultRegistryBuilds), 2026-12-03.
    { label: "Monitor rules", value: "70" },
    // admin-app src/screens/dashboards/sections.ts: 24 sections.
    { label: "Dashboard sections", value: "24" },
    // admin-app src/push/channels.ts CHANNELS: critical, warning, revenue, info, recap, status.
    { label: "Alert channels", value: "6" },
    // media-manipulator-analytics internal/monitor/recap: daily, evening, weekly, monthly.
    { label: "Recaps", value: "4" },
    // media_manipulator_api internal/notifyoutbox/types.go Types.
    { label: "Outbox event types", value: "9" },
    // media-manipulator-analytics internal/property/property.go: mm, winapps.
    { label: "Sites measured", value: "2" },
    // admin-app app.config.ts widgets: TodayTile, TodayWide.
    { label: "Home-screen widgets", value: "2" },
    // admin-app Jest at AA53 (docs/admin-app/ADMIN_APP_TICKETS.md: 130 suites / 1774 tests).
    { label: "App tests", value: "1,700+" },
  ],
  tech: [
    "TypeScript",
    "Expo",
    "React Native",
    "Expo Router",
    "NativeWind",
    "TanStack Query",
    "Zustand",
    "MMKV",
    "Zod",
    "Reanimated",
    "d3",
    "Kotlin",
    "Firebase Auth",
    "Firebase Cloud Messaging",
    "Crashlytics",
    "EAS Update",
    "Go",
    "Postgres",
    "Prometheus",
    "Cloudflare Workers",
    "Resend",
    "Next.js",
  ],
  links: [
    { label: "Media Manipulator case study", href: "/projects/media-manipulator" },
    { label: "Visit media-manipulator.com", href: "https://www.media-manipulator.com", external: true },
  ],
  media: {
    // Mitch's 150 s promo (uploaded 2026-12-03, 1920×1080). It ends on the same Media Manipulator
    // end card as the launch film, so it reuses that poster and its 160 px glow; no new asset.
    film: {
      kind: "video",
      src: `${R2}/media-manipulator/MM_Admin_150.mp4`,
      poster: "/media-manipulator/launch-150-poster.webp",
      alt: "MM Admin promo film, recorded in demo mode with sample data: the web admin panel's Overview, the pages people are on right now, the tools leaderboard, funnels and paths, revenue, the Aperture and Medi pages, a world map and country ranking, Web Vitals, review approval, tool feedback and AI insights that cite computed facts, then the Android app beside the panel with Today, Live, Overview, Darkroom, Web Vitals, morning and evening recaps and the System pipeline, ending on the Media Manipulator logo and media-manipulator.com",
      width: 1920,
      height: 1080,
    },
    gallery: [],
  },
  seo: {
    title: "MM Admin — Media Manipulator's admin app and monitor",
    description:
      "A private Android app with the whole analytics panel, and a 70-rule monitor that rings through Do Not Disturb when Media Manipulator breaks. By Mitch Wintrow.",
  },
  order: 4,
});
