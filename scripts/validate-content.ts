// Gates G1–G5 (Spec v9 §8.1). Exits 1 on any violation. No flags to skip a gate.
import fs from "node:fs";
import path from "node:path";
import { z } from "zod";
import * as S from "../src/content/schema.ts";

const ROOT = process.argv[2] ?? process.cwd();
const C = (...p: string[]) => path.join(ROOT, "content", ...p);
const errors: string[] = [];
const fail = (gate: string, where: string, msg: string) => errors.push(`[${gate}] ${where}: ${msg}`);

function readJson(file: string): unknown {
  try { return JSON.parse(fs.readFileSync(file, "utf8")); }
  catch (e) { fail("G1", path.relative(ROOT, file), `unreadable JSON (${(e as Error).message})`); return null; }
}
function parse<Z extends z.ZodTypeAny>(schema: Z, file: string, data: unknown): z.infer<Z> | null {
  const r = schema.safeParse(data);
  if (r.success) return r.data;
  for (const i of r.error.issues) fail("G1", `${path.relative(ROOT, file)}#${i.path.join(".")}`, i.message);
  return null;
}
function loadArray<Z extends z.ZodTypeAny>(schema: Z, file: string): z.infer<Z>[] {
  if (!fs.existsSync(file)) return [];
  const d = readJson(file);
  if (!Array.isArray(d)) { if (d !== null) fail("G1", path.relative(ROOT, file), "must be a JSON array"); return []; }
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
  for (const it of items) { if (m.has(it.id)) fail("G1", label, `duplicate id "${it.id}"`); m.set(it.id, it); }
  return m;
}

// ---------- load (G1) ----------
const sources = index(loadArray(S.Source, C("sources.json")), "sources");
const reviewers = index(loadArray(S.Reviewer, C("reviewers.json")), "reviewers");
const media = index(loadArray(S.Media, C("media.json")), "media");
const licences = index(loadArray(S.Licence, C("licences.json")), "licences");
const mudras = index(loadArray(S.Mudra, C("mudras.json")), "mudras");
const talas = index(loadArray(S.Tala, C("talas.json")), "talas");
const people = index(loadArray(S.Person, C("people.json")), "people");
loadArray(S.Correction, C("corrections.json"));
const claims = index(loadDir(S.Claim, C("claims")), "claims");
const traditions = index(loadDir(S.Tradition, C("traditions")), "traditions");
const studies = index(loadDir(S.Study, C("studies")), "studies");

const policyFile = path.join(ROOT, "policy", "banned-domains.json");
const banned: string[] = fs.existsSync(policyFile) ? (readJson(policyFile) as string[]) ?? [] : [];
const TODAY = new Date(process.env.GATE_TODAY ?? new Date().toISOString().slice(0, 10));
const REVIEW_TTL_DAYS = 730;

const ref = (where: string, map: Map<string, unknown>, id: string, kind: string) => {
  if (!map.has(id)) { fail("G1", where, `unknown ${kind} "${id}"`); return false; }
  return true;
};
const isLive = (s: string) => s === "reviewed" || s === "published";
const isPublished = (id: string, map: Map<string, { status: string }>) => map.get(id)?.status === "published";

// ---------- G2 sources ----------
const host = (u: string) => { try { return new URL(u).hostname.replace(/^www\./, ""); } catch { return ""; } };
for (const s of sources.values()) {
  if (s.url) {
    const h = host(s.url);
    if (banned.some((b) => h === b || h.endsWith("." + b))) fail("G2", `source ${s.id}`, `banned domain ${h}`);
    if (s.tier !== "T4" && !s.archivedAt) fail("G2", `source ${s.id}`, "T1–T3 web source needs archivedAt snapshot");
  }
}

// ---------- G3 review ----------
function checkReview(where: string, r: { status: string; reviewedBy?: string; reviewedOn?: string; teReviewedBy?: string }, opts: { scope?: string; needsTe: boolean }) {
  if (!isLive(r.status)) return;
  if (!r.reviewedBy || !r.reviewedOn) { fail("G3", where, `status "${r.status}" needs reviewedBy + reviewedOn`); return; }
  const rv = reviewers.get(r.reviewedBy);
  if (!rv) fail("G3", where, `reviewer "${r.reviewedBy}" not in registry`);
  else if (rv.role !== "subject") fail("G3", where, `reviewer "${rv.id}" is not a subject reviewer`);
  else if (opts.scope && !rv.scope.includes(opts.scope)) fail("G3", where, `reviewer "${rv.id}" not scoped for ${opts.scope}`);
  const age = (TODAY.getTime() - new Date(r.reviewedOn).getTime()) / 864e5;
  if (age > REVIEW_TTL_DAYS) fail("G3", where, `review from ${r.reviewedOn} expired; re-review required`);
  if (age < 0) fail("G3", where, `reviewedOn ${r.reviewedOn} is in the future`);
  if (opts.needsTe) {
    const te = r.teReviewedBy && reviewers.get(r.teReviewedBy);
    if (!te || te.role !== "language" || !te.scope.includes("te")) fail("G3", where, "Telugu text needs teReviewedBy from a registered language reviewer");
  }
}

