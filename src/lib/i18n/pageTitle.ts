import type { UiStrings } from "./strings.ts";

/** Document title for a route: "<page name> · <site title>", or the site title alone when there is no page name. */
export function pageTitle(pageName: string | undefined, strings: UiStrings): string {
  return pageName ? `${pageName} · ${strings.siteTitle}` : strings.siteTitle;
}
