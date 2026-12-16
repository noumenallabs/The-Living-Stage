"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Search } from "@/components/ui/icons";
import type { Locale, UiStrings } from "@/lib/i18n/strings";

export const SEARCH_EXPLORER_KEYS = [
  "searchTitle",
  "searchPlaceholder",
  "searchAllTypes",
  "searchTypeTradition",
  "searchTypeMudra",
  "searchTypeTala",
  "searchTypeRasa",
  "searchTypePerformance",
  "searchTypeSource",
  "searchAllTiers",
  "searchAllTraditions",
  "searchResultsLabel",
  "searchNoResults",
  "searchClear",
] as const;

export type SearchExplorerStrings = Pick<UiStrings, (typeof SEARCH_EXPLORER_KEYS)[number]>;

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

export function SearchExplorer({ locale, strings, traditions }: SearchExplorerProps) {
  const [entries, setEntries] = useState<SearchEntry[] | null>(null);
  const [query, setQuery] = useState("");
  const [typeFilter, setTypeFilter] = useState<string>("all");
  const [tierFilter, setTierFilter] = useState<string>("all");
  const [traditionFilter, setTraditionFilter] = useState<string>("all");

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

  const hasFilter =
    query.trim().length > 0 ||
    typeFilter !== "all" ||
    tierFilter !== "all" ||
    traditionFilter !== "all";

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-4 rounded border border-[var(--color-line-paper)] bg-[var(--color-paper-soft)] p-4 sm:p-6">
        <div className="flex flex-col gap-1.5">
          <label htmlFor="museum-search-input" className="mono-label text-xs text-[var(--color-indigo)]" lang={locale}>
            {strings.searchTitle}
          </label>
          <div className="relative flex items-center">
            <Search
              className="pointer-events-none absolute left-3 h-4 w-4 text-[var(--color-indigo)]"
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
        </div>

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
                className={`native-press hairline-btn-paper rounded-full border px-3.5 text-xs ${
                  active
                    ? "border-[var(--color-ink)] bg-[var(--color-ink)] text-[var(--color-paper)]"
                    : "border-[var(--color-control-border-paper)]"
                }`}
              >
                {opt.label}
              </button>
            );
          })}
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          <div className="flex flex-col gap-1">
            <label htmlFor="search-tier-select" className="mono-label text-xs text-[var(--color-indigo)]" lang={locale}>
              {strings.searchAllTiers}
            </label>
            <select
              id="search-tier-select"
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
            <label htmlFor="search-tradition-select" className="mono-label text-xs text-[var(--color-indigo)]" lang={locale}>
              {strings.searchAllTraditions}
            </label>
            <select
              id="search-tradition-select"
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

        <div className="flex flex-wrap items-center justify-between gap-2">
          <p role="status" aria-live="polite" className="mono-label text-xs text-[var(--color-indigo)]" lang={locale}>
            {entries === null
              ? ""
              : filtered.length === 0
                ? strings.searchNoResults
                : `${filtered.length} ${strings.searchResultsLabel}`}
          </p>
          {hasFilter ? (
            <button
              type="button"
              onClick={() => {
                setQuery("");
                setTypeFilter("all");
                setTierFilter("all");
                setTraditionFilter("all");
              }}
              className="hairline-btn-paper text-xs"
              lang={locale}
            >
              {strings.searchClear}
            </button>
          ) : null}
        </div>
      </div>

      {entries !== null && filtered.length > 0 ? (
        <ul className="grid gap-3 sm:grid-cols-2">
          {filtered.map((item) => (
            <li
              key={item.id}
              className="flex flex-col justify-between gap-2 rounded border border-[var(--color-line-paper)] bg-[var(--color-paper-soft)] p-4"
            >
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="mono-label text-[11px] text-[var(--color-vermilion)]" lang={locale}>
                    {typeLabels[item.type]}
                  </span>
                  {item.tier ? (
                    <span className="mono-label text-[11px] text-[var(--color-indigo)]">
                      · {item.tier}
                    </span>
                  ) : null}
                </div>
                <Link
                  href={`/${locale}${item.href}`}
                  className="display-serif mt-1 inline-flex min-h-[44px] min-w-[44px] items-center text-2xl text-[var(--color-ink)] hover:text-[var(--color-vermilion)]"
                  lang={item.type === "source" ? "en" : locale}
                >
                  {item.title[locale]}
                </Link>
                <p
                  className="text-xs text-[var(--color-body)]"
                  lang={item.type === "source" ? "en" : locale}
                >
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
