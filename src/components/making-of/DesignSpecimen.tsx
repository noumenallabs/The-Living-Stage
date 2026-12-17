import moments from "../../../policy/moments.json";
import { DraftNotice } from "@/components/ui/DraftNotice";
import type { TMakingOfSpecimen, TSpecimenSwatch } from "@/lib/content/loader";
import type { Locale } from "@/lib/i18n/strings";
import styles from "./DesignSpecimen.module.css";

type MotionMoment = {
  id: string;
  route: string;
  trigger: string;
  ms: number;
};

const SWATCH_CLASS: Record<TSpecimenSwatch["id"], string> = {
  paper: styles.swatchPaper ?? "",
  ink: styles.swatchInk ?? "",
  vermilion: styles.swatchVermilion ?? "",
  indigo: styles.swatchIndigo ?? "",
  stage: styles.swatchStage ?? "",
  elevated: styles.swatchStageElevated ?? "",
  gold: styles.swatchGold ?? "",
  "gold-bright": styles.swatchGoldBright ?? "",
};

function barClassForMs(ms: number): string {
  if (ms >= 1600) return styles.motionBar1600 ?? "";
  if (ms >= 800) return styles.motionBar800 ?? "";
  return styles.motionBar600 ?? "";
}

export function DesignSpecimen({ locale, specimen }: { locale: Locale; specimen: TMakingOfSpecimen }) {
  const registeredMoments = moments as MotionMoment[];
  const momentMetaById = new Map(specimen.motion.moments.map((m) => [m.id, m]));

  return (
    <section
      id="making-of-design-specimen"
      aria-labelledby="making-of-specimen-heading"
      className="flex flex-col gap-10 border-t border-[var(--color-line-stage-strong)] pt-12"
    >
      <header className="flex flex-col gap-3 border-b border-[var(--color-line-stage)] pb-6">
        <span className="mono-label text-accent-strong" lang={locale}>
          {specimen.eyebrow[locale]}
        </span>
        <h2
          id="making-of-specimen-heading"
          className="display-serif text-3xl sm:text-4xl text-[var(--color-paper)]"
          lang={locale}
        >
          {specimen.heading[locale]}
        </h2>
        <p className="text-base text-[var(--color-paper)]/85" lang={locale}>
          {specimen.subtitle[locale]}
        </p>
      </header>

      {specimen.status !== "checked" ? <DraftNotice locale={locale} surface="stage" /> : null}

      {/* 01 · Surface & Polarity */}
      <div id="specimen-tokens" className="flex flex-col gap-5">
        <h3 className="mono-label text-accent-strong" lang={locale}>
          {specimen.polarityHeading[locale]}
        </h3>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          {/* Paper Polarity Card */}
          <article className="bg-[var(--color-paper)] text-[var(--color-ink)] flex flex-col justify-between gap-6 border border-[var(--color-line-paper)] p-6">
            <div className="flex items-start justify-between gap-4">
              <div className="flex flex-col gap-1">
                <h4 className="display-serif text-2xl text-[var(--color-ink)]" lang={locale}>
                  {specimen.paperCard.title[locale]}
                </h4>
                <p className="text-sm text-[var(--color-body)]" lang={locale}>
                  {specimen.paperCard.description[locale]}
                </p>
              </div>
              <span
                className="mono-label shrink-0 border border-[var(--color-line-paper)] px-2.5 py-1 text-[var(--color-ink)]"
                lang={locale}
              >
                {specimen.paperCard.badge[locale]}
              </span>
            </div>

            <div className="grid grid-cols-2 gap-4">
              {specimen.paperCard.swatches.map((swatch) => (
                <div key={swatch.id} className="flex flex-col gap-2">
                  <div
                    className={`h-12 w-full border border-[var(--color-line-paper)] ${SWATCH_CLASS[swatch.id]}`}
                    aria-hidden="true"
                  />
                  <div className="flex flex-col">
                    <span className="text-xs font-medium text-[var(--color-ink)]" lang={locale}>
                      {swatch.label[locale]}
                    </span>
                    <span className={`${styles.tabular} text-xs text-[var(--color-body)]`}>{swatch.token}</span>
                  </div>
                </div>
              ))}
            </div>

            <div className="flex items-center justify-between gap-4 border-t border-[var(--color-line-paper)] pt-4">
              <span className="text-xs text-[var(--color-body)]" lang={locale}>
                {specimen.paperCard.focusLabel[locale]}
              </span>
              <a href="#specimen-typography" className="hairline-btn-paper text-xs" lang={locale}>
                {specimen.paperCard.ctaLabel[locale]}
              </a>
            </div>
          </article>

          {/* Stage Polarity Card */}
          <article className="bg-[var(--color-stage)] text-[var(--color-paper)] flex flex-col justify-between gap-6 border border-[var(--color-line-stage-strong)] p-6">
            <div className="flex items-start justify-between gap-4">
              <div className="flex flex-col gap-1">
                <h4 className="display-serif text-2xl text-[var(--color-paper)]" lang={locale}>
                  {specimen.stageCard.title[locale]}
                </h4>
                <p className="text-sm text-[var(--color-paper)]/80" lang={locale}>
                  {specimen.stageCard.description[locale]}
                </p>
              </div>
              <span
                className="mono-label shrink-0 border border-[var(--color-line-stage-strong)] px-2.5 py-1 text-[var(--color-gold-bright)]"
                lang={locale}
              >
                {specimen.stageCard.badge[locale]}
              </span>
            </div>

            <div className="grid grid-cols-2 gap-4">
              {specimen.stageCard.swatches.map((swatch) => (
                <div key={swatch.id} className="flex flex-col gap-2">
                  <div
                    className={`h-12 w-full border border-[var(--color-line-stage-strong)] ${SWATCH_CLASS[swatch.id]}`}
                    aria-hidden="true"
                  />
                  <div className="flex flex-col">
                    <span className="text-xs font-medium text-[var(--color-paper)]" lang={locale}>
                      {swatch.label[locale]}
                    </span>
                    <span className={`${styles.tabular} text-xs text-[var(--color-gold-bright)]`}>{swatch.token}</span>
                  </div>
                </div>
              ))}
            </div>

            <div className="flex items-center justify-between gap-4 border-t border-[var(--color-line-stage)] pt-4">
              <span className="text-xs text-[var(--color-paper)]/80" lang={locale}>
                {specimen.stageCard.focusLabel[locale]}
              </span>
              <a href="#specimen-motion" className="hairline-btn text-xs text-[var(--color-gold-bright)]" lang={locale}>
                {specimen.stageCard.ctaLabel[locale]}
              </a>
            </div>
          </article>
        </div>
      </div>

      {/* 02 · Bilingual Typography Specimen */}
      <div id="specimen-typography" className="flex flex-col gap-5">
        <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-[var(--color-line-stage)] pb-3">
          <div className="flex flex-col gap-1">
            <span className="mono-label text-accent-strong" lang={locale}>
              {specimen.typography.eyebrow[locale]}
            </span>
            <h3 className="display-serif text-2xl sm:text-3xl text-[var(--color-paper)]" lang={locale}>
              {specimen.typography.heading[locale]}
            </h3>
          </div>
          <span className="text-xs text-[var(--color-paper)]/75" lang={locale}>
            {specimen.typography.meta[locale]}
          </span>
        </div>

        <div className="grid grid-cols-1 gap-6 border border-[var(--color-line-stage)] bg-[var(--color-stage-elevated)] p-6 lg:grid-cols-12">
          <div className="flex flex-col gap-2 border-b border-[var(--color-line-stage)] pb-5 lg:col-span-5 lg:border-b-0 lg:border-r lg:pb-0 lg:pr-6">
            <span className="mono-label text-[var(--color-gold-bright)]" lang={locale}>
              {specimen.typography.latinLabel[locale]}
            </span>
            <p className="display-serif text-3xl text-[var(--color-paper)]" lang="en">
              {specimen.typography.latinSample}
            </p>
            <p className="text-sm text-[var(--color-paper)]/80" lang={locale}>
              {specimen.typography.latinNote[locale]}
            </p>
          </div>

          <div className="flex flex-col gap-2 border-b border-[var(--color-line-stage)] pb-5 lg:col-span-4 lg:border-b-0 lg:border-r lg:pb-0 lg:pr-6">
            <span className="mono-label text-[var(--color-gold-bright)]" lang={locale}>
              {specimen.typography.teluguLabel[locale]}
            </span>
            <p className="text-2xl text-[var(--color-paper)]" lang="te">
              {specimen.typography.teluguSample}
            </p>
            <p className="text-sm text-[var(--color-paper)]/80" lang={locale}>
              {specimen.typography.teluguNote[locale]}
            </p>
          </div>

          <div className="flex flex-col gap-3 lg:col-span-3">
            <span className="mono-label text-[var(--color-gold-bright)]" lang={locale}>
              {specimen.typography.scaleLabel[locale]}
            </span>
            <dl className="flex flex-col gap-2 border border-[var(--color-line-stage)] bg-[var(--color-stage)] p-4 text-sm">
              {specimen.typography.metrics.map((metric, index) => (
                <div
                  key={metric.id}
                  className={
                    index === 0
                      ? "flex items-center justify-between gap-2"
                      : "flex items-center justify-between gap-2 border-t border-[var(--color-line-stage)] pt-2"
                  }
                >
                  <dt className="text-[var(--color-paper)]/75" lang={locale}>
                    {metric.label[locale]}
                  </dt>
                  <dd className={`${styles.tabular} whitespace-nowrap font-medium text-[var(--color-gold-bright)]`}>
                    {metric.value}
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </div>

      {/* 03 · Motion Moments (CSS-only bars tied to policy/moments.json) */}
      <div id="specimen-motion" className="flex flex-col gap-5">
        <div className="flex flex-col gap-1 border-b border-[var(--color-line-stage)] pb-3">
          <span className="mono-label text-accent-strong" lang={locale}>
            {specimen.motion.eyebrow[locale]}
          </span>
          <h3 className="display-serif text-2xl sm:text-3xl text-[var(--color-paper)]" lang={locale}>
            {specimen.motion.heading[locale]}
          </h3>
          <p className="text-sm text-[var(--color-paper)]/80" lang={locale}>
            {specimen.motion.note[locale]}
          </p>
        </div>

        <ul className="flex flex-col gap-4 border border-[var(--color-line-stage)] bg-[var(--color-stage-elevated)] p-6">
          {registeredMoments.map((moment) => {
            const meta = momentMetaById.get(moment.id);
            const matras = Math.round(moment.ms / 100);
            return (
              <li key={moment.id} className={`${styles.motionRow} flex flex-col gap-2`}>
                <div className="flex flex-wrap items-baseline justify-between gap-2 text-xs">
                  <span className="font-medium text-[var(--color-paper)]" lang={locale}>
                    {meta ? meta.label[locale] : moment.id} ·{" "}
                    <span className={`${styles.tabular} text-[var(--color-gold-bright)]`}>
                      {moment.ms} ms ({matras} {specimen.motion.matraUnit[locale]})
                    </span>
                  </span>
                  {meta ? (
                    <span className={`${styles.tabular} text-[var(--color-paper)]/75`}>
                      {meta.durationToken} · {meta.easingToken}
                    </span>
                  ) : null}
                </div>
                <div className={styles.motionTrack} aria-hidden="true">
                  <div className={`${styles.motionBar} ${barClassForMs(moment.ms)}`} />
                </div>
              </li>
            );
          })}
        </ul>
      </div>

      {/* Specimen Footer Strip */}
      <footer className="flex flex-wrap items-center justify-between gap-4 border-t border-[var(--color-line-stage)] pt-5 text-xs text-[var(--color-paper)]/80">
        <span lang={locale}>{specimen.footer.note[locale]}</span>
        <span className={`${styles.tabular} text-accent-strong`} lang={locale}>
          {specimen.footer.jsBadge[locale]}
        </span>
      </footer>
    </section>
  );
}
