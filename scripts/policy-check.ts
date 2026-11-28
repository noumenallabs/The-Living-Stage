// Gate G6 (Spec v9 §6.1, §6.3, §8.4). Repo-wide bans that lint configs don't cover.
import fs from "node:fs";
import path from "node:path";
import { execSync } from "node:child_process";

const ROOT = process.argv[2] ?? process.cwd();
const errors: string[] = [];
const fail = (where: string, msg: string) => errors.push(`[G6] ${where}: ${msg}`);
const readJson = (p: string) => JSON.parse(fs.readFileSync(path.join(ROOT, p), "utf8"));

const walk = (d: string): string[] => !fs.existsSync(d) ? [] : fs.readdirSync(d, { withFileTypes: true })
  .flatMap((e) => e.name === "node_modules" || e.name.startsWith(".") ? [] : e.isDirectory() ? walk(path.join(d, e.name)) : [path.join(d, e.name)]);

// 1. dependency allowlist
const pkg = readJson("package.json");
const allow = readJson("policy/deps-allowlist.json") as { dependencies: string[]; devDependencies: string[] };
for (const kind of ["dependencies", "devDependencies"] as const) {
  for (const dep of Object.keys(pkg[kind] ?? {})) {
    if (!allow[kind].includes(dep)) fail("package.json", `${kind} "${dep}" not in policy/deps-allowlist.json (needs an amendment)`);
  }
}

// 2. source bans
const islands = new Set<string>(readJson("policy/client-islands.json"));
const BANS: [RegExp, string, RegExp?][] = [
  [/!important/, "!important is banned"],
  [/data:(image|video|audio)\/[a-z0-9+.-]+;base64,/i, "base64 media in source"],
  [/addEventListener\(\s*["']wheel["']|onWheel=/, "wheel listeners banned (no scroll hijack)"],
  [/@ts-ignore|@ts-nocheck/, "@ts-ignore / @ts-nocheck banned"],
  [/eslint-disable(?![^\n]*#\d+)/, "eslint-disable without a linked issue (#123)"],
  [/\b(ls5|lst5|ew5|v8)-[a-z]/, "version-prefixed class names banned"],
  [/:\s*any\b|<any>|as any\b/, "`any` banned"],
  [/style=\{\{(?![^}]*--)/, "inline style banned except CSS custom properties"],
  [/#[0-9a-fA-F]{6}\b|#[0-9a-fA-F]{3}\b/, "raw hex colour outside globals.css", /globals\.css$/],
  [/from\s+["'][^"']*\.(png|jpe?g|webp|avif|mp4|webm|mp3|wav)["']/, "import media through the manifest loader, not directly"],
  // G13 motion tokens (§7A.2, §7A.4)
  [/cubic-bezier\(/, "raw easing — use var(--ease-*) or ease.* from src/styles/motion", /src[\\/]styles[\\/]motion\.(css|ts)$/],
  [/(transition|animation)[^;{}\n]*\b\d+(\.\d+)?m?s\b/, "raw duration — use var(--dur-*)", /src[\\/]styles[\\/]motion\.css$/],
  [/\b(duration|delay)\s*:\s*\d/, "raw WAAPI timing — use dur.* from src/styles/motion", /src[\\/]styles[\\/]motion\.ts$/],
  [/\beasing\s*:\s*["'`]/, "raw WAAPI easing — use ease.* from src/styles/motion", /src[\\/]styles[\\/]motion\.ts$/],
  [/transition\s*:\s*all\b|transition-property\s*:\s*all\b/, "transition: all is banned — name the properties"],
  [/(transition|transition-property|will-change)\s*:[^;{}\n]*\b(width|height|top|left|right|bottom|margin|padding|inset)\b/, "animating layout properties is banned — use transform / opacity / clip-path"],
];
for (const file of walk(path.join(ROOT, "src"))) {
  if (!/\.(tsx?|css)$/.test(file)) continue;
  const rel = path.relative(ROOT, file);
  const text = fs.readFileSync(file, "utf8");
  const lines = text.split("\n");
  for (const [re, msg, exempt] of BANS) {
    if (exempt?.test(rel)) continue;
    lines.forEach((l, i) => { if (re.test(l)) fail(`${rel}:${i + 1}`, msg); });
  }
  if (/\.css$/.test(file)) {
    for (const m of text.matchAll(/@keyframes\s+([\w-]+)\s*\{([\s\S]*?)\n\}/g)) {
      if (/\b(width|height|top|left|right|bottom|margin|padding|inset)\s*:/.test(m[2])) {
        fail(`${rel}:${text.slice(0, m.index).split("\n").length}`, `@keyframes ${m[1]} animates a layout property`);
      }
    }
  }
  if (rel.startsWith(path.join("src", "components")) && lines.length > 400) fail(rel, `${lines.length} lines > 400`);
  if (/^\s*["']use client["']/.test(text)) {
    const name = path.basename(file).replace(/\.tsx?$/, "");
    if (!islands.has(name)) fail(rel, `'use client' outside the island allowlist (${[...islands].join(", ")})`);
  }
  if (file.endsWith(".tsx")) {
    // prose literals > 60 chars in JSX text or string props (§2.3)
    const jsxText = />\s*([^<>{}\n]{61,})\s*</g;
    const strProp = /\b(?:title|alt|aria-label|placeholder|label)=["']([^"']{61,})["']/g;
    for (const re of [jsxText, strProp]) for (const m of text.matchAll(re)) {
      const ln = text.slice(0, m.index).split("\n").length;
      fail(`${rel}:${ln}`, "prose literal > 60 chars — move it into content/ as a claim or i18n string");
    }
  }
}

// 3. spec drift: SPEC.md changes need an amendment in the same diff
const base = process.env.GATE_BASE_REF;
if (base) {
  const changed = execSync(`git diff --name-only ${base}...HEAD`, { cwd: ROOT }).toString().split("\n").filter(Boolean);
  if (changed.includes("SPEC.md") && !changed.some((f) => /^docs\/amendments\/\d{4}-.+\.md$/.test(f))) {
    fail("SPEC.md", "changed without a docs/amendments/NNNN-*.md entry in the same PR");
  }
  for (const f of changed.filter((f) => f.startsWith("docs/amendments/"))) {
    const body = fs.existsSync(path.join(ROOT, f)) ? fs.readFileSync(path.join(ROOT, f), "utf8") : "";
    for (const h of ["## Rule", "## Reason", "## Gates affected"]) if (!body.includes(h)) fail(f, `amendment missing "${h}"`);
  }
}

if (errors.length) {
  console.error(`✗ policy gate FAILED — ${errors.length} violation(s)\n`);
  for (const e of errors) console.error("  " + e);
  process.exit(1);
}
console.log("✓ policy gate G6 passed");
