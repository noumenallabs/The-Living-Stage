"use client";

import { useState, type FocusEvent } from "react";
import Link from "next/link";
import type { Locale } from "@/lib/i18n/strings";
import { IndiaOriginMap } from "./IndiaOriginMap";

export interface AtlasTraditionItem {
  id: string;
  name: string;
  region: string;
  city: string;
  state: string;
  overview: { text: string; lang: string } | null;
}

interface AtlasExplorerProps {
  locale: Locale;
  items: readonly AtlasTraditionItem[];
  labels: {
    openTradition: string;
    navStudy: string;
    mapPrompt: string;
    mapLabel: string;
  };
}

export function AtlasExplorer({ locale, items, labels }: AtlasExplorerProps) {
  const [hoveredId, setHoveredId] = useState<string | undefined>(undefined);
  const [focusedId, setFocusedId] = useState<string | undefined>(undefined);

  const activeId = hoveredId ?? focusedId;
  const activeItem = activeId ? items.find((item) => item.id === activeId) : undefined;

  const handleCardBlur = (id: string) => (event: FocusEvent<HTMLLIElement>) => {
    if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
      setFocusedId((current) => (current === id ? undefined : current));
    }
  };

  return (
    <div className="grid gap-10 lg:grid-cols-12 lg:items-start">
      <aside
        data-atlas-map-panel
        className="rounded border border-[var(--color-line-paper)] bg-[var(--color-paper-soft)] p-6 lg:sticky lg:top-28 lg:col-span-5"
      >
        <div className="flex justify-center">
          <div className="max-h-[520px] w-full max-w-[360px]">
            <IndiaOriginMap
              locale={locale}
              activeTraditionId={activeId}
              tone="paper"
              mapLabel={labels.mapLabel}
            />
          </div>
        </div>
        <div className="mt-4 border-t border-[var(--color-line-paper)] pt-3.5">
          <p
            data-atlas-caption
            aria-live="polite"
            className="text-xs text-[var(--color-body)]"
            lang={locale}
          >
            {activeItem
              ? `${activeItem.name} · ${activeItem.city}, ${activeItem.state}`
              : labels.mapPrompt}
          </p>
        </div>
      </aside>

      <ul className="grid gap-4 sm:grid-cols-2 lg:col-span-7">
        {items.map((item) => {
          const isActive = item.id === activeId;
          return (
            <li
              key={item.id}
              data-atlas-card={item.id}
              data-active={isActive ? "true" : "false"}
              onMouseEnter={() => setHoveredId(item.id)}
              onMouseLeave={() => setHoveredId((current) => (current === item.id ? undefined : current))}
              onFocus={() => setFocusedId(item.id)}
              onBlur={handleCardBlur(item.id)}
              className={`atlas-card flex flex-col justify-between gap-3 rounded border bg-[var(--color-paper-soft)] p-5 ${
                isActive ? "border-[var(--color-vermilion)]" : "border-[var(--color-line-paper)]"
              }`}
            >
              <div>
                <p className="mono-label text-xs text-[var(--color-vermilion)]" lang={locale}>
                  {item.region}
                </p>
                <h2 className="display-serif mt-1 text-2xl text-[var(--color-ink)]" lang={locale}>
                  {item.name}
                </h2>
                {item.overview ? (
                  <p className="mt-2 text-sm text-[var(--color-body)]" lang={item.overview.lang}>
                    {item.overview.text}
                  </p>
                ) : null}
              </div>
              <div className="flex flex-wrap gap-2 border-t border-[var(--color-line-paper)] pt-3">
                <Link
                  href={`/${locale}/traditions/${item.id}/`}
                  className="hairline-btn-paper text-xs"
                  lang={locale}
                >
                  {labels.openTradition}
                </Link>
                <Link
                  href={`/${locale}/theatre/#perf-${item.id}`}
                  className="hairline-btn-paper text-xs text-[var(--color-vermilion)]"
                  lang={locale}
                >
                  {labels.navStudy}
                </Link>
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
