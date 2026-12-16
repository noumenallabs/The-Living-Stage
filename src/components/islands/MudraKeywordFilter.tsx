"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { Locale, UiStrings } from "@/lib/i18n/strings";

export const MUDRA_FILTER_KEYS = [
  "mudraFilterPlaceholder",
  "mudraShowingCount",
  "searchResultsLabel",
  "searchNoResults",
  "searchClear",
] as const;

export type MudraFilterStrings = Pick<UiStrings, (typeof MUDRA_FILTER_KEYS)[number]>;

interface MudraKeywordFilterProps {
  locale: Locale;
  strings: MudraFilterStrings;
  totalCount: number;
}

function normalizeQuery(text: string): string {
  return text
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();
}

function applyMudraFilter(nextQuery: string, nextClass: string): number {
  const q = normalizeQuery(nextQuery);
  const cards = document.querySelectorAll<HTMLElement>("[data-mudra-card]");
  let count = 0;
  cards.forEach((card) => {
    const cls = card.dataset.mudraClass ?? "";
    const haystack = card.dataset.mudraSearch ?? "";
    const classOk = nextClass === "all" || cls === nextClass;
    const queryOk = !q || haystack.includes(q);
    const show = classOk && queryOk;
    card.hidden = !queryOk;
    if (show) count += 1;
  });
  document.querySelectorAll<HTMLElement>("[data-mudra-group]").forEach((group) => {
    const hasVisible = group.querySelector("[data-mudra-card]:not([hidden])") !== null;
    group.dataset.keywordEmpty = q && !hasVisible ? "true" : "false";
  });
  return count;
}

export function MudraKeywordFilter({ locale, strings, totalCount }: MudraKeywordFilterProps) {
  const [query, setQuery] = useState("");
  const queryRef = useRef("");
  const classRef = useRef("all");
  const [visibleCount, setVisibleCount] = useState(totalCount);

  const handleQueryChange = useCallback((next: string) => {
    queryRef.current = next;
    setQuery(next);
    setVisibleCount(applyMudraFilter(next, classRef.current));
  }, []);

  useEffect(() => {
    const onRadioChange = (ev: Event) => {
      const target = ev.target;
      if (target instanceof HTMLInputElement && target.name === "mudra-filter") {
        classRef.current = target.value;
        setVisibleCount(applyMudraFilter(queryRef.current, target.value));
      }
    };
    document.addEventListener("change", onRadioChange);
    return () => document.removeEventListener("change", onRadioChange);
  }, []);

  return (
    <div className="mb-8 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
      <div className="flex flex-1 flex-col gap-1.5 sm:max-w-md">
        <label htmlFor="mudra-keyword-input" className="mono-label text-xs text-[var(--color-indigo)]" lang={locale}>
          {strings.mudraFilterPlaceholder}
        </label>
        <div className="flex items-center gap-2">
          <input
            id="mudra-keyword-input"
            type="search"
            value={query}
            onChange={(ev) => handleQueryChange(ev.target.value)}
            placeholder={strings.mudraFilterPlaceholder}
            className="paper-field text-sm"
            lang={locale}
          />
          {query ? (
            <button
              type="button"
              onClick={() => handleQueryChange("")}
              className="hairline-btn-paper shrink-0 text-xs"
              lang={locale}
            >
              {strings.searchClear}
            </button>
          ) : null}
        </div>
      </div>

      <p role="status" aria-live="polite" className="mono-label text-xs text-[var(--color-indigo)]" lang={locale}>
        {visibleCount === 0
          ? strings.searchNoResults
          : `${strings.mudraShowingCount}: ${visibleCount} / ${totalCount}`}
      </p>
    </div>
  );
}
