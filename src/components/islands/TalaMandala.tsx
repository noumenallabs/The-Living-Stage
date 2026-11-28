"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Play, Pause } from "lucide-react";
import type { Locale, UiStrings } from "@/lib/i18n/strings";
import {
  TALA_CONFIGS,
  MIN_BPM,
  MAX_BPM,
  type TalaId,
  beatIntervalMs,
  advanceBeat,
  classifyBeat,
} from "@/lib/tala/rhythmEngine";
import { soundscape } from "@/lib/audio/soundscape";
import { prefersReducedMotion } from "@/styles/motion";

interface TalaMandalaProps {
  locale: Locale;
  strings: UiStrings;
}

const TALA_IDS: readonly TalaId[] = ["adi", "rupaka", "misra-chapu", "khanda-chapu", "teentaal"];

export function TalaMandala({ locale, strings }: TalaMandalaProps) {
  const [talaId, setTalaId] = useState<TalaId>("adi");
  const [bpm, setBpm] = useState<number>(TALA_CONFIGS.adi.defaultBpm);
  const [playing, setPlaying] = useState(false);
  const [activeBeat, setActiveBeat] = useState(0);
  const [pulseWave, setPulseWave] = useState(0);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const spec = TALA_CONFIGS[talaId];
  const role = classifyBeat(spec, activeBeat);

  const drawMandala = useCallback(
    (beatIdx: number, wave: number) => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext("2d");
      if (!ctx) return;

      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      const size = 280;
      if (canvas.width !== size * dpr) {
        canvas.width = size * dpr;
        canvas.height = size * dpr;
      }
      ctx.save();
      ctx.scale(dpr, dpr);
      ctx.clearRect(0, 0, size, size);

      const cx = size / 2;
      const cy = size / 2;
      const baseR = 96;

      // Expanding cymatic ring
      if (wave > 0.02) {
        ctx.beginPath();
        ctx.arc(cx, cy, baseR + (1 - wave) * 32, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(232, 199, 148, ${wave * 0.7})`;
        ctx.lineWidth = 2;
        ctx.stroke();
      }

      // Main brass orbital ring
      ctx.beginPath();
      ctx.arc(cx, cy, baseR, 0, Math.PI * 2);
      ctx.strokeStyle = "rgba(196, 155, 99, 0.42)";
      ctx.lineWidth = 1.5;
      ctx.stroke();

      // Beat nodes
      for (let i = 0; i < spec.beats; i++) {
        const angle = (i / spec.beats) * Math.PI * 2 - Math.PI / 2;
        const x = cx + Math.cos(angle) * baseR;
        const y = cy + Math.sin(angle) * baseR;
        const beatRole = classifyBeat(spec, i);
        const isCurrent = i === beatIdx;

        ctx.beginPath();
        ctx.arc(x, y, isCurrent ? 8 : beatRole === "sam" ? 6 : 4, 0, Math.PI * 2);
        if (isCurrent) {
          ctx.fillStyle = "rgba(232, 199, 148, 1)";
        } else if (beatRole === "khali") {
          ctx.fillStyle = "rgba(161, 72, 53, 0.9)";
        } else if (beatRole === "sam" || beatRole === "tali") {
          ctx.fillStyle = "rgba(196, 155, 99, 0.9)";
        } else {
          ctx.fillStyle = "rgba(243, 239, 231, 0.45)";
        }
        ctx.fill();
      }
      ctx.restore();
    },
    [spec]
  );

  useEffect(() => {
    drawMandala(activeBeat, pulseWave);
  }, [activeBeat, pulseWave, drawMandala]);

  useEffect(() => {
    if (!playing) return undefined;
    const id = window.setInterval(() => {
      setActiveBeat((prev) => {
        const next = advanceBeat(prev, spec.beats);
        const nextRole = classifyBeat(spec, next);
        soundscape.strikeBeat(nextRole);
        if (nextRole === "sam") {
          window.dispatchEvent(new CustomEvent("ls:beat", { detail: 0.9 }));
        }
        if (!prefersReducedMotion()) {
          setPulseWave(1);
        }
        return next;
      });
    }, beatIntervalMs(bpm));
    return () => window.clearInterval(id);
  }, [playing, bpm, spec]);

  useEffect(() => {
    if (pulseWave <= 0.02 || prefersReducedMotion()) return undefined;
    const raf = window.requestAnimationFrame(() => {
      setPulseWave((w) => (w > 0.05 ? w * 0.86 : 0));
    });
    return () => window.cancelAnimationFrame(raf);
  }, [pulseWave]);

  const handleSelectTala = (nextId: TalaId) => {
    setTalaId(nextId);
    setBpm(TALA_CONFIGS[nextId].defaultBpm);
    setActiveBeat(0);
  };

  const handleStrikeRing = () => {
    const next = advanceBeat(activeBeat, spec.beats);
    const nextRole = classifyBeat(spec, next);
    setActiveBeat(next);
    soundscape.strikeBeat(nextRole);
    window.dispatchEvent(new CustomEvent("ls:beat", { detail: nextRole === "sam" ? 1 : 0.45 }));
    if (!prefersReducedMotion()) {
      setPulseWave(1);
    }
    document.documentElement.dataset.momentDone = "tala-strike";
  };

  return (
    <div data-moment="tala-strike" className="grid gap-8 lg:grid-cols-2 lg:items-center">
      <div className="flex flex-col items-center gap-4">
        <button
          type="button"
          data-tala-ring=""
          onClick={handleStrikeRing}
          aria-label={strings.talaStrikeHint}
          className="relative flex h-[280px] w-[280px] items-center justify-center rounded-full border border-[var(--color-line-stage)] bg-[var(--color-stage-deep)]/60"
        >
          <canvas ref={canvasRef} className="h-[280px] w-[280px]" aria-hidden="true" />
          <span className="pointer-events-none absolute flex flex-col items-center text-center">
            <span className="mono-label text-[var(--color-gold)]">
              {activeBeat + 1} / {spec.beats}
            </span>
            <span className="display-serif text-3xl text-[var(--color-paper)]">
              {spec.bols[activeBeat]}
            </span>
            <span className="text-xs text-[var(--color-gold-bright)]" lang={locale}>
              {role === "sam" ? strings.samLabel : role === "khali" ? strings.khaliLabel : strings.taliLabel}
            </span>
          </span>
        </button>
        <p className="text-center text-sm text-[var(--color-paper)]/80" lang={locale}>
          {strings.talaStrikeHint}
        </p>
      </div>

      <div className="flex flex-col gap-5">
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

        <div className="flex items-center gap-4">
          <button
            type="button"
            onClick={() => setPlaying((p) => !p)}
            className="hairline-btn px-5 text-sm font-medium"
            lang={locale}
          >
            {playing ? <Pause className="h-4 w-4" aria-hidden="true" /> : <Play className="h-4 w-4" aria-hidden="true" />}
            {playing ? strings.talaPause : strings.talaPlay}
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
            onChange={(e) => setBpm(Number(e.target.value))}
            className="tala-slider"
          />
        </label>
      </div>
    </div>
  );
}
