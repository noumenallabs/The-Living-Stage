// Stamps a deterministic build-hashed CACHE_NAME into out/sw.js after `next build`
// so returning visitors invalidate stale caches on every deploy without dirtying public/sw.js.
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";

const PLACEHOLDER = "__BUILD_HASH__";

function walkFiles(dir: string, baseDir: string): string[] {
  if (!fs.existsSync(dir)) return [];
  const results: string[] = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...walkFiles(full, baseDir));
    } else if (entry.isFile()) {
      results.push(path.relative(baseDir, full).replace(/\\/g, "/"));
    }
  }
  return results.sort();
}

export function computeBuildHash(outDir: string, swSource: string): string {
  const hash = crypto.createHash("sha256");
  hash.update(swSource);

  const staticDir = path.join(outDir, "_next", "static");
  for (const rel of walkFiles(staticDir, outDir)) {
    const stat = fs.statSync(path.join(outDir, rel));
    hash.update(`${rel}:${stat.size}\n`);
  }

  const searchIndexPath = path.join(outDir, "search-index.json");
  if (fs.existsSync(searchIndexPath)) {
    hash.update(fs.readFileSync(searchIndexPath));
  }

  return hash.digest("hex").slice(0, 12);
}

export function stampServiceWorker(swSource: string, buildHash: string): string {
  if (!swSource.includes(PLACEHOLDER)) {
    throw new Error(`Expected ${PLACEHOLDER} placeholder in public/sw.js`);
  }
  return swSource.replace(PLACEHOLDER, buildHash);
}

const isMain =
  typeof process.argv[1] === "string" && path.resolve(process.argv[1]) === path.resolve(import.meta.filename);

if (isMain) {
  const ROOT = path.resolve(import.meta.dirname, "..");
  const srcPath = path.join(ROOT, "public", "sw.js");
  const outDir = path.join(ROOT, "out");
  const outPath = path.join(outDir, "sw.js");

  const swSource = fs.readFileSync(srcPath, "utf8");
  const buildHash = computeBuildHash(outDir, swSource);
  const stamped = stampServiceWorker(swSource, buildHash);
  fs.writeFileSync(outPath, stamped, "utf8");
  console.log(`✓ service worker built (cache tls-${buildHash} -> out/sw.js)`);
}
