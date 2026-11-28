// Gate G8 (Spec v9 §2.2): every source URL and archive snapshot must answer 2xx.
import fs from "node:fs";

const sources: { id: string; url?: string; archivedAt?: string }[] = JSON.parse(fs.readFileSync("content/sources.json", "utf8"));
const urls = sources.flatMap((s) => [s.url, s.archivedAt].filter(Boolean).map((u) => ({ id: s.id, u: u! })));

async function check(u: string): Promise<number> {
  for (const method of ["HEAD", "GET"]) {
    try {
      const r = await fetch(u, { method, redirect: "follow", signal: AbortSignal.timeout(15000), headers: { "user-agent": "LivingStage-LinkCheck/1.0" } });
      if (r.ok || method === "GET") return r.status;
    } catch { if (method === "GET") return 0; }
  }
  return 0;
}

const results = [];
for (let i = 0; i < urls.length; i += 8) {
  results.push(...await Promise.all(urls.slice(i, i + 8).map(async (x) => ({ ...x, status: await check(x.u) }))));
}
const bad = results.filter((r) => r.status < 200 || r.status >= 300);
if (bad.length) {
  console.error("✗ link gate FAILED\n" + bad.map((b) => `  [G8] source ${b.id}: ${b.u} → ${b.status || "unreachable"}`).join("\n"));
  process.exit(1);
}
console.log(`✓ link gate G8 passed (${results.length} URLs)`);
