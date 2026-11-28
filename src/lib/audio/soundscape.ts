import type { BeatRole } from "../tala/rhythmEngine.ts";

class SoundscapeEngine {
  private ctx: AudioContext | null = null;
  private droneGain: GainNode | null = null;
  private droneOscs: OscillatorNode[] = [];
  private droneActive = false;

  private ensureContext(): AudioContext | null {
    if (typeof window === "undefined") return null;
    if (!this.ctx) {
      const Ctor =
        window.AudioContext ??
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!Ctor) return null;
      this.ctx = new Ctor();
    }
    if (this.ctx.state === "suspended") {
      void this.ctx.resume();
    }
    return this.ctx;
  }

  public isDroneActive(): boolean {
    return this.droneActive;
  }

  public toggleTanpura(): boolean {
    if (this.droneActive) {
      this.stopTanpura();
      return false;
    }
    const ctx = this.ensureContext();
    if (!ctx) return false;

    const master = ctx.createGain();
    master.gain.setValueAtTime(0.001, ctx.currentTime);
    master.gain.exponentialRampToValueAtTime(0.07, ctx.currentTime + 0.6);
    master.connect(ctx.destination);

    // Pa (196 Hz), Sa (261.63 Hz), Sa (262.1 Hz jawari shimmer), Low Sa (130.81 Hz)
    const freqs = [196.0, 261.63, 262.15, 130.81];
    this.droneOscs = freqs.map((f, idx) => {
      const osc = ctx.createOscillator();
      const filter = ctx.createBiquadFilter();
      osc.type = idx === 3 ? "triangle" : "sawtooth";
      osc.frequency.setValueAtTime(f, ctx.currentTime);
      filter.type = "lowpass";
      filter.frequency.setValueAtTime(idx === 3 ? 340 : 620, ctx.currentTime);
      osc.connect(filter);
      filter.connect(master);
      osc.start();
      return osc;
    });

    this.droneGain = master;
    this.droneActive = true;
    return true;
  }

  public stopTanpura(): void {
    if (this.ctx && this.droneGain) {
      const now = this.ctx.currentTime;
      this.droneGain.gain.cancelScheduledValues(now);
      this.droneGain.gain.setValueAtTime(Math.max(0.001, this.droneGain.gain.value), now);
      this.droneGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.15);
    }
    for (const osc of this.droneOscs) {
      try {
        osc.stop();
        osc.disconnect();
      } catch {
        // already stopped
      }
    }
    this.droneOscs = [];
    this.droneGain = null;
    this.droneActive = false;
  }

  public strikeBeat(role: BeatRole): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    if (role === "sam") {
      // Manjira brass bell + resonant bass thump
      osc.type = "triangle";
      osc.frequency.setValueAtTime(523.25, now);
      osc.frequency.exponentialRampToValueAtTime(261.63, now + 0.18);
      gain.gain.setValueAtTime(0.22, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.24);
    } else if (role === "khali") {
      // Open crisp Tabla Tin/Na
      osc.type = "sine";
      osc.frequency.setValueAtTime(392.0, now);
      osc.frequency.exponentialRampToValueAtTime(310.0, now + 0.12);
      gain.gain.setValueAtTime(0.14, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.14);
    } else if (role === "tali") {
      // Warm Mridangam/Tabla Dha
      osc.type = "sine";
      osc.frequency.setValueAtTime(220.0, now);
      osc.frequency.exponentialRampToValueAtTime(110.0, now + 0.16);
      gain.gain.setValueAtTime(0.18, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.18);
    } else {
      osc.type = "sine";
      osc.frequency.setValueAtTime(164.81, now);
      osc.frequency.exponentialRampToValueAtTime(120.0, now + 0.09);
      gain.gain.setValueAtTime(0.09, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.1);
    }

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.28);
  }
}

export const soundscape = new SoundscapeEngine();
