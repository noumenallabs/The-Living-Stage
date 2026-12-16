import Link from "next/link";
import { pickStrings, type Locale, type UiStrings } from "@/lib/i18n/strings";
import { LocaleSwitch } from "@/components/islands/LocaleSwitch";
import { TopNavLinks } from "@/components/islands/TopNavLinks";
import { LOCALE_SWITCH_KEYS, TOP_NAV_KEYS } from "@/lib/i18n/islandKeys";

interface TopBarProps {
  locale: Locale;
  strings: UiStrings;
}

export function TopBar({ locale, strings }: TopBarProps) {
  const navStrings = pickStrings(strings, TOP_NAV_KEYS);
  const switchStrings = pickStrings(strings, LOCALE_SWITCH_KEYS);

  return (
    <header className="site-top-bar fixed inset-x-0 top-0 z-40 border-b border-[var(--color-line-stage)] bg-[var(--color-stage-deep)]/85 backdrop-blur-xl lg:bg-[var(--color-stage-deep)]/80 lg:backdrop-blur-lg">
      <div className="mx-auto flex min-h-[52px] max-w-[1440px] items-center justify-between gap-2 px-4 py-1 sm:px-6 lg:min-h-0 lg:px-8 lg:py-1.5">
        <Link
          href={`/${locale}/`}
          className="native-press touch-target inline-flex min-w-0 items-center text-[var(--color-paper)] hover:text-[var(--color-gold-bright)]"
        >
          <span
            className="display-serif truncate text-sm tracking-[0.16em] uppercase sm:text-base lg:tracking-[0.18em]"
            lang={locale}
          >
            {strings.siteTitle}
          </span>
        </Link>

        <div className="flex items-center gap-1.5 sm:gap-2">
          <TopNavLinks locale={locale} strings={navStrings} />
          <LocaleSwitch locale={locale} strings={switchStrings} />
        </div>
      </div>
    </header>
  );
}
