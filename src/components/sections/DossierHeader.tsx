import { RoomLink } from "@/components/ui/RoomLink";
import type { Locale, UiStrings } from "@/lib/i18n/strings";
import type { TTradition } from "@/lib/content/loader";
import { ShareButton } from "@/components/islands/ShareButton";

interface DossierHeaderProps {
  locale: Locale;
  otherLocale: Locale;
  strings: UiStrings;
  tradition: TTradition;
}

export function DossierHeader({ locale, otherLocale, strings, tradition }: DossierHeaderProps) {
  return (
    <header className="flex flex-col gap-5 border-b border-line-paper pb-10">
      <p lang={locale} className="mono-label text-vermilion">
        {tradition.region[locale]}
      </p>
      <h1
        lang={locale}
        data-vt={tradition.id}
        className="hero-title display-serif text-[clamp(3rem,9vw,7.5rem)] leading-[0.95] text-ink"
      >
        {tradition.name[locale]}
      </h1>
      <p lang={otherLocale} className="display-serif text-[clamp(1.25rem,2.6vw,2rem)] text-indigo">
        {tradition.name[otherLocale]}
      </p>
      <div className="flex flex-wrap gap-3">
        <RoomLink
          href={`/${locale}/theatre/#perf-${tradition.id}`}
          className="hairline-btn-paper text-sm font-medium"
          lang={locale}
        >
          {strings.heroCtaSecondary}
        </RoomLink>
        <RoomLink href={`/${locale}/mudras/`} className="hairline-btn-paper text-sm" lang={locale}>
          {strings.navMudras}
        </RoomLink>
        <ShareButton
          locale={locale}
          shareLabel={strings.shareLabel}
          shareCopied={strings.shareCopied}
          shareFailed={strings.shareFailed}
          title={tradition.name[locale]}
          tone="paper"
        />
      </div>
    </header>
  );
}
