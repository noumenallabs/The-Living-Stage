import Link from "next/link";
import type { Locale, UiStrings } from "@/lib/i18n/strings";

interface SiteFooterProps {
  locale: Locale;
  strings: UiStrings;
}

export function SiteFooter({ locale, strings }: SiteFooterProps) {
  return (
    <footer className="surface-stage-deep border-t border-[var(--color-line-stage)] px-4 pt-10 pb-[calc(5.5rem_+_env(safe-area-inset-bottom))] sm:px-6 lg:pb-10">
      <div className="mx-auto flex max-w-7xl flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-col gap-2">
          <p className="text-sm text-[var(--color-paper)]/80" lang={locale}>
            {strings.footerColophon}
          </p>
          <p className="text-xs text-[var(--color-paper)]/80" lang={locale} role="note">
            {strings.teMachineNotice}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <noscript className="contents">
            <a href={`/${locale}/kuchipudi/`} className="hairline-btn text-xs" lang={locale}>
              {strings.navKuchipudi}
            </a>
            <a href={`/${locale}/mudras/`} className="hairline-btn text-xs" lang={locale}>
              {strings.navMudras}
            </a>
            <a href={`/${locale}/navarasa/`} className="hairline-btn text-xs" lang={locale}>
              {strings.navNavarasa}
            </a>
          </noscript>
          <Link href={`/${locale}/search/`} className="hairline-btn text-xs" lang={locale}>
            {strings.navSearch}
          </Link>
          <Link href={`/${locale}/atlas/`} className="hairline-btn text-xs" lang={locale}>
            {strings.navAtlas}
          </Link>
          <Link href={`/${locale}/archive/`} className="hairline-btn text-xs" lang={locale}>
            {strings.navArchive}
          </Link>
          <Link href={`/${locale}/making-of/`} className="hairline-btn text-xs" lang={locale}>
            {strings.footerMakingOf}
          </Link>
        </div>
      </div>
    </footer>
  );
}
