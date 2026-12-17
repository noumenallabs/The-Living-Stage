import { Fragment } from "react";
import type { Metadata } from "next";
import { pageTitle } from "@/lib/i18n/pageTitle";
import { LOCALES, getStrings, normalizeLocale } from "@/lib/i18n/strings";
import { loadAllEmbeds, loadAllTraditions, type TEmbed } from "@/lib/content/loader";
import { PerformanceEntry } from "@/components/sections/PerformanceEntry";
import { DraftNotice } from "@/components/ui/DraftNotice";
import { VideoObjectData } from "@/components/ui/VideoObjectData";
import { roomAlternates, roomSocial } from "@/lib/seo/site";

export function generateStaticParams() {
  return LOCALES.map((locale) => ({ locale }));
}

// Spec v11 §1.1: one embedded performance per form, in this order.
const TRADITION_ORDER = [
  "kuchipudi",
  "bharatanatyam",
  "kathak",
  "odissi",
  "kathakali",
  "mohiniyattam",
  "manipuri",
  "sattriya",
] as const;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale: raw } = await params;
  const locale = normalizeLocale(raw);
  const strings = getStrings(locale);
  return {
    title: pageTitle(strings.navStudy, strings),
    alternates: roomAlternates(locale, "/theatre"),
    ...roomSocial(locale, "/theatre", strings.navStudy),
  };
}

export default async function TheatrePage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale: raw } = await params;
  const locale = normalizeLocale(raw);
  const strings = getStrings(locale);

  const traditions = new Map(loadAllTraditions().map((t) => [t.id, t]));
  const embeds = new Map<string, TEmbed>();
  for (const embed of loadAllEmbeds()) {
    if (!embeds.has(embed.tradition)) embeds.set(embed.tradition, embed);
  }

  return (
    <section className="surface-stage px-4 pb-12 pt-24 sm:px-6 lg:pb-16 lg:pt-28">
      <div className="mx-auto flex max-w-4xl flex-col">
        <header className="flex flex-col gap-3 pb-4">
          <h1 className="hero-title display-serif text-4xl sm:text-6xl text-[var(--color-paper)]" lang={locale}>
            {strings.navStudy}
          </h1>
          <p className="text-base text-[var(--color-paper)]/85" lang={locale}>
            {strings.theatreIntro}
          </p>
        </header>

        {/* Embeds carry no status field yet, so the room is shown as a draft (spec v11 8.4). */}
        <DraftNotice locale={locale} />

        {TRADITION_ORDER.map((tid) => {
          const embed = embeds.get(tid);
          if (!embed) return null;
          const first = tid === TRADITION_ORDER.find((t) => embeds.has(t));
          const tradition = traditions.get(tid);
          return (
            <Fragment key={tid}>
              <PerformanceEntry
                locale={locale}
                strings={strings}
                embed={embed}
                traditionName={tradition ? tradition.name[locale] : tid}
                priority={first}
                multiPerformance
              />
              <VideoObjectData embed={embed} locale={locale} />
            </Fragment>
          );
        })}
      </div>
    </section>
  );
}
