"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { Locale, UiStrings } from "@/lib/i18n/strings";
import { isNavLinkActive } from "@/lib/navigation";
import { LocaleSwitch } from "@/components/islands/LocaleSwitch";

interface TopBarProps {
  locale: Locale;
  strings: UiStrings;
}

export function TopBar({ locale, strings }: TopBarProps) {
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

  return (
    <header className="site-top-bar fixed inset-x-0 top-0 z-40 border-b border-[var(--color-line-stage)] bg-[var(--color-stage-deep)]/80 backdrop-blur-lg">
      <div className="mx-auto flex max-w-[1440px] items-center justify-between gap-2 px-4 py-1.5 sm:px-8">
        <Link
          href={`/${locale}/`}
          className="touch-target inline-flex min-w-0 items-center text-[var(--color-paper)] hover:text-[var(--color-gold-bright)]"
        >
          <span
            className="display-serif truncate text-sm tracking-[0.18em] uppercase sm:text-base"
            lang={locale}
          >
            {strings.siteTitle}
          </span>
        </Link>

        <nav aria-label={strings.siteTitle} className="hidden items-center gap-2 lg:flex">
          {links.map((item) => {
            const active = isNavLinkActive(pathname, locale, item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? "page" : undefined}
                lang={locale}
                className={`touch-target mono-label relative inline-flex items-center px-3 ${
                  active
                    ? "text-[var(--color-gold-bright)]"
                    : "text-[var(--color-paper)]/80 hover:text-[var(--color-gold-bright)]"
                }`}
              >
                {item.label}
                {active ? (
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-x-3 bottom-0 h-[2px] bg-[var(--color-gold-bright)]"
                  />
                ) : null}
              </Link>
            );
          })}
        </nav>

        <LocaleSwitch locale={locale} strings={strings} />
      </div>
    </header>
  );
}
