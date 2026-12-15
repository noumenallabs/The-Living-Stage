import type { MetadataRoute } from "next";
import { LOCALES } from "@/lib/i18n/strings";
import { pageUrl } from "@/lib/seo/site";
import { roomRoutes } from "@/lib/seo/routes";

// Spec v11 9.3: every room in both languages, each listing its English and Telugu alternates.
export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  return roomRoutes().flatMap((route) =>
    LOCALES.map((locale) => ({
      url: pageUrl(locale, route),
      alternates: {
        languages: {
          en: pageUrl("en", route),
          te: pageUrl("te", route),
          "x-default": pageUrl("en", route),
        },
      },
    })),
  );
}
