import type { Locale, UiStrings } from "@/lib/i18n/strings";
import {
  collectSourcesForRoom,
  loadAllTraditions,
  type TEmbed,
  type TRoom,
  type TTradition,
} from "@/lib/content/loader";
import { roomIsDraft } from "@/lib/content/draft";
import { pickText } from "@/lib/content/pick";
import { DraftNotice } from "@/components/ui/DraftNotice";
import { SourceList } from "@/components/ui/SourceList";
import { DossierHeader } from "./DossierHeader";
import { DossierSection } from "./DossierSection";
import { DossierNav } from "./DossierNav";
import { DossierPager } from "./DossierPager";
import { PerformanceEntry } from "./PerformanceEntry";
import { IndiaOriginMap } from "./IndiaOriginMap";
import { OriginList } from "./OriginList";

interface TraditionDossierProps {
  locale: Locale;
  strings: UiStrings;
  tradition: TTradition;
  room: TRoom;
  embed: TEmbed | undefined;
}

const NUMERALS = ["I", "II", "III", "IV", "V", "VI", "VII", "VIII"] as const;

// A form room (spec v11 4.4): sections of sourced paragraphs, the featured performance in "start-here",
// and the numbered sources at the foot.
export function TraditionDossier({ locale, strings, tradition, room, embed }: TraditionDossierProps) {
  const otherLocale: Locale = locale === "en" ? "te" : "en";
  const sources = collectSourcesForRoom(room);
  const index = new Map(sources.map((entry) => [entry.source.id, entry]));

  // Alphabetical by id, wrapping around, for the origin list and the previous/next pager.
  const traditions = loadAllTraditions().sort((a, b) => a.id.localeCompare(b.id));
  const position = traditions.findIndex((t) => t.id === tradition.id);
  const previous = traditions[(position - 1 + traditions.length) % traditions.length] ?? tradition;
  const next = traditions[(position + 1) % traditions.length] ?? tradition;

  const navItems = room.sections.map((section, i) => {
    const heading = pickText(section.heading, locale);
    return { id: section.id, numeral: NUMERALS[i] ?? "", title: heading.text, lang: heading.lang };
  });

  return (
    <article className="surface-paper px-4 pb-16 pt-24 sm:px-6 lg:pb-20 lg:pt-28">
      <div className="mx-auto max-w-6xl">
        {roomIsDraft(room) ? <DraftNotice locale={locale} /> : null}
        <DossierHeader locale={locale} otherLocale={otherLocale} strings={strings} tradition={tradition} />
        {room.practitioner ? null : (
          <p lang={locale} className="mt-6 text-sm text-[var(--color-indigo)]">
            {strings.practitionerPending}
          </p>
        )}

        <div className="mt-10 grid gap-10 min-[960px]:grid-cols-12 min-[960px]:gap-12">
          <aside className="dossier-aside order-last flex min-w-0 flex-col gap-6 rounded-2xl border border-[var(--color-line-paper)] bg-[var(--color-paper-warm)] p-5 min-[960px]:order-none min-[960px]:col-span-4 min-[960px]:col-start-9 min-[960px]:row-start-1 lg:gap-8 lg:rounded-none lg:border-0 lg:bg-transparent lg:p-0">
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

          <div className="flex min-w-0 flex-col gap-10 lg:gap-12 min-[960px]:col-span-8 min-[960px]:col-start-1 min-[960px]:row-start-1">
            <DossierNav items={navItems} />
            {room.sections.map((section, i) => (
              <DossierSection
                key={section.id}
                section={section}
                numeral={NUMERALS[i] ?? ""}
                locale={locale}
                index={index}
              >
                {section.id === "start-here" && embed ? (
                  <div className="surface-stage mt-8 overflow-hidden rounded-2xl px-4 sm:px-6 lg:mt-10 lg:rounded-none">
                    <PerformanceEntry locale={locale} strings={strings} embed={embed} traditionName={tradition.name[locale]} />
                  </div>
                ) : null}
              </DossierSection>
            ))}
            <section id="dossier-sources" className="dossier-chapter border-t border-[var(--color-line-paper)] pt-8">
              <h2 lang={locale} className="mono-label mb-4 text-[var(--color-indigo)]">
                {strings.dossierSources}
              </h2>
              <SourceList entries={sources} locale={locale} />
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
