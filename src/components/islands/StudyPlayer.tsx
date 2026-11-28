"use client";

import { useCallback, useEffect, useState } from "react";
import { Play, Pause, SkipBack, SkipForward, ShieldAlert } from "lucide-react";
import type { Locale, UiStrings } from "@/lib/i18n/strings";
import type { TMedia, TSource, TStudy } from "@/lib/content/loader";
import {
  clampTimeMs,
  computeProgressRatio,
  formatTimecode,
  resolveStudyPlaybackState,
} from "@/lib/theatre/cueEngine";
import { AnnotationRail, type ResolvedContextClaim } from "./AnnotationRail";

interface StudyPlayerProps {
  locale: Locale;
  strings: UiStrings;
  study: TStudy;
  media: TMedia | null;
  revoked: boolean;
  contextClaims: Record<string, ResolvedContextClaim>;
  sources: readonly TSource[];
}

const CUE_STOPS = [0, 14000, 28000, 52000] as const;

export function StudyPlayer({
  locale,
  strings,
  study,
  media,
  revoked,
  contextClaims,
  sources,
}: StudyPlayerProps) {
  const [currentMs, setCurrentMs] = useState(14000);
  const [playing, setPlaying] = useState(false);

  const playbackState = resolveStudyPlaybackState(revoked);

  const seekTo = useCallback(
    (ms: number) => {
      setCurrentMs(clampTimeMs(ms, study.durationMs));
      document.documentElement.dataset.momentDone = "theatre-cue";
    },
    [study.durationMs]
  );

  const stepCue = useCallback(
    (direction: 1 | -1) => {
      const idx = CUE_STOPS.findIndex((t) => t >= currentMs);
      const base = idx === -1 ? CUE_STOPS.length - 1 : idx;
      const next = Math.max(0, Math.min(CUE_STOPS.length - 1, base + direction));
      seekTo(CUE_STOPS[next] ?? 0);
    },
    [currentMs, seekTo]
  );

  useEffect(() => {
    if (!playing || !playbackState.mediaAllowed) return undefined;
    const id = window.setInterval(() => {
      setCurrentMs((prev) => {
        const next = prev + 250;
        return next >= study.durationMs ? 0 : next;
      });
    }, 250);
    return () => window.clearInterval(id);
  }, [playing, playbackState.mediaAllowed, study.durationMs]);

  useEffect(() => {
    const onKey = (ev: KeyboardEvent) => {
      if (ev.target instanceof HTMLInputElement || ev.target instanceof HTMLTextAreaElement) return;
      if (ev.key === "ArrowRight") {
        ev.preventDefault();
        stepCue(1);
      } else if (ev.key === "ArrowLeft") {
        ev.preventDefault();
        stepCue(-1);
      } else if (ev.key === " " && playbackState.mediaAllowed) {
        ev.preventDefault();
        setPlaying((p) => !p);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [stepCue, playbackState.mediaAllowed]);

  const progressPct = Math.round(computeProgressRatio(currentMs, study.durationMs) * 100);

  return (
    <div data-moment="theatre-cue" className="grid gap-8 lg:grid-cols-12">
      <div className="flex flex-col gap-4 lg:col-span-7">
        {playbackState.showPlacard ? (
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
        ) : media ? (
          <div
            data-study-media=""
            className="relative overflow-hidden rounded border border-[var(--color-line-stage)] bg-[var(--color-stage-deep)]"
          >
            <img
              src={`/${media.path}`}
              alt={media.alt[locale]}
              width={media.width ?? 1200}
              height={media.height ?? 800}
              loading="eager"
              decoding="async"
              className="aspect-[16/10] w-full object-cover"
            />
          </div>
        ) : null}

        <div className="flex flex-col gap-3 rounded border border-[var(--color-line-stage)] bg-[var(--color-stage-elevated)] p-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-2">
              {playbackState.mediaAllowed ? (
                <button
                  type="button"
                  onClick={() => setPlaying((p) => !p)}
                  className="hairline-btn text-sm"
                  lang={locale}
                >
                  {playing ? <Pause className="h-4 w-4" aria-hidden="true" /> : <Play className="h-4 w-4" aria-hidden="true" />}
                  {playing ? strings.studyPause : strings.studyPlay}
                </button>
              ) : null}

              <button
                type="button"
                onClick={() => stepCue(-1)}
                className="hairline-btn text-sm"
                lang={locale}
              >
                <SkipBack className="h-4 w-4" aria-hidden="true" />
                {strings.studyStepBack}
              </button>

              <button
                type="button"
                onClick={() => stepCue(1)}
                className="hairline-btn text-sm"
                lang={locale}
              >
                {strings.studyStepForward}
                <SkipForward className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <span className="mono-label text-[var(--color-gold-bright)]">
              {formatTimecode(currentMs)} / {formatTimecode(study.durationMs)}
            </span>
          </div>

          <div className="flex flex-wrap gap-2">
            {CUE_STOPS.map((ms) => (
              <button
                key={ms}
                type="button"
                onClick={() => seekTo(ms)}
                aria-pressed={currentMs === ms}
                className={`hairline-btn text-xs ${
                  currentMs === ms ? "border-[var(--color-gold)] bg-[var(--color-gold)]/20" : ""
                }`}
              >
                {formatTimecode(ms)}
              </button>
            ))}
          </div>

          <label className="flex flex-col gap-1">
            <span className="sr-only">{strings.studyCuesHeading}</span>
            <input
              type="range"
              min={0}
              max={study.durationMs}
              step={500}
              value={currentMs}
              onChange={(e) => seekTo(Number(e.target.value))}
              aria-valuetext={`${progressPct}%`}
              className="tala-slider"
            />
          </label>
        </div>
      </div>

      <div className="lg:col-span-5">
        <AnnotationRail
          locale={locale}
          strings={strings}
          annotations={study.annotations}
          currentMs={currentMs}
          onSeek={seekTo}
          contextClaims={contextClaims}
          sources={sources}
        />
      </div>
    </div>
  );
}
