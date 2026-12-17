"use client";

import { useEffect, useSyncExternalStore } from "react";
import { Monitor, Moon, Sun } from "@/components/ui/icons";
import type { Locale, UiStrings } from "@/lib/i18n/strings";
import {
  cycleThemePreference,
  getServerThemePreference,
  getThemePreference,
  subscribeTheme,
  syncThemeAttributes,
  type ThemePreference,
} from "@/lib/theme/theme";

export const THEME_SWITCH_KEYS = ["themeLabel", "themeSystem", "themeLight", "themeDark"] as const;
export type ThemeSwitchStrings = Pick<UiStrings, (typeof THEME_SWITCH_KEYS)[number]>;

interface ThemeSwitchProps {
  locale: Locale;
  strings: ThemeSwitchStrings;
}

const MODE_LABEL: Record<ThemePreference, keyof ThemeSwitchStrings> = {
  system: "themeSystem",
  light: "themeLight",
  dark: "themeDark",
};

export function ThemeSwitch({ locale, strings }: ThemeSwitchProps) {
  const pref = useSyncExternalStore(subscribeTheme, getThemePreference, getServerThemePreference);

  useEffect(() => {
    syncThemeAttributes(pref);
  }, [pref]);

  const currentLabel = strings[MODE_LABEL[pref]];
  const fullLabel = `${strings.themeLabel}: ${currentLabel}`;

  return (
    <button
      type="button"
      onClick={() => cycleThemePreference(pref)}
      aria-label={fullLabel}
      title={fullLabel}
      data-theme-toggle=""
      data-theme-pref={pref}
      className="hairline-btn px-2.5 text-xs"
    >
      {pref === "light" ? (
        <Sun className="h-4 w-4 shrink-0" aria-hidden="true" />
      ) : pref === "dark" ? (
        <Moon className="h-4 w-4 shrink-0" aria-hidden="true" />
      ) : (
        <Monitor className="h-4 w-4 shrink-0" aria-hidden="true" />
      )}
      <span className="sr-only md:not-sr-only" lang={locale}>
        {currentLabel}
      </span>
    </button>
  );
}
