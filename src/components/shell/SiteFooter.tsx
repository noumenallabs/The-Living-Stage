import Link from "next/link";
import type { Locale, UiStrings } from "@/lib/i18n/strings";

interface SiteFooterProps {
  locale: Locale;
  strings: UiStrings;
}

export function SiteFooter({ locale, strings }: SiteFooterProps) {
  const galleryLinks = [
    { href: `/${locale}/`, label: strings.navHome },
    { href: `/${locale}/kuchipudi/`, label: strings.navKuchipudi },
    { href: `/${locale}/mudras/`, label: strings.navMudras },
    { href: `/${locale}/navarasa/`, label: strings.navNavarasa },
    { href: `/${locale}/theatre/`, label: strings.navStudy },
    { href: `/${locale}/tala/`, label: strings.navTala },
  ];

  const archivalLinks = [
    { href: `/${locale}/atlas/`, label: strings.navAtlas },
    { href: `/${locale}/archive/`, label: strings.navArchive },
    { href: `/${locale}/making-of/`, label: strings.footerMakingOf },
  ];

  return (
    <footer className="surface-stage-deep border-t border-[var(--color-line-stage)] px-4 pt-12 pb-[calc(5.5rem_+_env(safe-area-inset-bottom))] sm:px-8 lg:pb-12">
      <div className="mx-auto grid max-w-7xl grid-cols-1 gap-10 md:grid-cols-3 md:gap-12">
        <div className="flex flex-col justify-between gap-6">
          <div className="flex flex-col gap-3">
            <p className="mono-label text-[var(--color-gold)]" lang={locale}>
              {strings.siteTitle}
            </p>
            <p className="max-w-sm text-sm text-[var(--color-paper)]/80" lang={locale}>
              {strings.footerColophon}
            </p>
          </div>
          <p className="max-w-sm text-xs text-[var(--color-paper)]/75" lang={locale} role="note">
            {strings.teMachineNotice}
          </p>
        </div>

        <div className="flex flex-col gap-3">
          <p className="mono-label text-[var(--color-gold)]" lang={locale}>
            {strings.siteTagline}
          </p>
          <ul className="grid grid-cols-2 gap-x-4 gap-y-1 md:grid-cols-1">
            {galleryLinks.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  lang={locale}
                  className="touch-target inline-flex items-center text-sm text-[var(--color-paper)]/80 hover:text-[var(--color-gold-bright)]"
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div className="flex flex-col gap-3">
          <p className="mono-label text-[var(--color-gold)]" lang={locale}>
            {strings.navArchive}
          </p>
          <ul className="flex flex-col gap-1">
            {archivalLinks.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  lang={locale}
                  className="touch-target inline-flex items-center text-sm text-[var(--color-paper)]/80 hover:text-[var(--color-gold-bright)]"
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </footer>
  );
}
