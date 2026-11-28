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

export const prefersReducedMotion = (): boolean =>
  typeof window !== "undefined" &&
  (window.matchMedia("(prefers-reduced-motion: reduce)").matches || document.documentElement.dataset.reducedMotion === "true");
