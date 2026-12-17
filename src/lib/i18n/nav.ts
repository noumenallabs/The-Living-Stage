import type { Locale } from "@/lib/i18n/strings";

export function isRouteActive(pathname: string, href: string, locale: Locale): boolean {
  const normalized = pathname.endsWith("/") ? pathname : `${pathname}/`;
  const homeHref = `/${locale}/`;
  return normalized === href || (href !== homeHref && normalized.startsWith(href));
}
