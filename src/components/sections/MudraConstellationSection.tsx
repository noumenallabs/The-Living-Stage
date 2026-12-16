import Link from "next/link";
import type { CSSProperties } from "react";
import type { Locale, UiStrings } from "@/lib/i18n/strings";
import type { TMudra } from "@/lib/content/loader";
import { MUDRA_CALLIGRAPHY } from "@/lib/mudras/svgPaths";
import { StatusAnnouncer } from "@/components/islands/StatusAnnouncer";
import { angas, talaDelay } from "@/styles/motion";

interface MudraConstellationSectionProps {
  locale: Locale;
  strings: UiStrings;
  mudras: readonly TMudra[];
}

export function MudraConstellationSection({
  locale,
  strings,
  mudras,
}: MudraConstellationSectionProps) {
  const featured = mudras.filter((m) => Boolean(MUDRA_CALLIGRAPHY[m.id]?.constellation));

  return (
    <section
      id="act-3"
      data-moment="mudra-constellation"
      className="constellation-root surface-paper border-t border-[var(--color-line-paper)] px-6 py-20 sm:px-12 lg:py-28"
    >
      <div className="mx-auto grid max-w-[1400px] gap-12 lg:grid-cols-12 lg:items-center">
        <div className="flex min-w-0 flex-col gap-4 lg:col-span-7">
          {/* The drawn calligraphy glyphs stand in for a photo (spec v11 3.2): no picture of a hand is shown. */}
          <div className="constellation-field relative aspect-[4/5] sm:aspect-[4/3] w-full overflow-hidden bg-[var(--color-ink)]">
          <div className="absolute inset-0">
            {featured.map((m, idx) => {
              const glyph = MUDRA_CALLIGRAPHY[m.id]?.path;
              const glyphPos = MUDRA_CALLIGRAPHY[m.id]?.constellation;
              if (!glyph || !glyphPos) return null;
              // Spec v11 9.4: the glyphs draw in on the Adi stagger (4+2+2), with the delays from the motion tokens.
              const glyphStyle = {
                "--node-x": `${glyphPos.x}%`,
                "--node-y": `${glyphPos.y}%`,
                "--draw-delay": `${talaDelay(idx, angas.adi)}ms`,
              } as CSSProperties;
              return (
                <svg
                  key={`glyph-${m.id}`}
                  viewBox="0 0 100 100"
                  aria-hidden="true"
                  focusable="false"
                  style={glyphStyle}
                  className="constellation-glyph"
                >
                  <path d={glyph} fill="none" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              );
            })}
            {featured.map((m) => {
              const pos = MUDRA_CALLIGRAPHY[m.id]?.constellation;
              if (!pos) return null;
              const nodeStyle = {
                "--node-x": `${pos.x}%`,
                "--node-y": `${pos.y}%`,
              } as CSSProperties;
              return (
                <span
                  key={m.id}
                  aria-hidden="true"
                  data-constellation-node={m.id}
                  style={nodeStyle}
                  className="constellation-node"
                  lang={locale}
                >
                  <span className="constellation-dot" />
                  <span className="constellation-label hidden sm:block">{m.name[locale]}</span>
                </span>
              );
            })}
          </div>
          </div>

          {/* Active Mudra Visual Preview Card — updates immediately when selecting any mudra */}
          <div className="rounded border border-[var(--color-line-paper)] bg-[var(--color-paper-soft)] p-4">
            {featured.map((m) => (
              <div
                key={m.id}
                data-constellation-preview={m.id}
                className="constellation-preview flex-wrap items-center justify-between gap-4"
              >
                <div className="flex items-center gap-4">
                  {/* Spec v11 9.4: selecting or focusing a mudra opens it large (300 ms, see constellation-open). */}
                  <svg
                    viewBox="0 0 100 100"
                    className="constellation-open h-32 w-32 shrink-0 rounded border border-[var(--color-line-paper)] bg-[var(--color-paper)] p-1.5 text-[var(--color-ink)]"
                    aria-hidden="true"
                  >
                    <path
                      d={MUDRA_CALLIGRAPHY[m.id]?.path ?? ""}
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="3.2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                  <div>
                    <p className="mono-label text-[10px] text-[var(--color-vermilion)]">{m.adRef}</p>
                    <p className="display-serif text-2xl text-[var(--color-ink)]" lang={locale}>
                      {m.name[locale]}
                    </p>
                    <p lang="und-Latn" translate="no" className="theatre-iast text-xs text-[var(--color-indigo)]">{m.iast}</p>
                  </div>
                </div>
                <Link
                  href={`/${locale}/mudras/#mudra-${m.id}`}
                  className="hairline-btn-paper shrink-0 text-xs"
                  lang={locale}
                >
                  {strings.actThreeCta} →
                </Link>
              </div>
            ))}
          </div>
        </div>

        <div className="flex min-w-0 flex-col gap-6 lg:col-span-5">
          <div className="flex flex-col gap-2">
            <p className="mono-label text-[var(--color-vermilion)]" lang={locale}>
              {strings.actThreeEyebrow}
            </p>
            <h2 className="display-serif text-4xl sm:text-5xl text-[var(--color-ink)]" lang={locale}>
              {strings.actThreeTitle}
            </h2>
          </div>

          <fieldset className="min-w-0 border-0 p-0">
            <legend className="sr-only" lang={locale}>
              {strings.actThreeTitle}
            </legend>
            <StatusAnnouncer radioName="act3-mudra" />
            <ul className="no-scrollbar flex snap-x snap-mandatory gap-3 overflow-x-auto pb-2 lg:block lg:overflow-visible lg:border-t lg:border-[var(--color-line-paper)] lg:pb-0">
              {featured.map((m, idx) => (
                <li
                  key={m.id}
                  className="specimen-row w-[72vw] max-w-[260px] shrink-0 snap-start rounded-xl border border-[var(--color-line-paper)] bg-[var(--color-paper-warm)] sm:w-[42vw] lg:w-auto lg:max-w-none lg:rounded-none lg:border-0 lg:border-b lg:bg-transparent"
                >
                  <label
                    htmlFor={`act3-m-${m.id}`}
                    className="act3-option native-press touch-target relative flex cursor-pointer items-center justify-between gap-3 p-3.5 lg:gap-4 lg:px-0 lg:py-3.5"
                  >
                    <input
                      type="radio"
                      name="act3-mudra"
                      id={`act3-m-${m.id}`}
                      defaultChecked={idx === 0}
                      className="absolute inset-0 h-full w-full cursor-pointer appearance-none opacity-0"
                    />
                    <div className="flex items-center gap-3">
                      <svg viewBox="0 0 100 100" className="h-9 w-9 shrink-0 text-[var(--color-indigo)]" aria-hidden="true">
                        <path
                          d={MUDRA_CALLIGRAPHY[m.id]?.path ?? ""}
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="3.2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                      </svg>
                      <div>
                        <p className="display-serif text-xl text-[var(--color-ink)]" lang={locale}>
                          {m.name[locale]}
                        </p>
                        <p lang="und-Latn" translate="no" className="theatre-iast text-xs text-[var(--color-indigo)]">{m.iast}</p>
                      </div>
                    </div>
                    <span className="mono-label text-[11px] text-[var(--color-vermilion)]">{m.adRef}</span>
                  </label>
                </li>
              ))}
            </ul>
          </fieldset>

          <Link
            href={`/${locale}/mudras/`}
            className="stage-trigger stage-trigger-paper w-fit"
            lang={locale}
          >
            {strings.actThreeCta} <span aria-hidden="true">→</span>
          </Link>
        </div>
      </div>
    </section>
  );
}