for (const c of claims.values()) {
  const w = `claim ${c.id}`;
  let strong = false;
  for (const ct of c.citations) {
    if (!ref(w, sources, ct.sourceId, "source")) continue;
    const s = sources.get(ct.sourceId)!;
    if (s.tier !== "T4") strong = true;
  }
  if (isLive(c.status) && !strong) fail("G2", w, "needs at least one T1–T3 citation; T4 cannot stand alone");
  if (c.confidence === "disputed" && c.citations.length < 2) fail("G2", w, "disputed claim must cite both sides (≥2 citations)");
  if (isLive(c.status) && (!c.text.en.trim() || !c.text.te.trim())) fail("G3", w, "en and te text required once reviewed");
  checkReview(w, c, { needsTe: true });
}

for (const t of traditions.values()) {
  const w = `tradition ${t.id}`;
  for (const id of [...t.overview, ...t.texts, ...t.instruments, ...t.repertoire, ...t.lineage]) {
    if (ref(w, claims, id, "claim") && t.status === "published" && !isPublished(id, claims)) fail("G3", w, `published tradition cites unpublished claim "${id}"`);
  }
}

for (const p of people.values()) for (const e of p.lineage) {
  ref(`person ${p.id}`, people, e.teacherId, "person");
  ref(`person ${p.id}`, claims, e.claimId, "claim");
}

for (const t of talas.values()) {
  for (const id of t.claims) ref(`tala ${t.id}`, claims, id, "claim");
  if (t.angas.reduce((a, b) => a + b, 0) !== t.beats) fail("G1", `tala ${t.id}`, `angas sum ≠ beats (${t.beats})`);
  checkReview(`tala ${t.id}`, t, { needsTe: true });
}

// ---------- G4 media ----------
const RESTRICTED = new Set<string>(); // media ids that may never be ai-concept
for (const m of mudras.values()) {
  const w = `mudra ${m.id}`;
  for (const id of m.viniyoga) ref(w, claims, id, "claim");
  if (ref(w, media, m.mediaId, "media")) RESTRICTED.add(m.mediaId);
  checkReview(w, m, { needsTe: true });
}
for (const s of studies.values()) if (ref(`study ${s.id}`, media, s.mediaId, "media")) RESTRICTED.add(s.mediaId);

const publicDir = path.join(ROOT, "public");
for (const m of media.values()) {
  const w = `media ${m.id}`;
  if (m.origin === "ai-concept" && RESTRICTED.has(m.id)) fail("G4", w, "ai-concept media used on a restricted surface (mudra/study)");
  if (m.origin === "commissioned" || m.origin === "licensed") {
    if (!m.licenceId) { fail("G4", w, `${m.origin} media needs licenceId`); continue; }
    if (!ref(w, licences, m.licenceId, "licence")) continue;
    const l = licences.get(m.licenceId)!;
    const onDisk = fs.existsSync(path.join(publicDir, m.path));
    if (l.state === "revoked" && onDisk) fail("G4", w, `licence ${l.id} revoked but file still shipped at public/${m.path}`);
    if (l.scope.until && new Date(l.scope.until) < TODAY && onDisk) fail("G4", w, `licence ${l.id} expired ${l.scope.until}`);
    if (l.state === "revoked" && !l.revokedOn) fail("G1", `licence ${l.id}`, "revoked licence needs revokedOn");
  }
}
// every file under public/media must be in the manifest
const walk = (d: string): string[] => !fs.existsSync(d) ? [] : fs.readdirSync(d, { withFileTypes: true })
  .flatMap((e) => e.isDirectory() ? walk(path.join(d, e.name)) : [path.join(d, e.name)]);
const manifestPaths = new Set([...media.values()].map((m) => path.normalize(m.path)));
for (const f of walk(path.join(publicDir, "media"))) {
  const rel = path.normalize(path.relative(publicDir, f));
  if (!manifestPaths.has(rel)) fail("G4", `public/${rel}`, "file has no media.json entry");
}

