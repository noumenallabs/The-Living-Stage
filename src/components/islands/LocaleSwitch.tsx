"use client";

import { useEffect, useSyncExternalStore, type MouseEvent } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Sparkles, PauseCircle } from "@/components/ui/icons";
import type { Locale, UiStrings } from "@/lib/i18n/strings";
import {
  getServerReducedMotion,
  prefersReducedMotion,
  setReducedMotion,
  subscribeReducedMotion,
  syncMotionAttributes,
} from "@/styles/motion";

export const LOCALE_SWITCH_KEYS = ["siteTitle", "localeToggleLabel", "motionReduced", "motionActive"] as const;

export type LocaleSwitchStrings = Pick<UiStrings, (typeof LOCALE_SWITCH_KEYS)[number]>;

interface LocaleSwitchProps {
  locale: Locale;
  strings: LocaleSwitchStrings;
}

export function LocaleSwitch({ locale, strings }: LocaleSwitchProps) {
  const pathname = usePathname() || `/${locale}/`;
  const router = useRouter();
  const reduced = useSyncExternalStore(subscribeReducedMotion, prefersReducedMotion, getServerReducedMotion);

  const otherLocale: Locale = locale === "en" ? "te" : "en";
  const targetPath = pathname.replace(/^\/(en|te)(?=\/|$)/, `/${otherLocale}`);

  useEffect(() => {
    syncMotionAttributes();
  }, []);

  // The href stays pathname-only for the server render and crawlers. On click, keep the query and hash
  // (study, time, anchor, tala/rasa state) so the other locale opens the same place.
  const handleLocaleClick = (ev: MouseEvent<HTMLAnchorElement>) => {
    if (ev.metaKey || ev.ctrlKey) return;
    ev.preventDefault();
    router.push(targetPath + location.search + location.hash);
  };

  const handleToggleMotion = () => {
    setReducedMotion(!reduced);
  };

  return (
    <div className="hidden items-center gap-1.5 sm:gap-2 lg:flex">
      <button type="button" onClick={handleToggleMotion} aria-pressed={reduced} className="hairline-btn px-2.5 text-xs">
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
  );
}
