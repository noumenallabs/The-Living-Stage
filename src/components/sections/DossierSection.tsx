import type { Locale } from "@/lib/i18n/strings";
import type { TClaim } from "@/lib/content/loader";
import type { DossierSourceEntry } from "@/lib/content/dossier";
import { CitationMarks } from "@/components/ui/CitationMarks";
import { ConfidenceBadge } from "@/components/ui/ConfidenceBadge";

interface DossierSectionProps {
  id: string;
  numeral: string;
  title: string;
  locale: Locale;
  claims: readonly TClaim[];
  index: ReadonlyMap<string, DossierSourceEntry>;
}

// One chapter of the dossier: a hairline rule, a numeral, then claims as prose paragraphs.
export function DossierSection({ id, numeral, title, locale, claims, index }: DossierSectionProps) {
  return (
    <section id={id} className="dossier-chapter border-t border-[var(--color-line-paper)] pt-8">
      <h2 className="flex flex-wrap items-baseline gap-x-4 gap-y-1">
        <span className="mono-label text-[var(--color-vermilion)]">{numeral}</span>
        <span lang={locale} className="mono-label text-[var(--color-indigo)]">
          {title}
        </span>
      </h2>
      <div className="mt-6 flex flex-col gap-7">
        {claims.map((claim) => (
          <div key={claim.id} className="flex flex-col gap-2">
            <p lang={locale} className="max-w-[68ch] text-[1.0625rem] leading-[1.7] text-[var(--color-body)]">
              {claim.text[locale]}
              <CitationMarks citations={claim.citations} index={index} />
            </p>
            {/* Documented is the default; only claims resting on a weaker basis carry a badge. */}
            {claim.confidence !== "documented" ? (
              <div>
                <ConfidenceBadge confidence={claim.confidence} />
              </div>
            ) : null}
          </div>
        ))}
      </div>
    </section>
  );
}
