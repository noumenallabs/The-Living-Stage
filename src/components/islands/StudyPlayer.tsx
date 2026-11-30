"use client";

import { useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { ShieldAlert, Volume2, VolumeX } from "lucide-react";
import type { Locale, UiStrings } from "@/lib/i18n/strings";
import type { TMedia, TSource, TStudy } from "@/lib/content/loader";
import {
  SEEK_DELTA_MS,
  TRADITION_MOOD_RGB,
  TRADITION_PERCUSSION,
  buildWaveformEnvelope,
  clampTimeMs,
  computeOverlapWindows,
  resolveStudyPlaybackState,
  stepByDeltaMs,
  type PlaybackSpeed,
} from "@/lib/theatre/cueEngine";
import { TALA_CONFIGS, type TalaId } from "@/lib/tala/rhythmEngine";
import { soundscape } from "@/lib/audio/soundscape";
import { isShortcutSuppressedTarget } from "@/lib/theatre/transport";
import { playTimelineDrum } from "@/lib/theatre/percussionClock";
import { TheatreControls, type CaptionMode } from "@/components/ui/TheatreControls";
import { TheatreStage } from "@/components/ui/TheatreStage";
import { AnnotationRail, type LocalizedLabels, type ResolvedContextClaim } from "./AnnotationRail";

const subscribeSearch = () => () => undefined;
const getClientSearch = () => (typeof window === "undefined" ? "" : window.location.search);
const getServerSearch = () => "";
const serverDroneFalse = () => false;

export interface StudyBundle {
  study: TStudy;
  traditionName: { en: string; te: string };
  media: TMedia | null;
  stagePlate: TMedia | null;
  revoked: boolean;
  contextClaims: Record<string, ResolvedContextClaim>;
  sources: readonly TSource[];
}

interface StudyPlayerProps {
  locale: Locale;
  strings: UiStrings;
  study: TStudy;
  media: TMedia | null;
  stagePlate?: TMedia | null;
  revoked: boolean;
  contextClaims: Record<string, ResolvedContextClaim>;
  sources: readonly TSource[];
  bundles?: readonly StudyBundle[];
  labels?: LocalizedLabels;
}

export function StudyPlayer({
  locale,
  strings,
  study: initialStudy,
  media: initialMedia,
  stagePlate: initialStagePlate,
  revoked: initialRevoked,
  contextClaims: initialClaims,
  sources: initialSources,
  bundles,
  labels,
}: StudyPlayerProps) {
  const initialSearch = useSyncExternalStore(subscribeSearch, getClientSearch, getServerSearch);
  const urlParams = useMemo(() => new URLSearchParams(initialSearch), [initialSearch]);
  const urlStudy = urlParams.get("study");
  const urlTimeRaw = urlParams.get("t");
  const urlTime = urlTimeRaw !== null && Number.isFinite(Number(urlTimeRaw)) ? Number(urlTimeRaw) : null;

  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [manualMs, setManualMs] = useState<number | null>(null);
  const [playing, setPlaying] = useState(false);
  const [speed, setSpeed] = useState<PlaybackSpeed>(1);
  const [captionMode, setCaptionMode] = useState<CaptionMode>(locale);
  const [noteLocale, setNoteLocale] = useState<Locale>(locale);
  const [simulatedRevoked, setSimulatedRevoked] = useState(false);
  const droneOn = useSyncExternalStore(soundscape.subscribeDrone, soundscape.isDroneActive, serverDroneFalse);
  // Study time mirrored for effects; seekEpoch changes on every seek or loop, and realigns the drum.
  const msRef = useRef(0);
  const [seekEpoch, setSeekEpoch] = useState(0);

  const activeId =
    selectedId ??
    (urlStudy && bundles?.some((b) => b.study.id === urlStudy) ? urlStudy : initialStudy.id);

  const activeBundle = useMemo(() => {
    if (!bundles || bundles.length === 0) return null;
    return bundles.find((b) => b.study.id === activeId) ?? bundles[0] ?? null;
  }, [bundles, activeId]);

  const study = activeBundle?.study ?? initialStudy;
  const media = activeBundle ? activeBundle.media : initialMedia;
  const stagePlate = activeBundle ? activeBundle.stagePlate : (initialStagePlate ?? null);
  const baseRevoked = activeBundle ? activeBundle.revoked : initialRevoked;
  const contextClaims = activeBundle?.contextClaims ?? initialClaims;
  const sources = activeBundle?.sources ?? initialSources;

  const currentMs =
    manualMs ?? (urlTime !== null ? clampTimeMs(urlTime, study.durationMs) : 0);

  const isRevoked = baseRevoked || simulatedRevoked;
  const playbackState = resolveStudyPlaybackState(isRevoked);
  const displayMedia = stagePlate ?? media;
  const overlaps = useMemo(() => computeOverlapWindows(study.annotations, study.durationMs), [study]);
  const waveform = useMemo(
    () => buildWaveformEnvelope(76, study.durationMs, study.annotations, study.id),
    [study]
  );

  // Null for traditions without an accurate synthetic drum: the theatre stays silent for them.
  const percussion = TRADITION_PERCUSSION[study.tradition] ?? null;

  useEffect(() => {
    msRef.current = currentMs;
  });

  useEffect(() => {
    const rgb = TRADITION_MOOD_RGB[study.tradition];
    if (rgb) {
      window.dispatchEvent(new CustomEvent("ls:mood", { detail: [...rgb] }));
    }
  }, [study.tradition]);

  const syncUrl = useCallback(
    (nextStudyId: string, nextMs: number) => {
      if (!bundles || typeof window === "undefined") return;
      const url = new URL(window.location.href);
      url.searchParams.set("study", nextStudyId);
      url.searchParams.set("t", String(Math.round(nextMs)));
      window.history.replaceState(null, "", url.toString());
    },
    [bundles]
  );

  const seekTo = useCallback(
    (ms: number) => {
      const clamped = clampTimeMs(ms, study.durationMs);
      setManualMs(clamped);
      setSeekEpoch((e) => e + 1);
      syncUrl(study.id, clamped);
      document.documentElement.dataset.momentDone = "theatre-cue";
    },
    [study.durationMs, study.id, syncUrl]
  );

  const handleSwitchStudy = (nextId: string) => {
    setSelectedId(nextId);
    setPlaying(false);
    setSimulatedRevoked(false);
    setManualMs(0);
    setSeekEpoch((e) => e + 1);
    syncUrl(nextId, 0);
  };

  // At the end, Play restarts from 0 rather than resuming past the timeline.
  const togglePlay = useCallback(() => {
    if (playing) {
      setPlaying(false);
      return;
    }
    if (currentMs >= study.durationMs) seekTo(0);
    setPlaying(true);
  }, [playing, currentMs, study.durationMs, seekTo]);

  useEffect(() => {
    if (!playing || !playbackState.mediaAllowed) return undefined;
    const tickMs = 200;
    // Study time follows the wall clock, so a throttled timer cannot drift the drum off the timeline.
    let last = performance.now();
    const id = window.setInterval(() => {
      const now = performance.now();
      const next = msRef.current + (now - last) * speed;
      last = now;
      if (next >= study.durationMs) {
        // Stop at the end and leave the playhead there.
        msRef.current = study.durationMs;
        setManualMs(study.durationMs);
        setPlaying(false);
        return;
      }
      msRef.current = next;
      setManualMs(next);
    }, tickMs);
    return () => window.clearInterval(id);
  }, [playing, playbackState.mediaAllowed, speed, study.durationMs]);

  useEffect(() => {
    if (!playing || !playbackState.mediaAllowed || percussion === null) return undefined;
    const tid = (study.item.talaId && study.item.talaId in TALA_CONFIGS ? study.item.talaId : "adi") as TalaId;
    return playTimelineDrum({ spec: TALA_CONFIGS[tid], system: percussion, baseMs: msRef.current, speed }) ?? undefined;
  }, [playing, playbackState.mediaAllowed, speed, study.item.talaId, percussion, seekEpoch]);

  useEffect(() => {
    const onKey = (ev: KeyboardEvent) => {
      // Controls that own their keys (buttons, the slider, tabs) keep them; Space on a button must activate it.
      if (isShortcutSuppressedTarget(ev.target)) return;
      if (ev.key === "ArrowRight") {
        ev.preventDefault();
        seekTo(stepByDeltaMs(currentMs, SEEK_DELTA_MS, study.durationMs));
      } else if (ev.key === "ArrowLeft") {
        ev.preventDefault();
        seekTo(stepByDeltaMs(currentMs, -SEEK_DELTA_MS, study.durationMs));
      } else if (ev.key === " " && playbackState.mediaAllowed) {
        ev.preventDefault();
        togglePlay();
      } else if (ev.key.toLowerCase() === "c") {
        ev.preventDefault();
        setCaptionMode((m) => (m === "off" ? locale : "off"));
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [currentMs, locale, playbackState.mediaAllowed, seekTo, study.durationMs, togglePlay]);

  const activeLyric = useMemo(
    () => study.annotations.find((a) => a.layer === "lyric" && currentMs >= a.startMs && currentMs < a.endMs),
    [study.annotations, currentMs]
  );

  const activeMudra = useMemo(
    () => study.annotations.find((a) => a.layer === "mudra" && currentMs >= a.startMs && currentMs < a.endMs),
    [study.annotations, currentMs]
  );

  const talaLabel = study.item.talaId
    ? (labels?.talas[study.item.talaId]?.[locale] ?? study.item.talaId)
    : "";

  return (
    <div data-moment="theatre-cue" className="flex flex-col gap-3">
      {bundles && bundles.length > 1 ? (
        <nav aria-label={strings.theatreRepertoireLabel} className="theatre-repertoire-bar">
          <div role="tablist" aria-label={strings.theatreRepertoireLabel} className="theatre-repertoire-track">
            {bundles.map((b) => {
              const selected = b.study.id === study.id;
              return (
                <button
                  key={b.study.id}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  onClick={() => handleSwitchStudy(b.study.id)}
                  lang={locale}
                  className={`hairline-btn shrink-0 text-xs ${
                    selected ? "border-[var(--color-gold)] bg-[var(--color-gold)]/20 text-[var(--color-gold-bright)]" : ""
                  }`}
                >
                  <span className="theatre-dot" data-active={selected ? "true" : "false"} aria-hidden="true" />
                  <span>{b.traditionName[locale]}</span>
                </button>
              );
            })}
          </div>
        </nav>
      ) : null}

      <header className="flex flex-wrap items-end justify-between gap-3 border-b border-[var(--color-line-stage)] pb-3">
        <div className="flex flex-col gap-0.5">
          <p className="mono-label text-[var(--color-gold)]" lang={locale}>
            {activeBundle?.traditionName[locale] ?? study.tradition}
            {study.item.raga ? ` · ${study.item.raga}` : ""}
            {talaLabel ? ` · ${talaLabel}` : ""}
          </p>
          <h1 className="hero-title display-serif text-2xl sm:text-4xl text-[var(--color-paper)]" lang={locale}>
            {study.item.name[locale]}
          </h1>
          {study.item.composer ? (
            <p className="text-xs text-[var(--color-paper)]/80">{study.item.composer}</p>
          ) : null}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => soundscape.toggleTanpura()}
            aria-pressed={droneOn}
            className={`hairline-btn text-xs ${droneOn ? "border-[var(--color-gold)] bg-[var(--color-gold)]/20 text-[var(--color-gold-bright)]" : ""}`}
            lang={locale}
          >
            {droneOn ? <Volume2 className="h-4 w-4" aria-hidden="true" /> : <VolumeX className="h-4 w-4" aria-hidden="true" />}
            {strings.tanpuraLabel}
          </button>

          {!baseRevoked ? (
            <button
              type="button"
              data-rights-toggle=""
              onClick={() => {
                setSimulatedRevoked((r) => !r);
                setPlaying(false);
              }}
              aria-pressed={simulatedRevoked}
              className={`hairline-btn text-xs ${
                simulatedRevoked ? "border-[var(--color-vermilion)] bg-[var(--color-vermilion)]/25 text-[var(--color-paper)]" : ""
              }`}
              lang={locale}
            >
              <ShieldAlert className="h-4 w-4" aria-hidden="true" />
              {simulatedRevoked ? strings.theatreRightsRestore : strings.theatreRightsToggle}
            </button>
          ) : null}
        </div>
      </header>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <div className="flex min-w-0 flex-col gap-2.5 lg:col-span-7">
          <TheatreStage
            locale={locale}
            noteLocale={noteLocale}
            strings={strings}
            study={study}
            displayMedia={displayMedia}
            showPlacard={playbackState.showPlacard}
            isRevoked={isRevoked}
            playing={playing}
            captionMode={captionMode}
            currentMs={currentMs}
            talaLabel={talaLabel}
            activeLyric={activeLyric}
            activeMudra={activeMudra}
            labels={labels}
          />

          <TheatreControls
            locale={locale}
            strings={strings}
            study={study}
            currentMs={currentMs}
            playing={playing}
            isRevoked={isRevoked}
            mediaAllowed={playbackState.mediaAllowed}
            speed={speed}
            captionMode={captionMode}
            noteLocale={noteLocale}
            overlaps={overlaps}
            waveform={waveform}
            onSeek={seekTo}
            percussionUnavailable={percussion === null}
            onTogglePlay={togglePlay}
            onSpeedChange={setSpeed}
            onCaptionModeChange={setCaptionMode}
            onNoteLocaleChange={setNoteLocale}
          />
        </div>

        <div className="min-w-0 lg:col-span-5">
          <AnnotationRail
            locale={locale}
            noteLocale={noteLocale}
            strings={strings}
            annotations={study.annotations}
            currentMs={currentMs}
            onSeek={seekTo}
            contextClaims={contextClaims}
            sources={sources}
            labels={labels}
          />
        </div>
      </div>
    </div>
  );
}
