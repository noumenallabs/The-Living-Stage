import type { Metadata } from "next";
import { pageTitle } from "@/lib/i18n/pageTitle";
import Link from "next/link";
import { LOCALES, getStrings, normalizeLocale } from "@/lib/i18n/strings";
import { loadAllMudras, loadAllStudies, loadAllTraditions } from "@/lib/content/loader";
import { NAVARASA_CATALOG } from "@/lib/navarasa/catalog";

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
  return { title: pageTitle(strings.searchTitle, strings) };
}

export default async function SearchPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale: raw } = await params;
  const locale = normalizeLocale(raw);
  const strings = getStrings(locale);
  const traditions = loadAllTraditions();
  const mudras = loadAllMudras();
  const studies = loadAllStudies().filter((s) => !s.id.startsWith("fixture-"));

  return (
    <section className="surface-paper px-4 pb-16 pt-28 sm:px-6 lg:pb-20 lg:pt-32">
      <div className="mx-auto flex max-w-6xl flex-col gap-12">
        <header className="border-b border-[var(--color-line-paper)] pb-6">
          <p className="mono-label text-[var(--color-vermilion)]" lang={locale}>
            {strings.navSearch}
          </p>
          <h1 className="hero-title display-serif mt-2 text-4xl sm:text-6xl text-[var(--color-ink)]" lang={locale}>
            {strings.searchTitle}
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-[var(--color-body)]" lang={locale}>
            {strings.searchSubtitle}
          </p>
        </header>

        <section className="flex flex-col gap-3">
          <h2 className="mono-label text-[var(--color-indigo)]" lang={locale}>
            {strings.actTwoTitle}
          </h2>
          <div className="flex flex-wrap gap-2">
            {traditions.map((tr) => (
              <Link
                key={tr.id}
                href={`/${locale}/traditions/${tr.id}/`}
                className="hairline-btn-paper text-sm"
                lang={locale}
              >
                {tr.name[locale]} · {tr.region[locale]}
              </Link>
            ))}
          </div>
        </section>

        <section className="flex flex-col gap-3">
          <h2 className="mono-label text-[var(--color-indigo)]" lang={locale}>
            {strings.actFourTitle}
          </h2>
          <div className="flex flex-wrap gap-2">
            {studies.map((st) => (
              <Link
                key={st.id}
                href={`/${locale}/theatre/?study=${st.id}`}
                className="hairline-btn-paper text-sm"
                lang={locale}
              >
                {st.item.name[locale]}
              </Link>
            ))}
          </div>
        </section>

        <section className="flex flex-col gap-3">
          <h2 className="mono-label text-[var(--color-indigo)]" lang={locale}>
            {strings.navMudras}
          </h2>
          <div className="flex flex-wrap gap-2">
            {mudras.map((m) => (
              <Link
                key={m.id}
                href={`/${locale}/mudras/#mudra-${m.id}`}
                className="hairline-btn-paper text-sm"
                lang={locale}
              >
                {m.name[locale]}
              </Link>
            ))}
          </div>
        </section>

        <section className="flex flex-col gap-3">
          <h2 className="mono-label text-[var(--color-indigo)]" lang={locale}>
            {strings.navNavarasa}
          </h2>
          <div className="flex flex-wrap gap-2">
            {NAVARASA_CATALOG.map((r) => (
              <Link
                key={r.id}
                href={`/${locale}/navarasa/`}
                className="hairline-btn-paper text-sm"
                lang={locale}
              >
                0{r.index} · {r.name[locale]}
              </Link>
            ))}
          </div>
        </section>
      </div>
    </section>
  );
}
