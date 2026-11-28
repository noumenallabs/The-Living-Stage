"use client";

import type { Locale, UiStrings } from "@/lib/i18n/strings";
import type { TAnnotation, TSource } from "@/lib/content/loader";
import {
  formatTimecode,
  getActiveAnnotations,
  getActiveLyricWordIndex,
} from "@/lib/theatre/cueEngine";

export interface ResolvedContextClaim {
  id: string;
  en: string;
  te: string;
}

interface AnnotationRailProps {
  locale: Locale;
  strings: UiStrings;
  annotations: readonly TAnnotation[];
  currentMs: number;
  onSeek: (ms: number) => void;
  contextClaims: Record<string, ResolvedContextClaim>;
  sources: readonly TSource[];
}

export function AnnotationRail({
  locale,
  strings,
  annotations,
  currentMs,
  onSeek,
  contextClaims,
  sources,
}: AnnotationRailProps) {
  const active = getActiveAnnotations(annotations, currentMs);
  const lyrics = annotations.filter((a) => a.layer === "lyric");

  return (
    <div className="flex flex-col gap-6">
      <section aria-label={strings.studyCuesHeading} className="rounded border border-[var(--color-line-stage)] bg-[var(--color-stage-elevated)] p-4">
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
              <div className="mono-label text-xs text-[var(--color-gold-bright)]">
                {cue.layer} · {formatTimecode(cue.startMs)}–{formatTimecode(cue.endMs)}
              </div>
              {cue.layer === "lyric" ? (
                <p className="mt-1 text-[var(--color-paper)]" lang={locale}>
                  {locale === "te" ? cue.te : cue.en}
                </p>
              ) : cue.layer === "mudra" ? (
                <p className="mt-1 text-[var(--color-paper)]/90">
                  {cue.mudraId} ({cue.hand})
                </p>
              ) : cue.layer === "rasa" ? (
                <p className="mt-1 text-[var(--color-paper)]/90">
                  {cue.rasaId} · {cue.kind}
                </p>
              ) : cue.layer === "tala" ? (
                <p className="mt-1 text-[var(--color-paper)]/90">
                  {cue.talaId}
                </p>
              ) : cue.layer === "context" ? (
                <div className="mt-1 flex flex-col gap-1 text-[var(--color-paper)]/90" lang={locale}>
                  {cue.claims.map((cid) => (
                    <p key={cid}>{contextClaims[cid]?.[locale] ?? cid}</p>
                  ))}
                </div>
              ) : null}
            </li>
          ))}
        </ul>
      </section>

      <section aria-label={strings.studyTranscriptHeading} className="rounded border border-[var(--color-line-stage)] bg-[var(--color-stage-elevated)] p-4">
        <h2 className="mono-label mb-3 text-[var(--color-gold)]" lang={locale}>
          {strings.studyTranscriptHeading}
        </h2>
        <div className="flex flex-col gap-2">
          {lyrics.map((line) => {
            if (line.layer !== "lyric") return null;
            const isActive = currentMs >= line.startMs && currentMs < line.endMs;
            const text = locale === "te" ? line.te : line.en;
            const words = text.split(/\s+/);
            const wordIdx = isActive
              ? getActiveLyricWordIndex(text, line.startMs, line.endMs, currentMs)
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
                <div className="mono-label text-xs text-[var(--color-gold-bright)]">
                  {formatTimecode(line.startMs)} · {line.iast}
                </div>
                <p className="mt-1 text-sm text-[var(--color-paper)]" lang={locale}>
                  {words.map((w, i) => (
                    <span
                      key={`${line.id}-${i}`}
                      className={i === wordIdx ? "text-[var(--color-gold-bright)] underline" : ""}
                    >
                      {w}{" "}
                    </span>
                  ))}
                </p>
              </button>
            );
          })}
        </div>
      </section>

      <section aria-label={strings.studySourcesHeading} className="rounded border border-[var(--color-line-stage)] bg-[var(--color-stage-elevated)] p-4">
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
                  className="touch-target inline-flex items-center text-[var(--color-gold-bright)] underline"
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
