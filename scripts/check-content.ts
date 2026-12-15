// Spec v11 §6.1 content checks. Exits 1 on any failure.
// 1. Every content file matches its schema and every reference resolves.
// 2. A room that is live (reviewed or published) cites at least three distinct sources.
// 3. Live content records who checked it and when; Telugu text records its Telugu reader.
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
  try { return JSON.parse(fs.readFileSync(file, "utf8")); }
  catch (e) { fail(path.relative(ROOT, file), `unreadable JSON (${(e as Error).message})`); return null; }
}
function parse<Z extends z.ZodTypeAny>(schema: Z, file: string, data: unknown): z.infer<Z> | null {
  const r = schema.safeParse(data);
  if (r.success) return r.data;
  for (const i of r.error.issues) fail(`${path.relative(ROOT, file)}#${i.path.join(".")}`, i.message);
  return null;
}
function loadArray<Z extends z.ZodTypeAny>(schema: Z, file: string): z.infer<Z>[] {
  if (!fs.existsSync(file)) return [];
  const d = readJson(file);
  if (!Array.isArray(d)) { if (d !== null) fail(path.relative(ROOT, file), "must be a JSON array"); return []; }
  return d.map((x) => parse(schema, file, x)).filter((x) => x !== null);
}
function loadDir<Z extends z.ZodTypeAny>(schema: Z, dir: string): z.infer<Z>[] {
  if (!fs.existsSync(dir)) return [];
  return fs.readdirSync(dir).filter((f) => f.endsWith(".json")).sort()
    .map((f) => parse(schema, path.join(dir, f), readJson(path.join(dir, f))))
    .filter((x) => x !== null);
}
function index<T extends { id: string }>(items: T[], label: string): Map<string, T> {
  const m = new Map<string, T>();
  for (const it of items) { if (m.has(it.id)) fail(label, `duplicate id "${it.id}"`); m.set(it.id, it); }
  return m;
}
const ref = (where: string, map: Map<string, unknown>, id: string, kind: string) => {
  if (!map.has(id)) { fail(where, `unknown ${kind} "${id}"`); return false; }
  return true;
};

// ---------- 1. schema and references ----------
const sources = index(loadArray(S.Source, C("sources.json")), "sources");
const media = index(loadArray(S.Media, C("media.json")), "media");
const mudras = index(loadArray(S.Mudra, C("mudras.json")), "mudras");
const talas = index(loadArray(S.Tala, C("talas.json")), "talas");
const people = index(loadArray(S.Person, C("people.json")), "people");
const embeds = index(loadArray(S.Embed, C("embeds.json")), "embeds");
loadArray(S.Correction, C("corrections.json"));
const claims = index(loadDir(S.Claim, C("claims")), "claims");
const traditions = index(loadDir(S.Tradition, C("traditions")), "traditions");
const studies = index(loadDir(S.Study, C("studies")), "studies");

const banFile = path.join(ROOT, "policy", "banned-domains.json");
const banned = fs.existsSync(banFile) ? ((readJson(banFile) as string[] | null) ?? []) : [];
const host = (u: string) => { try { return new URL(u).hostname.replace(/^www\./, ""); } catch { return ""; } };
for (const s of sources.values()) {
  const h = s.url ? host(s.url) : "";
  if (h && banned.some((b) => h === b || h.endsWith("." + b))) fail(`source ${s.id}`, `banned domain ${h}`);
}
for (const c of claims.values()) for (const ct of c.citations) ref(`claim ${c.id}`, sources, ct.sourceId, "source");
for (const p of people.values()) for (const e of p.lineage) {
  ref(`person ${p.id}`, people, e.teacherId, "person");
  ref(`person ${p.id}`, claims, e.claimId, "claim");
}
for (const t of talas.values()) {
  for (const id of t.claims) ref(`tala ${t.id}`, claims, id, "claim");
  if (t.angas.reduce((a, b) => a + b, 0) !== t.beats) fail(`tala ${t.id}`, `angas add up to ${t.angas.reduce((a, b) => a + b, 0)}, not ${t.beats} beats`);
}
for (const m of mudras.values()) {
  for (const id of m.viniyoga) ref(`mudra ${m.id}`, claims, id, "claim");
  ref(`mudra ${m.id}`, media, m.mediaId, "media");
}
for (const s of studies.values()) {
  ref(`study ${s.id}`, media, s.mediaId, "media");
  for (const a of s.annotations) if (a.startMs >= a.endMs || a.endMs > s.durationMs) fail(`study ${s.id} ann ${a.id}`, "span must satisfy startMs < endMs ≤ durationMs");
}

