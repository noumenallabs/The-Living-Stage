import type { ReactNode } from "react";
import type { Locale } from "@/lib/i18n/strings";
import type { SourceEntry, TRoomSection } from "@/lib/content/loader";
import { pickText } from "@/lib/content/pick";
import { CitationMarks } from "@/components/ui/CitationMarks";

interface DossierSectionProps {
  section: TRoomSection;
  numeral: string;
  locale: Locale;
  index: ReadonlyMap<string, SourceEntry>;
  children?: ReactNode;
}

// One section of a form room: a hairline rule, a numeral and heading, then paragraphs with their source marks.
export function DossierSection({ section, numeral, locale, index, children }: DossierSectionProps) {
  const heading = pickText(section.heading, locale);
  return (
    <section id={section.id} className="dossier-chapter border-t border-[var(--color-line-paper)] pt-8">
      <h2 className="flex flex-wrap items-baseline gap-x-4 gap-y-1">
        <span className="mono-label text-[var(--color-vermilion)]">{numeral}</span>
        <span lang={heading.lang} className="mono-label text-[var(--color-indigo)]">
          {heading.text}
        </span>
      </h2>
      <div className="mt-6 flex flex-col gap-7">
        {section.paragraphs.map((paragraph, i) => {
          const text = pickText(paragraph.text, locale);
          return (
            <p
              key={i}
              lang={text.lang}
              className="max-w-[68ch] text-[1.0625rem] leading-[1.7] text-[var(--color-body)]"
            >
              {text.text}
              <CitationMarks refs={paragraph.sources} index={index} />
            </p>
          );
        })}
      </div>
      {children}
    </section>
  );
}
