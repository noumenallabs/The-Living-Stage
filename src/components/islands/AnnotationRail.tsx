"use client";

import Link from "next/link";
import type { Locale, UiStrings } from "@/lib/i18n/strings";
import type { TAnnotation, TSource } from "@/lib/content/loader";
import {
  formatTimecode,
  getActiveAnnotations,
  getActiveLyricWordIndex,
} from "@/lib/theatre/cueEngine";
import { MUDRA_CALLIGRAPHY } from "@/lib/mudras/svgPaths";

export interface ResolvedContextClaim {
  id: string;
  en: string;
  te: string;
}

export interface LocalizedLabels {
  mudras: Record<string, { en: string; te: string }>;
  talas: Record<string, { en: string; te: string; beats: number }>;
  rasas: Record<string, { en: string; te: string }>;
}

interface AnnotationRailProps {
  locale: Locale;
  noteLocale: Locale;
  strings: UiStrings;
  annotations: readonly TAnnotation[];
  currentMs: number;
  onSeek: (ms: number) => void;
  contextClaims: Record<string, ResolvedContextClaim>;
  sources: readonly TSource[];
  labels?: LocalizedLabels;
}

function layerLabel(layer: TAnnotation["layer"], strings: UiStrings): string {
  switch (layer) {
    case "lyric": return strings.layerLyric;
    case "mudra": return strings.layerMudra;
    case "rasa": return strings.layerRasa;
    case "tala": return strings.layerTala;
    case "context": return strings.layerContext;
    case "adavu": return strings.layerAdavu;
  }
}

function handLabel(hand: "left" | "right" | "both", strings: UiStrings): string {
  if (hand === "left") return strings.handLeft;
  if (hand === "right") return strings.handRight;
  return strings.handBoth;
}

