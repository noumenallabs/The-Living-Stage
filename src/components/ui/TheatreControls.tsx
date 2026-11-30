import { useEffect, useRef, useState, type CSSProperties, type PointerEvent as ReactPointerEvent } from "react";
import { Play, Pause, RotateCcw, RotateCw } from "lucide-react";
import type { Locale, UiStrings } from "@/lib/i18n/strings";
import type { TStudy } from "@/lib/content/loader";
import {
  PLAYBACK_SPEEDS,
  SEEK_DELTA_MS,
  computeProgressRatio,
  formatTimecode,
  stepByDeltaMs,
  type OverlapWindow,
  type PlaybackSpeed,
} from "@/lib/theatre/cueEngine";
import { prefersReducedMotion } from "@/styles/motion";
import { sliderKeyTargetMs } from "@/lib/theatre/transport";

export type CaptionMode = "off" | "en" | "te";

interface TheatreControlsProps {
  locale: Locale;
  strings: UiStrings;
  study: TStudy;
  currentMs: number;
  playing: boolean;
  isRevoked: boolean;
  mediaAllowed: boolean;
  percussionUnavailable: boolean;
  speed: PlaybackSpeed;
  captionMode: CaptionMode;
  noteLocale: Locale;
  overlaps: readonly OverlapWindow[];
  waveform: readonly number[];
  onSeek: (ms: number) => void;
  onTogglePlay: () => void;
  onSpeedChange: (speed: PlaybackSpeed) => void;
  onCaptionModeChange: (mode: CaptionMode) => void;
  onNoteLocaleChange: (loc: Locale) => void;
}

