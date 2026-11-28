// Gate G3 lock (Spec v9 §8.2): only a commit signed by a registered publisher key
// may set "status": "published", or touch the reviewer registry or licences.
import { execSync } from "node:child_process";
import fs from "node:fs";

const base = process.env.GATE_BASE_REF;
if (!base) { console.error("✗ publish-guard: GATE_BASE_REF not set"); process.exit(1); }

const sh = (c: string) => execSync(c, { encoding: "utf8" }).trim();
const publishers: string[] = JSON.parse(fs.readFileSync("policy/publishers.json", "utf8")).map((k: string) => k.toUpperCase());
const LOCKED = [/^content\/reviewers\.json$/, /^content\/licences\.json$/, /^policy\//];
const errors: string[] = [];

for (const sha of sh(`git rev-list ${base}..HEAD`).split("\n").filter(Boolean)) {
  const files = sh(`git show --name-only --format= ${sha}`).split("\n").filter(Boolean);
  const diff = sh(`git show --format= -U0 ${sha} -- content`);
  const publishes = /^\+.*"status"\s*:\s*"published"/m.test(diff);
  const locked = files.some((f) => LOCKED.some((re) => re.test(f)));
  if (!publishes && !locked) continue;

  const [status, fpr] = sh(`git log -1 --format=%G?%n%GF ${sha}`).split("\n");
  const why = publishes ? "publishes content" : "touches a locked file";
  if (status !== "G") errors.push(`${sha.slice(0, 8)} ${why} but its signature is not valid (status ${status || "none"})`);
  else if (!publishers.includes((fpr ?? "").toUpperCase())) errors.push(`${sha.slice(0, 8)} ${why} but signer ${fpr} is not in policy/publishers.json`);
}

if (errors.length) {
  console.error("✗ publish-guard FAILED\n" + errors.map((e) => "  [G3] " + e).join("\n"));
  process.exit(1);
}
console.log("✓ publish-guard passed");
