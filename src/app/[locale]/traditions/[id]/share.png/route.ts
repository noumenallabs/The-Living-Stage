import { LOCALES, getStrings, normalizeLocale } from "@/lib/i18n/strings";
import { loadAllTraditions, loadTraditionById } from "@/lib/content/loader";
import { renderShareCard } from "@/lib/share/shareCard";

// Spec v11 9.3: the share image for each form room, drawn at build time (static export) and linked from its metadata.
export const dynamic = "force-static";

export function generateStaticParams() {
  return LOCALES.flatMap((locale) => loadAllTraditions().map((t) => ({ locale, id: t.id })));
}

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ locale: string; id: string }> },
) {
  const { locale: raw, id } = await params;
  const locale = normalizeLocale(raw);
  const strings = getStrings(locale);
  const tradition = loadTraditionById(id);
  return renderShareCard({
    locale,
    eyebrow: strings.siteTitle,
    title: tradition?.name[locale] ?? id,
    subtitle: strings.siteTagline,
  });
}
