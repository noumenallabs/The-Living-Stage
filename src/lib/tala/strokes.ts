/**
 * Synthesised approximation of drum strokes by syllable. To be replaced by recorded samples; mapping needs review by a percussionist.
 */

export type PercussionSystem = "carnatic" | "hindustani";

export type StrokeComponent = "bassOpen" | "bassClosed" | "trebleRing" | "trebleResonant" | "trebleClosed";

export type StrokeModel = readonly StrokeComponent[];

const UNKNOWN_STROKE: StrokeModel = ["trebleClosed"];

// Tabla (hindustani). Keys are lower-case syllables.
const HINDUSTANI = new Map<string, StrokeModel>([
  ["dha", ["bassOpen", "trebleRing"]],
  ["dhin", ["bassOpen", "trebleResonant"]],
  ["tin", ["trebleResonant"]],
  ["ta", ["trebleRing"]],
  ["na", ["trebleRing"]],
  ["ge", ["bassOpen"]],
  ["ghe", ["bassOpen"]],
  ["ka", ["bassClosed"]],
  ["ke", ["bassClosed"]],
  ["kat", ["bassClosed"]],
  ["ti", ["trebleClosed"]],
  ["te", ["trebleClosed"]],
  ["tit", ["trebleClosed"]],
]);

// Mridangam (carnatic). Keys are lower-case syllables.
const CARNATIC = new Map<string, StrokeModel>([
  ["thom", ["bassOpen"]],
  ["nam", ["trebleRing"]],
  ["dhi", ["trebleResonant"]],
  ["dhin", ["trebleResonant"]],
  ["jhom", ["bassOpen", "trebleRing"]],
  ["tham", ["bassOpen", "trebleRing"]],
  ["dheem", ["bassOpen", "trebleRing"]],
  ["tha", ["bassClosed"]],
  ["ki", ["trebleClosed"]],
  ["ka", ["trebleClosed"]],
  ["ta", ["trebleClosed"]],
  ["mi", ["trebleClosed"]],
  ["ku", ["trebleClosed"]],
]);

/** Stroke components for one bol in one percussion system. Unknown bols fall back to a closed treble tap. */
export function strokeForBol(bol: string, system: PercussionSystem): StrokeModel {
  const key = bol.trim().toLowerCase();
  const table = system === "hindustani" ? HINDUSTANI : CARNATIC;
  return table.get(key) ?? UNKNOWN_STROKE;
}
