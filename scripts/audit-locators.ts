// WP-E citation locator audit. Report only: reads content/ and writes docs/audits/locator-audit.md.
// Not a gate (not in `npm run gate`). Never writes anything else. Output is deterministic:
// every list is sorted with plain code-point comparison and the report carries no timestamps.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const CONTENT = path.join(ROOT, "content");
const OUT = path.join(ROOT, "docs", "audits", "locator-audit.md");

type Tier = "T1" | "T2" | "T3" | "T4";
type Status = "draft" | "reviewed" | "published";
type Confidence = "documented" | "traditional-account" | "disputed";

interface Source {
  id: string;
  tier: Tier;
  title: string;
  publisher?: string;
  url?: string;
  archivedAt?: string;
}
interface Citation {
  sourceId: string;
  locator: string;
}
interface Claim {
  id: string;
  text: { en: string; te: string };
  confidence: Confidence;
  citations: Citation[];
  status: Status;
  reviewedBy?: string;
  teReviewedBy?: string;
}
interface Reviewer {
  id: string;
  name: string;
  role: string;
  credential: string;
  scope: string[];
}
// Mudras, talas, studies and traditions. Traditions carry no reviewer fields in the schema.
interface DataRecord {
  id: string;
  status: Status;
  reviewedBy?: string;
  teReviewedBy?: string;
  name?: { en: string; te: string };
}

const STATUSES: Status[] = ["draft", "reviewed", "published"];
const CONFIDENCES: Confidence[] = ["documented", "traditional-account", "disputed"];
const PLACEHOLDER_ID = /-example$|^te-reviewer$|placeholder/;
const PLACEHOLDER_TEXT = /placeholder|example/i;

function cmp(a: string, b: string): number {
  return a < b ? -1 : a > b ? 1 : 0;
}

function cell(s: string): string {
  return s.replace(/\s+/g, " ").replace(/\|/g, "\\|").trim();
}

function readJsonFile(file: string): unknown {
  return JSON.parse(fs.readFileSync(file, "utf8")) as unknown;
}

function readArray<T>(file: string): T[] {
  if (!fs.existsSync(file)) return [];
  const data = readJsonFile(file);
  return Array.isArray(data) ? (data as T[]) : [];
}

// Reads every *.json in a directory; each file may hold one object or an array of them.
function readDir<T>(dir: string): T[] {
  if (!fs.existsSync(dir)) return [];
  const out: T[] = [];
  for (const f of fs.readdirSync(dir).filter((n) => n.endsWith(".json")).sort(cmp)) {
    const d = readJsonFile(path.join(dir, f));
    if (Array.isArray(d)) out.push(...(d as T[]));
    else if (d !== null && typeof d === "object") out.push(d as T);
  }
  return out;
}

const sources = new Map<string, Source>();
for (const s of readArray<Source>(path.join(CONTENT, "sources.json"))) sources.set(s.id, s);
const reviewers = new Map<string, Reviewer>();
for (const r of readArray<Reviewer>(path.join(CONTENT, "reviewers.json"))) reviewers.set(r.id, r);
const claims = readDir<Claim>(path.join(CONTENT, "claims")).sort((a, b) => cmp(a.id, b.id));
const mudras = readArray<DataRecord>(path.join(CONTENT, "mudras.json"));
const talas = readArray<DataRecord>(path.join(CONTENT, "talas.json"));
const traditions = readDir<DataRecord>(path.join(CONTENT, "traditions"));
const studies = readDir<DataRecord>(path.join(CONTENT, "studies"));

const srcTitle = (id: string): string => sources.get(id)?.title ?? "(unknown source)";
const srcTier = (id: string): string => sources.get(id)?.tier ?? "unknown";
const isLive = (s: Status): boolean => s === "reviewed" || s === "published";

// ---------- summary counts ----------
const claimsByStatus = new Map<Status, number>(STATUSES.map((s) => [s, 0]));
const claimsByConfidence = new Map<Confidence, number>(CONFIDENCES.map((c) => [c, 0]));
const citationsPerSource = new Map<string, number>();
const claimsPerSource = new Map<string, Set<string>>();
const unknownSourceIds = new Set<string>();
let totalCitations = 0;

for (const c of claims) {
  claimsByStatus.set(c.status, (claimsByStatus.get(c.status) ?? 0) + 1);
  claimsByConfidence.set(c.confidence, (claimsByConfidence.get(c.confidence) ?? 0) + 1);
  for (const ct of c.citations) {
    totalCitations++;
    citationsPerSource.set(ct.sourceId, (citationsPerSource.get(ct.sourceId) ?? 0) + 1);
    const set = claimsPerSource.get(ct.sourceId) ?? new Set<string>();
    set.add(c.id);
    claimsPerSource.set(ct.sourceId, set);
    if (!sources.has(ct.sourceId)) unknownSourceIds.add(ct.sourceId);
  }
}

