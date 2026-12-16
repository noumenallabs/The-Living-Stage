import { pickStrings, type Locale, type UiStrings } from "@/lib/i18n/strings";
import type { SourceEntry, TMudra } from "@/lib/content/loader";
import { pickText } from "@/lib/content/pick";
import { MUDRA_CALLIGRAPHY } from "@/lib/mudras/svgPaths";
import { StatusAnnouncer } from "@/components/islands/StatusAnnouncer";
import { MudraKeywordFilter } from "@/components/islands/MudraKeywordFilter";
import { MUDRA_FILTER_KEYS } from "@/lib/i18n/islandKeys";

type MudraClass = TMudra["class"];
type FilterKey = "all" | MudraClass;

const CLASS_ORDER: readonly MudraClass[] = ["asamyuta", "samyuta"];

const CLASS_LABEL: Record<MudraClass, (s: UiStrings) => string> = {
  asamyuta: (s) => s.mudraAsamyuta,
  samyuta: (s) => s.mudraSamyuta,
};

const FILTER_LABEL: Record<FilterKey, (s: UiStrings) => string> = {
  all: (s) => s.mudraAll,
  asamyuta: (s) => s.mudraAsamyuta,
  samyuta: (s) => s.mudraSamyuta,
};

const FILTER_ORDER: readonly FilterKey[] = ["all", ...CLASS_ORDER];

const FILTER_ID: Record<FilterKey, string> = {
  all: "mf-all",
  asamyuta: "mf-asamyuta",
  samyuta: "mf-samyuta",
};

interface MudraStudioProps {
  locale: Locale;
  strings: UiStrings;
  mudras: readonly TMudra[];
  index: ReadonlyMap<string, SourceEntry>;
}

export function MudraStudio({ locale, strings, mudras, index }: MudraStudioProps) {
  return (
    <div className="mudra-studio">
      <fieldset className="mudra-filter">
        <legend lang={locale} className="mono-label mudra-filter-legend">
          {strings.navMudras}
        </legend>
        <div className="mudra-filter-options">
          {FILTER_ORDER.map((key) => (
            <label
              key={key}
              htmlFor={FILTER_ID[key]}
              lang={locale}
              className="mudra-filter-option mono-label"
            >
              <input
                id={FILTER_ID[key]}
                type="radio"
                name="mudra-filter"
                value={key}
                defaultChecked={key === "all"}
                className="mudra-filter-input"
              />
              <span>{FILTER_LABEL[key](strings)}</span>
            </label>
          ))}
        </div>
      </fieldset>

      <StatusAnnouncer radioName="mudra-filter" />
      <MudraKeywordFilter
        locale={locale}
        strings={pickStrings(strings, MUDRA_FILTER_KEYS)}
        totalCount={mudras.length}
      />

      {CLASS_ORDER.map((cls) => {
        const items = mudras.filter((m) => m.class === cls);
        const headingId = `mudra-group-${cls}`;
        return (
          <section
            key={cls}
            data-mudra-group={cls}
            aria-labelledby={headingId}
            className="mudra-group"
          >
            <h2 id={headingId} className="mudra-group-heading">
              <span lang={locale} className="display-serif">
                {CLASS_LABEL[cls](strings)}
              </span>
              <span className="mono-label mudra-group-count">{items.length}</span>
            </h2>
            <ul className="mudra-grid">
              {items.map((m) => {
                const searchBlob = [m.name.en, m.name.te, m.iast, m.meaning.en, m.meaning.te, m.adRef]
                  .join(" ")
                  .normalize("NFD")
                  .replace(/[\u0300-\u036f]/g, "")
                  .toLowerCase();
                return (
                  <li
                    key={m.id}
                    id={`mudra-${m.id}`}
                    data-mudra-card=""
                    data-mudra-class={m.class}
                    data-mudra-search={searchBlob}
                    className="mudra-cell dossier-chapter"
                  >
                    <MudraCard
                      mudra={m}
                      locale={locale}
                      strings={strings}
                      index={index}
                    />
                  </li>
                );
              })}
            </ul>
          </section>
        );
      })}
    </div>
  );
}

interface MudraCardProps {
  mudra: TMudra;
  locale: Locale;
  strings: UiStrings;
  index: ReadonlyMap<string, SourceEntry>;
}

function MudraCard({ mudra, locale, index }: MudraCardProps) {
  const name = mudra.name[locale];
  const meaning = pickText(mudra.meaning, locale);

  return (
    <article className="mudra-card">
      <div className="mudra-card-meta">
        <span className="mono-label mudra-card-ref">{mudra.adRef}</span>
      </div>
      <svg viewBox="0 0 100 100" role="img" aria-label={name} className="mudra-glyph">
        <path
          d={MUDRA_CALLIGRAPHY[mudra.id]?.path ?? ""}
          fill="none"
          stroke="currentColor"
          strokeWidth="3.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
      <h3 lang={locale} className="display-serif mudra-name">
        {name}
      </h3>
      <p lang="und-Latn" translate="no" className="theatre-iast mudra-iast">{mudra.iast}</p>
      <div className="mudra-claim">
        <p lang={meaning.lang}>{meaning.text}</p>
        <ul className="flex flex-col gap-1 text-[0.8rem] text-[var(--color-indigo)]">
          {mudra.sources.map((ref, i) => {
            const entry = index.get(ref.sourceId);
            return (
              <li key={`${ref.sourceId}-${i}`} className="flex items-baseline gap-2">
                {entry ? (
                  <a
                    href={`#src-${entry.number}`}
                    className="cite-mark"
                    aria-label={`${entry.source.author ?? entry.source.title}, ${ref.locator}`}
                  >
                    <span aria-hidden="true">{entry.number}</span>
                  </a>
                ) : null}
                <span className="font-sans">{ref.locator}</span>
              </li>
            );
          })}
        </ul>
      </div>
    </article>
  );
}
