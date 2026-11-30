import type { Metadata } from "next";
import { pageTitle } from "@/lib/i18n/pageTitle";
import { notFound } from "next/navigation";
import { getStrings, normalizeLocale } from "@/lib/i18n/strings";
import { loadTraditionById } from "@/lib/content/loader";
import { TraditionDossier } from "@/components/sections/TraditionDossier";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale: raw } = await params;
  const locale = normalizeLocale(raw);
  const strings = getStrings(locale);
  return { title: pageTitle(loadTraditionById("kuchipudi")?.name[locale], strings) };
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
  if (!tradition) notFound();

  return <TraditionDossier locale={locale} strings={strings} tradition={tradition} />;
}
