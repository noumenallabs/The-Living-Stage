import { getStrings, normalizeLocale } from "@/lib/i18n/strings";
import { buildSourceIndex } from "@/lib/content/dossier";
import { loadAllMudras } from "@/lib/content/loader";
import { MudraStudio } from "@/components/sections/MudraStudio";
import { SourceList } from "@/components/ui/SourceList";

export default async function MudrasPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale: raw } = await params;
  const locale = normalizeLocale(raw);
  const strings = getStrings(locale);
  const mudras = loadAllMudras();
  // One numbered source list for the whole page, built from the first viniyoga claim of each mudra.
  const { sources, index } = buildSourceIndex(mudras.map((m) => m.viniyoga[0] ?? ""));

  return (
    <section className="surface-paper px-4 pb-16 pt-24 sm:px-6 lg:pb-20 lg:pt-28">
      <div className="mx-auto max-w-7xl">
        <header className="mb-10 border-b border-[var(--color-line-paper)] pb-6">
          <p className="mono-label text-[var(--color-vermilion)]" lang={locale}>
            {strings.actThreeEyebrow}
          </p>
          <h1 className="hero-title display-serif mt-2 text-4xl sm:text-6xl text-[var(--color-ink)]" lang={locale}>
            {strings.navMudras}
          </h1>
        </header>

        <MudraStudio locale={locale} strings={strings} mudras={mudras} index={index} />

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
