export type ThemePreference = "system" | "light" | "dark";
export type ResolvedTheme = "light" | "dark";

export const THEME_STORAGE_KEY = "tls-theme";
export const LIGHT_THEME_COLOR = "#F3EFE7";
export const DARK_THEME_COLOR = "#0D0C0A";

const listeners = new Set<() => void>();
let mqlBound = false;

function isThemePreference(value: string | null): value is ThemePreference {
  return value === "system" || value === "light" || value === "dark";
}

function systemPrefersDark(): boolean {
  return typeof window !== "undefined" && window.matchMedia("(prefers-color-scheme: dark)").matches;
}

export function getThemePreference(): ThemePreference {
  if (typeof window === "undefined") return "system";
  try {
    const raw = window.localStorage.getItem(THEME_STORAGE_KEY);
    if (isThemePreference(raw)) return raw;
  } catch {
    // Ignore storage access errors in restricted browsing contexts.
  }
  return "system";
}

export function resolveTheme(pref: ThemePreference): ResolvedTheme {
  if (pref === "light" || pref === "dark") return pref;
  return systemPrefersDark() ? "dark" : "light";
}

export function getResolvedTheme(): ResolvedTheme {
  if (typeof document !== "undefined") {
    const attr = document.documentElement.dataset.theme;
    if (attr === "light" || attr === "dark") return attr;
  }
  return resolveTheme(getThemePreference());
}

export function getServerThemePreference(): ThemePreference {
  return "system";
}

export function syncThemeAttributes(pref: ThemePreference = getThemePreference()): ResolvedTheme {
  const resolved = resolveTheme(pref);
  if (typeof document !== "undefined") {
    document.documentElement.dataset.theme = resolved;
    const color = resolved === "dark" ? DARK_THEME_COLOR : LIGHT_THEME_COLOR;
    document.querySelectorAll('meta[name="theme-color"]').forEach((el) => {
      el.setAttribute("content", color);
    });
  }
  return resolved;
}

function notify(): void {
  listeners.forEach((fn) => fn());
}

export function setThemePreference(pref: ThemePreference): void {
  if (typeof window !== "undefined") {
    try {
      if (pref === "system") {
        window.localStorage.removeItem(THEME_STORAGE_KEY);
      } else {
        window.localStorage.setItem(THEME_STORAGE_KEY, pref);
      }
    } catch {
      // Ignore storage write errors.
    }
  }
  syncThemeAttributes(pref);
  notify();
}

export function cycleThemePreference(current: ThemePreference = getThemePreference()): ThemePreference {
  const next: ThemePreference = current === "system" ? "light" : current === "light" ? "dark" : "system";
  setThemePreference(next);
  return next;
}

export function subscribeTheme(listener: () => void): () => void {
  listeners.add(listener);
  if (!mqlBound && typeof window !== "undefined") {
    mqlBound = true;
    const mql = window.matchMedia("(prefers-color-scheme: dark)");
    const onChange = () => {
      if (getThemePreference() === "system") {
        syncThemeAttributes("system");
        notify();
      }
    };
    mql.addEventListener("change", onChange);
  }
  return () => {
    listeners.delete(listener);
  };
}
