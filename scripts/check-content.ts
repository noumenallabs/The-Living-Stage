// Spec v11 §6.1 content checks. Exits 1 on any failure.
// 1. Every content file matches its schema and every reference resolves.
// 2. Every form room is one sourced text file: one room per tradition, and at least three distinct sources.
// 3. A checked room names its checker and the Telugu reader, with dates.
// 4. AI images never appear where a person, hand, costume or instrument is shown (mudras, performances).
// 5. Every embed credits the dancer and the channel and comes from an allowed video host.
// 6. Every file under public/media has a manifest entry.
import fs from "node:fs";
import path from "node:path";
import { z } from "zod";
import * as S from "../src/content/schema.ts";

const ROOT = process.argv[2] ?? process.cwd();
const C = (...p: string[]) => path.join(ROOT, "content", ...p);
const errors: string[] = [];
const fail = (where: string, msg: string) => errors.push(`${where}: ${msg}`);

function readJson(file: string): unknown {
  try {
    return JSON.parse(fs.readFileSync(file, "utf8"));
  } catch (e) {
    fail(path.relative(ROOT, file), `unreadable JSON (${(e as Error).message})`);
    return null;
  }
}
function parse<Z extends z.ZodType>(schema: Z, file: string, data: unknown): z.infer<Z> | null {
  const r = schema.safeParse(data);
  if (r.success) return r.data;
  for (const i of r.error.issues) fail(`${path.relative(ROOT, file)}#${i.path.join(".")}`, i.message);
  return null;
}
function loadArray<Z extends z.ZodType>(schema: Z, file: string): z.infer<Z>[] {
  if (!fs.existsSync(file)) return [];
  const d = readJson(file);
  if (!Array.isArray(d)) {
    if (d !== null) fail(path.relative(ROOT, file), "must be a JSON array");
    return [];
  }
  return d.map((x) => parse(schema, file, x)).filter((x) => x !== null);
}
function loadDir<Z extends z.ZodType>(schema: Z, dir: string): z.infer<Z>[] {
  if (!fs.existsSync(dir)) return [];
  return fs
    .readdirSync(dir)
    .filter((f) => f.endsWith(".json"))
    .sort()
    .map((f) => parse(schema, path.join(dir, f), readJson(path.join(dir, f))))
    .filter((x) => x !== null);
}
function index<T extends { id: string }>(items: T[], label: string): Map<string, T> {
  const m = new Map<string, T>();
  for (const it of items) {
    if (m.has(it.id)) fail(label, `duplicate id "${it.id}"`);
    m.set(it.id, it);
  }
  return m;
}
const ref = (where: string, map: Map<string, unknown>, id: string, kind: string) => {
  if (!map.has(id)) {
    fail(where, `unknown ${kind} "${id}"`);
    return false;
  }
  return true;
};

// ---------- 1. schema and references ----------
const sources = index(loadArray(S.Source, C("sources.json")), "sources");
const media = index(loadArray(S.Media, C("media.json")), "media");
const mudras = index(loadArray(S.Mudra, C("mudras.json")), "mudras");
const talas = index(loadArray(S.Tala, C("talas.json")), "talas");
const embeds = index(loadArray(S.Embed, C("embeds.json")), "embeds");
loadArray(S.Correction, C("corrections.json"));
const traditions = index(loadDir(S.Tradition, C("traditions")), "traditions");
const rooms = index(loadDir(S.Room, C("rooms")), "rooms");
loadArray(S.Person, C("people.json"));
parse(S.MakingOf, C("pages", "making-of.json"), readJson(C("pages", "making-of.json")));

