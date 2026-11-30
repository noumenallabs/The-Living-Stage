export interface NavarasaEntry {
  id: string;
  index: number;
  name: { en: string; te: string };
  iast: string;
  sthayibhava: { en: string; te: string };
  deity: { en: string; te: string };
  hueName: { en: string; te: string };
  abhinayaCue: { en: string; te: string };
  traditionId: string;
  rgb: readonly [number, number, number];
  sourceRef: string;
}

export const NAVARASA_CATALOG: readonly NavarasaEntry[] = [
  {
    id: "shringara",
    index: 1,
    name: { en: "Shringara", te: "శృంగారం" },
    iast: "śṛṅgāra",
    sthayibhava: { en: "Rati (Love & Devotion)", te: "రతి (ప్రేమ, భక్తి)" },
    deity: { en: "Vishnu", te: "విష్ణువు" },
    hueName: { en: "Shyama (Deep Verdant)", te: "శ్యామ వర్ణం" },
    abhinayaCue: { en: "Softly widened eyes, gentle arch of brows, unhurried neck glides.", te: "మృదువైన కళ్ళు, కనుబొమ్మల సున్నిత విన్యాసం, లలిత గ్రీవ చలనం." },
    traditionId: "kuchipudi",
    rgb: [64, 118, 92],
    sourceRef: "Natya Shastra Ch. 6",
  },
  {
    id: "hasya",
    index: 2,
    name: { en: "Hasya", te: "హాస్యం" },
    iast: "hāsya",
    sthayibhava: { en: "Hasa (Mirth & Wit)", te: "హాసం (ఆనందం, చమత్కారం)" },
    deity: { en: "Pramathas", te: "ప్రమథ గణాలు" },
    hueName: { en: "Sita (Ivory White)", te: "శుక్ల వర్ణం" },
    abhinayaCue: { en: "Bright dancing glances, lifted cheeks, playful shoulder tilt.", te: "ఉల్లాసమైన చూపులు, వికసించిన కపోలాలు, సరసమైన భుజ చలనం." },
    traditionId: "kuchipudi",
    rgb: [212, 198, 168],
    sourceRef: "Natya Shastra Ch. 6",
  },
  {
    id: "karuna",
    index: 3,
    name: { en: "Karuna", te: "కరుణ" },
    iast: "karuṇa",
    sthayibhava: { en: "Shoka (Compassion & Sorrow)", te: "శోకం (దయ, ఆర్తి)" },
    deity: { en: "Yama", te: "యముడు" },
    hueName: { en: "Kapota (Dove Grey)", te: "కపోత వర్ణం" },
    abhinayaCue: { en: "Downcast steady gaze, softened inner brows, quiet inward breath.", te: "కిందికి వాలిన చూపు, కదిలిన కనుబొమ్మలు, దీర్ఘ నిట్టూర్పు." },
    traditionId: "bharatanatyam",
    rgb: [122, 134, 152],
    sourceRef: "Natya Shastra Ch. 6",
  },
  {
    id: "raudra",
    index: 4,
    name: { en: "Raudra", te: "రౌద్రం" },
    iast: "raudra",
    sthayibhava: { en: "Krodha (Fury & Righteous Fire)", te: "క్రోధం (ఆగ్రహం)" },
    deity: { en: "Rudra", te: "రుద్రుడు" },
    hueName: { en: "Rakta (Crimson)", te: "రక్త వర్ణం" },
    abhinayaCue: { en: "Fixed dilated eyes, knitted brows, firm jaw and grounded stance.", te: "తీక్షణమైన విప్పారిన కళ్ళు, ముడిపడిన కనుబొమ్మలు, దృఢ భంగిమ." },
    traditionId: "kathakali",
    rgb: [168, 56, 44],
    sourceRef: "Natya Shastra Ch. 6",
  },
  {
    id: "veera",
    index: 5,
    name: { en: "Veera", te: "వీరం" },
    iast: "vīra",
    sthayibhava: { en: "Utsaha (Heroic Resolve)", te: "ఉత్సాహం (ధైర్యం)" },
    deity: { en: "Indra", te: "ఇంద్రుడు" },
    hueName: { en: "Gaura (Burnished Gold)", te: "గౌర స్వర్ణ వర్ణం" },
    abhinayaCue: { en: "Direct level gaze, uplifted sternum, poised Shikhara hand.", te: "నిటారైన దృష్టి, ఎత్తిన వక్షస్థలం, దృఢమైన శిఖర హస్తం." },
    traditionId: "kathak",
    rgb: [196, 155, 99],
    sourceRef: "Natya Shastra Ch. 6",
  },
  {
    id: "bhayanaka",
    index: 6,
    name: { en: "Bhayanaka", te: "భయానకం" },
    iast: "bhayānaka",
    sthayibhava: { en: "Bhaya (Awe & Fear)", te: "భయం (ఆందోళన)" },
    deity: { en: "Kala", te: "కాలుడు" },
    hueName: { en: "Krishna (Obsidian)", te: "కృష్ణ వర్ణం" },
    abhinayaCue: { en: "Darting side glances, recessed shoulders, trembling open palms.", te: "పక్కకు తిరిగే చూపులు, వెనుకకు తగ్గిన భుజాలు, కంపించే హస్తాలు." },
    traditionId: "kathakali",
    rgb: [58, 62, 82],
    sourceRef: "Natya Shastra Ch. 6",
  },
  {
    id: "bibhatsa",
    index: 7,
    name: { en: "Bibhatsa", te: "బీభత్సం" },
    iast: "bībhatsa",
    sthayibhava: { en: "Jugupsa (Aversion)", te: "జుగుప్స (విముఖత)" },
    deity: { en: "Mahakala", te: "మహాకాలుడు" },
    hueName: { en: "Nila (Deep Indigo)", te: "నీల వర్ణం" },
    abhinayaCue: { en: "Narrowed eyelids, averted chin, contracted nasal bridge.", te: "మూసుకున్న కనురెప్పలు, పక్కకు తిరిగిన ముఖం." },
    traditionId: "odissi",
    rgb: [57, 67, 94],
    sourceRef: "Natya Shastra Ch. 6",
  },
  {
    id: "adbhuta",
    index: 8,
    name: { en: "Adbhuta", te: "అద్భుతం" },
    iast: "adbhuta",
    sthayibhava: { en: "Vismaya (Wonder)", te: "విస్మయం (ఆశ్చర్యం)" },
    deity: { en: "Brahma", te: "బ్రహ్మ" },
    hueName: { en: "Pita (Saffron Yellow)", te: "పీత వర్ణం" },
    abhinayaCue: { en: "Raised brows, luminous still eyes, blooming Alapadma hands.", te: "పైకెత్తిన కనుబొమ్మలు, ప్రకాశవంతమైన చూపు, అలపద్మ హస్తాలు." },
    traditionId: "mohiniyattam",
    rgb: [216, 174, 88],
    sourceRef: "Natya Shastra Ch. 6",
  },
  {
    id: "shanta",
    index: 9,
    name: { en: "Shanta", te: "శాంతం" },
    iast: "śānta",
    sthayibhava: { en: "Shama / Tattvajnana (Equanimity)", te: "శమం / తత్త్వజ్ఞానం (ప్రశాంతత)" },
    deity: { en: "Sri-Narayana", te: "శ్రీ నారాయణుడు" },
    hueName: { en: "Kundendu (Jasmine-Moon White)", te: "కుందేందు ధవళ వర్ణం" },
    abhinayaCue: { en: "Half-closed tranquil gaze toward the nose tip, effortless stillness.", te: "అర్ధనిమీలిత ప్రశాంత నేత్రాలు, నిశ్చల స్థితి." },
    traditionId: "manipuri",
    rgb: [192, 202, 210],
    sourceRef: "Abhinavabharati; Sahityadarpana Ch. 3",
  },
];

export function getRasaByKey(key: string): NavarasaEntry | null {
  if (!/^[1-9]$/.test(key)) return null;
  return NAVARASA_CATALOG[Number(key) - 1] ?? null;
}

export function stepRasaIndex(currentIndex: number, delta: number): number {
  const len = NAVARASA_CATALOG.length;
  return ((currentIndex + delta) % len + len) % len;
}
