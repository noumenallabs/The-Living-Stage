import { createStaticShareCardHandler } from "@/lib/share/shareCard";

// Spec v11 9.3: the share image for this room, drawn at build time (static export) and linked from its metadata.
export const dynamic = "force-static";

export const { generateStaticParams, GET } = createStaticShareCardHandler((s) => ({
  eyebrow: s.siteTitle,
  title: s.navNavarasa,
  subtitle: s.siteTagline,
}));
