export type TalaId = "adi" | "rupaka" | "misra-chapu" | "khanda-chapu" | "teentaal";
export const TALA_IDS: readonly TalaId[] = ["adi", "rupaka", "misra-chapu", "khanda-chapu", "teentaal"];
export type BeatRole = "sam" | "tali" | "khali" | "beat";

export interface TalaRuntimeSpec {
  id: TalaId;
  name: { en: string; te: string };
  system: "carnatic" | "hindustani";
  systemLabel: { en: string; te: string };
  angaNotation: string;
  beats: number;
  angas: readonly number[];
  khaliIndices: readonly number[];
  bols: readonly string[];
  defaultBpm: number;
}

export const MIN_BPM = 36;
export const MAX_BPM = 220;

export const TALA_CONFIGS: Record<TalaId, TalaRuntimeSpec> = {
  adi: {
    id: "adi",
    name: { en: "Adi (8)", te: "ఆది (8)" },
    system: "carnatic",
    systemLabel: { en: "Carnatic · Mridangam", te: "కర్ణాటక · మృదంగం" },
    angaNotation: "I₄ O O · 4 + 2 + 2",
    beats: 8,
    angas: [4, 2, 2],
    khaliIndices: [],
    bols: ["Tham", "Ki", "Ta", "Thom", "Dhi", "Mi", "Nam", "Jhom"],
    defaultBpm: 92,
  },
  rupaka: {
    id: "rupaka",
    name: { en: "Rupaka (6)", te: "రూపక (6)" },
    system: "carnatic",
    systemLabel: { en: "Carnatic · Mridangam", te: "కర్ణాటక · మృదంగం" },
    angaNotation: "O I₄ · 2 + 4",
    beats: 6,
    angas: [2, 4],
    khaliIndices: [],
    bols: ["Tham", "Ka", "Dhi", "Mi", "Tha", "Jhom"],
    defaultBpm: 96,
  },
  "misra-chapu": {
    id: "misra-chapu",
    name: { en: "Misra Chapu (7)", te: "మిశ్ర చాపు (7)" },
    system: "carnatic",
    systemLabel: { en: "Carnatic · Mridangam", te: "కర్ణాటక · మృదంగం" },
    angaNotation: "3 + 2 + 2",
    beats: 7,
    angas: [3, 2, 2],
    khaliIndices: [],
    bols: ["Tha", "Ki", "Ta", "Tha", "Ka", "Dhi", "Mi"],
    defaultBpm: 108,
  },
  "khanda-chapu": {
    id: "khanda-chapu",
    name: { en: "Khanda Chapu (5)", te: "ఖండ చాపు (5)" },
    system: "carnatic",
    systemLabel: { en: "Carnatic · Mridangam", te: "కర్ణాటక · మృదంగం" },
    angaNotation: "2 + 3",
    beats: 5,
    angas: [2, 3],
    khaliIndices: [],
    bols: ["Tha", "Ka", "Tha", "Ki", "Ta"],
    defaultBpm: 112,
  },
  teentaal: {
    id: "teentaal",
    name: { en: "Teentaal (16)", te: "తీన్‌తాల్ (16)" },
    system: "hindustani",
    systemLabel: { en: "Hindustani · Tabla", te: "హిందుస్తానీ · తబలా" },
    angaNotation: "4 + 4 + 4 + 4 · Khali 9",
    beats: 16,
    angas: [4, 4, 4, 4],
    khaliIndices: [8],
    bols: [
      "Dha",
      "Dhin",
      "Dhin",
      "Dha",
      "Dha",
      "Dhin",
      "Dhin",
      "Dha",
      "Dha",
      "Tin",
      "Tin",
      "Ta",
      "Ta",
      "Dhin",
      "Dhin",
      "Dha",
    ],
    defaultBpm: 104,
  },
};

export function clampBpm(bpm: number): number {
  if (!Number.isFinite(bpm)) return 92;
  return Math.max(MIN_BPM, Math.min(MAX_BPM, Math.round(bpm)));
}

export function beatIntervalMs(bpm: number): number {
  return Math.round(60000 / clampBpm(bpm));
}

export function advanceBeat(current: number, totalBeats: number): number {
  if (totalBeats <= 0) return 0;
  return (current + 1) % totalBeats;
}

export function classifyBeat(spec: TalaRuntimeSpec, beatIndex: number): BeatRole {
  const idx = ((beatIndex % spec.beats) + spec.beats) % spec.beats;
  if (idx === 0) return "sam";
  if (spec.khaliIndices.includes(idx)) return "khali";
  let acc = 0;
  for (const anga of spec.angas) {
    if (idx === acc) return "tali";
    acc += anga;
  }
  return "beat";
}
