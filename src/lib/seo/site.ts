// Spec v11 9.3: sitemap, hreflang for English and Telugu, and share images. Every URL here is absolute, because the
// sitemap and the social previews need one. The origin comes from SITE_URL at build time. Hosting is still to be
// chosen (spec 10.2), so the fallback is a placeholder that cannot resolve; set SITE_URL before launch.
import type { Metadata } from "next";
import { getStrings, normalizeLocale, type Locale, type UiStrings } from "../i18n/strings.ts";
import { pageTitle } from "../i18n/pageTitle.ts";
import { SHARE_IMAGE_SIZE } from "../share/tokens.ts";

export const SITE_ORIGIN = (process.env.SITE_URL ?? "https://living-stage.invalid").replace(/\/+$/, "");

/** A room's route without its locale and without a trailing slash: "" for the entrance, "/tala", "/traditions/kathak". */
export type RouteKey = string;

/** The absolute address of a room in one language, with the trailing slash the static export uses. */
export function pageUrl(locale: Locale, route: RouteKey): string {
  return `${SITE_ORIGIN}/${locale}${route}/`;
}

/** Canonical and hreflang alternates for one room, as Next metadata. x-default points at English. */
export function roomAlternates(locale: Locale, route: RouteKey): NonNullable<Metadata["alternates"]> {
  return {
    canonical: pageUrl(locale, route),
    languages: {
      en: pageUrl("en", route),
      te: pageUrl("te", route),
      "x-default": pageUrl("en", route),
    },
  };
}

/** The room's share image (share.png/route.ts, drawn at build time), as Open Graph and Twitter metadata. */
export function roomSocial(locale: Locale, route: RouteKey, alt: string): Pick<Metadata, "openGraph" | "twitter"> {
  const url = `${pageUrl(locale, route)}share.png`;
  return {
    openGraph: {
      images: [{ url, width: SHARE_IMAGE_SIZE.width, height: SHARE_IMAGE_SIZE.height, alt }],
    },
    twitter: { card: "summary_large_image", images: [{ url, alt }] },
  };
}

export interface RoomMetadataSpec {
  route: RouteKey;
  /** Optional page-name selector; omit for the entrance route which uses the layout default title. */
  title?: (strings: UiStrings) => string;
  /** Accessible alt text selector for the room's Open Graph / Twitter share card. */
  socialAlt: (strings: UiStrings) => string;
}

/** Factory for Next.js `generateMetadata` on static locale rooms. */
export function createRoomMetadata(spec: RoomMetadataSpec) {
  return async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
    const { locale: raw } = await params;
    const locale = normalizeLocale(raw);
    const strings = getStrings(locale);
    return {
      ...(spec.title ? { title: pageTitle(spec.title(strings), strings) } : {}),
      alternates: roomAlternates(locale, spec.route),
      ...roomSocial(locale, spec.route, spec.socialAlt(strings)),
    };
  };
}
