"use client";

// Spec v11 10.3-10.4: an island's code loads only when its place on the page comes near the screen. The server renders
// the island's static resting state (children), so the page has its shape before any island code arrives. Once the
// placeholder is within 400 px of the viewport, the real island is imported and replaces the resting state.
import { useEffect, useRef, useState, type ComponentType, type ReactNode } from "react";
import type { Locale, UiStrings } from "@/lib/i18n/strings";
import { hasDeepLinkForIsland } from "@/lib/url/studyState";

export type IslandKind = "tala" | "navarasa" | "atmosphere";

interface IslandProps {
  locale: Locale;
  strings: UiStrings;
}

// Each island is a separate import, so each one becomes its own chunk. Add a kind here, not in the page.
const loaders: Record<IslandKind, () => Promise<ComponentType<IslandProps>>> = {
  tala: () => import("@/components/islands/TalaMandala").then((m) => m.TalaMandala),
  navarasa: () => import("@/components/islands/NavarasaChamber").then((m) => m.NavarasaChamber),
  atmosphere: () => import("@/components/islands/AtmosphericShader").then((m) => m.AtmosphericShader),
};

export interface LazyIslandProps {
  island: IslandKind;
  locale: Locale;
  strings: UiStrings;
  /** The static resting state, rendered by the server. It must take the same space as the island. */
  children?: ReactNode;
}

export function LazyIsland({ island, locale, strings, children }: LazyIslandProps) {
  const hostRef = useRef<HTMLDivElement | null>(null);
  const [Loaded, setLoaded] = useState<ComponentType<IslandProps> | null>(null);

  useEffect(() => {
    const host = hostRef.current;
    if (!host || Loaded) return undefined;
    let cancelled = false;
    let observer: IntersectionObserver | null = null;

    const load = () => {
      loaders[island]().then((component) => {
        if (!cancelled) setLoaded(() => component);
      });
    };

    if (typeof IntersectionObserver === "undefined" || hasDeepLinkForIsland(island, window.location.search)) {
      load();
    } else {
      observer = new IntersectionObserver(
        (entries) => {
          if (entries.some((entry) => entry.isIntersecting)) {
            observer?.disconnect();
            load();
          }
        },
        { rootMargin: "400px" },
      );
      observer.observe(host);
    }

    return () => {
      cancelled = true;
      observer?.disconnect();
    };
  }, [island, Loaded]);

  if (Loaded) return <Loaded locale={locale} strings={strings} />;
  return <div ref={hostRef}>{children}</div>;
}
