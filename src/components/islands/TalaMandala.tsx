"use client";

import { useCallback, useEffect, useRef, useState, useSyncExternalStore, type KeyboardEvent } from "react";
import type { Locale, UiStrings } from "@/lib/i18n/strings";
import {
  TALA_CONFIGS,
  TALA_IDS,
  type BeatRole,
  type TalaId,
  type TalaRuntimeSpec,
  clampBpm,
  beatIntervalMs,
  advanceBeat,
  classifyBeat,
} from "@/lib/tala/rhythmEngine";
import { soundscape } from "@/lib/audio/soundscape";
import { setAudioSnapshot } from "@/lib/audio/audioState";
import { strikeBol } from "@/lib/audio/strike";
import { BASE_R, CANVAS_SIZE, drawTalaMandala } from "@/lib/tala/drawMandala";
import type { CycleHandle } from "@/lib/tala/cycleEngine";
import { prefersReducedMotion, subscribeReducedMotion } from "@/styles/motion";
import { subscribeTheme } from "@/lib/theme/theme";
import { ShareButton } from "@/components/islands/ShareButton";
import { parseTalaParams, updateStudyParams } from "@/lib/url/studyState";
import { TalaView } from "@/components/islands/TalaView";

export const TALA_MANDALA_KEYS = [
  "samLabel",
  "khaliLabel",
  "taliLabel",
  "talaStrikeHint",
  "actFiveTitle",
  "talaPlay",
  "talaPause",
  "tanpuraLabel",
  "synthMute",
  "bpmLabel",
  "bpmDecrease",
  "bpmIncrease",
  "synthNote",
  "talaOptInHint",
  "talaMutedHint",
  "islandLoadError",
  "retryLabel",
  "talaAudioUnsupported",
  "talaCycleLoadError",
  "shareLabel",
  "shareCopied",
  "shareFailed",
] as const;

export type TalaMandalaStrings = Pick<UiStrings, (typeof TALA_MANDALA_KEYS)[number]>;

interface TalaMandalaProps {
  locale: Locale;
  strings: TalaMandalaStrings;
}

const serverDroneFalse = () => false;

type CycleEngine = typeof import("@/lib/tala/cycleEngine");
let cycleEngine: Promise<CycleEngine> | null = null;
const loadCycleEngine = (): Promise<CycleEngine> =>
  (cycleEngine ??= import("@/lib/tala/cycleEngine").catch((err: unknown) => {
    cycleEngine = null;
    throw err;
  }));

// Used only when the browser has no Web Audio: the beats still land on the ring, on a timer, without sound.
function startVisualCycle(spec: TalaRuntimeSpec, bpm: number, land: (i: number, r: BeatRole) => void): CycleHandle {
  let beatNo = 0;
  const tick = () => {
    const idx = beatNo++ % spec.beats;
    land(idx, classifyBeat(spec, idx));
  };
  tick();
  let timerId = window.setInterval(tick, beatIntervalMs(bpm));
  return {
    stop: () => window.clearInterval(timerId),
    setInterval: (secs) => {
      window.clearInterval(timerId);
      timerId = window.setInterval(tick, Math.max(50, secs * 1000));
    },
  };
}

function markStrikeDone(): void {
  document.documentElement.dataset.momentDone = "tala-strike";
}

function readInitialTalaState(defaultId: TalaId): { talaId: TalaId; bpm: number; fromUrl: boolean } {
  if (typeof window === "undefined") {
    return { talaId: defaultId, bpm: TALA_CONFIGS[defaultId].defaultBpm, fromUrl: false };
  }
  const parsed = parseTalaParams(window.location.search);
  const talaId = parsed.talaId ?? defaultId;
  return { talaId, bpm: parsed.bpm ?? TALA_CONFIGS[talaId].defaultBpm, fromUrl: parsed.hasAny };
}

