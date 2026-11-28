import type { TAnnotation } from "../content/loader.ts";

export interface StudyPlaybackState {
  mediaAllowed: boolean;
  showPlacard: boolean;
  transcriptAccessible: boolean;
  sourcesAccessible: boolean;
}

export function clampTimeMs(ms: number, durationMs: number): number {
  if (!Number.isFinite(ms) || ms <= 0 || durationMs <= 0) return 0;
  return Math.min(Math.round(ms), durationMs);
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
