"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { Play } from "@/components/ui/icons";
import type { Locale, UiStrings } from "@/lib/i18n/strings";
import { soundscape } from "@/lib/audio/soundscape";
import { embedSrc, formatTimecode, posterUrl, posterUrlSmall } from "@/lib/embeds/youtube";
import { resolveVideoTimecode, subscribeStudyUrl, updateStudyParams } from "@/lib/url/studyState";

const serverNullTimecode = (): number | null => null;

export interface WatchForNote {
  atSec: number;
  note: string;
  /** Language of the note text (the note falls back to English when its Telugu is empty). */
  lang: string;
}

interface EmbedFacadeProps {
  locale: Locale;
  strings: UiStrings;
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
 * Playing a performance silences the synthesized sound (spec 3.4).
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
  const targetSec = useSyncExternalStore(
    subscribeStudyUrl,
    () => resolveVideoTimecode(window.location.search, urlPerfId),
    serverNullTimecode,
  );
  // A later poster is fetched only once its frame is within half a screen. The browser's own lazy margin is wider and
  // started every poster on the theatre page during load, taking bandwidth from the first one (spec v11 10.4 LCP).
  const frameRef = useRef<HTMLDivElement>(null);
  const [near, setNear] = useState(priority);
  const showPoster = near || targetSec !== null;

  useEffect(() => {
    const frame = frameRef.current;
    if (near || !frame) return undefined;
    const io = new IntersectionObserver((entries) => {
      if (entries.some((e) => e.isIntersecting)) {
        setNear(true);
        io.disconnect();
      }
    }, { rootMargin: "50% 0px" });
    io.observe(frame);
    return () => io.disconnect();
  }, [near]);

  const begin = (startSec: number | null) => {
    if (soundscape.isDroneActive()) soundscape.stopTanpura();
    window.dispatchEvent(new CustomEvent("ls:video-play"));
    setRequest((prev) => ({ startSec, nonce: (prev?.nonce ?? 0) + 1 }));
  };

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
          <iframe
            key={request.nonce}
            src={embedSrc(videoId, request.startSec)}
            title={label}
            allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
            allowFullScreen
            loading="lazy"
            referrerPolicy="strict-origin-when-cross-origin"
            className="embed-frame-media"
          />
        ) : (
          <>
            {showPoster ? (
              <picture>
                <source media="(max-width: 640px)" srcSet={posterUrlSmall(videoId)} width={320} height={180} />
                <img
                  src={posterUrl(videoId)}
                  width={480}
                  height={360}
                  loading="eager"
                  fetchPriority={priority ? "high" : "auto"}
                  decoding="async"
                  alt=""
                  className="embed-frame-media"
                />
              </picture>
            ) : null}
            <button
              type="button"
              aria-label={playLabel}
              onClick={() => begin(targetSec)}
              className="embed-play"
            >
              <Play className="h-8 w-8" aria-hidden="true" />
              {targetSec !== null ? (
                <span className="mono-label ml-2 rounded bg-[var(--color-stage-deep)]/85 px-2 py-0.5 text-xs text-[var(--color-gold-bright)]">
                  {formatTimecode(targetSec)}
                </span>
              ) : null}
            </button>
          </>
        )}
      </div>

      {watchFor.length > 0 ? (
        <div className="flex flex-col gap-2">
          <h3 className="mono-label text-[var(--color-gold)]" lang={locale}>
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
                    className={`hairline-btn w-full justify-start gap-3 text-left text-sm ${
                      active ? "border-[var(--color-gold)] bg-[var(--color-gold)]/20 text-[var(--color-gold-bright)]" : ""
                    }`}
                  >
                    <span className="mono-label text-[var(--color-gold-bright)]">{formatTimecode(w.atSec)}</span>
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
