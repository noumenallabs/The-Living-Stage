import { LOCALES } from "@/lib/i18n/strings";
import { createStaticShareCardHandler } from "@/lib/share/shareCard";

// Spec v11 9.3: the share image for the making-of page, drawn at build time (static export).
export const dynamic = "force-static";

export function generateStaticParams() {
  return LOCALES.map((locale) => ({ locale }));
}

export const GET = createStaticShareCardHandler({ titleKey: "makingOfTitle" });
