import Link from "next/link";
import { LOCALES, getStrings, normalizeLocale } from "@/lib/i18n/strings";
import { loadAllRooms, loadAllTraditions, type TRoom } from "@/lib/content/loader";
import { roomIsDraft } from "@/lib/content/draft";
import { pickText } from "@/lib/content/pick";
import { DraftNotice } from "@/components/ui/DraftNotice";
import { IndiaOriginMap } from "@/components/sections/IndiaOriginMap";
import { AtlasExplorer, type AtlasTraditionMeta } from "@/components/islands/AtlasExplorer";
import { createRoomMetadata } from "@/lib/seo/site";

export function generateStaticParams() {
  return LOCALES.map((locale) => ({ locale }));
}

export const generateMetadata = createRoomMetadata({
  route: "/atlas",
  title: (s) => s.atlasTitle,
  socialAlt: (s) => s.navAtlas,
});

export default async function AtlasPage({ params }: { params: Promise<{ locale: string }> }) {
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
    <section className="bg-canvas px-4 pb-16 pt-28 text-fg sm:px-6 lg:pb-20 lg:pt-32">
      <div className="mx-auto flex max-w-7xl flex-col gap-12">
        <header className="border-b border-line pb-6">
          <p className="mono-label text-accent" lang={locale}>
            {strings.actTwoEyebrow}
          </p>
          <h1 className="hero-title display-serif mt-2 text-4xl sm:text-6xl text-fg" lang={locale}>
            {strings.atlasTitle}
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-fg-muted" lang={locale}>
            {strings.atlasSubtitle}
          </p>
        </header>

        {anyDraft ? <DraftNotice locale={locale} /> : null}

        <AtlasExplorer
          locale={locale}
          idleHint={strings.atlasIdleHint}
          traditions={traditionMeta}
          mapSlot={<IndiaOriginMap locale={locale} mapLabel={strings.indiaMapLabel} />}
        >
          <ul className="grid min-w-0 gap-4 sm:grid-cols-2">
            {traditions.map((tr) => {
              const overview = overviewOf(rooms.get(tr.id));
              return (
                <li
                  key={tr.id}
                  data-atlas-tradition={tr.id}
                  className="atlas-card flex flex-col justify-between gap-3 rounded border border-line bg-surface p-5 hover:border-accent focus-within:border-accent"
                >
                  <div>
                    <p className="mono-label text-xs text-accent" lang={locale}>
                      {tr.region[locale]}
                    </p>
                    <h2 className="display-serif mt-1 text-2xl text-fg" lang={locale}>
                      {tr.name[locale]}
                    </h2>
                    {overview ? (
                      <p className="mt-2 text-sm text-fg-muted" lang={overview.lang}>
                        {overview.text}
                      </p>
                    ) : null}
                  </div>
                  <div className="flex flex-wrap gap-2 border-t border-line pt-3">
                    <Link href={`/${locale}/traditions/${tr.id}/`} className="hairline-btn text-xs" lang={locale}>
                      {strings.openTradition}
                    </Link>
                    <Link
                      href={`/${locale}/theatre/#perf-${tr.id}`}
                      className="hairline-btn text-xs text-accent"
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
