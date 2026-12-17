"use client";

import { useRef, useState, useSyncExternalStore } from "react";
import { SlidersHorizontal, X } from "@/components/ui/icons";
import { BottomSheet } from "@/components/ui/BottomSheet";
import type { Locale } from "@/lib/i18n/strings";
import type { ArchiveFilterStrings } from "@/lib/i18n/islandKeys";

export { ARCHIVE_FILTER_KEYS, type ArchiveFilterStrings } from "@/lib/i18n/islandKeys";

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

const emptySubscribe = () => () => {};
const getClientHydrated = () => true;
const getServerHydrated = () => false;

export function ArchiveFilter({ locale, strings, traditions, totalCount }: ArchiveFilterProps) {
  "use no memo";
  const [query, setQuery] = useState("");
  const [tier, setTier] = useState("all");
  const [tradition, setTradition] = useState("all");
  const [visibleCount, setVisibleCount] = useState(totalCount);
  const hydrated = useSyncExternalStore(emptySubscribe, getClientHydrated, getServerHydrated);
  const [sheetOpen, setSheetOpen] = useState(false);
  const filterBtnRef = useRef<HTMLButtonElement | null>(null);

  const update = (nextQuery: string, nextTier: string, nextTradition: string) => {
    setQuery(nextQuery);
    setTier(nextTier);
    setTradition(nextTradition);
    setVisibleCount(applyArchiveFilter(nextQuery, nextTier, nextTradition));
  };

  const activeFacetCount = (tier !== "all" ? 1 : 0) + (tradition !== "all" ? 1 : 0);
  const hasFilter = query.trim().length > 0 || activeFacetCount > 0;
  const activeTraditionLabel = traditions.find((t) => t.id === tradition)?.label ?? tradition;

  const renderSelects = (idSuffix: string) => (
    <>
      <div className="flex flex-col gap-1 md:col-span-3">
        <label
          htmlFor={`archive-filter-tier${idSuffix}`}
          className="mono-label text-xs text-accent-secondary"
          lang={locale}
        >
          {strings.searchAllTiers}
        </label>
        <select
          id={`archive-filter-tier${idSuffix}`}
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

      <div className="flex flex-col gap-1 md:col-span-3">
        <label
          htmlFor={`archive-filter-trad${idSuffix}`}
          className="mono-label text-xs text-accent-secondary"
          lang={locale}
        >
          {strings.searchAllTraditions}
        </label>
        <select
          id={`archive-filter-trad${idSuffix}`}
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
    </>
  );

  return (
    <>
      <div className="sticky top-[calc(53px+env(safe-area-inset-top,0px))] z-20 flex flex-col gap-3 rounded border border-line bg-surface/95 p-4 backdrop-blur-md md:static md:bg-surface md:backdrop-blur-none">
        <div className="grid gap-3 md:grid-cols-12">
          <div className="flex flex-col gap-1 md:col-span-6">
            <label htmlFor="archive-filter-q" className="mono-label text-xs text-accent-secondary" lang={locale}>
              {strings.archiveFilterLabel}
            </label>
            <div className="flex items-center gap-2">
              <input
                id="archive-filter-q"
                type="search"
                value={query}
                onChange={(ev) => update(ev.target.value, tier, tradition)}
                placeholder={strings.archiveFilterPlaceholder}
                className="paper-field flex-1 text-sm"
                lang={locale}
              />
              {hydrated ? (
                <button
                  ref={filterBtnRef}
                  type="button"
                  data-filter-sheet-trigger=""
                  aria-expanded={sheetOpen}
                  aria-controls="archive-filter-sheet"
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

          <div className={hydrated ? "hidden gap-3 md:contents" : "contents"}>{renderSelects("")}</div>
        </div>

        {hydrated && activeFacetCount > 0 ? (
          <div className="flex flex-wrap gap-2 md:hidden" data-active-filter-chips="">
            {tier !== "all" ? (
              <button
                type="button"
                onClick={() => update(query, "all", tradition)}
                className="native-press inline-flex min-h-[44px] items-center gap-1.5 rounded-full border border-accent bg-accent-soft px-3 text-xs text-accent-strong"
              >
                <span>{tier}</span>
                <X className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            ) : null}
            {tradition !== "all" ? (
              <button
                type="button"
                onClick={() => update(query, tier, "all")}
                lang={locale}
                className="native-press inline-flex min-h-[44px] items-center gap-1.5 rounded-full border border-accent bg-accent-soft px-3 text-xs text-accent-strong"
              >
                <span>{activeTraditionLabel}</span>
                <X className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            ) : null}
          </div>
        ) : null}

        <div className="flex flex-wrap items-center justify-between gap-2">
          <p role="status" aria-live="polite" className="mono-label text-xs text-accent-secondary" lang={locale}>
            {visibleCount === 0
              ? strings.searchNoResults
              : `${visibleCount} / ${totalCount} ${strings.searchResultsLabel}`}
          </p>
          {hasFilter ? (
            <button
              type="button"
              onClick={() => update("", "all", "all")}
              className="hairline-btn text-xs"
              lang={locale}
            >
              {strings.searchClear}
            </button>
          ) : null}
        </div>
      </div>

      <BottomSheet
        open={sheetOpen}
        onClose={() => setSheetOpen(false)}
        id="archive-filter-sheet"
        title={strings.filtersLabel}
        closeLabel={strings.closeLabel}
        locale={locale}
        returnFocusRef={filterBtnRef}
      >
        <div className="flex flex-col gap-4">
          {renderSelects("-sheet")}
          <div className="flex items-center justify-between gap-3 border-t border-line pt-4">
            {hasFilter ? (
              <button
                type="button"
                onClick={() => update("", "all", "all")}
                className="hairline-btn text-xs"
                lang={locale}
              >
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
    </>
  );
}
