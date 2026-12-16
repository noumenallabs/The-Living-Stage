import type { Metadata } from "next";
import { pageTitle } from "@/lib/i18n/pageTitle";
import Link from "next/link";
import { LOCALES, getStrings, normalizeLocale } from "@/lib/i18n/strings";
import { loadAllRooms, loadAllTraditions, type TRoom } from "@/lib/content/loader";
import { roomIsDraft } from "@/lib/content/draft";
import { pickText } from "@/lib/content/pick";
import { DraftNotice } from "@/components/ui/DraftNotice";
import { IndiaOriginMap } from "@/components/sections/IndiaOriginMap";
import { AtlasExplorer, type AtlasTraditionMeta } from "@/components/islands/AtlasExplorer";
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
  const overviewOf = (room: TRoom | undefined) => {
    const first = room?.sections.find((s) => s.id === "origins")?.paragraphs[0];
    return first ? pickText(first.text, locale) : null;
  };
  const anyDraft = traditions.some((t) => roomIsDraft(rooms.get(t.id)));
  const traditionMeta: AtlasTraditionMeta[] = traditions.map((tr) => ({
    id: tr.id,
    name: tr.name[locale],
    region: tr.region[locale],
  }));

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
          idleHint={strings.atlasIdleHint}
          traditions={traditionMeta}
          mapSlot={<IndiaOriginMap locale={locale} tone="paper" />}
        >
          <ul className="grid min-w-0 gap-4 sm:grid-cols-2">
            {traditions.map((tr) => {
              const overview = overviewOf(rooms.get(tr.id));
              return (
                <li
                  key={tr.id}
                  data-atlas-tradition={tr.id}
                  className="flex flex-col justify-between gap-3 rounded border border-[var(--color-line-paper)] bg-[var(--color-paper-soft)] p-5 transition-colors hover:border-[var(--color-vermilion)]"
                >
                  <div>
                    <p className="mono-label text-xs text-[var(--color-vermilion)]" lang={locale}>
                      {tr.region[locale]}
                    </p>
                    <h2 className="display-serif mt-1 text-2xl text-[var(--color-ink)]" lang={locale}>
                      {tr.name[locale]}
                    </h2>
                    {overview ? (
                      <p className="mt-2 text-sm text-[var(--color-body)]" lang={overview.lang}>
                        {overview.text}
                      </p>
                    ) : null}
                  </div>
                  <div className="flex flex-wrap gap-2 border-t border-[var(--color-line-paper)] pt-3">
                    <Link
                      href={`/${locale}/traditions/${tr.id}/`}
                      className="hairline-btn-paper text-xs"
                      lang={locale}
                    >
                      {strings.openTradition}
                    </Link>
                    <Link
                      href={`/${locale}/theatre/#perf-${tr.id}`}
                      className="hairline-btn-paper text-xs text-[var(--color-vermilion)]"
                      lang={locale}
                    >
                      {strings.navStudy}
                    </Link>
                  </div>
                </li>
              );
            })}
          </ul>
        </AtlasExplorer>
      </div>
    </section>
  );
}
