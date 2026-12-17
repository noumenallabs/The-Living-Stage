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

interface LocaleSwitchProps {
  locale: Locale;
  strings: UiStrings;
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
  // (study, time, anchor) so the other locale opens the same place. Not useSearchParams: that forces a Suspense boundary.
  const handleLocaleClick = (ev: MouseEvent<HTMLAnchorElement>) => {
    if (ev.metaKey || ev.ctrlKey) return;
    ev.preventDefault();
    router.push(targetPath + location.search + location.hash);
  };

  const handleToggleMotion = () => {
    setReducedMotion(!reduced);
  };

  return (
    <div className="flex items-center gap-1.5 sm:gap-2">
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
  );
}
