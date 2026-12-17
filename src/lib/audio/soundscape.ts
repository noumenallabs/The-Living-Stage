import type { PercussionSystem } from "../tala/strokes.ts";
import { createHallImpulse, fillHallChannel, createNoiseBuffer } from "./buffers.ts";
import {
  getAudioSnapshot,
  registerAudioStop,
  setAudioSnapshot,
  subscribeAudio,
  type AudioSnapshot,
} from "./audioState.ts";

export type { AudioSnapshot, PercussionSystem };

interface DronePluck {
  f: number;
  det: number;
  vol: number;
}

interface DroneState {
  bus: GainNode;
  timerId: number;
  bedOscs: OscillatorNode[];
  /** Bed chain nodes, disconnected once the fade-out has finished. */
  nodes: AudioNode[];
  plucks: readonly DronePluck[];
  nextAt: number;
  step: number;
}

// Pluck gaps after Pa, Sa, Sa and low Sa: a pause after the kharaj string before the cycle restarts.
const DRONE_GAP_SEC = [1.12, 1.12, 1.12, 1.68] as const;
const DRONE_LOOKAHEAD_SEC = 1.5;
const DRONE_TICK_MS = 250;
const DRONE_BUS_LEVEL = 0.6;
const MASTER_LEVEL = 0.85;
const MUTE_STORAGE_KEY = "ls-muted";

function readMuted(): boolean {
  try {
    return typeof sessionStorage !== "undefined" && sessionStorage.getItem(MUTE_STORAGE_KEY) === "1";
  } catch {
    return false; // storage blocked or unavailable: start unmuted
  }
}

function writeMuted(on: boolean): void {
  try {
    if (typeof sessionStorage !== "undefined") sessionStorage.setItem(MUTE_STORAGE_KEY, on ? "1" : "0");
  } catch {
    // storage blocked: the choice lasts only for this page
  }
}

/**
 * Expressive Indian Classical Web Audio Soundscape:
 * - Synthesized temple-hall convolution reverb + dry bus
 * - 4-String Plucked Tanpura (Pa -> Sa -> Sa -> Low Sa) with sequential pluck envelopes,
 *   sweeping jawari bridge formant resonator, and warm sustain bed
 * - Shared drone subscriber store so TopBar, Theatre, and Act V buttons stay 100% synced
 * - Distinct Carnatic Mridangam vs. Hindustani Tabla percussion timbres + brass Manjira
 */
class SoundscapeEngine {
  private ctx: AudioContext | null = null;
  private dryBus: GainNode | null = null;
  private reverbSend: GainNode | null = null;
  private noiseBuf: AudioBuffer | null = null;
  private drone: DroneState | null = null;
  private droneActive = false;
  private droneListeners = new Set<() => void>();
  private readonly shrutiHz = 130.81; // Low Sa (C3)
  private master: GainNode | null = null;
  private muted = readMuted();
  private muteListeners = new Set<() => void>();

  constructor() {
    if (typeof window !== "undefined") {
      window.addEventListener("ls:video-play", () => {
        if (this.droneActive) this.stopTanpura();
      });
      registerAudioStop(() => {
        if (this.droneActive) this.stopTanpura();
      });
    }
  }

  public subscribe = (listener: () => void): (() => void) => {
    return subscribeAudio(listener);
  };

  public getSnapshot = (): AudioSnapshot => {
    return getAudioSnapshot();
  };

  /** Mute silences the drone and every tala stroke: all of them route through the master gain. */
  public setMuted = (on: boolean): void => {
    this.muted = on;
    writeMuted(on);
    if (this.master && this.ctx) {
      this.master.gain.cancelScheduledValues(this.ctx.currentTime);
      this.master.gain.setValueAtTime(on ? 0 : MASTER_LEVEL, this.ctx.currentTime);
    }
    setAudioSnapshot({ muted: on });
    for (const fn of this.muteListeners) fn();
  };

  public isMuted = (): boolean => {
    return this.muted;
  };

  public subscribeMute = (listener: () => void): (() => void) => {
    this.muteListeners.add(listener);
    return () => {
      this.muteListeners.delete(listener);
    };
  };