// ---------- 1. (sourceId, locator) pairs cited by more than one claim ----------
const pairClaims = new Map<string, { sourceId: string; locator: string; claimIds: Set<string> }>();
for (const c of claims) {
  for (const ct of c.citations) {
    const key = JSON.stringify([ct.sourceId, ct.locator]);
    const entry = pairClaims.get(key) ?? { sourceId: ct.sourceId, locator: ct.locator, claimIds: new Set<string>() };
    entry.claimIds.add(c.id);
    pairClaims.set(key, entry);
  }
}
const sharedPairs = [...pairClaims.values()]
  .filter((p) => p.claimIds.size > 1)
  .sort((a, b) => cmp(a.sourceId, b.sourceId) || cmp(a.locator, b.locator));

const claimById = new Map<string, Claim>(claims.map((c) => [c.id, c]));

// ---------- 2. claims whose citations are all T4 ----------
const allT4 = claims.filter(
  (c) => c.citations.length > 0 && c.citations.every((ct) => sources.get(ct.sourceId)?.tier === "T4"),
);

// ---------- 3. sources with neither url nor archivedAt ----------
const unlinked = [...sources.values()]
  .filter((s) => !s.url && !s.archivedAt)
  .sort((a, b) => cmp(a.id, b.id));

// ---------- 4. reviewer attribution on reviewed/published records ----------
interface Rec {
  kind: string;
  id: string;
  status: Status;
  reviewedBy?: string;
  teReviewedBy?: string;
  notes: string[];
}

function reviewerProblems(field: string, id: string | undefined, required: boolean): string[] {
  if (id === undefined) return required ? [`${field} not recorded`] : [];
  const out: string[] = [];
  const rv = reviewers.get(id);
  if (!rv) out.push(`${field} \`${id}\` not in reviewers.json`);
  if (PLACEHOLDER_ID.test(id)) out.push(`${field} \`${id}\` has a placeholder-style id`);
  if (rv && (PLACEHOLDER_TEXT.test(rv.name) || PLACEHOLDER_TEXT.test(rv.credential))) {
    out.push(`${field} \`${id}\` registry entry has placeholder name or credential`);
  }
  return out;
}

const records: Rec[] = [];
for (const c of claims) {
  records.push({ kind: "claim", id: c.id, status: c.status, reviewedBy: c.reviewedBy, teReviewedBy: c.teReviewedBy, notes: [] });
}
for (const m of mudras) {
  records.push({ kind: "mudra", id: m.id, status: m.status, reviewedBy: m.reviewedBy, teReviewedBy: m.teReviewedBy, notes: [] });
}
for (const t of talas) {
  records.push({ kind: "tala", id: t.id, status: t.status, reviewedBy: t.reviewedBy, teReviewedBy: t.teReviewedBy, notes: [] });
}
for (const t of traditions) {
  records.push({ kind: "tradition", id: t.id, status: t.status, notes: ["Tradition schema has no reviewer fields"] });
}
for (const s of studies) {
  records.push({ kind: "study", id: s.id, status: s.status, reviewedBy: s.reviewedBy, teReviewedBy: s.teReviewedBy, notes: [] });
}
records.sort((a, b) => cmp(a.kind, b.kind) || cmp(a.id, b.id));

interface Flagged {
  kind: string;
  id: string;
  status: Status;
  problems: string[];
}
const flagged: Flagged[] = [];
let liveRecordCount = 0;
for (const r of records) {
  if (!isLive(r.status)) continue;
  liveRecordCount++;
  if (r.kind === "tradition") {
    flagged.push({ kind: r.kind, id: r.id, status: r.status, problems: r.notes });
    continue;
  }
  const problems = [
    ...reviewerProblems("reviewedBy", r.reviewedBy, true),
    ...reviewerProblems("teReviewedBy", r.teReviewedBy, true),
  ];
  if (problems.length > 0) flagged.push({ kind: r.kind, id: r.id, status: r.status, problems });
}

// ---------- report ----------
const out: string[] = [];
const line = (s = "") => out.push(s);

line("# Locator audit");
line();
line(
  "This is an automated triage list for human reviewers, not a judgement that any citation is wrong. " +
    "Each flag marks a pattern worth a second look: a locator shared across claims, a claim resting only on T4 sources, " +
    "a source with no link or archive, or a reviewer attribution that does not resolve. Many flags may be correct as written. " +
    "Generated by `scripts/audit-locators.ts`; regenerate with `node scripts/audit-locators.ts`.",
);
line();

