// Server-safe presentational layout for the Tala Mandala instrument.
// Shared between the static TalaResting fallback and the hydrated TalaMandala island so layout geometry is identical (CLS = 0).
import type { KeyboardEvent, MouseEvent, RefObject } from "react";
import { Play, Pause, Volume2, VolumeX, Ear, EarOff, Minus, Plus } from "@/components/ui/icons";
import type { Locale, UiStrings } from "@/lib/i18n/strings";
import {
  TALA_CONFIGS,
  TALA_IDS,
  MIN_BPM,
  MAX_BPM,
  classifyBeat,
  type BeatRole,
  type TalaId,
} from "@/lib/tala/rhythmEngine";

export type TalaViewStrings = Pick<
  UiStrings,
  | "samLabel"
  | "khaliLabel"
  | "taliLabel"
  | "talaStrikeHint"
  | "actFiveTitle"
  | "talaPlay"
  | "talaPause"
  | "tanpuraLabel"
  | "synthMute"
  | "synthUnmute"
  | "bpmLabel"
  | "bpmDecrease"
  | "bpmIncrease"
  | "synthNote"
  | "talaOptInHint"
  | "talaMutedHint"
  | "talaAudioUnsupported"
  | "talaCycleLoadError"
>;

export interface TalaViewProps {
  locale: Locale;
  strings: TalaViewStrings;
  talaId: TalaId;
  bpm: number;
  activeBeat: number;
  playing: boolean;
  droneOn: boolean;
  muted: boolean;
  interactive: boolean;
  announcement?: string;
  audioNotice?: "unsupported" | "cycle-error" | null;
  showMutedHint?: boolean;
  canvasRef?: RefObject<HTMLCanvasElement | null>;
  beatRefs?: RefObject<(HTMLButtonElement | null)[]>;
  onRingClick?: (ev: MouseEvent<HTMLButtonElement>) => void;
  onStrikeBeat?: (idx: number) => void;
  onBeatKeyDown?: (ev: KeyboardEvent<HTMLButtonElement>, idx: number) => void;
  onSelectTala?: (id: TalaId) => void;
  onTogglePlay?: () => void;
  onToggleDrone?: () => void;
  onToggleMute?: () => void;
  onUnmute?: () => void;
  onChangeBpm?: (next: number) => void;
}

