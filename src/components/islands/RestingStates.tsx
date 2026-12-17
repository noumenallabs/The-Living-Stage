// Spec v11 10.3-10.4: the static resting state of the playable islands, rendered by the server. It shares the exact
// same layout tree as the hydrated islands via TalaView and NavarasaView, so the swap at load moves nothing.
import type { Locale, UiStrings } from "@/lib/i18n/strings";
import { TALA_CONFIGS, TALA_IDS } from "@/lib/tala/rhythmEngine";
import { TalaView } from "@/components/islands/TalaView";
import { NavarasaView } from "@/components/islands/NavarasaView";
import { Share2 } from "@/components/ui/icons";

/** The share control as it stands before the island loads: same box, not yet pressable. */
function SharePlaceholder({ locale, label }: { locale: Locale; label: string }) {
  return (
    <span className="hairline-btn text-sm" lang={locale}>
      <Share2 className="h-4 w-4 shrink-0" aria-hidden="true" />
      <span>{label}</span>
    </span>
  );
}

export function TalaResting({ locale, strings }: { locale: Locale; strings: UiStrings }) {
  const defaultId = TALA_IDS[0]!;
  return (
    <TalaView
      locale={locale}
      strings={strings}
      talaId={defaultId}
      bpm={TALA_CONFIGS[defaultId].defaultBpm}
      activeBeat={0}
      playing={false}
      droneOn={false}
      muted={false}
      interactive={false}
      share={<SharePlaceholder locale={locale} label={strings.shareLabel} />}
    />
  );
}

export function NavarasaResting({ locale, strings }: { locale: Locale; strings: UiStrings }) {
  return (
    <NavarasaView
      locale={locale}
      strings={strings}
      activeIndex={0}
      interactive={false}
      share={<SharePlaceholder locale={locale} label={strings.shareLabel} />}
    />
  );
}
