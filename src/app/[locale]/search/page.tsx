import type { Metadata } from "next";
import Link from "next/link";
import { LOCALES, getStrings, normalizeLocale, pickStrings } from "@/lib/i18n/strings";
import { pageTitle } from "@/lib/i18n/pageTitle";
import { loadAllTraditions } from "@/lib/content/loader";
import { SearchExplorer } from "@/components/islands/SearchExplorer";
import { SEARCH_EXPLORER_KEYS } from "@/lib/i18n/islandKeys";
import { roomAlternates, roomSocial } from "@/lib/seo/site";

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
  return {
    title: pageTitle(strings.searchTitle, strings),
    alternates: roomAlternates(locale, "/search"),
    ...roomSocial(locale, "/search", strings.navSearch),
  };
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
  const traditionOptions = traditions.map((t) => ({ id: t.id, label: t.name[locale] }));

  const rooms = [
    { href: `/${locale}/atlas/`, label: strings.navAtlas },
    { href: `/${locale}/mudras/`, label: strings.navMudras },
    { href: `/${locale}/navarasa/`, label: strings.navNavarasa },
    { href: `/${locale}/theatre/`, label: strings.navStudy },
    { href: `/${locale}/tala/`, label: strings.navTala },
    { href: `/${locale}/archive/`, label: strings.navArchive },
  ];

  return (
    <section className="surface-paper px-4 pb-16 pt-28 sm:px-6 lg:pb-20 lg:pt-32">
      <div className="mx-auto flex max-w-5xl flex-col gap-10">
        <header className="border-b border-[var(--color-line-paper)] pb-6">
          <h1 className="hero-title display-serif text-4xl sm:text-6xl text-[var(--color-ink)]" lang={locale}>
            {strings.searchTitle}
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-[var(--color-body)]" lang={locale}>
            {strings.searchPlaceholder}
          </p>
        </header>

        <SearchExplorer
          locale={locale}
          strings={pickStrings(strings, SEARCH_EXPLORER_KEYS)}
          traditions={traditionOptions}
        />

        <noscript>
          <p className="text-sm text-[var(--color-body)]" lang={locale}>
            {strings.searchNoJsHint}
          </p>
        </noscript>

        <section className="flex flex-col gap-4 border-t border-[var(--color-line-paper)] pt-8">
          <h2 className="mono-label text-[var(--color-indigo)]" lang={locale}>
            {strings.navForms}
          </h2>
          <div className="flex flex-wrap gap-2">
            {rooms.map((r) => (
              <Link key={r.href} href={r.href} className="hairline-btn-paper text-xs" lang={locale}>
                {r.label}
              </Link>
            ))}
            {traditions.map((t) => (
              <Link
                key={t.id}
                href={`/${locale}/traditions/${t.id}/`}
                className="hairline-btn-paper text-xs"
                lang={locale}
              >
                {t.name[locale]}
              </Link>
            ))}
          </div>
        </section>
      </div>
    </section>
  );
}
