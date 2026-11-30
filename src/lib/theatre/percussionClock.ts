import { soundscape } from "../audio/soundscape.ts";
import { strikeBol } from "../audio/strike.ts";
import { BeatScheduler, atAudioTime } from "../audio/scheduler.ts";
import { beatIntervalMs, classifyBeat, type TalaRuntimeSpec } from "../tala/rhythmEngine.ts";
import type { PercussionSystem } from "../tala/strokes.ts";

export interface TimelineDrumOptions {
  spec: TalaRuntimeSpec;
  system: PercussionSystem;
  /** Study time (ms) at which playback resumes. */
  baseMs: number;
  /** Study time runs at this multiple of real time. */
  speed: number;
}

/**
 * Strikes the tala on the study timeline. Beat k starts at study time k * beatMs, so the drum's Sam falls
 * where the timeline says the beat is. Speed only changes how fast study time runs. Returns a stop function,
 * or null when no audio context is available.
 */
export function playTimelineDrum(opts: TimelineDrumOptions): (() => void) | null {
  const { spec, system, baseMs, speed } = opts;
  const ctx = soundscape.getContext();
  if (!ctx || !(speed > 0)) return null;

  const beatMs = beatIntervalMs(spec.defaultBpm);
  const firstBeat = Math.ceil(baseMs / beatMs);
  const pending = new Set<() => void>();

  const sched = new BeatScheduler(ctx, beatMs / 1000 / speed, (n, at) => {
    const idx = (firstBeat + n) % spec.beats;
    const role = classifyBeat(spec, idx);
    strikeBol(spec.bols[idx] ?? "", role, system, at, 0.48);
    if (role !== "sam") return;
    const cancel = atAudioTime(ctx, at, () => {
      pending.delete(cancel);
      window.dispatchEvent(new CustomEvent("ls:beat", { detail: 0.72 }));
    });
    pending.add(cancel);
  });

  const startAt = ctx.currentTime + ((firstBeat * beatMs - baseMs) / 1000) / speed;
  sched.start(0, startAt);

  return () => {
    sched.stop();
    for (const cancel of pending) cancel();
    pending.clear();
  };
}
