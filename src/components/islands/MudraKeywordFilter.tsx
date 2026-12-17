"use client";

import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { SlidersHorizontal, X } from "@/components/ui/icons";
import { BottomSheet } from "@/components/ui/BottomSheet";
import type { Locale } from "@/lib/i18n/strings";
import type { MudraFilterStrings } from "@/lib/i18n/islandKeys";

export { MUDRA_FILTER_KEYS, type MudraFilterStrings } from "@/lib/i18n/islandKeys";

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

const emptySubscribe = () => () => {};
const getClientHydrated = () => true;
const getServerHydrated = () => false;

export function MudraKeywordFilter({ locale, strings, totalCount }: MudraKeywordFilterProps) {
  "use no memo";
  const [query, setQuery] = useState("");
  const [selectedClass, setSelectedClass] = useState("all");
  const queryRef = useRef("");
  const classRef = useRef("all");
  const [visibleCount, setVisibleCount] = useState(totalCount);
  const hydrated = useSyncExternalStore(emptySubscribe, getClientHydrated, getServerHydrated);
  const [sheetOpen, setSheetOpen] = useState(false);
  const filterBtnRef = useRef<HTMLButtonElement | null>(null);

  const handleQueryChange = useCallback((next: string) => {
    queryRef.current = next;
    setQuery(next);
    setVisibleCount(applyMudraFilter(next, classRef.current));
  }, []);

  const selectClass = useCallback((nextClass: string) => {
    classRef.current = nextClass;
    setSelectedClass(nextClass);
    const radio = document.querySelector<HTMLInputElement>(`input[name="mudra-filter"][value="${nextClass}"]`);
    if (radio && !radio.checked) {
      radio.checked = true;
      radio.dispatchEvent(new Event("change", { bubbles: true }));
    }
    setVisibleCount(applyMudraFilter(queryRef.current, nextClass));
  }, []);

  useEffect(() => {
    const studio = document.querySelector<HTMLElement>(".mudra-studio");
    studio?.setAttribute("data-mudra-sheet-ready", "true");
    const onRadioChange = (ev: Event) => {
      const target = ev.target;
      if (target instanceof HTMLInputElement && target.name === "mudra-filter") {
        classRef.current = target.value;
        setSelectedClass(target.value);
        setVisibleCount(applyMudraFilter(queryRef.current, target.value));
      }
    };
    document.addEventListener("change", onRadioChange);
    return () => {
      studio?.removeAttribute("data-mudra-sheet-ready");
      document.removeEventListener("change", onRadioChange);
    };
  }, []);

  const classOptions = [
    { value: "all", label: strings.mudraAll },
    { value: "asamyuta", label: strings.mudraAsamyuta },
    { value: "samyuta", label: strings.mudraSamyuta },
  ];
  const activeFacetCount = selectedClass !== "all" ? 1 : 0;
  const activeClassLabel = classOptions.find((o) => o.value === selectedClass)?.label ?? selectedClass;

  return (
    <>
      <div className="sticky top-[calc(53px+env(safe-area-inset-top,0px))] z-20 mb-8 flex flex-col gap-3 rounded border border-line bg-surface/95 p-3 backdrop-blur-md md:static md:flex-row md:items-end md:justify-between md:border-0 md:bg-transparent md:p-0 md:backdrop-blur-none">
        <div className="flex flex-1 flex-col gap-1.5 md:max-w-md">
          <label htmlFor="mudra-keyword-input" className="mono-label text-xs text-accent-secondary" lang={locale}>
            {strings.mudraFilterPlaceholder}
          </label>
          <div className="flex items-center gap-2">
            <input
              id="mudra-keyword-input"
              type="search"
              value={query}
              onChange={(ev) => handleQueryChange(ev.target.value)}
              placeholder={strings.mudraFilterPlaceholder}
              className="paper-field flex-1 text-sm"
              lang={locale}
            />
            {hydrated ? (
              <button
                ref={filterBtnRef}
                type="button"
                data-filter-sheet-trigger=""
                aria-expanded={sheetOpen}
                aria-controls="mudra-filter-sheet"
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
            {query ? (
              <button
                type="button"
                onClick={() => handleQueryChange("")}
                className="hairline-btn shrink-0 text-xs"
                lang={locale}
              >
                {strings.searchClear}
              </button>
            ) : null}
          </div>
        </div>

        {hydrated && activeFacetCount > 0 ? (
          <div className="flex flex-wrap gap-2 md:hidden" data-active-filter-chips="">
            <button
              type="button"
              onClick={() => selectClass("all")}
              lang={locale}
              className="native-press inline-flex min-h-[44px] items-center gap-1.5 rounded-full border border-accent bg-accent-soft px-3 text-xs text-accent-strong"
            >
              <span>{activeClassLabel}</span>
              <X className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
        ) : null}

        <p role="status" aria-live="polite" className="mono-label text-xs text-accent-secondary" lang={locale}>
          {visibleCount === 0
            ? strings.searchNoResults
            : `${strings.mudraShowingCount}: ${visibleCount} / ${totalCount}`}
        </p>
      </div>

      <BottomSheet
        open={sheetOpen}
        onClose={() => setSheetOpen(false)}
        id="mudra-filter-sheet"
        title={strings.filtersLabel}
        closeLabel={strings.closeLabel}
        locale={locale}
        returnFocusRef={filterBtnRef}
      >
        <div className="flex flex-col gap-5">
          <div className="flex flex-wrap gap-2" role="group" aria-label={strings.filtersLabel}>
            {classOptions.map((opt) => {
              const active = selectedClass === opt.value;
              return (
                <button
                  key={opt.value}
                  type="button"
                  aria-pressed={active}
                  onClick={() => selectClass(opt.value)}
                  lang={locale}
                  className={`native-press hairline-btn rounded-full border px-4 text-xs ${
                    active ? "border-fg bg-fg text-canvas" : "border-control"
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>

          <div className="flex items-center justify-between gap-3 border-t border-line pt-4">
            {activeFacetCount > 0 || query ? (
              <button
                type="button"
                onClick={() => {
                  handleQueryChange("");
                  selectClass("all");
                }}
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