  public subscribeDrone = (listener: () => void): (() => void) => {
    this.droneListeners.add(listener);
    return () => {
      this.droneListeners.delete(listener);
    };
  };

  private emitDrone(): void {
    setAudioSnapshot({ droneActive: this.droneActive, muted: this.muted });
    for (const fn of this.droneListeners) {
      fn();
    }
  }

  public isDroneActive = (): boolean => {
    return this.droneActive;
  };

  private ensureContext(): AudioContext | null {
    if (typeof window === "undefined") return null;
    if (!this.ctx) {
      const Ctor =
        window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!Ctor) return null;
      const ctx = new Ctor();
      this.ctx = ctx;

      const master = ctx.createGain();
      master.gain.value = this.muted ? 0 : MASTER_LEVEL;
      this.master = master;
      // Gentle limiter on the master bus so drum peaks cannot clip over the drone.
      const limiter = ctx.createDynamicsCompressor();
      limiter.threshold.value = -18;
      limiter.ratio.value = 4;
      limiter.knee.value = 6;
      master.connect(limiter).connect(ctx.destination);

      const dry = ctx.createGain();
      dry.gain.value = 0.88;
      dry.connect(master);
      this.dryBus = dry;

      // The reverb send exists at once, so strokes can route to it; the hall itself (a 1.4 s impulse, the costliest
      // part of start-up) is joined a task later, so the first strike stays within one short task (spec v11 9.4).
      const revSend = ctx.createGain();
      revSend.gain.value = 0.34;
      this.reverbSend = revSend;

      this.noiseBuf = createNoiseBuffer(ctx);
      window.setTimeout(() => this.connectHall(), 0);
    }

