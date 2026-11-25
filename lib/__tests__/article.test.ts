import { describe, expect, it } from "vitest";
import { fractionText, headingId, parseArticle, parseFraction } from "@/lib/article";
import { formatLongDate } from "@/lib/prose";

const sample = [
  "<!-- note -->",
  "[[ COVER | media/cover-b.jpg ]]",
  "",
  "# Title here",
  "",
  "Intro *line*.",
  "",
  "[[ M4 | media/final/m04-tap-word.jpg | Tap a word: it opens. ]]",
  "",
  "## Next",
  "",
  "$$\\text{readiness} = \\frac{\\text{correct} + 15}{\\text{answered} + 30}$$",
  "",
  "After.",
].join("\n");

describe("article parser", () => {
  const parsed = parseArticle(sample);

  it("takes the first # heading as the title and drops comments and the cover", () => {
    expect(parsed.title).toBe("Title here");
    expect(JSON.stringify(parsed.segments)).not.toMatch(/COVER|note|# Title/);
  });

  it("splits markdown, media inserts (with captions containing colons) and formulas in order", () => {
    expect(parsed.segments).toEqual([
      { kind: "markdown", text: "Intro *line*." },
      { kind: "media", id: "M4", caption: "Tap a word: it opens." },
      { kind: "markdown", text: "## Next" },
      { kind: "formula", tex: "\\text{readiness} = \\frac{\\text{correct} + 15}{\\text{answered} + 30}" },
      { kind: "markdown", text: "After." },
    ]);
  });

  it("reads the fraction formula and renders it as text", () => {
    const f = parseFraction("\\text{readiness} = \\frac{\\text{correct} + 15}{\\text{answered} + 30}")!;
    expect(f).toEqual({ lhs: "readiness", numerator: "correct + 15", denominator: "answered + 30" });
    expect(fractionText(f)).toBe("readiness = (correct + 15) / (answered + 30)");
    expect(parseFraction("E = mc^2")).toBeNull();
  });

  it("makes stable heading anchors and long dates", () => {
    expect(headingId("Check in at Отель «Сумрак»")).toBe("check-in-at-отель-сумрак");
    expect(headingId("The sun rises in the East... East Europe")).toBe("the-sun-rises-in-the-east-east-europe");
    expect(formatLongDate("2026-11-22")).toBe("November 22, 2026");
  });
});
