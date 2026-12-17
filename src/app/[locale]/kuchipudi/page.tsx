import type { Metadata } from "next";
import { pageTitle } from "@/lib/i18n/pageTitle";
import { notFound } from "next/navigation";
import { getStrings, normalizeLocale } from "@/lib/i18n/strings";
import { loadAllEmbeds, loadRoom, loadTraditionById } from "@/lib/content/loader";
import { TraditionDossier } from "@/components/sections/TraditionDossier";
import { roomAlternates } from "@/lib/seo/site";

// Spec v11 §4.4: the canonical Kuchipudi room lives at /traditions/kuchipudi/. This bookmark route renders the full
// dossier directly while keeping canonical metadata pointed at /traditions/kuchipudi/.
export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale: raw } = await params;
  const locale = normalizeLocale(raw);
  const strings = getStrings(locale);
  return {
    title: pageTitle(loadTraditionById("kuchipudi")?.name[locale], strings),
    // Preserve canonical address and language alternates pointing at /traditions/kuchipudi/.
    alternates: roomAlternates(locale, "/traditions/kuchipudi"),
  };
}

export default async function KuchipudiPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale: raw } = await params;
  const locale = normalizeLocale(raw);
  const strings = getStrings(locale);
  const tradition = loadTraditionById("kuchipudi");
  const room = loadRoom("kuchipudi");
  if (!tradition || !room) notFound();

  const embed = loadAllEmbeds().find((e) => e.tradition === "kuchipudi");
  return (
    <TraditionDossier locale={locale} strings={strings} tradition={tradition} room={room} embed={embed} />
  );
}
