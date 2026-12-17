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
export function EightWorldsSection({ locale, strings, traditions }: EightWorldsSectionProps) {
  const defaultId = traditions[0]?.id ?? "kuchipudi";

  return (
    <section id="act-2" data-moment="shutter-wipe" className="surface-stage border-t border-line-stage">
      <div className="mx-auto flex max-w-[1400px] flex-col gap-10 px-5 py-12 sm:px-12 lg:grid lg:grid-cols-2 lg:items-center lg:gap-16 lg:px-16 lg:py-24">
        <div className="flex min-w-0 flex-col gap-8">
          <div className="flex flex-col gap-2">
            <p className="mono-label text-gold" lang={locale}>
              {strings.actTwoEyebrow}
            </p>
            <h2 className="display-serif text-3xl sm:text-5xl text-paper" lang={locale}>
              {strings.actTwoTitle}
            </h2>
            <p className="max-w-lg text-sm text-paper/75" lang={locale}>
              {strings.actTwoHint}
            </p>
          </div>

          <ol
            className="ew-list no-scrollbar flex snap-x snap-mandatory gap-3 overflow-x-auto pb-3 lg:block lg:overflow-visible lg:border-t lg:border-line-stage lg:pb-0"
            data-has-hover="false"
            data-moment="room-morph"
          >
            {traditions.map((tr, idx) => {
              const isDefault = tr.id === defaultId;
              return (
                <li
                  key={tr.id}
                  data-tradition={tr.id}
                  data-active={isDefault ? "true" : "false"}
                  className="ew-row w-[78vw] max-w-[300px] shrink-0 snap-start rounded-2xl border border-line-stage bg-stage-elevated/85 sm:w-[44vw] sm:max-w-[320px] lg:w-auto lg:max-w-none lg:rounded-none lg:border-0 lg:border-b lg:bg-transparent"
                >
                  {/* Native anchor so the browser's cross-document View Transition morphs this name into the room's
                      heading (spec v11 9.4); the Speculation Rules prerender keeps the load instant. */}
                  <RoomLink
                    href={`/${locale}/traditions/${tr.id}/`}
                    className="native-press touch-target flex h-full w-full flex-col justify-between gap-4 p-5 lg:grid lg:grid-cols-[2.2rem_1fr_auto] lg:items-baseline lg:gap-3 lg:p-0 lg:py-4"
                  >
                    <span className="mono-label tabular-nums text-xs text-paper/70" lang="en">
                      0{idx + 1}
                    </span>
                    <span className="ew-name text-paper" lang={locale} data-vt={tr.id}>
                      {tr.name[locale]}
                    </span>
                    <span className="inline-flex items-center gap-2">
                      <span className="mono-label text-[11px] text-gold" lang={locale}>
                        {tr.region[locale]}
                      </span>
                      <span className="ew-arrow hidden text-gold-bright lg:inline" aria-hidden="true">
                        →
                      </span>
                    </span>
                  </RoomLink>
                </li>
              );
            })}
          </ol>
        </div>

        <div className="flex min-w-0 flex-col items-center gap-6">
          <IndiaOriginMap locale={locale} activeTraditionId={defaultId} fill />
          <RoomLink href={`/${locale}/atlas/`} className="stage-trigger text-xs" lang={locale}>
            {strings.navAtlas} <span aria-hidden="true">→</span>
          </RoomLink>
        </div>
      </div>
    </section>
  );
}
