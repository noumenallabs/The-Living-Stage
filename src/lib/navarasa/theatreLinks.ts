import type { TStudy } from "../content/loader.ts";

export interface RasaTheatreLink {
  studyId: string;
  startMs: number;
}

/** Keyed by navarasa catalog id. A rasa with no matching study has no entry. */
export type RasaTheatreLinks = Readonly<Record<string, RasaTheatreLink>>;

/**
 * For each rasa, the first (non-fixture) study whose rasa annotation names that rasa,
 * and where that annotation starts. Rasas with no such study are left out.
 */
export function buildRasaTheatreLinks(studies: readonly TStudy[]): RasaTheatreLinks {
  const links: Record<string, RasaTheatreLink> = {};
  for (const study of studies) {
    if (study.id.startsWith("fixture-")) continue;
    for (const ann of study.annotations) {
      if (ann.layer !== "rasa") continue;
      if (links[ann.rasaId]) continue;
      links[ann.rasaId] = { studyId: study.id, startMs: ann.startMs };
    }
  }
  return links;
}
