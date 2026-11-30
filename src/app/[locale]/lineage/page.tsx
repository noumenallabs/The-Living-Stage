import type { Metadata } from "next";
import { pageTitle } from "@/lib/i18n/pageTitle";
import Link from "next/link";
import { LOCALES, getStrings, normalizeLocale } from "@/lib/i18n/strings";
import { buildSourceIndex } from "@/lib/content/dossier";
import { loadAllPeople, loadAllTraditions, resolveClaim } from "@/lib/content/loader";
import { CitationMarks } from "@/components/ui/CitationMarks";
import { ConfidenceBadge } from "@/components/ui/ConfidenceBadge";
import { SourceList } from "@/components/ui/SourceList";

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
  return { title: pageTitle(strings.lineageTitle, strings) };
}

export default async function LineagePage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale: raw } = await params;
  const locale = normalizeLocale(raw);
  const strings = getStrings(locale);
  const people = loadAllPeople();
  const traditions = loadAllTraditions();

  const claimIds = [
    ...people.flatMap((p) => p.lineage.map((e) => e.claimId)),
    ...traditions.flatMap((t) => t.lineage),
  ];
  const { sources, index } = buildSourceIndex(claimIds);

  return (
    <section className="surface-paper px-4 pb-16 pt-28 sm:px-6 lg:pb-20 lg:pt-32">
      <div className="mx-auto flex max-w-5xl flex-col gap-12">
        <header className="border-b border-[var(--color-line-paper)] pb-6">
          <p className="mono-label text-[var(--color-vermilion)]" lang={locale}>
            {strings.navLineage}
          </p>
          <h1 className="hero-title display-serif mt-2 text-4xl sm:text-6xl text-[var(--color-ink)]" lang={locale}>
            {strings.lineageTitle}
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-[var(--color-body)]" lang={locale}>
            {strings.lineageSubtitle}
          </p>
        </header>

        <section className="flex flex-col gap-4">
          <h2 className="mono-label text-[var(--color-indigo)]" lang={locale}>
            {strings.lineageMastersHeading}
          </h2>
          <ul className="grid gap-4 sm:grid-cols-2">
            {people.map((person) => (
              <li
                key={person.id}
                className="rounded border border-[var(--color-line-paper)] bg-[var(--color-paper-soft)] p-5"
              >
                <p className="display-serif text-2xl text-[var(--color-ink)]" lang={locale}>
                  {person.name[locale]}
                </p>
                <p className="mono-label mt-1 text-xs text-[var(--color-vermilion)]">{person.role}</p>
              </li>
            ))}
          </ul>
        </section>

        <section className="flex flex-col gap-6">
          {traditions.map((tr) => (
            <article
              key={tr.id}
              className="border-b border-[var(--color-line-paper)] pb-6"
            >
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h2 className="display-serif text-2xl text-[var(--color-ink)]" lang={locale}>
                  {tr.name[locale]}
                </h2>
                <Link
                  href={`/${locale}/traditions/${tr.id}/`}
                  className="hairline-btn-paper text-xs"
                  lang={locale}
                >
                  {strings.openTradition}
                </Link>
              </div>
              <div className="mt-3 flex flex-col gap-3">
                {tr.lineage.map((cid) => {
                  const claim = resolveClaim(cid);
                  if (!claim) return null;
                  return (
                    <div key={cid} className="flex flex-col gap-1 text-sm text-[var(--color-body)]">
                      <p lang={locale}>
                        {claim.text[locale]}
                        <CitationMarks citations={claim.citations} index={index} />
                      </p>
                      <div>
                        <ConfidenceBadge confidence={claim.confidence} />
                      </div>
                    </div>
                  );
                })}
              </div>
            </article>
          ))}
        </section>

        <section className="border-t border-[var(--color-line-paper)] pt-8">
          <h2 className="mono-label mb-4 text-[var(--color-indigo)]" lang={locale}>
            {strings.dossierSources}
          </h2>
          <SourceList entries={sources} />
        </section>
      </div>
    </section>
  );
}
