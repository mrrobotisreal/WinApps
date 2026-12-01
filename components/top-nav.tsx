"use client";

import { MenuIcon } from "lucide-react";
import { AnimatedThemeToggler } from "@/components/magicui/animated-theme-toggler";
import Image from "next/image";
import Link from "next/link";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Button } from "@/components/ui/button";
import {
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuTrigger,
} from "@/components/ui/navigation-menu";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { profile } from "@/content/profile";
import { site } from "@/content/site";
import { trackNavigation, trackResumeDownload } from "@/lib/analytics";
import { interact } from "@/lib/analytics/first-party";
import { navName } from "@/lib/analytics/first-party/shared";

const { labels } = site.copy;

const itemClass =
  "block select-none rounded-md p-3 text-sm font-medium leading-none no-underline outline-none transition-colors hover:bg-accent hover:text-accent-foreground focus:bg-accent focus:text-accent-foreground";
const topLinkClass =
  "text-white font-semibold bg-transparent hover:bg-white/10 focus:bg-white/10 px-4 py-2 rounded-md transition-colors";
const gradientLabel =
  "bg-gradient-to-b from-purple-300 dark:from-orange-300 to-purple-900 dark:to-orange-900 bg-clip-text text-transparent";

/**
 * The Magic UI animated theme toggler with Media Manipulator's triangle reveal (MM147): the new
 * theme grows from this button as a triangle. Same 40px round ghost button as before.
 */
function ThemeToggle() {
  return (
    <AnimatedThemeToggler
      variant="triangle"
      aria-label={labels.toggleTheme}
      data-track="nav.theme"
      data-track-auto="off"
      onThemeChange={(next) => interact("nav.theme", "toggle", next)}
      className="relative inline-flex size-10 items-center justify-center rounded-full text-orange-300 transition-colors hover:bg-gray-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orange-300 dark:text-gray-100 dark:hover:bg-gray-800"
    />
  );
}

export default function TopNav() {
  return (
    <nav data-section="nav" data-dwell="off" className="sticky top-0 z-50 w-full border-b bg-black/95 backdrop-blur supports-[backdrop-filter]:bg-black/60">
      <div className="container mx-auto flex h-20 items-center justify-between px-4">
        <Link href="/" data-track="nav.logo" className="flex items-center space-x-2 transition-opacity hover:opacity-80">
          <Image src="/WinApps_Icon.webp" alt={site.siteName} width={56} height={56} priority />
          <span className="hidden text-xl font-semibold text-white md:block">{site.footer.copyrightHolder}</span>
        </Link>

        <NavigationMenu className="hidden md:block" viewport={false}>
          <NavigationMenuList>
            {site.nav.map((item) =>
              item.children ? (
                <NavigationMenuItem key={item.label}>
                  <NavigationMenuTrigger data-track={`nav.menu:${item.label.toLowerCase()}`} data-track-action="open" className="bg-transparent font-semibold text-white hover:bg-white/10 focus:bg-white/10">
                    {item.label}
                  </NavigationMenuTrigger>
                  <NavigationMenuContent>
                    <ul className="grid w-[260px] gap-1 p-2">
                      {item.children.map((child) => (
                        <li key={child.href + child.label}>
                          <NavigationMenuLink asChild>
                            <Link href={child.href} data-track={navName(child.href, "top_nav")} className={itemClass} onClick={() => trackNavigation(child.href, "top_nav")}>
                              {child.label}
                            </Link>
                          </NavigationMenuLink>
                        </li>
                      ))}
                    </ul>
                  </NavigationMenuContent>
                </NavigationMenuItem>
              ) : (
                <NavigationMenuItem key={item.label}>
                  <NavigationMenuLink asChild>
                    <Link href={item.href} data-track={navName(item.href, "top_nav")} className={topLinkClass} onClick={() => trackNavigation(item.href, "top_nav")}>
                      {item.label}
                    </Link>
                  </NavigationMenuLink>
                </NavigationMenuItem>
              )
            )}
          </NavigationMenuList>
        </NavigationMenu>

        <div className="flex items-center gap-2">
          <a
            href={profile.resume.pdf}
            className={`${topLinkClass} hidden md:inline-block`}
            download
            data-track="nav.resume"
            onClick={() => trackResumeDownload("pdf", "nav.resume")}
          >
            {labels.resume}
          </a>
          <ThemeToggle />
          <Sheet>
            <SheetTrigger className="md:hidden" asChild>
              <Button variant="ghost" size="icon" aria-label={labels.openMenu} data-track="nav.mobile_menu" data-track-action="open">
                <MenuIcon className="h-8 w-8 text-orange-300 dark:text-gray-100" />
              </Button>
            </SheetTrigger>
            <SheetContent className="overflow-y-auto">
              <SheetHeader>
                <SheetTitle className="flex justify-center text-2xl font-bold">{labels.menu}</SheetTitle>
              </SheetHeader>
              <div className="flex flex-col gap-2 p-2">
                <Accordion type="single" collapsible className="w-full">
                  {site.nav
                    .filter((item) => item.children)
                    .map((item) => (
                      <AccordionItem key={item.label} value={item.label}>
                        <AccordionTrigger data-track={`nav.mobile_menu:${item.label.toLowerCase()}`} data-track-action="toggle" className="pl-2 text-lg font-bold">
                          <span className={gradientLabel}>{item.label}</span>
                        </AccordionTrigger>
                        <AccordionContent>
                          <ul className="flex flex-col gap-1">
                            {item.children!.map((child) => (
                              <li key={child.href + child.label}>
                                <Link href={child.href} data-track={navName(child.href, "mobile_nav")} className={itemClass} onClick={() => trackNavigation(child.href, "mobile_nav")}>
                                  {child.label}
                                </Link>
                              </li>
                            ))}
                          </ul>
                        </AccordionContent>
                      </AccordionItem>
                    ))}
                </Accordion>
                {site.nav
                  .filter((item) => !item.children)
                  .map((item) => (
                    <Link
                      key={item.label}
                      href={item.href}
                      data-track={navName(item.href, "mobile_nav")}
                      className={`${itemClass} text-lg font-bold`}
                      onClick={() => trackNavigation(item.href, "mobile_nav")}
                    >
                      <span className={gradientLabel}>{item.label}</span>
                    </Link>
                  ))}
                <a
                  href={profile.resume.pdf}
                  className={`${itemClass} text-lg font-bold`}
                  download
                  data-track="nav.mobile_resume"
                  onClick={() => trackResumeDownload("pdf", "nav.mobile_resume")}
                >
                  <span className={gradientLabel}>{labels.resume}</span>
                </a>
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </nav>
  );
}
