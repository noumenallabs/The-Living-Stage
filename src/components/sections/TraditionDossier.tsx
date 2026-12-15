import type { Locale, UiStrings } from "@/lib/i18n/strings";
import { loadAllTraditions, type TTradition } from "@/lib/content/loader";
import { traditionHasDraft } from "@/lib/content/draft";
import { DraftNotice } from "@/components/ui/DraftNotice";
import { buildDossier, type ChapterKey } from "@/lib/content/dossier";
import { SourceList } from "@/components/ui/SourceList";
import { DossierHeader } from "./DossierHeader";
import { DossierSection } from "./DossierSection";
import { DossierNav } from "./DossierNav";
import { DossierPager } from "./DossierPager";
import { IndiaOriginMap } from "./IndiaOriginMap";
import { OriginList } from "./OriginList";

interface TraditionDossierProps {
  locale: Locale;
  strings: UiStrings;
  tradition: TTradition;
}

const NUMERALS = ["I", "II", "III", "IV", "V"] as const;

const CHAPTER_TITLE: Record<ChapterKey, (s: UiStrings) => string> = {
  overview: (s) => s.dossierOverview,
  texts: (s) => s.dossierTexts,
  instruments: (s) => s.dossierInstruments,
  repertoire: (s) => s.dossierRepertoire,
  lineage: (s) => s.dossierLineage,
};

export function TraditionDossier({ locale, strings, tradition }: TraditionDossierProps) {
  const otherLocale: Locale = locale === "en" ? "te" : "en";
  const dossier = buildDossier(tradition);

  // Alphabetical by id, wrapping around, for the origin list and the previous/next pager.
  const traditions = loadAllTraditions().sort((a, b) => a.id.localeCompare(b.id));
  const position = traditions.findIndex((t) => t.id === tradition.id);
  const previous = traditions[(position - 1 + traditions.length) % traditions.length] ?? tradition;
  const next = traditions[(position + 1) % traditions.length] ?? tradition;

  const chapters = dossier.chapters.map((chapter, i) => ({
    ...chapter,
    numeral: NUMERALS[i] ?? "",
    title: CHAPTER_TITLE[chapter.key](strings),
  }));

  return (
    <article className="surface-paper px-4 pb-16 pt-24 sm:px-6 lg:pb-20 lg:pt-28">
      <div className="mx-auto max-w-6xl">
        {traditionHasDraft(tradition) ? <DraftNotice locale={locale} /> : null}
        <DossierHeader locale={locale} otherLocale={otherLocale} strings={strings} tradition={tradition} />

        <div className="mt-10 grid gap-10 min-[960px]:grid-cols-12 min-[960px]:gap-12">
          <aside className="dossier-aside order-last flex flex-col gap-8 min-[960px]:order-none min-[960px]:col-span-4 min-[960px]:col-start-9 min-[960px]:row-start-1">
            <div className="mx-auto w-full max-w-[240px] text-[var(--color-indigo)] min-[960px]:max-w-[280px]">
              <IndiaOriginMap locale={locale} activeTraditionId={tradition.id} tone="paper" />
            </div>
            <OriginList
              locale={locale}
              label={strings.indiaMapLabel}
              traditions={traditions}
              activeId={tradition.id}
            />
          </aside>

          <div className="flex min-w-0 flex-col gap-12 min-[960px]:col-span-8 min-[960px]:col-start-1 min-[960px]:row-start-1">
            <DossierNav
              items={chapters.map((c) => ({ id: c.id, numeral: c.numeral, title: c.title }))}
              locale={locale}
            />
            {chapters.map((chapter) => (
              <DossierSection
                key={chapter.id}
                id={chapter.id}
                numeral={chapter.numeral}
                title={chapter.title}
                locale={locale}
                claims={chapter.claims}
                index={dossier.index}
              />
            ))}
            <section id="dossier-sources" className="dossier-chapter border-t border-[var(--color-line-paper)] pt-8">
              <h2 lang={locale} className="mono-label mb-4 text-[var(--color-indigo)]">
                {strings.dossierSources}
              </h2>
              <SourceList entries={dossier.sources} />
            </section>
          </div>
        </div>

        <div className="mt-16">
          <DossierPager locale={locale} previous={previous} next={next} />
        </div>
      </div>
    </article>
  );
}