    if (this.ctx.state === "suspended") {
      void this.ctx.resume();
    }
    return this.ctx;
  }

  private hallConnected = false;

  private connectHall(): void {
    const ctx = this.ctx;
    if (!ctx || !this.reverbSend || !this.master || this.hallConnected) return;
    this.hallConnected = true;
    const ir = createHallImpulse(ctx);
    fillHallChannel(ir, 0);
    window.setTimeout(() => {
      if (!this.reverbSend || !this.master) return;
      fillHallChannel(ir, 1);
      const convolver = ctx.createConvolver();
      convolver.buffer = ir;
      const revLP = ctx.createBiquadFilter();
      revLP.type = "lowpass";
      revLP.frequency.value = 2500;
      this.reverbSend.connect(convolver).connect(revLP).connect(this.master);
    }, 0);
  }

  /**
   * Builds the audio graph ahead of the first strike. Call only after the visitor has interacted with the page,
   * so the browser allows the context to start; the tala instrument calls it in idle time once that has happened.
   */
  public prewarm = (): void => {
    if (!navigator.userActivation?.hasBeenActive) return;
    this.ensureContext();
  };

  /** Whether the Web Audio API is available in this browser, without creating an AudioContext. */
  public isSupported = (): boolean => {
    if (typeof window === "undefined") return false;
    return Boolean(
      window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext,
    );
  };

  /** The shared audio context, created on first use. Used by the audio-clock schedulers. */
  public getContext(): AudioContext | null {
    return this.ensureContext();
  }

  private pluckTanpuraString(bus: GainNode, freq: number, detuneCents: number, gainAmt: number, t: number): void {
    const ctx = this.ctx;
    if (!ctx) return;
    const dur = 3.9;

    const strGain = ctx.createGain();
    strGain.gain.setValueAtTime(0.0001, t);
    strGain.gain.linearRampToValueAtTime(gainAmt, t + 0.032);
    strGain.gain.exponentialRampToValueAtTime(gainAmt * 0.65, t + 0.55);
    strGain.gain.exponentialRampToValueAtTime(0.0001, t + dur);

    // Sweeping jawari bridge formant bloom ~0.45s after finger pluck
    const jawari = ctx.createBiquadFilter();
    jawari.type = "peaking";
    jawari.Q.value = 3.6;
    jawari.gain.setValueAtTime(2.0, t);
    jawari.gain.linearRampToValueAtTime(9.0, t + 0.45);
    jawari.gain.exponentialRampToValueAtTime(2.5, t + dur);
    jawari.frequency.setValueAtTime(freq * 2.2, t);
    jawari.frequency.exponentialRampToValueAtTime(freq * 5.2, t + 0.65);
    jawari.frequency.exponentialRampToValueAtTime(freq * 2.6, t + dur);

    const lp = ctx.createBiquadFilter();
    lp.type = "lowpass";
    lp.frequency.setValueAtTime(1650, t);
    lp.frequency.exponentialRampToValueAtTime(620, t + dur);

    const tri = ctx.createOscillator();
    const triG = ctx.createGain();
    tri.type = "triangle";
    tri.frequency.value = freq;
    tri.detune.value = detuneCents;
    triG.gain.value = 0.62;

    const saw = ctx.createOscillator();
    const sawG = ctx.createGain();
    saw.type = "sawtooth";
    saw.frequency.value = freq;
    saw.detune.value = detuneCents + 1.8;
    sawG.gain.value = 0.38;

    tri.connect(triG).connect(jawari);
    saw.connect(sawG).connect(jawari);
    jawari.connect(lp).connect(strGain).connect(bus);

    tri.start(t);
    saw.start(t);
    tri.stop(t + dur + 0.05);
    saw.stop(t + dur + 0.05);
  }

  public toggleTanpura(): boolean {
    if (this.droneActive) {
      this.stopTanpura();
      return false;
    }
    const ctx = this.ensureContext();
    if (!ctx || !this.dryBus || !this.reverbSend) return false;

    const t = ctx.currentTime;
    const saLow = this.shrutiHz;
    const pa = saLow * 1.5; // Pure just-intonation fifth (3:2 ratio)
    const saMid = saLow * 2.0; // C4 = 261.63 Hz

    const bus = ctx.createGain();
    bus.gain.setValueAtTime(0.0001, t);
    bus.gain.exponentialRampToValueAtTime(DRONE_BUS_LEVEL, t + 0.9);
    bus.connect(this.dryBus);
    bus.connect(this.reverbSend);

    // Subtle continuous low-Sa acoustic body resonance bed
    const bedOsc = ctx.createOscillator();
    const bedLP = ctx.createBiquadFilter();
    const bedG = ctx.createGain();
    bedOsc.type = "triangle";
    bedOsc.frequency.value = saLow;
    bedLP.type = "lowpass";
    bedLP.frequency.value = 320;
    bedG.gain.value = 0.12;
    bedOsc.connect(bedLP).connect(bedG).connect(bus);
    bedOsc.start(t);

    // Sequential 4-string pluck cycle: Pa -> Sa1 -> Sa2 -> Low Sa, fed on the audio clock
    const drone: DroneState = {
      bus,
      timerId: 0,
      bedOscs: [bedOsc],
      nodes: [bedOsc, bedLP, bedG],
      plucks: [
        { f: pa, det: -2.0, vol: 0.28 },
        { f: saMid, det: -1.5, vol: 0.24 },
        { f: saMid, det: 2.4, vol: 0.24 },
        { f: saLow, det: 0.6, vol: 0.38 },
      ],
      nextAt: t,
      step: 0,
    };
    this.feedDrone(drone);
    drone.timerId = window.setInterval(() => this.feedDrone(drone), DRONE_TICK_MS);

    this.drone = drone;
    this.droneActive = true;
    this.emitDrone();
    return true;
  }

  /** Schedules every pluck that starts within the look-ahead window. Timer jitter cannot move a pluck. */
  private feedDrone(drone: DroneState): void {
    const ctx = this.ctx;
    if (!ctx) return;
    if (drone.nextAt < ctx.currentTime) drone.nextAt = ctx.currentTime;
    const horizon = ctx.currentTime + DRONE_LOOKAHEAD_SEC;
    while (drone.nextAt < horizon) {
      const slot = drone.step % drone.plucks.length;
      const p = drone.plucks[slot]!;
      this.pluckTanpuraString(drone.bus, p.f, p.det, p.vol, drone.nextAt);
      drone.nextAt += DRONE_GAP_SEC[slot]!;
      drone.step += 1;
    }
  }

  public stopTanpura(): void {
    const active = this.drone;
    const ctx = this.ctx;
    this.drone = null;
    this.droneActive = false;
    this.emitDrone();
    if (!active || !ctx) return;

    window.clearInterval(active.timerId);
    const t = ctx.currentTime;
    active.bus.gain.cancelScheduledValues(t);
    active.bus.gain.setValueAtTime(Math.max(active.bus.gain.value, 0.0001), t);
    active.bus.gain.exponentialRampToValueAtTime(0.0001, t + 0.55);

    for (const osc of active.bedOscs) {
      try {
        osc.stop(t + 0.6);
      } catch {
        // already stopped
      }
    }

    // Detach the dead drone once the fade-out has finished, so toggling does not leak nodes.
    window.setTimeout(() => {
      active.bus.disconnect();
      for (const node of active.nodes) node.disconnect();
    }, 700);
  }

  private playNoise(
    t: number,
    dur: number,
    freq: number,
    q: number,
    vol: number,
    type: BiquadFilterType = "bandpass",
    sendRev = 0.12,
  ): void {
    if (!this.ctx || !this.noiseBuf || !this.dryBus || !this.reverbSend) return;
    const src = this.ctx.createBufferSource();
    const flt = this.ctx.createBiquadFilter();
    const g = this.ctx.createGain();
    src.buffer = this.noiseBuf;
    flt.type = type;
    flt.frequency.setValueAtTime(freq, t);
    flt.Q.value = q;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(vol, t + 0.003);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    src.connect(flt).connect(g);
    g.connect(this.dryBus);
    if (sendRev > 0) {
      const rg = this.ctx.createGain();
      rg.gain.value = sendRev;
      g.connect(rg).connect(this.reverbSend);
    }
    src.start(t);
    src.stop(t + dur + 0.025);
  }

  public playManjira(t: number, intensity = 0.7, durationScale = 1.0): void {
    if (!this.ctx || !this.dryBus || !this.reverbSend) return;
    const hp = this.ctx.createBiquadFilter();
    hp.type = "highpass";
    hp.frequency.value = 2300;
    hp.connect(this.dryBus);

    const revTap = this.ctx.createGain();
    revTap.gain.value = 0.45;
    hp.connect(revTap).connect(this.reverbSend);

    const partials = [
      { f: 2740, a: 0.075, d: 0.58 },
      { f: 2756, a: 0.048, d: 0.52 },
      { f: 4215, a: 0.045, d: 0.44 },
      { f: 5980, a: 0.028, d: 0.32 },
      { f: 7640, a: 0.015, d: 0.22 },
    ];

    let longestOsc: OscillatorNode | null = null;
    let longestDur = 0;

    for (const p of partials) {
      const o = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      const d = p.d * durationScale;
      o.type = "sine";
      o.frequency.setValueAtTime(p.f, t);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(p.a * intensity, t + 0.004);
      g.gain.exponentialRampToValueAtTime(0.0001, t + d);
      o.connect(g).connect(hp);
      o.onended = () => {
        g.disconnect();
      };
      if (d >= longestDur) {
        longestDur = d;
        longestOsc = o;
      }
      o.start(t);
      o.stop(t + d + 0.03);
    }

    if (longestOsc) {
      const prevOnEnded = longestOsc.onended;
      longestOsc.onended = (ev) => {
        if (prevOnEnded) prevOnEnded.call(longestOsc, ev);
        hp.disconnect();
        revTap.disconnect();
      };
    }
  }

  public playBayan(t: number, vel = 0.85, system: PercussionSystem = "carnatic", tail = 0.44): void {
    if (!this.ctx || !this.dryBus) return;
    // Lock both Tabla Dagga and Mridangam Thoppi to C2 (shrutiHz * 0.5) so bass stays in tune with C3 tanpura.
    const baseHz = this.shrutiHz * 0.5;
    const pitchDrop = system === "hindustani" ? 0.055 : 0.06;

    const body = this.ctx.createOscillator();
    const bodyG = this.ctx.createGain();
    body.type = "sine";
    if (system === "hindustani" && tail > 0.18) {
      // Characteristic Tabla Dagga elastic wrist-pressure upward bloom before settling to C2.
      const bloomAt = Math.min(pitchDrop + 0.09, tail * 0.55);
      body.frequency.setValueAtTime(baseHz * 1.85, t);
      body.frequency.exponentialRampToValueAtTime(baseHz * 0.96, t + pitchDrop);
      body.frequency.exponentialRampToValueAtTime(baseHz * 1.24, t + bloomAt);
      body.frequency.exponentialRampToValueAtTime(baseHz, t + tail * 0.85);
    } else {
      body.frequency.setValueAtTime(baseHz * 2.15, t);
      body.frequency.exponentialRampToValueAtTime(baseHz * 1.08, t + Math.min(pitchDrop, tail * 0.5));
      body.frequency.exponentialRampToValueAtTime(baseHz, t + tail * 0.82);
    }
    bodyG.gain.setValueAtTime(0.0001, t);
    bodyG.gain.linearRampToValueAtTime(0.58 * vel, t + 0.006);
    bodyG.gain.exponentialRampToValueAtTime(0.0001, t + tail);
    body.connect(bodyG).connect(this.dryBus);
    body.start(t);
    body.stop(t + tail + 0.03);

    const mode = this.ctx.createOscillator();
    const modeG = this.ctx.createGain();
    mode.type = "triangle";
    mode.frequency.setValueAtTime(baseHz * 3.1, t);
    mode.frequency.exponentialRampToValueAtTime(baseHz * 1.54, t + pitchDrop * 1.1);
    modeG.gain.setValueAtTime(0.0001, t);
    modeG.gain.linearRampToValueAtTime(0.16 * vel, t + 0.005);
    modeG.gain.exponentialRampToValueAtTime(0.0001, t + tail * 0.42);
    mode.connect(modeG).connect(this.dryBus);
    mode.start(t);
    mode.stop(t + tail * 0.45);

    this.playNoise(t, 0.032, system === "hindustani" ? 680 : 840, 1.8, 0.17 * vel, "bandpass", 0.12);
  }

  public playDayan(t: number, vel = 0.75, open = true, system: PercussionSystem = "carnatic", resonant = false): void {
    if (!this.ctx || !this.dryBus || !this.reverbSend) return;
    const sa = this.shrutiHz * 2.0; // C4 = 261.63 Hz
    const tail = open ? (resonant ? 0.62 : system === "hindustani" ? 0.42 : 0.3) : 0.11;

    const partials = open
      ? [
          { f: sa, a: 0.24, d: tail },
          { f: sa * 2.0, a: resonant ? 0.26 : system === "hindustani" ? 0.18 : 0.13, d: tail * 0.76 },
          { f: sa * 2.98, a: system === "hindustani" ? 0.09 : 0.055, d: tail * 0.52 },
        ]
      : [
          { f: sa * 1.06, a: 0.17, d: tail },
          { f: sa * 1.92, a: 0.08, d: tail * 0.6 },
        ];

    for (const p of partials) {
      const o = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      o.type = "sine";
      o.frequency.setValueAtTime(p.f * 1.04, t);
      o.frequency.exponentialRampToValueAtTime(p.f, t + 0.016);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(p.a * vel, t + 0.003);
      g.gain.exponentialRampToValueAtTime(0.0001, t + p.d);
      o.connect(g);
      g.connect(this.dryBus);
      const rev = this.ctx.createGain();
      rev.gain.value = open ? 0.24 : 0.06;
      g.connect(rev).connect(this.reverbSend);
      o.onended = () => {
        g.disconnect();
        rev.disconnect();
      };
      o.start(t);
      o.stop(t + p.d + 0.03);
    }

    const slapHz = system === "hindustani" ? 2250 : 1850;
    this.playNoise(t, open ? 0.026 : 0.016, open ? slapHz : 1380, 2.5, 0.16 * vel, "bandpass", 0.1);
  }
}

export const soundscape = new SoundscapeEngine();