// ---------- 2. three sources per live room ----------
const isLive = (s: string) => s === "reviewed" || s === "published";
for (const t of traditions.values()) {
  const ids = [...t.overview, ...t.texts, ...t.instruments, ...t.repertoire, ...t.lineage];
  const cited = new Set<string>();
  for (const id of ids) {
    if (!ref(`tradition ${t.id}`, claims, id, "claim")) continue;
    for (const ct of claims.get(id)!.citations) cited.add(ct.sourceId);
    if (isLive(t.status) && !isLive(claims.get(id)!.status)) fail(`tradition ${t.id}`, `live room shows unchecked claim "${id}"`);
  }
  if (isLive(t.status) && cited.size < 3) fail(`tradition ${t.id}`, `live room cites ${cited.size} distinct sources; needs at least 3`);
}

// ---------- 3. who checked it ----------
type Rev = { status: string; reviewedBy?: string; reviewedOn?: string; teReviewedBy?: string };
const checked = (where: string, r: Rev) => {
  if (!isLive(r.status)) return;
  if (!r.reviewedBy || !r.reviewedOn) fail(where, `status "${r.status}" needs reviewedBy and reviewedOn`);
  if (!r.teReviewedBy) fail(where, `status "${r.status}" needs teReviewedBy (the Telugu reader)`);
};
for (const c of claims.values()) {
  checked(`claim ${c.id}`, c);
  if (isLive(c.status) && (!c.text.en.trim() || !c.text.te.trim())) fail(`claim ${c.id}`, "live claim needs English and Telugu text");
}
for (const m of mudras.values()) checked(`mudra ${m.id}`, m);
for (const t of talas.values()) checked(`tala ${t.id}`, t);
for (const s of studies.values()) checked(`study ${s.id}`, s);

// ---------- 4. no AI image of a person, hand, costume or instrument ----------
const PEOPLE_SURFACES = new Map<string, string>();
for (const m of mudras.values()) PEOPLE_SURFACES.set(m.mediaId, `mudra ${m.id}`);
for (const s of studies.values()) PEOPLE_SURFACES.set(s.mediaId, `study ${s.id}`);
for (const [id, where] of PEOPLE_SURFACES) {
  if (media.get(id)?.origin === "ai-concept") fail(`media ${id}`, `AI image used for ${where}; mudras and performances must show real hands and dancers`);
}

// ---------- 5. embeds ----------
const VIDEO_HOSTS = ["youtube.com", "youtube-nocookie.com", "youtu.be", "vimeo.com", "player.vimeo.com"];
for (const e of embeds.values()) {
  const h = host(e.url);
  if (!VIDEO_HOSTS.some((v) => h === v || h.endsWith("." + v))) fail(`embed ${e.id}`, `host ${h || "(none)"} is not an allowed video host`);
  ref(`embed ${e.id}`, traditions, e.tradition, "tradition");
}

// ---------- 6. media manifest ----------
const walk = (d: string): string[] => !fs.existsSync(d) ? [] : fs.readdirSync(d, { withFileTypes: true })
  .flatMap((e) => e.isDirectory() ? walk(path.join(d, e.name)) : [path.join(d, e.name)]);
const publicDir = path.join(ROOT, "public");
const manifest = new Set([...media.values()].map((m) => path.normalize(m.path)));
for (const f of walk(path.join(publicDir, "media"))) {
  const rel = path.normalize(path.relative(publicDir, f));
  if (!manifest.has(rel)) fail(`public/${rel}`, "file has no media.json entry");
}

// ---------- report ----------
const live = [...traditions.values()].filter((t) => isLive(t.status)).length;
const counts = { rooms: traditions.size, liveRooms: live, claims: claims.size, sources: sources.size, embeds: embeds.size, media: media.size };
if (errors.length) {
  console.error(`✗ content check failed: ${errors.length} problem(s)\n`);
  for (const e of errors) console.error("  " + e);
  process.exit(1);
}
console.log("✓ content check passed", counts);
