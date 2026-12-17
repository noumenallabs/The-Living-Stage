// Spec v11 §2, §4.2 nightly check. Every source URL must answer, and every embed must still be public
// and embeddable, so a room can fall back to a credit card with a link when one is not.
import fs from "node:fs";

const read = <T>(f: string, fallback: T): T =>
  fs.existsSync(f) ? (JSON.parse(fs.readFileSync(f, "utf8")) as T) : fallback;
const sources = read<{ id: string; url?: string; archivedAt?: string }[]>("content/sources.json", []);
const embeds = read<{ id: string; url: string }[]>("content/embeds.json", []);

async function status(u: string, methods = ["HEAD", "GET"]): Promise<number> {
  for (const method of methods) {
    try {
      const r = await fetch(u, {
        method,
        redirect: "follow",
        signal: AbortSignal.timeout(15000),
        headers: { "user-agent": "LivingStage-LinkCheck/1.0" },
      });
      if (r.ok || method === methods.at(-1)) return r.status;
    } catch {
      if (method === methods.at(-1)) return 0;
    }
  }
  return 0;
}
// oEmbed answers 401 when embedding is off and 404 when the video is private or removed.
const oembed = (u: string) =>
  /vimeo\.com/.test(u)
    ? `https://vimeo.com/api/oembed.json?url=${encodeURIComponent(u)}`
    : `https://www.youtube.com/oembed?format=json&url=${encodeURIComponent(u)}`;

const jobs = [
  ...sources.flatMap((s) =>
    [s.url, s.archivedAt]
      .filter((u): u is string => !!u)
      .map((u) => ({ what: `source ${s.id}`, u, check: () => status(u) })),
  ),
  ...embeds.map((e) => ({ what: `embed ${e.id}`, u: e.url, check: () => status(oembed(e.url), ["GET"]) })),
];
const results: { what: string; u: string; code: number }[] = [];
for (let i = 0; i < jobs.length; i += 8) {
  results.push(
    ...(await Promise.all(jobs.slice(i, i + 8).map(async (j) => ({ what: j.what, u: j.u, code: await j.check() })))),
  );
}
const bad = results.filter((r) => r.code < 200 || r.code >= 300);
if (bad.length) {
  console.error(
    "✗ link check failed\n" + bad.map((b) => `  ${b.what}: ${b.u} → ${b.code || "unreachable"}`).join("\n"),
  );
  process.exit(1);
}
console.log(`✓ link check passed (${results.length} URLs, ${embeds.length} embeds)`);
