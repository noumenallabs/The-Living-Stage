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
  theatreRepertoireLabel: string;
  theatreRightsToggle: string;
  theatreRightsRestore: string;
  theatrePercussionUnavailable: string;
  theatreSpeedLabel: string;
  theatreCaptionLabel: string;
  theatreCaptionOff: string;
  theatreNoteLabel: string;
  theatreKeysHint: string;
  theatreChaptersLabel: string;
  theatreTimelineLabel: string;
  layerLyric: string;
  layerMudra: string;
  layerRasa: string;
  layerTala: string;
  layerContext: string;
  layerAdavu: string;
  handLeft: string;
  handRight: string;
  handBoth: string;
  rasaSthayi: string;
  rasaVyabhichari: string;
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
  navAtlas: string;
  navSongbook: string;
  navLineage: string;
  navSearch: string;
  atlasTitle: string;
  atlasSubtitle: string;
  atlasCompareHeading: string;
  atlasTraditionCol: string;
  atlasRegionCol: string;
  atlasActionsCol: string;
  songbookTitle: string;
  songbookSubtitle: string;
  jumpToCue: string;
  lineageTitle: string;
  lineageSubtitle: string;
  lineageMastersHeading: string;
  searchTitle: string;
  searchSubtitle: string;
  licenceActive: string;
  licenceRevoked: string;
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
    theatreRepertoireLabel: "8 Classical Dance Performance Studies",
    theatreRightsToggle: "Rights Revocation",
    theatreRightsRestore: "Restore Media",
    theatrePercussionUnavailable:
      "No percussion preview for this tradition yet. A Carnatic or Hindustani drum would be the wrong instrument.",
    theatreSpeedLabel: "Spd",
    theatreCaptionLabel: "Cap",
    theatreCaptionOff: "Off",
    theatreNoteLabel: "Note",
    theatreKeysHint: "Keys: Space Play/Pause · ←/→ ±5s · C Captions",
    theatreChaptersLabel: "Performance Chapters",
    theatreTimelineLabel: "Acoustic Performance Timeline",
    layerLyric: "Lyric",
    layerMudra: "Mudra",
    layerRasa: "Rasa",
    layerTala: "Tala",
    layerContext: "Context",
    layerAdavu: "Adavu",
    handLeft: "Left Hand",
    handRight: "Right Hand",
    handBoth: "Both Hands",
    rasaSthayi: "Sthayibhava",
    rasaVyabhichari: "Vyabhichari",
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
    navAtlas: "Atlas",
    navSongbook: "Songbook",
    navLineage: "Lineage",
    navSearch: "Index",
    atlasTitle: "Survey-of-India Classical Dance Atlas",
    atlasSubtitle: "Explore all eight Sangeet Natak Akademi traditions by sacred geography and compare their dossiers side by side.",
    atlasCompareHeading: "Eight-Tradition Comparison Matrix",
    atlasTraditionCol: "Tradition",
    atlasRegionCol: "Region",
    atlasActionsCol: "Explore",
    songbookTitle: "Bilingual Repertoire & Songbook",
    songbookSubtitle: "Verified verses from all eight performance studies with direct cue links into the Screening Room.",
    jumpToCue: "Jump to Theatre Cue",
    lineageTitle: "Documented Masters & Oral Lineage",
    lineageSubtitle: "Recorded guru-shishya lineages with source-backed confidence badges across all eight traditions.",
    lineageMastersHeading: "Recorded Lineage Registry",
    searchTitle: "Bilingual Exhibition Index",
    searchSubtitle: "Direct directory across all eight traditions, sixteen mudras, nine rasas, and eight performance studies.",
    licenceActive: "Active Licence",
    licenceRevoked: "Revoked Licence",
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
    theatreRepertoireLabel: "ఎనిమిది శాస్త్రీయ నృత్య ప్రదర్శన అధ్యయనాలు",
    theatreRightsToggle: "హక్కుల ఉపసంహరణ",
    theatreRightsRestore: "మీడియా పునరుద్ధరించు",
    theatrePercussionUnavailable:
      "ఈ సంప్రదాయానికి ఇంకా తాళవాద్య నమూనా లేదు. కర్ణాటక లేదా హిందుస్తానీ వాద్యం ఇక్కడ తప్పు వాద్యం అవుతుంది.",
    theatreSpeedLabel: "వేగం",
    theatreCaptionLabel: "ఉపశీర్షిక",
    theatreCaptionOff: "ఆఫ్",
    theatreNoteLabel: "వ్యాఖ్యానం",
    theatreKeysHint: "కీలు: Space ప్రారంభం/నిలుపు · ←/→ ±5సె · C ఉపశీర్షికలు",
    theatreChaptersLabel: "ప్రదర్శన భాగాలు",
    theatreTimelineLabel: "శ్రవణ కాలరేఖ",
    layerLyric: "సాహిత్యం",
    layerMudra: "ముద్ర",
    layerRasa: "రసం",
    layerTala: "తాళం",
    layerContext: "సందర్భం",
    layerAdavu: "అడవు",
    handLeft: "ఎడమ చేయి",
    handRight: "కుడి చేయి",
    handBoth: "రెండు చేతులు",
    rasaSthayi: "స్థాయిభావం",
    rasaVyabhichari: "వ్యభిచారిభావం",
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
    navAtlas: "పటం",
    navSongbook: "సాహిత్యం",
    navLineage: "పరంపర",
    navSearch: "సూచిక",
    atlasTitle: "భారత శాస్త్రీయ నృత్య క్షేత్ర పటం",
    atlasSubtitle: "ఎనిమిది సంగీత నాటక అకాడమీ శాస్త్రీయ నృత్య సంప్రదాయాల భౌగోళిక మూలాలను, వివరాలను సరిపోల్చండి.",
    atlasCompareHeading: "ఎనిమిది సంప్రదాయాల తులనాత్మక పట్టిక",
    atlasTraditionCol: "సంప్రదాయం",
    atlasRegionCol: "ప్రాంతం",
    atlasActionsCol: "చూడండి",
    songbookTitle: "ద్విభాషా ప్రదర్శన సాహిత్య సంకలనం",
    songbookSubtitle: "ఎనిమిది ప్రదర్శన అధ్యయనాల పద్యాలను నేరుగా నాట్య శాల సమయ సూచనలతో పరిశీలించండి.",
    jumpToCue: "నాట్య శాల సూచనకు వెళ్ళండి",
    lineageTitle: "ప్రామాణిక గురు పరంపర",
    lineageSubtitle: "ఎనిమిది సంప్రదాయాల గురు-శిష్య పరంపరలు మరియు ఆధార స్థాయి సూచికలు.",
    lineageMastersHeading: "నమోదైన గురువుల పట్టిక",
    searchTitle: "ద్విభాషా ప్రదర్శన సూచిక",
    searchSubtitle: "ఎనిమిది సంప్రదాయాలు, పదహారు ముద్రలు, తొమ్మిది రసాలు, ప్రదర్శన అధ్యయనాల సమగ్ర సూచిక.",
    licenceActive: "అనుమతి సక్రియం",
    licenceRevoked: "అనుమతి ఉపసంహరించబడింది",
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
