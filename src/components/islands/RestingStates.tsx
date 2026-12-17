// Spec v11 10.3-10.4: the static resting state of the playable islands, rendered by the server. It shares the same
// presentational views as the hydrated islands, so the swap at load moves nothing. No client code here: the controls
// are shown as text until the island arrives.
import type { Locale, UiStrings } from "@/lib/i18n/strings";
import { TALA_CONFIGS } from "@/lib/tala/rhythmEngine";
import { TalaView } from "@/components/islands/TalaView";
import { NavarasaView } from "@/components/islands/NavarasaView";

export function TalaResting({ locale, strings }: { locale: Locale; strings: UiStrings }) {
  return (
    <TalaView
      locale={locale}
      strings={strings}
      talaId="adi"
      bpm={TALA_CONFIGS.adi.defaultBpm}
      activeBeat={0}
    />
  );
}

export function NavarasaResting({ locale, strings }: { locale: Locale; strings: UiStrings }) {
  return <NavarasaView locale={locale} strings={strings} activeIndex={0} />;
}
