import { getStrings, normalizeLocale } from "@/lib/i18n/strings";
import { NavarasaChamber } from "@/components/islands/NavarasaChamber";

export default async function NavarasaPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale: raw } = await params;
  const locale = normalizeLocale(raw);
  const strings = getStrings(locale);

  return (
    <section className="surface-stage px-4 pb-16 pt-24 sm:px-6 lg:pb-20 lg:pt-28">
      <div className="mx-auto max-w-7xl">
        <header className="mb-8 border-b border-[var(--color-line-stage)] pb-6">
          <h1 className="hero-title display-serif text-4xl sm:text-6xl text-[var(--color-paper)]" lang={locale}>
            {strings.navarasaTitle}
          </h1>
          <p className="mt-2 text-sm text-[var(--color-paper)]/80" lang={locale}>
            {strings.navarasaHint}
          </p>
        </header>

        <NavarasaChamber locale={locale} strings={strings} />
      </div>
    </section>
  );
}
