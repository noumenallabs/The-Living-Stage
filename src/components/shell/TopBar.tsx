import Link from "next/link";
import { pickStrings, type Locale, type UiStrings } from "@/lib/i18n/strings";
import { loadAllTraditions } from "@/lib/content/loader";
import { LocaleSwitch } from "@/components/islands/LocaleSwitch";
import { ThemeSwitch } from "@/components/islands/ThemeSwitch";
import { TopNavLinks } from "@/components/islands/TopNavLinks";
import { LOCALE_SWITCH_KEYS, THEME_SWITCH_KEYS, TOP_NAV_KEYS } from "@/lib/i18n/islandKeys";

interface TopBarProps {
  locale: Locale;
  strings: UiStrings;
}

export function TopBar({ locale, strings }: TopBarProps) {
  const navStrings = pickStrings(strings, TOP_NAV_KEYS);
  const themeStrings = pickStrings(strings, THEME_SWITCH_KEYS);
  const switchStrings = pickStrings(strings, LOCALE_SWITCH_KEYS);
  const traditionNames = Object.fromEntries(loadAllTraditions().map((t) => [t.id, t.name[locale]]));

  return (
    <header className="site-top-bar fixed inset-x-0 top-0 z-40 border-b border-line bg-canvas/88 backdrop-blur-xl lg:bg-canvas/84 lg:backdrop-blur-lg">
      <div className="mx-auto flex min-h-[52px] max-w-[1440px] items-center justify-between gap-2 px-4 py-1 sm:px-6 lg:min-h-0 lg:px-8 lg:py-1.5">
        <Link
          href={`/${locale}/`}
          className="native-press touch-target hidden min-w-0 items-center text-fg hover:text-accent-strong lg:inline-flex"
        >
          <span
            className="display-serif truncate text-sm tracking-[0.16em] uppercase sm:text-base lg:tracking-[0.18em]"
            lang={locale}
          >
            {strings.siteTitle}
          </span>
        </Link>

        <TopNavLinks
          locale={locale}
          strings={navStrings}
          traditionNames={traditionNames}
          rightSlot={
            <div className="flex shrink-0 items-center gap-1 sm:gap-2">
              <ThemeSwitch locale={locale} strings={themeStrings} />
              <LocaleSwitch locale={locale} strings={switchStrings} />
            </div>
          }
        />
      </div>
    </header>
  );
}
