// Builds public/search-index.json from all museum content sources (traditions, mudras, talas, navarasa,
// theatre embeds, and archive sources) with NFD-normalized Latin + IAST + English + Telugu searchable text.
import fs from "node:fs";
import path from "node:path";
import {
  loadAllEmbeds,
  loadAllMudras,
  loadAllRooms,
  loadAllSources,
  loadAllTalas,
  loadAllTraditions,
} from "../src/lib/content/loader.ts";
import { NAVARASA_CATALOG } from "../src/lib/navarasa/catalog.ts";

export type SearchEntryType =
  | "tradition"
  | "mudra"
  | "tala"
  | "rasa"
  | "performance"
  | "source";

export interface SearchIndexEntry {
  id: string;
  type: SearchEntryType;
  title: { en: string; te: string };
  subtitle: { en: string; te: string };
  href: string;
  traditions: string[];
  tier?: "T1" | "T2" | "T3" | "T4";
  searchText: string;
}

function normalizeSearch(parts: (string | undefined | null)[]): string {
  const raw = parts.filter(Boolean).join(" ");
  const ascii = raw.normalize("NFD").replace(/[\u0300-\u036f]/g, "");
  return `${raw} ${ascii}`.toLowerCase().replace(/\s+/g, " ").trim();
}

export function buildSearchIndex(): SearchIndexEntry[] {
  const traditions = loadAllTraditions();
  const rooms = loadAllRooms();
  const mudras = loadAllMudras();
  const talas = loadAllTalas();
  const embeds = loadAllEmbeds();
  const sources = loadAllSources();

  const roomMap = new Map(rooms.map((r) => [r.id, r]));
  const traditionMap = new Map(traditions.map((t) => [t.id, t]));

  // Derive each source's citing traditions from rooms and mudras without changing content/sources.json.
  const sourceTraditions = new Map<string, Set<string>>();
  const addSourceTradition = (sourceId: string, tradId: string) => {
    let set = sourceTraditions.get(sourceId);
    if (!set) {
      set = new Set<string>();
      sourceTraditions.set(sourceId, set);
    }
    set.add(tradId);
  };
  for (const room of rooms) {
    for (const section of room.sections) {
      for (const p of section.paragraphs) {
        for (const ref of p.sources) {
          addSourceTradition(ref.sourceId, room.id);
        }
      }
    }
  }
  const mudraCitedSources = new Set<string>();
  for (const mudra of mudras) {
    for (const ref of mudra.sources) {
      mudraCitedSources.add(ref.sourceId);
    }
  }

  const entries: SearchIndexEntry[] = [];

  for (const t of traditions) {
    const room = roomMap.get(t.id);
    const roomParagraphs = room
      ? room.sections.flatMap((s) => s.paragraphs.flatMap((p) => [p.text.en, p.text.te]))
      : [];
    entries.push({
      id: `tradition-${t.id}`,
      type: "tradition",
      title: { en: t.name.en, te: t.name.te || t.name.en },
      subtitle: { en: t.region.en, te: t.region.te || t.region.en },
      href: `/traditions/${t.id}/`,
      traditions: [t.id],
      searchText: normalizeSearch([
        t.id,
        t.name.en,
        t.name.te,
        t.region.en,
        t.region.te,
        ...roomParagraphs,
      ]),
    });
  }

  for (const m of mudras) {
    entries.push({
      id: `mudra-${m.id}`,
      type: "mudra",
      title: { en: m.name.en, te: m.name.te || m.name.en },
      subtitle: {
        en: `${m.iast} · ${m.adRef}`,
        te: `${m.iast} · ${m.adRef}`,
      },
      href: `/mudras/#mudra-${m.id}`,
      traditions: [],
      searchText: normalizeSearch([
        m.id,
        m.name.en,
        m.name.te,
        m.iast,
        m.class,
        m.adRef,
        m.meaning.en,
        m.meaning.te,
      ]),
    });
  }

  for (const tala of talas) {
    entries.push({
      id: `tala-${tala.id}`,
      type: "tala",
      title: { en: tala.name.en, te: tala.name.te || tala.name.en },
      subtitle: {
        en: `${tala.system} · ${tala.beats} beats (${tala.angas.join(" + ")})`,
        te: `${tala.system} · ${tala.beats} (${tala.angas.join(" + ")})`,
      },
      href: "/tala/",
      traditions: [],
      searchText: normalizeSearch([
        tala.id,
        tala.name.en,
        tala.name.te,
        tala.system,
        String(tala.beats),
        tala.angas.join("+"),
      ]),
    });
  }

  for (const rasa of NAVARASA_CATALOG) {
    entries.push({
      id: `rasa-${rasa.id}`,
      type: "rasa",
      title: { en: rasa.name.en, te: rasa.name.te },
      subtitle: {
        en: `${rasa.iast} · ${rasa.sthayibhava.en}`,
        te: `${rasa.iast} · ${rasa.sthayibhava.te}`,
      },
      href: "/navarasa/",
      traditions: [rasa.traditionId],
      searchText: normalizeSearch([
        rasa.id,
        rasa.name.en,
        rasa.name.te,
        rasa.iast,
        rasa.sthayibhava.en,
        rasa.sthayibhava.te,
        rasa.deity.en,
        rasa.deity.te,
        rasa.abhinayaCue.en,
        rasa.abhinayaCue.te,
        rasa.traditionId,
        rasa.traditionName.en,
        rasa.traditionName.te,
      ]),
    });
  }

  for (const embed of embeds) {
    const tr = traditionMap.get(embed.tradition);
    const watchNotes = embed.watchFor.flatMap((w) => [w.note.en, w.note.te]);
    entries.push({
      id: `performance-${embed.id}`,
      type: "performance",
      title: { en: embed.item.en, te: embed.item.te || embed.item.en },
      subtitle: {
        en: `${tr?.name.en ?? embed.tradition} · ${embed.dancer}`,
        te: `${tr?.name.te ?? embed.tradition} · ${embed.dancer}`,
      },
      href: `/theatre/#perf-${embed.tradition}`,
      traditions: [embed.tradition],
      searchText: normalizeSearch([
        embed.id,
        embed.tradition,
        tr?.name.en,
        tr?.name.te,
        embed.item.en,
        embed.item.te,
        embed.dancer,
        embed.channel,
        embed.summary?.en,
        embed.summary?.te,
        ...(embed.accompanists ?? []),
        ...watchNotes,
      ]),
    });
  }

  for (const src of sources) {
    const citing = [...(sourceTraditions.get(src.id) ?? [])].sort();
    const meta = [src.tier, src.author, src.publisher, src.year ? String(src.year) : undefined]
      .filter(Boolean)
      .join(" · ");
    entries.push({
      id: `source-${src.id}`,
      type: "source",
      title: { en: src.title, te: src.title },
      subtitle: { en: meta, te: meta },
      href: "/archive/",
      traditions: citing,
      tier: src.tier,
      searchText: normalizeSearch([
        src.id,
        src.title,
        src.author,
        src.publisher,
        src.year ? String(src.year) : "",
        src.tier,
        ...citing,
        mudraCitedSources.has(src.id) ? "mudra hasta abhinaya" : "",
      ]),
    });
  }

  return entries;
}

const isMain =
  typeof process.argv[1] === "string" &&
  path.resolve(process.argv[1]) === path.resolve(import.meta.filename);

if (isMain) {
  const ROOT = path.resolve(import.meta.dirname, "..");
  const outPath = path.join(ROOT, "public", "search-index.json");
  const entries = buildSearchIndex();
  fs.mkdirSync(path.dirname(outPath), { recursive: true });
  fs.writeFileSync(outPath, JSON.stringify(entries), "utf8");
  console.log(`✓ search index built (${entries.length} entries -> public/search-index.json)`);
}
