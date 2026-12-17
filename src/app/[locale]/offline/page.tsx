import type { Metadata } from "next";
import Link from "next/link";
import { getStrings, normalizeLocale } from "@/lib/i18n/strings";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale: raw } = await params;
  const locale = normalizeLocale(raw);
  const strings = getStrings(locale);
  return {
    title: `${strings.offlineTitle} — ${strings.siteTitle}`,
    robots: { index: false, follow: true },
  };
}

export default async function OfflinePage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: raw } = await params;
  const locale = normalizeLocale(raw);
  const strings = getStrings(locale);

  return (
    <section className="surface-canvas flex min-h-[70svh] flex-col items-center justify-center px-6 py-24 sm:px-12">
      <div className="mx-auto flex w-full max-w-xl flex-col items-center gap-6 text-center" lang={locale}>
        <h1 className="hero-title display-serif text-3xl text-fg sm:text-5xl">{strings.offlineTitle}</h1>
        <p className="max-w-md text-base leading-relaxed text-fg-muted">{strings.offlineBody}</p>
        <div className="pt-2">
          <Link
            href={`/${locale}/`}
            lang={locale}
            className="touch-target mono-label inline-flex items-center gap-3 border border-line-strong px-5 py-2.5 text-accent-strong hover:bg-accent-wash"
          >
            {strings.notFoundHome} <span aria-hidden="true">→</span>
          </Link>
        </div>
      </div>
    </section>
  );
}
