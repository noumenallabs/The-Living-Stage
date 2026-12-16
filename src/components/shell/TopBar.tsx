import Link from "next/link";
import type { Locale, UiStrings } from "@/lib/i18n/strings";
import { LocaleSwitch } from "@/components/islands/LocaleSwitch";

interface TopBarProps {
  locale: Locale;
  strings: UiStrings;
}

export function TopBar({ locale, strings }: TopBarProps) {
  const links = [
    { href: `/${locale}/`, label: strings.navHome },
    { href: `/${locale}/kuchipudi/`, label: strings.navKuchipudi },
    { href: `/${locale}/mudras/`, label: strings.navMudras },
    { href: `/${locale}/navarasa/`, label: strings.navNavarasa },
    { href: `/${locale}/theatre/`, label: strings.navStudy },
    { href: `/${locale}/tala/`, label: strings.navTala },
    { href: `/${locale}/archive/`, label: strings.navArchive },
  ];

  return (
    <header className="site-top-bar fixed inset-x-0 top-0 z-40 border-b border-[var(--color-line-stage)] bg-[var(--color-stage-deep)]/85 backdrop-blur-xl lg:bg-[var(--color-stage-deep)]/80 lg:backdrop-blur-lg">
      <div className="mx-auto flex min-h-[52px] max-w-[1440px] items-center justify-between gap-2 px-4 py-1 sm:px-6 lg:min-h-0 lg:px-8 lg:py-1.5">
        <Link
          href={`/${locale}/`}
          className="native-press touch-target inline-flex min-w-0 items-center text-[var(--color-paper)] hover:text-[var(--color-gold-bright)]"
        >
          <span
            className="display-serif truncate text-sm tracking-[0.16em] uppercase sm:text-base lg:tracking-[0.18em]"
            lang={locale}
          >
            {strings.siteTitle}
          </span>
        </Link>

        <nav aria-label={strings.siteTitle} className="hidden items-center gap-2 lg:flex">
          {links.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              lang={locale}
              className="touch-target mono-label inline-flex items-center px-3 text-[var(--color-paper)]/80 hover:text-[var(--color-gold-bright)]"
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <LocaleSwitch locale={locale} strings={strings} />
      </div>
    </header>
  );
}
