// @vitest-environment jsdom
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { hotel } from "@/content/sumrak-hotel";
import Home from "../page";
import ProjectsPage from "../projects/page";
import ProjectPage, { generateStaticParams } from "../projects/[slug]/page";

vi.mock("next/font/local", () => ({ default: () => ({ className: "", variable: "" }) }));
vi.mock("@/components/showcase/sumrak-hotel/hotel.module.css", () => ({ default: {} }));

function render(element: React.ReactElement) {
  const container = document.createElement("div");
  container.innerHTML = renderToStaticMarkup(element);
  return container;
}

describe("Sumrak Hotel delivery", () => {
  it.each([["/", Home], ["/projects", ProjectsPage]] as const)("puts a playable trailer and project link on %s", (path, Page) => {
    const page = render(<Page />);
    const feature = page.querySelector("main #sumrak-hotel")!;
    expect(feature.querySelector('a[href="/projects/sumrak-hotel"]')).toBeTruthy();
    const player = feature.querySelector("video")!;
    expect(player.getAttribute("src")).toBe(hotel.film.src);
    expect(player.getAttribute("poster")).toBe(hotel.film.poster);
    expect(player.hasAttribute("controls")).toBe(true);
    expect(player.getAttribute("preload")).toBe("none");
    expect(player.hasAttribute("autoplay")).toBe(false);
    expect([...player.querySelectorAll('track[kind="captions"]')].map((track) => track.getAttribute("srclang"))).toEqual(["en", "ru"]);
    if (path === "/") expect(page.querySelector('a[href="#sumrak-hotel"]')).toBeTruthy();
  });

  it("prerenders the game route with its own register and film", async () => {
    const params = { slug: "sumrak-hotel" };
    expect(generateStaticParams()).toContainEqual(params);
    const page = render(await ProjectPage({ params: Promise.resolve(params) }));
    expect(page.querySelector("main h1")?.textContent).toContain("Sumrak Hotel");
    expect(page.querySelector("main #register")).toBeTruthy();
    expect(page.querySelector('main a[data-track="hotel.trailer"]')?.getAttribute("href")).toBe(hotel.film.src);
  });
});
