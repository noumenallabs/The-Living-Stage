/**
 * Look-ahead beat scheduler on the Web Audio clock. A short timer wakes often and hands every beat
 * that falls inside the look-ahead window to the caller with its exact audio time, so timer jitter
 * or a throttled background tab does not move the strokes.
 */

export type BeatCallback = (beatIndex: number, audioTime: number) => void;

const TIMER_MS = 25;
const LOOKAHEAD_SEC = 0.12;

export class BeatScheduler {
  private readonly ctx: AudioContext;
  private readonly onBeat: BeatCallback;
  private intervalSec: number;
  private timerId: ReturnType<typeof setInterval> | null = null;
  private nextTime = 0;
  private lastTime: number | null = null;
  private nextIndex = 0;
  private lastIndex = -1;

  constructor(ctx: AudioContext, intervalSec: number, onBeat: BeatCallback) {
    this.ctx = ctx;
    this.onBeat = onBeat;
    this.intervalSec = intervalSec;
  }

  /** Index of the most recently scheduled beat (may be slightly ahead of what is audible). */
  get currentBeat(): number {
    return this.lastIndex;
  }

  get running(): boolean {
    return this.timerId !== null;
  }

  /** Starts at `startBeatIndex`, at `atTime` on the audio clock (default: now). Schedules immediately. */
  start(startBeatIndex = 0, atTime?: number): void {
    this.stop();
    const now = this.ctx.currentTime;
    this.nextIndex = startBeatIndex;
    this.nextTime = Math.max(atTime ?? now, now);
    this.lastTime = null;
    this.lastIndex = startBeatIndex - 1;
    this.tick();
    this.timerId = setInterval(() => this.tick(), TIMER_MS);
  }

  stop(): void {
    if (this.timerId !== null) clearInterval(this.timerId);
    this.timerId = null;
  }

  /** Changes the beat length. The beat phase is kept: the next beat lands one new interval after the last one. */
  setInterval(secs: number): void {
    if (!(secs > 0)) return;
    this.intervalSec = secs;
    if (this.lastTime !== null) this.nextTime = this.lastTime + secs;
  }

  private tick(): void {
    const now = this.ctx.currentTime;
    if (this.nextTime < now) this.nextTime = now;
    const horizon = now + LOOKAHEAD_SEC;
    while (this.nextTime < horizon) {
      const at = this.nextTime;
      const idx = this.nextIndex;
      this.nextIndex += 1;
      this.lastTime = at;
      this.lastIndex = idx;
      this.nextTime = at + this.intervalSec;
      this.onBeat(idx, at);
    }
  }
}

/** Runs `fn` when the audio clock reaches `audioTime` (immediately if it has passed). Returns a cancel function. */
export function atAudioTime(ctx: AudioContext, audioTime: number, fn: () => void): () => void {
  const id = setTimeout(fn, Math.max(0, (audioTime - ctx.currentTime) * 1000));
  return () => clearTimeout(id);
}
