"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Search } from "@/components/ui/icons";
import type { Locale, UiStrings } from "@/lib/i18n/strings";
import { isNavLinkActive } from "@/lib/navigation";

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

export function TopNavLinks({ locale, strings }: TopNavLinksProps) {
  const pathname = usePathname() || `/${locale}/`;

  const links = [
    { href: `/${locale}/`, label: strings.navHome },
    { href: `/${locale}/atlas/`, label: strings.navAtlas },
    { href: `/${locale}/mudras/`, label: strings.navMudras },
    { href: `/${locale}/navarasa/`, label: strings.navNavarasa },
    { href: `/${locale}/theatre/`, label: strings.navStudy },
    { href: `/${locale}/tala/`, label: strings.navTala },
    { href: `/${locale}/archive/`, label: strings.navArchive },
  ];

  const searchActive = isNavLinkActive(pathname, locale, `/${locale}/search/`);

  return (
    <>
      <nav aria-label={strings.siteTitle} className="hidden items-center gap-1 lg:flex">
        {links.map((item) => {
          const active = isNavLinkActive(pathname, locale, item.href);
          return (
            <Link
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
            </Link>
          );
        })}
      </nav>

      <Link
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
      </Link>
    </>
  );
}
