import localFont from "next/font/local";

/**
 * MM162: Сумрак's wordmark face, Rubik Wet Paint 400 (OFL, app/fonts/RubikWetPaint-OFL.txt),
 * as the app sets it. Subset to the six glyphs of «Сумрак» (3.7 KB), because the brand uses it
 * for that one word and nothing else (sumrak-brand-motion skill).
 */
export const sumrakWordmark = localFont({
  src: "../app/fonts/RubikWetPaint-Sumrak.woff2",
  variable: "--font-sumrak-wordmark",
  weight: "400",
  display: "block",
  preload: true,
});
