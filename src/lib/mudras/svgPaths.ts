export interface MudraCalligraphy {
  path: string;
  constellation?: { x: number; y: number };
}

export const MUDRA_CALLIGRAPHY: Record<string, MudraCalligraphy> = {
  pataka: {
    path: "M34 84 V36 M44 82 V24 M54 82 V22 M64 84 V30 M24 68 C22 52 28 46 34 52",
    constellation: { x: 24, y: 38 },
  },
  tripataka: {
    path: "M34 84 V36 M44 82 V24 M54 82 V52 L60 60 M64 84 V30 M24 68 C22 52 28 46 34 52",
    constellation: { x: 74, y: 34 },
  },
  ardhapataka: {
    path: "M34 84 V34 M44 82 V24 M54 82 V56 M64 84 V60 M24 68 C22 54 28 48 34 54",
  },
  kartarimukha: {
    path: "M30 84 L38 26 M52 84 L62 24 M44 84 V60 M66 84 V64 M26 68 C30 56 38 56 44 62",
  },
  mayura: {
    path: "M34 84 V30 M44 82 V24 M54 82 C54 62 42 54 34 58 M64 84 V34 M26 66 C28 58 34 56 42 58",
    constellation: { x: 48, y: 26 },
  },
  ardhachandra: {
    path: "M38 84 V34 M48 82 V24 M58 82 V24 M68 84 V32 M22 58 C18 42 26 36 38 48",
  },
  arala: {
    path: "M34 84 V44 C34 32 42 30 44 38 M48 82 V24 M58 82 V26 M68 84 V34 M24 68 C24 56 30 52 34 56",
  },
  mushti: {
    path: "M32 82 C28 56 32 46 42 46 H62 C70 46 72 56 68 82 M34 56 H66 M30 66 C44 62 56 64 66 68",
  },
  shikhara: {
    path: "M34 82 C30 58 36 50 46 50 H64 C72 50 72 60 68 82 M28 62 V26 C28 20 36 20 36 28 V52",
  },
  kapittha: {
    path: "M36 82 C32 58 38 50 48 50 H64 C72 50 72 60 68 82 M28 54 C28 34 42 30 46 44",
  },
  katakamukha: {
    path: "M34 84 C34 60 40 48 48 48 C56 48 56 60 48 64 M56 82 V30 M66 84 V26",
    constellation: { x: 78, y: 64 },
  },
  suchi: {
    path: "M44 84 V20 M34 82 C32 62 36 54 44 54 M54 82 C54 58 60 54 66 56 C70 58 70 68 66 82",
  },
  alapadma: {
    path: "M48 86 L22 44 M48 86 L34 26 M48 86 L50 20 M48 86 L66 28 M48 86 L78 46",
    constellation: { x: 26, y: 66 },
  },
  hamsasya: {
    path: "M36 84 C32 62 36 46 44 46 C50 46 52 54 46 60 M54 82 V28 M62 82 V24 M70 84 V32",
  },
  anjali: {
    path: "M48 86 C34 74 28 54 34 28 C40 40 44 54 48 64 C52 54 56 40 62 28 C68 54 62 74 48 86 Z",
    constellation: { x: 52, y: 54 },
  },
  pushpaputa: {
    path: "M22 68 C26 42 38 34 48 48 C58 34 70 42 74 68 C64 82 32 82 22 68 Z",
  },
};
