import type { Metadata } from "next";
import { getStrings, normalizeLocale, pickStrings } from "@/lib/i18n/strings";
import { pageTitle } from "@/lib/i18n/pageTitle";
import { LazyIsland } from "@/components/islands/LazyIsland";
import { TALA_MANDALA_KEYS } from "@/lib/i18n/islandKeys";
import { TalaResting } from "@/components/islands/RestingStates";
import { roomAlternates, roomSocial } from "@/lib/seo/site";

// Spec v11 1.1, 3.4: the tala room is the tala instrument on its own route. The instrument is labelled synthesized and
// has a mute control (both inside TalaMandala); the sam, tali and khali explanation below is static text.

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale: raw } = await params;
  const locale = normalizeLocale(raw);
  const strings = getStrings(locale);
  return {
    title: pageTitle(strings.navTala, strings),
    alternates: roomAlternates(locale, "/tala"),
    ...roomSocial(locale, "/tala", strings.navTala),
  };
}

export default async function TalaPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale: raw } = await params;
  const locale = normalizeLocale(raw);
  const strings = getStrings(locale);

  const terms = [
    { term: strings.samLabel, text: strings.talaSamExplain },
    { term: strings.taliLabel, text: strings.talaTaliExplain },
    { term: strings.khaliLabel, text: strings.talaKhaliExplain },
  ];

  return (
    <section className="surface-stage px-4 pb-16 pt-28 sm:px-6 lg:pb-20 lg:pt-32">
      <div className="mx-auto flex max-w-6xl flex-col gap-12">
        <header className="flex flex-col gap-4 border-b border-[var(--color-line-stage)] pb-6">
          <h1 className="hero-title display-serif text-4xl sm:text-6xl text-[var(--color-paper)]" lang={locale}>
            {strings.talaRoomTitle}
          </h1>
          <p className="max-w-2xl text-base text-[var(--color-paper)]/85" lang={locale}>
            {strings.talaRoomIntro}
          </p>
        </header>

        <LazyIsland island="tala" locale={locale} strings={pickStrings(strings, TALA_MANDALA_KEYS)}>
          <TalaResting locale={locale} strings={strings} />
        </LazyIsland>

        <section aria-labelledby="tala-terms" className="flex flex-col gap-6 border-t border-[var(--color-line-stage)] pt-8">
          <h2 id="tala-terms" className="mono-label text-[var(--color-gold)]" lang={locale}>
            {strings.talaExplainTitle}
          </h2>
          <dl className="grid gap-6 sm:grid-cols-3">
            {terms.map((item) => (
              <div key={item.term} className="flex flex-col gap-2">
                <dt className="display-serif text-2xl text-[var(--color-paper)]" lang={locale}>
                  {item.term}
                </dt>
                <dd className="text-sm text-[var(--color-paper)]/85" lang={locale}>
                  {item.text}
                </dd>
              </div>
            ))}
          </dl>
        </section>
      </div>
    </section>
  );
}
