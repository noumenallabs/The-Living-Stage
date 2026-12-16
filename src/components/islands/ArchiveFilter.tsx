"use client";

import { useState } from "react";
import type { Locale, UiStrings } from "@/lib/i18n/strings";

export const ARCHIVE_FILTER_KEYS = [
  "archiveFilterLabel",
  "archiveFilterPlaceholder",
  "searchAllTiers",
  "searchAllTraditions",
  "searchResultsLabel",
  "searchNoResults",
  "searchClear",
] as const;

export type ArchiveFilterStrings = Pick<UiStrings, (typeof ARCHIVE_FILTER_KEYS)[number]>;

export interface ArchiveTraditionOption {
  id: string;
  label: string;
}

interface ArchiveFilterProps {
  locale: Locale;
  strings: ArchiveFilterStrings;
  traditions: readonly ArchiveTraditionOption[];
  totalCount: number;
}

function normalizeQuery(text: string): string {
  return text
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();
}

function applyArchiveFilter(nextQuery: string, nextTier: string, nextTradition: string): number {
  const q = normalizeQuery(nextQuery);
  const items = document.querySelectorAll<HTMLElement>("[data-archive-source]");
  let count = 0;
  items.forEach((item) => {
    const itemTier = item.dataset.sourceTier ?? "";
    const itemTrads = (item.dataset.sourceTraditions ?? "").split(",").filter(Boolean);
    const haystack = item.dataset.sourceSearch ?? "";
    const match =
      (nextTier === "all" || itemTier === nextTier) &&
      (nextTradition === "all" || itemTrads.includes(nextTradition)) &&
      (!q || haystack.includes(q));
    item.hidden = !match;
    if (match) count += 1;
  });
  document.querySelectorAll<HTMLElement>("[data-archive-tier-group]").forEach((group) => {
    const anyVisible = group.querySelector("[data-archive-source]:not([hidden])") !== null;
    group.hidden = !anyVisible;
  });
  return count;
}

export function ArchiveFilter({ locale, strings, traditions, totalCount }: ArchiveFilterProps) {
  const [query, setQuery] = useState("");
  const [tier, setTier] = useState("all");
  const [tradition, setTradition] = useState("all");
  const [visibleCount, setVisibleCount] = useState(totalCount);

  const update = (nextQuery: string, nextTier: string, nextTradition: string) => {
    setQuery(nextQuery);
    setTier(nextTier);
    setTradition(nextTradition);
    setVisibleCount(applyArchiveFilter(nextQuery, nextTier, nextTradition));
  };

  const hasFilter = query.trim().length > 0 || tier !== "all" || tradition !== "all";

  return (
    <div className="flex flex-col gap-3 rounded border border-[var(--color-line-paper)] bg-[var(--color-paper-soft)] p-4">
      <div className="grid gap-3 sm:grid-cols-12">
        <div className="flex flex-col gap-1 sm:col-span-6">
          <label htmlFor="archive-filter-q" className="mono-label text-xs text-[var(--color-indigo)]" lang={locale}>
            {strings.archiveFilterLabel}
          </label>
          <input
            id="archive-filter-q"
            type="search"
            value={query}
            onChange={(ev) => update(ev.target.value, tier, tradition)}
            placeholder={strings.archiveFilterPlaceholder}
            className="paper-field text-sm"
            lang={locale}
          />
        </div>

        <div className="flex flex-col gap-1 sm:col-span-3">
          <label htmlFor="archive-filter-tier" className="mono-label text-xs text-[var(--color-indigo)]" lang={locale}>
            {strings.searchAllTiers}
          </label>
          <select
            id="archive-filter-tier"
            value={tier}
            onChange={(ev) => update(query, ev.target.value, tradition)}
            className="paper-field text-sm"
          >
            <option value="all">{strings.searchAllTiers}</option>
            <option value="T1">T1</option>
            <option value="T2">T2</option>
            <option value="T3">T3</option>
            <option value="T4">T4</option>
          </select>
        </div>

        <div className="flex flex-col gap-1 sm:col-span-3">
          <label htmlFor="archive-filter-trad" className="mono-label text-xs text-[var(--color-indigo)]" lang={locale}>
            {strings.searchAllTraditions}
          </label>
          <select
            id="archive-filter-trad"
            value={tradition}
            onChange={(ev) => update(query, tier, ev.target.value)}
            className="paper-field text-sm"
            lang={locale}
          >
            <option value="all">{strings.searchAllTraditions}</option>
            {traditions.map((t) => (
              <option key={t.id} value={t.id}>
                {t.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2">
        <p role="status" aria-live="polite" className="mono-label text-xs text-[var(--color-indigo)]" lang={locale}>
          {visibleCount === 0
            ? strings.searchNoResults
            : `${visibleCount} / ${totalCount} ${strings.searchResultsLabel}`}
        </p>
        {hasFilter ? (
          <button
            type="button"
            onClick={() => update("", "all", "all")}
            className="hairline-btn-paper text-xs"
            lang={locale}
          >
            {strings.searchClear}
          </button>
        ) : null}
      </div>
    </div>
  );
}
