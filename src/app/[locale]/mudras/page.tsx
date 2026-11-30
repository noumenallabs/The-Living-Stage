import type { Metadata } from "next";
import { pageTitle } from "@/lib/i18n/pageTitle";
import { getStrings, normalizeLocale } from "@/lib/i18n/strings";
import { buildSourceIndex } from "@/lib/content/dossier";
import { loadAllMudras, loadAllStudies, loadAllTraditions } from "@/lib/content/loader";
import { MudraStudio, type MudraCueLink } from "@/components/sections/MudraStudio";
import { SourceList } from "@/components/ui/SourceList";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale: raw } = await params;
  const locale = normalizeLocale(raw);
  const strings = getStrings(locale);
  return { title: pageTitle(strings.navMudras, strings) };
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
  const traditions = new Map(loadAllTraditions().map((t) => [t.id, t]));

  const allClaimIds = mudras.flatMap((m) => m.viniyoga);
  const { sources, index } = buildSourceIndex(allClaimIds);

  const cuesByMudra = new Map<string, MudraCueLink[]>();
  for (const study of loadAllStudies()) {
    if (study.id.startsWith("fixture-")) continue;
    const tradLabel = traditions.get(study.tradition)?.name[locale] ?? study.tradition;
    for (const ann of study.annotations) {
      if (ann.layer !== "mudra") continue;
      const list = cuesByMudra.get(ann.mudraId) ?? [];
      list.push({ studyId: study.id, traditionLabel: tradLabel, startMs: ann.startMs });
      cuesByMudra.set(ann.mudraId, list);
    }
  }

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

        <MudraStudio
          locale={locale}
          strings={strings}
          mudras={mudras}
          index={index}
          cuesByMudra={cuesByMudra}
        />

        <section id="mudra-sources" className="mt-16 border-t border-[var(--color-line-paper)] pt-8">
          <h2 lang={locale} className="mono-label mb-4 text-[var(--color-indigo)]">
            {strings.dossierSources}
          </h2>
          <SourceList entries={sources} />
        </section>
      </div>
    </section>
  );
}
