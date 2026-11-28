export const LOCALES = ["en", "te"] as const;
export type Locale = (typeof LOCALES)[number];

export interface UiStrings {
  siteTitle: string;
  siteTagline: string;
  skipToContent: string;
  navHome: string;
  navKuchipudi: string;
  navMudras: string;
  navNavarasa: string;
  navStudy: string;
  navArchive: string;
  localeToggleLabel: string;
  tanpuraLabel: string;
  motionLabel: string;
  motionReduced: string;
  motionActive: string;
  curtainSkip: string;
  curtainTitle: string;
  indiaMapLabel: string;
  heroEyebrow: string;
  heroTitle: string;
  heroSubtitle: string;
  heroCtaPrimary: string;
  heroCtaSecondary: string;
  conceptPlateCaption: string;
  actTwoEyebrow: string;
  actTwoTitle: string;
  actTwoHint: string;
  actThreeEyebrow: string;
  actThreeTitle: string;
  actThreeCta: string;
  actFourEyebrow: string;
  actFourTitle: string;
  actFourCta: string;
  actFiveEyebrow: string;
  actFiveTitle: string;
  talaPlay: string;
  talaPause: string;
  talaStrikeHint: string;
  bpmLabel: string;
  samLabel: string;
  khaliLabel: string;
  taliLabel: string;
  studyPlay: string;
  studyPause: string;
  studyStepForward: string;
  studyStepBack: string;
  studyRevokedTitle: string;
  studyRevokedBody: string;
  studyTranscriptHeading: string;
  studyCuesHeading: string;
  studySourcesHeading: string;
  mudraAll: string;
  mudraAsamyuta: string;
  mudraSamyuta: string;
  navarasaTitle: string;
  navarasaHint: string;
  sthayibhavaLabel: string;
  deityLabel: string;
  abhinayaLabel: string;
  openTradition: string;
  archiveTitle: string;
  archiveLicences: string;
  archiveSources: string;
  archiveCorrections: string;
  dossierOverview: string;
  dossierTexts: string;
  dossierInstruments: string;
  dossierRepertoire: string;
  dossierLineage: string;
  dossierSources: string;
  statusDraft: string;
  statusPublished: string;
  footerColophon: string;
}

