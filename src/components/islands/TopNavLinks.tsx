"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { ChevronLeft, Search } from "@/components/ui/icons";
import type { Locale } from "@/lib/i18n/strings";
import type { TopNavStrings } from "@/lib/i18n/islandKeys";

export { TOP_NAV_KEYS, type TopNavStrings } from "@/lib/i18n/islandKeys";

interface TopNavLinksProps {
  locale: Locale;
  strings: TopNavStrings;
  traditionNames: Readonly<Record<string, string>>;
  rightSlot: ReactNode;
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

interface SubRouteInfo {
  title: string;
  fallbackHref: string;
}

function getSubRouteInfo(
  pathname: string,
  locale: Locale,
  strings: TopNavStrings,
  traditionNames: Readonly<Record<string, string>>,
): SubRouteInfo | null {
  const norm = pathname.endsWith("/") ? pathname : `${pathname}/`;
  if (norm === `/${locale}/kuchipudi/`) {
    return { title: strings.navKuchipudi, fallbackHref: `/${locale}/atlas/` };
  }
  const tradMatch = norm.match(new RegExp(`^/${locale}/traditions/([^/]+)/$`));
  if (tradMatch) {
    const slug = tradMatch[1] ?? "";
    return { title: traditionNames[slug] ?? slug, fallbackHref: `/${locale}/atlas/` };
  }
  if (norm === `/${locale}/search/`) {
    return { title: strings.navSearch, fallbackHref: `/${locale}/` };
  }
  if (norm === `/${locale}/making-of/`) {
    return { title: strings.footerMakingOf, fallbackHref: `/${locale}/` };
  }
  return null;
}

export function TopNavLinks({ locale, strings, traditionNames, rightSlot }: TopNavLinksProps) {
  "use no memo";
  const pathname = usePathname() || `/${locale}/`;
  const router = useRouter();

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
  const subRoute = getSubRouteInfo(pathname, locale, strings, traditionNames);

  const handleBack = () => {
    if (!subRoute) return;
    if (typeof window !== "undefined" && window.history.length > 1) {
      router.back();
    } else {
      router.push(subRoute.fallbackHref);
    }
  };

  return (
    <div className="flex min-w-0 flex-1 items-center justify-between gap-2 lg:flex-initial lg:justify-end">
      {/* Mobile (< 1024px) contextual left + center slot */}
      <div className="flex min-w-0 flex-1 items-center gap-1 lg:hidden">
        {subRoute ? (
          <>
            <button
              type="button"
              onClick={handleBack}
              aria-label={strings.navBack}
              data-mobile-back=""
              className="native-press touch-target -ml-2 inline-flex shrink-0 items-center justify-center rounded-full text-fg hover:text-accent-strong"
            >
              <ChevronLeft className="h-5 w-5" aria-hidden="true" />
            </button>
            <span
              data-mobile-route-title=""
              className="display-serif min-w-0 flex-1 truncate text-center text-base text-fg"
              lang={locale}
            >
              {subRoute.title}
            </span>
          </>
        ) : (
          <Link
            href={`/${locale}/`}
            className="native-press touch-target inline-flex min-w-0 items-center text-fg hover:text-accent-strong"
          >
            <span className="display-serif truncate text-sm tracking-[0.16em] uppercase sm:text-base" lang={locale}>
              {strings.siteTitle}
            </span>
          </Link>
        )}
      </div>

      {/* Desktop (>= 1024px) horizontal navigation */}
      <nav aria-label={strings.siteTitle} className="hidden items-center gap-1 lg:flex">
        {links.map((item) => {
          const active = isRouteActive(pathname, locale, item.kind);
          return (
            <Link
              key={item.href}
              href={item.href}
              lang={locale}
              aria-current={active ? "page" : undefined}
              data-active={active ? "true" : "false"}
              className={`nav-link-craft touch-target mono-label inline-flex items-center px-3 ${
                active ? "text-accent-strong" : "text-fg-muted hover:text-accent-strong"
              }`}
            >
              {item.label}
            </Link>
          );
        })}
      </nav>

      {/* Shared right actions: Search + ThemeSwitch (+ Desktop Motion/Locale) */}
      <div className="flex shrink-0 items-center gap-1 sm:gap-2">
        <Link
          href={`/${locale}/search/`}
          aria-current={searchActive ? "page" : undefined}
          className={`native-press touch-target inline-flex items-center justify-center gap-1.5 rounded-full px-2.5 text-xs lg:rounded-none lg:border-b-2 ${
            searchActive
              ? "text-accent-strong lg:border-accent-strong"
              : "text-fg-muted hover:text-accent-strong lg:border-transparent"
          }`}
        >
          <Search className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span className="sr-only xl:not-sr-only mono-label" lang={locale}>
            {strings.navSearch}
          </span>
        </Link>
        {rightSlot}
      </div>
    </div>
  );
}
