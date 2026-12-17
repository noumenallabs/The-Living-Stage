import type { Locale } from "@/lib/i18n/strings";

function normalizePathname(pathname: string): string {
  if (!pathname) return "/";
  return pathname.endsWith("/") ? pathname : `${pathname}/`;
}

export function isNavLinkActive(pathname: string, locale: Locale, href: string): boolean {
  const normalized = normalizePathname(pathname);
  const homeHref = `/${locale}/`;

  if (href === homeHref) {
    return normalized === homeHref;
  }

  if (href === `/${locale}/atlas/`) {
    return (
      normalized.startsWith(`/${locale}/atlas/`) ||
      normalized.startsWith(`/${locale}/traditions/`) ||
      normalized.startsWith(`/${locale}/kuchipudi/`)
    );
  }

  return normalized.startsWith(href);
}
