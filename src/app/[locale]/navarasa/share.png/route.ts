import { LOCALES, getStrings, normalizeLocale } from "@/lib/i18n/strings";
import { renderShareCard } from "@/lib/share/shareCard";

// Spec v11 9.3: the share image for this room, drawn at build time (static export) and linked from its metadata.
export const dynamic = "force-static";

export function generateStaticParams() {
  return LOCALES.map((locale) => ({ locale }));
}

export async function GET(_request: Request, { params }: { params: Promise<{ locale: string }> }) {
  const { locale: raw } = await params;
  const locale = normalizeLocale(raw);
  const strings = getStrings(locale);
  return renderShareCard({
    locale,
    eyebrow: strings.siteTitle,
    title: strings.navNavarasa,
    subtitle: strings.siteTagline,
  });
}
