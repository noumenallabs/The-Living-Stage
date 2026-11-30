import type { TAnnotation } from "../content/loader.ts";

export interface StudyPlaybackState {
  mediaAllowed: boolean;
  showPlacard: boolean;
  transcriptAccessible: boolean;
  sourcesAccessible: boolean;
}

export interface OverlapWindow {
  id: string;
  cueMs: number;
  startMs: number;
  endMs: number;
  label: string;
  count: number;
}

export const PLAYBACK_SPEEDS = [0.5, 1, 1.25] as const;
export type PlaybackSpeed = (typeof PLAYBACK_SPEEDS)[number];

export const SEEK_DELTA_MS = 5000;

export const TRADITION_MOOD_RGB: Record<string, readonly [number, number, number]> = {
  kuchipudi: [196, 155, 99],
  bharatanatyam: [198, 96, 68],
  kathak: [188, 148, 108],
  odissi: [182, 128, 86],
  kathakali: [84, 158, 108],
  mohiniyattam: [228, 208, 168],
  manipuri: [116, 152, 188],
  sattriya: [210, 156, 86],
};

/**
 * Which synthetic drum accompanies each tradition's study.
 * null = no accurate synthetic voice for this tradition's drum (mardala, chenda/maddalam, pung, khol);
 * stay silent rather than play the wrong instrument.
 */
export const TRADITION_PERCUSSION: Record<string, "carnatic" | "hindustani" | null> = {
  kuchipudi: "carnatic",
  bharatanatyam: "carnatic",
  mohiniyattam: "carnatic",
  kathak: "hindustani",
  odissi: null,
  kathakali: null,
  manipuri: null,
  sattriya: null,
};

export function clampTimeMs(ms: number, durationMs: number): number {
  if (!Number.isFinite(ms) || ms <= 0 || durationMs <= 0) return 0;
  return Math.min(Math.round(ms), durationMs);
}

export function stepByDeltaMs(currentMs: number, deltaMs: number, durationMs: number): number {
  return clampTimeMs(currentMs + deltaMs, durationMs);
}

export function computeProgressRatio(currentMs: number, durationMs: number): number {
  if (!Number.isFinite(currentMs) || !Number.isFinite(durationMs) || durationMs <= 0) return 0;
  return Math.max(0, Math.min(1, currentMs / durationMs));
}

export function getActiveAnnotations(annotations: readonly TAnnotation[], timeMs: number): TAnnotation[] {
  return annotations.filter((a) => timeMs >= a.startMs && timeMs < a.endMs);
}

export function getActiveLyricWordIndex(
  text: string,
  startMs: number,
  endMs: number,
  currentMs: number
): number {
  if (currentMs < startMs || currentMs > endMs || endMs <= startMs) return -1;
  const words = text.trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return -1;
  const progress = Math.max(0, Math.min(0.9999, (currentMs - startMs) / (endMs - startMs)));
  return Math.floor(progress * words.length);
}

export function resolveStudyPlaybackState(revoked: boolean): StudyPlaybackState {
  return {
    mediaAllowed: !revoked,
    showPlacard: revoked,
    transcriptAccessible: true,
    sourcesAccessible: true,
  };
}

export function formatTimecode(ms: number): string {
  const safe = Math.max(0, Math.floor(Number.isFinite(ms) ? ms : 0));
  const totalSec = Math.floor(safe / 1000);
  const mins = Math.floor(totalSec / 60);
  const secs = totalSec % 60;
  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
}

/**
 * Dynamically detects focal overlap windows where mudra/context cues intersect
 * (yielding >= 2 simultaneous study layers), so diamond markers work for any study.
 */
export function computeOverlapWindows(
  annotations: readonly TAnnotation[],
  durationMs: number
): OverlapWindow[] {
  if (durationMs <= 0) return [];
  const focal = annotations.filter((a) => a.layer === "mudra" || a.layer === "context" || a.layer === "adavu");
  const raw: { startMs: number; endMs: number; count: number }[] = [];

  for (let i = 0; i < focal.length; i++) {
    for (let j = i + 1; j < focal.length; j++) {
      const a = focal[i]!;
      const b = focal[j]!;
      const startMs = Math.max(a.startMs, b.startMs);
      const endMs = Math.min(a.endMs, b.endMs);
      if (endMs > startMs) {
        const mid = Math.round((startMs + endMs) / 2);
        const count = getActiveAnnotations(annotations, mid).length;
        raw.push({ startMs, endMs, count });
      }
    }
  }

  raw.sort((a, b) => a.startMs - b.startMs);
  const merged: OverlapWindow[] = [];
  for (const w of raw) {
    const prev = merged.at(-1);
    if (prev && w.startMs <= prev.endMs + 1000) {
      prev.endMs = Math.max(prev.endMs, w.endMs);
      prev.count = Math.max(prev.count, w.count);
      const cueMs = Math.round((prev.startMs + prev.endMs) / 2);
      prev.cueMs = cueMs;
      prev.label = formatTimecode(cueMs);
    } else {
      const cueMs = Math.round((w.startMs + w.endMs) / 2);
      merged.push({
        id: `ov-${merged.length + 1}`,
        cueMs,
        startMs: w.startMs,
        endMs: w.endMs,
        label: formatTimecode(cueMs),
        count: w.count,
      });
    }
  }
  return merged;
}

/**
 * Deterministic acoustic raga waveform envelope peaking around active cues and chapters.
 */
export function buildWaveformEnvelope(
  barCount: number,
  durationMs: number,
  annotations: readonly TAnnotation[],
  seedStr: string
): number[] {
  const count = Math.max(16, barCount);
  let seed = 0;
  for (let i = 0; i < seedStr.length; i++) {
    seed = (seed * 31 + seedStr.charCodeAt(i)) % 9973;
  }

  const bars: number[] = [];
  for (let i = 0; i < count; i++) {
    const ratio = i / Math.max(1, count - 1);
    const ms = ratio * durationMs;
    const active = getActiveAnnotations(annotations, ms);
    const cueBoost = Math.min(0.42, active.length * 0.085);
    const waveA = Math.sin(ratio * Math.PI * 7 + seed * 0.13) * 0.18;
    const waveB = Math.cos(ratio * Math.PI * 19 + seed * 0.29) * 0.12;
    const envelope = Math.sin(ratio * Math.PI) * 0.24 + 0.28;
    const height = Math.max(0.14, Math.min(0.96, envelope + cueBoost + waveA + waveB));
    bars.push(Number(height.toFixed(3)));
  }
  return bars;
}
