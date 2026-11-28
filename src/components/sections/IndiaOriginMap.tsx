import Link from "next/link";
import type { Locale } from "@/lib/i18n/strings";
import { getIndiaMapGeometry, getTraditionPins } from "@/lib/geo/indiaProjection";

interface IndiaOriginMapProps {
  locale: Locale;
  activeTraditionId?: string;
  compact?: boolean;
}

export function IndiaOriginMap({ locale, activeTraditionId, compact }: IndiaOriginMapProps) {
  const geo = getIndiaMapGeometry();
  const pins = getTraditionPins();

  return (
    <div className="flex flex-col items-center">
      <svg
        viewBox={geo.viewBox}
        role="img"
        aria-label={locale === "te" ? "భారత నాట్య క్షేత్రాల పటం" : "Survey-of-India Classical Dance Origins Map"}
        className={compact ? "h-44 w-auto" : "max-h-[460px] w-full max-w-[360px]"}
      >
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
          return (
            <g key={pin.id}>
              <Link href={`/${locale}/traditions/${pin.id}/`} aria-label={`${pin.city}, ${pin.state}`}>
                <circle
                  data-map-pin={pin.id}
                  cx={pin.x}
                  cy={pin.y}
                  r={isActive ? 7 : 4.5}
                  className={isActive ? "pin-active" : "pin-idle"}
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
              </Link>
            </g>
          );
        })}
      </svg>
    </div>
  );
}
