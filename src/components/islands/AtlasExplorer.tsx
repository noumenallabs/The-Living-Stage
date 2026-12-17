"use client";

import { useRef, useState, type ReactNode } from "react";
import type { Locale } from "@/lib/i18n/strings";

export interface AtlasTraditionMeta {
  id: string;
  name: string;
  region: string;
}

interface AtlasExplorerProps {
  locale: Locale;
  idleHint: string;
  traditions: readonly AtlasTraditionMeta[];
  mapSlot: ReactNode;
  children: ReactNode;
}

export function AtlasExplorer({ locale, idleHint, traditions, mapSlot, children }: AtlasExplorerProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [activeId, setActiveId] = useState<string | null>(null);

  const syncPins = (nextId: string | null) => {
    setActiveId(nextId);
    const root = containerRef.current;
    if (!root) return;
    root.querySelectorAll<SVGElement>("[data-map-pin]").forEach((el) => {
      const isActive = nextId !== null && el.dataset.mapPin === nextId;
      el.setAttribute("class", isActive ? "pin-active" : "pin-idle");
      el.setAttribute("r", isActive ? "7" : "4.5");
      const halo = el.nextElementSibling;
      if (halo) {
        halo.setAttribute("r", isActive ? "13" : "8");
        halo.setAttribute("stroke-opacity", isActive ? "0.7" : "0.24");
      }
    });
  };

  const handleActivate = (target: EventTarget | null) => {
    const card = (target as HTMLElement | null)?.closest<HTMLElement>("[data-atlas-tradition]");
    const id = card?.dataset.atlasTradition ?? null;
    if (id && id !== activeId) {
      syncPins(id);
    }
  };

  const handleLeave = () => {
    if (activeId !== null) syncPins(null);
  };

  const active = activeId ? (traditions.find((t) => t.id === activeId) ?? null) : null;

  return (
    <div
      ref={containerRef}
      data-tablet-split="atlas"
      className="grid gap-8 md:grid-cols-12 md:items-start lg:gap-10"
      onMouseOver={(ev) => handleActivate(ev.target)}
      onMouseLeave={handleLeave}
      onFocus={(ev) => handleActivate(ev.target)}
      onBlur={(ev) => {
        if (!ev.currentTarget.contains(ev.relatedTarget as Node | null)) {
          handleLeave();
        }
      }}
    >
      <div className="flex min-w-0 flex-col items-center gap-4 rounded border border-line bg-surface p-5 md:sticky md:top-24 md:col-span-5 lg:top-28 lg:p-6">
        <div className="max-h-[520px] w-full max-w-[360px] text-accent-secondary">{mapSlot}</div>
        <p
          aria-live="polite"
          lang={locale}
          className="min-h-[1.5rem] border-t border-line pt-3 text-center text-xs text-fg-muted"
        >
          {active ? (
            <>
              <span className="font-medium text-fg">{active.name}</span>
              {" · "}
              <span className="text-accent">{active.region}</span>
            </>
          ) : (
            idleHint
          )}
        </p>
      </div>

      <div className="min-w-0 md:col-span-7">{children}</div>
    </div>
  );
}
