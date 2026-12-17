// Server-safe presentational layout for the Navarasa Chamber.
// Shared between the static NavarasaResting fallback and the hydrated NavarasaChamber island so layout geometry is identical (CLS = 0).
import Link from "next/link";
import type { CSSProperties, KeyboardEvent, ReactNode, RefObject } from "react";
import { formatOpenTradition, type Locale, type UiStrings } from "@/lib/i18n/strings";
import { NAVARASA_CATALOG } from "@/lib/navarasa/catalog";

export type NavarasaViewStrings = Pick<UiStrings, "navarasaTitle" | "sthayibhavaLabel" | "deityLabel">;

export interface NavarasaViewProps {
  locale: Locale;
  strings: NavarasaViewStrings;
  activeIndex: number;
  interactive: boolean;
  outgoingRgb?: readonly number[] | null;
  tabRefs?: RefObject<(HTMLButtonElement | null)[]>;
  onSelectIndex?: (idx: number) => void;
  onTablistKeyDown?: (ev: KeyboardEvent<HTMLDivElement>) => void;
  onChamberKeyDown?: (ev: KeyboardEvent<HTMLDivElement>) => void;
  /** The share control: a live button in the island, a still placeholder in the resting state. */
  share?: ReactNode;
}

export function NavarasaView({
  locale,
  strings,
  activeIndex,
  interactive,
  outgoingRgb = null,
  tabRefs,
  onSelectIndex,
  onTablistKeyDown,
  onChamberKeyDown,
  share,
}: NavarasaViewProps) {
  const active = NAVARASA_CATALOG[activeIndex] ?? NAVARASA_CATALOG[0]!;
  const auraStyle = {
    "--rasa-rgb": `${active.rgb[0]} ${active.rgb[1]} ${active.rgb[2]}`,
  } as CSSProperties;

  return (
    <div
      data-moment="navarasa-aura"
      data-tablet-split="navarasa"
      className="flex min-w-0 flex-col gap-6 md:grid md:grid-cols-12 md:items-start lg:flex lg:flex-col lg:items-stretch lg:gap-8"
      onKeyDown={interactive ? onChamberKeyDown : undefined}
    >
      <div
        tabIndex={interactive ? undefined : 0}
        role={interactive ? "tablist" : "list"}
        aria-label={strings.navarasaTitle}
        className="no-scrollbar flex snap-x snap-mandatory gap-2 overflow-x-auto pb-1 md:col-span-5 md:grid md:grid-cols-3 md:overflow-visible md:pb-0 lg:grid-cols-9"
        onKeyDown={interactive ? onTablistKeyDown : undefined}
      >
        {NAVARASA_CATALOG.map((rasa, idx) => {
          const selected = idx === activeIndex;
          const itemClass = `hairline-btn shrink-0 snap-start flex-col gap-0.5 rounded-xl border px-3.5 py-2 text-xs md:min-w-0 md:px-2 lg:rounded-none lg:border-0 lg:border-b ${
            selected ? "border-accent bg-accent-soft text-accent-strong" : "border-line"
          }`;
          const label = (
            <>
              <span className="mono-label text-[10px]">0{rasa.index}</span>
              <span className="whitespace-nowrap md:max-w-full md:truncate">{rasa.name[locale]}</span>
            </>
          );
          return interactive ? (
            <button
              key={rasa.id}
              id={`rasa-tab-${rasa.id}`}
              ref={(el) => {
                if (tabRefs?.current) tabRefs.current[idx] = el;
              }}
              type="button"
              role="tab"
              aria-selected={selected}
              aria-controls="rasa-panel"
              tabIndex={selected ? 0 : -1}
              onClick={() => onSelectIndex?.(idx)}
              lang={locale}
              className={`native-press ${itemClass}`}
            >
              {label}
            </button>
          ) : (
            <span key={rasa.id} role="listitem" lang={locale} className={itemClass}>
              {label}
            </span>
          );
        })}
      </div>

      <article
        id="rasa-panel"
        role={interactive ? "tabpanel" : undefined}
        aria-labelledby={interactive ? `rasa-tab-${active.id}` : undefined}
        style={auraStyle}
        className="aura-panel min-w-0 rounded border border-line p-6 sm:p-8 md:col-span-7 lg:p-10"
      >
        {interactive && outgoingRgb ? (
          <span
            aria-hidden="true"
            className="aura-layer"
            style={{ "--rasa-rgb": `${outgoingRgb[0]} ${outgoingRgb[1]} ${outgoingRgb[2]}` } as CSSProperties}
          />
        ) : null}
        <span
          key={interactive ? active.id : undefined}
          aria-hidden="true"
          className={interactive ? "aura-layer aura-layer-in" : "aura-layer"}
        />
        <div className="flex flex-col gap-6 lg:grid lg:grid-cols-12 lg:items-end">
          <div className="flex min-w-0 flex-col gap-3 lg:col-span-7">
            <span className="mono-label text-accent-strong">
              0{active.index} ·{" "}
              <span lang="und-Latn" translate="no">
                {active.iast}
              </span>{" "}
              · <span lang="en">{active.sourceRef}</span>
            </span>
            <h2 className="display-serif text-4xl sm:text-5xl text-fg" lang={locale}>
              {active.name[locale]}
            </h2>
            <p className="text-base text-fg-muted" lang={locale}>
              {active.abhinayaCue[locale]}
            </p>
          </div>

          <div className="flex min-w-0 flex-col gap-4 border-t border-line pt-4 lg:col-span-5 lg:border-l lg:border-t-0 lg:pl-6 lg:pt-0">
            <dl className="grid grid-cols-2 gap-4">
              <div>
                <dt className="mono-label text-accent-strong" lang={locale}>
                  {strings.sthayibhavaLabel}
                </dt>
                <dd className="mt-1 text-sm text-fg" lang={locale}>
                  {active.sthayibhava[locale]}
                </dd>
              </div>
              <div>
                <dt className="mono-label text-accent-strong" lang={locale}>
                  {strings.deityLabel}
                </dt>
                <dd className="mt-1 text-sm text-fg" lang={locale}>
                  {active.deity[locale]}
                </dd>
              </div>
            </dl>
            <div className="flex flex-wrap gap-3">
              <Link
                href={`/${locale}/traditions/${active.traditionId}/`}
                className="hairline-btn text-sm"
                lang={locale}
              >
                {formatOpenTradition(locale, active.traditionName[locale])} <span aria-hidden="true">→</span>
              </Link>
              {share}
            </div>
          </div>
        </div>
      </article>
    </div>
  );
}
