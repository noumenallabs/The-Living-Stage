// Spec v11 10.3-10.4: the static resting state of the playable islands, rendered by the server. It shares the exact
// same layout tree as the hydrated islands via TalaView and NavarasaView, so the swap at load moves nothing.
import type { Locale, UiStrings } from "@/lib/i18n/strings";
import { TALA_CONFIGS, TALA_IDS } from "@/lib/tala/rhythmEngine";
import { TalaView } from "@/components/islands/TalaView";
import { NavarasaView } from "@/components/islands/NavarasaView";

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
    />
  );
}

export function NavarasaResting({ locale, strings }: { locale: Locale; strings: UiStrings }) {
  return <NavarasaView locale={locale} strings={strings} activeIndex={0} interactive={false} />;
}
