// @vitest-environment jsdom
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { island } from "@/content/sicilia";
import { hotel } from "@/content/sumrak-hotel";
import Home from "../page";
import ProjectsPage from "../projects/page";
import ProjectPage, { generateStaticParams } from "../projects/[slug]/page";

vi.mock("next/font/local", () => ({ default: () => ({ className: "", variable: "" }) }));
vi.mock("@/components/showcase/sumrak-hotel/hotel.module.css", () => ({ default: {} }));
vi.mock("@/components/showcase/game-cinema.module.css", () => ({ default: {} }));
vi.mock("@/components/showcase/sicilia/sicilia.module.css", () => ({ default: {} }));

function render(element: React.ReactElement) {
  const container = document.createElement("div");
  container.innerHTML = renderToStaticMarkup(element);
  return container;
}

describe("Game trailers", () => {
  it.each([["/", Home], ["/projects", ProjectsPage]] as const)("ships both playable films in the initial HTML at %s", (path, Page) => {
    const page = render(<Page />);
    const trailers = page.querySelector("main #game-trailers")!;
    expect([...trailers.querySelectorAll("video")].map((video) => video.getAttribute("src"))).toEqual([island.film.src, hotel.film.src]);

    for (const { slug, url, film } of [island, hotel]) {
      const feature = trailers.querySelector(`#${slug}`)!;
      expect(feature.querySelector(`a[href="/projects/${slug}"]`)).toBeTruthy();
      expect(feature.querySelector(`a[href="${url}"]`)).toBeTruthy();
      expect(feature.querySelector(`img[src="/${slug}/glow.webp"]`)).toBeTruthy();
      expect(feature.querySelector(".wa-beam-dot")).toBeTruthy();
      const player = feature.querySelector("video")!;
      expect(player.getAttribute("poster")).toBe(film.poster);
      expect(player.hasAttribute("controls")).toBe(true);
      expect(player.getAttribute("preload")).toBe("none");
      expect(player.hasAttribute("autoplay")).toBe(false);
      expect([...player.querySelectorAll('track[kind="captions"]')].map((track) => track.getAttribute("srclang")))
        .toEqual(slug === "sicilia" ? ["en", "it", "pt", "ru"] : ["en", "ru"]);
      expect(player.querySelector('track[kind="chapters"]')?.getAttribute("src")).toBe(`/${slug}/chapters.vtt`);
      if (path === "/") expect(page.querySelector(`a[href="#${slug}"]`)).toBeTruthy();
    }
    if (path === "/") {
      const intro = page.querySelector('main [data-section="hero"]')!;
      const promo = page.querySelector('main [data-section="film"]')!;
      expect(page.querySelector("main [data-section]")).toBe(intro);
      expect(promo.querySelector('img[src*="winapps-promo-poster"]')).toBeTruthy();
      expect(promo.compareDocumentPosition(trailers) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    }
  });

  it("opens Sicilia with the drive and direct links to play, watch and browse the archive", async () => {
    const params = { slug: island.slug };
    expect(generateStaticParams()).toContainEqual(params);
    const page = render(await ProjectPage({ params: Promise.resolve(params) }));
    const hero = page.querySelector("main article > :first-child")!;
    expect(hero.querySelector("h1")?.textContent).toBe("Sicilia");
    expect(hero.querySelector("img[src='/sicilia/coast.jpg']")).toBeTruthy();
    const drive = hero.querySelector("video")!;
    expect(drive.hasAttribute("loop")).toBe(true);
    expect(drive.hasAttribute("muted")).toBe(true);
    expect(drive.hasAttribute("src")).toBe(false);
    const links = [...hero.querySelectorAll("a")].map((a) => a.getAttribute("href"));
    expect(links.slice(0, 3)).toEqual([island.url, island.film.src, island.archive]);
    expect(page.querySelectorAll("main #island select option")).toHaveLength(10);
    expect(page.querySelector("main .wa-scroll-progress")).toBeTruthy();
    expect(page.querySelector("#island-scene .wa-lens img")).toBeTruthy();
    expect(page.querySelector('main #nazare a')?.getAttribute("href")).toBe(island.film.src + "#t=88");
  });

  it("prerenders the game route with its own register and film", async () => {
    const params = { slug: "sumrak-hotel" };
    expect(generateStaticParams()).toContainEqual(params);
    const page = render(await ProjectPage({ params: Promise.resolve(params) }));
    expect(page.querySelector("main h1")?.textContent).toContain("Sumrak Hotel");
    expect(page.querySelector(`main a[href="${hotel.url}"]`)).toBeTruthy();
    expect(page.querySelector(`main a[href="${hotel.archive}"]`)).toBeTruthy();
    expect(page.querySelector("main .wa-scroll-progress")).toBeTruthy();
    expect(page.querySelector("main header .wa-ray")).toBeTruthy();
    expect(page.querySelector("main #register .wa-lens img")).toBeTruthy();
    expect(page.querySelector("#rooms .wa-lens img")).toBeTruthy();
    expect(page.querySelector('main a[data-track="hotel.trailer"]')?.getAttribute("href")).toBe(hotel.film.src);
  });
});
