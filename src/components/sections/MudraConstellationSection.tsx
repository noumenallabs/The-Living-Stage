import Link from "next/link";
import type { CSSProperties } from "react";
import type { Locale, UiStrings } from "@/lib/i18n/strings";
import type { TMedia, TMudra } from "@/lib/content/loader";
import { MUDRA_CALLIGRAPHY } from "@/lib/mudras/svgPaths";

interface MudraConstellationSectionProps {
  locale: Locale;
  strings: UiStrings;
  mudras: readonly TMudra[];
  plate: TMedia | undefined;
}

export function MudraConstellationSection({
  locale,
  strings,
  mudras,
  plate,
}: MudraConstellationSectionProps) {
  const featured = mudras.filter((m) => Boolean(MUDRA_CALLIGRAPHY[m.id]?.constellation));

  return (
    <section
      id="act-3"
      data-moment="mudra-constellation"
      className="surface-paper border-t border-[var(--color-line-paper)] px-6 py-20 sm:px-12 lg:py-28"
    >
      <div className="mx-auto grid max-w-[1400px] gap-12 lg:grid-cols-12 lg:items-center">
        <div className="lg:col-span-7">
          {plate ? (
            <figure className="relative overflow-hidden bg-[var(--color-ink)]">
              <img
                src={`/${plate.path}`}
                alt={plate.alt[locale]}
                data-origin={plate.origin}
                width={plate.width ?? 1200}
                height={plate.height ?? 800}
                loading="eager"
                decoding="async"
                fetchPriority="low"
                className="aspect-[4/3] w-full object-cover"
              />
              <div className="absolute inset-0 hidden sm:block">
                {featured.map((m) => {
                  const pos = MUDRA_CALLIGRAPHY[m.id]?.constellation;
                  if (!pos) return null;
                  const nodeStyle = {
                    "--node-x": `${pos.x}%`,
                    "--node-y": `${pos.y}%`,
                  } as CSSProperties;
                  return (
                    <Link
                      key={m.id}
                      href={`/${locale}/mudras/`}
                      style={nodeStyle}
                      className="constellation-node"
                      lang={locale}
                    >
                      <span className="constellation-dot" aria-hidden="true" />
                      <span>{m.name[locale]}</span>
                    </Link>
                  );
                })}
              </div>
            </figure>
          ) : null}
        </div>

        <div className="flex flex-col gap-6 lg:col-span-5">
          <div className="flex flex-col gap-2">
            <p className="mono-label text-[var(--color-vermilion)]" lang={locale}>
              {strings.actThreeEyebrow}
            </p>
            <h2 className="display-serif text-4xl sm:text-5xl text-[var(--color-ink)]" lang={locale}>
              {strings.actThreeTitle}
            </h2>
          </div>

          <ul className="border-t border-[var(--color-line-paper)]">
            {featured.map((m) => (
              <li key={m.id} className="specimen-row flex items-center justify-between gap-4 py-3.5">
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
                    <p className="mono-label text-[10px] text-[var(--color-indigo)]">{m.iast}</p>
                  </div>
                </div>
                <span className="mono-label text-[11px] text-[var(--color-vermilion)]">{m.adRef}</span>
              </li>
            ))}
          </ul>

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