export function TalaView({
  locale,
  strings,
  talaId,
  bpm,
  activeBeat,
  playing,
  droneOn,
  muted,
  interactive,
  announcement = "",
  audioNotice = null,
  showMutedHint = false,
  canvasRef,
  beatRefs,
  onRingClick,
  onStrikeBeat,
  onBeatKeyDown,
  onSelectTala,
  onTogglePlay,
  onToggleDrone,
  onToggleMute,
  onUnmute,
  onChangeBpm,
}: TalaViewProps) {
  const spec = TALA_CONFIGS[talaId];
  const role = classifyBeat(spec, activeBeat);

  const roleText = (r: BeatRole) =>
    r === "sam" ? strings.samLabel : r === "khali" ? strings.khaliLabel : r === "tali" ? strings.taliLabel : "";

  const ringClass =
    "relative flex aspect-square w-full max-w-[300px] sm:max-w-[340px] items-center justify-center rounded-full border border-line-stage bg-stage-deep/65";

  const ringReadout = (
    <span
      className={
        interactive
          ? "pointer-events-none absolute flex flex-col items-center text-center"
          : "flex flex-col items-center text-center"
      }
    >
      <span className="mono-label text-[11px] text-gold">
        {activeBeat + 1} / {spec.beats}
      </span>
      <span className="display-serif text-4xl text-paper">{spec.bols[activeBeat]}</span>
      <span className="mono-label text-[10px] text-gold-bright" lang={locale}>
        {roleText(role) || "\u00A0"}
      </span>
    </span>
  );

  const beatChipClass = (isCurrent: boolean, bRole: BeatRole) => {
    const base =
      "flex min-h-[48px] min-w-[46px] shrink-0 flex-col items-center justify-center rounded-lg border px-2 py-1 text-center";
    const state = isCurrent
      ? "border-gold-bright bg-gold/25 text-paper"
      : bRole === "sam"
        ? "border-gold/55 bg-stage-elevated text-gold-bright"
        : bRole === "khali"
          ? "border-dashed border-line-stage-strong bg-stage-deep/80 text-paper/85"
          : "border-line-stage bg-stage-deep/60 text-paper/80";
    return interactive ? `native-press ${base} ${state}` : `${base} ${state}`;
  };

  const playClass =
    "hairline-btn rounded-full border border-gold/60 bg-gold/15 px-5 text-sm font-medium text-gold-bright lg:rounded-none lg:border-0 lg:border-b lg:bg-transparent lg:text-paper";

  const toggleClass = (active: boolean) =>
    `hairline-btn rounded-full border text-sm lg:rounded-none lg:border-0 lg:border-b ${
      active ? "border-gold bg-gold/20 text-gold-bright" : "border-line-stage"
    }`;

  return (
    <div data-moment="tala-strike" className="grid gap-6 lg:grid-cols-2 lg:items-center lg:gap-8">
      {interactive ? (
        <p className="sr-only" aria-live="polite">
          {announcement}
        </p>
      ) : null}
      <div className="flex min-w-0 flex-col items-center gap-4">
        {interactive ? (
          <button
            type="button"
            data-tala-ring=""
            onClick={onRingClick}
            aria-describedby="tala-strike-hint"
            className={`native-press ${ringClass}`}
          >
            <canvas ref={canvasRef} className="h-full w-full" aria-hidden="true" />
            {ringReadout}
          </button>
        ) : (
          <div data-tala-ring="" className={ringClass}>
            {ringReadout}
          </div>
        )}

        {/* Tappable & keyboard-navigable beat-sequence strip synchronized with the orbital mandala */}
        <div
          tabIndex={interactive ? undefined : 0}
          role={interactive ? "group" : "region"}
          aria-label={spec.name[locale]}
          className="no-scrollbar flex w-full max-w-full gap-1.5 overflow-x-auto pb-1 sm:flex-wrap sm:justify-center sm:overflow-visible"
        >
          {spec.bols.map((bol, idx) => {
            const bRole = classifyBeat(spec, idx);
            const bRoleLabel = roleText(bRole);
            const isCurrent = idx === activeBeat;
            const marker = bRole === "sam" ? "×" : bRole === "khali" ? "0" : bRole === "tali" ? "•" : "";
            const content = (
              <>
                <span className="mono-label text-[10px] leading-none text-gold-bright">
                  {idx + 1}
                  {marker ? <span aria-hidden="true"> {marker}</span> : null}
                  {interactive && bRoleLabel ? <span className="sr-only"> {bRoleLabel}</span> : null}
                </span>
                <span className="mt-0.5 text-xs font-medium leading-tight">{bol}</span>
              </>
            );
            return interactive ? (
              <button
                key={`${spec.id}-b-${idx}`}
                ref={(el) => {
                  if (beatRefs?.current) beatRefs.current[idx] = el;
                }}
                type="button"
                aria-pressed={isCurrent}
                onClick={() => onStrikeBeat?.(idx)}
                onKeyDown={(ev) => onBeatKeyDown?.(ev, idx)}
                className={beatChipClass(isCurrent, bRole)}
              >
                {content}
              </button>
            ) : (
              <span key={`rest-${idx}`} className={beatChipClass(isCurrent, bRole)}>
                {content}
              </span>
            );
          })}
        </div>

        <p
          id={interactive ? "tala-strike-hint" : undefined}
          className="text-center text-sm text-paper/80"
          lang={locale}
        >
          {strings.talaStrikeHint}
        </p>
      </div>

      <div className="flex min-w-0 flex-col gap-5 rounded-2xl border border-line-stage bg-stage-elevated/65 p-4 sm:p-5 lg:rounded-none lg:border-0 lg:bg-transparent lg:p-0">
        <div className="flex flex-wrap items-center gap-2 border-b border-line-stage pb-3">
          <span className="mono-label text-xs text-gold" lang={locale}>
            {spec.systemLabel[locale]}
          </span>
          <span className="mono-label text-xs text-paper/75">· {spec.angaNotation}</span>
        </div>

        <div
          tabIndex={interactive ? undefined : 0}
          className="no-scrollbar flex gap-2 overflow-x-auto pb-1 lg:flex-wrap lg:overflow-visible lg:pb-0"
          role={interactive ? "group" : "region"}
          aria-label={strings.actFiveTitle}
        >
          {TALA_IDS.map((id) => {
            const item = TALA_CONFIGS[id];
            const selected = id === talaId;
            const pillClass = `hairline-btn shrink-0 rounded-full border px-3.5 text-sm lg:rounded-none lg:border-0 lg:border-b ${
              selected && interactive ? "border-gold bg-gold/20 text-gold-bright" : "border-line-stage"
            }`;
            return interactive ? (
              <button
                key={id}
                type="button"
                aria-pressed={selected}
                onClick={() => onSelectTala?.(id)}
                lang={locale}
                className={`native-press ${pillClass}`}
              >
                {item.name[locale]}
              </button>
            ) : (
              <span key={id} lang={locale} className={pillClass}>
                {item.name[locale]}
              </span>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center gap-2.5 sm:gap-3">
          {interactive ? (
            <>
              <button type="button" onClick={onTogglePlay} className={`native-press ${playClass}`} lang={locale}>
                {playing ? (
                  <Pause className="h-4 w-4" aria-hidden="true" />
                ) : (
                  <Play className="h-4 w-4" aria-hidden="true" />
                )}
                {playing ? strings.talaPause : strings.talaPlay}
              </button>

              <button
                type="button"
                onClick={onToggleDrone}
                aria-pressed={droneOn}
                className={`native-press ${toggleClass(droneOn)}`}
                lang={locale}
              >
                {droneOn ? (
                  <Volume2 className="h-4 w-4" aria-hidden="true" />
                ) : (
                  <VolumeX className="h-4 w-4" aria-hidden="true" />
                )}
                {strings.tanpuraLabel}
              </button>

              <button
                type="button"
                onClick={onToggleMute}
                aria-pressed={muted}
                className={`native-press ${toggleClass(muted)}`}
                lang={locale}
              >
                {muted ? (
                  <EarOff className="h-4 w-4" aria-hidden="true" />
                ) : (
                  <Ear className="h-4 w-4" aria-hidden="true" />
                )}
                {strings.synthMute}
              </button>
            </>
          ) : (
            <>
              <span className={playClass} lang={locale}>
                <Play className="h-4 w-4" aria-hidden="true" />
                {strings.talaPlay}
              </span>
              <span className={toggleClass(false)} lang={locale}>
                <VolumeX className="h-4 w-4" aria-hidden="true" />
                {strings.tanpuraLabel}
              </span>
              <span className={toggleClass(false)} lang={locale}>
                <Ear className="h-4 w-4" aria-hidden="true" />
                {strings.synthMute}
              </span>
            </>
          )}

          <span className="mono-label ml-auto text-gold-bright">{bpm} BPM</span>
        </div>

        <div className="flex flex-col gap-1.5 text-sm text-paper/85">
          {interactive ? (
            <label htmlFor="tala-bpm-slider" lang={locale}>
              {strings.bpmLabel}
            </label>
          ) : (
            <span lang={locale}>{strings.bpmLabel}</span>
          )}
          <div className="flex items-center gap-2.5">
            {interactive ? (
              <>
                <button
                  type="button"
                  onClick={() => onChangeBpm?.(bpm - 4)}
                  aria-label={strings.bpmDecrease}
                  className="native-press touch-target inline-flex items-center justify-center rounded-full border border-line-stage-strong bg-stage-deep/80 text-paper hover:border-gold-bright hover:text-gold-bright"
                >
                  <Minus className="h-4 w-4" aria-hidden="true" />
                </button>
                <input
                  id="tala-bpm-slider"
                  type="range"
                  min={MIN_BPM}
                  max={MAX_BPM}
                  value={bpm}
                  aria-valuetext={`${bpm} BPM`}
                  onChange={(e) => onChangeBpm?.(Number(e.target.value))}
                  className="tala-slider flex-1"
                />
                <button
                  type="button"
                  onClick={() => onChangeBpm?.(bpm + 4)}
                  aria-label={strings.bpmIncrease}
                  className="native-press touch-target inline-flex items-center justify-center rounded-full border border-line-stage-strong bg-stage-deep/80 text-paper hover:border-gold-bright hover:text-gold-bright"
                >
                  <Plus className="h-4 w-4" aria-hidden="true" />
                </button>
              </>
            ) : (
              <>
                <span
                  className="touch-target inline-flex items-center justify-center rounded-full border border-line-stage-strong bg-stage-deep/80 text-paper/70"
                  aria-hidden="true"
                >
                  <Minus className="h-4 w-4" />
                </span>
                <input
                  type="range"
                  disabled
                  defaultValue={bpm}
                  min={MIN_BPM}
                  max={MAX_BPM}
                  aria-label={strings.bpmLabel}
                  aria-valuetext={`${bpm} BPM`}
                  className="tala-slider flex-1"
                />
                <span
                  className="touch-target inline-flex items-center justify-center rounded-full border border-line-stage-strong bg-stage-deep/80 text-paper/70"
                  aria-hidden="true"
                >
                  <Plus className="h-4 w-4" />
                </span>
              </>
            )}
          </div>
        </div>

        {interactive && audioNotice ? (
          <p
            role="status"
            aria-live="polite"
            data-tala-notice={audioNotice}
            lang={locale}
            className="border border-line-stage-strong bg-stage-elevated px-4 py-3 text-sm text-paper"
          >
            {audioNotice === "unsupported" ? strings.talaAudioUnsupported : strings.talaCycleLoadError}
          </p>
        ) : null}

        {interactive && muted && showMutedHint ? (
          <div
            role="status"
            aria-live="polite"
            data-tala-muted-hint=""
            className="flex flex-wrap items-center justify-between gap-3 border border-line-stage-strong bg-stage-elevated px-4 py-3 text-sm text-paper"
          >
            <span lang={locale}>{strings.talaMutedHint}</span>
            <button type="button" onClick={onUnmute} className="hairline-btn text-sm" lang={locale}>
              {strings.synthUnmute}
            </button>
          </div>
        ) : null}

        <div className="flex flex-col gap-1.5 border-t border-line-stage pt-3">
          <p
            role={interactive && muted ? "status" : undefined}
            className={`min-h-[2.25rem] text-xs leading-relaxed ${muted ? "text-gold-bright" : "text-paper/80"}`}
            lang={locale}
          >
            {muted ? strings.talaMutedHint : strings.talaOptInHint}
          </p>
          <p className="text-xs text-paper/75" lang={locale}>
            {strings.synthNote}
          </p>
        </div>
      </div>
    </div>
  );
}
