import { RoomLink } from "@/components/ui/RoomLink";
import type { Locale, UiStrings } from "@/lib/i18n/strings";
import type { TTradition } from "@/lib/content/loader";
import { IndiaOriginMap } from "./IndiaOriginMap";

interface EightWorldsSectionProps {
  locale: Locale;
  strings: UiStrings;
  traditions: readonly TTradition[];
}

// One Act II at every width (spec v11 10.3): a single column on a phone, the list on the left
// and the origin map filling the right column from 1024 px up.
export function EightWorldsSection({
  locale,
  strings,
  traditions,
}: EightWorldsSectionProps) {
  const defaultId = traditions[0]?.id ?? "kuchipudi";

  return (
    <section
      id="act-2"
      data-moment="shutter-wipe"
      className="surface-stage border-t border-[var(--color-line-stage)]"
    >
      <div className="mx-auto flex max-w-[1400px] flex-col gap-10 px-5 py-12 sm:px-12 lg:grid lg:grid-cols-2 lg:items-center lg:gap-16 lg:px-16 lg:py-24">
        <div className="flex flex-col gap-8">
          <div className="flex flex-col gap-2">
            <p className="mono-label text-[var(--color-gold)]" lang={locale}>
              {strings.actTwoEyebrow}
            </p>
            <h2 className="display-serif text-3xl sm:text-5xl text-[var(--color-paper)]" lang={locale}>
              {strings.actTwoTitle}
            </h2>
            <p className="max-w-lg text-sm text-[var(--color-paper)]/75" lang={locale}>
              {strings.actTwoHint}
            </p>
          </div>

          <ol className="ew-list border-t border-[var(--color-line-stage)]" data-has-hover="false" data-moment="room-morph">
            {traditions.map((tr, idx) => {
              const isDefault = tr.id === defaultId;
              return (
                <li
                  key={tr.id}
                  data-tradition={tr.id}
                  data-active={isDefault ? "true" : "false"}
                  className="ew-row"
                >
                  {/* Native anchor so the browser's cross-document View Transition morphs this name into the room's
                      heading (spec v11 9.4); the Speculation Rules prerender keeps the load instant. */}
                  <RoomLink
                    href={`/${locale}/traditions/${tr.id}/`}
                    className="touch-target grid w-full grid-cols-[2.2rem_1fr_auto] items-baseline gap-3 py-4"
                  >
                    <span className="mono-label text-xs text-[var(--color-paper)]/70">
                      0{idx + 1}
                    </span>
                    <span className="ew-name text-[var(--color-paper)]" lang={locale} data-vt={tr.id}>
                      {tr.name[locale]}
                    </span>
                    <span className="mono-label text-[11px] text-[var(--color-gold)]" lang={locale}>
                      {tr.region[locale]}
                    </span>
                  </RoomLink>
                </li>
              );
            })}
          </ol>
        </div>

        <div className="flex flex-col items-center gap-6">
          <IndiaOriginMap locale={locale} activeTraditionId={defaultId} fill />
          <RoomLink href={`/${locale}/atlas/`} className="stage-trigger text-xs" lang={locale}>
            {strings.navAtlas} <span aria-hidden="true">→</span>
          </RoomLink>
        </div>
      </div>
    </section>
  );
}
