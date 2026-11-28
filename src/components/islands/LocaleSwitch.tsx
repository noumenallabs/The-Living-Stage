"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Volume2, VolumeX, Sparkles, PauseCircle } from "lucide-react";
import type { Locale, UiStrings } from "@/lib/i18n/strings";
import { soundscape } from "@/lib/audio/soundscape";
import { dur, prefersReducedMotion } from "@/styles/motion";

interface LocaleSwitchProps {
  locale: Locale;
  strings: UiStrings;
}

export function LocaleSwitch({ locale, strings }: LocaleSwitchProps) {
  const pathname = usePathname() || `/${locale}/`;
  const [droneOn, setDroneOn] = useState(false);
  const [reduced, setReduced] = useState(false);
  const [curtainOpen, setCurtainOpen] = useState(false);
  const [curtainExiting, setCurtainExiting] = useState(false);

  const otherLocale: Locale = locale === "en" ? "te" : "en";
  const targetPath = pathname.replace(/^\/(en|te)(?=\/|$)/, `/${otherLocale}`);
  const isHome = pathname === `/${locale}` || pathname === `/${locale}/`;

  useEffect(() => {
    const isReduced = prefersReducedMotion();
    setReduced(isReduced);
    document.documentElement.dataset.motionFrozen = isReduced ? "true" : "false";

    if (isHome && !isReduced) {
      const seen = sessionStorage.getItem("ls-curtain-seen");
      if (!seen) {
        setCurtainOpen(true);
        const timer = window.setTimeout(() => {
          setCurtainExiting(true);
          window.setTimeout(() => {
            setCurtainOpen(false);
            sessionStorage.setItem("ls-curtain-seen", "1");
            document.documentElement.dataset.momentDone = "opening-curtain";
          }, dur.d6);
        }, dur.d8);
        return () => window.clearTimeout(timer);
      }
    }
    return undefined;
  }, [isHome]);

  const handleToggleDrone = () => {
    const next = soundscape.toggleTanpura();
    setDroneOn(next);
  };

  const handleToggleMotion = () => {
    const next = !reduced;
    setReduced(next);
    document.documentElement.dataset.reducedMotion = next ? "true" : "false";
    document.documentElement.dataset.motionFrozen = next ? "true" : "false";
    if (next) {
      setCurtainOpen(false);
    }
  };

  const handleSkipCurtain = () => {
    setCurtainExiting(true);
    sessionStorage.setItem("ls-curtain-seen", "1");
    setCurtainOpen(false);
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
          className="hairline-btn px-3 text-xs font-medium"
          lang={otherLocale}
        >
          {strings.localeToggleLabel}
        </Link>
      </div>

      {curtainOpen && !reduced ? (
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
        </div>
      ) : null}
    </>
  );
}
