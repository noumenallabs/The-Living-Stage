import { RoomLink } from "@/components/ui/RoomLink";
import type { Locale } from "@/lib/i18n/strings";
import type { TTradition } from "@/lib/content/loader";

interface DossierPagerProps {
  locale: Locale;
  previous: TTradition;
  next: TTradition;
}

// Previous and next tradition in alphabetical order of ids (the caller wraps around).
export function DossierPager({ locale, previous, next }: DossierPagerProps) {
  const pagerLink = (t: TTradition, align: "start" | "end") => (
    <RoomLink
      href={`/${locale}/traditions/${t.id}/`}
      lang={locale}
      className={`flex min-h-[44px] flex-col justify-center gap-1 py-3 hover:text-[var(--color-vermilion)] ${
        align === "end" ? "text-right" : "text-left"
      }`}
    >
      <span className="display-serif text-2xl text-[var(--color-ink)]">
        {align === "start" ? <span aria-hidden="true">← </span> : null}
        <span data-vt={t.id}>{t.name[locale]}</span>
        {align === "end" ? <span aria-hidden="true"> →</span> : null}
      </span>
      <span className="text-xs text-[var(--color-indigo)]">{t.region[locale]}</span>
    </RoomLink>
  );
  return (
    <div className="grid grid-cols-2 gap-6 border-t border-[var(--color-line-paper)] pt-6">
      <div>{pagerLink(previous, "start")}</div>
      <div className="text-right">{pagerLink(next, "end")}</div>
    </div>
  );
}
