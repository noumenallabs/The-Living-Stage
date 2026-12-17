"use client";

import { RoomLink } from "@/components/ui/RoomLink";
import { usePathname } from "next/navigation";
import { Search } from "@/components/ui/icons";
import type { Locale, UiStrings } from "@/lib/i18n/strings";

export const TOP_NAV_KEYS = [
  "siteTitle",
  "navHome",
  "navAtlas",
  "navMudras",
  "navNavarasa",
  "navStudy",
  "navTala",
  "navArchive",
  "navSearch",
] as const;

export type TopNavStrings = Pick<UiStrings, (typeof TOP_NAV_KEYS)[number]>;

interface TopNavLinksProps {
  locale: Locale;
  strings: TopNavStrings;
}

function isRouteActive(pathname: string, locale: Locale, kind: string): boolean {
  const norm = pathname.endsWith("/") ? pathname : `${pathname}/`;
  if (kind === "home") return norm === `/${locale}/`;
  if (kind === "atlas") {
    return (
      norm.startsWith(`/${locale}/atlas/`) ||
      norm.startsWith(`/${locale}/traditions/`) ||
      norm.startsWith(`/${locale}/kuchipudi/`)
    );
  }
  return norm.startsWith(`/${locale}/${kind}/`);
}

export function TopNavLinks({ locale, strings }: TopNavLinksProps) {
  const pathname = usePathname() || `/${locale}/`;

  const links = [
    { kind: "home", href: `/${locale}/`, label: strings.navHome },
    { kind: "atlas", href: `/${locale}/atlas/`, label: strings.navAtlas },
    { kind: "mudras", href: `/${locale}/mudras/`, label: strings.navMudras },
    { kind: "navarasa", href: `/${locale}/navarasa/`, label: strings.navNavarasa },
    { kind: "theatre", href: `/${locale}/theatre/`, label: strings.navStudy },
    { kind: "tala", href: `/${locale}/tala/`, label: strings.navTala },
    { kind: "archive", href: `/${locale}/archive/`, label: strings.navArchive },
  ];

  const searchActive = isRouteActive(pathname, locale, "search");

  return (
    <>
      <nav aria-label={strings.siteTitle} className="hidden items-center gap-1 lg:flex">
        {links.map((item) => {
          const active = isRouteActive(pathname, locale, item.kind);
          return (
            <RoomLink
              key={item.href}
              href={item.href}
              lang={locale}
              aria-current={active ? "page" : undefined}
              data-active={active ? "true" : "false"}
              className={`nav-link-craft touch-target mono-label inline-flex items-center px-3 ${
                active ? "text-gold-bright" : "text-paper/80 hover:text-gold-bright"
              }`}
            >
              {item.label}
            </RoomLink>
          );
        })}
      </nav>

      <RoomLink
        href={`/${locale}/search/`}
        aria-current={searchActive ? "page" : undefined}
        className={`native-press touch-target inline-flex items-center justify-center gap-1.5 rounded-full px-2.5 text-xs lg:rounded-none lg:border-b-2 ${
          searchActive
            ? "text-gold-bright lg:border-gold-bright"
            : "text-paper/85 hover:text-gold-bright lg:border-transparent"
        }`}
      >
        <Search className="h-4 w-4 shrink-0" aria-hidden="true" />
        <span className="sr-only xl:not-sr-only mono-label" lang={locale}>
          {strings.navSearch}
        </span>
      </RoomLink>
    </>
  );
}
