"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { Play } from "@/components/ui/icons";
import type { Locale, UiStrings } from "@/lib/i18n/strings";
import { embedSrc, formatTimecode, posterUrl, posterUrlSmall, watchUrl } from "@/lib/embeds/youtube";
import { resolveVideoTimecode, subscribeStudyUrl, updateStudyParams } from "@/lib/url/studyState";

const serverNullTimecode = (): number | null => null;

export const EMBED_FACADE_KEYS = [
  "embedWatchFor",
  "embedOptInHint",
  "embedWatchOnYouTube",
  "embedReturnPoster",
  "embedLoadError",
] as const;
export type EmbedFacadeStrings = Pick<UiStrings, (typeof EMBED_FACADE_KEYS)[number]>;

export interface WatchForNote {
  atSec: number;
  note: string;
  /** Language of the note text (the note falls back to English when its Telugu is empty). */
  lang: string;
}

interface EmbedFacadeProps {
  locale: Locale;
  strings: EmbedFacadeStrings;
  videoId: string;
  /** Accessible name for the play button and the iframe title, e.g. "Play: Satyabhama — Vempati Lakshmi Kameswari". */
  label: string;
  /** Notes already in the visitor's language. Empty means no list is shown. */
  watchFor: readonly WatchForNote[];
  /** The poster is the page's largest first-screen image (the theatre's first performance): load it at once. */
  priority?: boolean;
  /** Performance identifier used to scope ?perf=<id>&t=<sec> on pages with multiple embeds. */
  urlPerfId?: string;
}

/**
 * A light facade (spec 4.2): the poster and a real button load first. The privacy-enhanced
 * player is added to the page only when the visitor presses play, or a watch-for note.
 * Playing a performance dispatches ls:video-play so SoundscapeEngine silences active audio (spec 3.4).
 */
