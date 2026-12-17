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
  traditionName: { en: string; te: string };
  rgb: readonly [number, number, number];
  sourceRef: string;
}

// Facts and locators: docs/room-drafts/navarasa.facts.md (Natyashastra ch. 6, GRETIL text and Ghosh's translation;
// Sahityadarpana for shanta). The cues are the Natyashastra's own anubhava lists, not stage directions. RGB values are design choices.
export const NAVARASA_CATALOG: readonly NavarasaEntry[] = [
  {
    id: "shringara",
    index: 1,
    name: { en: "Shringara", te: "శృంగారం" },
    iast: "śṛṅgāra",
    sthayibhava: { en: "Rati (Love)", te: "రతి (ప్రేమ)" },
    deity: { en: "Vishnu", te: "విష్ణువు" },
    hueName: { en: "Shyama (Dusky)", te: "శ్యామ వర్ణం" },
    abhinayaCue: {
      en: "Clever play of the eyes and eyebrows, side glances, graceful movement of the limbs and sweet words; a serene face and smiling speech.",
      te: "కళ్ళు, కనుబొమ్మల చతుర కదలికలు, ఓరచూపులు, అవయవాల లలిత కదలికలు, మధుర వచనాలు; ప్రసన్నమైన ముఖం, చిరునవ్వుతో మాట.",
    },
    traditionId: "kuchipudi",
    traditionName: { en: "Kuchipudi", te: "కూచిపూడి" },
    rgb: [64, 118, 92],
    sourceRef: "Natyashastra 6.15, 6.17, 6.42–45, 6.48 and the prose on śṛṅgāra",
  },
  {
    id: "hasya",
    index: 2,
    name: { en: "Hasya", te: "హాస్యం" },
    iast: "hāsya",
    sthayibhava: { en: "Hasa (Mirth)", te: "హాసం (నవ్వు)" },
    deity: { en: "Pramathas", te: "ప్రమథ గణాలు" },
    hueName: { en: "Sita (White)", te: "శ్వేత వర్ణం" },
    abhinayaCue: {
      en: "Throbbing of the lips, nose and cheeks, eyes opened wide or narrowed, perspiration, colour in the face, holding the sides.",
      te: "పెదవులు, ముక్కు, చెంపలు అదరడం, కళ్ళు విప్పడం లేదా ముడుచుకోవడం, చెమట, ముఖంలో రంగు, పక్కలు పట్టుకోవడం.",
    },
    traditionId: "sattriya",
    traditionName: { en: "Sattriya", te: "సత్త్రీయ" },
    rgb: [212, 198, 168],
    sourceRef: "Natyashastra 6.15, 6.17, 6.42–45 and the prose on hāsya",
  },
  {
    id: "karuna",
    index: 3,
    name: { en: "Karuna", te: "కరుణ" },
    iast: "karuṇa",
    sthayibhava: { en: "Shoka (Sorrow)", te: "శోకం (దుఃఖం)" },
    deity: { en: "Yama", te: "యముడు" },
    hueName: { en: "Kapota (Pigeon Grey)", te: "కపోత వర్ణం" },
    abhinayaCue: {
      en: "Tears, lamentation, a dry mouth, change of colour, drooping limbs, sighing, loss of memory.",
      te: "కన్నీళ్లు, విలాపం, నోరు ఎండిపోవడం, ముఖం రంగు మారడం, అవయవాలు వాలిపోవడం, నిట్టూర్పులు, స్మృతి తప్పడం.",
    },
    traditionId: "bharatanatyam",
    traditionName: { en: "Bharatanatyam", te: "భరతనాట్యం" },
    rgb: [122, 134, 152],
    sourceRef: "Natyashastra 6.15, 6.17, 6.42–45, 6.63 and the prose on karuṇa",
  },
  {
    id: "raudra",
    index: 4,
    name: { en: "Raudra", te: "రౌద్రం" },
    iast: "raudra",
    sthayibhava: { en: "Krodha (Anger)", te: "క్రోధం (కోపం)" },
    deity: { en: "Rudra", te: "రుద్రుడు" },
    hueName: { en: "Rakta (Red)", te: "రక్త వర్ణం" },
    abhinayaCue: {
      en: "Red eyes, knitted eyebrows, biting the lips, twitching cheeks, pressing one hand with the other.",
      te: "ఎర్రబడిన కళ్ళు, ముడిపడిన కనుబొమ్మలు, పెదవులు కొరకడం, చెంపలు అదరడం, ఒక చేతిని మరొక చేతితో నలపడం.",
    },
    traditionId: "kathakali",
    traditionName: { en: "Kathakali", te: "కథాకళి" },
    rgb: [168, 56, 44],
    sourceRef: "Natyashastra 6.15, 6.17, 6.42–45 and the prose on raudra",
  },
  {
    id: "veera",
    index: 5,
    name: { en: "Veera", te: "వీరం" },
    iast: "vīra",
    sthayibhava: { en: "Utsaha (Energy)", te: "ఉత్సాహం" },
    deity: { en: "Mahendra (Indra)", te: "మహేంద్రుడు (ఇంద్రుడు)" },
    hueName: { en: "Gaura (Light Orange)", te: "గౌర వర్ణం" },
    abhinayaCue: {
      en: "Shown through qualities rather than the face: firmness, patience, heroism, generosity and skill; in the verse, steadfastness, valour, pride, energy and challenging words.",
      te: "ముఖ సూచనలు కాదు, గుణాల ద్వారా: స్థిరత్వం, ఓర్పు, శౌర్యం, త్యాగం, నేర్పు; శ్లోకంలో నిలకడ, పరాక్రమం, గర్వం, ఉత్సాహం, సవాలు విసిరే మాటలు.",
    },
    traditionId: "kathak",
    traditionName: { en: "Kathak", te: "కథక్" },
    rgb: [196, 155, 99],
    sourceRef: "Natyashastra 6.15, 6.17, 6.42–45, 6.68 and the prose on vīra",
  },
  {
    id: "bhayanaka",
    index: 6,
    name: { en: "Bhayanaka", te: "భయానకం" },
    iast: "bhayānaka",
    sthayibhava: { en: "Bhaya (Fear)", te: "భయం" },
    deity: { en: "Kala", te: "కాలుడు" },
    hueName: { en: "Krishna (Black)", te: "కృష్ణ వర్ణం" },
    abhinayaCue: {
      en: "Trembling hands and feet, restless eyes, hair standing on end, change of colour, a breaking voice; a dry mouth and a racing heart.",
      te: "చేతులు, కాళ్ళు వణకడం, చంచలమైన కళ్ళు, రోమాంచం, ముఖం రంగు మారడం, గొంతు మారడం; నోరు ఎండిపోవడం, గుండె దడ.",
    },
    traditionId: "kathakali",
    traditionName: { en: "Kathakali", te: "కథాకళి" },
    rgb: [58, 62, 82],
    sourceRef: "Natyashastra 6.15, 6.17, 6.42–45, 6.70, 6.72 and the prose on bhayānaka",
  },
  {
    id: "bibhatsa",
    index: 7,
    name: { en: "Bibhatsa", te: "బీభత్సం" },
    iast: "bībhatsa",
    sthayibhava: { en: "Jugupsa (Disgust)", te: "జుగుప్స (అసహ్యం)" },
    deity: { en: "Mahakala", te: "మహాకాలుడు" },
    hueName: { en: "Nila (Blue)", te: "నీల వర్ణం" },
    abhinayaCue: {
      en: "The whole body drawn in, the mouth puckered, spitting, shuddering; the eyes and face narrowed, the nose covered, the head bowed.",
      te: "శరీరమంతా ముడుచుకోవడం, నోరు వంకర పెట్టడం, ఉమ్మివేయడం, వణుకు; కళ్ళు, ముఖం ముడుచుకోవడం, ముక్కు మూసుకోవడం, తల వంచడం.",
    },
    traditionId: "odissi",
    traditionName: { en: "Odissi", te: "ఒడిస్సీ" },
    rgb: [57, 67, 94],
    sourceRef: "Natyashastra 6.15, 6.17, 6.42–45, 6.74 and the prose on bībhatsa",
  },
  {
    id: "adbhuta",
    index: 8,
    name: { en: "Adbhuta", te: "అద్భుతం" },
    iast: "adbhuta",
    sthayibhava: { en: "Vismaya (Astonishment)", te: "విస్మయం (ఆశ్చర్యం)" },
    deity: { en: "Brahma", te: "బ్రహ్మ" },
    hueName: { en: "Pita (Yellow)", te: "పీత వర్ణం" },
    abhinayaCue: {
      en: "Eyes opened wide, an unblinking gaze, hair standing on end, tears, perspiration, joy, words of praise, cries of wonder, waving the arms, face, cloth and fingers.",
      te: "కళ్ళు విశాలంగా తెరవడం, రెప్ప వేయని చూపు, రోమాంచం, కన్నీళ్లు, చెమట, ఆనందం, ప్రశంసా వచనాలు, ఆశ్చర్యపు అరుపులు, చేతులు, ముఖం, వస్త్రం, వేళ్ళు ఆడించడం.",
    },
    traditionId: "mohiniyattam",
    traditionName: { en: "Mohiniyattam", te: "మోహినియాట్టం" },
    rgb: [216, 174, 88],
    sourceRef: "Natyashastra 6.15, 6.17, 6.42–45, 6.76 and the prose on adbhuta",
  },
  {
    id: "shanta",
    index: 9,
    name: { en: "Shanta", te: "శాంతం" },
    iast: "śānta",
    sthayibhava: { en: "Shama (Calm)", te: "శమం (ప్రశాంతత)" },
    deity: { en: "Sri-Narayana (in the Sahityadarpana)", te: "శ్రీ నారాయణుడు (సాహిత్యదర్పణంలో)" },
    hueName: { en: "Kunda-indu (Jasmine and Moon White)", te: "కుందేందు ధవళ వర్ణం" },
    abhinayaCue: {
      en: "Restraint and observance (yama, niyama), reflection on the self, meditation, concentration, worship and compassion for all beings.",
      te: "యమ నియమాలు, ఆత్మచింతన, ధ్యానం, ధారణ, ఉపాసన, సర్వ ప్రాణుల పట్ల దయ.",
    },
    traditionId: "manipuri",
    traditionName: { en: "Manipuri", te: "మణిపురి" },
    rgb: [192, 202, 210],
    sourceRef:
      "A later, ninth rasa: Sahityadarpana 3.245–246; a bracketed passage in Natyashastra ch. 6 that not all manuscripts have; argued for by Abhinavagupta",
  },
];

export function getRasaByKey(key: string): NavarasaEntry | null {
  if (!/^[1-9]$/.test(key)) return null;
  return NAVARASA_CATALOG[Number(key) - 1] ?? null;
}

export function stepRasaIndex(currentIndex: number, delta: number): number {
  const len = NAVARASA_CATALOG.length;
  return (((currentIndex + delta) % len) + len) % len;
}
