import { LOCALES } from "@/lib/i18n/strings";
import { createStaticShareCardHandler } from "@/lib/share/shareCard";

// Spec v11 9.3: the share image for this room, drawn at build time (static export) and linked from its metadata.
export const dynamic = "force-static";

export function generateStaticParams() {
  return LOCALES.map((locale) => ({ locale }));
}

export const GET = createStaticShareCardHandler({
  eyebrowKey: "siteTagline",
  titleKey: "siteTitle",
  subtitleKey: "heroTitle",
});
