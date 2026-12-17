import { clampBpm, type TalaId } from "../tala/rhythmEngine.ts";

/** Canonical rasa IDs in catalog order (kept lightweight so LazyIsland does not bundle Navarasa prose). */
export const RASA_IDS = [
  "shringara",
  "hasya",
  "karuna",
  "raudra",
  "veera",
  "bhayanaka",
  "bibhatsa",
  "adbhuta",
  "shanta",
] as const;

/** Canonical tala IDs matching TALA_CONFIGS. */
export const TALA_IDS: readonly TalaId[] = [
  "adi",
  "rupaka",
  "misra-chapu",
  "khanda-chapu",
  "teentaal",
] as const;

export const URL_STATE_EVENT = "ls:url-state";

export function parseRasaParam(search: string): number | null {
  const raw = new URLSearchParams(search).get("rasa")?.trim().toLowerCase();
  if (!raw) return null;
  const idx = RASA_IDS.indexOf(raw as (typeof RASA_IDS)[number]);
  return idx >= 0 ? idx : null;
}

export interface ParsedTalaParams {
  talaId: TalaId | null;
  bpm: number | null;
  hasAny: boolean;
}

export function parseTalaParams(search: string): ParsedTalaParams {
  const params = new URLSearchParams(search);
  const rawTala = params.get("tala")?.trim().toLowerCase() ?? "";
  const talaId = (TALA_IDS as readonly string[]).includes(rawTala)
    ? (rawTala as TalaId)
    : null;

  const rawBpm = params.get("bpm")?.trim() ?? "";
  let bpm: number | null = null;
  if (rawBpm !== "") {
    const parsed = Number(rawBpm);
    if (Number.isFinite(parsed)) {
      bpm = clampBpm(parsed);
    }
  }

  return {
    talaId,
    bpm,
    hasAny: talaId !== null || bpm !== null,
  };
}

export interface ParsedVideoParams {
  perf: string | null;
  t: number | null;
}

export function parseVideoParams(search: string): ParsedVideoParams {
  const params = new URLSearchParams(search);
  const rawPerf = params.get("perf")?.trim().toLowerCase() ?? "";
  const perf = rawPerf.length > 0 ? rawPerf : null;

  const rawT = params.get("t")?.trim() ?? "";
  let t: number | null = null;
  if (rawT !== "") {
    const parsed = Number(rawT);
    if (Number.isFinite(parsed) && parsed >= 0) {
      t = Math.floor(parsed);
    }
  }

  return { perf, t };
}

/**
 * Resolves the target video timecode for an EmbedFacade.
 * When perfId is provided (multi-performance pages like /theatre/), the URL must match ?perf=<perfId>.
 * When perfId is omitted (single-performance tradition dossiers), any non-negative ?t=<seconds> applies.
 */
export function resolveVideoTimecode(search: string, perfId?: string): number | null {
  const { perf, t } = parseVideoParams(search);
  if (t === null) return null;
  if (perfId) {
    return perf === perfId.toLowerCase() ? t : null;
  }
  return t;
}

export function hasDeepLinkForIsland(
  island: "tala" | "navarasa" | "atmosphere",
  search: string,
): boolean {
  if (!search || search === "?") return false;
  if (island === "navarasa") return parseRasaParam(search) !== null;
  if (island === "tala") return parseTalaParams(search).hasAny;
  return false;
}

export function buildUpdatedUrl(
  currentHref: string,
  updates: Record<string, string | null | undefined>,
  hash?: string,
): string {
  const url = new URL(currentHref);
  for (const [key, value] of Object.entries(updates)) {
    if (value === null || value === undefined || value === "") {
      url.searchParams.delete(key);
    } else {
      url.searchParams.set(key, value);
    }
  }
  if (hash !== undefined) {
    url.hash = hash;
  }
  return url.toString();
}

export function updateStudyParams(
  updates: Record<string, string | null | undefined>,
  options?: { hash?: string },
): void {
  if (typeof window === "undefined") return;
  const current = window.location.href;
  const next = buildUpdatedUrl(current, updates, options?.hash);
  if (next === current) return;
  const nextUrl = new URL(next);
  window.history.replaceState(
    window.history.state,
    "",
    nextUrl.pathname + nextUrl.search + nextUrl.hash,
  );
  window.dispatchEvent(new Event(URL_STATE_EVENT));
}

export function subscribeStudyUrl(onChange: () => void): () => void {
  if (typeof window === "undefined") return () => undefined;
  window.addEventListener(URL_STATE_EVENT, onChange);
  window.addEventListener("popstate", onChange);
  return () => {
    window.removeEventListener(URL_STATE_EVENT, onChange);
    window.removeEventListener("popstate", onChange);
  };
}
