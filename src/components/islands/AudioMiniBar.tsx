"use client";

import { useSyncExternalStore } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Metronome, Square, Volume2 } from "@/components/ui/icons";
import type { Locale } from "@/lib/i18n/strings";
import type { AudioMiniBarStrings } from "@/lib/i18n/islandKeys";
import { getAudioSnapshot, getServerAudioSnapshot, stopActiveAudio, subscribeAudio } from "@/lib/audio/audioState";

interface AudioMiniBarProps {
  locale: Locale;
  strings: AudioMiniBarStrings;
}

export function AudioMiniBar({ locale, strings }: AudioMiniBarProps) {
  "use no memo";
  const pathname = usePathname() || `/${locale}/`;
  const snap = useSyncExternalStore(subscribeAudio, getAudioSnapshot, getServerAudioSnapshot);

  const isTalaRoute = pathname.startsWith(`/${locale}/tala`);
  const active = snap.droneActive || snap.talaPlaying;
  if (!active || isTalaRoute) return null;

  const label =
    snap.talaPlaying && snap.talaLabel
      ? snap.droneActive
        ? `${snap.talaLabel} · ${strings.tanpuraLabel}`
        : snap.talaLabel
      : strings.tanpuraLabel;

  return (
    <aside
      data-audio-minibar=""
      aria-label={label}
      className="fixed inset-x-3 bottom-[calc(4.75rem+env(safe-area-inset-bottom,0px))] z-40 mx-auto flex max-w-md items-center gap-2 rounded-full border border-line-strong bg-surface/95 px-2.5 py-1.5 shadow-xl backdrop-blur-xl md:bottom-20 lg:inset-x-auto lg:right-6 lg:bottom-6 lg:mx-0 lg:w-auto lg:max-w-sm"
    >
      <Link
        href={`/${locale}/tala/`}
        lang={locale}
        className="native-press flex min-h-[44px] min-w-0 flex-1 items-center gap-2.5 rounded-full px-2 text-xs text-fg hover:text-accent-strong"
      >
        <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-accent-soft text-accent-strong">
          {snap.talaPlaying ? (
            <Metronome className="h-3.5 w-3.5" aria-hidden="true" />
          ) : (
            <Volume2 className="h-3.5 w-3.5" aria-hidden="true" />
          )}
        </span>
        <span className="truncate font-medium">{label}</span>
        <span className="sr-only">{strings.openTalaRoom}</span>
      </Link>

      <button
        type="button"
        onClick={stopActiveAudio}
        aria-label={strings.audioStop}
        data-audio-minibar-stop=""
        className="native-press touch-target inline-flex shrink-0 items-center justify-center rounded-full border border-line bg-canvas text-fg hover:border-accent-strong hover:text-accent-strong"
      >
        <Square className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
      </button>
    </aside>
  );
}
