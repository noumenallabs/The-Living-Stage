import { RoomLink } from "@/components/ui/RoomLink";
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
          <RoomLink href={`/${locale}/atlas/`} className="hairline-btn text-xs" lang={locale}>
            {strings.navAtlas}
          </RoomLink>
          <RoomLink href={`/${locale}/archive/`} className="hairline-btn text-xs" lang={locale}>
            {strings.navArchive}
          </RoomLink>
          <RoomLink href={`/${locale}/making-of/`} className="hairline-btn text-xs" lang={locale}>
            {strings.footerMakingOf}
          </RoomLink>
        </div>
      </div>
    </footer>
  );
}
