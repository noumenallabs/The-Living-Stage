// Helpers for YouTube embeds (spec v11 §4.2). Plain functions, no browser APIs, so the
// unit tests and the server render can use them without loading the player.

const VIDEO_ID = /^[A-Za-z0-9_-]{11}$/;

/** The 11-character video id from a watch, short, embed or shorts URL. Null when none is found. */
export function parseYouTubeId(url: string): string | null {
  let parsed: URL;
  try {
    parsed = new URL(url);
  } catch {
    return null;
  }
  const host = parsed.hostname.replace(/^www\./, "");
  let id: string | null = null;
  if (host === "youtu.be") {
    id = parsed.pathname.split("/")[1] ?? null;
  } else if (host === "youtube.com" || host === "m.youtube.com" || host === "youtube-nocookie.com") {
    if (parsed.pathname === "/watch") {
      id = parsed.searchParams.get("v");
    } else {
      const match = /^\/(?:embed|shorts|live)\/([^/]+)/.exec(parsed.pathname);
      id = match?.[1] ?? null;
    }
  }
  return id !== null && VIDEO_ID.test(id) ? id : null;
}

/** The poster frame shown before the visitor presses play (480 × 360, the picture letterboxed to 16:9 inside). */
export function posterUrl(videoId: string): string {
  return `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`;
}

/** The phone poster: 320 × 180, already 16:9, about a third of the bytes (spec v11 10.4 first-screen budget). */
export function posterUrlSmall(videoId: string): string {
  return `https://i.ytimg.com/vi/${videoId}/mqdefault.jpg`;
}

/** The privacy-enhanced player address. Loaded only after the visitor presses play. */
export function embedSrc(videoId: string, startSec: number | null = null): string {
  const base = `https://www.youtube-nocookie.com/embed/${videoId}?autoplay=1&rel=0`;
  return startSec === null ? base : `${base}&start=${Math.max(0, Math.floor(startSec))}`;
}

/** Whole seconds as m:ss (or h:mm:ss past an hour). */
export function formatTimecode(totalSec: number): string {
  const s = Math.max(0, Math.floor(totalSec));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const sec = String(s % 60).padStart(2, "0");
  return h > 0 ? `${h}:${String(m).padStart(2, "0")}:${sec}` : `${m}:${sec}`;
}

/** The privacy-enhanced player address without autoplay, for structured data (spec v11 9.3). */
export function embedPlayerUrl(videoId: string): string {
  return `https://www.youtube-nocookie.com/embed/${videoId}`;
}

/** The YouTube watch page address, with an optional start time in whole seconds. */
export function watchUrl(videoId: string, startSec: number | null = null): string {
  const base = `https://www.youtube.com/watch?v=${videoId}`;
  if (startSec === null) return base;
  const t = Math.max(0, Math.floor(startSec));
  return t > 0 ? `${base}&t=${t}s` : base;
}
