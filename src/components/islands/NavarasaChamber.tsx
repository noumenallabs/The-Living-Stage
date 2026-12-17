"use client";

import { useEffect, useRef, useState, type CSSProperties, type KeyboardEvent } from "react";
import Link from "next/link";
import type { Locale, UiStrings } from "@/lib/i18n/strings";
import {
  NAVARASA_CATALOG,
  getRasaByKey,
  stepRasaIndex,
} from "@/lib/navarasa/catalog";
import { ShareButton } from "@/components/islands/ShareButton";
import { parseRasaParam, updateStudyParams } from "@/lib/url/studyState";
import { dur } from "@/styles/motion";

function readInitialRasaIndex(): number {
  if (typeof window === "undefined") return 0;
  return parseRasaParam(window.location.search) ?? 0;
}

interface NavarasaChamberProps {
  locale: Locale;
  strings: UiStrings;
}

export function NavarasaChamber({ locale, strings }: NavarasaChamberProps) {
  const [activeIndex, setActiveIndex] = useState(readInitialRasaIndex);
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const active = NAVARASA_CATALOG[activeIndex] ?? NAVARASA_CATALOG[0]!;
  // The last rasa's colour stays underneath while the new one fades in over dur-8 (spec v11 9.4).
  const shownRgb = useRef(active.rgb);
  const [outgoingRgb, setOutgoingRgb] = useState<readonly number[] | null>(null);

  useEffect(() => {
    window.dispatchEvent(new CustomEvent("ls:mood", { detail: [...active.rgb] }));
    document.documentElement.dataset.momentDone = "navarasa-aura";
  }, [active]);

  useEffect(() => {
    if (shownRgb.current === active.rgb) return undefined;
    const previous = shownRgb.current;
    shownRgb.current = active.rgb;
    setOutgoingRgb(previous);
    const timer = window.setTimeout(() => setOutgoingRgb(null), dur.d8);
    return () => window.clearTimeout(timer);
  }, [active]);

  const selectRasa = (nextIndex: number) => {
    const entry = NAVARASA_CATALOG[nextIndex];
    if (!entry) return;
    setActiveIndex(nextIndex);
    updateStudyParams({ rasa: entry.id });
  };

  // ARIA tabs: arrows, Home and End move selection and focus together, wrapping at the ends.
  const handleTablistKeyDown = (ev: KeyboardEvent<HTMLDivElement>) => {
    let nextIndex: number | null = null;
    if (ev.key === "ArrowRight") nextIndex = stepRasaIndex(activeIndex, 1);
    else if (ev.key === "ArrowLeft") nextIndex = stepRasaIndex(activeIndex, -1);
    else if (ev.key === "Home") nextIndex = 0;
    else if (ev.key === "End") nextIndex = NAVARASA_CATALOG.length - 1;
    if (nextIndex === null) return;
    ev.preventDefault();
    selectRasa(nextIndex);
    tabRefs.current[nextIndex]?.focus();
  };

  // Digits 1-9 select a rasa only while focus is inside the chamber.
  const handleChamberKeyDown = (ev: KeyboardEvent<HTMLDivElement>) => {
    const byNum = getRasaByKey(ev.key);
    if (byNum) selectRasa(byNum.index - 1);
  };

  const auraStyle = {
    "--rasa-rgb": `${active.rgb[0]} ${active.rgb[1]} ${active.rgb[2]}`,
  } as CSSProperties;

  return (
    <div data-moment="navarasa-aura" className="flex flex-col gap-8" onKeyDown={handleChamberKeyDown}>
      <div
        role="tablist"
        aria-label={strings.navarasaTitle}
        className="grid grid-cols-3 gap-2 sm:grid-cols-9"
        onKeyDown={handleTablistKeyDown}
      >
        {NAVARASA_CATALOG.map((rasa, idx) => {
          const selected = idx === activeIndex;
          return (
            <button
              key={rasa.id}
              id={`rasa-tab-${rasa.id}`}
              ref={(el) => {
                tabRefs.current[idx] = el;
              }}
              type="button"
              role="tab"
              aria-selected={selected}
              aria-controls="rasa-panel"
              tabIndex={selected ? 0 : -1}
              onClick={() => selectRasa(idx)}
              lang={locale}
              className={`hairline-btn flex-col gap-0.5 px-2 py-2 text-xs ${
                selected ? "border-[var(--color-gold)] bg-[var(--color-gold)]/20 text-[var(--color-gold-bright)]" : ""
              }`}
            >
              <span className="mono-label text-[10px]">0{rasa.index}</span>
              <span className="truncate max-w-full">{rasa.name[locale]}</span>
            </button>
          );
        })}
      </div>

      <article
        id="rasa-panel"
        role="tabpanel"
        aria-labelledby={`rasa-tab-${active.id}`}
        style={auraStyle}
        className="aura-panel rounded border border-[var(--color-line-stage)] p-6 sm:p-10"
      >
        {outgoingRgb ? (
          <span
            aria-hidden="true"
            className="aura-layer"
            style={{ "--rasa-rgb": `${outgoingRgb[0]} ${outgoingRgb[1]} ${outgoingRgb[2]}` } as CSSProperties}
          />
        ) : null}
        <span key={active.id} aria-hidden="true" className="aura-layer aura-layer-in" />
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
              <ShareButton
                locale={locale}
                shareLabel={strings.shareLabel}
                shareCopied={strings.shareCopied}
                shareFailed={strings.shareFailed}
                title={active.name[locale]}
                params={{ rasa: active.id }}
              />
            </div>
          </div>
        </div>
      </article>
    </div>
  );
}