const DICTIONARIES: Record<Locale, UiStrings> = {
  en: {
    siteTitle: "The Living Stage",
    siteTagline: "Indian Classical Dance Exhibition",
    skipToContent: "Skip to main content",
    navHome: "Stage",
    navKuchipudi: "Kuchipudi",
    navMudras: "Mudras",
    navNavarasa: "Navarasa",
    navStudy: "Theatre",
    navArchive: "Archive",
    localeToggleLabel: "తెలుగు",
    tanpuraLabel: "Tanpura",
    motionLabel: "Motion",
    motionReduced: "Motion: Calm",
    motionActive: "Motion: Full",
    curtainSkip: "Enter Stage",
    curtainTitle: "Yavanika",
    indiaMapLabel: "Survey-of-India Classical Dance Origins Map",
    heroEyebrow: "ACT I · PROSCENIUM",
    heroTitle: "Eight Living Classical Traditions",
    heroSubtitle: "A bilingual digital museum of gesture, rhythm, emotion, and verified lineage.",
    heroCtaPrimary: "Explore Kuchipudi",
    heroCtaSecondary: "Open Theatre Study",
    conceptPlateCaption: "Concept atmosphere plate",
    actTwoEyebrow: "ACT II · EIGHT WORLDS",
    actTwoTitle: "Sacred Geographies of Movement",
    actTwoHint: "Select any tradition to inspect its Survey-of-India origin and dossier.",
    actThreeEyebrow: "ACT III · HASTA ABHINAYA",
    actThreeTitle: "Mudra Constellation",
    actThreeCta: "Open 16-Hasta Studio",
    actFourEyebrow: "ACT IV · SCREENING ROOM",
    actFourTitle: "Annotated Performance Studies",
    actFourCta: "Enter Screening Room",
    actFiveEyebrow: "ACT V · CYMATIC LAYA",
    actFiveTitle: "Tala Mandala & Drone",
    talaPlay: "Start Cycle",
    talaPause: "Pause Cycle",
    talaStrikeHint: "Tap the brass ring to strike Sam or explore five classical talas.",
    bpmLabel: "Tempo (BPM)",
    samLabel: "Sam",
    khaliLabel: "Khali",
    taliLabel: "Tali",
    studyPlay: "Play Study",
    studyPause: "Pause Study",
    studyStepForward: "Next Cue",
    studyStepBack: "Prev Cue",
    studyRevokedTitle: "Media Playback Withdrawn",
    studyRevokedBody: "Rights for this recording have been revoked. Bilingual transcripts, cue notes, and citations remain archived below.",
    studyTranscriptHeading: "Bilingual Transcript",
    studyCuesHeading: "Active Moment Cues",
    studySourcesHeading: "Audited Sources",
    mudraAll: "All 16",
    mudraAsamyuta: "Asamyuta",
    mudraSamyuta: "Samyuta",
    navarasaTitle: "Navarasa — Nine Sacred Emotions",
    navarasaHint: "Use keys 1–9 or arrow keys to move across the nine rasas.",
    sthayibhavaLabel: "Sthayibhava",
    deityLabel: "Presiding Deity",
    abhinayaLabel: "Abhinaya Cue",
    openTradition: "Open Tradition Dossier",
    archiveTitle: "Archive, Rights & Provenance",
    archiveLicences: "Active & Revoked Licences",
    archiveSources: "Audited Source Registry",
    archiveCorrections: "Corrections Ledger",
    dossierOverview: "Overview",
    dossierTexts: "Canonical Treatises",
    dossierInstruments: "Musical Ensemble",
    dossierRepertoire: "Signature Repertoire",
    dossierLineage: "Documented Lineage",
    dossierSources: "Verified Citations",
    statusDraft: "Draft",
    statusPublished: "Published",
    footerColophon: "The Living Stage · Bilingual Museum Exhibition · Claims grounded in T1–T4 registries.",
  },
  te: {
    siteTitle: "ది లివింగ్ స్టేజ్",
    siteTagline: "భారతీయ శాస్త్రీయ నృత్య ప్రదర్శన",
    skipToContent: "ప్రధాన విషయానికి వెళ్ళండి",
    navHome: "వేదిక",
    navKuchipudi: "కూచిపూడి",
    navMudras: "ముద్రలు",
    navNavarasa: "నవరసాలు",
    navStudy: "రంగస్థలం",
    navArchive: "ఆర్కైవ్",
    localeToggleLabel: "English",
    tanpuraLabel: "తంబురా",
    motionLabel: "చలనం",
    motionReduced: "చలనం: నిశ్చలం",
    motionActive: "చలనం: పూర్తి",
    curtainSkip: "వేదికపైకి రండి",
    curtainTitle: "యవనిక",
    indiaMapLabel: "భారత నాట్య క్షేత్రాల పటం",
    heroEyebrow: "అంకం I · రంగస్థలం",
    heroTitle: "ఎనిమిది శాస్త్రీయ నృత్య సంప్రదాయాలు",
    heroSubtitle: "ముద్రలు, తాళం, రసం, ప్రామాణిక పరంపరల ద్విభాషా ప్రదర్శనశాల.",
    heroCtaPrimary: "కూచిపూడి చూడండి",
    heroCtaSecondary: "ప్రదర్శన అధ్యయనం",
    conceptPlateCaption: "భావనాత్మక వాతావరణ చిత్రం",
    actTwoEyebrow: "అంకం II · ఎనిమిది లోకాలు",
    actTwoTitle: "భారత నాట్య క్షేత్రాలు",
    actTwoHint: "ప్రతి సంప్రదాయ మూల క్షేత్రాన్ని, వివరాలను పరిశీలించండి.",
    actThreeEyebrow: "అంకం III · హస్త అభినయం",
    actThreeTitle: "ముద్రా నక్షత్రమండలం",
    actThreeCta: "16 ముద్రల స్టూడియో",
    actFourEyebrow: "అంకం IV · నాట్య శాల",
    actFourTitle: "వ్యాఖ్యాన సహిత ప్రదర్శన అధ్యయనాలు",
    actFourCta: "నాట్య శాలలోకి వెళ్ళండి",
    actFiveEyebrow: "అంకం V · లయ మండలం",
    actFiveTitle: "తాళ మండలం & తంబురా",
    talaPlay: "తాళం ప్రారంభించు",
    talaPause: "తాళం నిలుపు",
    talaStrikeHint: "ఇత్తడి వలయాన్ని తాకి సమం వినిపించండి లేదా ఐదు తాళాలను పరిశీలించండి.",
    bpmLabel: "గతి (BPM)",
    samLabel: "సమం",
    khaliLabel: "ఖాలీ",
    taliLabel: "తాలి",
    studyPlay: "ప్రారంభించు",
    studyPause: "నిలుపు",
    studyStepForward: "తదుపరి సూచన",
    studyStepBack: "మునుపటి సూచన",
    studyRevokedTitle: "ప్రదర్శన మీడియా ఉపసంహరించబడింది",
    studyRevokedBody: "ఈ రికార్డింగ్ హక్కులు ఉపసంహరించబడ్డాయి. ద్విభాషా సాహిత్యం, సూచనలు, ఆధారాలు దిగువన అందుబాటులో ఉన్నాయి.",
    studyTranscriptHeading: "ద్విభాషా సాహిత్యం",
    studyCuesHeading: "ప్రస్తుత వ్యాఖ్యాన సూచనలు",
    studySourcesHeading: "ధృవీకరించిన ఆధారాలు",
    mudraAll: "మొత్తం 16",
    mudraAsamyuta: "అసంయుత",
    mudraSamyuta: "సంయుత",
    navarasaTitle: "నవరసాలు — తొమ్మిది పవిత్ర భావాలు",
    navarasaHint: "1–9 కీలు లేదా బాణం గుర్తులతో తొమ్మిది రసాలను చూడండి.",
    sthayibhavaLabel: "స్థాయిభావం",
    deityLabel: "అధిదేవత",
    abhinayaLabel: "అభినయ సూచన",
    openTradition: "సంప్రదాయ వివరాలు",
    archiveTitle: "ఆర్కైవ్, హక్కులు & ఆధారాలు",
    archiveLicences: "అనుమతులు & హక్కుల స్థితి",
    archiveSources: "ధృవీకరించిన గ్రంథాలు",
    archiveCorrections: "సవరణల పట్టిక",
    dossierOverview: "పరిచయం",
    dossierTexts: "మూల గ్రంథాలు",
    dossierInstruments: "సంగీత వాద్యాలు",
    dossierRepertoire: "ప్రధాన అంశాలు",
    dossierLineage: "గురు పరంపర",
    dossierSources: "ప్రామాణిక ఆధారాలు",
    statusDraft: "ముసాయిదా",
    statusPublished: "ప్రచురితం",
    footerColophon: "ది లివింగ్ స్టేజ్ · ద్విభాషా ప్రదర్శనశాల · T1–T4 ఆధారాలతో రూపొందించబడింది.",
  },
};

export function isValidLocale(value: string): value is Locale {
  return value === "en" || value === "te";
}

export function normalizeLocale(value: string | undefined): Locale {
  return value === "te" ? "te" : "en";
}

export function getStrings(locale: Locale): UiStrings {
  return DICTIONARIES[locale];
}
