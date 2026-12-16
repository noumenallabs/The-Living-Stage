"use client";

import { useState } from "react";
import { Play } from "@/components/ui/icons";
import type { Locale, UiStrings } from "@/lib/i18n/strings";
import { soundscape } from "@/lib/audio/soundscape";
import { embedSrc, formatTimecode, posterUrl } from "@/lib/embeds/youtube";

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
}

/**
 * A light facade (spec 4.2): the poster and a real button load first. The privacy-enhanced
 * player is added to the page only when the visitor presses play, or a watch-for note.
 * Playing a performance silences the synthesized sound (spec 3.4).
 */
export function EmbedFacade({ locale, strings, videoId, label, watchFor }: EmbedFacadeProps) {
  // startSec: where to start, or null for the start. nonce remounts the iframe so a repeat press reloads it.
  const [request, setRequest] = useState<{ startSec: number | null; nonce: number } | null>(null);

  const begin = (startSec: number | null) => {
    if (soundscape.isDroneActive()) soundscape.stopTanpura();
    window.dispatchEvent(new CustomEvent("ls:video-play"));
    setRequest((prev) => ({ startSec, nonce: (prev?.nonce ?? 0) + 1 }));
  };

  return (
    <div className="flex flex-col gap-4">
      <div className="embed-frame">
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
            <img
              src={posterUrl(videoId)}
              width={480}
              height={360}
              loading="lazy"
              decoding="async"
              alt=""
              className="embed-frame-media"
            />
            <button
              type="button"
              aria-label={label}
              onClick={() => begin(null)}
              className="embed-play"
            >
              <Play className="h-8 w-8" aria-hidden="true" />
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
            {watchFor.map((w) => (
              <li key={`${w.atSec}-${w.note}`}>
                <button
                  type="button"
                  onClick={() => begin(w.atSec)}
                  className="hairline-btn w-full justify-start gap-3 text-left text-sm"
                >
                  <span className="mono-label text-[var(--color-gold-bright)]">{formatTimecode(w.atSec)}</span>
                  <span lang={w.lang}>{w.note}</span>
                </button>
              </li>
            ))}
          </ul>
        </div>
      ) : null}
    </div>
  );
}
