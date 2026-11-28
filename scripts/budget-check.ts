// Gate G7 (Spec v9 §6.2, §7): per-route first-load JS budget + locale parity, on the static export in out/.
import fs from "node:fs";
import path from "node:path";
import zlib from "node:zlib";

const OUT = path.resolve(process.argv[2] ?? "out");
const budgets: { pattern: string; kb: number }[] = JSON.parse(fs.readFileSync("policy/budgets.json", "utf8"));
const LOCALES = ["en", "te"];
const errors: string[] = [];

const htmlFiles = (d: string): string[] => fs.readdirSync(d, { withFileTypes: true })
  .flatMap((e) => e.isDirectory() ? htmlFiles(path.join(d, e.name)) : e.name.endsWith(".html") ? [path.join(d, e.name)] : []);
const toRoute = (f: string) => "/" + path.relative(OUT, f).replace(/\\/g, "/").replace(/(\/)?index\.html$|\.html$/, "");
const glob = (p: string) => new RegExp("^" + p.replace(/[.+^${}()|[\]\\]/g, "\\$&").replace(/\*/g, "[^/]+") + "$");
const gz = new Map<string, number>();
const size = (src: string) => {
  if (!gz.has(src)) { const f = path.join(OUT, src); gz.set(src, fs.existsSync(f) ? zlib.gzipSync(fs.readFileSync(f)).length : 0); }
  return gz.get(src)!;
};

const routes = new Set<string>();
for (const f of htmlFiles(OUT)) {
  const route = toRoute(f);
  if (route.startsWith("/_") || route === "/404") continue;
  routes.add(route);
  const html = fs.readFileSync(f, "utf8");
  const scripts = [...html.matchAll(/<script[^>]+src="([^"]+\.js)"/g)].map((m) => m[1]);
  const kb = scripts.reduce((a, s) => a + size(s), 0) / 1024;
  const b = budgets.find((x) => glob(x.pattern).test(route));
  if (!b) errors.push(`${route}: no budget in policy/budgets.json`);
  else if (kb > b.kb) errors.push(`${route}: ${kb.toFixed(1)} KB gz > budget ${b.kb} KB`);
}
for (const r of routes) {
  const m = r.match(/^\/(en|te)(\/.*)?$/);
  if (!m) continue;
  for (const other of LOCALES.filter((l) => l !== m[1])) {
    if (!routes.has(`/${other}${m[2] ?? ""}`)) errors.push(`${r}: missing /${other}${m[2] ?? ""} (locale parity)`);
  }
}

if (errors.length) { console.error("✗ budget gate FAILED\n" + errors.map((e) => "  [G7] " + e).join("\n")); process.exit(1); }
console.log(`✓ budget gate G7 passed (${routes.size} routes)`);
