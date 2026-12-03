/**
 * MM162: the motion-free Magic UI pieces on the showcase pages render their real content on
 * the server (so the pages read right without JS and to crawlers).
 */
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { CountUp, parseFigure } from "./count-up";
import { rays } from "./light-rays";
import { Marquee } from "./marquee";
import { WordRotate } from "./word-rotate";
import { Lens } from "./lens";
import { showcases } from "@/content/showcase";
import { R2 } from "@/content/cdn";

describe("CountUp", () => {
  it("parses every figure shape the content uses", () => {
    expect(parseFigure("65,171")).toMatchObject({ prefix: "", target: 65171, suffix: "", grouped: true });
    expect(parseFigure("~119k lines")).toMatchObject({ prefix: "~", target: 119, suffix: "k lines" });
    expect(parseFigure("95+")).toMatchObject({ target: 95, suffix: "+" });
    expect(parseFigure("3 months")).toMatchObject({ target: 3, suffix: " months" });
    expect(parseFigure("n/a")).toBeNull();
  });

  it("server-renders the real value, with an sr-only copy", () => {
    const html = renderToStaticMarkup(<CountUp value="1,800+" />);
    expect(html).toContain('aria-hidden="true">1,800+</span>');
    expect(html).toContain('<span class="sr-only">1,800+</span>');
  });
});

describe("LightRays", () => {
  it("lays out the same rays every time for a seed (server and client agree)", () => {
    expect(rays(6, 16, 11)).toEqual(rays(6, 16, 11));
    expect(rays(6, 16, 11)).not.toEqual(rays(6, 16, 5));
  });
});

describe("Marquee", () => {
  it("reads each item once: the repeats are aria-hidden", () => {
    const html = renderToStaticMarkup(
      <Marquee as="ul" repeat={3}>
        <li>Go</li>
      </Marquee>
    );
    expect(html.match(/<ul/g)).toHaveLength(3);
    expect(html.match(/<ul aria-hidden="true"/g)).toHaveLength(2);
  });
});

describe("WordRotate", () => {
  it("puts every word in the HTML, one active, and hides the slot from screen readers", () => {
    const html = renderToStaticMarkup(<WordRotate words={["Convert", "Compress", "Trim"]} />);
    expect(html).toContain('aria-hidden="true"');
    expect(html.match(/data-state="active"/g)).toHaveLength(1);
    for (const w of ["Convert", "Compress", "Trim"]) expect(html).toContain(w);
  });
});

describe("Lens", () => {
  it("is a plain wrapper without a zoom source, and keeps the picture untouched with one", () => {
    expect(renderToStaticMarkup(<Lens>x</Lens>)).toBe("<div>x</div>");
    const html = renderToStaticMarkup(<Lens zoomSrc="/a.webp">pic</Lens>);
    expect(html).toContain("wa-lens");
    expect(html).toContain("pic");
    expect(html).not.toContain("/a.webp"); // the hi-res copy loads on first hover only
  });
});

describe("showcase content", () => {
  it("maps every Сумрак screenshot to a local hi-res copy", () => {
    const { zoomSrc } = showcases.sumrak;
    expect(zoomSrc(`${R2}/sumrak/Screenshot_016_540.jpg`)).toBe("/sumrak/hd/016.webp");
    expect(zoomSrc(`${R2}/sumrak/Screenshot_Widget_540.jpg`)).toBe("/sumrak/hd/Widget.webp");
    expect(zoomSrc(`${R2}/sumrak/Reading_540.mp4`)).toBeNull();
  });

  it("lays out Сумрак, Media Manipulator, CreaTV and MM Admin (in MM's brand) as showcases, nothing else", () => {
    expect(Object.keys(showcases).sort()).toEqual(["creatv", "media-manipulator", "mm-admin", "sumrak"]);
    expect(showcases["mm-admin"].brand).toBe("mm");
  });

  it("gives every other project page the WinApps-palette showcase, its screenshots under a Lens", async () => {
    const { projects } = await import("@/content/projects");
    const { showcaseFor } = await import("@/content/showcase");
    const voizy = projects.find((p) => p.slug === "voizy")!;
    const s = showcaseFor(voizy);
    expect(s.brand).toBe("winapps");
    expect(s.icon?.src).toBe(voizy.media.logo!.src);
    expect(s.zoomSrc(voizy.media.gallery[0].src)).toBe(voizy.media.gallery[0].src);
    expect(showcaseFor(projects.find((p) => p.slug === "sumrak")!).brand).toBe("sumrak");
  });

  it("names a real flow section and a real marquee section on each page", async () => {
    const { projects } = await import("@/content/projects");
    for (const [slug, s] of Object.entries(showcases)) {
      const p = projects.find((x) => x.slug === slug)!;
      const ids = p.sections.map((x) => x.id);
      if (s.flow) expect(ids).toContain(s.flow.section);
      if (s.marqueeSection) expect(ids).toContain(s.marqueeSection);
    }
  });
});
