import { RoomLink } from "@/components/ui/RoomLink";
import { LOCALES, getStrings, normalizeLocale, pickStrings } from "@/lib/i18n/strings";
import { TALA_MANDALA_KEYS } from "@/lib/i18n/islandKeys";
import { createRoomMetadata } from "@/lib/seo/site";
import { getMediaById, loadAllMudras, loadAllTraditions } from "@/lib/content/loader";
import { EightWorldsSection } from "@/components/sections/EightWorldsSection";
import { MudraConstellationSection } from "@/components/sections/MudraConstellationSection";
import { LazyIsland } from "@/components/islands/LazyIsland";
import { TalaResting } from "@/components/islands/RestingStates";
import { ResponsiveImage } from "@/components/ui/ResponsiveImage";

export function generateStaticParams() {
  return LOCALES.map((locale) => ({ locale }));
}

export const generateMetadata = createRoomMetadata({
  route: "",
  socialAlt: (s) => s.siteTitle,
});

export default async function HomePage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: raw } = await params;
  const locale = normalizeLocale(raw);
  const strings = getStrings(locale);

  const traditions = loadAllTraditions();
  const mudras = loadAllMudras();
  // Spec v11 3.2-3.3: the only picture on the home page is the mood plate (no person in it).
  const stagePlate = getMediaById("stage-plate");

  return (
    <>
      {/* Spec v11 10.3-10.4: the ember canvas lives on the entrance only; it renders nothing when the device or network asks for less. */}
      <LazyIsland island="atmosphere" />

      <section id="act-1" className="hero-runway" data-hero-runway="">
        <div className="hero-proscenium">
          <div className="opening-tonal-reveal" data-moment="opening-curtain" aria-hidden="true" />
          {stagePlate ? (
            <figure className="hero-backdrop-figure">
              <ResponsiveImage
                path={stagePlate.path}
                alt={stagePlate.alt[locale]}
                origin={stagePlate.origin}
                width={stagePlate.width ?? 1600}
                height={stagePlate.height ?? 900}
                sizes="100vw"
                eager
                className="hero-backdrop-img"
              />
              <figcaption data-concept-label="" className="concept-badge absolute bottom-5 right-5 z-10" lang={locale}>
                {strings.conceptPlateCaption}
              </figcaption>
            </figure>
          ) : null}

          <div className="hero-scrim" />

          <div className="relative z-10 mx-auto flex w-full max-w-[1440px] flex-col gap-6 px-6 pb-16 pt-28 sm:px-12 lg:px-16 lg:pb-20">
            <p className="mono-label text-gold" lang={locale}>
              {strings.heroEyebrow}
            </p>

            <h1 className="hero-title hero-monumental max-w-4xl text-paper" lang={locale}>
              <span className="hero-split-1">{strings.siteTitle}</span>
              <span className="hero-monumental-italic">{strings.heroTitle}</span>
            </h1>

            <p className="display-serif max-w-xl text-xl text-paper/80 sm:text-2xl" lang={locale}>
              {strings.heroSubtitle}
            </p>

            <div className="flex flex-wrap items-center gap-8 border-t border-line-stage pt-6 lg:max-w-xl">
              <RoomLink href={`/${locale}/traditions/kuchipudi/`} className="stage-trigger" lang={locale}>
                {strings.heroCtaPrimary} <span aria-hidden="true">→</span>
              </RoomLink>
              <RoomLink href={`/${locale}/theatre/`} className="stage-trigger" lang={locale}>
                {strings.heroCtaSecondary} <span aria-hidden="true">→</span>
              </RoomLink>
            </div>

            {/* Spec v11 10.3: on a phone the entrance shows an index of the acts; each act's piece loads as it nears the screen. */}
            <nav className="flex flex-col gap-1 lg:hidden">
              {[
                { href: "#act-2", label: strings.actTwoEyebrow },
                { href: "#act-3", label: strings.actThreeEyebrow },
                { href: "#act-4", label: strings.actFourEyebrow },
                { href: "#act-5", label: strings.actFiveEyebrow },
              ].map((act) => (
                <a
                  key={act.href}
                  href={act.href}
                  lang={locale}
                  className="touch-target mono-label inline-flex items-center justify-between border-b border-line-stage text-paper/85"
                >
                  {act.label} <span aria-hidden="true">↓</span>
                </a>
              ))}
            </nav>
          </div>
        </div>
      </section>

      <div className="jati-marquee" aria-hidden="true">
        <div className="jati-marquee-track">
          {[0, 1].map((dup) => (
            <div key={dup} className="flex items-center gap-10">
              <span>Kuchipudi</span>
              <span className="jati-marquee-accent">·</span>
              <span className="te" lang="te">
                కూచిపూడి
              </span>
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

      <nav aria-label={strings.actRhythmLabel} className="act-rhythm-bar">
        <ol className="no-scrollbar mx-auto flex max-w-[1440px] items-center gap-1 overflow-x-auto px-4 sm:justify-center sm:gap-2 sm:px-6">
          {[
            { id: "act-1", label: strings.actOneShort },
            { id: "act-2", label: strings.actTwoShort },
            { id: "act-3", label: strings.actThreeShort },
            { id: "act-4", label: strings.actFourShort },
            { id: "act-5", label: strings.actFiveShort },
          ].map((act, index) => (
            <li key={act.id} className="shrink-0">
              <a
                href={`#${act.id}`}
                data-act-link={act.id}
                data-active={index === 0 ? "true" : "false"}
                aria-current={index === 0 ? "location" : undefined}
                lang={locale}
                className="act-rhythm-link mono-label"
              >
                {act.label}
              </a>
            </li>
          ))}
        </ol>
      </nav>

      <EightWorldsSection locale={locale} strings={strings} traditions={traditions} />

      <MudraConstellationSection locale={locale} strings={strings} mudras={mudras} />

      <section
        id="act-4"
        data-moment="act-change"
        data-act-wipe=""
        className="cinema-proscenium border-t border-line-stage"
      >
        {stagePlate ? (
          <figure className="hero-backdrop-figure">
            <ResponsiveImage
              path={stagePlate.path}
              alt={stagePlate.alt[locale]}
              origin={stagePlate.origin}
              width={stagePlate.width ?? 1400}
              height={stagePlate.height ?? 900}
              sizes="100vw"
              className="h-full w-full object-cover object-top"
            />
            <figcaption data-concept-label="" className="concept-badge absolute bottom-5 right-5 z-10" lang={locale}>
              {strings.conceptPlateCaption}
            </figcaption>
          </figure>
        ) : null}

        <div className="cinema-veil" />

        <div
          data-reveal=""
          className="relative z-10 mx-auto flex w-full max-w-[1440px] flex-col gap-5 px-6 pb-16 pt-28 sm:px-12 lg:px-16"
        >
          <p className="mono-label text-gold" lang={locale}>
            {strings.actFourEyebrow}
          </p>
          <h2 className="display-serif max-w-2xl text-4xl sm:text-6xl text-paper" lang={locale}>
            {strings.actFourTitle}
          </h2>
          <RoomLink href={`/${locale}/theatre/`} className="stage-trigger w-fit" lang={locale}>
            {strings.actFourCta} <span aria-hidden="true">→</span>
          </RoomLink>
        </div>
      </section>

      <section
        id="act-5"
        data-act-wipe=""
        className="surface-stage-deep border-t border-line-stage px-6 py-24 sm:px-12 lg:py-32"
      >
        <div data-reveal="" className="mx-auto max-w-[1400px]">
          <div className="mb-12 flex flex-col gap-2">
            <p className="mono-label text-gold" lang={locale}>
              {strings.actFiveEyebrow}
            </p>
            <h2 className="display-serif text-4xl sm:text-6xl text-paper" lang={locale}>
              {strings.actFiveTitle}
            </h2>
          </div>
          <LazyIsland island="tala" locale={locale} strings={pickStrings(strings, TALA_MANDALA_KEYS)}>
            <TalaResting locale={locale} strings={strings} />
          </LazyIsland>
          <RoomLink href={`/${locale}/tala/`} className="stage-trigger mt-10 w-fit" lang={locale}>
            {strings.talaRoomCta} <span aria-hidden="true">→</span>
          </RoomLink>
        </div>
      </section>
    </>
  );
}
