import { getStrings, type Locale } from "@/lib/i18n/strings";

export type DraftNoticeSurface = "auto" | "stage" | "paper";

interface DraftNoticeProps {
  locale: Locale;
  surface?: DraftNoticeSurface;
}

/**
 * Visible notice that a room's text has not been checked (spec v11 8.4). Adapts automatically to
 * .surface-stage / .surface-stage-deep and .surface-paper ancestors unless overridden via `surface`.
 */
export function DraftNotice({ locale, surface = "auto" }: DraftNoticeProps) {
  return (
    <p
      role="note"
      lang={locale}
      data-surface={surface === "auto" ? undefined : surface}
      className="draft-notice mb-8 rounded px-4 py-3 text-sm leading-loose"
    >
      {getStrings(locale).draftNotice}
      {locale === "te" ? ` ${getStrings(locale).teMachineNotice}` : null}
    </p>
  );
}
