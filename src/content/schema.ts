// The Living Stage — content schema. Spec v9 §4. Strict: unknown keys fail.
import { z } from "zod";

export const Id = z.string().regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, "id must be kebab-case");
export const Bi = z.object({ en: z.string(), te: z.string() }).strict();
export const Status = z.enum(["draft", "reviewed", "published"]);
export const Confidence = z.enum(["documented", "traditional-account", "disputed"]);
const IsoDate = z.string().regex(/^\d{4}-\d{2}-\d{2}$/);

const Review = {
  status: Status,
  reviewedBy: Id.optional(),
  reviewedOn: IsoDate.optional(),
  teReviewedBy: Id.optional(),
};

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

export const Citation = z.object({
  sourceId: Id,
  locator: z.string().min(1, "citation needs a locator (page, verse, chapter, t=ms)"),
}).strict();

export const Claim = z.object({
  id: Id,
  text: Bi,
  confidence: Confidence,
  citations: z.array(Citation).min(1),
  ...Review,
}).strict();

export const Reviewer = z.object({
  id: Id,
  name: z.string().min(1),
  role: z.enum(["subject", "language"]),
  credential: z.string().min(1),
  scope: z.array(z.string()).min(1), // tradition ids or "te"
}).strict();

export const TraditionId = z.enum([
  "kuchipudi", "bharatanatyam", "kathak", "odissi",
  "kathakali", "mohiniyattam", "manipuri", "sattriya",
]);

export const Tradition = z.object({
  id: TraditionId,
  name: Bi,
  region: Bi,
  overview: z.array(Id),
  texts: z.array(Id),
  instruments: z.array(Id),
  repertoire: z.array(Id),
  lineage: z.array(Id),
  status: Status,
}).strict();

export const Mudra = z.object({
  id: Id,
  name: Bi,
  iast: z.string().min(1),
  class: z.enum(["asamyuta", "samyuta"]),
  adRef: z.string().min(1), // Abhinaya Darpana verse
  viniyoga: z.array(Id).min(1),
  mediaId: Id.optional(), // a drawn mudra has no picture (spec v11 3.2)
  ...Review,
}).strict();

export const Tala = z.object({
  id: Id,
  name: Bi,
  system: z.enum(["carnatic", "hindustani", "odissi", "manipuri", "sattriya", "sopana"]),
  beats: z.number().int().positive(),
  angas: z.array(z.number().int().positive()).min(1),
  claims: z.array(Id).min(1),
  ...Review,
}).strict();

export const Media = z.object({
  id: Id,
  path: z.string().min(1),
  kind: z.enum(["image", "video", "audio"]),
  origin: z.enum(["commissioned", "licensed", "public-domain", "ai-concept"]),
  licenceId: Id.optional(),
  alt: Bi,
  credit: z.string().optional(),
  width: z.number().int().positive().optional(),
  height: z.number().int().positive().optional(),
}).strict();

export const Licence = z.object({
  id: Id,
  licensor: z.string().min(1),
  performers: z.array(z.object({ name: z.string().min(1), role: z.string().min(1) }).strict()).min(1),
  guruOrInstitution: z.string().min(1),
  scope: z.object({
    routes: z.array(z.string()).min(1),
    territories: z.array(z.string()).min(1),
    until: IsoDate.optional(),
  }).strict(),
  consentDocId: z.string().min(1), // offline reference, never the document itself
  revocable: z.literal(true),
  state: z.enum(["active", "revoked"]),
  revokedOn: IsoDate.optional(),
}).strict();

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
export type TClaim = z.infer<typeof Claim>;
