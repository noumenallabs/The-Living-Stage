"use client";

import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { Play, Pause, Volume2, VolumeX, Ear, EarOff } from "@/components/ui/icons";
import type { Locale, UiStrings } from "@/lib/i18n/strings";
import {
  TALA_CONFIGS,
  MIN_BPM,
  MAX_BPM,
  type BeatRole,
  type TalaId,
  type TalaRuntimeSpec,
  beatIntervalMs,
  advanceBeat,
  clampBpm,
  classifyBeat,
} from "@/lib/tala/rhythmEngine";
import { ShareButton } from "@/components/islands/ShareButton";
import { parseTalaParams, updateStudyParams } from "@/lib/url/studyState";
import { soundscape } from "@/lib/audio/soundscape";
import { strikeBol } from "@/lib/audio/strike";
import { BASE_R, CANVAS_SIZE, drawTalaMandala } from "@/lib/tala/drawMandala";
import type { CycleHandle } from "@/lib/tala/cycleEngine";
import { prefersReducedMotion } from "@/styles/motion";

interface TalaMandalaProps {
  locale: Locale;
  strings: UiStrings;
}

const TALA_IDS: readonly TalaId[] = ["adi", "rupaka", "misra-chapu", "khanda-chapu", "teentaal"];
const serverDroneFalse = () => false;

type CycleEngine = typeof import("@/lib/tala/cycleEngine");
let cycleEngine: Promise<CycleEngine> | null = null;
// Loaded on the first Start, so the home page does not carry the tala cycle engine.
const loadCycleEngine = () => (cycleEngine ??= import("@/lib/tala/cycleEngine"));

function markStrikeDone(): void { document.documentElement.dataset.momentDone = "tala-strike"; }

function readInitialTalaState(): { talaId: TalaId; bpm: number; hasAny: boolean } {
  if (typeof window === "undefined") {
    return { talaId: "adi", bpm: TALA_CONFIGS.adi.defaultBpm, hasAny: false };
  }
  const parsed = parseTalaParams(window.location.search);
  const talaId: TalaId = parsed.talaId ?? "adi";
  const bpm = parsed.bpm ?? TALA_CONFIGS[talaId].defaultBpm;
  return { talaId, bpm, hasAny: parsed.hasAny };
}

