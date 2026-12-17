// Spec v11 §10.4 speed budgets, as amended by docs/amendments/0004-speed-measurement.md. Exits 1 on any failure.
// Reads the Lighthouse results that `lhci collect` left in .lighthouseci/ (lighthouserc.json: mobile preset, applied
// "devtools" throttling, 3 runs per page) and checks the median of each page's runs:
//   LCP            ≤ lcpMs
//   CLS            ≤ cls
//   TBT            ≤ frameworkTbtMs + ownTbtMs (the empty Next.js page's own TBT, measured the same way, plus the museum's share)
//   first screen   ≤ firstScreenKb: bytes of every request that started before LCP. Lighthouse's own total also counts what
//                  loads after the first screen (the router's prefetch of other rooms, posters further down), which §10.4
//                  does not budget.
//   font files     ≤ fontFiles
import fs from "node:fs";
import path from "node:path";

type Budgets = {
  speed: {
    lcpMs: number;
    cls: number;
    frameworkTbtMs: number;
    ownTbtMs: number;
    firstScreenKb: number;
    fontFiles: number;
  };
};
type Request = { resourceType?: string; transferSize?: number; networkRequestTime?: number };
type Lhr = {
  finalDisplayedUrl: string;
  configSettings: { throttlingMethod: string; formFactor: string };
  audits: Record<string, { numericValue?: number; details?: { items?: Request[] } }>;
};

const DIR = path.resolve(process.argv[2] ?? ".lighthouseci");
const { speed: b } = JSON.parse(fs.readFileSync("policy/budgets.json", "utf8")) as Budgets;
const tbtCeiling = b.frameworkTbtMs + b.ownTbtMs;

const files = fs.existsSync(DIR) ? fs.readdirSync(DIR).filter((f) => /^lhr-.*\.json$/.test(f)) : [];
if (files.length === 0) {
  console.error(`✗ no Lighthouse results in ${DIR}; run \`lhci collect\` first`);
  process.exit(1);
}

const median = (xs: number[]) => xs.slice().sort((x, y) => x - y)[Math.floor((xs.length - 1) / 2)];
const runs = new Map<string, { lcp: number; cls: number; tbt: number; firstKb: number; fonts: number }[]>();
const errors: string[] = [];

for (const f of files) {
  const lhr = JSON.parse(fs.readFileSync(path.join(DIR, f), "utf8")) as Lhr;
  const page = new URL(lhr.finalDisplayedUrl).pathname;
  if (lhr.configSettings.throttlingMethod !== "devtools" || lhr.configSettings.formFactor !== "mobile") {
    errors.push(
      `${page}: measured with ${lhr.configSettings.throttlingMethod}/${lhr.configSettings.formFactor}, not devtools/mobile`,
    );
    continue;
  }
  const lcp = lhr.audits["largest-contentful-paint"].numericValue ?? Infinity;
  const requests = lhr.audits["network-requests"].details?.items ?? [];
  const firstBytes = requests
    .filter((r) => (r.networkRequestTime ?? Infinity) < lcp)
    .reduce((sum, r) => sum + (r.transferSize ?? 0), 0);
  const list = runs.get(page) ?? [];
  list.push({
    lcp,
    cls: lhr.audits["cumulative-layout-shift"].numericValue ?? Infinity,
    tbt: lhr.audits["total-blocking-time"].numericValue ?? Infinity,
    firstKb: firstBytes / 1024,
    fonts: requests.filter((r) => r.resourceType === "Font").length,
  });
  runs.set(page, list);
}

console.log(`page                              LCP ms   CLS     TBT ms  first screen KB  fonts   (median of runs)`);
for (const [page, list] of [...runs].sort(([a], [z]) => a.localeCompare(z))) {
  const m = {
    lcp: median(list.map((r) => r.lcp)),
    cls: median(list.map((r) => r.cls)),
    tbt: median(list.map((r) => r.tbt)),
    firstKb: median(list.map((r) => r.firstKb)),
    fonts: Math.max(...list.map((r) => r.fonts)),
  };
  console.log(
    `${page.padEnd(32)}  ${String(Math.round(m.lcp)).padStart(6)}   ${m.cls.toFixed(3)}   ${String(Math.round(m.tbt)).padStart(6)}  ${m.firstKb.toFixed(0).padStart(15)}  ${String(m.fonts).padStart(5)}   (${list.length})`,
  );
  if (m.lcp > b.lcpMs) errors.push(`${page}: LCP ${Math.round(m.lcp)} ms > ${b.lcpMs} ms`);
  if (m.cls > b.cls) errors.push(`${page}: CLS ${m.cls.toFixed(3)} > ${b.cls}`);
  if (m.tbt > tbtCeiling)
    errors.push(
      `${page}: TBT ${Math.round(m.tbt)} ms > ${tbtCeiling} ms (framework ${b.frameworkTbtMs} + own ${b.ownTbtMs})`,
    );
  if (m.firstKb > b.firstScreenKb)
    errors.push(`${page}: first screen ${m.firstKb.toFixed(0)} KB > ${b.firstScreenKb} KB`);
  if (m.fonts > b.fontFiles) errors.push(`${page}: ${m.fonts} font files > ${b.fontFiles}`);
}

if (errors.length > 0) {
  errors.forEach((e) => console.error(`✗ ${e}`));
  process.exit(1);
}
console.log(
  `✓ speed budgets met on ${runs.size} pages (LCP ≤ ${b.lcpMs} ms, CLS ≤ ${b.cls}, TBT ≤ ${tbtCeiling} ms, first screen ≤ ${b.firstScreenKb} KB, ≤ ${b.fontFiles} fonts)`,
);
