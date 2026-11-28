import Link from "next/link";
import type { Locale, UiStrings } from "@/lib/i18n/strings";
import {
  collectSourcesForClaimIds,
  resolveClaim,
  type TTradition,
} from "@/lib/content/loader";
import { IndiaOriginMap } from "./IndiaOriginMap";

interface TraditionDossierProps {
  locale: Locale;
  strings: UiStrings;
  tradition: TTradition;
}

export function TraditionDossier({ locale, strings, tradition }: TraditionDossierProps) {
  const sections = [
    { key: "overview", title: strings.dossierOverview, ids: tradition.overview },
    { key: "texts", title: strings.dossierTexts, ids: tradition.texts },
    { key: "instruments", title: strings.dossierInstruments, ids: tradition.instruments },
    { key: "repertoire", title: strings.dossierRepertoire, ids: tradition.repertoire },
    { key: "lineage", title: strings.dossierLineage, ids: tradition.lineage },
  ];

  const allClaimIds = sections.flatMap((s) => s.ids);
  const sources = collectSourcesForClaimIds(allClaimIds);

  return (
    <article className="surface-paper px-4 pb-16 pt-24 sm:px-6 lg:pb-20 lg:pt-28">
      <div className="mx-auto max-w-6xl">
        <header className="mb-10 border-b border-[var(--color-line-paper)] pb-8">
          <p className="mono-label text-[var(--color-vermilion)]" lang={locale}>
            {tradition.region[locale]} ·{" "}
            {tradition.status === "published" ? strings.statusPublished : strings.statusDraft}
          </p>
          <h1 className="hero-title display-serif mt-2 text-4xl sm:text-6xl text-[var(--color-ink)]" lang={locale}>
            {tradition.name[locale]}
          </h1>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link
              href={`/${locale}/study/fixture-active/`}
              className="hairline-btn-paper text-sm font-medium"
              lang={locale}
            >
              {strings.heroCtaSecondary}
            </Link>
            <Link
              href={`/${locale}/mudras/`}
              className="hairline-btn-paper text-sm"
              lang={locale}
            >
              {strings.navMudras}
            </Link>
          </div>
        </header>

        <div className="grid gap-10 lg:grid-cols-12">
          <div className="flex flex-col gap-8 lg:col-span-8">
            {sections.map((sec) => (
              <section key={sec.key} className="flex flex-col gap-3">
                <h2 className="mono-label text-[var(--color-indigo)]" lang={locale}>
                  {sec.title}
                </h2>
                <ul className="flex flex-col gap-3">
                  {sec.ids.map((cid) => {
                    const claim = resolveClaim(cid);
                    if (!claim) return null;
                    return (
                      <li
                        key={cid}
                        className="rounded border border-[var(--color-line-paper)] bg-[var(--color-paper-soft)] p-4"
                      >
                        <p className="text-base text-[var(--color-body)]" lang={locale}>
                          {claim.text[locale]}
                        </p>
                        <p className="mono-label mt-2 text-xs text-[var(--color-indigo)]">
                          {claim.confidence} · {claim.citations.map((c) => c.locator).join("; ")}
                        </p>
                      </li>
                    );
                  })}
                </ul>
              </section>
            ))}

            <section className="border-t border-[var(--color-line-paper)] pt-6">
              <h2 className="mono-label mb-3 text-[var(--color-indigo)]" lang={locale}>
                {strings.dossierSources}
              </h2>
              <ul className="flex flex-col gap-2 text-sm">
                {sources.map((src) => (
                  <li key={src.id}>
                    {src.url ? (
                      <a
                        href={src.url}
                        target="_blank"
                        rel="noreferrer"
                        data-source-link=""
                        className="touch-target inline-flex items-center text-[var(--color-indigo)] underline"
                      >
                        {src.title} — {src.publisher} ({src.tier})
                      </a>
                    ) : (
                      <span data-source-link="" className="text-[var(--color-body)]">
                        {src.title} — {src.publisher} ({src.tier})
                      </span>
                    )}
                  </li>
                ))}
              </ul>
            </section>
          </div>

          <aside className="rounded border border-[var(--color-line-paper)] bg-[var(--color-paper-soft)] p-6 text-[var(--color-indigo)] lg:col-span-4">
            <IndiaOriginMap locale={locale} activeTraditionId={tradition.id} />
          </aside>
        </div>
      </div>
    </article>
  );
}
