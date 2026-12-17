import type { Metadata } from "next";
import { pageTitle } from "@/lib/i18n/pageTitle";
import { LOCALES, getStrings, normalizeLocale } from "@/lib/i18n/strings";
import { loadAllRooms, loadAllTraditions, type TRoom } from "@/lib/content/loader";
import { roomIsDraft } from "@/lib/content/draft";
import { pickText } from "@/lib/content/pick";
import { getTraditionPins } from "@/lib/geo/indiaProjection";
import { DraftNotice } from "@/components/ui/DraftNotice";
import { AtlasExplorer, type AtlasTraditionItem } from "@/components/sections/AtlasExplorer";
import { roomAlternates, roomSocial } from "@/lib/seo/site";

export function generateStaticParams() {
  return LOCALES.map((locale) => ({ locale }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale: raw } = await params;
  const locale = normalizeLocale(raw);
  const strings = getStrings(locale);
  return {
    title: pageTitle(strings.atlasTitle, strings),
    alternates: roomAlternates(locale, "/atlas"),
    ...roomSocial(locale, "/atlas", strings.navAtlas),
  };
}

export default async function AtlasPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale: raw } = await params;
  const locale = normalizeLocale(raw);
  const strings = getStrings(locale);
  const traditions = loadAllTraditions();
  const rooms = new Map(loadAllRooms().map((r) => [r.id, r]));
  const pinsById = new Map(getTraditionPins().map((p) => [p.id, p]));
  // Each card uses its room's first paragraph under "origins" (the Telugu fallback applies, spec 2.1).
  const overviewOf = (room: TRoom | undefined) => {
    const first = room?.sections.find((s) => s.id === "origins")?.paragraphs[0];
    return first ? pickText(first.text, locale) : null;
  };
  const anyDraft = traditions.some((t) => roomIsDraft(rooms.get(t.id)));
  const items: AtlasTraditionItem[] = traditions.map((tr) => {
    const pin = pinsById.get(tr.id);
    return {
      id: tr.id,
      name: tr.name[locale],
      region: tr.region[locale],
      city: pin?.city ?? tr.region.en,
      state: pin?.state ?? tr.region.en,
      overview: overviewOf(rooms.get(tr.id)),
    };
  });

  return (
    <section className="surface-paper px-4 pb-16 pt-28 sm:px-6 lg:pb-20 lg:pt-32">
      <div className="mx-auto flex max-w-7xl flex-col gap-12">
        <header className="border-b border-[var(--color-line-paper)] pb-6">
          <p className="mono-label text-[var(--color-vermilion)]" lang={locale}>
            {strings.actTwoEyebrow}
          </p>
          <h1 className="hero-title display-serif mt-2 text-4xl sm:text-6xl text-[var(--color-ink)]" lang={locale}>
            {strings.atlasTitle}
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-[var(--color-body)]" lang={locale}>
            {strings.atlasSubtitle}
          </p>
        </header>

        {anyDraft ? <DraftNotice locale={locale} /> : null}

        <AtlasExplorer
          locale={locale}
          items={items}
          labels={{
            openTradition: strings.openTradition,
            navStudy: strings.navStudy,
            mapPrompt: strings.atlasMapPrompt,
            mapLabel: strings.indiaMapLabel,
          }}
        />
      </div>
    </section>
  );
}
