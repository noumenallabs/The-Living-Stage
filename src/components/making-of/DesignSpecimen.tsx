import moments from "../../../policy/moments.json";
import type { Locale } from "@/lib/i18n/strings";

type MotionMoment = {
  id: string;
  route: string;
  trigger: string;
  ms: number;
};

const COPY = {
  eyebrow: { en: "01 · Design Specimen", te: "01 · రూపకల్పన నమూనా" },
  heading: { en: "Live Design System Specimen", te: "సజీవ రూపకల్పన వ్యవస్థ నమూనా" },
  subtitle: {
    en: "Zero-JavaScript server-rendered token polarity, bilingual typography, and matra motion scale.",
    te: "జావాస్క్రిప్ట్ లేకుండా సర్వర్‌లో రూపొందించబడిన రంగు ధ్రువణాలు, ద్విభాషా అక్షరరూపాలు, మాత్ర చలన కొలమానం.",
  },
  polarityHeading: { en: "Palette & Surface Polarity", te: "రంగుల పలక · ఉపరితల ధ్రువణాలు" },
  stageTitle: { en: "Obsidian Dark Stage", te: "చీకటి రంగస్థల ఉపరితలం" },
  stageDesc: { en: "Evening exhibition and performance plane", te: "సాయంత్ర ప్రదర్శన, వేదిక ఉపరితలం" },
  stageBadge: { en: "Stage Polarity", te: "వేదిక ధ్రువణం" },
  paperTitle: { en: "Archival Paper Surface", te: "అభిలేఖ కాగిత ఉపరితలం" },
  paperDesc: { en: "Primary scholarly reading plane", te: "ప్రధాన పఠన, పరిశోధన ఉపరితలం" },
  paperBadge: { en: "Paper Polarity", te: "కాగిత ధ్రువణం" },
  focusPreview: { en: "Focus Ring Preview", te: "ఫోకస్ వలయ పరిశీలన" },
  inspectCta: { en: "Inspect Specimen", te: "నమూనా చూడండి" },
  typeEyebrow: { en: "02 · Bilingual Type System", te: "02 · ద్విభాషా అక్షర వ్యవస్థ" },
  typeHeading: { en: "Bilingual Typography Specimen", te: "ద్విభాషా అక్షరరూప నమూనా" },
  typeMeta: {
    en: "Cormorant Garamond · Noto Serif Telugu · Inter",
    te: "Cormorant Garamond · Noto Serif Telugu · Inter",
  },
  latinLabel: { en: "Latin Display · Cormorant Garamond", te: "లాటిన్ శీర్షిక · Cormorant Garamond" },
  latinNote: {
    en: "Editorial serif calibrated for museum placards and exhibition titles.",
    te: "మ్యూజియం శీర్షికలు, ప్రదర్శన ఫలకాల కోసం రూపొందించిన సెరిఫ్ అక్షరాలు.",
  },
  teluguLabel: { en: "Telugu Script · Noto Serif Telugu", te: "తెలుగు లిపి · Noto Serif Telugu" },
  teluguNote: {
    en: "Open counters and 1.85 line-height floor protect ottulu conjuncts.",
    te: "ఒత్తులు, గుణింతాలు స్పష్టంగా కనిపించేలా 1.85 పంక్తి ఎత్తు రక్షణ.",
  },
  scaleLabel: { en: "Matra & Scale Numerals", te: "మాత్ర · కొలమాన సంఖ్యలు" },
  motionEyebrow: { en: "03 · Choreography", te: "03 · చలన విన్యాసం" },
  motionHeading: { en: "Motion Moments (policy/moments.json)", te: "చలన క్షణాలు (policy/moments.json)" },
  motionNote: {
    en: "1 matra = 100 ms. Hover a row to preview CSS-only scale; prefers-reduced-motion collapses travel to 0.",
    te: "1 మాత్ర = 100 మి.సె. వరుసపై ఉంచితే CSS చలనం కనిపిస్తుంది; తగ్గిన చలనంలో నిశ్చలంగా ఉంటుంది.",
  },
  gateLabel: {
    en: "Playwright Visual Gate: 1440×900 Desktop & 390×844 Mobile Baselines (EN · TE · Reduced Motion)",
    te: "Playwright దృశ్య ద్వారం: 1440×900 డెస్క్‌టాప్ · 390×844 మొబైల్ ఆధార చిత్రాలు (EN · TE · తగ్గిన చలనం)",
  },
} as const;

