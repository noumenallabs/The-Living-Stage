import { getStrings, type Locale } from "@/lib/i18n/strings";

interface DraftNoticeProps {
  locale: Locale;
  surface?: "auto" | "stage" | "paper";
}

/**
 * Visible notice that a room's text has not been checked (spec v11 8.4).
 * Uses semantic `.draft-notice` styling so dark stage rooms get dark elevated
 * stage styling with accessible contrast while paper rooms keep warm paper styling.
 */
export function DraftNotice({ locale, surface = "auto" }: DraftNoticeProps) {
  const surfaceClass =
    surface === "stage"
      ? " draft-notice-stage"
      : surface === "paper"
        ? " draft-notice-paper"
        : "";
  return (
    <p
      role="note"
      lang={locale}
      className={`draft-notice${surfaceClass} mb-8 rounded border-l-4 px-4 py-3 text-sm leading-loose`}
    >
      {getStrings(locale).draftNotice}
      {locale === "te" ? ` ${getStrings(locale).teMachineNotice}` : null}
    </p>
  );
}
