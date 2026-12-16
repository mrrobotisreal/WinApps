/** Labels and sources used by both the inline players and the full project pages. */
export const gameSlugs = ["sicilia", "sumrak-hotel"] as const;
export type GameSlug = typeof gameSlugs[number];

export function isGame(slug: string): slug is GameSlug {
  return gameSlugs.some((game) => game === slug);
}

export const captionLanguages = {
  sicilia: { en: "English", it: "Italiano", pt: "Português", ru: "Русский" },
  "sumrak-hotel": { en: "English", ru: "Русский" },
} satisfies Record<GameSlug, Record<string, string>>;

export function filmTime(seconds: number) {
  return `${Math.floor(seconds / 60)}:${String(Math.floor(seconds % 60)).padStart(2, "0")}`;
}
