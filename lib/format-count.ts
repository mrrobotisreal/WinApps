/**
 * A whole-number count in a locale ("1,234" / "1 234" / "1.234"), for the live jobs
 * counter (MM161). Its own module, free of `motion`, so the counter can format the number
 * without pulling the animation library into the page's first load.
 */
const formatters = new Map<string, Intl.NumberFormat>();

export function formatCount(value: number, locale = "en-US", decimalPlaces = 0): string {
  const key = `${locale}|${decimalPlaces}`;
  let f = formatters.get(key);
  if (!f) {
    const options = { minimumFractionDigits: decimalPlaces, maximumFractionDigits: decimalPlaces };
    try {
      f = new Intl.NumberFormat(locale, options);
    } catch {
      f = new Intl.NumberFormat("en-US", options);
    }
    formatters.set(key, f);
  }
  return f.format(Number(value.toFixed(decimalPlaces)));
}
