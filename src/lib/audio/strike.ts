import type { BeatRole } from "../tala/rhythmEngine.ts";
import { strokeForBol, type PercussionSystem, type StrokeComponent } from "../tala/strokes.ts";
import { soundscape } from "./soundscape.ts";

// Accent per beat role, applied on top of the caller's volume.
const ROLE_ACCENT: Record<BeatRole, number> = { sam: 1.0, tali: 0.85, khali: 0.8, beat: 0.65 };

/**
 * Plays one stroke for a syllable. The sound follows the bol, not the beat role; the role only sets the accent.
 * `when` is an audio-clock time (default: now). `volume` is the caller's level.
 */
export function strikeBol(
  bol: string,
  role: BeatRole,
  system: PercussionSystem = "carnatic",
  when?: number,
  volume = 1.0
): void {
  const ctx = soundscape.getContext();
  if (!ctx) return;
  const t = when ?? ctx.currentTime;
  const a = ROLE_ACCENT[role] * Math.max(0.15, Math.min(1.2, volume));
  const rawParts: readonly StrokeComponent[] = strokeForBol(bol, system);
  // Ensure Carnatic Sam always has clear open bass + treble resonance rather than a muted closed thump.
  const parts: readonly StrokeComponent[] =
    role === "sam" && system === "carnatic" && !rawParts.includes("bassOpen")
      ? ["bassOpen", "trebleRing"]
      : rawParts;

  for (const part of parts) {
    if (part === "bassOpen") soundscape.playBayan(t, 0.92 * a, system, 0.44);
    else if (part === "bassClosed") soundscape.playBayan(t, 0.8 * a, system, 0.08);
    else if (part === "trebleRing") soundscape.playDayan(t, 0.85 * a, true, system);
    else if (part === "trebleResonant") soundscape.playDayan(t, 0.85 * a, true, system, true);
    else soundscape.playDayan(t, 0.75 * a, false, system);
  }
  // Manjira is a carnatic sam-only accent; it is not part of the tabla theka.
  if (role === "sam" && system === "carnatic") soundscape.playManjira(t, 0.8 * a, 1.1);
}