line("## Summary");
line();
line(`- Claims: ${claims.length}`);
line(`- Claims by status: ${STATUSES.map((s) => `${s} ${claimsByStatus.get(s) ?? 0}`).join(", ")}`);
line(`- Claims by confidence: ${CONFIDENCES.map((c) => `${c} ${claimsByConfidence.get(c) ?? 0}`).join(", ")}`);
line(`- Citations: ${totalCitations}; distinct sources cited: ${citationsPerSource.size}; sources in registry: ${sources.size}`);
if (unknownSourceIds.size > 0) {
  line(`- Citations naming a sourceId absent from sources.json: ${[...unknownSourceIds].sort(cmp).map((s) => `\`${s}\``).join(", ")}`);
}
line(`- Reviewed or published records (claims, mudras, talas, traditions, studies): ${liveRecordCount}`);
line();
line("Counts per source:");
line();
line("| Source id | Title | Tier | Claims citing | Citations |");
line("| --- | --- | --- | ---: | ---: |");
const sourceIds = [...new Set([...sources.keys(), ...citationsPerSource.keys()])].sort(cmp);
for (const id of sourceIds) {
  line(
    `| \`${id}\` | ${cell(srcTitle(id))} | ${srcTier(id)} | ${claimsPerSource.get(id)?.size ?? 0} | ${citationsPerSource.get(id) ?? 0} |`,
  );
}
line();

line("## 1. Locators cited by more than one claim");
line();
line(
  "Each row is one (source, locator) pair. Check whether that page range plausibly supports every listed claim; " +
    "a shared range can be right, but it is worth confirming against the book.",
);
line();
if (sharedPairs.length === 0) {
  line("None.");
} else {
  line(`${sharedPairs.length} pair(s).`);
  line();
  line("| Source | Locator | Claims | Claim ids and en text |");
  line("| --- | --- | ---: | --- |");
  for (const p of sharedPairs) {
    const ids = [...p.claimIds].sort(cmp);
    const cells = ids.map((id) => `\`${id}\`: ${cell(claimById.get(id)?.text.en ?? "(missing claim)")}`).join("<br>");
    line(`| ${cell(srcTitle(p.sourceId))} (\`${p.sourceId}\`) | ${cell(p.locator)} | ${ids.length} | ${cells} |`);
  }
}
line();

line("## 2. Claims whose citations are all T4");
line();
line("T4 sources cannot stand alone (CLAUDE.md, G2). Each row is a claim with only T4 citations.");
line();
if (allT4.length === 0) {
  line("None.");
} else {
  line(`${allT4.length} claim(s).`);
  line();
  line("| Claim | Status | Confidence | Sources | en text |");
  line("| --- | --- | --- | --- | --- |");
  for (const c of [...allT4].sort((a, b) => cmp(a.id, b.id))) {
    const srcs = c.citations.map((ct) => `\`${ct.sourceId}\``).join(", ");
    line(`| \`${c.id}\` | ${c.status} | ${c.confidence} | ${srcs} | ${cell(c.text.en)} |`);
  }
}
line();

line("## 3. Sources with no url and no archivedAt");
line();
if (unlinked.length === 0) {
  line("None.");
} else {
  line(`${unlinked.length} source(s).`);
  line();
  line("| Source id | Title | Tier | Publisher | Claims citing |");
  line("| --- | --- | --- | --- | ---: |");
  for (const s of unlinked) {
    line(`| \`${s.id}\` | ${cell(s.title)} | ${s.tier} | ${cell(s.publisher ?? "")} | ${claimsPerSource.get(s.id)?.size ?? 0} |`);
  }
}
line();

line("## 4. Reviewer attribution on reviewed or published records");
line();
line(
  "Flags a record whose reviewer id is absent from content/reviewers.json, looks like a placeholder " +
    "(`-example`, `te-reviewer`, `placeholder`), or whose registry entry names a placeholder or example. " +
    "A missing reviewer field is also listed.",
);
line();
if (flagged.length === 0) {
  line("None.");
} else {
  line(`${flagged.length} of ${liveRecordCount} reviewed or published record(s).`);
  line();
  line("| Record type | Id | Status | Problems |");
  line("| --- | --- | --- | --- |");
  for (const f of flagged) {
    line(`| ${f.kind} | \`${f.id}\` | ${f.status} | ${cell(f.problems.join("; "))} |`);
  }
}
line();

fs.mkdirSync(path.dirname(OUT), { recursive: true });
fs.writeFileSync(OUT, out.join("\n"), "utf8");
console.log(`wrote ${path.relative(ROOT, OUT)} (${out.length} lines)`);
