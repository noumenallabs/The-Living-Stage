"use client";

import { useEffect, useRef, useState, useSyncExternalStore, type MouseEvent } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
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
  PauseCircle,
  Sun,
  Moon,
  Monitor,
} from "@/components/ui/icons";
import { BottomSheet } from "@/components/ui/BottomSheet";
import type { Locale } from "@/lib/i18n/strings";
import type { MobileDockStrings } from "@/lib/i18n/islandKeys";
import {
  getServerThemePreference,
  getThemePreference,
  setThemePreference,
  subscribeTheme,
  type ThemePreference,
} from "@/lib/theme/theme";
import {
  getServerReducedMotion,
  prefersReducedMotion,
  setReducedMotion,
  subscribeReducedMotion,
} from "@/styles/motion";

export { MOBILE_DOCK_KEYS, type MobileDockStrings } from "@/lib/i18n/islandKeys";

interface MobileDockProps {
  locale: Locale;
  strings: MobileDockStrings;
}

function isTextInputTarget(el: EventTarget | null): boolean {
  if (!(el instanceof HTMLElement)) return false;
  if (el.tagName === "TEXTAREA" || el.tagName === "SELECT") return true;
  if (el.tagName === "INPUT") {
    const t = (el as HTMLInputElement).type;
    return t !== "radio" && t !== "checkbox" && t !== "range" && t !== "button" && t !== "submit";
  }
  return el.isContentEditable;
}

