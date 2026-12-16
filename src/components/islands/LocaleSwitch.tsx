"use client";

import { useCallback, useEffect, useRef, useState, useSyncExternalStore, type MouseEvent } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Sparkles, PauseCircle } from "@/components/ui/icons";
import { ModalDialog } from "@/components/ui/ModalDialog";
import type { Locale, UiStrings } from "@/lib/i18n/strings";
import { dur, prefersReducedMotion } from "@/styles/motion";

export const LOCALE_SWITCH_KEYS = [
  "siteTitle",
  "localeToggleLabel",
  "motionReduced",
  "motionActive",
  "curtainSkip",
  "curtainTitle",
] as const;

export type LocaleSwitchStrings = Pick<UiStrings, (typeof LOCALE_SWITCH_KEYS)[number]>;

const REDUCED_QUERY = "(prefers-reduced-motion: reduce)";
const subscribeReducedMotion = (onChange: () => void) => {
  const mq = window.matchMedia(REDUCED_QUERY);
  mq.addEventListener("change", onChange);
  return () => mq.removeEventListener("change", onChange);
};
const serverReducedMotion = () => false;
const CURTAIN_KEY = "ls-curtain-seen";
const subscribeNever = () => () => undefined;
type CurtainPhase = "dark" | "lit" | "lifting";

interface LocaleSwitchProps {
  locale: Locale;
  strings: LocaleSwitchStrings;
}

export function LocaleSwitch({ locale, strings }: LocaleSwitchProps) {
  const pathname = usePathname() || `/${locale}/`;
  const router = useRouter();
  const systemReduced = useSyncExternalStore(subscribeReducedMotion, prefersReducedMotion, serverReducedMotion);
  const [reducedOverride, setReducedOverride] = useState<boolean | null>(null);
  const reduced = reducedOverride ?? systemReduced;
  const [curtainDone, setCurtainDone] = useState(false);
  const [curtainPhase, setCurtainPhase] = useState<CurtainPhase>("dark");
  const skipBtnRef = useRef<HTMLButtonElement | null>(null);

  const otherLocale: Locale = locale === "en" ? "te" : "en";
  const targetPath = pathname.replace(/^\/(en|te)(?=\/|$)/, `/${otherLocale}`);
  const isHome = pathname === `/${locale}` || pathname === `/${locale}/`;

  // Read on the client after hydration (server snapshot is false), exactly when the old mount effect ran.
  const curtainWanted = useSyncExternalStore(
    subscribeNever,
    () => isHome && !prefersReducedMotion() && !sessionStorage.getItem(CURTAIN_KEY),
    serverReducedMotion,
  );
  const curtainOpen = curtainWanted && !curtainDone && !reduced;
  // The curtain is portalled to <body>: the header's backdrop-filter would otherwise trap its fixed layout box.
  const isClient = useSyncExternalStore(
    subscribeNever,
    () => true,
    () => false,
  );

  useEffect(() => {
    const frozen = prefersReducedMotion() ? "true" : "false";
    if (document.documentElement.dataset.motionFrozen !== frozen) {
      document.documentElement.dataset.motionFrozen = frozen;
    }
  }, []);

  const endCurtain = useCallback(() => {
    sessionStorage.setItem(CURTAIN_KEY, "1");
    setCurtainDone(true);
    document.documentElement.dataset.momentDone = "opening-curtain";
  }, []);

  // Spec v11 9.4: the title paints in the first frame, the lamp lights in the second, the cloth lifts once the lamp
  // has lit. Pointer press, Skip button, or Escape (via ModalDialog) ends it at once; Tab stays trapped inside.
  useEffect(() => {
    if (!curtainOpen) return undefined;
    let frame = 0;
    const timers: number[] = [];
    const skip = () => {
      timers.forEach((t) => window.clearTimeout(t));
      window.cancelAnimationFrame(frame);
      window.removeEventListener("pointerdown", skip);
      endCurtain();
    };
    frame = window.requestAnimationFrame(() => {
      frame = window.requestAnimationFrame(() => {
        setCurtainPhase("lit");
        timers.push(window.setTimeout(() => setCurtainPhase("lifting"), dur.d4));
        timers.push(window.setTimeout(skip, dur.d4 + dur.d16));
      });
    });
    window.addEventListener("pointerdown", skip);
    return () => {
      timers.forEach((t) => window.clearTimeout(t));
      window.cancelAnimationFrame(frame);
      window.removeEventListener("pointerdown", skip);
    };
  }, [curtainOpen, endCurtain]);

  // The href stays pathname-only for the server render and crawlers. On click, keep the query and hash
  // (study, time, anchor) so the other locale opens the same place. Not useSearchParams: that forces a Suspense boundary.
  const handleLocaleClick = (ev: MouseEvent<HTMLAnchorElement>) => {
    if (ev.metaKey || ev.ctrlKey) return;
    ev.preventDefault();
    router.push(targetPath + location.search + location.hash);
  };

  const handleToggleMotion = () => {
    const next = !reduced;
    setReducedOverride(next);
    document.documentElement.dataset.reducedMotion = next ? "true" : "false";
    document.documentElement.dataset.motionFrozen = next ? "true" : "false";
    window.dispatchEvent(new CustomEvent("ls:motion-change", { detail: { reduced: next } }));
    if (next) {
      setCurtainDone(true);
    }
  };

  return (
    <>
      <div className="flex items-center gap-1.5 sm:gap-2">
        <button
          type="button"
          onClick={handleToggleMotion}
          aria-pressed={reduced}
          className="hairline-btn px-2.5 text-xs"
        >
          {reduced ? (
            <PauseCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
          ) : (
            <Sparkles className="h-4 w-4 shrink-0" aria-hidden="true" />
          )}
          <span className="sr-only md:not-sr-only" lang={locale}>
            {reduced ? strings.motionReduced : strings.motionActive}
          </span>
        </button>

        <Link
          href={targetPath}
          hrefLang={otherLocale}
          prefetch={false}
          onClick={handleLocaleClick}
          className="hairline-btn px-3 text-xs font-medium"
          lang={otherLocale}
        >
          {strings.localeToggleLabel}
        </Link>
      </div>

      {curtainOpen && isClient
        ? createPortal(
            <ModalDialog
              open={curtainOpen}
              onClose={endCurtain}
              labelledBy="opening-curtain-title"
              initialFocusRef={skipBtnRef}
              data-opening-curtain=""
              data-moment="opening-curtain"
              className={`opening-curtain${curtainPhase === "dark" ? "" : " opening-curtain-lit"}${curtainPhase === "lifting" ? " opening-curtain-lift" : ""}`}
            >
              <span className="opening-curtain-lamp" aria-hidden="true" />
              <p className="mono-label text-gold" lang={locale}>
                {strings.curtainTitle}
              </p>
              <p id="opening-curtain-title" className="display-serif text-3xl sm:text-5xl text-paper" lang={locale}>
                {strings.siteTitle}
              </p>
              <button
                ref={skipBtnRef}
                type="button"
                onClick={endCurtain}
                className="hairline-btn touch-target px-5 text-sm"
                lang={locale}
              >
                {strings.curtainSkip}
              </button>
            </ModalDialog>,
            document.body,
          )
        : null}
    </>
  );
}
