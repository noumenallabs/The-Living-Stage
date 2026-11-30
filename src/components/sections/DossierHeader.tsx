import Link from "next/link";
import type { Locale, UiStrings } from "@/lib/i18n/strings";
import type { TTradition } from "@/lib/content/loader";

interface DossierHeaderProps {
  locale: Locale;
  otherLocale: Locale;
  strings: UiStrings;
  tradition: TTradition;
}

export function DossierHeader({ locale, otherLocale, strings, tradition }: DossierHeaderProps) {
  const isPublished = tradition.status === "published";
  return (
    <header className="flex flex-col gap-5 border-b border-[var(--color-line-paper)] pb-10">
      <div className="flex flex-wrap items-center gap-3">
        <p lang={locale} className="mono-label text-[var(--color-vermilion)]">
          {tradition.region[locale]}
        </p>
        <span
          lang={locale}
          className="mono-label border border-[var(--color-line-paper)] px-2 py-0.5 text-[0.66rem] text-[var(--color-indigo)]"
        >
          {isPublished ? strings.statusPublished : strings.statusDraft}
        </span>
      </div>
      <h1
        lang={locale}
        className="hero-title display-serif text-[clamp(3rem,9vw,7.5rem)] leading-[0.95] text-[var(--color-ink)]"
      >
        {tradition.name[locale]}
      </h1>
      <p
        lang={otherLocale}
        className="display-serif text-[clamp(1.25rem,2.6vw,2rem)] italic text-[var(--color-indigo)]"
      >
        {tradition.name[otherLocale]}
      </p>
      <div className="flex flex-wrap gap-3">
        <Link href={`/${locale}/theatre/?study=${tradition.id}`} className="hairline-btn-paper text-sm font-medium" lang={locale}>
          {strings.heroCtaSecondary}
        </Link>
        <Link href={`/${locale}/mudras/`} className="hairline-btn-paper text-sm" lang={locale}>
          {strings.navMudras}
        </Link>
      </div>
    </header>
  );
}
