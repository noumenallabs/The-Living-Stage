import type { Metadata } from "next";
import { pageTitle } from "@/lib/i18n/pageTitle";
import Link from "next/link";
import { LOCALES, getStrings, normalizeLocale } from "@/lib/i18n/strings";
import { loadAllStudies, loadAllTraditions } from "@/lib/content/loader";
import { formatTimecode } from "@/lib/theatre/cueEngine";

export function generateStaticParams() {
  return LOCALES.map((locale) => ({ locale }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale: raw } = await params;
  const locale = normalizeLocale(raw);
  const strings = getStrings(locale);
  return { title: pageTitle(strings.songbookTitle, strings) };
}

export default async function SongbookPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale: raw } = await params;
  const locale = normalizeLocale(raw);
  const strings = getStrings(locale);
  const traditions = new Map(loadAllTraditions().map((t) => [t.id, t]));
  const studies = loadAllStudies().filter((s) => !s.id.startsWith("fixture-"));

  return (
    <section className="surface-stage px-4 pb-16 pt-28 sm:px-6 lg:pb-20 lg:pt-32">
      <div className="mx-auto flex max-w-5xl flex-col gap-10">
        <header className="border-b border-[var(--color-line-stage)] pb-6">
          <p className="mono-label text-[var(--color-gold)]" lang={locale}>
            {strings.navSongbook}
          </p>
          <h1 className="hero-title display-serif mt-2 text-4xl sm:text-6xl text-[var(--color-paper)]" lang={locale}>
            {strings.songbookTitle}
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-[var(--color-paper)]/80" lang={locale}>
            {strings.songbookSubtitle}
          </p>
        </header>

        <div className="flex flex-col gap-8">
          {studies.map((study) => {
            const tr = traditions.get(study.tradition);
            const lyrics = study.annotations.filter((a) => a.layer === "lyric");
            return (
              <article
                key={study.id}
                className="rounded border border-[var(--color-line-stage)] bg-[var(--color-stage-elevated)] p-6"
              >
                <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-[var(--color-line-stage)] pb-4">
                  <div>
                    <p className="mono-label text-xs text-[var(--color-gold)]" lang={locale}>
                      {tr?.name[locale] ?? study.tradition}
                      {study.item.raga ? ` · ${study.item.raga}` : ""}
                    </p>
                    <h2 className="display-serif mt-1 text-2xl sm:text-3xl text-[var(--color-paper)]" lang={locale}>
                      {study.item.name[locale]}
                    </h2>
                    {study.item.composer ? (
                      <p className="mt-0.5 text-xs text-[var(--color-paper)]/75">{study.item.composer}</p>
                    ) : null}
                  </div>
                  <Link
                    href={`/${locale}/theatre/?study=${study.id}`}
                    className="hairline-btn text-xs text-[var(--color-gold-bright)]"
                    lang={locale}
                  >
                    {strings.heroCtaSecondary}
                  </Link>
                </div>

                <ul className="mt-4 flex flex-col gap-4">
                  {lyrics.map((line) => {
                    if (line.layer !== "lyric") return null;
                    return (
                      <li
                        key={line.id}
                        className="flex flex-col justify-between gap-3 border-l-2 border-[var(--color-gold)] pl-4 sm:flex-row sm:items-center"
                      >
                        <div className="flex flex-col gap-1">
                          <p className="text-base text-[var(--color-gold-bright)]" lang="te">
                            {line.te}
                          </p>
                          <p lang="und-Latn" translate="no" className="theatre-iast text-sm text-[var(--color-paper)]/80">{line.iast}</p>
                          <p className="text-sm text-[var(--color-paper)]/90" lang="en">
                            {line.en}
                          </p>
                        </div>
                        <Link
                          href={`/${locale}/theatre/?study=${study.id}&t=${line.startMs}`}
                          className="hairline-btn shrink-0 text-xs"
                          lang={locale}
                        >
                          {strings.jumpToCue} ({formatTimecode(line.startMs)})
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