export function TheatreControls({
  locale,
  strings,
  study,
  currentMs,
  playing,
  isRevoked,
  mediaAllowed,
  percussionUnavailable,
  speed,
  captionMode,
  noteLocale,
  overlaps,
  waveform,
  onSeek,
  onTogglePlay,
  onSpeedChange,
  onCaptionModeChange,
  onNoteLocaleChange,
}: TheatreControlsProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const timelineRef = useRef<HTMLDivElement | null>(null);
  const draggingRef = useRef(false);
  const [timelineWidth, setTimelineWidth] = useState(0);

  // Measure the timeline (not the canvas) so the canvas bitmap never feeds back into the grid track width.
  useEffect(() => {
    const el = timelineRef.current;
    if (!el) return;
    setTimelineWidth(Math.round(el.clientWidth));
    if (typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver((entries) => {
      const w = Math.round(entries[0]?.contentRect.width ?? 0);
      setTimelineWidth((prev) => (prev === w ? prev : w));
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || timelineWidth <= 0) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    const width = Math.max(120, timelineWidth);
    const height = 48;
    if (canvas.width !== Math.round(width * dpr) || canvas.height !== Math.round(height * dpr)) {
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
    }

    ctx.save();
    ctx.scale(dpr, dpr);
    ctx.clearRect(0, 0, width, height);

    const progress = computeProgressRatio(currentMs, study.durationMs);
    const stepX = width / waveform.length;
    const barW = Math.max(2, stepX * 0.56);
    const reduced = prefersReducedMotion();

    waveform.forEach((amp, i) => {
      const ratio = i / waveform.length;
      const pulse = playing && !reduced && !isRevoked ? 1 + Math.sin(currentMs * 0.008 + i * 0.6) * 0.1 : 1;
      const barH = Math.max(4, amp * (height - 14) * pulse);
      const x = i * stepX + (stepX - barW) / 2;
      const y = (height - 6 - barH) / 2;

      if (isRevoked) {
        ctx.fillStyle = ratio <= progress ? "rgba(224, 122, 104, 0.72)" : "rgba(224, 122, 104, 0.25)";
      } else {
        ctx.fillStyle = ratio <= progress ? "rgba(232, 199, 148, 0.92)" : "rgba(196, 155, 99, 0.32)";
      }
      ctx.fillRect(x, y, barW, barH);
    });

    // Chapter notch ticks along bottom edge of waveform
    if (study.chapters) {
      ctx.fillStyle = "rgba(232, 199, 148, 0.65)";
      for (const ch of study.chapters) {
        const cx = computeProgressRatio(ch.startMs, study.durationMs) * width;
        ctx.fillRect(Math.max(0, cx - 0.75), height - 6, 1.5, 6);
      }
    }

    const px = progress * width;
    ctx.fillStyle = isRevoked ? "rgba(224, 122, 104, 1)" : "rgba(243, 239, 231, 1)";
    ctx.fillRect(Math.max(0, px - 1), 2, 2, height - 4);
    ctx.restore();
  }, [currentMs, isRevoked, playing, study.chapters, study.durationMs, timelineWidth, waveform]);

  const scrubFromClientX = (clientX: number) => {
    const el = timelineRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const ratio = Math.max(0, Math.min(1, (clientX - rect.left) / Math.max(1, rect.width)));
    onSeek(ratio * study.durationMs);
  };

  const handlePointerDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    draggingRef.current = true;
    e.currentTarget.setPointerCapture(e.pointerId);
    scrubFromClientX(e.clientX);
  };

  const handlePointerMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (!draggingRef.current) return;
    scrubFromClientX(e.clientX);
  };

  const handlePointerUp = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (!draggingRef.current) return;
    draggingRef.current = false;
    e.currentTarget.releasePointerCapture(e.pointerId);
  };

  return (
    <div className="flex flex-col gap-2 rounded border border-[var(--color-line-stage)] bg-[var(--color-stage-elevated)] p-3">
      <div className="relative min-w-0">
        <div
          ref={timelineRef}
          role="slider"
          tabIndex={0}
          aria-label={strings.theatreTimelineLabel}
          aria-valuemin={0}
          aria-valuemax={study.durationMs}
          aria-valuenow={Math.round(currentMs)}
          aria-valuetext={`${formatTimecode(currentMs)} / ${formatTimecode(study.durationMs)}`}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onKeyDown={(e) => {
            const target = sliderKeyTargetMs(e.key, currentMs, study.durationMs);
            if (target === null) return;
            e.preventDefault();
            onSeek(target);
          }}
          className="theatre-timeline"
        >
          <canvas ref={canvasRef} className="theatre-wave-canvas" aria-hidden="true" />
        </div>
      <div role="group" aria-label={strings.theatreTimelineLabel} className="pointer-events-none absolute inset-0">
        {overlaps.map((ov) => {
          const pct = computeProgressRatio(ov.cueMs, study.durationMs) * 100;
          const active = currentMs >= ov.startMs && currentMs <= ov.endMs;
          const posStyle = { "--cue-x": `${pct.toFixed(2)}%` } as CSSProperties;
          return (
            <button
              key={ov.id}
              type="button"
              style={posStyle}
              data-overlap-diamond=""
              data-active={active ? "true" : "false"}
              onClick={(e) => {
                e.stopPropagation();
                onSeek(ov.cueMs);
              }}
              aria-label={ov.label}
              className="theatre-diamond pointer-events-auto"
            >
              <span className="theatre-diamond-tag">{ov.label}</span>
              <span className="theatre-diamond-gem" aria-hidden="true" />
            </button>
          );
        })}
      </div>
      </div>

      {study.chapters && study.chapters.length > 0 ? (
        <div role="group" aria-label={strings.theatreChaptersLabel} className="theatre-chapters">
          {study.chapters.map((ch, idx) => {
            const nextStart = study.chapters?.[idx + 1]?.startMs ?? study.durationMs;
            const active = currentMs >= ch.startMs && currentMs < nextStart;
            return (
              <button
                key={ch.id}
                type="button"
                onClick={() => onSeek(ch.startMs)}
                aria-pressed={active}
                lang={locale}
                className={`hairline-btn shrink-0 px-2.5 text-xs ${
                  active ? "border-[var(--color-gold)] bg-[var(--color-gold)]/20 text-[var(--color-gold-bright)]" : ""
                }`}
              >
                {formatTimecode(ch.startMs)} · {ch.label[locale]}
              </button>
            );
          })}
        </div>
      ) : null}

      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-1.5">
          {mediaAllowed ? (
            <button type="button" onClick={onTogglePlay} className="hairline-btn px-3 text-sm" lang={locale}>
              {playing ? <Pause className="h-4 w-4" aria-hidden="true" /> : <Play className="h-4 w-4" aria-hidden="true" />}
              {playing ? strings.studyPause : strings.studyPlay}
            </button>
          ) : null}
          <button
            type="button"
            onClick={() => onSeek(stepByDeltaMs(currentMs, -SEEK_DELTA_MS, study.durationMs))}
            className="hairline-btn px-2.5 text-xs"
            aria-label={strings.studyStepBack}
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" /> -5s
          </button>
          <button
            type="button"
            onClick={() => onSeek(stepByDeltaMs(currentMs, SEEK_DELTA_MS, study.durationMs))}
            className="hairline-btn px-2.5 text-xs"
            aria-label={strings.studyStepForward}
          >
            +5s <RotateCw className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>
        <span className="mono-label text-[var(--color-gold-bright)]">
          {formatTimecode(currentMs)} / {formatTimecode(study.durationMs)}
        </span>
      </div>

      {percussionUnavailable ? (
        <p className="mono-label text-[10px] text-[var(--color-paper)]/70" lang={locale}>
          {strings.theatrePercussionUnavailable}
        </p>
      ) : null}

      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[var(--color-line-stage)] pt-2">
        <div className="flex flex-wrap items-center gap-3">
          <div role="radiogroup" aria-label={strings.theatreSpeedLabel} className="flex items-center gap-1">
            <span className="mono-label text-[10px] text-[var(--color-paper)]/70" lang={locale}>
              {strings.theatreSpeedLabel}
            </span>
            {PLAYBACK_SPEEDS.map((v) => (
              <button
                key={v}
                type="button"
                role="radio"
                aria-checked={speed === v}
                onClick={() => onSpeedChange(v)}
                className={`hairline-btn px-2 text-xs ${speed === v ? "border-[var(--color-gold)] text-[var(--color-gold-bright)]" : ""}`}
              >
                {v}×
              </button>
            ))}
          </div>

          <div role="radiogroup" aria-label={strings.theatreCaptionLabel} className="flex items-center gap-1">
            <span className="mono-label text-[10px] text-[var(--color-paper)]/70" lang={locale}>
              {strings.theatreCaptionLabel}
            </span>
            {(["off", "en", "te"] as const).map((m) => (
              <button
                key={m}
                type="button"
                role="radio"
                aria-checked={captionMode === m}
                onClick={() => onCaptionModeChange(m)}
                className={`hairline-btn px-2 text-xs ${captionMode === m ? "border-[var(--color-gold)] text-[var(--color-gold-bright)]" : ""}`}
              >
                {m === "off" ? strings.theatreCaptionOff : m.toUpperCase()}
              </button>
            ))}
          </div>

          <div role="radiogroup" aria-label={strings.theatreNoteLabel} className="flex items-center gap-1">
            <span className="mono-label text-[10px] text-[var(--color-paper)]/70" lang={locale}>
              {strings.theatreNoteLabel}
            </span>
            {(["en", "te"] as const).map((n) => (
              <button
                key={n}
                type="button"
                role="radio"
                aria-checked={noteLocale === n}
                onClick={() => onNoteLocaleChange(n)}
                className={`hairline-btn px-2 text-xs ${noteLocale === n ? "border-[var(--color-gold)] text-[var(--color-gold-bright)]" : ""}`}
              >
                {n.toUpperCase()}
              </button>
            ))}
          </div>
        </div>

        <span className="theatre-keys-hint mono-label text-[10px] text-[var(--color-paper)]/65" lang={locale}>
          {strings.theatreKeysHint}
        </span>
      </div>
    </div>
  );
}
