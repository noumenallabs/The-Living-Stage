// Spec v11 §6.1, §10.4 page checks on the static export in out/. Exits 1 on any failure.
// 1. Every page's first-load JavaScript (gzip) is at most the Next.js framework baseline plus the museum's own-code
//    allowance (policy/budgets.json; amendment docs/amendments/0003-js-budget.md). The largest own-code share is reported.
// 2. Every page exists in English and Telugu.
import fs from "node:fs";
import path from "node:path";
import zlib from "node:zlib";

const OUT = path.resolve(process.argv[2] ?? "out");
const { frameworkBaselineKb, ownCodeKb } = JSON.parse(fs.readFileSync("policy/budgets.json", "utf8")) as {
  frameworkBaselineKb: number;
  ownCodeKb: number;
};
const ceilingKb = frameworkBaselineKb + ownCodeKb;
const LOCALES = ["en", "te"];
const errors: string[] = [];
let largest = { route: "", ownKb: 0 };

const htmlFiles = (d: string): string[] =>
  fs
    .readdirSync(d, { withFileTypes: true })
    .flatMap((e) =>
      e.isDirectory() ? htmlFiles(path.join(d, e.name)) : e.name.endsWith(".html") ? [path.join(d, e.name)] : [],
    );
const toRoute = (f: string) =>
  "/" +
  path
    .relative(OUT, f)
    .replace(/\\/g, "/")
    .replace(/(\/)?index\.html$|\.html$/, "");
const gz = new Map<string, number>();
const size = (src: string) => {
  if (!gz.has(src)) {
    const f = path.join(OUT, src);
    gz.set(src, fs.existsSync(f) ? zlib.gzipSync(fs.readFileSync(f)).length : 0);
  }
  return gz.get(src)!;
};

const routes = new Set<string>();
for (const f of htmlFiles(OUT)) {
  const route = toRoute(f);
  if (route.startsWith("/_") || route === "/404") continue;
  routes.add(route);
  const html = fs.readFileSync(f, "utf8");
  const scripts = [...html.matchAll(/<script[^>]+src="([^"]+\.js)"/g)].map((m) => m[1]!);
  const kb = scripts.reduce((a, s) => a + size(s), 0) / 1024;
  const ownKb = kb - frameworkBaselineKb;
  if (ownKb > largest.ownKb) largest = { route, ownKb };
  if (kb > ceilingKb)
    errors.push(
      `${route}: ${kb.toFixed(1)} KB of JavaScript (gzip); ${ownKb.toFixed(1)} KB above the framework baseline, over the ${ownCodeKb} KB allowance`,
    );
}
for (const r of routes) {
  const m = r.match(/^\/(en|te)(\/.*)?$/);
  if (!m) continue;
  for (const other of LOCALES.filter((l) => l !== m[1])) {
    if (!routes.has(`/${other}${m[2] ?? ""}`))
      errors.push(`${r}: no /${other}${m[2] ?? ""} page (every page must exist in English and Telugu)`);
  }
}

if (errors.length) {
  console.error("✗ page check failed\n" + errors.map((e) => "  " + e).join("\n"));
  process.exit(1);
}
console.log(
  `✓ page check passed (${routes.size} pages, all in English and Telugu; largest own code ${largest.ownKb.toFixed(1)} of ${ownCodeKb} KB above the ${frameworkBaselineKb} KB framework baseline, on ${largest.route})`,
);