const PAPER_SWATCHES = [
  { id: "paper", label: "Paper", token: "--color-paper", contrast: "Base", swatchClass: "specimen-swatch-paper" },
  { id: "ink", label: "Ink", token: "--color-ink", contrast: "15.4:1", swatchClass: "specimen-swatch-ink" },
  {
    id: "vermilion",
    label: "Vermilion",
    token: "--color-vermilion",
    contrast: "5.2:1",
    swatchClass: "specimen-swatch-vermilion",
  },
  { id: "indigo", label: "Indigo", token: "--color-indigo", contrast: "8.1:1", swatchClass: "specimen-swatch-indigo" },
] as const;

const STAGE_SWATCHES = [
  { id: "stage", label: "Stage", token: "--color-stage", contrast: "16.8:1", swatchClass: "specimen-swatch-stage" },
  {
    id: "elevated",
    label: "Elevated",
    token: "--color-stage-elevated",
    contrast: "14.9:1",
    swatchClass: "specimen-swatch-stage-elevated",
  },
  { id: "gold", label: "Gold", token: "--color-gold", contrast: "7.6:1", swatchClass: "specimen-swatch-gold" },
  {
    id: "gold-bright",
    label: "Gold Bright",
    token: "--color-gold-bright",
    contrast: "11.8:1",
    swatchClass: "specimen-swatch-gold-bright",
  },
] as const;

const MOMENT_LABELS: Record<string, { en: string; te: string; token: string; easing: string }> = {
  "opening-curtain": {
    en: "Opening Curtain",
    te: "తెర ఎత్తడం",
    token: "--dur-16",
    easing: "--ease-abhinaya",
  },
  "act-change": {
    en: "Act Change",
    te: "అంక మార్పు",
    token: "--dur-6",
    easing: "--ease-nritta",
  },
  "room-morph": {
    en: "Room Morph",
    te: "గది ప్రవేశం",
    token: "--dur-8",
    easing: "--ease-abhinaya",
  },
  "mudra-constellation": {
    en: "Mudra Constellation",
    te: "ముద్ర నక్షత్రమండలం",
    token: "--dur-8",
    easing: "--ease-abhinaya",
  },
  "tala-strike": {
    en: "Tala Strike",
    te: "తాళ ఘాతం",
    token: "--dur-6",
    easing: "--ease-nritta",
  },
  "navarasa-aura": {
    en: "Navarasa Aura",
    te: "నవరస కాంతి",
    token: "--dur-8",
    easing: "--ease-abhinaya",
  },
};

function barClassForMs(ms: number): string {
  if (ms >= 1600) return "specimen-motion-bar-1600";
  if (ms >= 800) return "specimen-motion-bar-800";
  return "specimen-motion-bar-600";
}

