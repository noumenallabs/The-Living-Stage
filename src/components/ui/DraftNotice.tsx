import { getStrings, type Locale } from "@/lib/i18n/strings";

interface DraftNoticeProps {
  locale: Locale;
}

/**
 * Visible notice that a room's text has not been checked (spec v11 8.4). The panel carries its own paper
 * background and ink text, so it reads the same on the stage and paper surfaces.
 */
export function DraftNotice({ locale }: DraftNoticeProps) {
  return (
    <p
      role="note"
      lang={locale}
      className="mb-8 rounded border-l-4 border-[var(--color-vermilion)] bg-[var(--color-paper-warm)] px-4 py-3 text-sm leading-loose text-[var(--color-ink)]"
    >
      {getStrings(locale).draftNotice}
      {locale === "te" ? ` ${getStrings(locale).teMachineNotice}` : null}
    </p>
  );
}
