"use client";

import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { Play, Pause, Volume2, VolumeX } from "lucide-react";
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
  classifyBeat,
} from "@/lib/tala/rhythmEngine";
import { soundscape } from "@/lib/audio/soundscape";
import type { CycleHandle } from "@/lib/tala/cycleEngine";
import { prefersReducedMotion } from "@/styles/motion";

interface TalaMandalaProps {
  locale: Locale;
  strings: UiStrings;
}

const TALA_IDS: readonly TalaId[] = ["adi", "rupaka", "misra-chapu", "khanda-chapu", "teentaal"];
const CANVAS_SIZE = 340;
const BASE_R = 112;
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
  const [pulseWave, setPulseWave] = useState(0);
  const droneOn = useSyncExternalStore(soundscape.subscribeDrone, soundscape.isDroneActive, serverDroneFalse);
  const [announcement, setAnnouncement] = useState("");
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const cycleRef = useRef<CycleHandle | null>(null);
  const cycleToken = useRef(0);

  const spec = TALA_CONFIGS[talaId];
  const role = classifyBeat(spec, activeBeat);

  const drawMandala = useCallback(
    (beatIdx: number, wave: number) => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext("2d");
      if (!ctx) return;

      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      if (canvas.width !== Math.round(CANVAS_SIZE * dpr)) {
        canvas.width = Math.round(CANVAS_SIZE * dpr);
        canvas.height = Math.round(CANVAS_SIZE * dpr);
      }
      ctx.save();
      ctx.scale(dpr, dpr);
      ctx.clearRect(0, 0, CANVAS_SIZE, CANVAS_SIZE);

      const cx = CANVAS_SIZE / 2;
      const cy = CANVAS_SIZE / 2;

      // 1. Cymatic standing-wave harmonic geometry (n-fold Chladni resonance)
      const petals = Math.max(4, Math.min(12, spec.beats));
      const amp = 4.5 + wave * 9;
      ctx.beginPath();
      for (let step = 0; step <= 180; step++) {
        const theta = (step / 180) * Math.PI * 2;
        const r = BASE_R * 0.72 + Math.cos(petals * theta) * amp;
        const x = cx + Math.cos(theta) * r;
        const y = cy + Math.sin(theta) * r;
        if (step === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.closePath();
      ctx.strokeStyle = `rgba(196, 155, 99, ${0.24 + wave * 0.36})`;
      ctx.lineWidth = 1.25;
      ctx.stroke();

      // 2. Expanding golden cymatic shockwave rings on beat strike
      if (wave > 0.02) {
        ctx.beginPath();
        ctx.arc(cx, cy, BASE_R + (1 - wave) * 34, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(232, 199, 148, ${wave * 0.68})`;
        ctx.lineWidth = 1.8;
        ctx.stroke();

        ctx.beginPath();
        ctx.arc(cx, cy, BASE_R * 0.52 + (1 - wave) * 26, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(196, 155, 99, ${wave * 0.42})`;
        ctx.lineWidth = 1;
        ctx.stroke();
      }

      // 3. Anga division arcs along the outer brass rim
      let acc = 0;
      const gap = 0.06;
      for (const anga of spec.angas) {
        const aStart = (acc / spec.beats) * Math.PI * 2 - Math.PI / 2 + gap;
        const aEnd = ((acc + anga) / spec.beats) * Math.PI * 2 - Math.PI / 2 - gap;
        const isKhaliAnga = spec.khaliIndices.includes(acc);
        ctx.beginPath();
        ctx.arc(cx, cy, BASE_R + 12, aStart, Math.max(aStart, aEnd));
        ctx.strokeStyle = isKhaliAnga ? "rgba(161, 72, 53, 0.7)" : "rgba(196, 155, 99, 0.48)";
        ctx.lineWidth = 2;
        ctx.stroke();
        acc += anga;
      }

      // 4. Primary orbital brass ring
      ctx.beginPath();
      ctx.arc(cx, cy, BASE_R, 0, Math.PI * 2);
      ctx.strokeStyle = "rgba(196, 155, 99, 0.42)";
      ctx.lineWidth = 1.5;
      ctx.stroke();

      // 5. Beat nodes + perimeter bol labels
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      const labelR = BASE_R + 30;
      ctx.font = spec.beats > 10 ? "500 9.5px ui-monospace, monospace" : "500 11px ui-monospace, monospace";

      for (let i = 0; i < spec.beats; i++) {
        const angle = (i / spec.beats) * Math.PI * 2 - Math.PI / 2;
        const x = cx + Math.cos(angle) * BASE_R;
        const y = cy + Math.sin(angle) * BASE_R;
        const lx = cx + Math.cos(angle) * labelR;
        const ly = cy + Math.sin(angle) * labelR;
        const beatRole = classifyBeat(spec, i);
        const isCurrent = i === beatIdx;

        // Subtle radial spoke for Sam/Tali/Khali
        if (beatRole !== "beat") {
          ctx.beginPath();
          ctx.moveTo(cx + Math.cos(angle) * (BASE_R - 14), cy + Math.sin(angle) * (BASE_R - 14));
          ctx.lineTo(x, y);
          ctx.strokeStyle = beatRole === "khali" ? "rgba(161, 72, 53, 0.72)" : "rgba(232, 199, 148, 0.5)";
          ctx.lineWidth = 1;
          ctx.stroke();
        }

        ctx.beginPath();
        ctx.arc(x, y, isCurrent ? 8.5 : beatRole === "sam" ? 6.5 : beatRole === "tali" || beatRole === "khali" ? 5.5 : 3.8, 0, Math.PI * 2);
        if (isCurrent) {
          ctx.fillStyle = "rgba(232, 199, 148, 1)";
        } else if (beatRole === "khali") {
          ctx.fillStyle = "rgba(161, 72, 53, 0.95)";
        } else if (beatRole === "sam" || beatRole === "tali") {
          ctx.fillStyle = "rgba(196, 155, 99, 0.92)";
        } else {
          ctx.fillStyle = "rgba(243, 239, 231, 0.45)";
        }
        ctx.fill();

        // Perimeter Bol syllable
        ctx.fillStyle = isCurrent
          ? "rgba(232, 199, 148, 1)"
          : beatRole === "khali"
            ? "rgba(224, 122, 104, 0.92)"
            : "rgba(243, 239, 231, 0.65)";
        ctx.fillText(spec.bols[i] ?? String(i + 1), lx, ly);
      }

      ctx.restore();
    },
    [spec]
  );

  useEffect(() => {
    drawMandala(activeBeat, pulseWave);
  }, [activeBeat, pulseWave, drawMandala]);

  const stopCycle = useCallback(() => {
    cycleToken.current += 1;
    cycleRef.current?.stop();
    cycleRef.current = null;
  }, []);

  useEffect(() => stopCycle, [stopCycle]);

  // Visible beat, announcement and ls:beat. Called from audio-aligned timers or from clicks.
  const landBeat = (beatIdx: number, beatRole: BeatRole, cycleSpec: TalaRuntimeSpec, manual: boolean) => {
    setActiveBeat(beatIdx);
    if (!prefersReducedMotion()) setPulseWave(1);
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
    const ctx = soundscape.getContext(); // created inside the click, so the browser allows audio
    if (ctx) {
      void loadCycleEngine().then((engine) => engine.strikeBol(spec.bols[beatIndex] ?? "", beatRole, spec.system, undefined, 0.95));
    }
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

  useEffect(() => {
    if (pulseWave <= 0.02 || prefersReducedMotion()) return undefined;
    const raf = window.requestAnimationFrame(() => {
      setPulseWave((w) => (w > 0.05 ? w * 0.86 : 0));
    });
    return () => window.cancelAnimationFrame(raf);
  }, [pulseWave]);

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
      </div>
    </div>
  );
}
