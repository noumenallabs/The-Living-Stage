// Server-safe presentational view shared by NavarasaResting (static server HTML) and NavarasaChamber (hydrated client island).
// No "use client", hooks, or browser globals so resting renders add zero client JS.
import Link from "next/link";
import type { CSSProperties, KeyboardEvent } from "react";
import type { Locale, UiStrings } from "@/lib/i18n/strings";
import { NAVARASA_CATALOG } from "@/lib/navarasa/catalog";

export interface NavarasaInteractiveProps {
  outgoingRgb: readonly number[] | null;
  onSelectRasa: (index: number) => void;
  onChamberKeyDown: (ev: KeyboardEvent<HTMLDivElement>) => void;
  onTablistKeyDown: (ev: KeyboardEvent<HTMLDivElement>) => void;
  setTabRef: (index: number, el: HTMLButtonElement | null) => void;
}

export interface NavarasaViewProps {
  locale: Locale;
  strings: UiStrings;
  activeIndex: number;
  interactive?: NavarasaInteractiveProps;
}

export function NavarasaView({ locale, strings, activeIndex, interactive }: NavarasaViewProps) {
  const active = NAVARASA_CATALOG[activeIndex] ?? NAVARASA_CATALOG[0]!;
  const auraStyle = {
    "--rasa-rgb": `${active.rgb[0]} ${active.rgb[1]} ${active.rgb[2]}`,
  } as CSSProperties;

  return (
    <div
      data-moment="navarasa-aura"
      className="flex flex-col gap-8"
      onKeyDown={interactive?.onChamberKeyDown}
    >
      <div
        role={interactive ? "tablist" : "list"}
        aria-label={strings.navarasaTitle}
        className="grid grid-cols-3 gap-2 sm:grid-cols-9"
        onKeyDown={interactive?.onTablistKeyDown}
      >
        {NAVARASA_CATALOG.map((rasa, idx) => {
          const selected = idx === activeIndex;
          const itemClass = `hairline-btn flex-col gap-0.5 px-2 py-2 text-xs ${
            selected ? "border-[var(--color-gold)] bg-[var(--color-gold)]/20 text-[var(--color-gold-bright)]" : ""
          }`;
          const itemContent = (
            <>
              <span className="mono-label text-[10px]">0{rasa.index}</span>
              <span className="truncate max-w-full">{rasa.name[locale]}</span>
            </>
          );

          if (!interactive) {
            return (
              <span key={rasa.id} role="listitem" lang={locale} className={itemClass}>
                {itemContent}
              </span>
            );
          }

          return (
            <button
              key={rasa.id}
              id={`rasa-tab-${rasa.id}`}
              ref={(el) => {
                interactive.setTabRef(idx, el);
              }}
              type="button"
              role="tab"
              aria-selected={selected}
              aria-controls="rasa-panel"
              tabIndex={selected ? 0 : -1}
              onClick={() => interactive.onSelectRasa(idx)}
              lang={locale}
              className={itemClass}
            >
              {itemContent}
            </button>
          );
        })}
      </div>

      <article
        id="rasa-panel"
        role={interactive ? "tabpanel" : undefined}
        aria-labelledby={interactive ? `rasa-tab-${active.id}` : undefined}
        style={auraStyle}
        className="aura-panel rounded border border-[var(--color-line-stage)] p-6 sm:p-10"
      >
        {interactive ? (
          <>
            {interactive.outgoingRgb ? (
              <span
                aria-hidden="true"
                className="aura-layer"
                style={{
                  "--rasa-rgb": `${interactive.outgoingRgb[0]} ${interactive.outgoingRgb[1]} ${interactive.outgoingRgb[2]}`,
                } as CSSProperties}
              />
            ) : null}
            <span key={active.id} aria-hidden="true" className="aura-layer aura-layer-in" />
          </>
        ) : (
          <span aria-hidden="true" className="aura-layer" />
        )}

        <div className="flex flex-col gap-6 lg:grid lg:grid-cols-12 lg:items-end">
          <div className="flex flex-col gap-3 lg:col-span-7">
            <span className="mono-label text-[var(--color-gold-bright)]">
              0{active.index} · <span lang="und-Latn" translate="no">{active.iast}</span> ·{" "}
              <span lang="en">{active.sourceRef}</span>
            </span>
            <h2 className="display-serif text-4xl sm:text-5xl text-[var(--color-paper)]" lang={locale}>
              {active.name[locale]}
            </h2>
            <p className="text-base text-[var(--color-paper)]/90" lang={locale}>
              {active.abhinayaCue[locale]}
            </p>
          </div>

          <div className="flex flex-col gap-4 border-t border-[var(--color-line-stage)] pt-4 lg:col-span-5 lg:border-l lg:border-t-0 lg:pl-6 lg:pt-0">
            <dl className="grid grid-cols-2 gap-4">
              <div>
                <dt className="mono-label text-[var(--color-gold-bright)]" lang={locale}>
                  {strings.sthayibhavaLabel}
                </dt>
                <dd className="mt-1 text-sm text-[var(--color-paper)]" lang={locale}>
                  {active.sthayibhava[locale]}
                </dd>
              </div>
              <div>
                <dt className="mono-label text-[var(--color-gold-bright)]" lang={locale}>
                  {strings.deityLabel}
                </dt>
                <dd className="mt-1 text-sm text-[var(--color-paper)]" lang={locale}>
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
                {strings.openTradition}
              </Link>
            </div>
          </div>
        </div>
      </article>
    </div>
  );
}
