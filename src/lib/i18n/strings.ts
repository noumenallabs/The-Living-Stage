export const LOCALES = ["en", "te"] as const;
export type Locale = (typeof LOCALES)[number];

export interface UiStrings {
  siteTitle: string;
  siteTagline: string;
  skipToContent: string;
  navHome: string;
  navForms: string;
  navMore: string;
  closeLabel: string;
  bpmDecrease: string;
  bpmIncrease: string;
  navKuchipudi: string;
  navMudras: string;
  navNavarasa: string;
  navStudy: string;
  embedPlay: string;
  embedWatchOnYouTube: string;
  embedPerformedBy: string;
  embedAccompanists: string;
  embedChannel: string;
  embedWatchFor: string;
  theatreIntro: string;
  kuchipudiShortLink: string;
  navArchive: string;
  localeToggleLabel: string;
  tanpuraLabel: string;
  synthMute: string;
  synthUnmute: string;
  synthNote: string;
  draftNotice: string;
  teMachineNotice: string;
  practitionerPending: string;
  sourceCitedAt: string;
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
  mudraAll: string;
  mudraAsamyuta: string;
  mudraSamyuta: string;
  navarasaTitle: string;
  navarasaHint: string;
  sthayibhavaLabel: string;
  deityLabel: string;
  openTradition: string;
  archiveTitle: string;
  archiveSources: string;
  archivePerformances: string;
  archiveCorrections: string;
  dossierOverview: string;
  dossierSources: string;
  footerColophon: string;
  footerExploreHeading: string;
  footerReferenceHeading: string;
  actRhythmLabel: string;
  actOneShort: string;
  actTwoShort: string;
  actThreeShort: string;
  actFourShort: string;
  actFiveShort: string;
  talaOptInHint: string;
  talaMutedHint: string;
  embedOptInHint: string;
  navAtlas: string;
  navSearch: string;
  searchTitle: string;
  searchPlaceholder: string;
  searchAllTypes: string;
  searchTypeTradition: string;
  searchTypeMudra: string;
  searchTypeTala: string;
  searchTypeRasa: string;
  searchTypePerformance: string;
  searchTypeSource: string;
  searchAllTiers: string;
  searchAllTraditions: string;
  searchResultsLabel: string;
  searchNoResults: string;
  searchClear: string;
  searchNoJsHint: string;
  atlasIdleHint: string;
  archiveFilterLabel: string;
  archiveFilterPlaceholder: string;
  mudraFilterPlaceholder: string;
  mudraShowingCount: string;
  atlasTitle: string;
  atlasSubtitle: string;
  navTala: string;
  talaRoomTitle: string;
  talaRoomIntro: string;
  talaExplainTitle: string;
  talaSamExplain: string;
  talaTaliExplain: string;
  talaKhaliExplain: string;
  talaRoomCta: string;
  footerMakingOf: string;
  makingOfTitle: string;
  notFoundTitle: string;
  notFoundBody: string;
  notFoundHome: string;
  correctionTitle: string;
  correctionIntro: string;
  correctionRoomLabel: string;
  correctionRoomOther: string;
  correctionAddressLabel: string;
  correctionWhatLabel: string;
  correctionSourceLabel: string;
  correctionSubmit: string;
  correctionOpenIssue: string;
  correctionIssueHelp: string;
  correctionNoJs: string;
  correctionWeek: string;
  correctionLastLabel: string;
  correctionNone: string;
  correctionMissing: string;
  islandLoadError: string;
  retryLabel: string;
  embedLoadError: string;
  embedReturnPoster: string;
  talaAudioUnsupported: string;
  talaCycleLoadError: string;
  shareLabel: string;
  shareCopied: string;
  shareFailed: string;
  themeLabel: string;
  themeSystem: string;
  themeLight: string;
  themeDark: string;
  navBack: string;
  displayAndLanguage: string;
  filtersLabel: string;
  filtersDone: string;
  audioStop: string;
  openTalaRoom: string;
  offlineTitle: string;
  offlineBody: string;
}