export function TalaMandala({ locale, strings }: TalaMandalaProps) {
  const [initial] = useState(readInitialTalaState);
  const [talaId, setTalaId] = useState<TalaId>(initial.talaId);
  const [bpm, setBpm] = useState<number>(initial.bpm);
  const [playing, setPlaying] = useState(false);
  const [activeBeat, setActiveBeat] = useState(0);
  const droneOn = useSyncExternalStore(soundscape.subscribeDrone, soundscape.isDroneActive, serverDroneFalse);
  const muted = useSyncExternalStore(soundscape.subscribeMute, soundscape.isMuted, serverDroneFalse);
  const [announcement, setAnnouncement] = useState("");
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const cycleRef = useRef<CycleHandle | null>(null);
  const cycleToken = useRef(0);
  // The ring is painted straight onto the canvas. The pulse decays in a frame loop that never re-renders React,
  // and a strike paints in the same handler that schedules its sound (spec v11 9.4: the ring starts on the same frame).
  const pulseRef = useRef(0);
  const pulseFrame = useRef(0);
  const ringRef = useRef<{ idx: number; spec: TalaRuntimeSpec }>({ idx: 0, spec: TALA_CONFIGS[initial.talaId] });

  useEffect(() => {
    if (initial.hasAny) {
      updateStudyParams({ tala: initial.talaId, bpm: String(initial.bpm) });
    }
  }, [initial]);

  const spec = TALA_CONFIGS[talaId];
  const role = classifyBeat(spec, activeBeat);

  const paintRing = useCallback(() => {
    const { idx, spec: s } = ringRef.current;
    if (canvasRef.current) drawTalaMandala(canvasRef.current, s, idx, pulseRef.current);
  }, []);

  const kickPulse = (beatIdx: number, s: TalaRuntimeSpec) => {
    ringRef.current = { idx: beatIdx, spec: s };
    pulseRef.current = prefersReducedMotion() ? 0 : 1;
    paintRing();
    if (pulseRef.current === 0 || pulseFrame.current !== 0) return;
    const step = () => {
      pulseRef.current = pulseRef.current > 0.05 ? pulseRef.current * 0.86 : 0;
      paintRing();
      pulseFrame.current = pulseRef.current > 0 ? window.requestAnimationFrame(step) : 0;
    };
    pulseFrame.current = window.requestAnimationFrame(step);
  };

  useEffect(() => {
    ringRef.current = { idx: activeBeat, spec };
    paintRing();
  }, [activeBeat, spec, paintRing]);

  useEffect(() => () => window.cancelAnimationFrame(pulseFrame.current), []);

  const stopCycle = useCallback(() => {
    cycleToken.current += 1;
    cycleRef.current?.stop();
    cycleRef.current = null;
  }, []);

  useEffect(() => stopCycle, [stopCycle]);

  // Spec v11 9.4: the first strike must sound within one short task. Once the visitor has interacted with the page,
  // the audio graph is built in idle time, so the strike itself only schedules its stroke.
  useEffect(() => {
    const idle = (fn: () => void) =>
      typeof window.requestIdleCallback === "function" ? window.requestIdleCallback(fn) : window.setTimeout(fn, 0);
    const warm = () => idle(soundscape.prewarm);
    if (navigator.userActivation?.hasBeenActive) {
      warm();
      return undefined;
    }
    const opts = { once: true, passive: true } as const;
    window.addEventListener("pointerdown", warm, opts);
    window.addEventListener("keydown", warm, opts);
    return () => {
      window.removeEventListener("pointerdown", warm);
      window.removeEventListener("keydown", warm);
    };
  }, []);

  // A performance video takes over the sound, so the tala cycle stops (spec 3.4).
  useEffect(() => {
    const onVideoPlay = () => {
      stopCycle();
      setPlaying(false);
    };
    window.addEventListener("ls:video-play", onVideoPlay);
    return () => window.removeEventListener("ls:video-play", onVideoPlay);
  }, [stopCycle]);

  // Visible beat, announcement and ls:beat. Called from audio-aligned timers or from clicks.
  const landBeat = (beatIdx: number, beatRole: BeatRole, cycleSpec: TalaRuntimeSpec, manual: boolean) => {
    setActiveBeat(beatIdx);
    kickPulse(beatIdx, cycleSpec);
    // While the cycle plays, only Sam is announced, to avoid chatter.
    if (!manual && beatRole !== "sam") return;
    const detail = manual ? (beatRole === "sam" ? 1 : 0.45) : 0.9;
    window.dispatchEvent(new CustomEvent("ls:beat", { detail }));
    if (manual) markStrikeDone();
    const label = beatRole === "sam" ? strings.samLabel : beatRole === "tali" ? strings.taliLabel : beatRole === "khali" ? strings.khaliLabel : "";
    setAnnouncement(`${beatIdx + 1} / ${cycleSpec.beats}${label ? ` · ${label}` : ""}`);
  };

  const startCycle = (cycleSpec: TalaRuntimeSpec, cycleBpm: number) => {
    const ctx = soundscape.getContext(); // created inside the click, so the browser allows audio
    if (!ctx) return;
    stopCycle();
    const token = cycleToken.current;
    setPlaying(true);
    markStrikeDone();
    void loadCycleEngine().then((engine) => {
      if (token !== cycleToken.current) return; // paused or re-targeted while the engine loaded
      cycleRef.current = engine.startTalaCycle(ctx, cycleSpec, cycleBpm, (idx, role) => landBeat(idx, role, cycleSpec, false));
    });
  };

  const togglePlay = () => {
    if (playing) {
      stopCycle();
      setPlaying(false);
      return;
    }
    startCycle(spec, bpm);
  };

  const handleSelectTala = (nextId: TalaId) => {
    const nextSpec = TALA_CONFIGS[nextId];
    setTalaId(nextId);
    setBpm(nextSpec.defaultBpm);
    setActiveBeat(0);
    updateStudyParams({ tala: nextId, bpm: String(nextSpec.defaultBpm) });
    if (playing) startCycle(nextSpec, nextSpec.defaultBpm);
  };

  // A tempo change keeps the cycle's phase; it does not restart from Sam.
  const handleBpm = (next: number) => {
    const clamped = clampBpm(next);
    setBpm(clamped);
    updateStudyParams({ tala: talaId, bpm: String(clamped) });
    cycleRef.current?.setInterval(beatIntervalMs(clamped) / 1000);
  };

  const strikeManual = (beatIndex: number) => {
    const beatRole = classifyBeat(spec, beatIndex);
    // The stroke is scheduled here, in the click, so it does not wait for the engine import or a React render.
    strikeBol(spec.bols[beatIndex] ?? "", beatRole, spec.system, undefined, 0.95);
    landBeat(beatIndex, beatRole, spec, true);
  };

  const handleRingClick = (ev: React.MouseEvent<HTMLButtonElement>) => {
    // Keyboard activation (Enter or Space) has detail 0 and no pointer position.
    if (ev.detail === 0) {
      strikeManual(advanceBeat(activeBeat, spec.beats));
      return;
    }

    const rect = ev.currentTarget.getBoundingClientRect();
    const clickX = ((ev.clientX - rect.left) / Math.max(1, rect.width)) * CANVAS_SIZE;
    const clickY = ((ev.clientY - rect.top) / Math.max(1, rect.height)) * CANVAS_SIZE;
    const cx = CANVAS_SIZE / 2;
    const cy = CANVAS_SIZE / 2;
    const distFromCenter = Math.hypot(clickX - cx, clickY - cy);

    // If user clicked near the perimeter ring, jump directly to the nearest beat node
    if (distFromCenter >= BASE_R * 0.65) {
      let bestIdx = 0;
      let bestDist = Number.POSITIVE_INFINITY;
      for (let i = 0; i < spec.beats; i++) {
        const angle = (i / spec.beats) * Math.PI * 2 - Math.PI / 2;
        const bx = cx + Math.cos(angle) * BASE_R;
        const by = cy + Math.sin(angle) * BASE_R;
        const d = Math.hypot(clickX - bx, clickY - by);
        if (d < bestDist) {
          bestDist = d;
          bestIdx = i;
        }
      }
      strikeManual(bestIdx);
      return;
    }

    strikeManual(advanceBeat(activeBeat, spec.beats));
  };

  return (
    <div data-moment="tala-strike" className="grid gap-8 lg:grid-cols-2 lg:items-center">
      <p className="sr-only" aria-live="polite">
        {announcement}
      </p>
      <div className="flex flex-col items-center gap-4">
        <button
          type="button"
          data-tala-ring=""
          onClick={handleRingClick}
          aria-label={strings.talaStrikeHint}
          className="relative flex aspect-square w-full max-w-[340px] items-center justify-center rounded-full border border-[var(--color-line-stage)] bg-[var(--color-stage-deep)]/65"
        >
          <canvas ref={canvasRef} className="h-full w-full" aria-hidden="true" />
          <span className="pointer-events-none absolute flex flex-col items-center text-center">
            <span className="mono-label text-[11px] text-[var(--color-gold)]">
              {activeBeat + 1} / {spec.beats}
            </span>
            <span className="display-serif text-4xl text-[var(--color-paper)]">
              {spec.bols[activeBeat]}
            </span>
            <span className="mono-label text-[10px] text-[var(--color-gold-bright)]" lang={locale}>
              {role === "sam"
                ? strings.samLabel
                : role === "khali"
                  ? strings.khaliLabel
                  : role === "tali"
                    ? strings.taliLabel
                    : "\u00A0"}
            </span>
          </span>
        </button>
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

        <div className="flex flex-wrap gap-2" role="group" aria-label={strings.actFiveTitle}>
          {TALA_IDS.map((id) => {
            const item = TALA_CONFIGS[id];
            const selected = id === talaId;
            return (
              <button
                key={id}
                type="button"
                aria-pressed={selected}
                onClick={() => handleSelectTala(id)}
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
          <button
            type="button"
            onClick={togglePlay}
            className="hairline-btn px-5 text-sm font-medium"
            lang={locale}
          >
            {playing ? <Pause className="h-4 w-4" aria-hidden="true" /> : <Play className="h-4 w-4" aria-hidden="true" />}
            {playing ? strings.talaPause : strings.talaPlay}
          </button>

          <button
            type="button"
            onClick={() => soundscape.toggleTanpura()}
            aria-pressed={droneOn}
            className={`hairline-btn text-sm ${droneOn ? "border-[var(--color-gold)] bg-[var(--color-gold)]/20 text-[var(--color-gold-bright)]" : ""}`}
            lang={locale}
          >
            {droneOn ? <Volume2 className="h-4 w-4" aria-hidden="true" /> : <VolumeX className="h-4 w-4" aria-hidden="true" />}
            {strings.tanpuraLabel}
          </button>

          <button
            type="button"
            onClick={() => soundscape.setMuted(!muted)}
            aria-pressed={muted}
            className="hairline-btn text-sm"
            lang={locale}
          >
            {muted ? <EarOff className="h-4 w-4" aria-hidden="true" /> : <Ear className="h-4 w-4" aria-hidden="true" />}
            {muted ? strings.synthUnmute : strings.synthMute}
          </button>

          <ShareButton
            locale={locale}
            shareLabel={strings.shareLabel}
            shareCopied={strings.shareCopied}
            shareFailed={strings.shareFailed}
            title={spec.name[locale]}
            params={{ tala: talaId, bpm: String(bpm) }}
          />

          <span className="mono-label text-[var(--color-gold-bright)]">{bpm} BPM</span>
        </div>

        <label className="flex flex-col gap-1 text-sm text-[var(--color-paper)]/85" lang={locale}>
          <span>{strings.bpmLabel}</span>
          <input
            type="range"
            min={MIN_BPM}
            max={MAX_BPM}
            value={bpm}
            onChange={(e) => handleBpm(Number(e.target.value))}
            className="tala-slider"
          />
        </label>

        <p className="text-xs text-[var(--color-paper)]/75" lang={locale}>
          {strings.synthNote}
        </p>
      </div>
    </div>
  );
}
