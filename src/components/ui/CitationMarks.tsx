import type { SourceEntry, TSourceRef } from "@/lib/content/loader";

interface CitationMarksProps {
  refs: readonly TSourceRef[];
  index: ReadonlyMap<string, SourceEntry>;
}

// Small numbered marks that jump to the matching entry in the sources list. One mark per distinct source.
// The accessible name is the source (author, title) plus the locator cited for it.
export function CitationMarks({ refs, index }: CitationMarksProps) {
  const seen = new Set<string>();
  return (
    <>
      {refs.map((ref) => {
        if (seen.has(ref.sourceId)) return null;
        seen.add(ref.sourceId);
        const entry = index.get(ref.sourceId);
        if (!entry) return null;
        const { source, number } = entry;
        const name = [source.author, source.title].filter(Boolean).join(", ");
        return (
          <a
            key={ref.sourceId}
            href={`#src-${number}`}
            className="cite-mark"
            aria-label={`${name}, ${ref.locator}`}
          >
            <span aria-hidden="true">{number}</span>
          </a>
        );
      })}
    </>
  );
}
