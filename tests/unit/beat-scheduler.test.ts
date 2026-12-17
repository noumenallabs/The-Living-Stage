import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { BeatScheduler } from "../../src/lib/audio/scheduler.ts";

// A fake audio clock: the scheduler only reads currentTime.
function fakeContext() {
  return { currentTime: 0 } as unknown as AudioContext & { currentTime: number };
}

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

describe("BeatScheduler", () => {
  it("schedules the first beat immediately, then beats inside the look-ahead window", async () => {
    const ctx = fakeContext();
    const beats: Array<[number, number]> = [];
    const sched = new BeatScheduler(ctx, 0.5, (i, at) => beats.push([i, at]));
    sched.start(0);
    assert.deepEqual(beats, [[0, 0]]);
    sched.stop();
  });

  it("keeps phase when the tempo changes", async () => {
    const ctx = fakeContext();
    const beats: Array<[number, number]> = [];
    const sched = new BeatScheduler(ctx, 0.5, (i, at) => beats.push([i, at]));
    sched.start(0);
    ctx.currentTime = 0.45;
    await wait(60);
    assert.deepEqual(
      beats.map(([i]) => i),
      [0, 1],
    );
    assert.equal(beats[1]?.[1], 0.5);

    sched.setInterval(0.25);
    ctx.currentTime = 0.7;
    await wait(60);
    assert.deepEqual(beats[2], [2, 0.75]);
    sched.stop();
    assert.equal(sched.running, false);
  });
});
