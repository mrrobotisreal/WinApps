/**
 * MM171: the first-load face of the first-party SDK. The client itself (./client: consent,
 * queue, outbox, sessions) is its own chunk, fetched right after hydration by
 * AnalyticsProvider, so the first load carries only this shim. Calls made before it arrives
 * wait here (at most 50) and run once it has resolved a stored choice.
 */
import type { Action } from "./shared";
import type { Consent } from "./client";

type Client = typeof import("./client");
let client: Client | null = null;
let loading: Promise<Client> | null = null;
const waiting: Array<(c: Client) => void> = [];

/** Fetch and start the client (once). */
export function loadClient(): Promise<Client> {
  loading ??= import("./client").then((c) => {
    c.initAnalytics();
    client = c;
    for (const f of waiting.splice(0)) f(c);
    return c;
  });
  return loading;
}

const run = (f: (c: Client) => void) => {
  if (client) f(client);
  else if (waiting.length < 50) waiting.push(f);
};

/** The consent state as a store for useSyncExternalStore; `pending` until the client is in. */
export const consentStore = {
  subscribe(f: () => void) {
    let off: (() => void) | undefined;
    let live = true;
    loadClient()
      .then((c) => {
        if (!live) return;
        off = c.subscribe(f);
        f();
      })
      .catch(() => {});
    return () => {
      live = false;
      off?.();
    };
  },
  get: (): Consent => client?.getConsent() ?? "pending",
  server: (): Consent => "pending",
};

/** A route rendered. */
export const pageView = (path: string) => run((c) => c.pageView(path));

/** A `ui_interaction` (see client.interact). */
export const interact = (name: string, action: Action, value?: string) => run((c) => c.interact(name, action, value));

/** "Privacy choices": reopen the consent bar. */
export const reopen = () => {
  run((c) => c.reopen());
  void loadClient().catch(() => {});
};

/** Storage is allowed: analytics consent is on file (or the client says so). */
export function canStore(): boolean {
  if (client) return client.canStore();
  try {
    return JSON.parse(localStorage.getItem("wa.consent") ?? "{}").a === "granted";
  } catch {
    return false;
  }
}
