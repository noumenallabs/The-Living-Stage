import type { UiStrings } from "@/lib/i18n/strings";

export const NAVARASA_KEYS = [
  "navarasaTitle",
  "sthayibhavaLabel",
  "deityLabel",
  "islandLoadError",
  "retryLabel",
  "shareLabel",
  "shareCopied",
  "shareFailed",
] as const;
export type NavarasaStrings = Pick<UiStrings, (typeof NAVARASA_KEYS)[number]>;

export const TOP_NAV_KEYS = [
  "siteTitle",
  "navHome",
  "navAtlas",
  "navMudras",
  "navNavarasa",
  "navStudy",
  "navTala",
  "navArchive",
  "navSearch",
  "navKuchipudi",
  "footerMakingOf",
  "navBack",
] as const;
export type TopNavStrings = Pick<UiStrings, (typeof TOP_NAV_KEYS)[number]>;

export const SEARCH_EXPLORER_KEYS = [
  "searchTitle",
  "searchPlaceholder",
  "searchAllTypes",
  "searchTypeTradition",
  "searchTypeMudra",
  "searchTypeTala",
  "searchTypeRasa",
  "searchTypePerformance",
  "searchTypeSource",
  "searchAllTiers",
  "searchAllTraditions",
  "searchResultsLabel",
  "searchNoResults",
  "searchClear",
  "filtersLabel",
  "filtersDone",
  "closeLabel",
] as const;
export type SearchExplorerStrings = Pick<UiStrings, (typeof SEARCH_EXPLORER_KEYS)[number]>;

export const EMBED_FACADE_KEYS = [
  "embedWatchFor",
  "embedOptInHint",
  "embedWatchOnYouTube",
  "embedReturnPoster",
  "embedLoadError",
] as const;
export type EmbedFacadeStrings = Pick<UiStrings, (typeof EMBED_FACADE_KEYS)[number]>;

export const LOCALE_SWITCH_KEYS = ["siteTitle", "localeToggleLabel", "motionReduced", "motionActive"] as const;
export type LocaleSwitchStrings = Pick<UiStrings, (typeof LOCALE_SWITCH_KEYS)[number]>;

export const THEME_SWITCH_KEYS = ["themeLabel", "themeSystem", "themeLight", "themeDark"] as const;
export type ThemeSwitchStrings = Pick<UiStrings, (typeof THEME_SWITCH_KEYS)[number]>;

export const MUDRA_FILTER_KEYS = [
  "mudraFilterPlaceholder",
  "mudraShowingCount",
  "mudraAll",
  "mudraAsamyuta",
  "mudraSamyuta",
  "searchResultsLabel",
  "searchNoResults",
  "searchClear",
  "filtersLabel",
  "filtersDone",
  "closeLabel",
] as const;
export type MudraFilterStrings = Pick<UiStrings, (typeof MUDRA_FILTER_KEYS)[number]>;

export const ARCHIVE_FILTER_KEYS = [
  "archiveFilterLabel",
  "archiveFilterPlaceholder",
  "searchAllTiers",
  "searchAllTraditions",
  "searchResultsLabel",
  "searchNoResults",
  "searchClear",
  "filtersLabel",
  "filtersDone",
  "closeLabel",
] as const;
export type ArchiveFilterStrings = Pick<UiStrings, (typeof ARCHIVE_FILTER_KEYS)[number]>;

export const TALA_MANDALA_KEYS = [
  "samLabel",
  "khaliLabel",
  "taliLabel",
  "talaStrikeHint",
  "actFiveTitle",
  "talaPlay",
  "talaPause",
  "tanpuraLabel",
  "synthMute",
  "bpmLabel",
  "bpmDecrease",
  "bpmIncrease",
  "synthNote",
  "talaOptInHint",
  "talaMutedHint",
  "islandLoadError",
  "retryLabel",
  "talaAudioUnsupported",
  "talaCycleLoadError",
  "shareLabel",
  "shareCopied",
  "shareFailed",
] as const;
export type TalaMandalaStrings = Pick<UiStrings, (typeof TALA_MANDALA_KEYS)[number]>;

export const MOBILE_DOCK_KEYS = [
  "siteTitle",
  "siteTagline",
  "navHome",
  "navForms",
  "navStudy",
  "navTala",
  "navMore",
  "navKuchipudi",
  "navMudras",
  "navNavarasa",
  "navAtlas",
  "navArchive",
  "navSearch",
  "footerMakingOf",
  "closeLabel",
  "displayAndLanguage",
  "themeLabel",
  "themeSystem",
  "themeLight",
  "themeDark",
  "motionReduced",
  "motionActive",
  "localeToggleLabel",
  "tanpuraLabel",
  "audioStop",
  "openTalaRoom",
] as const;
export type MobileDockStrings = Pick<UiStrings, (typeof MOBILE_DOCK_KEYS)[number]>;

export const AUDIO_MINI_BAR_KEYS = ["tanpuraLabel", "audioStop", "openTalaRoom"] as const;
export type AudioMiniBarStrings = Pick<UiStrings, (typeof AUDIO_MINI_BAR_KEYS)[number]>;

export const CORRECTION_FORM_KEYS = [
  "correctionMissing",
  "correctionRoomOther",
  "correctionRoomLabel",
  "correctionAddressLabel",
  "correctionWhatLabel",
  "correctionSourceLabel",
  "correctionSubmit",
  "correctionIssueHelp",
  "correctionOpenIssue",
  "correctionNoJs",
] as const;
export type CorrectionFormStrings = Pick<UiStrings, (typeof CORRECTION_FORM_KEYS)[number]>;
