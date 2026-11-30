import Link from "next/link";
import type { Locale, UiStrings } from "@/lib/i18n/strings";
import { resolveClaim, type TMudra } from "@/lib/content/loader";
import type { DossierSourceEntry } from "@/lib/content/dossier";
import { formatTimecode } from "@/lib/theatre/cueEngine";
import { CitationMarks } from "@/components/ui/CitationMarks";
import { ConfidenceBadge } from "@/components/ui/ConfidenceBadge";
import { MUDRA_CALLIGRAPHY } from "@/lib/mudras/svgPaths";

type MudraClass = TMudra["class"];
type FilterKey = "all" | MudraClass;

export interface MudraCueLink {
  studyId: string;
  traditionLabel: string;
  startMs: number;
}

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
  index: ReadonlyMap<string, DossierSourceEntry>;
  cuesByMudra?: ReadonlyMap<string, readonly MudraCueLink[]>;
}

export function MudraStudio({ locale, strings, mudras, index, cuesByMudra }: MudraStudioProps) {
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
              {items.map((m) => (
                <li key={m.id} id={`mudra-${m.id}`} className="mudra-cell dossier-chapter">
                  <MudraCard
                    mudra={m}
                    locale={locale}
                    strings={strings}
                    index={index}
                    cues={cuesByMudra?.get(m.id) ?? []}
                  />
                </li>
              ))}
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
  index: ReadonlyMap<string, DossierSourceEntry>;
  cues: readonly MudraCueLink[];
}

function MudraCard({ mudra, locale, strings, index, cues }: MudraCardProps) {
  const claims = mudra.viniyoga
    .map((id) => resolveClaim(id))
    .filter((c): c is NonNullable<typeof c> => Boolean(c));
  const name = mudra.name[locale];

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
      {claims.length > 0 ? (
        <div className="mudra-claim">
          {claims.map((claim) => (
            <div key={claim.id} className="flex flex-col gap-1">
              <p lang={locale}>
                {claim.text[locale]}
                <CitationMarks citations={claim.citations} index={index} />
              </p>
              {claim.confidence !== "documented" ? (
                <div>
                  <ConfidenceBadge confidence={claim.confidence} />
                </div>
              ) : null}
            </div>
          ))}
          {cues.length > 0 ? (
            <div className="mt-2 flex flex-wrap gap-2">
              {cues.slice(0, 2).map((cue) => (
                <Link
                  key={`${cue.studyId}-${cue.startMs}`}
                  href={`/${locale}/theatre/?study=${cue.studyId}&t=${cue.startMs}`}
                  lang={locale}
                  className="hairline-btn-paper px-2 text-xs text-[var(--color-vermilion)]"
                >
                  {strings.jumpToCue} · {cue.traditionLabel} ({formatTimecode(cue.startMs)})
                </Link>
              ))}
            </div>
          ) : null}
        </div>
      ) : null}
    </article>
  );
}
