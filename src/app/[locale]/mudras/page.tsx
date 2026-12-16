import type { Metadata } from "next";
import { pageTitle } from "@/lib/i18n/pageTitle";
import { getStrings, normalizeLocale } from "@/lib/i18n/strings";
import { collectSources, loadAllMudras } from "@/lib/content/loader";
import { MudraStudio } from "@/components/sections/MudraStudio";
import { SourceList } from "@/components/ui/SourceList";
import { DraftNotice } from "@/components/ui/DraftNotice";
import { roomAlternates, roomSocial } from "@/lib/seo/site";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale: raw } = await params;
  const locale = normalizeLocale(raw);
  const strings = getStrings(locale);
  return {
    title: pageTitle(strings.navMudras, strings),
    alternates: roomAlternates(locale, "/mudras"),
    ...roomSocial(locale, "/mudras", strings.navMudras),
  };
}

export default async function MudrasPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale: raw } = await params;
  const locale = normalizeLocale(raw);
  const strings = getStrings(locale);
  const mudras = loadAllMudras();

  const sources = collectSources(mudras.flatMap((m) => m.sources));
  const index = new Map(sources.map((entry) => [entry.source.id, entry]));

  return (
    <section className="surface-paper px-4 pb-16 pt-28 sm:px-6 lg:pb-20 lg:pt-32">
      <div className="mx-auto max-w-7xl">
        <header className="mb-10 border-b border-[var(--color-line-paper)] pb-6">
          <p className="mono-label text-[var(--color-vermilion)]" lang={locale}>
            {strings.actThreeEyebrow}
          </p>
          <h1 className="hero-title display-serif mt-2 text-4xl sm:text-6xl text-[var(--color-ink)]" lang={locale}>
            {strings.navMudras}
          </h1>
        </header>

        {mudras.some((m) => m.status === "draft") ? <DraftNotice locale={locale} /> : null}

        <MudraStudio
          locale={locale}
          strings={strings}
          mudras={mudras}
          index={index}
        />

        <section id="mudra-sources" className="mt-16 border-t border-[var(--color-line-paper)] pt-8">
          <h2 lang={locale} className="mono-label mb-4 text-[var(--color-indigo)]">
            {strings.dossierSources}
          </h2>
          <SourceList entries={sources} locale={locale} />
        </section>
      </div>
    </section>
  );
}
