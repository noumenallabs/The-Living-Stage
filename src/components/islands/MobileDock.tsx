"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Compass,
  Hand,
  Theater,
  Sparkles,
  Flame,
  Archive,
  Metronome,
  LayoutGrid,
  Search,
  X,
} from "@/components/ui/icons";
import type { Locale, UiStrings } from "@/lib/i18n/strings";

export const MOBILE_DOCK_KEYS = [
  "siteTitle",
  "siteTagline",
  "navHome",
  "navForms",
  "navStudy",
  "navTala",
  "navMore",
  "navKuchipudi",
  "navMudras",
  "navNavarasa",
  "navAtlas",
  "navArchive",
  "navSearch",
  "footerMakingOf",
  "closeLabel",
] as const;

export type MobileDockStrings = Pick<UiStrings, (typeof MOBILE_DOCK_KEYS)[number]>;

interface MobileDockProps {
  locale: Locale;
  strings: MobileDockStrings;
}

export function MobileDock({ locale, strings }: MobileDockProps) {
  const pathname = usePathname() || `/${locale}/`;
  // Store the pathname where the sheet was opened so navigation closes it automatically without an effect setState.
  const [openPath, setOpenPath] = useState<string | null>(null);
  const moreOpen = openPath === pathname;
  const moreBtnRef = useRef<HTMLButtonElement | null>(null);
  const closeBtnRef = useRef<HTMLButtonElement | null>(null);
  const sheetRef = useRef<HTMLDivElement | null>(null);

  // Amendment 0004: the dock is on every page, so its first effect marks when the framework finished hydrating.
  // G11 counts a load or navigation moment's frames and long tasks from this point on.
  useEffect(() => {
    document.documentElement.dataset.hydrated = String(Math.round(performance.now()));
  }, []);

  useEffect(() => {
    if (!moreOpen) return undefined;
    closeBtnRef.current?.focus();
    const onKeyDown = (ev: KeyboardEvent) => {
      if (ev.key === "Escape") {
        setOpenPath(null);
        moreBtnRef.current?.focus();
        return;
      }
      if (ev.key !== "Tab") return;
      const sheet = sheetRef.current;
      if (!sheet) return;
      const focusables = sheet.querySelectorAll<HTMLElement>(
        'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])'
      );
      if (focusables.length === 0) return;
      const first = focusables[0]!;
      const last = focusables[focusables.length - 1]!;
      const active = document.activeElement;
      if (ev.shiftKey) {
        if (active === first || !sheet.contains(active)) {
          ev.preventDefault();
          last.focus();
        }
      } else if (active === last || !sheet.contains(active)) {
        ev.preventDefault();
        first.focus();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [moreOpen]);

  const closeSheet = () => {
    setOpenPath(null);
    moreBtnRef.current?.focus();
  };

  const normalizedPath = pathname.endsWith("/") ? pathname : `${pathname}/`;

  const isHome = pathname === `/${locale}` || pathname === `/${locale}/`;
  const isForms =
    pathname.startsWith(`/${locale}/atlas`) ||
    pathname.startsWith(`/${locale}/traditions/`) ||
    pathname.startsWith(`/${locale}/kuchipudi`);
  const isTheatre = pathname.startsWith(`/${locale}/theatre`);
  const isTala = pathname.startsWith(`/${locale}/tala`);
  const isMoreRoute =
    pathname.startsWith(`/${locale}/mudras`) ||
    pathname.startsWith(`/${locale}/navarasa`) ||
    pathname.startsWith(`/${locale}/archive`) ||
    pathname.startsWith(`/${locale}/search`) ||
    pathname.startsWith(`/${locale}/making-of`);

  const primaryTabs = [
    { href: `/${locale}/`, label: strings.navHome, Icon: Compass, active: isHome },
    { href: `/${locale}/atlas/`, label: strings.navForms, Icon: Sparkles, active: isForms },
    { href: `/${locale}/theatre/`, label: strings.navStudy, Icon: Theater, active: isTheatre },
    { href: `/${locale}/tala/`, label: strings.navTala, Icon: Metronome, active: isTala },
  ];

  const sheetItems = [
    { href: `/${locale}/search/`, label: strings.navSearch, Icon: Search },
    { href: `/${locale}/kuchipudi/`, label: strings.navKuchipudi, Icon: Sparkles },
    { href: `/${locale}/mudras/`, label: strings.navMudras, Icon: Hand },
    { href: `/${locale}/navarasa/`, label: strings.navNavarasa, Icon: Flame },
    { href: `/${locale}/atlas/`, label: strings.navAtlas, Icon: Compass },
    { href: `/${locale}/archive/`, label: strings.navArchive, Icon: Archive },
    { href: `/${locale}/making-of/`, label: strings.footerMakingOf, Icon: Theater },
  ];

  return (
    <>
      {moreOpen ? (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div
            aria-hidden="true"
            onClick={closeSheet}
            className="mobile-sheet-backdrop fixed inset-0 bg-[var(--color-stage-deep)]/75 backdrop-blur-xs"
          />
          <div
            ref={sheetRef}
            id="mobile-more-sheet"
            role="dialog"
            aria-modal="true"
            aria-label={strings.navMore}
            className="mobile-sheet site-dock fixed inset-x-0 bottom-0 z-50 mx-auto max-w-lg rounded-t-2xl border-t border-[var(--color-line-stage-strong)] bg-[var(--color-stage-elevated)] px-5 pt-3 pb-[calc(1.5rem+env(safe-area-inset-bottom,0px))] shadow-2xl md:bottom-4 md:rounded-2xl md:border md:pb-6"
          >
            <div className="mx-auto mb-3 h-1 w-10 rounded-full bg-[var(--color-paper)]/25" aria-hidden="true" />
            <div className="mb-4 flex items-center justify-between border-b border-[var(--color-line-stage)] pb-3">
              <span className="display-serif text-xl text-[var(--color-paper)]" lang={locale}>
                {strings.siteTitle}
              </span>
              <button
                ref={closeBtnRef}
                type="button"
                onClick={closeSheet}
                aria-label={strings.closeLabel}
                className="native-press touch-target inline-flex items-center justify-center rounded-full border border-[var(--color-line-stage)] text-[var(--color-paper)] hover:text-[var(--color-gold-bright)]"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>
            <ul className="grid grid-cols-2 gap-2.5">
              {sheetItems.map(({ href, label, Icon }) => {
                const active = normalizedPath === href || normalizedPath.startsWith(href);
                return (
                  <li key={href}>
                    <Link
                      href={href}
                      onClick={() => setOpenPath(null)}
                      aria-current={active ? "page" : undefined}
                      lang={locale}
                      className={`native-press flex min-h-[52px] items-center gap-3 rounded-xl border px-3.5 py-2.5 text-sm ${
                        active
                          ? "border-[var(--color-gold)] bg-[var(--color-gold)]/15 text-[var(--color-gold-bright)]"
                          : "border-[var(--color-line-stage)] bg-[var(--color-stage-deep)]/65 text-[var(--color-paper)]/90"
                      }`}
                    >
                      <Icon className="h-4 w-4 shrink-0 text-[var(--color-gold-bright)]" aria-hidden="true" />
                      <span className="leading-snug">{label}</span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        </div>
      ) : null}

      <nav
        aria-label={strings.siteTagline}
        className="site-dock fixed inset-x-0 bottom-0 z-40 border-t border-[var(--color-line-stage)] bg-[var(--color-stage-deep)]/92 backdrop-blur-xl md:inset-x-auto md:bottom-4 md:left-1/2 md:w-[min(92vw,34rem)] md:-translate-x-1/2 md:rounded-full md:border md:border-[var(--color-line-stage-strong)] md:bg-[var(--color-stage-deep)]/88 md:px-2 md:py-1 md:shadow-2xl lg:hidden"
      >
        <ul className="mx-auto grid max-w-lg grid-cols-5 px-1.5 py-1 md:max-w-none md:px-0 md:py-0">
          {primaryTabs.map(({ href, label, Icon, active }) => (
            <li key={href}>
              <Link
                href={href}
                aria-current={active ? "page" : undefined}
                lang={locale}
                className={`native-press flex min-h-[48px] flex-col items-center justify-center gap-0.5 rounded-full px-1 py-1.5 text-[11px] font-medium ${
                  active
                    ? "bg-[var(--color-gold)]/15 text-[var(--color-gold-bright)]"
                    : "text-[var(--color-paper)]/82"
                }`}
              >
                <Icon className="h-[18px] w-[18px] shrink-0" aria-hidden="true" />
                <span className="max-w-full leading-tight">{label}</span>
              </Link>
            </li>
          ))}
          <li>
            <button
              ref={moreBtnRef}
              type="button"
              aria-expanded={moreOpen}
              aria-controls="mobile-more-sheet"
              onClick={() => setOpenPath(moreOpen ? null : pathname)}
              lang={locale}
              className={`native-press flex min-h-[48px] w-full flex-col items-center justify-center gap-0.5 rounded-full px-1 py-1.5 text-[11px] font-medium ${
                moreOpen || isMoreRoute
                  ? "bg-[var(--color-gold)]/15 text-[var(--color-gold-bright)]"
                  : "text-[var(--color-paper)]/82"
              }`}
            >
              <LayoutGrid className="h-[18px] w-[18px] shrink-0" aria-hidden="true" />
              <span className="max-w-full leading-tight">{strings.navMore}</span>
            </button>
          </li>
        </ul>
      </nav>
    </>
  );
}
