// The Living Stage — content schema. Spec v9 §4. Strict: unknown keys fail.
import { z } from "zod";

export const Id = z.string().regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, "id must be kebab-case");
export const Bi = z.object({ en: z.string(), te: z.string() }).strict();
// Content state (spec v11 2.3): a draft, or checked by a named person with a date.
export const Status = z.enum(["draft", "checked"]);
// Confidence is kept only for the lineage records in people.json (not rendered by any page).
export const Confidence = z.enum(["documented", "traditional-account", "disputed"]);
export const IsoDate = z.string().regex(/^\d{4}-\d{2}-\d{2}$/);

export const Source = z.object({
  id: Id,
  tier: z.enum(["T1", "T2", "T3", "T4"]),
  title: z.string().min(1),
  author: z.string().optional(),
  publisher: z.string().min(1),
  year: z.number().int().optional(),
  url: z.string().url().optional(),
  archivedAt: z.string().url().optional(),
}).strict();

// A pointer to a source and the place in it (page, section, verse, timestamp) that supports a paragraph.
export const SourceRef = z.object({
  sourceId: Id,
  locator: z.string().min(1, "source reference needs a locator (page, verse, chapter, t=ms)"),
}).strict();

export const TraditionId = z.enum([
  "kuchipudi", "bharatanatyam", "kathak", "odissi",
  "kathakali", "mohiniyattam", "manipuri", "sattriya",
]);

export const Tradition = z.object({
  id: TraditionId,
  name: Bi,
  region: Bi,
}).strict();

export const Mudra = z.object({
  id: Id,
  name: Bi,
  iast: z.string().min(1),
  class: z.enum(["asamyuta", "samyuta"]),
  adRef: z.string().min(1), // Abhinaya Darpana verse
  meaning: Bi,
  sources: z.array(SourceRef).min(1),
  mediaId: Id.optional(), // a drawn mudra has no picture (spec v11 3.2)
  status: Status,
}).strict();

export const Tala = z.object({
  id: Id,
  name: Bi,
  system: z.enum(["carnatic", "hindustani", "odissi", "manipuri", "sattriya", "sopana"]),
  beats: z.number().int().positive(),
  angas: z.array(z.number().int().positive()).min(1),
  status: Status,
}).strict();

export const Media = z.object({
  id: Id,
  path: z.string().min(1),
  kind: z.enum(["image", "video", "audio"]),
  origin: z.enum(["commissioned", "licensed", "public-domain", "ai-concept"]),
  alt: Bi,
  credit: z.string().optional(),
  width: z.number().int().positive().optional(),
  height: z.number().int().positive().optional(),
}).strict();

// Spec v11 4.4, 2.3: one sourced text file per form room. Review is a name and a date.
export const Check = z.object({
  by: z.string().min(1),
  on: IsoDate,
}).strict();

export const RoomParagraph = z.object({
  text: Bi,
  sources: z.array(SourceRef).min(1),
}).strict();

export const RoomSection = z.object({
  id: Id,
  heading: Bi,
  paragraphs: z.array(RoomParagraph).min(1),
}).strict();

export const Room = z.object({
  id: Id,
  status: z.enum(["draft", "checked"]),
  checked: Check.optional(),
  teChecked: Check.optional(),
  practitioner: Check.optional(),
  sections: z.array(RoomSection).min(1),
}).strict().refine(
  (r) => r.status !== "checked" || (r.checked !== undefined && r.teChecked !== undefined),
  { message: "a checked room needs checked and teChecked (name and date)", path: ["status"] },
);

export const Person = z.object({
  id: Id,
  name: Bi,
  role: z.string().min(1),
  lineage: z.array(z.object({ teacherId: Id, confidence: Confidence, claimId: Id }).strict()),
}).strict();

export const Correction = z.object({
  date: IsoDate,
  target: Id,
  change: z.string().min(1),
  reason: z.string().min(1),
}).strict();

// Spec v11 §3, §4.2: a performance embedded from the dancer's or an institution's own channel.
export const Embed = z.object({
  id: Id,
  tradition: TraditionId,
  url: z.string().url(),
  dancer: z.string().min(1),
  accompanists: z.array(z.string().min(1)).optional(),
  item: Bi,
  summary: Bi.optional(),
  channel: z.string().min(1),
  channelUrl: z.string().url(),
  watchFor: z.array(z.object({ atSec: z.number().int().nonnegative(), note: Bi }).strict()),
}).strict();

export type TSource = z.infer<typeof Source>;
export type TRoom = z.infer<typeof Room>;
export type TRoomSection = z.infer<typeof RoomSection>;
export type TRoomParagraph = z.infer<typeof RoomParagraph>;
export type TSourceRef = z.infer<typeof SourceRef>;
