// Server-safe presentational view shared by TalaResting (static server HTML) and TalaMandala (hydrated client island).
// No "use client", hooks, browser globals, audio modules, or canvas helpers so resting renders add zero client JS.
import type { MouseEvent, ReactNode } from "react";
import { Play, Pause, Volume2, VolumeX, Ear, EarOff } from "@/components/ui/icons";
import type { Locale, UiStrings } from "@/lib/i18n/strings";
import {
  TALA_IDS,
  TALA_CONFIGS,
  MIN_BPM,
  MAX_BPM,
  classifyBeat,
  type TalaId,
} from "@/lib/tala/rhythmEngine";

export interface TalaInteractiveProps {
  playing: boolean;
  droneOn: boolean;
  muted: boolean;
  announcement: string;
  ringCanvas: ReactNode;
  onRingClick: (ev: MouseEvent<HTMLButtonElement>) => void;
  onSelectTala: (id: TalaId) => void;
  onTogglePlay: () => void;
  onToggleTanpura: () => void;
  onToggleMute: () => void;
  onBpmChange: (bpm: number) => void;
}

export interface TalaViewProps {
  locale: Locale;
  strings: UiStrings;
  talaId: TalaId;
  bpm: number;
  activeBeat: number;
  interactive?: TalaInteractiveProps;
}

const RING_CLASS_NAME =
  "relative flex aspect-square w-full max-w-[340px] items-center justify-center rounded-full border border-[var(--color-line-stage)] bg-[var(--color-stage-deep)]/65";

export function TalaView({ locale, strings, talaId, bpm, activeBeat, interactive }: TalaViewProps) {
  const spec = TALA_CONFIGS[talaId];
  const role = classifyBeat(spec, activeBeat);
  const roleLabel =
    role === "sam"
      ? strings.samLabel
      : role === "khali"
        ? strings.khaliLabel
        : role === "tali"
          ? strings.taliLabel
          : "\u00A0";

  const bolStack = (
    <span
      className={`${interactive ? "pointer-events-none absolute " : ""}flex flex-col items-center text-center`}
    >
      <span className="mono-label text-[11px] text-[var(--color-gold)]">
        {activeBeat + 1} / {spec.beats}
      </span>
      <span className="display-serif text-4xl text-[var(--color-paper)]">
        {spec.bols[activeBeat]}
      </span>
      <span className="mono-label text-[10px] text-[var(--color-gold-bright)]" lang={locale}>
        {roleLabel}
      </span>
    </span>
  );

  return (
    <div data-moment="tala-strike" className="grid gap-8 lg:grid-cols-2 lg:items-center">
      {interactive ? (
        <p className="sr-only" aria-live="polite">
          {interactive.announcement}
        </p>
      ) : null}

      <div className="flex flex-col items-center gap-4">
        {interactive ? (
          <button
            type="button"
            data-tala-ring=""
            onClick={interactive.onRingClick}
            aria-label={strings.talaStrikeHint}
            className={RING_CLASS_NAME}
          >
            {interactive.ringCanvas}
            {bolStack}
          </button>
        ) : (
          <div data-tala-ring="" className={RING_CLASS_NAME}>
            {bolStack}
          </div>
        )}
        <p className="text-center text-sm text-[var(--color-paper)]/80" lang={locale}>
          {strings.talaStrikeHint}
        </p>
      </div>

      <div className="flex flex-col gap-5">
        <div className="flex flex-wrap items-center gap-2 border-b border-[var(--color-line-stage)] pb-3">
          <span className="mono-label text-xs text-[var(--color-gold)]" lang={locale}>
            {spec.systemLabel[locale]}
          </span>
          <span className="mono-label text-xs text-[var(--color-paper)]/75">
            · {spec.angaNotation}
          </span>
        </div>

        <div
          className="flex flex-wrap gap-2"
          role={interactive ? "group" : undefined}
          aria-label={interactive ? strings.actFiveTitle : undefined}
        >
          {TALA_IDS.map((id) => {
            const item = TALA_CONFIGS[id];
            if (!interactive) {
              return (
                <span key={id} lang={locale} className="hairline-btn text-sm">
                  {item.name[locale]}
                </span>
              );
            }
            const selected = id === talaId;
            return (
              <button
                key={id}
                type="button"
                aria-pressed={selected}
                onClick={() => interactive.onSelectTala(id)}
                lang={locale}
                className={`hairline-btn text-sm ${
                  selected ? "border-[var(--color-gold)] bg-[var(--color-gold)]/15 text-[var(--color-gold-bright)]" : ""
                }`}
              >
                {item.name[locale]}
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {interactive ? (
            <>
              <button
                type="button"
                onClick={interactive.onTogglePlay}
                className="hairline-btn px-5 text-sm font-medium"
                lang={locale}
              >
                {interactive.playing ? (
                  <Pause className="h-4 w-4" aria-hidden="true" />
                ) : (
                  <Play className="h-4 w-4" aria-hidden="true" />
                )}
                {interactive.playing ? strings.talaPause : strings.talaPlay}
              </button>

              <button
                type="button"
                onClick={interactive.onToggleTanpura}
                aria-pressed={interactive.droneOn}
                className={`hairline-btn text-sm ${
                  interactive.droneOn
                    ? "border-[var(--color-gold)] bg-[var(--color-gold)]/20 text-[var(--color-gold-bright)]"
                    : ""
                }`}
                lang={locale}
              >
                {interactive.droneOn ? (
                  <Volume2 className="h-4 w-4" aria-hidden="true" />
                ) : (
                  <VolumeX className="h-4 w-4" aria-hidden="true" />
                )}
                {strings.tanpuraLabel}
              </button>

              <button
                type="button"
                onClick={interactive.onToggleMute}
                aria-pressed={interactive.muted}
                className="hairline-btn text-sm"
                lang={locale}
              >
                {interactive.muted ? (
                  <EarOff className="h-4 w-4" aria-hidden="true" />
                ) : (
                  <Ear className="h-4 w-4" aria-hidden="true" />
                )}
                {interactive.muted ? strings.synthUnmute : strings.synthMute}
              </button>
            </>
          ) : (
            <>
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
            </>
          )}
          <span className="mono-label text-[var(--color-gold-bright)]">{bpm} BPM</span>
        </div>

        <label className="flex flex-col gap-1 text-sm text-[var(--color-paper)]/85" lang={locale}>
          <span>{strings.bpmLabel}</span>
          {interactive ? (
            <input
              type="range"
              min={MIN_BPM}
              max={MAX_BPM}
              value={bpm}
              onChange={(e) => interactive.onBpmChange(Number(e.target.value))}
              className="tala-slider"
            />
          ) : (
            <input
              type="range"
              disabled
              defaultValue={bpm}
              min={MIN_BPM}
              max={MAX_BPM}
              className="tala-slider"
            />
          )}
        </label>

        <p className="text-xs text-[var(--color-paper)]/75" lang={locale}>
          {strings.synthNote}
        </p>
      </div>
    </div>
  );
}