const banFile = path.join(ROOT, "policy", "banned-domains.json");
const banned = fs.existsSync(banFile) ? ((readJson(banFile) as string[] | null) ?? []) : [];
const host = (u: string) => {
  try {
    return new URL(u).hostname.replace(/^www\./, "");
  } catch {
    return "";
  }
};
for (const s of sources.values()) {
  const h = s.url ? host(s.url) : "";
  if (h && banned.some((b) => h === b || h.endsWith("." + b))) fail(`source ${s.id}`, `banned domain ${h}`);
}
for (const t of talas.values()) {
  if (t.angas.reduce((a, b) => a + b, 0) !== t.beats)
    fail(`tala ${t.id}`, `angas add up to ${t.angas.reduce((a, b) => a + b, 0)}, not ${t.beats} beats`);
}
if (mudras.size !== 16) fail("mudras.json", `${mudras.size} mudras; the Abhinaya Darpana set has 16`);
for (const m of mudras.values()) {
  for (const r of m.sources) ref(`mudra ${m.id}`, sources, r.sourceId, "source");
  if (m.mediaId) ref(`mudra ${m.id}`, media, m.mediaId, "media");
}

// ---------- 2. one room per tradition, sourced ----------
for (const t of traditions.values()) {
  if (!rooms.has(t.id)) fail(`tradition ${t.id}`, "has no room file in content/rooms");
}
for (const r of rooms.values()) {
  if (!traditions.has(r.id)) fail(`room ${r.id}`, "has no tradition file in content/traditions");
  const cited = new Set<string>();
  for (const section of r.sections) {
    for (const p of section.paragraphs) {
      for (const sr of p.sources) {
        if (ref(`room ${r.id} section ${section.id}`, sources, sr.sourceId, "source")) cited.add(sr.sourceId);
      }
    }
  }
  if (cited.size < 3) fail(`room ${r.id}`, `cites ${cited.size} distinct sources; needs at least 3`);
}

// ---------- 3. who checked it ----------
for (const r of rooms.values()) {
  if (r.status !== "checked") continue;
  if (!r.checked || !r.teChecked) fail(`room ${r.id}`, `status "checked" needs checked and teChecked`);
}

// ---------- 4. no AI image of a person, hand, costume or instrument ----------
for (const m of mudras.values()) {
  if (m.mediaId && media.get(m.mediaId)?.origin === "ai-concept") {
    fail(
      `media ${m.mediaId}`,
      `AI image used for mudra ${m.id}; mudras and performances must show real hands and dancers`,
    );
  }
}

// ---------- 5. embeds ----------
const VIDEO_HOSTS = ["youtube.com", "youtube-nocookie.com", "youtu.be", "vimeo.com", "player.vimeo.com"];
for (const e of embeds.values()) {
  const h = host(e.url);
  if (!VIDEO_HOSTS.some((v) => h === v || h.endsWith("." + v)))
    fail(`embed ${e.id}`, `host ${h || "(none)"} is not an allowed video host`);
  ref(`embed ${e.id}`, traditions, e.tradition, "tradition");
}

// ---------- 6. media manifest ----------
// public/media/generated holds build output from scripts/build-images.ts (git-ignored); it is not a source file.
const walk = (d: string): string[] =>
  !fs.existsSync(d)
    ? []
    : fs
        .readdirSync(d, { withFileTypes: true })
        .filter((e) => !(e.isDirectory() && e.name === "generated"))
        .flatMap((e) => (e.isDirectory() ? walk(path.join(d, e.name)) : [path.join(d, e.name)]));
const publicDir = path.join(ROOT, "public");
const manifest = new Set([...media.values()].map((m) => path.normalize(m.path)));
for (const f of walk(path.join(publicDir, "media"))) {
  const rel = path.normalize(path.relative(publicDir, f));
  if (!manifest.has(rel)) fail(`public/${rel}`, "file has no media.json entry");
}

// ---------- report ----------
const counts = {
  rooms: rooms.size,
  liveRooms: [...rooms.values()].filter((r) => r.status === "checked").length,
  sources: sources.size,
  embeds: embeds.size,
  media: media.size,
};
if (errors.length) {
  console.error(`✗ content check failed: ${errors.length} problem(s)\n`);
  for (const e of errors) console.error("  " + e);
  process.exit(1);
}
console.log("✓ content check passed", counts);