export function AnnotationRail({
  locale,
  noteLocale,
  strings,
  annotations,
  currentMs,
  onSeek,
  contextClaims,
  sources,
  labels,
}: AnnotationRailProps) {
  const active = getActiveAnnotations(annotations, currentMs);
  const lyrics = annotations.filter((a) => a.layer === "lyric");

  return (
    <div className="flex flex-col gap-5">
      <section
        aria-label={strings.studyCuesHeading}
        className="min-h-[260px] rounded border border-[var(--color-line-stage)] bg-[var(--color-stage-elevated)] p-4"
      >
        <div className="mb-3 flex items-center justify-between gap-2">
          <h2 className="mono-label text-[var(--color-gold)]" lang={locale}>
            {strings.studyCuesHeading}
          </h2>
          <span className="mono-label text-[var(--color-paper)]/75">
            {formatTimecode(currentMs)}
          </span>
        </div>

        <ul className="flex flex-col gap-3">
          {active.map((cue) => (
            <li
              key={cue.id}
              data-active-cue={cue.layer}
              className="border-l-2 border-[var(--color-gold)] pl-3 text-sm"
            >
              <div className="mono-label text-xs text-[var(--color-gold-bright)]" lang={locale}>
                {layerLabel(cue.layer, strings)} · {formatTimecode(cue.startMs)}–{formatTimecode(cue.endMs)}
              </div>

              {cue.layer === "lyric" ? (
                <div className="mt-1 flex flex-col gap-0.5">
                  <p className="text-[var(--color-paper)]" lang={noteLocale}>
                    {noteLocale === "te" ? cue.te : cue.en}
                  </p>
                  <p lang="und-Latn" translate="no" className="theatre-iast text-xs text-[var(--color-paper)]/70">{cue.iast}</p>
                </div>
              ) : cue.layer === "mudra" ? (
                <div className="mt-1.5 flex items-start gap-3">
                  <svg
                    key={cue.mudraId}
                    viewBox="0 0 100 100"
                    className="h-12 w-12 shrink-0 rounded border border-[var(--color-line-stage-strong)] bg-[var(--color-stage-deep)] p-1 text-[var(--color-gold-bright)]"
                    aria-hidden="true"
                  >
                    <path
                      d={MUDRA_CALLIGRAPHY[cue.mudraId]?.path ?? ""}
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="3.4"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                  <div className="flex flex-col gap-1">
                    <Link
                      href={`/${locale}/mudras/#mudra-${cue.mudraId}`}
                      lang={noteLocale}
                      className="inline-flex min-h-11 min-w-11 items-center px-1 font-medium text-[var(--color-gold-bright)] underline underline-offset-4"
                    >
                      {labels?.mudras[cue.mudraId]?.[noteLocale] ?? cue.mudraId} ({handLabel(cue.hand, strings)})
                    </Link>
                    {contextClaims[cue.meaningClaimId] ? (
                      <p className="text-[var(--color-paper)]/90" lang={noteLocale}>
                        {contextClaims[cue.meaningClaimId]?.[noteLocale]}
                      </p>
                    ) : null}
                  </div>
                </div>
              ) : cue.layer === "rasa" ? (
                <p className="mt-1 text-[var(--color-paper)]/90" lang={noteLocale}>
                  <Link
                    href={`/${locale}/navarasa/`}
                    className="inline-flex min-h-11 min-w-11 items-center px-1 text-[var(--color-gold-bright)] underline underline-offset-4"
                  >
                    {labels?.rasas[cue.rasaId]?.[noteLocale] ?? cue.rasaId}
                  </Link>
                  {" · "}
                  {cue.kind === "sthayi" ? strings.rasaSthayi : strings.rasaVyabhichari}
                </p>
              ) : cue.layer === "tala" ? (
                <p className="mt-1 text-[var(--color-paper)]/90" lang={noteLocale}>
                  {labels?.talas[cue.talaId]
                    ? `${labels.talas[cue.talaId]![noteLocale]} (${labels.talas[cue.talaId]!.beats})`
                    : cue.talaId}
                </p>
              ) : cue.layer === "adavu" ? (
                <p className="mt-1 text-[var(--color-paper)]/90">
                  {cue.adavuId} · ×{cue.count}
                </p>
              ) : cue.layer === "context" ? (
                <div className="mt-1 flex flex-col gap-1 text-[var(--color-paper)]/90" lang={noteLocale}>
                  {cue.claims.map((cid) => (
                    <p key={cid}>{contextClaims[cid]?.[noteLocale] ?? cid}</p>
                  ))}
                </div>
              ) : null}
            </li>
          ))}
        </ul>
      </section>

      <section
        aria-label={strings.studyTranscriptHeading}
        className="rounded border border-[var(--color-line-stage)] bg-[var(--color-stage-elevated)] p-4"
      >
        <h2 className="mono-label mb-3 text-[var(--color-gold)]" lang={locale}>
          {strings.studyTranscriptHeading}
        </h2>
        <div className="flex flex-col gap-2">
          {lyrics.map((line) => {
            if (line.layer !== "lyric") return null;
            const isActive = currentMs >= line.startMs && currentMs < line.endMs;
            const primaryText = noteLocale === "te" ? line.te : line.en;
            const secondaryText = noteLocale === "te" ? line.en : line.te;
            const words = primaryText.split(/\s+/);
            const wordIdx = isActive
              ? getActiveLyricWordIndex(primaryText, line.startMs, line.endMs, currentMs)
              : -1;

            return (
              <button
                key={line.id}
                type="button"
                data-transcript-line=""
                onClick={() => onSeek(line.startMs)}
                className={`touch-target w-full rounded border p-3 text-left transition-colors ${
                  isActive
                    ? "border-[var(--color-gold)] bg-[var(--color-gold)]/15"
                    : "border-[var(--color-line-stage)] bg-transparent hover:border-[var(--color-gold)]/60"
                }`}
              >
                <div className="flex flex-wrap items-baseline gap-2">
                  <span className="mono-label text-xs text-[var(--color-gold-bright)]">
                    {formatTimecode(line.startMs)}
                  </span>
                  <span lang="und-Latn" translate="no" className="theatre-iast text-xs text-[var(--color-gold-bright)]/90">
                    {line.iast}
                  </span>
                </div>
                <p className="mt-1 text-sm text-[var(--color-paper)]" lang={noteLocale}>
                  {words.map((w, i) => (
                    <span
                      key={`${line.id}-${i}`}
                      className={i === wordIdx ? "theatre-word-active" : ""}
                    >
                      {w}{" "}
                    </span>
                  ))}
                </p>
                <p
                  className="mt-1 text-xs text-[var(--color-paper)]/75"
                  lang={noteLocale === "te" ? "en" : "te"}
                >
                  {secondaryText}
                </p>
              </button>
            );
          })}
        </div>
      </section>

      <section
        aria-label={strings.studySourcesHeading}
        className="rounded border border-[var(--color-line-stage)] bg-[var(--color-stage-elevated)] p-4"
      >
        <h2 className="mono-label mb-3 text-[var(--color-gold)]" lang={locale}>
          {strings.studySourcesHeading}
        </h2>
        <ul className="flex flex-col gap-2 text-sm">
          {sources.map((src) => (
            <li key={src.id} className="flex items-baseline justify-between gap-3">
              {src.url ? (
                <a
                  href={src.url}
                  target="_blank"
                  rel="noreferrer"
                  data-source-link=""
                  className="touch-target inline-flex items-center text-[var(--color-gold-bright)] underline underline-offset-4"
                >
                  {src.title} ({src.tier})
                </a>
              ) : (
                <span data-source-link="" className="text-[var(--color-paper)]/90">
                  {src.title} · {src.publisher} ({src.tier})
                </span>
              )}
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
