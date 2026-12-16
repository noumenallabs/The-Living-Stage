import type { Locale } from "@/lib/i18n/strings";
import { getIndiaMapGeometry, getTraditionPins } from "@/lib/geo/indiaProjection";
import { getStrings } from "@/lib/i18n/strings";

interface IndiaOriginMapProps {
  locale: Locale;
  activeTraditionId?: string;
  /** Fill the width of the surrounding column (Act II, desktop). */
  fill?: boolean;
  tone?: "stage" | "paper";
}

export function IndiaOriginMap({ locale, activeTraditionId, fill, tone = "stage" }: IndiaOriginMapProps) {
  const strings = getStrings(locale);
  const geo = getIndiaMapGeometry();
  const pins = getTraditionPins();
  // Pins are a picture, not navigation: at this map scale, 44 px touch targets for
  // pins 24 viewBox units apart would overlap and send taps to the wrong tradition.
  // Each page that shows the map provides a list of tradition links beside it instead.

  return (
    <div className={fill ? "flex w-full flex-col items-center" : "flex flex-col items-center"}>
      <svg
        viewBox={geo.viewBox}
        role="img"
        aria-label={strings.indiaMapLabel}
        className={fill ? "h-auto max-h-[70svh] w-full" : "max-h-[460px] w-full max-w-[360px]"}
      >
        <title>{strings.indiaMapLabel}</title>
        <path
          d={geo.mainlandPath}
          fill="currentColor"
          fillOpacity="0.1"
          stroke="currentColor"
          strokeOpacity="0.48"
          strokeWidth="1.2"
        />
        {geo.islands.map((isl, idx) => (
          <circle
            key={idx}
            cx={isl.cx}
            cy={isl.cy}
            r={isl.r}
            fill="currentColor"
            fillOpacity="0.32"
            stroke="currentColor"
            strokeOpacity="0.55"
            strokeWidth="0.8"
          />
        ))}
        {pins.map((pin) => {
          const isActive = pin.id === activeTraditionId;
          const activeClass = tone === "paper" ? "pin-paper-active" : "pin-active";
          const idleClass = tone === "paper" ? "pin-paper-idle" : "pin-idle";
          return (
            <g key={pin.id}>
              <circle
                data-map-pin={pin.id}
                cx={pin.x}
                cy={pin.y}
                r={isActive ? 7 : 4.5}
                className={isActive ? activeClass : idleClass}
              />
              <circle
                cx={pin.x}
                cy={pin.y}
                r={isActive ? 13 : 8}
                fill="none"
                stroke="currentColor"
                strokeOpacity={isActive ? "0.7" : "0.24"}
                strokeWidth="1"
              />
            </g>
          );
        })}
      </svg>
    </div>
  );
}
