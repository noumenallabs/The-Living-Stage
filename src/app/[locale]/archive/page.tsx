import type { Metadata } from "next";
import { pageTitle } from "@/lib/i18n/pageTitle";
import { getStrings, normalizeLocale } from "@/lib/i18n/strings";
import {
  loadAllCorrections,
  loadAllLicences,
  loadAllSources,
} from "@/lib/content/loader";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale: raw } = await params;
  const locale = normalizeLocale(raw);
  const strings = getStrings(locale);
  return { title: pageTitle(strings.archiveTitle, strings) };
}

export default async function ArchivePage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale: raw } = await params;
  const locale = normalizeLocale(raw);
  const strings = getStrings(locale);

  const licences = loadAllLicences();
  const sources = loadAllSources();
  const corrections = loadAllCorrections();

  return (
    <section className="surface-paper px-4 pb-16 pt-28 sm:px-6 lg:pb-20 lg:pt-32">
      <div className="mx-auto flex max-w-5xl flex-col gap-12">
        <header className="border-b border-[var(--color-line-paper)] pb-6">
          <h1 className="hero-title display-serif text-4xl sm:text-6xl text-[var(--color-ink)]" lang={locale}>
            {strings.archiveTitle}
          </h1>
        </header>

        <section className="flex flex-col gap-4">
          <h2 className="mono-label text-[var(--color-vermilion)]" lang={locale}>
            {strings.archiveLicences}
          </h2>
          <ul className="flex flex-col gap-3">
            {licences.map((lic) => (
              <li
                key={lic.id}
                className="rounded border border-[var(--color-line-paper)] bg-[var(--color-paper-soft)] p-4 text-sm text-[var(--color-body)]"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="font-semibold text-[var(--color-ink)]" lang="en">
                    {lic.licensor}
                  </p>
                  <span className="mono-label text-xs text-[var(--color-vermilion)]" lang={locale}>
                    {lic.state === "revoked" ? strings.licenceRevoked : strings.licenceActive}
                  </span>
                </div>
                <p className="mt-1 text-xs text-[var(--color-indigo)]" lang="en">
                  {lic.id} · {lic.consentDocId}
                </p>
              </li>
            ))}
          </ul>
        </section>

        <section className="flex flex-col gap-4">
          <h2 className="mono-label text-[var(--color-indigo)]" lang={locale}>
            {strings.archiveSources}
          </h2>
          <ul className="flex flex-col gap-3">
            {sources.map((src) => {
              const meta = [src.author, src.publisher, src.year ? String(src.year) : undefined]
                .filter(Boolean)
                .join(" · ");
              return (
                <li
                  key={src.id}
                  lang="en"
                  className="rounded border border-[var(--color-line-paper)] bg-[var(--color-paper-soft)] p-4 text-sm text-[var(--color-body)]"
                >
                  <p className="mono-label text-xs text-[var(--color-indigo)]">
                    {src.tier} · {meta}
                  </p>
                  {src.url ? (
                    <a
                      href={src.url}
                      target="_blank"
                      rel="noreferrer"
                      data-source-link=""
                      className="touch-target mt-1 inline-flex items-center font-medium text-[var(--color-indigo)] underline underline-offset-4"
                    >
                      {src.title}
                    </a>
                  ) : (
                    <p className="mt-1 font-medium text-[var(--color-ink)]" data-source-link="">
                      {src.title}
                    </p>
                  )}
                </li>
              );
            })}
          </ul>
        </section>

        <section className="flex flex-col gap-4">
          <h2 className="mono-label text-[var(--color-indigo)]" lang={locale}>
            {strings.archiveCorrections}
          </h2>
          <ul className="flex flex-col gap-3">
            {corrections.map((c, idx) => (
              <li
                key={`${c.date}-${idx}`}
                lang="en"
                className="rounded border border-[var(--color-line-paper)] bg-[var(--color-paper-soft)] p-4 text-sm text-[var(--color-body)]"
              >
                <p className="mono-label text-xs text-[var(--color-vermilion)]">
                  {c.date} · {c.target}
                </p>
                <p className="mt-1 font-medium text-[var(--color-ink)]">{c.change}</p>
                <p className="mt-1">{c.reason}</p>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </section>
  );
}