export function MobileDock({ locale, strings }: MobileDockProps) {
  "use no memo";
  const pathname = usePathname() || `/${locale}/`;
  const router = useRouter();
  const [openPath, setOpenPath] = useState<string | null>(null);
  const [dockHidden, setDockHidden] = useState(false);
  const moreOpen = openPath === pathname;
  const moreBtnRef = useRef<HTMLButtonElement | null>(null);
  const themePref = useSyncExternalStore(subscribeTheme, getThemePreference, getServerThemePreference);
  const reduced = useSyncExternalStore(subscribeReducedMotion, prefersReducedMotion, getServerReducedMotion);

  // Amendment 0004: the dock is on every page, so its first effect marks when the framework finished hydrating.
  useEffect(() => {
    document.documentElement.dataset.hydrated = String(Math.round(performance.now()));
  }, []);

  // Keyboard-aware MobileDock: hide while typing in a form field or when the virtual keyboard shrinks visualViewport.
  useEffect(() => {
    const updateForFocus = () => {
      const vv = window.visualViewport;
      const kbOpen = vv ? vv.height < window.innerHeight * 0.78 : false;
      setDockHidden(isTextInputTarget(document.activeElement) || kbOpen);
    };
    const onFocusIn = (ev: FocusEvent) => {
      if (isTextInputTarget(ev.target)) setDockHidden(true);
    };
    const onFocusOut = () => {
      window.setTimeout(updateForFocus, 40);
    };
    document.addEventListener("focusin", onFocusIn);
    document.addEventListener("focusout", onFocusOut);
    window.visualViewport?.addEventListener("resize", updateForFocus);
    return () => {
      document.removeEventListener("focusin", onFocusIn);
      document.removeEventListener("focusout", onFocusOut);
      window.visualViewport?.removeEventListener("resize", updateForFocus);
    };
  }, []);

  const closeSheet = () => setOpenPath(null);

  const normalizedPath = pathname.endsWith("/") ? pathname : `${pathname}/`;
  const otherLocale: Locale = locale === "en" ? "te" : "en";
  const targetLocalePath = pathname.replace(/^\/(en|te)(?=\/|$)/, `/${otherLocale}`);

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

  const themeOptions: { value: ThemePreference; label: string; Icon: typeof Sun }[] = [
    { value: "system", label: strings.themeSystem, Icon: Monitor },
    { value: "light", label: strings.themeLight, Icon: Sun },
    { value: "dark", label: strings.themeDark, Icon: Moon },
  ];

  const handlePrimaryTabClick = (ev: MouseEvent<HTMLAnchorElement>, href: string, active: boolean) => {
    if (!active || normalizedPath !== href) return;
    ev.preventDefault();
    window.scrollTo({ top: 0, behavior: prefersReducedMotion() ? "auto" : "smooth" });
  };

  const handleLocaleClick = (ev: MouseEvent<HTMLAnchorElement>) => {
    if (ev.metaKey || ev.ctrlKey) return;
    ev.preventDefault();
    closeSheet();
    router.push(targetLocalePath + location.search + location.hash);
  };

  return (
    <>
      <BottomSheet
        open={moreOpen}
        onClose={closeSheet}
        id="mobile-more-sheet"
        title={strings.siteTitle}
        closeLabel={strings.closeLabel}
        locale={locale}
        returnFocusRef={moreBtnRef}
      >
        <ul className="grid grid-cols-2 gap-2.5">
          {sheetItems.map(({ href, label, Icon }) => {
            const active = normalizedPath === href || normalizedPath.startsWith(href);
            return (
              <li key={href}>
                <Link
                  href={href}
                  onClick={closeSheet}
                  aria-current={active ? "page" : undefined}
                  lang={locale}
                  className={`native-press flex min-h-[52px] items-center gap-3 rounded-xl border px-3.5 py-2.5 text-sm ${
                    active ? "border-accent bg-accent-soft text-accent-strong" : "border-line bg-canvas/75 text-fg"
                  }`}
                >
                  <Icon className="h-4 w-4 shrink-0 text-accent" aria-hidden="true" />
                  <span className="leading-snug">{label}</span>
                </Link>
              </li>
            );
          })}
        </ul>

        <section aria-label={strings.displayAndLanguage} className="mt-5 flex flex-col gap-3 border-t border-line pt-4">
          <h2 className="mono-label text-[11px] text-accent-secondary" lang={locale}>
            {strings.displayAndLanguage}
          </h2>

          <div className="grid grid-cols-3 gap-2" role="group" aria-label={strings.themeLabel}>
            {themeOptions.map(({ value, label, Icon }) => {
              const selected = themePref === value;
              return (
                <button
                  key={value}
                  type="button"
                  aria-pressed={selected}
                  onClick={() => setThemePreference(value)}
                  lang={locale}
                  className={`native-press flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl border px-2 text-xs font-medium ${
                    selected ? "border-accent bg-accent-soft text-accent-strong" : "border-line bg-canvas/75 text-fg"
                  }`}
                >
                  <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span className="truncate">{label}</span>
                </button>
              );
            })}
          </div>

          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              data-mobile-motion-toggle=""
              onClick={() => setReducedMotion(!reduced)}
              aria-pressed={reduced}
              lang={locale}
              className={`native-press flex min-h-[44px] items-center justify-center gap-2 rounded-xl border px-3 text-xs font-medium ${
                reduced ? "border-accent bg-accent-soft text-accent-strong" : "border-line bg-canvas/75 text-fg"
              }`}
            >
              {reduced ? (
                <PauseCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
              ) : (
                <Sparkles className="h-4 w-4 shrink-0" aria-hidden="true" />
              )}
              <span className="truncate">{reduced ? strings.motionReduced : strings.motionActive}</span>
            </button>

            <Link
              href={targetLocalePath}
              hrefLang={otherLocale}
              prefetch={false}
              onClick={handleLocaleClick}
              lang={otherLocale}
              className="native-press flex min-h-[44px] items-center justify-center rounded-xl border border-line bg-canvas/75 px-3 text-xs font-medium text-fg hover:border-accent hover:text-accent-strong"
            >
              {strings.localeToggleLabel}
            </Link>
          </div>
        </section>
      </BottomSheet>

      <nav
        aria-label={strings.siteTagline}
        data-dock-hidden={dockHidden ? "true" : "false"}
        className={`site-dock fixed inset-x-0 bottom-0 z-40 border-t border-line bg-canvas/94 backdrop-blur-xl md:inset-x-auto md:bottom-4 md:left-1/2 md:w-[min(92vw,34rem)] md:-translate-x-1/2 md:rounded-full md:border md:border-line-strong md:bg-canvas/92 md:px-2 md:py-1 md:shadow-2xl lg:hidden ${
          dockHidden ? "site-dock-hidden" : ""
        }`}
      >
        <ul className="mx-auto grid max-w-lg grid-cols-5 px-1.5 py-1 md:max-w-none md:px-0 md:py-0">
          {primaryTabs.map(({ href, label, Icon, active }) => (
            <li key={href}>
              <Link
                href={href}
                aria-current={active ? "page" : undefined}
                onClick={(ev) => handlePrimaryTabClick(ev, href, active)}
                lang={locale}
                className={`native-press flex min-h-[48px] flex-col items-center justify-center gap-0.5 rounded-full px-1 py-1.5 text-[11px] font-medium ${
                  active ? "bg-accent-soft text-accent-strong" : "text-fg-muted"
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
                moreOpen || isMoreRoute ? "bg-accent-soft text-accent-strong" : "text-fg-muted"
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
