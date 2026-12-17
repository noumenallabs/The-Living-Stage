import { RoomLink } from "@/components/ui/RoomLink";
import type { Locale, UiStrings } from "@/lib/i18n/strings";

interface SiteFooterProps {
  locale: Locale;
  strings: UiStrings;
}

export function SiteFooter({ locale, strings }: SiteFooterProps) {
  const exploreLinks = [
    { href: `/${locale}/`, label: strings.navHome },
    { href: `/${locale}/atlas/`, label: strings.navAtlas },
    { href: `/${locale}/traditions/kuchipudi/`, label: strings.navKuchipudi },
    { href: `/${locale}/mudras/`, label: strings.navMudras },
    { href: `/${locale}/navarasa/`, label: strings.navNavarasa },
    { href: `/${locale}/theatre/`, label: strings.navStudy },
    { href: `/${locale}/tala/`, label: strings.navTala },
  ];

  const referenceLinks = [
    { href: `/${locale}/search/`, label: strings.navSearch },
    { href: `/${locale}/archive/`, label: strings.navArchive },
    { href: `/${locale}/making-of/`, label: strings.footerMakingOf },
  ];

  return (
    <footer className="surface-stage-deep border-t border-line-stage px-4 pt-12 pb-[calc(6rem_+_env(safe-area-inset-bottom))] sm:px-6 lg:py-14">
      <div className="mx-auto grid max-w-7xl gap-10 lg:grid-cols-12 lg:gap-8">
        <div className="flex flex-col gap-3 lg:col-span-5">
          <div className="flex items-center gap-3">
            <span className="h-px w-8 bg-gold-bright/70" aria-hidden="true" />
            <p className="display-serif text-lg tracking-[0.16em] uppercase text-paper" lang={locale}>
              {strings.siteTitle}
            </p>
          </div>
          <p className="max-w-md text-sm leading-relaxed text-paper/85" lang={locale}>
            {strings.footerColophon}
          </p>
          <p
            className="max-w-md border-l border-line-stage-strong pl-3 text-xs leading-relaxed text-paper/75"
            lang={locale}
            role="note"
          >
            {strings.teMachineNotice}
          </p>
        </div>
        <nav aria-label={strings.footerExploreHeading} className="flex flex-col gap-3 lg:col-span-4">
          <p className="mono-label text-xs text-gold-bright" lang={locale}>
            {strings.footerExploreHeading}
          </p>
          <ul className="flex flex-wrap gap-x-2 gap-y-1">
            {exploreLinks.map((item) => (
              <li key={item.href}>
                <RoomLink href={item.href} className="footer-link touch-target text-xs" lang={locale}>
                  {item.label}
                </RoomLink>
              </li>
            ))}
          </ul>
        </nav>

        <nav aria-label={strings.footerReferenceHeading} className="flex flex-col gap-3 lg:col-span-3">
          <p className="mono-label text-xs text-gold-bright" lang={locale}>
            {strings.footerReferenceHeading}
          </p>
          <ul className="flex flex-wrap gap-x-2 gap-y-1 lg:flex-col lg:items-start">
            {referenceLinks.map((item) => (
              <li key={item.href}>
                <RoomLink href={item.href} className="footer-link touch-target text-xs" lang={locale}>
                  {item.label}
                </RoomLink>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </footer>
  );
}
