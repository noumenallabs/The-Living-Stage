"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { Locale } from "@/lib/i18n/strings";
import { isRouteActive } from "@/lib/i18n/nav";

export interface TopBarNavLink {
  href: string;
  label: string;
}

interface TopBarNavProps {
  locale: Locale;
  ariaLabel: string;
  links: readonly TopBarNavLink[];
}

export function TopBarNav({ locale, ariaLabel, links }: TopBarNavProps) {
  const pathname = usePathname() || `/${locale}/`;

  return (
    <nav aria-label={ariaLabel} className="hidden items-center gap-2 lg:flex">
      {links.map((item) => {
        const active = isRouteActive(pathname, item.href, locale);
        return (
          <Link
            key={item.href}
            href={item.href}
            aria-current={active ? "page" : undefined}
            lang={locale}
            className="touch-target mono-label topbar-link inline-flex items-center px-3"
          >
            <span className="topbar-link-label">{item.label}</span>
          </Link>
        );
      })}
    </nav>
  );
}
