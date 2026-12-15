import type { Metadata } from "next";
import Link from "next/link";
import { pageTitle } from "@/lib/i18n/pageTitle";
import { notFound } from "next/navigation";
import { getStrings, normalizeLocale } from "@/lib/i18n/strings";
import { loadTraditionById } from "@/lib/content/loader";
import { roomAlternates } from "@/lib/seo/site";

// Spec v11 §4.4: the Kuchipudi room lives at /traditions/kuchipudi/. This page is a short link to it.
export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale: raw } = await params;
  const locale = normalizeLocale(raw);
  const strings = getStrings(locale);
  return {
    title: pageTitle(loadTraditionById("kuchipudi")?.name[locale], strings),
    // A short link: the Kuchipudi room carries the canonical address and both language alternates.
    alternates: roomAlternates(locale, "/traditions/kuchipudi"),
  };
}

export default async function KuchipudiPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale: raw } = await params;
  const locale = normalizeLocale(raw);
  const strings = getStrings(locale);
  const tradition = loadTraditionById("kuchipudi");
  if (!tradition) notFound();

  return (
    <section className="surface-stage px-4 pb-16 pt-28 sm:px-6 lg:pb-20 lg:pt-32">
      <div className="mx-auto flex max-w-3xl flex-col gap-6">
        <h1 className="hero-title display-serif text-4xl sm:text-6xl text-[var(--color-paper)]" lang={locale}>
          {tradition.name[locale]}
        </h1>
        <p className="text-lg text-[var(--color-paper)]/90" lang={locale}>
          {strings.kuchipudiShortLink}
        </p>
        <Link href={`/${locale}/traditions/kuchipudi/`} className="stage-trigger w-fit" lang={locale}>
          {strings.openTradition} <span aria-hidden="true">→</span>
        </Link>
      </div>
    </section>
  );
}
