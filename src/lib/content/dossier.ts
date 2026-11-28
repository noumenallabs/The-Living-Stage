// Dossier model for a tradition page (E1 WP-C). Pure projection of content/ data:
// no new facts. Source numbers follow the order in which sources first appear.
import {
  collectSourcesForClaimIds,
  resolveClaim,
  type TClaim,
  type TSource,
  type TTradition,
} from "./loader";

export type ChapterKey = "overview" | "texts" | "instruments" | "repertoire" | "lineage";

export const CHAPTER_KEYS: readonly ChapterKey[] = [
  "overview",
  "texts",
  "instruments",
  "repertoire",
  "lineage",
];

export interface DossierChapter {
  key: ChapterKey;
  id: string;
  claims: readonly TClaim[];
}

export interface DossierSourceEntry {
  number: number;
  source: TSource;
  locators: readonly string[];
}

export interface DossierModel {
  chapters: readonly DossierChapter[];
  sources: readonly DossierSourceEntry[];
  index: ReadonlyMap<string, DossierSourceEntry>;
}

export function buildDossier(tradition: TTradition): DossierModel {
  const idsByChapter: Record<ChapterKey, readonly string[]> = {
    overview: tradition.overview,
    texts: tradition.texts,
    instruments: tradition.instruments,
    repertoire: tradition.repertoire,
    lineage: tradition.lineage,
  };

  const chapters: DossierChapter[] = [];
  for (const key of CHAPTER_KEYS) {
    const claims = idsByChapter[key]
      .map((id) => resolveClaim(id))
      .filter((c): c is TClaim => c !== undefined);
    if (claims.length > 0) chapters.push({ key, id: `chapter-${key}`, claims });
  }

  const allClaims = chapters.flatMap((c) => c.claims);
  return { chapters, ...buildSourceIndex(allClaims.map((c) => c.id)) };
}

export interface SourceIndex {
  sources: readonly DossierSourceEntry[];
  index: ReadonlyMap<string, DossierSourceEntry>;
}

// Numbered sources for an arbitrary list of claim ids (E1 WP-D reuses this for the mudra studio).
// Numbering follows first appearance; locators are the distinct locators cited by the given claims.
export function buildSourceIndex(claimIds: readonly string[]): SourceIndex {
  const claims = claimIds
    .map((id) => resolveClaim(id))
    .filter((c): c is TClaim => c !== undefined);
  const sources = collectSourcesForClaimIds(claims.map((c) => c.id)).map(
    (source, i): DossierSourceEntry => ({
      number: i + 1,
      source,
      locators: [
        ...new Set(
          claims.flatMap((claim) =>
            claim.citations.filter((c) => c.sourceId === source.id).map((c) => c.locator)
          )
        ),
      ],
    })
  );

  return {
    sources,
    index: new Map(sources.map((e) => [e.source.id, e])),
  };
}
