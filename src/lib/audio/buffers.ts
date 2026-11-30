/** Synthesised audio buffers used by the soundscape engine. */

/** Warm temple-hall stereo impulse response (~1.4 s). */
export function createHallImpulse(ctx: BaseAudioContext): AudioBuffer {
  const irLen = Math.floor(ctx.sampleRate * 1.4);
  const ir = ctx.createBuffer(2, irLen, ctx.sampleRate);
  for (let ch = 0; ch < 2; ch++) {
    const data = ir.getChannelData(ch);
    for (let i = 0; i < irLen; i++) {
      const decay = Math.pow(1 - i / irLen, 2.7);
      data[i] = (Math.random() * 2 - 1) * decay * 0.45;
    }
  }
  return ir;
}

/** White-noise buffer (0.5 s) for the percussion attack transients. */
export function createNoiseBuffer(ctx: BaseAudioContext): AudioBuffer {
  const nLen = Math.floor(ctx.sampleRate * 0.5);
  const nBuf = ctx.createBuffer(1, nLen, ctx.sampleRate);
  const nData = nBuf.getChannelData(0);
  for (let i = 0; i < nLen; i++) {
    nData[i] = Math.random() * 2 - 1;
  }
  return nBuf;
}
