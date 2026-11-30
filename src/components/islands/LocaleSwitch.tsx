"use client";

import { useEffect, useState, useSyncExternalStore, type MouseEvent } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Volume2, VolumeX, Sparkles, PauseCircle } from "lucide-react";
import type { Locale, UiStrings } from "@/lib/i18n/strings";
import { soundscape } from "@/lib/audio/soundscape";
import { dur, prefersReducedMotion } from "@/styles/motion";

const REDUCED_QUERY = "(prefers-reduced-motion: reduce)";
const subscribeReducedMotion = (onChange: () => void) => {
  const mq = window.matchMedia(REDUCED_QUERY);
  mq.addEventListener("change", onChange);
  return () => mq.removeEventListener("change", onChange);
};
const serverReducedMotion = () => false;
const CURTAIN_KEY = "ls-curtain-seen";
const subscribeNever = () => () => undefined;

interface LocaleSwitchProps {
  locale: Locale;
  strings: UiStrings;
}

export function LocaleSwitch({ locale, strings }: LocaleSwitchProps) {
  const pathname = usePathname() || `/${locale}/`;
  const router = useRouter();
  const droneOn = useSyncExternalStore(soundscape.subscribeDrone, soundscape.isDroneActive, serverReducedMotion);
  const systemReduced = useSyncExternalStore(subscribeReducedMotion, prefersReducedMotion, serverReducedMotion);
  const [reducedOverride, setReducedOverride] = useState<boolean | null>(null);
  const reduced = reducedOverride ?? systemReduced;
  const [curtainDone, setCurtainDone] = useState(false);
  const [curtainExiting, setCurtainExiting] = useState(false);

  const otherLocale: Locale = locale === "en" ? "te" : "en";
  const targetPath = pathname.replace(/^\/(en|te)(?=\/|$)/, `/${otherLocale}`);
  const isHome = pathname === `/${locale}` || pathname === `/${locale}/`;

  // Read on the client after hydration (server snapshot is false), exactly when the old mount effect ran.
  const curtainWanted = useSyncExternalStore(
    subscribeNever,
    () => isHome && !prefersReducedMotion() && !sessionStorage.getItem(CURTAIN_KEY),
    serverReducedMotion,
  );
  const curtainOpen = curtainWanted && !curtainDone;
  // The curtain is portalled to <body>: the header's backdrop-filter would otherwise trap its fixed layout box.
  const isClient = useSyncExternalStore(subscribeNever, () => true, () => false);

  useEffect(() => {
    document.documentElement.dataset.motionFrozen = prefersReducedMotion() ? "true" : "false";
  }, []);

  useEffect(() => {
    if (!curtainWanted || curtainDone) return undefined;
    let exitTimer = 0;
    const timer = window.setTimeout(() => {
      setCurtainExiting(true);
      exitTimer = window.setTimeout(() => {
        sessionStorage.setItem(CURTAIN_KEY, "1");
        setCurtainDone(true);
        document.documentElement.dataset.momentDone = "opening-curtain";
      }, dur.d6);
    }, dur.d8);
    return () => {
      window.clearTimeout(timer);
      window.clearTimeout(exitTimer);
    };
  }, [curtainWanted, curtainDone]);

  // The href stays pathname-only for the server render and crawlers. On click, keep the query and hash
  // (study, time, anchor) so the other locale opens the same place. Not useSearchParams: that forces a Suspense boundary.
  const handleLocaleClick = (ev: MouseEvent<HTMLAnchorElement>) => {
    if (ev.metaKey || ev.ctrlKey) return;
    ev.preventDefault();
    router.push(targetPath + location.search + location.hash);
  };

  const handleToggleDrone = () => {
    soundscape.toggleTanpura();
  };

  const handleToggleMotion = () => {
    const next = !reduced;
    setReducedOverride(next);
    document.documentElement.dataset.reducedMotion = next ? "true" : "false";
    document.documentElement.dataset.motionFrozen = next ? "true" : "false";
    if (next) {
      setCurtainDone(true);
    }
  };

  const handleSkipCurtain = () => {
    setCurtainExiting(true);
    sessionStorage.setItem(CURTAIN_KEY, "1");
    setCurtainDone(true);
    document.documentElement.dataset.momentDone = "opening-curtain";
  };

  return (
    <>
      <div className="flex items-center gap-1.5 sm:gap-2">
        <button
          type="button"
          onClick={handleToggleDrone}
          aria-pressed={droneOn}
          aria-label={strings.tanpuraLabel}
          className="hairline-btn px-2.5 text-xs"
        >
          {droneOn ? <Volume2 className="h-4 w-4 shrink-0" aria-hidden="true" /> : <VolumeX className="h-4 w-4 shrink-0" aria-hidden="true" />}
          <span className="hidden sm:inline" lang={locale}>
            {strings.tanpuraLabel}
          </span>
        </button>

        <button
          type="button"
          onClick={handleToggleMotion}
          aria-pressed={reduced}
          aria-label={strings.motionLabel}
          className="hairline-btn px-2.5 text-xs"
        >
          {reduced ? <PauseCircle className="h-4 w-4 shrink-0" aria-hidden="true" /> : <Sparkles className="h-4 w-4 shrink-0" aria-hidden="true" />}
          <span className="hidden md:inline" lang={locale}>
            {reduced ? strings.motionReduced : strings.motionActive}
          </span>
        </button>

        <Link
          href={targetPath}
          hrefLang={otherLocale}
          onClick={handleLocaleClick}
          className="hairline-btn px-3 text-xs font-medium"
          lang={otherLocale}
        >
          {strings.localeToggleLabel}
        </Link>
      </div>

      {curtainOpen && !reduced && isClient
        ? createPortal(
            <div
              data-opening-curtain=""
              data-moment="opening-curtain"
              className={`opening-curtain ${curtainExiting ? "opening-curtain-exit" : ""}`}
            >
              <p className="mono-label text-[var(--color-gold)]" lang={locale}>
                {strings.curtainTitle}
              </p>
              <p className="display-serif text-3xl sm:text-5xl text-[var(--color-paper)]" lang={locale}>
                {strings.siteTitle}
              </p>
              <button
                type="button"
                onClick={handleSkipCurtain}
                className="hairline-btn touch-target px-5 text-sm"
                lang={locale}
              >
                {strings.curtainSkip}
              </button>
            </div>,
            document.body,
          )
        : null}
    </>
  );
}
