"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { RoomLink } from "@/components/ui/RoomLink";
import { Compass, Hand, Theater, Sparkles, Flame, Archive, Metronome } from "@/components/ui/icons";
import type { Locale, UiStrings } from "@/lib/i18n/strings";

interface MobileDockProps {
  locale: Locale;
  strings: UiStrings;
}

export function MobileDock({ locale, strings }: MobileDockProps) {
  const pathname = usePathname() || `/${locale}/`;

  // Amendment 0004: the dock is on every page, so its first effect marks when the framework finished hydrating.
  // G11 counts a load or navigation moment's frames and long tasks from this point on.
  useEffect(() => {
    document.documentElement.dataset.hydrated = String(Math.round(performance.now()));
  }, []);

  const items = [
    { href: `/${locale}/`, label: strings.navHome, Icon: Compass },
    { href: `/${locale}/kuchipudi/`, label: strings.navKuchipudi, Icon: Sparkles },
    { href: `/${locale}/mudras/`, label: strings.navMudras, Icon: Hand },
    { href: `/${locale}/navarasa/`, label: strings.navNavarasa, Icon: Flame },
    { href: `/${locale}/theatre/`, label: strings.navStudy, Icon: Theater },
    { href: `/${locale}/tala/`, label: strings.navTala, Icon: Metronome },
    { href: `/${locale}/archive/`, label: strings.navArchive, Icon: Archive },
  ];

  return (
    <nav
      aria-label={strings.siteTagline}
      className="site-dock fixed inset-x-0 bottom-0 z-40 border-t border-[var(--color-line-stage)] bg-[var(--color-stage-deep)]/95 backdrop-blur-md lg:hidden"
    >
      <ul className="mx-auto grid max-w-lg grid-cols-7">
        {items.map(({ href, label, Icon }) => {
          const active = pathname === href || (href !== `/${locale}/` && pathname.startsWith(href));
          return (
            <li key={href}>
              <RoomLink
                href={href}
                aria-current={active ? "page" : undefined}
                lang={locale}
                className={`touch-target flex flex-col items-center justify-center gap-0.5 px-0.5 py-2 text-[10px] ${
                  active ? "text-[var(--color-gold-bright)]" : "text-[var(--color-paper)]/80"
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span className="truncate max-w-full">{label}</span>
              </RoomLink>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
