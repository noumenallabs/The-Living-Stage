import type { Locale } from "@/lib/i18n/strings";

/** A recovery message shown as a polite live status (no Web Audio, or a part of an island failed to load). */
export function StatusNotice({ locale, text }: { locale: Locale; text: string }) {
  return (
    <p
      role="status"
      aria-live="polite"
      data-tala-notice=""
      className="border border-line-stage-strong bg-stage-elevated px-4 py-3 text-sm text-paper"
      lang={locale}
    >
      {text}
    </p>
  );
}
