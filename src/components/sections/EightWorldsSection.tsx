import Link from "next/link";
import type { Locale, UiStrings } from "@/lib/i18n/strings";
import type { TMedia, TTradition } from "@/lib/content/loader";
import { IndiaOriginMap } from "./IndiaOriginMap";

interface EightWorldsSectionProps {
  locale: Locale;
  strings: UiStrings;
  traditions: readonly TTradition[];
  mediaByTradition: Record<string, TMedia | undefined>;
}

export function EightWorldsSection({
  locale,
  strings,
  traditions,
  mediaByTradition,
}: EightWorldsSectionProps) {
  const defaultId = traditions[0]?.id ?? "kuchipudi";

  return (
    <section
      id="act-2"
      data-moment="shutter-wipe"
      className="surface-stage border-t border-[var(--color-line-stage)]"
    >
      {/* Mobile horizontal snap-scroll deck (< 1024px) */}
      <div className="flex flex-col gap-6 px-5 py-12 lg:hidden">
        <div className="flex flex-col gap-2">
          <p className="mono-label text-[var(--color-gold)]" lang={locale}>
            {strings.actTwoEyebrow}
          </p>
          <h2 className="display-serif text-3xl text-[var(--color-paper)]" lang={locale}>
            {strings.actTwoTitle}
          </h2>
          <p className="text-sm text-[var(--color-paper)]/75" lang={locale}>
            {strings.actTwoHint}
          </p>
        </div>

        <div className="ew-mobile-deck">
          {traditions.map((tr, idx) => {
            const plate = mediaByTradition[tr.id];
            return (
              <article key={tr.id} className="ew-mobile-card">
                {plate ? (
                  <figure className="relative h-72 w-full overflow-hidden rounded border border-[var(--color-line-stage)]">
                    <img
                      src={`/${plate.path}`}
                      alt={plate.alt[locale]}
                      data-origin={plate.origin}
                      width={plate.width ?? 900}
                      height={plate.height ?? 1200}
                      loading="eager"
                      decoding="async"
                      className="h-full w-full object-cover object-top"
                    />
                    <figcaption data-concept-label="" className="concept-badge absolute bottom-2 right-2 z-10" lang={locale}>
                      {strings.conceptPlateCaption}
                    </figcaption>
                  </figure>
                ) : null}
                <div className="mt-3 flex items-baseline justify-between gap-2">
                  <Link
                    href={`/${locale}/traditions/${tr.id}/`}
                    className="touch-target display-serif inline-flex items-center text-2xl text-[var(--color-paper)]"
                    lang={locale}
                  >
                    0{idx + 1} · {tr.name[locale]}
                  </Link>
                  <span className="mono-label text-[10px] text-[var(--color-gold)]" lang={locale}>
                    {tr.region[locale]}
                  </span>
                </div>
              </article>
            );
          })}
        </div>

        <div className="flex items-center justify-between gap-4 rounded border border-[var(--color-line-stage)] bg-[var(--color-stage-deep)]/75 p-4">
          <IndiaOriginMap locale={locale} activeTraditionId={defaultId} compact />
          <Link href={`/${locale}/atlas/`} className="stage-trigger text-xs" lang={locale}>
            {strings.navAtlas} <span aria-hidden="true">→</span>
          </Link>
        </div>
      </div>

      {/* Desktop 100svh split-stage (>= 1024px) */}
      <div className="ew-desktop-grid hidden lg:grid">
        <div className="flex flex-col justify-center px-6 py-16 sm:px-12 lg:px-16 lg:py-20">
          <div className="mb-8 flex flex-col gap-2">
            <p className="mono-label text-[var(--color-gold)]" lang={locale}>
              {strings.actTwoEyebrow}
            </p>
            <h2 className="display-serif text-3xl sm:text-5xl text-[var(--color-paper)]" lang={locale}>
              {strings.actTwoTitle}
            </h2>
            <p className="max-w-lg text-sm text-[var(--color-paper)]/70" lang={locale}>
              {strings.actTwoHint}
            </p>
          </div>

          <ol className="ew-list border-t border-[var(--color-line-stage)]" data-has-hover="false">
            {traditions.map((tr, idx) => {
              const isDefault = tr.id === defaultId;
              return (
                <li
                  key={tr.id}
                  data-tradition={tr.id}
                  data-active={isDefault ? "true" : "false"}
                  className="ew-row"
                >
                  <Link
                    href={`/${locale}/traditions/${tr.id}/`}
                    className="touch-target grid w-full grid-cols-[2.2rem_1fr_auto] items-baseline gap-3 py-4"
                  >
                    <span className="mono-label text-xs text-[var(--color-paper)]/70">
                      0{idx + 1}
                    </span>
                    <span className="ew-name text-[var(--color-paper)]" lang={locale}>
                      {tr.name[locale]}
                    </span>
                    <span className="mono-label text-[11px] text-[var(--color-gold)]" lang={locale}>
                      {tr.region[locale]}
                    </span>
                  </Link>
                </li>
              );
            })}
          </ol>
        </div>

        <div className="ew-stage">
          {traditions.map((tr) => {
            const plate = mediaByTradition[tr.id];
            const isDefault = tr.id === defaultId;
            if (!plate) return null;
            return (
              <figure
                key={tr.id}
                data-stage-plate={tr.id}
                data-active={isDefault ? "true" : "false"}
                className="ew-layer"
              >
                <img
                  src={`/${plate.path}`}
                  alt={plate.alt[locale]}
                  data-origin={plate.origin}
                  width={plate.width ?? 900}
                  height={plate.height ?? 1200}
                  loading="eager"
                  decoding="async"
                  fetchPriority={isDefault ? "auto" : "low"}
                  className="ew-layer-img"
                />
                <div className="ew-stage-scrim" />
                <figcaption
                  data-concept-label=""
                  className="concept-badge absolute bottom-8 left-6 z-10 sm:left-10"
                  lang={locale}
                >
                  {tr.name[locale]} · {strings.conceptPlateCaption}
                </figcaption>
              </figure>
            );
          })}

          <aside className="absolute right-5 top-20 z-10 rounded border border-[var(--color-line-stage)] bg-[var(--color-stage-deep)]/75 p-3 backdrop-blur-md">
            <IndiaOriginMap locale={locale} activeTraditionId={defaultId} compact />
          </aside>
        </div>
      </div>
    </section>
  );
}
