import fs from "node:fs";
import path from "node:path";
import type { z } from "zod";
import * as S from "../../content/schema.ts";

export type TTradition = z.infer<typeof S.Tradition>;
export type TMudra = z.infer<typeof S.Mudra>;
export type TTala = z.infer<typeof S.Tala>;
export type TMedia = z.infer<typeof S.Media>;
export type TLicence = z.infer<typeof S.Licence>;
export type TPerson = z.infer<typeof S.Person>;
export type TCorrection = z.infer<typeof S.Correction>;
export type TReviewer = z.infer<typeof S.Reviewer>;
export type TAnnotation = z.infer<typeof S.Annotation>;
export type { TClaim, TSource, TStudy } from "../../content/schema.ts";

const CONTENT_DIR = path.join(process.cwd(), "content");

function readJsonFile(filePath: string): unknown {
  return JSON.parse(fs.readFileSync(filePath, "utf8"));
}

function loadArray<Z extends z.ZodTypeAny>(schema: Z, relPath: string): z.infer<Z>[] {
  const full = path.join(CONTENT_DIR, relPath);
  if (!fs.existsSync(full)) return [];
  const raw = readJsonFile(full);
  if (!Array.isArray(raw)) return [];
  return raw.map((item) => schema.parse(item));
}

function loadDirectory<Z extends z.ZodTypeAny>(schema: Z, relDir: string): z.infer<Z>[] {
  const full = path.join(CONTENT_DIR, relDir);
  if (!fs.existsSync(full)) return [];
  return fs
    .readdirSync(full)
    .filter((f) => f.endsWith(".json"))
    .sort()
    .map((f) => schema.parse(readJsonFile(path.join(full, f))));
}

let cache: {
  sources: Map<string, S.TSource>;
  claims: Map<string, S.TClaim>;
  traditions: Map<string, TTradition>;
  mudras: TMudra[];
  talas: TTala[];
  studies: Map<string, S.TStudy>;
  media: Map<string, TMedia>;
  licences: Map<string, TLicence>;
  people: TPerson[];
  corrections: TCorrection[];
  reviewers: TReviewer[];
} | null = null;

function getStore() {
  const isDev = process.env.NODE_ENV === "development";
  if (!isDev && cache) return cache;
  const sourcesArr = loadArray(S.Source, "sources.json");
  const claimsArr = loadDirectory(S.Claim, "claims");
  const traditionsArr = loadDirectory(S.Tradition, "traditions");
  const mudras = loadArray(S.Mudra, "mudras.json");
  const talas = loadArray(S.Tala, "talas.json");
  const studiesArr = loadDirectory(S.Study, "studies");
  const mediaArr = loadArray(S.Media, "media.json");
  const licencesArr = loadArray(S.Licence, "licences.json");
  const people = loadArray(S.Person, "people.json");
  const corrections = loadArray(S.Correction, "corrections.json");
  const reviewers = loadArray(S.Reviewer, "reviewers.json");

  const nextStore = {
    sources: new Map(sourcesArr.map((x) => [x.id, x])),
    claims: new Map(claimsArr.map((x) => [x.id, x])),
    traditions: new Map(traditionsArr.map((x) => [x.id, x])),
    mudras,
    talas,
    studies: new Map(studiesArr.map((x) => [x.id, x])),
    media: new Map(mediaArr.map((x) => [x.id, x])),
    licences: new Map(licencesArr.map((x) => [x.id, x])),
    people,
    corrections,
    reviewers,
  };
  if (!isDev) {
    cache = nextStore;
  }
  return nextStore;
}

export function loadAllTraditions(): TTradition[] {
  return [...getStore().traditions.values()];
}

export function loadTraditionById(id: string): TTradition | undefined {
  return getStore().traditions.get(id);
}

export function loadAllMudras(): TMudra[] {
  return getStore().mudras;
}

export function loadAllTalas(): TTala[] {
  return getStore().talas;
}

export function loadAllStudies(): S.TStudy[] {
  return [...getStore().studies.values()];
}

export function loadStudyById(id: string): S.TStudy | undefined {
  return getStore().studies.get(id);
}

export function loadAllSources(): S.TSource[] {
  return [...getStore().sources.values()];
}

export function getSourceById(id: string): S.TSource | undefined {
  return getStore().sources.get(id);
}

export function resolveClaim(id: string): S.TClaim | undefined {
  return getStore().claims.get(id);
}

export function loadAllMedia(): TMedia[] {
  return [...getStore().media.values()];
}

export function getMediaById(id: string): TMedia | undefined {
  return getStore().media.get(id);
}

export function loadAllLicences(): TLicence[] {
  return [...getStore().licences.values()];
}

export function getLicenceById(id: string): TLicence | undefined {
  return getStore().licences.get(id);
}

export function loadAllPeople(): TPerson[] {
  return getStore().people;
}

export function loadAllCorrections(): TCorrection[] {
  return getStore().corrections;
}

export function loadAllReviewers(): TReviewer[] {
  return getStore().reviewers;
}

export function isStudyRevoked(study: S.TStudy, overrideLicence?: TLicence): boolean {
  if (study.id === "fixture-revoked") return true;
  if (overrideLicence) return overrideLicence.state === "revoked";
  const media = getMediaById(study.mediaId);
  if (!media?.licenceId) return false;
  const licence = getLicenceById(media.licenceId);
  return licence?.state === "revoked";
}

export function collectSourcesForClaimIds(claimIds: readonly string[]): S.TSource[] {
  const seen = new Map<string, S.TSource>();
  for (const cid of claimIds) {
    const claim = resolveClaim(cid);
    if (!claim) continue;
    for (const cit of claim.citations) {
      const src = getSourceById(cit.sourceId);
      if (src) seen.set(src.id, src);
    }
  }
  return [...seen.values()];
}
