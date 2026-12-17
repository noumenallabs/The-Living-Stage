"use client";

// Spec v11 10.3-10.4: an island's code loads only when its place on the page comes near the screen. The server renders
// the island's static resting state (children), so the page has its shape before any island code arrives. Once the
// placeholder is within 400 px of the viewport, the real island is imported and replaces the resting state.
import { useEffect, useRef, useState, type ComponentType, type ReactNode } from "react";
import type { Locale, NavarasaChamberStrings, TalaMandalaStrings } from "@/lib/i18n/strings";

export type LazyIslandProps =
  | {
      island: "atmosphere";
      /** The static resting state, rendered by the server. It must take the same space as the island. */
      children?: ReactNode;
    }
  | {
      island: "tala";
      locale: Locale;
      strings: TalaMandalaStrings;
      /** The static resting state, rendered by the server. It must take the same space as the island. */
      children?: ReactNode;
    }
  | {
      island: "navarasa";
      locale: Locale;
      strings: NavarasaChamberStrings;
      /** The static resting state, rendered by the server. It must take the same space as the island. */
      children?: ReactNode;
    };

export type IslandKind = LazyIslandProps["island"];

type LoadedIsland =
  | { kind: "atmosphere"; Component: ComponentType }
  | { kind: "tala"; Component: ComponentType<{ locale: Locale; strings: TalaMandalaStrings }> }
  | { kind: "navarasa"; Component: ComponentType<{ locale: Locale; strings: NavarasaChamberStrings }> };

export function LazyIsland(props: LazyIslandProps) {
  const { island } = props;
  const hostRef = useRef<HTMLDivElement | null>(null);
  const [loaded, setLoaded] = useState<LoadedIsland | null>(null);

  useEffect(() => {
    const host = hostRef.current;
    if (!host || loaded) return undefined;
    let cancelled = false;
    let observer: IntersectionObserver | null = null;

    // Each island is a separate import, so each one becomes its own chunk. Add a kind here, not in the page.
    const load = () => {
      if (island === "tala") {
        import("@/components/islands/TalaMandala").then((m) => {
          if (!cancelled) setLoaded({ kind: "tala", Component: m.TalaMandala });
        });
      } else if (island === "navarasa") {
        import("@/components/islands/NavarasaChamber").then((m) => {
          if (!cancelled) setLoaded({ kind: "navarasa", Component: m.NavarasaChamber });
        });
      } else {
        import("@/components/islands/AtmosphericShader").then((m) => {
          if (!cancelled) setLoaded({ kind: "atmosphere", Component: m.AtmosphericShader });
        });
      }
    };

    if (typeof IntersectionObserver === "undefined") {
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
  }, [island, loaded]);

  if (loaded) {
    if (props.island === "tala" && loaded.kind === "tala") {
      const Component = loaded.Component;
      return <Component locale={props.locale} strings={props.strings} />;
    }
    if (props.island === "navarasa" && loaded.kind === "navarasa") {
      const Component = loaded.Component;
      return <Component locale={props.locale} strings={props.strings} />;
    }
    if (props.island === "atmosphere" && loaded.kind === "atmosphere") {
      const Component = loaded.Component;
      return <Component />;
    }
  }
  return <div ref={hostRef}>{props.children}</div>;
}
