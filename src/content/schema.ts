// The Living Stage — content schema. Spec v9 §4. Strict: unknown keys fail.
import { z } from "zod";

export const Id = z.string().regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, "id must be kebab-case");
export const Bi = z.strictObject({ en: z.string(), te: z.string() });
// Content state (spec v11 2.3): a draft, or checked by a named person with a date.
export const Status = z.enum(["draft", "checked"]);
// Confidence is kept only for the lineage records in people.json (not rendered by any page).
export const Confidence = z.enum(["documented", "traditional-account", "disputed"]);
export const IsoDate = z.string().regex(/^\d{4}-\d{2}-\d{2}$/);

// Links must be real web addresses: http or https with a hostname. z.url() alone accepts any scheme ("htp:/x").
const WebUrl = () => z.url({ protocol: /^https?$/, hostname: z.regexes.domain });

export const Source = z.strictObject({
  id: Id,
  tier: z.enum(["T1", "T2", "T3", "T4"]),
  title: z.string().min(1),
  author: z.string().optional(),
  publisher: z.string().min(1),
  year: z.int().optional(),
  url: WebUrl().optional(),
  archivedAt: WebUrl().optional(),
});

// A pointer to a source and the place in it (page, section, verse, timestamp) that supports a paragraph.
export const SourceRef = z.strictObject({
  sourceId: Id,
  locator: z.string().min(1, "source reference needs a locator (page, verse, chapter, t=ms)"),
});

export const TraditionId = z.enum([
  "kuchipudi",
  "bharatanatyam",
  "kathak",
  "odissi",
  "kathakali",
  "mohiniyattam",
  "manipuri",
  "sattriya",
]);

export const Tradition = z.strictObject({
  id: TraditionId,
  name: Bi,
  region: Bi,
});

export const Mudra = z.strictObject({
  id: Id,
  name: Bi,
  iast: z.string().min(1),
  class: z.enum(["asamyuta", "samyuta"]),
  adRef: z.string().min(1), // Abhinaya Darpana verse
  meaning: Bi,
  sources: z.array(SourceRef).min(1),
  mediaId: Id.optional(), // a drawn mudra has no picture (spec v11 3.2)
  status: Status,
});

export const Tala = z.strictObject({
  id: Id,
  name: Bi,
  system: z.enum(["carnatic", "hindustani", "odissi", "manipuri", "sattriya", "sopana"]),
  beats: z.int().positive(),
  angas: z.array(z.int().positive()).min(1),
  status: Status,
});

export const Media = z.strictObject({
  id: Id,
  path: z.string().min(1),
  kind: z.enum(["image", "video", "audio"]),
  origin: z.enum(["commissioned", "licensed", "public-domain", "ai-concept"]),
  alt: Bi,
  credit: z.string().optional(),
  width: z.int().positive().optional(),
  height: z.int().positive().optional(),
});

// Spec v11 4.4, 2.3: one sourced text file per form room. Review is a name and a date.
export const Check = z.strictObject({
  by: z.string().min(1),
  on: IsoDate,
});

export const RoomParagraph = z.strictObject({
  text: Bi,
  sources: z.array(SourceRef).min(1),
});

export const RoomSection = z.strictObject({
  id: Id,
  heading: Bi,
  paragraphs: z.array(RoomParagraph).min(1),
});

export const Room = z
  .strictObject({
    id: Id,
    status: z.enum(["draft", "checked"]),
    checked: Check.optional(),
    teChecked: Check.optional(),
    practitioner: Check.optional(),
    sections: z.array(RoomSection).min(1),
  })
  .refine((r) => r.status !== "checked" || (r.checked !== undefined && r.teChecked !== undefined), {
    message: "a checked room needs checked and teChecked (name and date)",
    path: ["status"],
  });

export const Person = z.strictObject({
  id: Id,
  name: Bi,
  role: z.string().min(1),
  lineage: z.array(z.strictObject({ teacherId: Id, confidence: Confidence, claimId: Id })),
});

export const Correction = z.strictObject({
  date: IsoDate,
  target: Id,
  change: z.string().min(1),
  reason: z.string().min(1),
});

// Spec v11 §3, §4.2: a performance embedded from the dancer's or an institution's own channel.
export const Embed = z.strictObject({
  id: Id,
  tradition: TraditionId,
  url: WebUrl(),
  dancer: z.string().min(1),
  accompanists: z.array(z.string().min(1)).optional(),
  item: Bi,
  summary: Bi.optional(),
  channel: z.string().min(1),
  channelUrl: WebUrl(),
  watchFor: z.array(z.strictObject({ atSec: z.int().nonnegative(), note: Bi })),
});

export type TSource = z.infer<typeof Source>;
export type TRoom = z.infer<typeof Room>;
export type TRoomSection = z.infer<typeof RoomSection>;
export type TSourceRef = z.infer<typeof SourceRef>;

// Spec v11 9.5: the making-of page, bilingual text in content/pages/making-of.json.
export const MakingOfSection = z.strictObject({
  id: Id,
  heading: Bi,
  paragraphs: z.array(Bi).min(1),
});

export const SpecimenSwatch = z.strictObject({
  id: z.enum(["paper", "ink", "vermilion", "indigo", "stage", "elevated", "gold", "gold-bright"]),
  label: Bi,
  token: z.string().regex(/^--color-[a-z0-9-]+$/),
});

export const SpecimenPolarityCard = z.strictObject({
  title: Bi,
  description: Bi,
  badge: Bi,
  focusLabel: Bi,
  ctaLabel: Bi,
  swatches: z.array(SpecimenSwatch).min(1),
});

export const SpecimenMetric = z.strictObject({
  id: Id,
  label: Bi,
  value: z.string().min(1),
});

export const SpecimenMomentMeta = z.strictObject({
  id: Id,
  label: Bi,
  durationToken: z.string().regex(/^--dur-[0-9]+$/),
  easingToken: z.string().regex(/^--ease-[a-z0-9-]+$/),
});

export const MakingOfSpecimen = z.strictObject({
  status: Status,
  eyebrow: Bi,
  heading: Bi,
  subtitle: Bi,
  polarityHeading: Bi,
  paperCard: SpecimenPolarityCard,
  stageCard: SpecimenPolarityCard,
  typography: z.strictObject({
    eyebrow: Bi,
    heading: Bi,
    meta: Bi,
    latinLabel: Bi,
    latinSample: z.string().min(1),
    latinNote: Bi,
    teluguLabel: Bi,
    teluguSample: z.string().min(1),
    teluguNote: Bi,
    scaleLabel: Bi,
    metrics: z.array(SpecimenMetric).min(1),
  }),
  motion: z.strictObject({
    eyebrow: Bi,
    heading: Bi,
    note: Bi,
    matraUnit: Bi,
    moments: z.array(SpecimenMomentMeta).min(1),
  }),
  footer: z.strictObject({
    note: Bi,
    jsBadge: Bi,
  }),
});

export const MakingOf = z.strictObject({
  title: Bi,
  intro: Bi,
  sections: z.array(MakingOfSection).min(1),
  specimen: MakingOfSpecimen,
});
export type TMakingOf = z.infer<typeof MakingOf>;
export type TMakingOfSpecimen = z.infer<typeof MakingOfSpecimen>;
export type TSpecimenSwatch = z.infer<typeof SpecimenSwatch>;
