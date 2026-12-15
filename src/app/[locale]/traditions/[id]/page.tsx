import type { Metadata } from "next";
import { pageTitle } from "@/lib/i18n/pageTitle";
import { notFound } from "next/navigation";
import { getStrings, normalizeLocale } from "@/lib/i18n/strings";
import { loadAllEmbeds, loadAllTraditions, loadRoom, loadTraditionById } from "@/lib/content/loader";
import { TraditionDossier } from "@/components/sections/TraditionDossier";

export function generateStaticParams() {
  return loadAllTraditions().map((t) => ({ id: t.id }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; id: string }>;
}): Promise<Metadata> {
  const { locale: raw, id } = await params;
  const locale = normalizeLocale(raw);
  const strings = getStrings(locale);
  return { title: pageTitle(loadTraditionById(id)?.name[locale], strings) };
}

export default async function TraditionPage({
  params,
}: {
  params: Promise<{ locale: string; id: string }>;
}) {
  const { locale: raw, id } = await params;
  const locale = normalizeLocale(raw);
  const strings = getStrings(locale);
  const tradition = loadTraditionById(id);
  const room = loadRoom(id);
  if (!tradition || !room) notFound();

  const embed = loadAllEmbeds().find((e) => e.tradition === id);
  return (
    <TraditionDossier locale={locale} strings={strings} tradition={tradition} room={room} embed={embed} />
  );
}
