import { SEEK_DELTA_MS, stepByDeltaMs } from "./cueEngine.ts";

/** Page-level jump for the slider's PageUp / PageDown keys (ARIA slider pattern). */
export const SLIDER_PAGE_DELTA_MS = 10000;

/** Controls that own their own keys. Window-level theatre shortcuts must not fire inside them. */
const KEY_OWNING_SELECTOR = "button, a, input, textarea, select, [role=slider], [role=tab], [role=radio]";

export function isShortcutSuppressedTarget(target: EventTarget | null): boolean {
  if (typeof Element === "undefined" || !(target instanceof Element)) return false;
  return target.closest(KEY_OWNING_SELECTOR) !== null;
}

/** Target time for a key pressed on the focused timeline slider, or null if the key is not a slider key. */
export function sliderKeyTargetMs(key: string, currentMs: number, durationMs: number): number | null {
  switch (key) {
    case "ArrowLeft":
      return stepByDeltaMs(currentMs, -SEEK_DELTA_MS, durationMs);
    case "ArrowRight":
      return stepByDeltaMs(currentMs, SEEK_DELTA_MS, durationMs);
    case "PageDown":
      return stepByDeltaMs(currentMs, -SLIDER_PAGE_DELTA_MS, durationMs);
    case "PageUp":
      return stepByDeltaMs(currentMs, SLIDER_PAGE_DELTA_MS, durationMs);
    case "Home":
      return 0;
    case "End":
      return durationMs;
    default:
      return null;
  }
}
