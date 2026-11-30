import { ShieldAlert } from "lucide-react";
import type { Locale, UiStrings } from "@/lib/i18n/strings";
import type { TAnnotation, TMedia, TStudy } from "@/lib/content/loader";
import { getActiveLyricWordIndex } from "@/lib/theatre/cueEngine";
import { MUDRA_CALLIGRAPHY } from "@/lib/mudras/svgPaths";
import type { CaptionMode } from "./TheatreControls";
import type { LocalizedLabels } from "@/components/islands/AnnotationRail";

interface TheatreStageProps {
  locale: Locale;
  noteLocale: Locale;
  strings: UiStrings;
  study: TStudy;
  displayMedia: TMedia | null;
  showPlacard: boolean;
  isRevoked: boolean;
  playing: boolean;
  captionMode: CaptionMode;
  currentMs: number;
  talaLabel: string;
  activeLyric: TAnnotation | undefined;
  activeMudra: TAnnotation | undefined;
  labels?: LocalizedLabels;
}

export function TheatreStage({
  locale,
  noteLocale,
  strings,
  study,
  displayMedia,
  showPlacard,
  isRevoked,
  playing,
  captionMode,
  currentMs,
  talaLabel,
  activeLyric,
  activeMudra,
  labels,
}: TheatreStageProps) {
  return (
    <>
      {showPlacard ? (
        <div
          data-revocation-placard=""
          role="status"
          className="flex min-h-[280px] flex-col items-center justify-center gap-4 rounded border border-[var(--color-vermilion)] bg-[var(--color-stage-elevated)] p-8 text-center"
        >
          <ShieldAlert className="h-10 w-10 text-[var(--color-gold)]" aria-hidden="true" />
          <h2 className="display-serif text-2xl text-[var(--color-paper)]" lang={locale}>
            {strings.studyRevokedTitle}
          </h2>
          <p className="max-w-md text-sm text-[var(--color-paper)]/85" lang={locale}>
            {strings.studyRevokedBody}
          </p>
        </div>
      ) : displayMedia ? (
        <figure
          data-study-media=""
          data-playing={playing ? "true" : "false"}
          className="theatre-viewport relative overflow-hidden rounded border border-[var(--color-line-stage)] bg-[var(--color-stage-deep)]"
        >
          <img
            src={`/${displayMedia.path}`}
            alt={displayMedia.alt[locale]}
            data-origin={displayMedia.origin}
            width={displayMedia.width ?? 1200}
            height={displayMedia.height ?? 800}
            loading="eager"
            decoding="async"
            className="theatre-stage-img"
          />
          <div className="theatre-spotlight" aria-hidden="true" />
          <div className="theatre-stage-badge" aria-hidden="true">
            <span className="theatre-stage-pulse" />
            <span>
              {study.item.raga ?? study.tradition}
              {talaLabel ? ` · ${talaLabel}` : ""}
            </span>
          </div>

          {activeMudra && activeMudra.layer === "mudra" ? (
            <div
              key={activeMudra.mudraId}
              data-active-mudra-inset={activeMudra.mudraId}
              className="theatre-mudra-inset"
            >
              <svg viewBox="0 0 100 100" className="h-11 w-11 shrink-0 text-[var(--color-gold-bright)]" aria-hidden="true">
                <path
                  d={MUDRA_CALLIGRAPHY[activeMudra.mudraId]?.path ?? ""}
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="3.4"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
              <div className="flex flex-col">
                <span className="mono-label text-[10px] text-[var(--color-gold)]" lang={locale}>
                  {strings.layerMudra}
                </span>
                <span className="display-serif text-lg leading-tight text-[var(--color-paper)]" lang={noteLocale}>
                  {labels?.mudras[activeMudra.mudraId]?.[noteLocale] ?? activeMudra.mudraId}
                </span>
              </div>
            </div>
          ) : null}

          {displayMedia.origin === "ai-concept" ? (
            <figcaption data-concept-label="" className="concept-badge absolute bottom-3 right-3 z-10" lang={locale}>
              {strings.conceptPlateCaption}
            </figcaption>
          ) : null}
        </figure>
      ) : null}

      {!isRevoked && captionMode !== "off" && activeLyric && activeLyric.layer === "lyric" ? (
        <div
          className="theatre-caption-bar rounded border border-[var(--color-line-stage)] bg-[var(--color-stage-elevated)] px-4 py-3"
          aria-live="polite"
        >
          <p className="text-sm text-[var(--color-paper)]" lang={captionMode}>
            {(captionMode === "te" ? activeLyric.te : activeLyric.en).split(/\s+/).map((w, i) => {
              const idx = getActiveLyricWordIndex(
                captionMode === "te" ? activeLyric.te : activeLyric.en,
                activeLyric.startMs,
                activeLyric.endMs,
                currentMs
              );
              return (
                <span key={`${activeLyric.id}-${i}`} className={i === idx ? "theatre-word-active" : ""}>
                  {w}{" "}
                </span>
              );
            })}
          </p>
          <p lang="und-Latn" translate="no" className="theatre-iast mt-0.5 text-xs text-[var(--color-gold-bright)]/85">{activeLyric.iast}</p>
        </div>
      ) : null}
    </>
  );
}
