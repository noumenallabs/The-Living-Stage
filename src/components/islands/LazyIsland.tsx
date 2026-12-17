"use client";

// Spec v11 10.3-10.4: an island's code loads only when its place on the page comes near the screen. The server renders
// the island's static resting state (children), so the page has its shape before any island code arrives. Once the
// placeholder is within 400 px of the viewport, the real island is imported and replaces the resting state.
import { useEffect, useRef, useState, type ComponentType, type ReactNode } from "react";
import type { Locale } from "@/lib/i18n/strings";
import type { TalaMandalaStrings } from "@/components/islands/TalaMandala";
import type { NavarasaStrings } from "@/components/islands/NavarasaChamber";
import { hasDeepLinkForIsland } from "@/lib/url/studyState";

export type IslandKind = "tala" | "navarasa" | "atmosphere";

export type LazyIslandProps =
  | { island: "atmosphere"; children?: ReactNode }
  | { island: "tala"; locale: Locale; strings: TalaMandalaStrings; children?: ReactNode }
  | { island: "navarasa"; locale: Locale; strings: NavarasaStrings; children?: ReactNode };

type LoadedComponent =
  | ComponentType<Record<string, never>>
  | ComponentType<{ locale: Locale; strings: TalaMandalaStrings }>
  | ComponentType<{ locale: Locale; strings: NavarasaStrings }>;

// Each island is a separate import, so each one becomes its own chunk. Add a kind here, not in the page.
const loaders: Record<IslandKind, () => Promise<LoadedComponent>> = {
  tala: () => import("@/components/islands/TalaMandala").then((m) => m.TalaMandala),
  navarasa: () => import("@/components/islands/NavarasaChamber").then((m) => m.NavarasaChamber),
  atmosphere: () => import("@/components/islands/AtmosphericShader").then((m) => m.AtmosphericShader),
};

export function LazyIsland(props: LazyIslandProps) {
  const { island, children } = props;
  const hostRef = useRef<HTMLDivElement | null>(null);
  const [Loaded, setLoaded] = useState<LoadedComponent | null>(null);
  const [loadError, setLoadError] = useState(false);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const host = hostRef.current;
    if (!host || Loaded) return undefined;
    let cancelled = false;
    let observer: IntersectionObserver | null = null;

    const load = () => {
      loaders[island]()
        .then((component) => {
          if (!cancelled) {
            setLoadError(false);
            setLoaded(() => component);
          }
        })
        .catch(() => {
          if (!cancelled && island !== "atmosphere") {
            setLoadError(true);
          }
        });
    };

    if (
      attempt > 0 ||
      typeof IntersectionObserver === "undefined" ||
      hasDeepLinkForIsland(island, window.location.search)
    ) {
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
  }, [island, Loaded, attempt]);

  if (Loaded) {
    if (props.island === "atmosphere") {
      const Comp = Loaded as ComponentType<Record<string, never>>;
      return <Comp />;
    }
    if (props.island === "tala") {
      const Comp = Loaded as ComponentType<{ locale: Locale; strings: TalaMandalaStrings }>;
      return <Comp locale={props.locale} strings={props.strings} />;
    }
    const Comp = Loaded as ComponentType<{ locale: Locale; strings: NavarasaStrings }>;
    return <Comp locale={props.locale} strings={props.strings} />;
  }
  return (
    <div ref={hostRef}>
      {children}
      {loadError && props.island !== "atmosphere" ? (
        <div
          role="status"
          aria-live="polite"
          data-island-error={props.island}
          className="mt-4 flex flex-wrap items-center justify-between gap-3 border border-line-stage-strong bg-stage-elevated px-4 py-3 text-sm text-paper"
        >
          <span lang={props.locale}>{props.strings.islandLoadError}</span>
          <button
            type="button"
            onClick={() => {
              setLoadError(false);
              setAttempt((n) => n + 1);
            }}
            className="hairline-btn text-sm"
            lang={props.locale}
          >
            {props.strings.retryLabel}
          </button>
        </div>
      ) : null}
    </div>
  );
}