// ---------- G5 coverage + study review ----------
type R = [number, number];
const merge = (rs: R[]): R[] => rs.slice().sort((a, b) => a[0] - b[0]).reduce<R[]>((acc, r) => {
  const last = acc.at(-1);
  if (last && r[0] <= last[1]) last[1] = Math.max(last[1], r[1]); else acc.push([r[0], r[1]]);
  return acc;
}, []);
const len = (rs: R[]) => rs.reduce((a, [s, e]) => a + (e - s), 0);
const intersect = (a: R[], b: R[]): R[] => a.flatMap(([s1, e1]) => b.map(([s2, e2]): R => [Math.max(s1, s2), Math.min(e1, e2)]).filter(([s, e]) => e > s));

for (const s of studies.values()) {
  const w = `study ${s.id}`;
  checkReview(w, s, { scope: s.tradition, needsTe: true });
  const seen = new Set<string>();
  for (const a of s.annotations) {
    const aw = `${w} ann ${a.id}`;
    if (seen.has(a.id)) fail("G1", aw, "duplicate annotation id"); seen.add(a.id);
    if (a.startMs >= a.endMs || a.endMs > s.durationMs) fail("G1", aw, "invalid span (startMs < endMs ≤ durationMs)");
    if (a.reviewedBy && a.reviewedBy === a.annotatedBy) fail("G3", aw, "annotator cannot review own annotation");
    if (s.status === "published" && !a.reviewedBy) fail("G3", aw, "unreviewed annotation in published study");
    if (a.reviewedBy && !reviewers.has(a.reviewedBy)) fail("G3", aw, `reviewer "${a.reviewedBy}" not in registry`);
    if (a.layer === "mudra" && ref(aw, mudras, a.mudraId, "mudra")) {
      ref(aw, claims, a.meaningClaimId, "claim");
      if (s.status === "published" && !isPublished(a.mudraId, mudras)) fail("G3", aw, `mudra "${a.mudraId}" not published`);
    }
    if (a.layer === "tala") ref(aw, talas, a.talaId, "tala");
    if (a.layer === "context") a.claims.forEach((id) => ref(aw, claims, id, "claim"));
  }
  // same-layer overlap rule (§5): only context, and mudra with different hands
  const byLayer = new Map<string, typeof s.annotations>();
  for (const a of s.annotations) byLayer.set(a.layer, [...(byLayer.get(a.layer) ?? []), a]);
  for (const [layer, list] of byLayer) {
    if (layer === "context") continue;
    const sorted = list.slice().sort((x, y) => x.startMs - y.startMs);
    for (let i = 0; i < sorted.length; i++) for (let j = i + 1; j < sorted.length && sorted.at(j)!.startMs < sorted.at(i)!.endMs; j++) {
      const x = sorted.at(i)!, y = sorted.at(j)!;
      const handOk = layer === "mudra" && x.layer === "mudra" && y.layer === "mudra" && x.hand !== y.hand && x.hand !== "both" && y.hand !== "both";
      if (!handOk) fail("G1", w, `overlapping ${layer} annotations ${x.id} / ${y.id}`);
    }
  }
  if (s.status !== "published") continue;
  const sung = merge(s.sungRanges.map((r): R => [r.startMs, r.endMs]));
  const cov = (layer: string) => {
    const spans = merge(s.annotations.filter((a) => a.layer === layer).map((a): R => [a.startMs, a.endMs]));
    return len(intersect(sung, spans)) / Math.max(1, len(sung));
  };
  for (const layer of ["lyric", "mudra"]) {
    const c = cov(layer);
    if (c < 0.9) fail("G5", w, `${layer} coverage ${(c * 100).toFixed(1)}% < 90% of sung duration`);
  }
  const talaSpans = merge(s.annotations.filter((a) => a.layer === "tala").map((a): R => [a.startMs, a.endMs]));
  const talaCov = len(talaSpans) / s.durationMs;
  if (talaCov < 0.95) fail("G5", w, `tala layer covers ${(talaCov * 100).toFixed(1)}% < 95% of duration`);
  const rasas = s.annotations.filter((a) => a.layer === "rasa");
  for (const l of s.annotations.filter((a) => a.layer === "lyric")) {
    if (!rasas.some((r) => r.startMs < l.endMs && r.endMs > l.startMs)) fail("G5", `${w} ann ${l.id}`, "lyric line has no rasa annotation");
  }
  const m = media.get(s.mediaId);
  if (m && m.origin !== "commissioned" && m.origin !== "licensed") fail("G4", w, `study media must be commissioned or licensed, got ${m.origin}`);
}

// ---------- report ----------
const counts = { sources: sources.size, claims: claims.size, traditions: traditions.size, studies: studies.size, mudras: mudras.size, media: media.size };
if (errors.length) {
  console.error(`✗ content gate FAILED — ${errors.length} violation(s)\n`);
  for (const e of errors) console.error("  " + e);
  process.exit(1);
}
console.log(`✓ content gate G1–G5 passed`, counts);
