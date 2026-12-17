import { getStrings, normalizeLocale, pickStrings } from "@/lib/i18n/strings";
import { getSourceById } from "@/lib/content/loader";
import { LazyIsland } from "@/components/islands/LazyIsland";
import { NAVARASA_KEYS } from "@/lib/i18n/islandKeys";
import { NavarasaResting } from "@/components/islands/RestingStates";
import { DraftNotice } from "@/components/ui/DraftNotice";
import { createRoomMetadata } from "@/lib/seo/site";

const NAVARASA_SOURCE_IDS = ["natya-shastra-ghosh", "abhinavabharati"] as const;

export const generateMetadata = createRoomMetadata({
  route: "/navarasa",
  title: (s) => s.navarasaTitle,
  socialAlt: (s) => s.navNavarasa,
});

export default async function NavarasaPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: raw } = await params;
  const locale = normalizeLocale(raw);
  const strings = getStrings(locale);
  const sources = NAVARASA_SOURCE_IDS.map((id) => getSourceById(id)).filter((s): s is NonNullable<typeof s> =>
    Boolean(s),
  );

  return (
    <section className="bg-canvas px-4 pb-16 pt-28 text-fg sm:px-6 lg:pb-20 lg:pt-32">
      <div className="mx-auto max-w-7xl">
        <header className="mb-8 border-b border-line pb-6">
          <h1 className="hero-title display-serif text-4xl sm:text-6xl text-fg" lang={locale}>
            {strings.navarasaTitle}
          </h1>
          <p className="mt-2 text-sm text-fg-muted" lang={locale}>
            {strings.navarasaHint}
          </p>
        </header>

        {/* The navarasa text has no status field yet, so it is shown as a draft (spec v11 8.4). */}
        <DraftNotice locale={locale} />

        <LazyIsland island="navarasa" locale={locale} strings={pickStrings(strings, NAVARASA_KEYS)}>
          <NavarasaResting locale={locale} strings={strings} />
        </LazyIsland>

        <section className="mt-14 border-t border-line pt-8">
          <h2 className="mono-label mb-4 text-accent" lang={locale}>
            {strings.dossierSources}
          </h2>
          <ul className="grid gap-3 sm:grid-cols-2">
            {sources.map((src) => (
              <li key={src.id} lang="en" className="rounded border border-line bg-surface p-4 text-sm">
                <p className="mono-label text-xs text-accent-strong">
                  {src.tier} · {src.publisher}
                  {src.year ? ` (${src.year})` : ""}
                </p>
                <p className="mt-1 font-serif text-lg text-fg" data-source-link="">
                  {src.title}
                </p>
                {src.author ? <p className="mt-0.5 text-xs text-fg-muted">{src.author}</p> : null}
              </li>
            ))}
          </ul>
        </section>
      </div>
    </section>
  );
}