export function TalaMandala({ locale, strings }: TalaMandalaProps) {
  const defaultId = TALA_IDS[0]!;
  const [initial] = useState(() => readInitialTalaState(defaultId));
  const [talaId, setTalaId] = useState<TalaId>(initial.talaId);
  const [bpm, setBpm] = useState<number>(initial.bpm);
  const [playing, setPlaying] = useState(false);
  const [activeBeat, setActiveBeat] = useState(0);
  const droneOn = useSyncExternalStore(soundscape.subscribeDrone, soundscape.isDroneActive, serverDroneFalse);
  const muted = useSyncExternalStore(soundscape.subscribeMute, soundscape.isMuted, serverDroneFalse);
  const [announcement, setAnnouncement] = useState("");
  const [audioNotice, setAudioNotice] = useState<"unsupported" | "cycle-error" | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const beatRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const cycleRef = useRef<CycleHandle | null>(null);
  const cycleToken = useRef(0);
  const pulseRef = useRef(0);
  const pulseFrame = useRef(0);
  const ringRef = useRef<{ idx: number; spec: TalaRuntimeSpec }>({ idx: 0, spec: TALA_CONFIGS[talaId] });

  const spec = TALA_CONFIGS[talaId];

  const syncUrlParams = useCallback((nextTala: TalaId, nextBpm: number) => {
    updateStudyParams({ tala: nextTala, bpm: String(nextBpm) });
  }, []);

  // A shared link opens in canonical form: an unknown tala falls back and an out-of-range tempo is clamped.
  useEffect(() => {
    if (initial.fromUrl) syncUrlParams(initial.talaId, initial.bpm);
  }, [initial, syncUrlParams]);

  const roleText = (r: BeatRole) =>
    r === "sam" ? strings.samLabel : r === "khali" ? strings.khaliLabel : r === "tali" ? strings.taliLabel : "";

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

  useEffect(() => subscribeTheme(paintRing), [paintRing]);

  useEffect(() => {
    return subscribeReducedMotion(() => {
      if (prefersReducedMotion()) {
        if (pulseFrame.current !== 0) {
          window.cancelAnimationFrame(pulseFrame.current);
          pulseFrame.current = 0;
        }
        pulseRef.current = 0;
        paintRing();
      }
    });
  }, [paintRing]);

  const stopCycle = useCallback(() => {
    cycleToken.current += 1;
    cycleRef.current?.stop();
    cycleRef.current = null;
  }, []);

  useEffect(() => stopCycle, [stopCycle]);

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

  useEffect(() => {
    setAudioSnapshot({ talaPlaying: playing, talaLabel: playing ? spec.name[locale] : "" });
  }, [playing, spec, locale]);

  useEffect(() => {
    return () => {
      setAudioSnapshot({ talaPlaying: false, talaLabel: "" });
    };
  }, []);

  useEffect(() => {
    const onStop = () => {
      stopCycle();
      setPlaying(false);
    };
    window.addEventListener("ls:video-play", onStop);
    window.addEventListener("ls:audio-stop", onStop);
    return () => {
      window.removeEventListener("ls:video-play", onStop);
      window.removeEventListener("ls:audio-stop", onStop);
    };
  }, [stopCycle]);

  const landBeat = (beatIdx: number, beatRole: BeatRole, cycleSpec: TalaRuntimeSpec, manual: boolean) => {
    setActiveBeat(beatIdx);
    kickPulse(beatIdx, cycleSpec);
    if (!manual && beatRole !== "sam") return;
    const detail = manual ? (beatRole === "sam" ? 1 : 0.45) : 0.9;
    window.dispatchEvent(new CustomEvent("ls:beat", { detail }));
    if (manual) markStrikeDone();
    const label = roleText(beatRole);
    setAnnouncement(`${beatIdx + 1} / ${cycleSpec.beats}${label ? ` · ${label}` : ""}`);
  };

  const startCycle = (cycleSpec: TalaRuntimeSpec, cycleBpm: number) => {
    const ctx = soundscape.getContext(); // created inside the click, so the browser allows audio
    stopCycle();
    const token = cycleToken.current;
    if (!ctx) {
      setAudioNotice("unsupported");
      setPlaying(true);
      markStrikeDone();
      cycleRef.current = startVisualCycle(cycleSpec, cycleBpm, (idx, beatRole) =>
        landBeat(idx, beatRole, cycleSpec, false),
      );
      return;
    }
    setAudioNotice(null);
    setPlaying(true);
    markStrikeDone();
    void loadCycleEngine()
      .then((engine) => {
        if (token !== cycleToken.current) return; // paused or re-targeted while the engine loaded
        cycleRef.current = engine.startTalaCycle(ctx, cycleSpec, cycleBpm, (idx, r) =>
          landBeat(idx, r, cycleSpec, false),
        );
      })
      .catch(() => {
        if (token !== cycleToken.current) return;
        setPlaying(false);
        setAudioNotice("cycle-error");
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
    syncUrlParams(nextId, nextSpec.defaultBpm);
    if (playing) startCycle(nextSpec, nextSpec.defaultBpm);
  };

  const handleBpm = (next: number) => {
    const clamped = clampBpm(next);
    setBpm(clamped);
    syncUrlParams(talaId, clamped);
    cycleRef.current?.setInterval(beatIntervalMs(clamped) / 1000);
  };

  const strikeManual = (beatIndex: number) => {
    const beatRole = classifyBeat(spec, beatIndex);
    if (soundscape.getContext()) {
      if (audioNotice === "unsupported") setAudioNotice(null);
      // The stroke is scheduled here, in the click, so it does not wait for the engine import or a React render.
      strikeBol(spec.bols[beatIndex] ?? "", beatRole, spec.system, undefined, 0.95);
    } else {
      setAudioNotice("unsupported");
    }
    landBeat(beatIndex, beatRole, spec, true);
  };

  const handleBeatKeyDown = (ev: KeyboardEvent<HTMLButtonElement>, idx: number) => {
    let nextIdx: number | null = null;
    if (ev.key === "ArrowRight") nextIdx = (idx + 1) % spec.beats;
    else if (ev.key === "ArrowLeft") nextIdx = (idx - 1 + spec.beats) % spec.beats;
    else if (ev.key === "Home") nextIdx = 0;
    else if (ev.key === "End") nextIdx = spec.beats - 1;
    if (nextIdx === null) return;
    ev.preventDefault();
    beatRefs.current[nextIdx]?.focus();
    strikeManual(nextIdx);
  };

  const handleRingClick = (ev: React.MouseEvent<HTMLButtonElement>) => {
    if (ev.detail === 0) {
      strikeManual(advanceBeat(activeBeat, spec.beats));
      return;
    }
    const rect = ev.currentTarget.getBoundingClientRect();
    const clickX = ((ev.clientX - rect.left) / Math.max(1, rect.width)) * CANVAS_SIZE;
    const clickY = ((ev.clientY - rect.top) / Math.max(1, rect.height)) * CANVAS_SIZE;
    const cx = CANVAS_SIZE / 2;
    const cy = CANVAS_SIZE / 2;
    if (Math.hypot(clickX - cx, clickY - cy) >= BASE_R * 0.65) {
      let bestIdx = 0;
      let bestDist = Number.POSITIVE_INFINITY;
      for (let i = 0; i < spec.beats; i++) {
        const angle = (i / spec.beats) * Math.PI * 2 - Math.PI / 2;
        const d = Math.hypot(clickX - (cx + Math.cos(angle) * BASE_R), clickY - (cy + Math.sin(angle) * BASE_R));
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
      playing={playing}
      droneOn={droneOn}
      muted={muted}
      interactive
      announcement={announcement}
      canvasRef={canvasRef}
      beatRefs={beatRefs}
      onRingClick={handleRingClick}
      onStrikeBeat={strikeManual}
      onBeatKeyDown={handleBeatKeyDown}
      onSelectTala={handleSelectTala}
      onTogglePlay={togglePlay}
      onToggleDrone={() => {
        if (!soundscape.isSupported() && !droneOn) {
          setAudioNotice("unsupported");
          return;
        }
        soundscape.toggleTanpura();
      }}
      onToggleMute={() => soundscape.setMuted(!muted)}
      onChangeBpm={handleBpm}
      share={
        <ShareButton
          locale={locale}
          shareLabel={strings.shareLabel}
          shareCopied={strings.shareCopied}
          shareFailed={strings.shareFailed}
          title={spec.name[locale]}
          params={{ tala: talaId, bpm: String(bpm) }}
        />
      }
      notice={
        audioNotice === "unsupported"
          ? strings.talaAudioUnsupported
          : audioNotice === "cycle-error"
            ? strings.talaCycleLoadError
            : undefined
      }
    />
  );
}
