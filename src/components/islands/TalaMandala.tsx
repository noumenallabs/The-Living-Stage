"use client";

import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import type { Locale, UiStrings } from "@/lib/i18n/strings";
import {
  TALA_CONFIGS,
  type BeatRole,
  type TalaId,
  type TalaRuntimeSpec,
  beatIntervalMs,
  advanceBeat,
  classifyBeat,
} from "@/lib/tala/rhythmEngine";
import { soundscape } from "@/lib/audio/soundscape";
import { strikeBol } from "@/lib/audio/strike";
import { BASE_R, CANVAS_SIZE, drawTalaMandala } from "@/lib/tala/drawMandala";
import type { CycleHandle } from "@/lib/tala/cycleEngine";
import { prefersReducedMotion } from "@/styles/motion";
import { TalaView } from "@/components/islands/TalaView";

interface TalaMandalaProps {
  locale: Locale;
  strings: UiStrings;
}

const serverDroneFalse = () => false;

type CycleEngine = typeof import("@/lib/tala/cycleEngine");
let cycleEngine: Promise<CycleEngine> | null = null;
// Loaded on the first Start, so the home page does not carry the tala cycle engine.
const loadCycleEngine = () => (cycleEngine ??= import("@/lib/tala/cycleEngine"));

function markStrikeDone(): void { document.documentElement.dataset.momentDone = "tala-strike"; }

export function TalaMandala({ locale, strings }: TalaMandalaProps) {
  const [talaId, setTalaId] = useState<TalaId>("adi");
  const [bpm, setBpm] = useState<number>(TALA_CONFIGS.adi.defaultBpm);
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
  const ringRef = useRef<{ idx: number; spec: TalaRuntimeSpec }>({ idx: 0, spec: TALA_CONFIGS.adi });

  const spec = TALA_CONFIGS[talaId];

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
    if (playing) startCycle(nextSpec, nextSpec.defaultBpm);
  };

  // A tempo change keeps the cycle's phase; it does not restart from Sam.
  const handleBpm = (next: number) => {
    setBpm(next);
    cycleRef.current?.setInterval(beatIntervalMs(next) / 1000);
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
    <TalaView
      locale={locale}
      strings={strings}
      talaId={talaId}
      bpm={bpm}
      activeBeat={activeBeat}
      interactive={{
        playing,
        droneOn,
        muted,
        announcement,
        ringCanvas: <canvas ref={canvasRef} className="h-full w-full" aria-hidden="true" />,
        onRingClick: handleRingClick,
        onSelectTala: handleSelectTala,
        onTogglePlay: togglePlay,
        onToggleTanpura: () => soundscape.toggleTanpura(),
        onToggleMute: () => soundscape.setMuted(!muted),
        onBpmChange: handleBpm,
      }}
    />
  );
}
