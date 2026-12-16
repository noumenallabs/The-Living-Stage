import type { Metadata } from "next";
import { getStrings, normalizeLocale, pickStrings } from "@/lib/i18n/strings";
import { pageTitle } from "@/lib/i18n/pageTitle";
import { getSourceById } from "@/lib/content/loader";
import { LazyIsland } from "@/components/islands/LazyIsland";
import { NAVARASA_KEYS } from "@/lib/i18n/islandKeys";
import { NavarasaResting } from "@/components/islands/RestingStates";
import { DraftNotice } from "@/components/ui/DraftNotice";
import { roomAlternates, roomSocial } from "@/lib/seo/site";

const NAVARASA_SOURCE_IDS = ["natya-shastra-ghosh", "abhinavabharati"] as const;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale: raw } = await params;
  const locale = normalizeLocale(raw);
  const strings = getStrings(locale);
  return {
    title: pageTitle(strings.navarasaTitle, strings),
    alternates: roomAlternates(locale, "/navarasa"),
    ...roomSocial(locale, "/navarasa", strings.navNavarasa),
  };
}

export default async function NavarasaPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale: raw } = await params;
  const locale = normalizeLocale(raw);
  const strings = getStrings(locale);
  const sources = NAVARASA_SOURCE_IDS
    .map((id) => getSourceById(id))
    .filter((s): s is NonNullable<typeof s> => Boolean(s));

  return (
    <section className="surface-stage px-4 pb-16 pt-28 sm:px-6 lg:pb-20 lg:pt-32">
      <div className="mx-auto max-w-7xl">
        <header className="mb-8 border-b border-[var(--color-line-stage)] pb-6">
          <h1 className="hero-title display-serif text-4xl sm:text-6xl text-[var(--color-paper)]" lang={locale}>
            {strings.navarasaTitle}
          </h1>
          <p className="mt-2 text-sm text-[var(--color-paper)]/80" lang={locale}>
            {strings.navarasaHint}
          </p>
        </header>

        {/* The navarasa text has no status field yet, so it is shown as a draft (spec v11 8.4). */}
        <DraftNotice locale={locale} />

        <LazyIsland island="navarasa" locale={locale} strings={pickStrings(strings, NAVARASA_KEYS)}>
          <NavarasaResting locale={locale} strings={strings} />
        </LazyIsland>

        <section className="mt-14 border-t border-[var(--color-line-stage)] pt-8">
          <h2 className="mono-label mb-4 text-[var(--color-gold)]" lang={locale}>
            {strings.dossierSources}
          </h2>
          <ul className="grid gap-3 sm:grid-cols-2">
            {sources.map((src) => (
              <li
                key={src.id}
                lang="en"
                className="rounded border border-[var(--color-line-stage)] bg-[var(--color-stage-elevated)] p-4 text-sm"
              >
                <p className="mono-label text-xs text-[var(--color-gold-bright)]">
                  {src.tier} · {src.publisher}{src.year ? ` (${src.year})` : ""}
                </p>
                <p className="mt-1 font-serif text-lg text-[var(--color-paper)]" data-source-link="">
                  {src.title}
                </p>
                {src.author ? (
                  <p className="mt-0.5 text-xs text-[var(--color-paper)]/75">{src.author}</p>
                ) : null}
              </li>
            ))}
          </ul>
        </section>
      </div>
    </section>
  );
}
