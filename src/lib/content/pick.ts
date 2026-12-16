import type { Locale } from "@/lib/i18n/strings";

/**
 * The text in the visitor's language, or English (tagged lang="en" by the caller) when that is empty.
 * Telugu is translated only after the English is checked (spec v11 8.6-9), so the fallback is the norm for now.
 */
export function pickText(text: { en: string; te: string }, locale: Locale): { text: string; lang: string } {
  const own = text[locale].trim();
  return own ? { text: text[locale], lang: locale } : { text: text.en, lang: "en" };
}
