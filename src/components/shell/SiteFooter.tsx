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
        <p className="text-sm text-[var(--color-paper)]/80" lang={locale}>
          {strings.footerColophon}
        </p>
        <div className="flex flex-wrap gap-2">
          <Link href={`/${locale}/atlas/`} className="hairline-btn text-xs" lang={locale}>
            {strings.navAtlas}
          </Link>
          <Link href={`/${locale}/songbook/`} className="hairline-btn text-xs" lang={locale}>
            {strings.navSongbook}
          </Link>
          <Link href={`/${locale}/lineage/`} className="hairline-btn text-xs" lang={locale}>
            {strings.navLineage}
          </Link>
          <Link href={`/${locale}/search/`} className="hairline-btn text-xs" lang={locale}>
            {strings.navSearch}
          </Link>
          <Link href={`/${locale}/archive/`} className="hairline-btn text-xs" lang={locale}>
            {strings.navArchive}
          </Link>
          <Link href={`/${locale}/study/fixture-revoked/`} className="hairline-btn text-xs" lang={locale}>
            {strings.studyRevokedTitle}
          </Link>
        </div>
      </div>
    </footer>
  );
}
