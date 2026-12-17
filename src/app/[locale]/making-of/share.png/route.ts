import { createStaticShareCardHandler } from "@/lib/share/shareCard";

// Spec v11 9.3: the share image for the making-of page, drawn at build time (static export).
export const dynamic = "force-static";

export const { generateStaticParams, GET } = createStaticShareCardHandler((s) => ({
  eyebrow: s.siteTitle,
  title: s.makingOfTitle,
  subtitle: s.siteTagline,
}));
