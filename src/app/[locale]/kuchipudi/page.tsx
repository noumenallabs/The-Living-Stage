import type { Metadata } from "next";
import { pageTitle } from "@/lib/i18n/pageTitle";
import { notFound } from "next/navigation";
import { getStrings, normalizeLocale } from "@/lib/i18n/strings";
import { loadAllEmbeds, loadRoom, loadTraditionById } from "@/lib/content/loader";
import { TraditionDossier } from "@/components/sections/TraditionDossier";
import { roomAlternates, roomSocial } from "@/lib/seo/site";

// Spec v11 §4.4: render the full Kuchipudi room directly while keeping /traditions/kuchipudi as canonical.
export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale: raw } = await params;
  const locale = normalizeLocale(raw);
  const strings = getStrings(locale);
  const name = loadTraditionById("kuchipudi")?.name[locale];
  return {
    title: pageTitle(name, strings),
    alternates: roomAlternates(locale, "/traditions/kuchipudi"),
    ...(name ? roomSocial(locale, "/traditions/kuchipudi", name) : {}),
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
