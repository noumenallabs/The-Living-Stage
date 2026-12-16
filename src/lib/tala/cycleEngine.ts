import { strikeBol } from "../audio/strike.ts";
import { BeatScheduler, atAudioTime } from "../audio/scheduler.ts";
import { beatIntervalMs, classifyBeat, type BeatRole, type TalaRuntimeSpec } from "./rhythmEngine.ts";

export { strikeBol } from "../audio/strike.ts";

export interface CycleHandle {
  stop(): void;
  setInterval(secs: number): void;
}

/**
 * Plays the tala cycle on the audio clock. Strokes are scheduled ahead; `land` runs when each beat is
 * audible, so the visible beat and the sound stay together. Loaded on first use, not with the home page.
 */
export function startTalaCycle(
  ctx: AudioContext,
  spec: TalaRuntimeSpec,
  bpm: number,
  land: (beatIdx: number, role: BeatRole) => void,
): CycleHandle {
  const pending = new Set<() => void>();
  const sched = new BeatScheduler(ctx, beatIntervalMs(bpm) / 1000, (beatNo, at) => {
    const idx = beatNo % spec.beats;
    const role = classifyBeat(spec, idx);
    strikeBol(spec.bols[idx] ?? "", role, spec.system, at, 0.92);
    const cancel = atAudioTime(ctx, at, () => {
      pending.delete(cancel);
      land(idx, role);
    });
    pending.add(cancel);
  });
  // The first stroke is Sam, on the audio clock, straight away.
  sched.start(0);
  return {
    stop() {
      sched.stop();
      for (const cancel of pending) cancel();
      pending.clear();
    },
    setInterval(secs: number) {
      sched.setInterval(secs);
    },
  };
}
