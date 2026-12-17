"use client";

import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import type { Locale, UiStrings } from "@/lib/i18n/strings";
import { NAVARASA_CATALOG, getRasaByKey, stepRasaIndex } from "@/lib/navarasa/catalog";
import { dur } from "@/styles/motion";
import { NavarasaView } from "@/components/islands/NavarasaView";
import { ShareButton } from "@/components/islands/ShareButton";
import { parseRasaParam, updateStudyParams } from "@/lib/url/studyState";

export const NAVARASA_KEYS = [
  "navarasaTitle",
  "sthayibhavaLabel",
  "deityLabel",
  "islandLoadError",
  "retryLabel",
  "shareLabel",
  "shareCopied",
  "shareFailed",
] as const;

export type NavarasaStrings = Pick<UiStrings, (typeof NAVARASA_KEYS)[number]>;

interface NavarasaChamberProps {
  locale: Locale;
  strings: NavarasaStrings;
}

function readInitialRasaIndex(): number {
  if (typeof window === "undefined") return 0;
  return parseRasaParam(window.location.search) ?? 0;
}

export function NavarasaChamber({ locale, strings }: NavarasaChamberProps) {
  const [activeIndex, setActiveIndex] = useState<number>(readInitialRasaIndex);
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const active = NAVARASA_CATALOG[activeIndex] ?? NAVARASA_CATALOG[0]!;
  // The last rasa's colour stays underneath while the new one fades in over dur-8 (spec v11 9.4).
  const shownRgb = useRef(active.rgb);
  const [outgoingRgb, setOutgoingRgb] = useState<readonly number[] | null>(null);

  const selectRasaIndex = (nextIndex: number) => {
    setActiveIndex(nextIndex);
    const chosen = NAVARASA_CATALOG[nextIndex];
    if (chosen) updateStudyParams({ rasa: chosen.id });
  };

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

  // ARIA tabs: arrows, Home and End move selection and focus together, wrapping at the ends.
  const handleTablistKeyDown = (ev: KeyboardEvent<HTMLDivElement>) => {
    let nextIndex: number | null = null;
    if (ev.key === "ArrowRight") nextIndex = stepRasaIndex(activeIndex, 1);
    else if (ev.key === "ArrowLeft") nextIndex = stepRasaIndex(activeIndex, -1);
    else if (ev.key === "Home") nextIndex = 0;
    else if (ev.key === "End") nextIndex = NAVARASA_CATALOG.length - 1;
    if (nextIndex === null) return;
    ev.preventDefault();
    selectRasaIndex(nextIndex);
    tabRefs.current[nextIndex]?.focus();
  };

  // Digits 1-9 select a rasa only while focus is inside the chamber.
  const handleChamberKeyDown = (ev: KeyboardEvent<HTMLDivElement>) => {
    const byNum = getRasaByKey(ev.key);
    if (byNum) selectRasaIndex(byNum.index - 1);
  };

  return (
    <NavarasaView
      locale={locale}
      strings={strings}
      activeIndex={activeIndex}
      interactive
      outgoingRgb={outgoingRgb}
      tabRefs={tabRefs}
      onSelectIndex={selectRasaIndex}
      onTablistKeyDown={handleTablistKeyDown}
      onChamberKeyDown={handleChamberKeyDown}
      share={
        <ShareButton
          locale={locale}
          shareLabel={strings.shareLabel}
          shareCopied={strings.shareCopied}
          shareFailed={strings.shareFailed}
          title={active.name[locale]}
          params={{ rasa: active.id }}
        />
      }
    />
  );
}
