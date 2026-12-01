import { PromoSlot } from "./schema";

// Mitch's Media Manipulator leaderboard (728×90, 2026-11-30) fills both home slots; it replaced
// the CreaTV creative (D04). WebP is the smallest of the three exports Mitch made (18.7 KB vs
// 23 KB JPG, 96 KB PNG) and every browser the site supports reads it. MM assets come only from
// media-manipulator-ui or Mitch, never R2.
const mmLeaderboard = {
  kind: "image" as const,
  src: "/media-manipulator/promo-leaderboard.webp",
  alt: "Media Manipulator: manipulate media, master the outcome",
  width: 728,
  height: 90,
};

/** Every click lands on MM's /sign-up page, tagged with the WinApps page and slot (utm_medium). */
const MM_SIGNUP = "https://www.media-manipulator.com/sign-up";

export const promos: PromoSlot[] = [
  { id: "home-top", product: "media-manipulator", creative: mmLeaderboard, href: MM_SIGNUP, enabled: true },
  { id: "home-bottom", product: "media-manipulator", creative: mmLeaderboard, href: MM_SIGNUP, enabled: true },
].map((slot) => PromoSlot.parse(slot));

/**
 * The link a promo slot opens (Mitch, 2026-11-30): `utm_source=winapps`, `utm_medium=<page>_<slot>`
 * (e.g. `home_top`), `utm_campaign=portfolio-promo`, plus the slot's referral code if it has one.
 */
export function promoHref(slot: PromoSlot, page: string): string {
  const url = new URL(slot.href);
  if (slot.referral) url.searchParams.set("referral_code", slot.referral);
  url.searchParams.set("utm_source", "winapps");
  url.searchParams.set("utm_medium", `${page}_${slot.id.replace(/^home-/, "")}`);
  url.searchParams.set("utm_campaign", "portfolio-promo");
  return url.toString();
}
