import type { TClaim } from "@/lib/content/loader";
import type { DossierSourceEntry } from "@/lib/content/dossier";

interface CitationMarksProps {
  citations: TClaim["citations"];
  index: ReadonlyMap<string, DossierSourceEntry>;
}

// Superscript marks that jump to the matching SourceList entry. The visible glyph is the
// source number; the accessible name is the source (author, title) plus the locator.
export function CitationMarks({ citations, index }: CitationMarksProps) {
  return (
    <>
      {citations.map((c, i) => {
        const entry = index.get(c.sourceId);
        if (!entry) return null;
        const { source, number } = entry;
        const name = [source.author, source.title].filter(Boolean).join(", ");
        return (
          <a
            key={`${c.sourceId}-${i}`}
            href={`#src-${source.id}`}
            className="cite-mark"
            aria-label={`${name}, ${c.locator}`}
          >
            <span aria-hidden="true">{number}</span>
          </a>
        );
      })}
    </>
  );
}