export function EmbedFacade({
  locale,
  strings,
  videoId,
  label,
  watchFor,
  priority = false,
  urlPerfId,
}: EmbedFacadeProps) {
  // startSec: where to start, or null for the start. nonce remounts the iframe so a repeat press reloads it.
  const [request, setRequest] = useState<{ startSec: number | null; nonce: number } | null>(null);
  const [embedError, setEmbedError] = useState(false);
  const targetSec = useSyncExternalStore(
    subscribeStudyUrl,
    () => resolveVideoTimecode(window.location.search, urlPerfId),
    serverNullTimecode,
  );
  // A later poster is fetched only once its frame is within half a screen. The browser's own lazy margin is wider and
  // started every poster on the theatre page during load, taking bandwidth from the first one (spec v11 10.4 LCP).
  const frameRef = useRef<HTMLDivElement>(null);
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const [near, setNear] = useState(priority);
  const showPoster = near || targetSec !== null;

  useEffect(() => {
    const el = iframeRef.current;
    if (!el || !request || embedError) return undefined;
    const onErr = () => setEmbedError(true);
    el.addEventListener("error", onErr);
    return () => el.removeEventListener("error", onErr);
  }, [request, embedError]);

  useEffect(() => {
    const frame = frameRef.current;
    if (near || !frame) return undefined;
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setNear(true);
          io.disconnect();
        }
      },
      { rootMargin: "50% 0px" },
    );
    io.observe(frame);
    return () => io.disconnect();
  }, [near]);

  const begin = (startSec: number | null) => {
    window.dispatchEvent(new CustomEvent("ls:video-play"));
    setEmbedError(false);
    setRequest((prev) => ({ startSec, nonce: (prev?.nonce ?? 0) + 1 }));
  };

  const resetToPoster = () => {
    setEmbedError(false);
    setRequest(null);
  };

  const externalWatchHref = watchUrl(videoId, request?.startSec ?? null);
  const handleWatchFor = (atSec: number) => {
    if (urlPerfId) {
      updateStudyParams({ perf: urlPerfId, t: String(atSec) });
    } else {
      updateStudyParams({ t: String(atSec) });
    }
    begin(atSec);
  };

  const playLabel = targetSec !== null ? `${label} (${formatTimecode(targetSec)})` : label;

  return (
    <div className="flex flex-col gap-4">
      <div ref={frameRef} className="embed-frame">
        {request ? (
          embedError ? (
            <div
              role="status"
              aria-live="polite"
              data-embed-fallback=""
              className="embed-frame-media flex flex-col items-center justify-center gap-4 bg-[var(--color-stage-elevated)] p-6 text-center text-sm text-[var(--color-paper)]"
            >
              <p className="max-w-md" lang={locale}>
                {strings.embedLoadError}
              </p>
              <div className="flex flex-wrap items-center justify-center gap-3">
                <a
                  href={externalWatchHref}
                  target="_blank"
                  rel="noopener"
                  className="hairline-btn text-sm"
                  lang={locale}
                >
                  {strings.embedWatchOnYouTube}
                </a>
                <button type="button" onClick={resetToPoster} className="hairline-btn text-sm" lang={locale}>
                  {strings.embedReturnPoster}
                </button>
              </div>
            </div>
          ) : (
            <iframe
              ref={iframeRef}
              key={request.nonce}
              src={embedSrc(videoId, request.startSec)}
              title={label}
              allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
              allowFullScreen
              loading="lazy"
              referrerPolicy="strict-origin-when-cross-origin"
              onError={() => setEmbedError(true)}
              className="embed-frame-media"
            />
          )
        ) : (
          <>
            {showPoster ? (
              <picture>
                <source media="(max-width: 640px)" srcSet={posterUrlSmall(videoId)} width={320} height={180} />
                <img
                  src={posterUrl(videoId)}
                  width={480}
                  height={360}
                  loading={priority ? "eager" : "lazy"}
                  fetchPriority={priority ? "high" : "low"}
                  decoding={priority ? "sync" : "async"}
                  alt=""
                  className="embed-frame-media"
                />
              </picture>
            ) : null}
            <button
              type="button"
              aria-label={playLabel}
              onClick={() => begin(targetSec)}
              className="embed-play native-press"
            >
              <span className="flex h-16 w-16 items-center justify-center rounded-full border border-gold-bright/60 bg-stage-deep/75 backdrop-blur-md">
                <Play className="h-7 w-7 translate-x-0.5" aria-hidden="true" />
              </span>
              {targetSec !== null ? (
                <span className="mono-label ml-2 rounded bg-stage-deep/85 px-2 py-0.5 text-xs text-gold-bright">
                  {formatTimecode(targetSec)}
                </span>
              ) : null}
            </button>
          </>
        )}
      </div>

      {request && !embedError ? (
        <div data-embed-actions="" className="flex flex-wrap items-center gap-3">
          <a href={externalWatchHref} target="_blank" rel="noopener" className="hairline-btn text-sm" lang={locale}>
            {strings.embedWatchOnYouTube}
          </a>
          <button type="button" onClick={resetToPoster} className="hairline-btn text-sm" lang={locale}>
            {strings.embedReturnPoster}
          </button>
        </div>
      ) : null}
      <p className="text-xs leading-relaxed text-paper/75" lang={locale}>
        {strings.embedOptInHint}
      </p>

      {watchFor.length > 0 ? (
        <div className="flex flex-col gap-2">
          <h3 className="mono-label text-gold" lang={locale}>
            {strings.embedWatchFor}
          </h3>
          <ul className="flex flex-col gap-2">
            {watchFor.map((w) => {
              const active = targetSec === w.atSec;
              return (
                <li key={`${w.atSec}-${w.note}`}>
                  <button
                    type="button"
                    onClick={() => handleWatchFor(w.atSec)}
                    aria-current={active ? "true" : undefined}
                    data-active-timecode={active ? "true" : undefined}
                    className={`native-press hairline-btn w-full justify-start gap-3 rounded-xl border px-3 py-2 text-left text-sm lg:rounded-none lg:border-0 lg:border-b lg:px-3.5 ${
                      active
                        ? "border-gold bg-gold/20 text-gold-bright"
                        : "border-line-stage bg-stage-deep/55 lg:bg-transparent"
                    }`}
                  >
                    <span className="mono-label shrink-0 rounded-full bg-gold/15 px-2.5 py-0.5 text-gold-bright lg:bg-transparent lg:px-0 lg:py-0">
                      {formatTimecode(w.atSec)}
                    </span>
                    <span lang={w.lang}>{w.note}</span>
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
      ) : null}
    </div>
  );
}