const DICTIONARIES: Record<Locale, UiStrings> = {
  en: {
    siteTitle: "The Living Stage",
    siteTagline: "Indian Classical Dance Exhibition",
    skipToContent: "Skip to main content",
    navHome: "Stage",
    navForms: "Forms",
    navMore: "More",
    closeLabel: "Close",
    bpmDecrease: "Decrease tempo",
    bpmIncrease: "Increase tempo",
    navKuchipudi: "Kuchipudi",
    navMudras: "Mudras",
    navNavarasa: "Navarasa",
    navStudy: "Theatre",
    embedPlay: "Play",
    embedWatchOnYouTube: "Watch on YouTube",
    embedPerformedBy: "Performed by",
    embedAccompanists: "Accompanists",
    embedChannel: "Channel",
    embedWatchFor: "What to watch for",
    theatreIntro:
      "One performance for each of the eight forms, from the dancer's or an institution's own channel. The player loads only when you press play.",
    kuchipudiShortLink: "Kuchipudi has its own room in the museum.",
    navArchive: "Archive",
    localeToggleLabel: "తెలుగు",
    tanpuraLabel: "Tanpura (synthesized)",
    synthMute: "Mute synthesized sound",
    synthUnmute: "Unmute synthesized sound",
    synthNote: "Synthesized in your browser, not a recording of musicians. It stops while a performance video plays.",
    draftNotice: "Draft: this room has not yet been checked by the museum's advisor.",
    teMachineNotice:
      "The Telugu version of this site is a machine-assisted draft. No Telugu reader has checked it yet.",
    practitionerPending: "Practitioner check pending",
    sourceCitedAt: "cited at",
    motionLabel: "Motion",
    motionReduced: "Motion: Calm",
    motionActive: "Motion: Full",
    curtainSkip: "Enter Stage",
    curtainTitle: "Yavanika",
    indiaMapLabel: "Map of where the eight forms come from",
    heroEyebrow: "ACT I · PROSCENIUM",
    heroTitle: "Eight Living Classical Traditions",
    heroSubtitle: "A bilingual museum of India's eight classical dance forms: gesture, rhythm and feeling.",
    heroCtaPrimary: "Explore Kuchipudi",
    heroCtaSecondary: "Enter the Theatre",
    conceptPlateCaption: "Concept atmosphere plate",
    actTwoEyebrow: "ACT II · EIGHT WORLDS",
    actTwoTitle: "Sacred Geographies of Movement",
    actTwoHint: "Choose a form to see where it comes from and open its room.",
    actThreeEyebrow: "ACT III · HASTA ABHINAYA",
    actThreeTitle: "Mudra Constellation",
    actThreeCta: "Open 16-Hasta Studio",
    actFourEyebrow: "ACT IV · SCREENING ROOM",
    actFourTitle: "Eight Performances",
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
    mudraAll: "All 16",
    mudraAsamyuta: "Asamyuta",
    mudraSamyuta: "Samyuta",
    navarasaTitle: "Navarasa — Nine Sacred Emotions",
    navarasaHint: "Use keys 1–9 or arrow keys to move across the nine rasas.",
    sthayibhavaLabel: "Sthayibhava",
    deityLabel: "Presiding Deity",
    openTradition: "Open Tradition Dossier",
    archiveTitle: "Archive, Rights & Provenance",
    archiveSources: "Sources",
    archivePerformances: "Performances",
    archiveCorrections: "Corrections Ledger",
    dossierOverview: "Overview",
    dossierSources: "Sources",
    footerColophon: "The Living Stage · A bilingual museum of India's classical dance · Sources listed on every page.",
    footerExploreHeading: "Exhibition Rooms",
    footerReferenceHeading: "Catalogue & Provenance",
    actRhythmLabel: "Five acts of the exhibition",
    actOneShort: "I · Stage",
    actTwoShort: "II · Worlds",
    actThreeShort: "III · Mudras",
    actFourShort: "IV · Theatre",
    actFiveShort: "V · Tala",
    talaOptInHint: "Audio is opt-in: press Start Cycle, Tanpura, or tap any beat to listen.",
    talaMutedHint: "Synthesized sound is muted. Press Mute synthesized sound again to restore audio.",
    embedOptInHint:
      "Privacy-enhanced YouTube player loads only when you press play and silences synthesized tala audio.",
    navAtlas: "Atlas",
    navSearch: "Search",
    searchTitle: "Search the Museum",
    searchPlaceholder: "Search traditions, mudras, talas, rasas, or sources...",
    searchAllTypes: "All",
    searchTypeTradition: "Traditions",
    searchTypeMudra: "Mudras",
    searchTypeTala: "Talas",
    searchTypeRasa: "Navarasa",
    searchTypePerformance: "Performances",
    searchTypeSource: "Sources",
    searchAllTiers: "All tiers",
    searchAllTraditions: "All traditions",
    searchResultsLabel: "results",
    searchNoResults: "No matching entries found.",
    searchClear: "Clear filters",
    searchNoJsHint: "Interactive search loads when JavaScript is enabled. You can browse every room directly below.",
    atlasIdleHint: "Hover or focus any tradition card to highlight its origin on the map.",
    archiveFilterLabel: "Filter sources",
    archiveFilterPlaceholder: "Filter by title, author, publisher...",
    mudraFilterPlaceholder: "Filter mudras by name, IAST, or meaning...",
    mudraShowingCount: "Showing",
    atlasTitle: "Atlas of the Eight Forms",
    atlasSubtitle: "Explore all eight Sangeet Natak Akademi traditions by sacred geography and open each dossier.",
    navTala: "Tala",
    talaRoomTitle: "Tala, the beat cycle",
    talaRoomIntro:
      "A tala is a cycle of beats that repeats. Each form keeps its own talas: Kathakali, Odissi, Manipuri and Sattriya count in their own, not in these. Below are four Carnatic talas, played on a synthesized mridangam, and the Hindustani teentaal, on a synthesized tabla. Press Start to hear a cycle, or tap the ring to strike a beat yourself.",
    talaExplainTitle: "Three marks in a cycle",
    talaSamExplain:
      "The first beat of the cycle, where the count returns to the start. It is the strongest point in the cycle.",
    talaTaliExplain:
      "A clapped beat. Groups of beats (anga, or vibhag in Hindustani) open with one, except where a group opens with an empty beat.",
    talaKhaliExplain:
      "An empty beat, marked by a wave of the hand instead of a clap. It belongs to Hindustani talas: teentaal has one, on its ninth beat.",
    talaRoomCta: "Open the tala room",
    footerMakingOf: "How this was made",
    makingOfTitle: "How this was made",
    notFoundTitle: "This room is not in the museum",
    notFoundBody: "The address may be out of date, or the page may have moved. The stage is still open.",
    notFoundHome: "Back to the stage",
    correctionTitle: "Report a correction or ask for removal",
    correctionIntro:
      "Tell us what is wrong, with a source if you have one. We check each report and fix the page, then record the date below.",
    correctionRoomLabel: "Room",
    correctionRoomOther: "Another page (give its address)",
    correctionAddressLabel: "Page address (optional)",
    correctionWhatLabel: "What is wrong, and what it should say",
    correctionSourceLabel: "Source (optional)",
    correctionSubmit: "Prepare the report",
    correctionOpenIssue: "Open the report on GitHub",
    correctionIssueHelp:
      "The report opens as a public issue on GitHub, pre-filled with what you wrote. Do not include anything personal.",
    correctionNoJs: "Report a correction on GitHub",
    correctionWeek: "A fix goes live within a week.",
    correctionLastLabel: "Last corrected",
    correctionNone: "No corrections yet",
    correctionMissing: "Please fill in the room and what is wrong.",
    islandLoadError: "This interactive exhibit could not load.",
    retryLabel: "Retry",
    embedLoadError: "The embedded player could not load. Watch it on YouTube or return to the poster.",
    embedReturnPoster: "Return to poster",
    talaAudioUnsupported: "Synthesized audio is unavailable in this browser. Visual beat pulses remain active.",
    talaCycleLoadError: "The rhythm cycle could not load. Please try again.",
    shareLabel: "Share",
    shareCopied: "Link copied",
    shareFailed: "Could not copy link",
    themeLabel: "Theme",
    themeSystem: "System",
    themeLight: "Light",
    themeDark: "Dark",
    navBack: "Back",
    displayAndLanguage: "Display & Language",
    filtersLabel: "Filters",
    filtersDone: "Done",
    audioStop: "Stop",
    openTalaRoom: "Open Tala",
    offlineTitle: "You are offline",
    offlineBody: "Cached exhibition rooms remain available. Reconnect to visit new rooms or play performance videos.",
  },
  te: {
    siteTitle: "ది లివింగ్ స్టేజ్",
    siteTagline: "భారతీయ శాస్త్రీయ నృత్య ప్రదర్శన",
    skipToContent: "ప్రధాన విషయానికి వెళ్ళండి",
    navHome: "వేదిక",
    navForms: "రూపాలు",
    navMore: "మరిన్ని",
    closeLabel: "మూసివేయి",
    bpmDecrease: "గతి తగ్గించు",
    bpmIncrease: "గతి పెంచు",
    navKuchipudi: "కూచిపూడి",
    navMudras: "ముద్రలు",
    navNavarasa: "నవరసాలు",
    navStudy: "రంగస్థలం",
    embedPlay: "ప్లే చేయండి",
    embedWatchOnYouTube: "యూట్యూబ్‌లో చూడండి",
    embedPerformedBy: "ప్రదర్శన",
    embedAccompanists: "సహవాద్యకారులు",
    embedChannel: "ఛానల్",
    embedWatchFor: "గమనించవలసినవి",
    theatreIntro: "ఎనిమిది నాట్య రూపాలలో ప్రతి దానికి ఒక ప్రదర్శన, నర్తకి లేదా సంస్థ స్వంత ఛానల్ నుండి. మీరు ప్లే నొక్కినప్పుడే ప్లేయర్ లోడ్ అవుతుంది.",
    kuchipudiShortLink: "మ్యూజియంలో కూచిపూడికి ప్రత్యేక గది ఉంది.",
    navArchive: "ఆర్కైవ్",
    localeToggleLabel: "English",
    tanpuraLabel: "తంబురా (సింథసైజ్డ్)",
    synthMute: "సింథసైజ్డ్ ధ్వనిని ఆపు",
    synthUnmute: "సింథసైజ్డ్ ధ్వనిని ప్రారంభించు",
    synthNote: "ఈ ధ్వని మీ బ్రౌజర్‌లో సింథసైజ్ చేయబడింది, కళాకారుల రికార్డింగ్ కాదు. ప్రదర్శన వీడియో ప్లే అవుతున్నప్పుడు ఇది ఆగిపోతుంది.",
    draftNotice: "ముసాయిదా: ఈ గదిని మ్యూజియం సలహాదారు ఇంకా పరిశీలించలేదు.",
    teMachineNotice: "ఈ సైట్‌లోని తెలుగు పాఠం యంత్ర సహాయంతో రాసిన ముసాయిదా. తెలుగు పాఠకులు ఎవరూ దీన్ని ఇంకా సరిచూడలేదు.",
    practitionerPending: "అభ్యాసకుల పరిశీలన పెండింగ్‌లో ఉంది",
    sourceCitedAt: "ఉదహరించిన చోటు",
    motionLabel: "చలనం",
    motionReduced: "చలనం: నిశ్చలం",
    motionActive: "చలనం: పూర్తి",
    curtainSkip: "వేదికపైకి రండి",
    curtainTitle: "యవనిక",
    indiaMapLabel: "ఎనిమిది నాట్య రూపాల జన్మస్థలాల పటం",
    heroEyebrow: "అంకం I · రంగస్థలం",
    heroTitle: "ఎనిమిది శాస్త్రీయ నృత్య సంప్రదాయాలు",
    heroSubtitle: "భారతదేశ ఎనిమిది శాస్త్రీయ నృత్య రూపాల ద్విభాషా ప్రదర్శనశాల: ముద్ర, తాళం, రసం.",
    heroCtaPrimary: "కూచిపూడి చూడండి",
    heroCtaSecondary: "నాట్య శాలలోకి వెళ్ళండి",
    conceptPlateCaption: "భావనాత్మక వాతావరణ చిత్రం",
    actTwoEyebrow: "అంకం II · ఎనిమిది లోకాలు",
    actTwoTitle: "భారత నాట్య క్షేత్రాలు",
    actTwoHint: "ఒక నాట్య రూపాన్ని ఎంచుకుని, అది ఎక్కడి నుండి వచ్చిందో చూసి, దాని గదిని తెరవండి.",
    actThreeEyebrow: "అంకం III · హస్త అభినయం",
    actThreeTitle: "ముద్రా నక్షత్రమండలం",
    actThreeCta: "16 ముద్రల స్టూడియో",
    actFourEyebrow: "అంకం IV · నాట్య శాల",
    actFourTitle: "ఎనిమిది ప్రదర్శనలు",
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
    mudraAll: "మొత్తం 16",
    mudraAsamyuta: "అసంయుత",
    mudraSamyuta: "సంయుత",
    navarasaTitle: "నవరసాలు — తొమ్మిది పవిత్ర భావాలు",
    navarasaHint: "1–9 కీలు లేదా బాణం గుర్తులతో తొమ్మిది రసాలను చూడండి.",
    sthayibhavaLabel: "స్థాయిభావం",
    deityLabel: "అధిదేవత",
    openTradition: "సంప్రదాయ వివరాలు",
    archiveTitle: "ఆర్కైవ్, హక్కులు & ఆధారాలు",
    archiveSources: "ఆధారాలు",
    archivePerformances: "ప్రదర్శనలు",
    archiveCorrections: "సవరణల పట్టిక",
    dossierOverview: "పరిచయం",
    dossierSources: "ఆధారాలు",
    footerColophon: "ది లివింగ్ స్టేజ్ · భారత శాస్త్రీయ నృత్యాల ద్విభాషా ప్రదర్శనశాల · ప్రతి పేజీలో ఆధారాలు ఇవ్వబడ్డాయి.",
    footerExploreHeading: "ప్రదర్శన గదులు",
    footerReferenceHeading: "సూచిక & ఆధారాలు",
    actRhythmLabel: "ప్రదర్శన ఐదు అంకాలు",
    actOneShort: "I · వేదిక",
    actTwoShort: "II · లోకాలు",
    actThreeShort: "III · ముద్రలు",
    actFourShort: "IV · నాట్య శాల",
    actFiveShort: "V · తాళం",
    talaOptInHint: "ధ్వని మీ అభీష్టానుసారం మాత్రమే: వినడానికి తాళం ప్రారంభించు, తంబురా లేదా ఏదైనా బీట్ నొక్కండి.",
    talaMutedHint: "సింథసైజ్డ్ ధ్వని నిశ్శబ్దంగా ఉంది. ధ్వనిని మళ్ళీ వినడానికి ఆపు బటన్ నొక్కండి.",
    embedOptInHint: "మీరు ప్లే నొక్కినప్పుడే యూట్యూబ్ ప్లేయర్ లోడ్ అవుతుంది మరియు సింథసైజ్డ్ తాళ ధ్వని ఆగిపోతుంది.",
    navAtlas: "పటం",
    navSearch: "శోధన",
    searchTitle: "మ్యూజియం శోధన",
    searchPlaceholder: "సంప్రదాయాలు, ముద్రలు, తాళాలు, రసాలు లేదా ఆధారాలు వెతకండి...",
    searchAllTypes: "అన్నీ",
    searchTypeTradition: "సంప్రదాయాలు",
    searchTypeMudra: "ముద్రలు",
    searchTypeTala: "తాళాలు",
    searchTypeRasa: "నవరసాలు",
    searchTypePerformance: "ప్రదర్శనలు",
    searchTypeSource: "ఆధారాలు",
    searchAllTiers: "అన్ని స్థాయిలు",
    searchAllTraditions: "అన్ని సంప్రదాయాలు",
    searchResultsLabel: "ఫలితాలు",
    searchNoResults: "సరిపోయే వివరాలు కనబడలేదు.",
    searchClear: "ఫిల్టర్లు తొలగించు",
    searchNoJsHint: "జావాస్క్రిప్ట్ ఉన్నప్పుడు శోధన పనిచేస్తుంది. మీరు కింది గదులను నేరుగా చూడవచ్చు.",
    atlasIdleHint: "పటంలో దాని జన్మస్థలాన్ని చూడటానికి ఏదైనా సంప్రదాయ కార్డుపైకి వెళ్ళండి.",
    archiveFilterLabel: "ఆధారాలను ఫిల్టర్ చేయండి",
    archiveFilterPlaceholder: "శీర్షిక, రచయిత లేదా ప్రచురణకర్తతో వెతకండి...",
    mudraFilterPlaceholder: "పేరు లేదా అర్థంతో ముద్రలను వెతకండి...",
    mudraShowingCount: "చూపిస్తున్నవి",
    atlasTitle: "ఎనిమిది నాట్య రూపాల అట్లాస్",
    atlasSubtitle: "ఎనిమిది సంగీత నాటక అకాడమీ శాస్త్రీయ నృత్య సంప్రదాయాల భౌగోళిక మూలాలను పరిశీలించి, ప్రతి సంప్రదాయ వివరాలను చూడండి.",
    navTala: "తాళం",
    talaRoomTitle: "తాళం: లయ చక్రం",
    talaRoomIntro:
      "తాళం అనేది మళ్లీ మళ్లీ వచ్చే బీట్ల చక్రం. ప్రతి నృత్య రూపానికి దాని సొంత తాళాలు ఉన్నాయి: కథకళి, ఒడిస్సీ, మణిపురి, సత్రియా వాటి సొంత తాళాలలో లెక్కిస్తాయి, ఇక్కడి తాళాలలో కాదు. కింద నాలుగు కర్ణాటక తాళాలు సింథసైజ్డ్ మృదంగంపై, హిందుస్తానీ తీన్‌తాల్ సింథసైజ్డ్ తబలాపై వినిపిస్తాయి. ఒక చక్రాన్ని వినడానికి ప్రారంభించు నొక్కండి, లేదా ఒక బీట్‌ను మీరే వినడానికి వలయాన్ని తాకండి.",
    talaExplainTitle: "చక్రంలో మూడు గుర్తులు",
    talaSamExplain: "చక్రంలో మొదటి బీట్; లెక్కింపు మళ్లీ ప్రారంభానికి వచ్చే చోటు. చక్రంలో అత్యంత బలమైన బిందువు ఇదే.",
    talaTaliExplain: "చప్పట్లతో వేసే బీట్. బీట్ సమూహాలు (అంగం, హిందుస్తానీలో విభాగ్) తాలితో మొదలవుతాయి, ఖాళీ బీట్‌తో మొదలయ్యే సమూహం తప్ప.",
    talaKhaliExplain: "ఖాళీ బీట్; చప్పట్లకు బదులు చేతిని ఊపడం ద్వారా సూచిస్తారు. ఇది హిందుస్తానీ తాళాలకు చెందినది: తీన్‌తాల్‌లో తొమ్మిదో బీట్‌లో ఇది ఉంటుంది.",
    talaRoomCta: "తాళ గదిని తెరవండి",
    footerMakingOf: "ఇది ఎలా రూపొందింది",
    makingOfTitle: "ఇది ఎలా రూపొందింది",
    notFoundTitle: "ఈ గది మ్యూజియంలో లేదు",
    notFoundBody: "చిరునామా పాతది కావచ్చు, లేదా పేజీ మరో చోటికి మారి ఉండవచ్చు. వేదిక ఇంకా తెరిచే ఉంది.",
    notFoundHome: "వేదికకు తిరిగి వెళ్ళండి",
    correctionTitle: "సవరణ నివేదించండి లేదా తొలగింపు కోరండి",
    correctionIntro: "ఏది తప్పో చెప్పండి, మీ వద్ద ఆధారం ఉంటే దానితో. ప్రతి నివేదికను పరిశీలించి పేజీని సరిచేస్తాము, ఆ తేదీని కింద నమోదు చేస్తాము.",
    correctionRoomLabel: "గది",
    correctionRoomOther: "వేరొక పేజీ (దాని చిరునామా ఇవ్వండి)",
    correctionAddressLabel: "పేజీ చిరునామా (ఐచ్ఛికం)",
    correctionWhatLabel: "ఏది తప్పు, అది ఏమని ఉండాలి",
    correctionSourceLabel: "ఆధారం (ఐచ్ఛికం)",
    correctionSubmit: "నివేదికను సిద్ధం చేయండి",
    correctionOpenIssue: "గిట్‌హబ్‌లో నివేదికను తెరవండి",
    correctionIssueHelp: "మీరు రాసినదితో నింపిన నివేదిక గిట్‌హబ్‌లో బహిరంగ సమస్యగా తెరుచుకుంటుంది. వ్యక్తిగత వివరాలు ఏవీ చేర్చవద్దు.",
    correctionNoJs: "గిట్‌హబ్‌లో సవరణను నివేదించండి",
    correctionWeek: "ఒక వారంలో సవరణ ప్రత్యక్షమవుతుంది.",
    correctionLastLabel: "చివరిగా సవరించిన తేదీ",
    correctionNone: "ఇంకా సవరణలు లేవు",
    correctionMissing: "దయచేసి గది, ఏది తప్పో నింపండి.",
    islandLoadError: "ఈ ఇంటరాక్టివ్ ప్రదర్శన లోడ్ కాలేదు.",
    retryLabel: "మళ్ళీ ప్రయత్నించండి",
    embedLoadError: "ఎంబెడ్ ప్లేయర్ లోడ్ కాలేదు. యూట్యూబ్‌లో చూడండి లేదా పోస్టర్‌కు తిరిగి వెళ్ళండి.",
    embedReturnPoster: "పోస్టర్‌కు తిరిగి వెళ్ళండి",
    talaAudioUnsupported: "ఈ బ్రౌజర్‌లో సింథసైజ్డ్ ధ్వని అందుబాటులో లేదు. దృశ్య బీట్ స్పందనలు కొనసాగుతాయి.",
    talaCycleLoadError: "తాళ చక్రం లోడ్ కాలేదు. దయచేసి మళ్ళీ ప్రయత్నించండి.",
    shareLabel: "పంచుకోండి",
    shareCopied: "లింక్ కాపీ అయింది",
    shareFailed: "లింక్ కాపీ కాలేదు",
    themeLabel: "థీమ్",
    themeSystem: "సిస్టమ్",
    themeLight: "వెలుగు",
    themeDark: "చీకటి",
    navBack: "వెనుకకు",
    displayAndLanguage: "ప్రదర్శన మరియు భాష",
    filtersLabel: "ఫిల్టర్లు",
    filtersDone: "పూర్తయింది",
    audioStop: "ఆపండి",
    openTalaRoom: "తాళం తెరవండి",
    offlineTitle: "మీరు ఆఫ్‌లైన్‌లో ఉన్నారు",
    offlineBody: "ఇప్పటికే చూసిన ప్రదర్శన గదులు అందుబాటులో ఉన్నాయి. కొత్త గదులు చూడటానికి లేదా ప్రదర్శన వీడియోలు ప్లే చేయడానికి మళ్ళీ కనెక్ట్ అవ్వండి.",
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

export function formatOpenTradition(locale: Locale, traditionName: string): string {
  return locale === "te" ? `${traditionName} సంప్రదాయ వివరాలు` : `Open ${traditionName} Dossier`;
}

export function pickStrings<K extends keyof UiStrings>(strings: UiStrings, keys: readonly K[]): Pick<UiStrings, K> {
  const out = {} as Pick<UiStrings, K>;
  for (const key of keys) {
    out[key] = strings[key];
  }
  return out;
}
