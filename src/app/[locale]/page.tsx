import Link from "next/link";
import { LOCALES, getStrings, normalizeLocale } from "@/lib/i18n/strings";
import {
  getMediaById,
  loadAllMudras,
  loadAllTraditions,
  type TMedia,
} from "@/lib/content/loader";
import { EightWorldsSection } from "@/components/sections/EightWorldsSection";
import { MudraConstellationSection } from "@/components/sections/MudraConstellationSection";
import { TalaMandala } from "@/components/islands/TalaMandala";

export function generateStaticParams() {
  return LOCALES.map((locale) => ({ locale }));
}

export default async function HomePage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale: raw } = await params;
  const locale = normalizeLocale(raw);
  const strings = getStrings(locale);

  const traditions = loadAllTraditions();
  const mudras = loadAllMudras();
  const heroDesktop = getMediaById("hero-desktop");
  const heroMobile = getMediaById("hero-mobile");
  const patakaPhoto = getMediaById("pataka-photo");
  const theatrePlate = getMediaById("stage-theatre");

  const mediaByTradition: Record<string, TMedia | undefined> = {};
  for (const tr of traditions) {
    mediaByTradition[tr.id] = getMediaById(`plate-${tr.id}`);
  }

  return (
    <>
      <section className="hero-runway" data-hero-runway="">
        <div className="hero-proscenium">
          {heroDesktop ? (
            <figure className="hero-backdrop-figure">
              <picture>
                {heroMobile ? (
                  <source media="(max-width: 959px)" srcSet={`/${heroMobile.path}`} />
                ) : null}
                <img
                  src={`/${heroDesktop.path}`}
                  alt={heroDesktop.alt[locale]}
                  data-origin={heroDesktop.origin}
                  width={heroDesktop.width ?? 1600}
                  height={heroDesktop.height ?? 900}
                  fetchPriority="high"
                  className="hero-backdrop-img"
                />
              </picture>
              <figcaption
                data-concept-label=""
                className="concept-badge absolute bottom-5 right-5 z-10"
                lang={locale}
              >
                {strings.conceptPlateCaption}
              </figcaption>
            </figure>
          ) : null}

          <div className="hero-scrim" />

          <div className="relative z-10 mx-auto flex w-full max-w-[1440px] flex-col gap-6 px-6 pb-16 pt-28 sm:px-12 lg:px-16 lg:pb-20">
            <p className="mono-label text-[var(--color-gold)]" lang={locale}>
              {strings.heroEyebrow}
            </p>

            <h1 className="hero-title hero-monumental max-w-4xl text-[var(--color-paper)]" lang={locale}>
              <span className="hero-split-1">{strings.siteTitle}</span>
              <span className="hero-monumental-italic">{strings.heroTitle}</span>
            </h1>

            <p className="display-serif max-w-xl text-xl italic text-[var(--color-paper)]/80 sm:text-2xl" lang={locale}>
              {strings.heroSubtitle}
            </p>

            <div className="flex flex-wrap items-center gap-8 border-t border-[var(--color-line-stage)] pt-6 lg:max-w-xl">
              <Link href={`/${locale}/kuchipudi/`} className="stage-trigger" lang={locale}>
                {strings.heroCtaPrimary} <span aria-hidden="true">→</span>
              </Link>
              <Link href={`/${locale}/study/fixture-active/`} className="stage-trigger" lang={locale}>
                {strings.heroCtaSecondary} <span aria-hidden="true">→</span>
              </Link>
            </div>
          </div>
        </div>
      </section>

      <div className="jati-marquee" aria-hidden="true">
        <div className="jati-marquee-track">
          {[0, 1].map((dup) => (
            <div key={dup} className="flex items-center gap-10">
              <span>Kuchipudi</span>
              <span className="jati-marquee-accent">·</span>
              <span className="te" lang="te">కూచిపూడి</span>
              <span className="jati-marquee-accent">·</span>
              <span>Bharatanatyam</span>
              <span className="jati-marquee-accent">·</span>
              <span>Kathak</span>
              <span className="jati-marquee-accent">·</span>
              <span>Odissi</span>
              <span className="jati-marquee-accent">·</span>
              <span>Kathakali</span>
              <span className="jati-marquee-accent">·</span>
              <span>Mohiniyattam</span>
              <span className="jati-marquee-accent">·</span>
              <span>Manipuri</span>
              <span className="jati-marquee-accent">·</span>
              <span>Sattriya</span>
              <span className="jati-marquee-accent">·</span>
            </div>
          ))}
        </div>
      </div>

      <EightWorldsSection
        locale={locale}
        strings={strings}
        traditions={traditions}
        mediaByTradition={mediaByTradition}
      />

      <MudraConstellationSection
        locale={locale}
        strings={strings}
        mudras={mudras}
        plate={patakaPhoto}
      />

      <section id="act-4" className="cinema-proscenium border-t border-[var(--color-line-stage)]">
        {theatrePlate ? (
          <figure className="hero-backdrop-figure">
            <img
              src={`/${theatrePlate.path}`}
              alt={theatrePlate.alt[locale]}
              data-origin={theatrePlate.origin}
              width={theatrePlate.width ?? 1400}
              height={theatrePlate.height ?? 900}
              loading="eager"
              decoding="async"
              fetchPriority="low"
              className="h-full w-full object-cover object-top"
            />
            <figcaption
              data-concept-label=""
              className="concept-badge absolute bottom-5 right-5 z-10"
              lang={locale}
            >
              {strings.conceptPlateCaption}
            </figcaption>
          </figure>
        ) : null}

        <div className="cinema-veil" />

        <div data-reveal="" className="relative z-10 mx-auto flex w-full max-w-[1440px] flex-col gap-5 px-6 pb-16 pt-28 sm:px-12 lg:px-16">
          <p className="mono-label text-[var(--color-gold)]" lang={locale}>
            {strings.actFourEyebrow}
          </p>
          <h2 className="display-serif max-w-2xl text-4xl sm:text-6xl text-[var(--color-paper)]" lang={locale}>
            {strings.actFourTitle}
          </h2>
          <Link href={`/${locale}/study/fixture-active/`} className="stage-trigger w-fit" lang={locale}>
            {strings.actFourCta} <span aria-hidden="true">→</span>
          </Link>
        </div>
      </section>

      <section
        id="act-5"
        className="surface-stage-deep border-t border-[var(--color-line-stage)] px-6 py-24 sm:px-12 lg:py-32"
      >
        <div data-reveal="" className="mx-auto max-w-[1400px]">
          <div className="mb-12 flex flex-col gap-2">
            <p className="mono-label text-[var(--color-gold)]" lang={locale}>
              {strings.actFiveEyebrow}
            </p>
            <h2 className="display-serif text-4xl sm:text-6xl text-[var(--color-paper)]" lang={locale}>
              {strings.actFiveTitle}
            </h2>
          </div>
          <TalaMandala locale={locale} strings={strings} />
        </div>
      </section>
    </>
  );
}