export function DesignSpecimen({ locale }: { locale: Locale }) {
  const registeredMoments = moments as MotionMoment[];

  return (
    <section
      id="making-of-design-specimen"
      aria-labelledby="making-of-specimen-heading"
      className="flex flex-col gap-10 border-t border-[var(--color-line-stage-strong)] pt-12"
    >
      <header className="flex flex-col gap-3 border-b border-[var(--color-line-stage)] pb-6">
        <span className="mono-label text-[var(--color-gold)]" lang={locale}>
          {COPY.eyebrow[locale]}
        </span>
        <h2
          id="making-of-specimen-heading"
          className="display-serif text-3xl sm:text-4xl text-[var(--color-paper)]"
          lang={locale}
        >
          {COPY.heading[locale]}
        </h2>
        <p className="text-base text-[var(--color-paper)]/85" lang={locale}>
          {COPY.subtitle[locale]}
        </p>
      </header>

      {/* 01 · Surface & Polarity */}
      <div id="specimen-tokens" className="flex flex-col gap-5">
        <h3 className="mono-label text-[var(--color-gold-bright)]" lang={locale}>
          {COPY.polarityHeading[locale]}
        </h3>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          {/* Paper Polarity Card */}
          <article className="surface-paper flex flex-col justify-between gap-6 border border-[var(--color-line-paper)] p-6">
            <div className="flex items-start justify-between gap-4">
              <div className="flex flex-col gap-1">
                <h4 className="display-serif text-2xl text-[var(--color-ink)]" lang={locale}>
                  {COPY.paperTitle[locale]}
                </h4>
                <p className="text-sm text-[var(--color-body)]" lang={locale}>
                  {COPY.paperDesc[locale]}
                </p>
              </div>
              <span
                className="mono-label shrink-0 border border-[var(--color-line-paper)] px-2.5 py-1 text-[var(--color-ink)]"
                lang={locale}
              >
                {COPY.paperBadge[locale]}
              </span>
            </div>

            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              {PAPER_SWATCHES.map((swatch) => (
                <div key={swatch.id} className="flex flex-col gap-2">
                  <div
                    className={`h-12 w-full border border-[var(--color-line-paper)] ${swatch.swatchClass}`}
                    aria-hidden="true"
                  />
                  <div className="flex flex-col">
                    <span className="text-xs font-medium text-[var(--color-ink)]">{swatch.label}</span>
                    <span className="specimen-tabular text-xs text-[var(--color-body)]">{swatch.contrast}</span>
                  </div>
                </div>
              ))}
            </div>

            <div className="flex items-center justify-between gap-4 border-t border-[var(--color-line-paper)] pt-4">
              <span className="text-xs text-[var(--color-body)]" lang={locale}>
                {COPY.focusPreview[locale]}
              </span>
              <a href="#specimen-typography" className="hairline-btn-paper text-xs" lang={locale}>
                {COPY.inspectCta[locale]}
              </a>
            </div>
          </article>

          {/* Stage Polarity Card */}
          <article className="surface-stage flex flex-col justify-between gap-6 border border-[var(--color-line-stage-strong)] p-6">
            <div className="flex items-start justify-between gap-4">
              <div className="flex flex-col gap-1">
                <h4 className="display-serif text-2xl text-[var(--color-paper)]" lang={locale}>
                  {COPY.stageTitle[locale]}
                </h4>
                <p className="text-sm text-[var(--color-paper)]/80" lang={locale}>
                  {COPY.stageDesc[locale]}
                </p>
              </div>
              <span
                className="mono-label shrink-0 border border-[var(--color-line-stage-strong)] px-2.5 py-1 text-[var(--color-gold-bright)]"
                lang={locale}
              >
                {COPY.stageBadge[locale]}
              </span>
            </div>

            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              {STAGE_SWATCHES.map((swatch) => (
                <div key={swatch.id} className="flex flex-col gap-2">
                  <div
                    className={`h-12 w-full border border-[var(--color-line-stage-strong)] ${swatch.swatchClass}`}
                    aria-hidden="true"
                  />
                  <div className="flex flex-col">
                    <span className="text-xs font-medium text-[var(--color-paper)]">{swatch.label}</span>
                    <span className="specimen-tabular text-xs text-[var(--color-gold-bright)]">{swatch.contrast}</span>
                  </div>
                </div>
              ))}
            </div>

            <div className="flex items-center justify-between gap-4 border-t border-[var(--color-line-stage)] pt-4">
              <span className="text-xs text-[var(--color-paper)]/80" lang={locale}>
                {COPY.focusPreview[locale]}
              </span>
              <a href="#specimen-motion" className="hairline-btn text-xs" lang={locale}>
                {COPY.inspectCta[locale]}
              </a>
            </div>
          </article>
        </div>
      </div>

      {/* 02 · Bilingual Typography Specimen */}
      <div id="specimen-typography" className="flex flex-col gap-5">
        <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-[var(--color-line-stage)] pb-3">
          <div className="flex flex-col gap-1">
            <span className="mono-label text-[var(--color-gold)]" lang={locale}>
              {COPY.typeEyebrow[locale]}
            </span>
            <h3 className="display-serif text-2xl sm:text-3xl text-[var(--color-paper)]" lang={locale}>
              {COPY.typeHeading[locale]}
            </h3>
          </div>
          <span className="text-xs text-[var(--color-paper)]/75">{COPY.typeMeta[locale]}</span>
        </div>

        <div className="grid grid-cols-1 gap-6 border border-[var(--color-line-stage)] bg-[var(--color-stage-elevated)] p-6 lg:grid-cols-12">
          <div className="flex flex-col gap-2 border-b border-[var(--color-line-stage)] pb-5 lg:col-span-5 lg:border-b-0 lg:border-r lg:pb-0 lg:pr-6">
            <span className="mono-label text-[var(--color-gold-bright)]" lang={locale}>
              {COPY.latinLabel[locale]}
            </span>
            <p className="display-serif text-3xl text-[var(--color-paper)]" lang="en">
              The Living Stage
            </p>
            <p className="text-sm text-[var(--color-paper)]/80" lang={locale}>
              {COPY.latinNote[locale]}
            </p>
          </div>

          <div className="flex flex-col gap-2 border-b border-[var(--color-line-stage)] pb-5 lg:col-span-4 lg:border-b-0 lg:border-r lg:pb-0 lg:pr-6">
            <span className="mono-label text-[var(--color-gold-bright)]" lang={locale}>
              {COPY.teluguLabel[locale]}
            </span>
            <p className="text-2xl text-[var(--color-paper)]" lang="te">
              ది లివింగ్ స్టేజ్ · శాస్త్రీయ నృత్యం
            </p>
            <p className="text-sm text-[var(--color-paper)]/80" lang={locale}>
              {COPY.teluguNote[locale]}
            </p>
          </div>

          <div className="flex flex-col gap-3 lg:col-span-3">
            <span className="mono-label text-[var(--color-gold-bright)]" lang={locale}>
              {COPY.scaleLabel[locale]}
            </span>
            <dl className="flex flex-col gap-2 border border-[var(--color-line-stage)] bg-[var(--color-stage)] p-4 text-sm">
              <div className="flex items-center justify-between gap-2">
                <dt className="text-[var(--color-paper)]/75">1 matra</dt>
                <dd className="specimen-tabular whitespace-nowrap font-medium text-[var(--color-gold-bright)]">
                  100 ms
                </dd>
              </div>
              <div className="flex items-center justify-between gap-2 border-t border-[var(--color-line-stage)] pt-2">
                <dt className="text-[var(--color-paper)]/75">JS budget</dt>
                <dd className="specimen-tabular whitespace-nowrap font-medium text-[var(--color-paper)]">20.0 KB</dd>
              </div>
              <div className="flex items-center justify-between gap-2 border-t border-[var(--color-line-stage)] pt-2">
                <dt className="text-[var(--color-paper)]/75">Touch min</dt>
                <dd className="specimen-tabular whitespace-nowrap font-medium text-[var(--color-paper)]">44 × 44 px</dd>
              </div>
            </dl>
          </div>
        </div>
      </div>

      {/* 03 · Motion Moments (CSS-only bars tied to policy/moments.json) */}
      <div id="specimen-motion" className="flex flex-col gap-5">
        <div className="flex flex-col gap-1 border-b border-[var(--color-line-stage)] pb-3">
          <span className="mono-label text-[var(--color-gold)]" lang={locale}>
            {COPY.motionEyebrow[locale]}
          </span>
          <h3 className="display-serif text-2xl sm:text-3xl text-[var(--color-paper)]" lang={locale}>
            {COPY.motionHeading[locale]}
          </h3>
          <p className="text-sm text-[var(--color-paper)]/80" lang={locale}>
            {COPY.motionNote[locale]}
          </p>
        </div>

        <ul className="flex flex-col gap-4 border border-[var(--color-line-stage)] bg-[var(--color-stage-elevated)] p-6">
          {registeredMoments.map((moment) => {
            const meta = MOMENT_LABELS[moment.id] ?? {
              en: moment.id,
              te: moment.id,
              token: "--dur-8",
              easing: "--ease-abhinaya",
            };
            const matras = Math.round(moment.ms / 100);
            return (
              <li key={moment.id} className="specimen-motion-row flex flex-col gap-2">
                <div className="flex flex-wrap items-baseline justify-between gap-2 text-xs">
                  <span className="font-medium text-[var(--color-paper)]" lang={locale}>
                    {meta[locale]} ·{" "}
                    <span className="specimen-tabular text-[var(--color-gold-bright)]">
                      {moment.ms} ms ({matras} matra)
                    </span>
                  </span>
                  <span className="specimen-tabular text-[var(--color-paper)]/75">
                    {meta.token} · {meta.easing}
                  </span>
                </div>
                <div className="specimen-motion-track" aria-hidden="true">
                  <div className={`specimen-motion-bar ${barClassForMs(moment.ms)}`} />
                </div>
              </li>
            );
          })}
        </ul>
      </div>

      {/* Visual Gate Footer Strip */}
      <footer className="flex flex-wrap items-center justify-between gap-4 border-t border-[var(--color-line-stage)] pt-5 text-xs text-[var(--color-paper)]/80">
        <span lang={locale}>{COPY.gateLabel[locale]}</span>
        <span className="specimen-tabular text-[var(--color-gold-bright)]">0 KB client JS</span>
      </footer>
    </section>
  );
}
