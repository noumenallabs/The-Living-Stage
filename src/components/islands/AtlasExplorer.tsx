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
      el.setAttribute("class", isActive ? "pin-paper-active" : "pin-paper-idle");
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
      className="grid gap-10 lg:grid-cols-12 lg:items-start"
      onMouseOver={(ev) => handleActivate(ev.target)}
      onMouseLeave={handleLeave}
      onFocus={(ev) => handleActivate(ev.target)}
      onBlur={(ev) => {
        if (!ev.currentTarget.contains(ev.relatedTarget as Node | null)) {
          handleLeave();
        }
      }}
    >
      <div className="flex min-w-0 flex-col items-center gap-4 rounded border border-line-paper bg-paper-soft p-6 lg:sticky lg:top-28 lg:col-span-5">
        <div className="max-h-[520px] w-full max-w-[360px] text-indigo">{mapSlot}</div>
        <p
          aria-live="polite"
          lang={locale}
          className="min-h-[1.5rem] border-t border-line-paper pt-3 text-center text-xs text-body"
        >
          {active ? (
            <>
              <span className="font-medium text-ink">{active.name}</span>
              {" · "}
              <span className="text-vermilion">{active.region}</span>
            </>
          ) : (
            idleHint
          )}
        </p>
      </div>

      <div className="min-w-0 lg:col-span-7">{children}</div>
    </div>
  );
}
