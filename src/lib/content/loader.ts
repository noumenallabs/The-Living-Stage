import fs from "node:fs";
import path from "node:path";
import type { z } from "zod";
import * as S from "../../content/schema.ts";

export type TTradition = z.infer<typeof S.Tradition>;
export type TMudra = z.infer<typeof S.Mudra>;
export type TTala = z.infer<typeof S.Tala>;
export type TMedia = z.infer<typeof S.Media>;
export type TPerson = z.infer<typeof S.Person>;
export type TCorrection = z.infer<typeof S.Correction>;
export type TEmbed = z.infer<typeof S.Embed>;
export type TMakingOf = S.TMakingOf;
export type TRoom = S.TRoom;
export type TRoomSection = S.TRoomSection;
export type TSourceRef = S.TSourceRef;
export type { TSource } from "../../content/schema.ts";

/** A source as the page numbers it: its number, the source, and the distinct locators cited for it. */
export interface SourceEntry {
  number: number;
  source: S.TSource;
  locators: readonly string[];
}

const CONTENT_DIR = path.join(process.cwd(), "content");

function readJsonFile(filePath: string): unknown {
  return JSON.parse(fs.readFileSync(filePath, "utf8"));
}

function loadArray<Z extends z.ZodType>(schema: Z, relPath: string): z.infer<Z>[] {
  const full = path.join(CONTENT_DIR, relPath);
  if (!fs.existsSync(full)) return [];
  const raw = readJsonFile(full);
  if (!Array.isArray(raw)) return [];
  return raw.map((item) => schema.parse(item));
}

function loadDirectory<Z extends z.ZodType>(schema: Z, relDir: string): z.infer<Z>[] {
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
  traditions: Map<string, TTradition>;
  rooms: Map<string, TRoom>;
  mudras: TMudra[];
  talas: TTala[];
  embeds: TEmbed[];
  media: Map<string, TMedia>;
  people: TPerson[];
  corrections: TCorrection[];
} | null = null;

function getStore() {
  const isDev = process.env.NODE_ENV === "development";
  if (!isDev && cache) return cache;
  const sourcesArr = loadArray(S.Source, "sources.json");
  const traditionsArr = loadDirectory(S.Tradition, "traditions");
  const roomsArr = loadDirectory(S.Room, "rooms");
  const mudras = loadArray(S.Mudra, "mudras.json");
  const talas = loadArray(S.Tala, "talas.json");
  const embeds = loadArray(S.Embed, "embeds.json");
  const mediaArr = loadArray(S.Media, "media.json");
  const people = loadArray(S.Person, "people.json");
  const corrections = loadArray(S.Correction, "corrections.json");

  const nextStore = {
    sources: new Map(sourcesArr.map((x) => [x.id, x])),
    traditions: new Map(traditionsArr.map((x) => [x.id, x])),
    rooms: new Map(roomsArr.map((x) => [x.id, x])),
    mudras,
    talas,
    embeds,
    media: new Map(mediaArr.map((x) => [x.id, x])),
    people,
    corrections,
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

/** The sourced text of one form room (spec v11 4.4). */
export function loadRoom(id: string): TRoom | undefined {
  return getStore().rooms.get(id);
}

export function loadAllRooms(): TRoom[] {
  return [...getStore().rooms.values()];
}

export function loadAllMudras(): TMudra[] {
  return getStore().mudras;
}

export function loadAllTalas(): TTala[] {
  return getStore().talas;
}

export function loadAllEmbeds(): TEmbed[] {
  return getStore().embeds;
}

export function loadAllSources(): S.TSource[] {
  return [...getStore().sources.values()];
}

export function getSourceById(id: string): S.TSource | undefined {
  return getStore().sources.get(id);
}

export function loadAllMedia(): TMedia[] {
  return [...getStore().media.values()];
}

export function getMediaById(id: string): TMedia | undefined {
  return getStore().media.get(id);
}

/** The making-of page's text (spec v11 9.5), read from content/pages and checked by the schema. */
export function loadMakingOf(): TMakingOf {
  return S.MakingOf.parse(readJsonFile(path.join(CONTENT_DIR, "pages", "making-of.json")));
}

export function loadAllPeople(): TPerson[] {
  return getStore().people;
}

export function loadAllCorrections(): TCorrection[] {
  return getStore().corrections;
}

/**
 * The distinct sources cited by a list of references, in first-cited order, with the locators cited for each.
 * Numbers (1, 2, 3 ...) are what the page shows in its source marks and its sources list.
 */
export function collectSources(refs: readonly TSourceRef[]): SourceEntry[] {
  const order: string[] = [];
  const locators = new Map<string, string[]>();
  for (const ref of refs) {
    if (!locators.has(ref.sourceId)) {
      order.push(ref.sourceId);
      locators.set(ref.sourceId, []);
    }
    const list = locators.get(ref.sourceId)!;
    if (!list.includes(ref.locator)) list.push(ref.locator);
  }
  const entries: SourceEntry[] = [];
  for (const id of order) {
    const source = getSourceById(id);
    if (!source) continue;
    entries.push({ number: entries.length + 1, source, locators: locators.get(id) ?? [] });
  }
  return entries;
}

/** Every source a room cites, numbered in the order the room first cites it. */
export function collectSourcesForRoom(room: TRoom): SourceEntry[] {
  return collectSources(room.sections.flatMap((s) => s.paragraphs.flatMap((p) => p.sources)));
}
