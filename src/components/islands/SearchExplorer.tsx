"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { Search, SlidersHorizontal, X } from "@/components/ui/icons";
import { BottomSheet } from "@/components/ui/BottomSheet";
import type { Locale } from "@/lib/i18n/strings";
import type { SearchExplorerStrings } from "@/lib/i18n/islandKeys";

export { SEARCH_EXPLORER_KEYS, type SearchExplorerStrings } from "@/lib/i18n/islandKeys";

type EntryType = "tradition" | "mudra" | "tala" | "rasa" | "performance" | "source";

interface SearchEntry {
  id: string;
  type: EntryType;
  title: { en: string; te: string };
  subtitle: { en: string; te: string };
  href: string;
  traditions: string[];
  tier?: "T1" | "T2" | "T3" | "T4";
  searchText: string;
}

export interface SearchTraditionOption {
  id: string;
  label: string;
}

interface SearchExplorerProps {
  locale: Locale;
  strings: SearchExplorerStrings;
  traditions: readonly SearchTraditionOption[];
}

function normalizeQuery(text: string): string {
  return text
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();
}

const emptySubscribe = () => () => {};
const getClientHydrated = () => true;
const getServerHydrated = () => false;

export function SearchExplorer({ locale, strings, traditions }: SearchExplorerProps) {
  "use no memo";
  const [entries, setEntries] = useState<SearchEntry[] | null>(null);
  const [query, setQuery] = useState("");
  const [typeFilter, setTypeFilter] = useState<string>("all");
  const [tierFilter, setTierFilter] = useState<string>("all");
  const [traditionFilter, setTraditionFilter] = useState<string>("all");
  const hydrated = useSyncExternalStore(emptySubscribe, getClientHydrated, getServerHydrated);
  const [sheetOpen, setSheetOpen] = useState(false);
  const filterBtnRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    let active = true;
    fetch("/search-index.json")
      .then((res) => (res.ok ? res.json() : []))
      .then((data: SearchEntry[]) => {
        if (active && Array.isArray(data)) setEntries(data);
      })
      .catch(() => {
        if (active) setEntries([]);
      });
    return () => {
      active = false;
    };
  }, []);

  const typeLabels: Record<EntryType, string> = {
    tradition: strings.searchTypeTradition,
    mudra: strings.searchTypeMudra,
    tala: strings.searchTypeTala,
    rasa: strings.searchTypeRasa,
    performance: strings.searchTypePerformance,
    source: strings.searchTypeSource,
  };

  const typeOptions: { value: string; label: string }[] = [
    { value: "all", label: strings.searchAllTypes },
    { value: "tradition", label: strings.searchTypeTradition },
    { value: "mudra", label: strings.searchTypeMudra },
    { value: "tala", label: strings.searchTypeTala },
    { value: "rasa", label: strings.searchTypeRasa },
    { value: "performance", label: strings.searchTypePerformance },
    { value: "source", label: strings.searchTypeSource },
  ];

  const q = normalizeQuery(query);
  const filtered = (entries ?? []).filter((item) => {
    if (typeFilter !== "all" && item.type !== typeFilter) return false;
    if (tierFilter !== "all" && item.tier !== tierFilter) return false;
    if (traditionFilter !== "all" && !item.traditions.includes(traditionFilter)) return false;
    if (q && !item.searchText.includes(q)) return false;
    return true;
  });

  const activeFacetCount =
    (typeFilter !== "all" ? 1 : 0) + (tierFilter !== "all" ? 1 : 0) + (traditionFilter !== "all" ? 1 : 0);
  const hasFilter = query.trim().length > 0 || activeFacetCount > 0;
  const activeTraditionLabel = traditions.find((t) => t.id === traditionFilter)?.label ?? traditionFilter;
  const activeTypeLabel = typeOptions.find((t) => t.value === typeFilter)?.label ?? typeFilter;

  const clearAll = () => {
    setQuery("");
    setTypeFilter("all");
    setTierFilter("all");
    setTraditionFilter("all");
  };

  const renderFacetControls = (idSuffix: string) => (
    <>
      <div className="flex flex-wrap gap-2" role="group" aria-label={strings.searchAllTypes}>
        {typeOptions.map((opt) => {
          const active = typeFilter === opt.value;
          return (
            <button
              key={opt.value}
              type="button"
              aria-pressed={active}
              onClick={() => setTypeFilter(opt.value)}
              lang={locale}
              className={`native-press hairline-btn rounded-full border px-3.5 text-xs ${
                active ? "border-fg bg-fg text-canvas" : "border-control"
              }`}
            >
              {opt.label}
            </button>
          );
        })}
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <div className="flex flex-col gap-1">
          <label
            htmlFor={`search-tier-select${idSuffix}`}
            className="mono-label text-xs text-accent-secondary"
            lang={locale}
          >
            {strings.searchAllTiers}
          </label>
          <select
            id={`search-tier-select${idSuffix}`}
            value={tierFilter}
            onChange={(ev) => setTierFilter(ev.target.value)}
            className="paper-field text-sm"
          >
            <option value="all">{strings.searchAllTiers}</option>
            <option value="T1">T1</option>
            <option value="T2">T2</option>
            <option value="T3">T3</option>
            <option value="T4">T4</option>
          </select>
        </div>

        <div className="flex flex-col gap-1">
          <label
            htmlFor={`search-tradition-select${idSuffix}`}
            className="mono-label text-xs text-accent-secondary"
            lang={locale}
          >
            {strings.searchAllTraditions}
          </label>
          <select
            id={`search-tradition-select${idSuffix}`}
            value={traditionFilter}
            onChange={(ev) => setTraditionFilter(ev.target.value)}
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
    </>
  );

  return (
    <div className="flex flex-col gap-6">
      <div className="sticky top-[calc(53px+env(safe-area-inset-top,0px))] z-20 flex flex-col gap-4 rounded border border-line bg-surface/95 p-4 backdrop-blur-md md:static md:bg-surface md:p-6 md:backdrop-blur-none">
        <div className="flex flex-col gap-1.5">
          <label htmlFor="museum-search-input" className="mono-label text-xs text-accent-secondary" lang={locale}>
            {strings.searchTitle}
          </label>
          <div className="flex items-center gap-2">
            <div className="relative flex flex-1 items-center">
              <Search
                className="pointer-events-none absolute left-3 h-4 w-4 text-accent-secondary"
                aria-hidden="true"
              />
              <input
                id="museum-search-input"
                type="search"
                value={query}
                onChange={(ev) => setQuery(ev.target.value)}
                placeholder={strings.searchPlaceholder}
                className="paper-field pl-10 text-sm"
                lang={locale}
              />
            </div>

            {hydrated ? (
              <button
                ref={filterBtnRef}
                type="button"
                data-filter-sheet-trigger=""
                aria-expanded={sheetOpen}
                aria-controls="search-filter-sheet"
                onClick={() => setSheetOpen(true)}
                lang={locale}
                className={`native-press hairline-btn shrink-0 rounded-full border px-3.5 text-xs md:hidden ${
                  activeFacetCount > 0 ? "border-accent bg-accent-soft text-accent-strong" : "border-control"
                }`}
              >
                <SlidersHorizontal className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>
                  {strings.filtersLabel}
                  {activeFacetCount > 0 ? ` (${activeFacetCount})` : ""}
                </span>
              </button>
            ) : null}
          </div>
        </div>

        {/* Active filter chips on mobile (< 768px) when facets are applied */}
        {hydrated && activeFacetCount > 0 ? (
          <div className="flex flex-wrap gap-2 md:hidden" data-active-filter-chips="">
            {typeFilter !== "all" ? (
              <button
                type="button"
                onClick={() => setTypeFilter("all")}
                lang={locale}
                className="native-press inline-flex min-h-[44px] items-center gap-1.5 rounded-full border border-accent bg-accent-soft px-3 text-xs text-accent-strong"
              >
                <span>{activeTypeLabel}</span>
                <X className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            ) : null}
            {tierFilter !== "all" ? (
              <button
                type="button"
                onClick={() => setTierFilter("all")}
                className="native-press inline-flex min-h-[44px] items-center gap-1.5 rounded-full border border-accent bg-accent-soft px-3 text-xs text-accent-strong"
              >
                <span>{tierFilter}</span>
                <X className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            ) : null}
            {traditionFilter !== "all" ? (
              <button
                type="button"
                onClick={() => setTraditionFilter("all")}
                lang={locale}
                className="native-press inline-flex min-h-[44px] items-center gap-1.5 rounded-full border border-accent bg-accent-soft px-3 text-xs text-accent-strong"
              >
                <span>{activeTraditionLabel}</span>
                <X className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            ) : null}
          </div>
        ) : null}

        {/* Inline facets: always visible when JS is off (!hydrated) and on tablet/desktop (>= 768px) */}
        <div className={hydrated ? "hidden flex-col gap-4 md:flex" : "flex flex-col gap-4"}>
          {renderFacetControls("")}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2">
          <p role="status" aria-live="polite" className="mono-label text-xs text-accent-secondary" lang={locale}>
            {entries === null
              ? ""
              : filtered.length === 0
                ? strings.searchNoResults
                : `${filtered.length} ${strings.searchResultsLabel}`}
          </p>
          {hasFilter ? (
            <button type="button" onClick={clearAll} className="hairline-btn text-xs" lang={locale}>
              {strings.searchClear}
            </button>
          ) : null}
        </div>
      </div>

      <BottomSheet
        open={sheetOpen}
        onClose={() => setSheetOpen(false)}
        id="search-filter-sheet"
        title={strings.filtersLabel}
        closeLabel={strings.closeLabel}
        locale={locale}
        returnFocusRef={filterBtnRef}
      >
        <div className="flex flex-col gap-5">
          {renderFacetControls("-sheet")}
          <div className="flex items-center justify-between gap-3 border-t border-line pt-4">
            {hasFilter ? (
              <button type="button" onClick={clearAll} className="hairline-btn text-xs" lang={locale}>
                {strings.searchClear}
              </button>
            ) : (
              <span />
            )}
            <button
              type="button"
              onClick={() => setSheetOpen(false)}
              lang={locale}
              className="native-press inline-flex min-h-[44px] min-w-[96px] items-center justify-center rounded-full bg-fg px-5 text-xs font-medium text-canvas"
            >
              {strings.filtersDone}
            </button>
          </div>
        </div>
      </BottomSheet>

      {entries !== null && filtered.length > 0 ? (
        <ul className="grid gap-3 sm:grid-cols-2">
          {filtered.map((item) => (
            <li key={item.id} className="flex flex-col justify-between gap-2 rounded border border-line bg-surface p-4">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="mono-label text-[11px] text-accent" lang={locale}>
                    {typeLabels[item.type]}
                  </span>
                  {item.tier ? (
                    <span className="mono-label text-[11px] text-accent-secondary">· {item.tier}</span>
                  ) : null}
                </div>
                <Link
                  href={`/${locale}${item.href}`}
                  className="display-serif mt-1 inline-flex min-h-[44px] min-w-[44px] items-center text-2xl text-fg hover:text-accent"
                  lang={item.type === "source" ? "en" : locale}
                >
                  {item.title[locale]}
                </Link>
                <p className="text-xs text-fg-muted" lang={item.type === "source" ? "en" : locale}>
                  {item.subtitle[locale]}
                </p>
              </div>
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}
