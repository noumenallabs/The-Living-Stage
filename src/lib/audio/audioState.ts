/**
 * Ultra-lean audio playback state store shared between SoundscapeEngine / TalaMandala
 * and the global AudioMiniBar without pulling Web Audio synthesis into every route bundle.
 */
export interface AudioSnapshot {
  droneActive: boolean;
  talaPlaying: boolean;
  talaLabel: string;
  muted: boolean;
}

const SERVER_SNAPSHOT: AudioSnapshot = Object.freeze({
  droneActive: false,
  talaPlaying: false,
  talaLabel: "",
  muted: false,
});

let current: AudioSnapshot = { ...SERVER_SNAPSHOT };
const listeners = new Set<() => void>();
const stopHandlers = new Set<() => void>();

function emit(): void {
  for (const fn of listeners) fn();
}

export function getAudioSnapshot(): AudioSnapshot {
  return current;
}

export function getServerAudioSnapshot(): AudioSnapshot {
  return SERVER_SNAPSHOT;
}

export function subscribeAudio(listener: () => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function setAudioSnapshot(patch: Partial<AudioSnapshot>): void {
  const next: AudioSnapshot = {
    droneActive: patch.droneActive ?? current.droneActive,
    talaPlaying: patch.talaPlaying ?? current.talaPlaying,
    talaLabel: patch.talaLabel ?? current.talaLabel,
    muted: patch.muted ?? current.muted,
  };
  if (
    next.droneActive === current.droneActive &&
    next.talaPlaying === current.talaPlaying &&
    next.talaLabel === current.talaLabel &&
    next.muted === current.muted
  ) {
    return;
  }
  current = next;
  emit();
}

export function registerAudioStop(handler: () => void): () => void {
  stopHandlers.add(handler);
  return () => {
    stopHandlers.delete(handler);
  };
}

export function stopActiveAudio(): void {
  for (const fn of stopHandlers) fn();
  if (typeof window !== "undefined") {
    window.dispatchEvent(new CustomEvent("ls:audio-stop"));
  }
}
