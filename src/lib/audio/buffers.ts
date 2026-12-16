/** Synthesised audio buffers used by the soundscape engine. */

/** An empty warm temple-hall stereo impulse response (~1.4 s); fill each channel with fillHallChannel. */
export function createHallImpulse(ctx: BaseAudioContext): AudioBuffer {
  return ctx.createBuffer(2, Math.floor(ctx.sampleRate * 1.4), ctx.sampleRate);
}

/** Fills one channel of the hall impulse with decaying noise. One channel per task keeps each task short. */
export function fillHallChannel(ir: AudioBuffer, ch: number): void {
  const data = ir.getChannelData(ch);
  const irLen = data.length;
  for (let i = 0; i < irLen; i++) {
    const decay = Math.pow(1 - i / irLen, 2.7);
    data[i] = (Math.random() * 2 - 1) * decay * 0.45;
  }
}

/** White-noise buffer (0.1 s) for the percussion attack transients; the longest transient is 32 ms. */
export function createNoiseBuffer(ctx: BaseAudioContext): AudioBuffer {
  const nLen = Math.floor(ctx.sampleRate * 0.1);
  const nBuf = ctx.createBuffer(1, nLen, ctx.sampleRate);
  const nData = nBuf.getChannelData(0);
  for (let i = 0; i < nLen; i++) {
    nData[i] = Math.random() * 2 - 1;
  }
  return nBuf;
}
