// Spec v9 §7A.2 — motion tokens for WAAPI / canvas code. Mirrors motion.css; the only place JS timing may live.
export const MATRA = 100;
export const dur = { d2: 2 * MATRA, d3: 3 * MATRA, d4: 4 * MATRA, d6: 6 * MATRA, d8: 8 * MATRA, d16: 16 * MATRA } as const;
export const ease = {
  abhinaya: "cubic-bezier(0.22, 1, 0.36, 1)",
  nritta: "cubic-bezier(0.65, 0, 0.35, 1)",
  sthayi: "linear",
} as const;
/** Anga groupings used for tala-based stagger (§7A.2). */
export const angas = { adi: [4, 2, 2], rupaka: [1, 2], misraChapu: [3, 4], khandaChapu: [2, 3], teentaal: [4, 4, 4, 4] } as const;

/** Delay for item i under a tala stagger: a full step inside a group, an extra step between groups. */
export function talaDelay(i: number, groups: readonly number[], step = dur.d2 / 2): number {
  let idx = 0, gaps = 0;
  for (const g of groups) { if (i < idx + g) break; idx += g; gaps++; }
  return (i + gaps) * step;
}

export const MOTION_STORAGE_KEY = "ls-reduced-motion";
export const MOTION_CHANGE_EVENT = "ls:motion-change";
const REDUCED_MOTION_QUERY = "(prefers-reduced-motion: reduce)";

let memoryOverride: boolean | null = null;

function readStoredPreference(): boolean | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(MOTION_STORAGE_KEY);
    if (raw === "true") return true;
    if (raw === "false") return false;
    return memoryOverride;
  } catch {
    return memoryOverride;
  }
}

function getSystemReducedMotion(): boolean {
  return (
    typeof window !== "undefined" &&
    typeof window.matchMedia === "function" &&
    window.matchMedia(REDUCED_MOTION_QUERY).matches
  );
}

export function prefersReducedMotion(): boolean {
  if (typeof window === "undefined") return false;
  const stored = readStoredPreference();
  if (stored !== null) return stored;
  if (document.documentElement.dataset.reducedMotion === "true") return true;
  return getSystemReducedMotion();
}

export const getServerReducedMotion = (): boolean => false;

export function syncMotionAttributes(reduced = prefersReducedMotion()): boolean {
  if (typeof document === "undefined") return reduced;
  const d = document.documentElement.dataset;
  d.reducedMotion = reduced ? "true" : "false";
  d.motionFrozen = reduced ? "true" : "false";
  d.motionReady = reduced ? "false" : "true";
  if (reduced) {
    document.querySelectorAll<HTMLElement>("[data-reveal]").forEach((el) => {
      el.dataset.revealed = "true";
    });
    document.querySelectorAll<HTMLElement>("[data-act-wipe]").forEach((el) => {
      el.dataset.wiped = "true";
    });
  }
  return reduced;
}

export function setReducedMotion(reduced: boolean): void {
  if (typeof window === "undefined") return;
  memoryOverride = reduced;
  try {
    window.localStorage.setItem(MOTION_STORAGE_KEY, String(reduced));
  } catch {
    // Ignore private-browsing / storage quota errors.
  }
  syncMotionAttributes(reduced);
  window.dispatchEvent(new CustomEvent(MOTION_CHANGE_EVENT, { detail: { reduced } }));
}

export function subscribeReducedMotion(onChange: () => void): () => void {
  if (typeof window === "undefined") return () => undefined;
  const mq = typeof window.matchMedia === "function" ? window.matchMedia(REDUCED_MOTION_QUERY) : null;
  const onMediaChange = () => {
    const stored = readStoredPreference();
    if (stored === null) {
      const reduced = getSystemReducedMotion();
      syncMotionAttributes(reduced);
      window.dispatchEvent(new CustomEvent(MOTION_CHANGE_EVENT, { detail: { reduced } }));
    } else {
      onChange();
    }
  };
  const onMotionChange = () => onChange();
  const onStorage = (ev: StorageEvent) => {
    if (ev.key !== MOTION_STORAGE_KEY) return;
    memoryOverride = ev.newValue === "true" ? true : ev.newValue === "false" ? false : null;
    syncMotionAttributes();
    onChange();
  };
  mq?.addEventListener("change", onMediaChange);
  window.addEventListener(MOTION_CHANGE_EVENT, onMotionChange);
  window.addEventListener("storage", onStorage);
  return () => {
    mq?.removeEventListener("change", onMediaChange);
    window.removeEventListener(MOTION_CHANGE_EVENT, onMotionChange);
    window.removeEventListener("storage", onStorage);
  };
}
