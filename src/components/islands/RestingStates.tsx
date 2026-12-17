// Spec v11 10.3-10.4: the static resting state of the playable islands, rendered by the server. It has the same
// structure, classes and size as the island it stands in for, so the swap at load moves nothing. No client code here:
// the controls are shown as text until the island arrives.
import Link from "next/link";
import type { CSSProperties } from "react";
import type { Locale, UiStrings } from "@/lib/i18n/strings";
import { TALA_CONFIGS, MIN_BPM, MAX_BPM, type TalaId } from "@/lib/tala/rhythmEngine";
import { NAVARASA_CATALOG } from "@/lib/navarasa/catalog";
import { Play, VolumeX, Ear, Share2 } from "@/components/ui/icons";

const TALA_IDS: readonly TalaId[] = ["adi", "rupaka", "misra-chapu", "khanda-chapu", "teentaal"];

export function TalaResting({ locale, strings }: { locale: Locale; strings: UiStrings }) {
  const spec = TALA_CONFIGS.adi;
  return (
    <div data-moment="tala-strike" className="grid gap-8 lg:grid-cols-2 lg:items-center">
      <div className="flex flex-col items-center gap-4">
        <div
          data-tala-ring=""
          className="relative flex aspect-square w-full max-w-[340px] items-center justify-center rounded-full border border-[var(--color-line-stage)] bg-[var(--color-stage-deep)]/65"
        >
          <span className="flex flex-col items-center text-center">
            <span className="mono-label text-[11px] text-[var(--color-gold)]">1 / {spec.beats}</span>
            <span className="display-serif text-4xl text-[var(--color-paper)]">{spec.bols[0]}</span>
            <span className="mono-label text-[10px] text-[var(--color-gold-bright)]" lang={locale}>
              {strings.samLabel}
            </span>
          </span>
        </div>
        <p className="text-center text-sm text-[var(--color-paper)]/80" lang={locale}>
          {strings.talaStrikeHint}
        </p>
      </div>

      <div className="flex flex-col gap-5">
        <div className="flex flex-wrap items-center gap-2 border-b border-[var(--color-line-stage)] pb-3">
          <span className="mono-label text-xs text-[var(--color-gold)]" lang={locale}>
            {spec.systemLabel[locale]}
          </span>
          <span className="mono-label text-xs text-[var(--color-paper)]/75">· {spec.angaNotation}</span>
        </div>

        <div className="flex flex-wrap gap-2">
          {TALA_IDS.map((id) => (
            <span key={id} lang={locale} className="hairline-btn text-sm">
              {TALA_CONFIGS[id].name[locale]}
            </span>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <span className="hairline-btn px-5 text-sm font-medium" lang={locale}>
            <Play className="h-4 w-4" aria-hidden="true" />
            {strings.talaPlay}
          </span>
          <span className="hairline-btn text-sm" lang={locale}>
            <VolumeX className="h-4 w-4" aria-hidden="true" />
            {strings.tanpuraLabel}
          </span>
          <span className="hairline-btn text-sm" lang={locale}>
            <Ear className="h-4 w-4" aria-hidden="true" />
            {strings.synthMute}
          </span>
          <span className="hairline-btn text-sm" lang={locale}>
            <Share2 className="h-4 w-4" aria-hidden="true" />
            {strings.shareLabel}
          </span>
          <span className="mono-label text-[var(--color-gold-bright)]">{spec.defaultBpm} BPM</span>
        </div>

        <label className="flex flex-col gap-1 text-sm text-[var(--color-paper)]/85" lang={locale}>
          <span>{strings.bpmLabel}</span>
          <input type="range" disabled defaultValue={spec.defaultBpm} min={MIN_BPM} max={MAX_BPM} className="tala-slider" />
        </label>

        <p className="text-xs text-[var(--color-paper)]/75" lang={locale}>
          {strings.synthNote}
        </p>
      </div>
    </div>
  );
}

export function NavarasaResting({ locale, strings }: { locale: Locale; strings: UiStrings }) {
  const active = NAVARASA_CATALOG[0]!;
  const auraStyle = {
    "--rasa-rgb": `${active.rgb[0]} ${active.rgb[1]} ${active.rgb[2]}`,
  } as CSSProperties;

  return (
    <div data-moment="navarasa-aura" className="flex flex-col gap-8">
      <div className="grid grid-cols-3 gap-2 sm:grid-cols-9" role="list" aria-label={strings.navarasaTitle}>
        {NAVARASA_CATALOG.map((rasa, idx) => (
          <span
            key={rasa.id}
            role="listitem"
            lang={locale}
            className={`hairline-btn flex-col gap-0.5 px-2 py-2 text-xs ${
              idx === 0 ? "border-[var(--color-gold)] bg-[var(--color-gold)]/20 text-[var(--color-gold-bright)]" : ""
            }`}
          >
            <span className="mono-label text-[10px]">0{rasa.index}</span>
            <span className="truncate max-w-full">{rasa.name[locale]}</span>
          </span>
        ))}
      </div>

      <article
        id="rasa-panel"
        style={auraStyle}
        className="aura-panel rounded border border-[var(--color-line-stage)] p-6 sm:p-10"
      >
        <span aria-hidden="true" className="aura-layer" />
        <div className="flex flex-col gap-6 lg:grid lg:grid-cols-12 lg:items-end">
          <div className="flex flex-col gap-3 lg:col-span-7">
            <span className="mono-label text-[var(--color-gold-bright)]">
              0{active.index} · <span lang="und-Latn" translate="no">{active.iast}</span> ·{" "}
              <span lang="en">{active.sourceRef}</span>
            </span>
            <h2 className="display-serif text-4xl sm:text-5xl text-[var(--color-paper)]" lang={locale}>
              {active.name[locale]}
            </h2>
            <p className="text-base text-[var(--color-paper)]/90" lang={locale}>
              {active.abhinayaCue[locale]}
            </p>
          </div>

          <div className="flex flex-col gap-4 border-t border-[var(--color-line-stage)] pt-4 lg:col-span-5 lg:border-l lg:border-t-0 lg:pl-6 lg:pt-0">
            <dl className="grid grid-cols-2 gap-4">
              <div>
                <dt className="mono-label text-[var(--color-gold-bright)]" lang={locale}>
                  {strings.sthayibhavaLabel}
                </dt>
                <dd className="mt-1 text-sm text-[var(--color-paper)]" lang={locale}>
                  {active.sthayibhava[locale]}
                </dd>
              </div>
              <div>
                <dt className="mono-label text-[var(--color-gold-bright)]" lang={locale}>
                  {strings.deityLabel}
                </dt>
                <dd className="mt-1 text-sm text-[var(--color-paper)]" lang={locale}>
                  {active.deity[locale]}
                </dd>
              </div>
            </dl>
            <div className="flex flex-wrap gap-3">
              <Link href={`/${locale}/traditions/${active.traditionId}/`} className="hairline-btn text-sm" lang={locale}>
                {strings.openTradition}
              </Link>
              <span className="hairline-btn text-sm" lang={locale}>
                <Share2 className="h-4 w-4" aria-hidden="true" />
                {strings.shareLabel}
              </span>
            </div>
          </div>
        </div>
      </article>
    </div>
  );
}
