# Visual and audio audit, 30 Nov 2026

Audited build: `main` at `745f746` ("feat(theatre,tala,routes): …"), static export served locally.

## Update, 15 Dec 2026: rebased onto spec v11

This branch was rebased onto `main` after spec v11 (#2) and the v11 checks (#3) merged.

- **Same accessibility fixes from both sides:** `main` fixed the same issues in `TheatreControls.tsx`, `NavarasaChamber.tsx` and `AnnotationRail.tsx`. I kept this branch's fixes and added `main`'s 44 px minimum width on the rail links. The unused `.theatre-cues` CSS from `main` is removed.
- **AI media plan withdrawn:** spec v11 §3.2 rules out AI-generated dancers, hands, mudras and costume anywhere. The AI prompt pack, draft amendment 0003 and the 15 AI mudra stills are removed. Mudras will be drawn illustrations, and the theatre will use embedded performances (spec v11 §3 and §4). The empty stage plate stays: it is a mood image with no person, which §3.3 allows.
- **Back under the 190 KB ceiling:** theatre and study pages were 190.9 KB against v11's 190 KB ceiling, and are now 189.4 KB. Three changes did it:
  - the theatre's drum engine now loads on first Play, as the home page's tala already does
  - the "Rights Revocation" demo toggle is removed (spec v11 §8)
  - the fake waveform is replaced by a plain progress track with chapter marks (spec v11 §8.1); dragging, keys, chapters and cue diamonds still work
- **Checks:** content, typecheck, ESLint, Stylelint, unit (36/36), pages (56 pages, none over the ceiling) and browser (284 passed, 0 failed, 94 skipped) all pass.

## Status after the fixes (WP-1 to WP-3)

Haiku implemented WP-1 (`120b3cd`), WP-2 (`0b5c98a`) and WP-3 (`9611b36`). Afterwards I reran the full route sweep, the audio and interaction scripts, the theatre accuracy script and all gates on a fresh build.

**Gates now:**

- Pass: content, policy, typecheck, ESLint, Stylelint, unit (36/36) and **G9: 254 passed, 0 failed** (was 36 failed).
- **G7:** fails only on the 5 routes with no budget entry (owner).
- **G3:** owner.

The sweep found no console errors, no horizontal overflow at 390 px, no broken images and no tap targets under 24 px on any of the 56 routes.

| Finding                                                                          | Status               | Evidence after the fix                                                                                                                                                                                                     |
| -------------------------------------------------------------------------------- | -------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| G9 failures (nested slider buttons, Navarasa `<dl>`, Act III radios, rail links) | **Fixed**            | G9 0 failed                                                                                                                                                                                                                |
| Opening curtain trapped in the top bar                                           | **Fixed**            | Curtain measures 1440 × 900 (was 1440 × 56)                                                                                                                                                                                |
| Theatre column overflowing on phones                                             | **Fixed**            | 0 overflow on all study pages at 390 px                                                                                                                                                                                    |
| Tala ring clipped at 360 px                                                      | **Fixed**            | Ring 312 px at 360 px                                                                                                                                                                                                      |
| Dock covering the footer                                                         | **Fixed**            | Last footer link ends at 668 px; dock starts at 793 px                                                                                                                                                                     |
| Wrong image sizes in `media.json`                                                | **Fixed**            | All 13 match the files                                                                                                                                                                                                     |
| Strokes don't match bols                                                         | **Fixed (synth)**    | Teentaal: bass on every Dha and Dhin, none on Tin and Ta, no manjira on tabla; counter within 12 ms of the sound                                                                                                           |
| Misra Chapu grouping, Rupaka notation                                            | **Fixed**            | 3 + 2 + 2 (claps 1, 4, 6), "O I₄"; unit-tested                                                                                                                                                                             |
| Tala starts late and skips Sam                                                   | **Fixed**            | First stroke is Sam, about 60 ms after the click (local)                                                                                                                                                                   |
| Tala timing jitter                                                               | **Fixed**            | Audio-clock scheduling; gaps 256–293 ms at 220 BPM (273 expected)                                                                                                                                                          |
| Ring keyboard activation, live region                                            | **Fixed**            | Enter advances one beat; polite live region announces the beat                                                                                                                                                             |
| Wrong drum on Odissi, Kathakali, Manipuri, Sattriya                              | **Fixed (silenced)** | No drum and a visible note on those 4. Carnatic voice on Kuchipudi, Bharatanatyam and Mohiniyattam; tabla on Kathak.                                                                                                       |
| Theatre drum ignores the timeline                                                | **Fixed**            | Beat is derived from the study time; seeking realigns it                                                                                                                                                                   |
| Drone too quiet, breaks in background tabs, node leak                            | **Fixed**            | Mean RMS 0.096 (≈ −20 dBFS, was 0.026); audio-clock plucks with 1.5 s look-ahead; bus disconnected after stop; pause after the kharaj pluck (1.6 s)                                                                        |
| Locale switch loses study, time and anchor                                       | **Fixed**            | `/en/theatre/?study=kathak&t=30000` → `/te/theatre/?study=kathak&t=30000`. The server-rendered href still lacks the query, and the click handler adds it.                                                                  |
| Same `<title>` on every page                                                     | **Fixed**            | Distinct titles; only `/kuchipudi` and `/traditions/kuchipudi` share one, as both are Kuchipudi                                                                                                                            |
| Romanised text tagged Telugu                                                     | **Fixed**            | `lang="und-Latn" translate="no"`                                                                                                                                                                                           |
| Navarasa tab semantics                                                           | **Fixed**            | Tabpanel, roving focus, arrow, Home and End keys; window listener removed                                                                                                                                                  |
| Navarasa links to the wrong rasa                                                 | **Fixed**            | Links only where a study has that rasa: Shringara → Bharatanatyam, Karuna → Mohiniyattam, Veera → Kathakali, Adbhuta → Kathak, Shanta → Manipuri. Hasya, Raudra, Bhayanaka and Bibhatsa have no study, so no theatre link. |
| Theatre starts at 0:14 and loops forever                                         | **Fixed**            | Starts at 0:00, stops at the end, Play restarts                                                                                                                                                                            |
| Slider keys, global key capture, key hint on phones                              | **Fixed**            | Home, End, PageUp and PageDown work; Space on a button no longer toggles playback; hint hidden under `(hover: none)`                                                                                                       |
| The Screening Room plays no recording                                            | **Owner**            | Needs licensed recordings; the wording ("Play Study", "waveform") is still unchanged                                                                                                                                       |
| AI figures, hands and costume; `pataka.jpg` shows the wrong mudra                | **Owner**            | Needs photography; `pataka.jpg` still in use                                                                                                                                                                               |
| Synthesised drums and tanpura aren't real instrument sounds                      | **Owner**            | Needs recorded stroke samples. Mapping table in `src/lib/tala/strokes.ts`, marked for percussionist review.                                                                                                                |
| Tala and bol data, percussion for the 4 silenced traditions                      | **Owner**            | Needs sources; Manipuri and Sattriya tala labels are Carnatic names                                                                                                                                                        |
| Telugu lyric translations, bilingual roles and composers                         | **Owner**            | Needs Telugu translators and a schema change                                                                                                                                                                               |
| Compound claims, Abhinaya Darpana locators, placeholder reviewer on `pataka`     | **Owner**            | Content review                                                                                                                                                                                                             |
| Budgets for 5 routes, publisher key, restricted-routes amendment                 | **Owner**            | Policy                                                                                                                                                                                                                     |

New things noticed in the re-check:

- **Home page JS is at 185.0 of 185 KB** (7 bytes of headroom). Any further client code on the home page will fail G7. The tala engine is now loaded on first use to stay under. Consider asking the owner to raise the home budget, or trimming the home bundle.
- **Telugu draft needs review:** the string `theatrePercussionUnavailable` is an AI draft (noted in `0b5c98a`).
- **Source lists on Telugu study pages** (publisher and title spans in the annotation rail) still inherit `lang="te"` for English bibliographic text. The archive page tags them `lang="en"` correctly. Small follow-up.
- **Drone start:** the first two plucks after pressing Tanpura come 0.6 s apart instead of 1.12 s. That is cosmetic.
- **Navarasa arrow keys** move from the selected tab, which with roving focus is also the focused tab. That is correct unless a tab is focused by mouse without being selected.
- **Commit attribution:** the three fix commits carry a "Claude Opus 5.5" co-author trailer although Haiku wrote them, because the brief specified that trailer.

## How this was tested

- **Every route:** all 56 routes (28 en, 28 te) loaded in Chromium at 390 × 844 (touch) and 1440 × 900, with full-page screenshots. For each page I collected:
  - console errors and failed requests
  - horizontal overflow and the elements causing it
  - broken images
  - content that stays hidden after scrolling
  - tap targets under 24 px
  - English text left on Telugu pages
  - internal links that point nowhere
  - whether the mobile dock covers the end of the page
- **Audio:** an analyser was tapped onto every `AudioContext` destination, so the numbers below are what a listener would hear, not what the code intends. Onset timing was measured from that signal.
- **Interactions:** real clicks, drags and key presses on:
  - the tanpura drone (top bar, theatre and Act V)
  - the tala mandala at 360, 390 and 1440 px
  - every theatre control, deep links, and client-side navigation into the theatre
  - Navarasa tabs, the mudra filters, the Act II and Act III hover states
  - the locale switch, the motion toggle and the opening curtain
- **Gates:** `gate:content`, `gate:policy`, `typecheck`, `test:unit`, `gate:budget`, `gate:browser` (G9), `lint` and `lint:css`.

Screenshots are in [`2026-11-30/`](2026-11-30/).

## Gate status on `745f746`

| Gate                                                         | Result                                                                                                       |
| ------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------ |
| G1–G5 content, G6 policy, typecheck, unit (27/27), stylelint | Pass                                                                                                         |
| ESLint                                                       | Pass. The only warning comes from a local, uncommitted Playwright config.                                    |
| **G7 budget**                                                | **Fail:** `/theatre`, `/atlas`, `/lineage`, `/search` and `/songbook` have no entry in `policy/budgets.json` |
| **G9 browser + axe**                                         | **Fail: 36 failed**, 218 passed, 82 skipped. This gate had 0 failures at `00733d5`.                          |
| G3 publish-guard                                             | Will fail in CI: the commit edits `policy/routes.json` and no publisher key is registered                    |

Measured JS weight of the new routes (gzipped, same method as the budget script):

| Route                                        | Weight                            |
| -------------------------------------------- | --------------------------------- |
| `/theatre`                                   | 189.5 KB                          |
| `/atlas`, `/lineage`, `/search`, `/songbook` | 181.1 KB each                     |
| `/` (for comparison)                         | 184.5 KB, against a 185 KB budget |

So the budget entries the owner would add could be 200 KB for `/*/theatre`, to match `/*/study/*`, and 185 KB for the other four. Changing `policy/budgets.json` is the owner's call.

G9 failures, grouped:

| Check                              | Routes                                 | Cause                                                                                               |
| ---------------------------------- | -------------------------------------- | --------------------------------------------------------------------------------------------------- |
| axe `nested-interactive` (serious) | `/theatre`, `/study/*`, all 6 projects | The overlap-diamond `<button>`s sit inside the `role="slider"` timeline (`TheatreControls.tsx:144`) |
| axe `definition-list` (serious)    | `/navarasa`, all 6 projects            | The link row is a `<div>` directly inside the `<dl>` (`NavarasaChamber.tsx:93`)                     |
| Touch targets ≥ 44 px              | `/` mobile                             | The Act III radio inputs `#act3-m-*` are `sr-only`, so their box is 1 px                            |
| Touch targets ≥ 44 px              | `/theatre`, `/study/*` mobile          | The inline rail links ("Pataka (Right Hand)", "Shringara") are 17–21 px tall                        |

---

## Accuracy: right sounds, right images, right data

The first pass asked whether things work. This pass asks whether what is shown and heard is correct for the tradition.

### Theatre tabs: display is accurate, percussion is not

A script opened every one of the 8 studies and stepped to every lyric and mudra window (`?study=<id>&t=<start+500>`). It compared the page against `content/studies/<id>.json`.

| Study         | Tab, title, image, raga and tala label | Captions and mudra inset at every cue | Drum heard                                   | Drum that accompanies this tradition               |
| ------------- | -------------------------------------- | ------------------------------------- | -------------------------------------------- | -------------------------------------------------- |
| Kuchipudi     | Correct                                | Correct                               | Mridangam voice                              | Mridangam: right family                            |
| Bharatanatyam | Correct                                | Correct                               | Mridangam voice                              | Mridangam: right family                            |
| Kathak        | Correct                                | Correct                               | Tabla voice                                  | Tabla (or pakhawaj): right family                  |
| Mohiniyattam  | Correct                                | Correct                               | Mridangam voice                              | Mridangam (plus edakka, Sopanam style): acceptable |
| **Odissi**    | Correct                                | Correct                               | **Mridangam voice, Carnatic 3-count Rupaka** | Mardala, with Odissi talas                         |
| **Kathakali** | Correct                                | Correct                               | **Mridangam voice**                          | Chenda and maddalam                                |
| **Manipuri**  | Correct                                | Correct                               | **Mridangam voice, Carnatic Misra Chapu**    | Pung, with Manipuri talas                          |
| **Sattriya**  | Correct                                | Correct                               | **Mridangam voice, Carnatic Khanda Chapu**   | Khol, with Sattriya talas                          |

The drum was identified from the bass-stroke start pitch logged from the audio graph: 140.6 Hz is the code's mridangam voice and 179.9 Hz its tabla voice.

So **4 of 8 tabs play the wrong instrument**. The cause is `StudyPlayer` picking the voice from `TALA_CONFIGS[talaId].system`, and only two systems exist. The tala labels on the Manipuri and Sattriya studies ("Misra Chapu", "Khanda Chapu") are Carnatic tala names on non-Carnatic traditions, so the content needs checking against a source too.

Other theatre accuracy gaps:

- **Drum ignores the timeline:** it keeps its own beat counter from the moment Play is pressed. Seeking, changing chapter or starting at 0:30 doesn't move it, so the Sam heard doesn't fall at the cue the timeline shows.
- **Word highlight is evenly spaced:** the caption highlight advances word by word in equal time slices across the cue (`getActiveLyricWordIndex`), not by when a word is sung. That is unavoidable without a recording, but it reads as if it were sung timing.
- **Shared timing template:** all 8 studies share the same 60-second length and annotation timings (2 lyric, 2 mudra, 1 rasa, 1 tala, 2 context cues at identical times). Captions and cues don't come from any performance.

### Drum strokes don't match the bols shown

The engine plays by beat role (sam, tali, khali, other), not by the syllable on screen (`soundscape.strikeBeat`).

Teentaal shows the standard theka "Dha Dhin Dhin Dha | Dha Dhin Dhin Dha | Dha Tin Tin Ta | Ta Dhin Dhin Dha". What it plays:

- On every "Dhin" (beats 2, 3, 6, 7, 14, 15), a closed treble tap with no bass. Dhin is a resonant stroke with the bass drum.
- On beats 4, 8 and 16, which show "Dha" (bass and treble together), the same closed tap.
- Only beats 1, 5, 9 and 13 get the strokes their role implies.

The Carnatic talas have the same problem. The mandala shows "Thom" (open bass) or "Nam" (ringing treble), and the engine plays a muted treble tap.

A brass manjira also sounds on every sam and tali in all systems, including tabla theka, where it isn't part of the standard accompaniment.

### Tala structures

| Tala            | Code                                      | Standard                                                                                            | Verdict                                                                                                  |
| --------------- | ----------------------------------------- | --------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------- |
| Adi             | 8 = 4 + 2 + 2, claps on 1, 5, 7           | Same                                                                                                | Correct (the waves on 6 and 8 aren't voiced)                                                             |
| Rupaka          | 3 = 1 + 2, notation "O I₂"                | The 3-count practice form of Rupaka (drutam + laghu)                                                | Count is fine. The notation mixes the compressed count with laghu notation; "O I₄" is how it is written. |
| **Misra Chapu** | 7 = **3 + 4**, claps on 1, 4              | 3 + 2 + 2, claps on 1, 4, 6. The bols in the code are already grouped "Tha Ki Ta · Tha Ka · Dhi Mi" | **Wrong grouping: the third clap is missing**                                                            |
| Khanda Chapu    | 5 = 2 + 3                                 | Same                                                                                                | Correct                                                                                                  |
| Teentaal        | 16 = 4 × 4, sam 1, tali 5 and 13, khali 9 | Same                                                                                                | Correct                                                                                                  |

The Adi and chapu bol strings ("Tha Ki Ta Thom Dhi Mi Nam Jhom") mix solkattu syllables with mridangam stroke names, and no source is cited for them. They sit in code (`rhythmEngine.ts`), not in claims, so they are never reviewed.

### Tanpura

Tuning is correct for a Pa-tuned tanpura with Sa = C:

- mandra Pa: G3, 196 Hz
- two madhya Sa: C4, 261.6 Hz, detuned −1.5 and +2.4 cents
- kharaj Sa: C3, 130.8 Hz

Pluck order is correct (Pa, Sa, Sa, low Sa). Measured spectrum peak: 129 Hz.

Less right:

- The four plucks are evenly spaced 1.12 s apart, where a player pauses after the kharaj string before the cycle restarts.
- The jawari buzz is a peaking filter on triangle and saw waves, which sounds like a synth pad rather than the rich overtone sweep of a real jawari.
- There is no way to change Sa. The drone is fixed at C, while singers and ensembles pitch from roughly A to E.

Every percussion sound is built from sine waves and filtered noise. None of them will sound like the real instrument. **Right sounds need recorded strokes:** licensed one-shot samples per stroke and instrument, played by bol, with the synth kept only as a fallback.

### Images

| Image                         | Used as                                                                            | What it actually shows                                                                                                                 | Problem                                                                                                                                                                                                                                                                                                                                                                                                                   |
| ----------------------------- | ---------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `pataka.jpg`                  | "Pataka hasta": the `/mudras` Pataka plate, home Act III, `mediaId` of every study | **Two hands, palms out, fingers spread, thumbs stretched away.** Pataka is one hand with the fingers held together and the thumb bent. | **Wrong mudra, and two hands for a one-hand gesture.** The image is credited "(placeholder)" under licence `lic-001`, whose scope is only `/mudras`, yet it also appears on `/`. The symmetrical hands and identical alta dots suggest it may be synthetic despite `origin: "commissioned"`; confirm the provenance. The mudra record is `status: "published"` with `reviewedBy: "guru-example"`, a placeholder reviewer. |
| `hero-desktop.jpg`            | Act I                                                                              | Dancer in Bharatanatyam costume, hands in gesture                                                                                      | Alt says "Classical stage proscenium atmosphere", which hides that it is an AI-generated dancer                                                                                                                                                                                                                                                                                                                           |
| `hero-mobile.jpg`             | Act I on phones                                                                    | Dancer, full costume                                                                                                                   | Alt "Vertical temple stage atmosphere"; same problem                                                                                                                                                                                                                                                                                                                                                                      |
| `tradition-kuchipudi.jpg`     | Kuchipudi plate everywhere                                                         | **The same file as `hero-mobile.jpg`.** A generic Bharatanatyam-style figure, portrait.                                                | Not a Kuchipudi-specific image, and it crops to a head in the theatre                                                                                                                                                                                                                                                                                                                                                     |
| `theatre.jpg`, `footwork.jpg` | Act IV, footwork                                                                   | Dancer on stage; feet with alta and ghungroo                                                                                           | AI figure and costume; alt calls them "atmosphere"                                                                                                                                                                                                                                                                                                                                                                        |
| The other 7 tradition plates  | Act II, atlas, tradition pages, theatre                                            | Costume broadly matches each tradition (Kathakali pacha vesham, Manipuri potloi, Mohiniyattam kasavu, and so on)                       | AI-generated dancers and hands are prohibited, and an AI hand in a "mudra" can't be trusted to be a real mudra                                                                                                                                                                                                                                                                                                            |

Every image's declared `width`/`height` in `media.json` is wrong. For example, `pataka-photo` declares 1200 × 800 but is 1120 × 836, and the plates declare 900 × 1200 but are 902 × 1120. The `<img>` aspect ratio the browser reserves doesn't match, which causes layout shift.

### Mudra glyphs and locators

- **Descriptions:** the mudra descriptions on `/mudras` match the standard definitions: Tripataka bends the ring finger, Ardhapataka also bends the little finger, Mayura joins ring finger and thumb, and so on.
- **Glyphs:** the calligraphic glyphs for Pataka, Ardhachandra and Arala are near-identical, as are Mushti and Kapittha. They don't let a visitor tell those mudras apart.
- **Locators:** the Abhinaya Darpana verse ranges share their boundary verses in a regular chain (Mushti "116–118", Shikhara "118–121", Kapittha "121–124", Katakamukha "124–127", Suchi "127–131"). That pattern suggests the ranges were laid out rather than read from the cited edition. Verify each against the Coomaraswamy and Duggirala text.

### Navarasa page: 7 of 9 theatre links point at the wrong rasa

Each rasa has an "Open theatre study" link to the tradition hard-coded in `catalog.ts`. The study it opens carries a different rasa annotation in 7 cases:

| Rasa      | Links to      | That study's rasa |
| --------- | ------------- | ----------------- |
| Shringara | Kuchipudi     | Shringara ✓       |
| Hasya     | Kuchipudi     | Shringara ✗       |
| Karuna    | Bharatanatyam | Shringara ✗       |
| Raudra    | Kathakali     | Veera ✗           |
| Veera     | Kathak        | Adbhuta ✗         |
| Bhayanaka | Kathakali     | Veera ✗           |
| Bibhatsa  | Odissi        | Shringara ✗       |
| Adbhuta   | Mohiniyattam  | Karuna ✗          |
| Shanta    | Manipuri      | Shanta ✓          |

The rasa facts themselves (sthayibhava, deity, colour for the eight Natya Shastra rasas, and the Sahityadarpana entry for Shanta) match the texts named. But they live in `src/lib/navarasa/catalog.ts` rather than in `content/claims`, so they carry no citation or review status.

### Claims added in `745f746`

I spot-checked the 24 new claims against what I know of the subject and found no clear factual errors. Two rule problems:

- **One assertion per claim:** most of them combine many facts, names and dates in one claim (the longest are 52–62 words). `odissi-jayantika-codification` alone asserts a founding date, a city, six founders and a five-part repertoire. CLAUDE.md requires one assertion per claim, each with its own citation. Split them so each fact can be reviewed and cited on its own.
- **Locators:** many locators are section headings ("History & Gharanas sections"), not pages or paragraphs. That is acceptable for web pages, but ask reviewers to confirm each section actually states the fact.

Details I would ask a reviewer to confirm: the exact Jayantika founding date (22 June 1958), "under the patronage of Kunjunni Thamburan" for Kalamandalam, the attributions of Mohiniyattam hairstyle lineages, and the term "aramandalam" for Mohiniyattam's stance.

---

## Findings

Severity:

- **P0:** broken, or breaks a project rule
- **P1:** a feature that doesn't do what it claims
- **P2:** visible defect or accessibility gap
- **P3:** polish

### P0: the Screening Room plays no performance

**Seen:** on `/theatre`, "Play Study" starts a 200 ms clock and a synthesised mridangam or tabla click over a still image. Every one of the 8 studies (and both fixtures) points at the same `mediaId: "pataka-photo"`. The stage shows the AI concept plate for the tradition instead. There is no audio or video of the item: no vocal, no melody, no ankle bells.

The "acoustic waveform" is drawn by `buildWaveformEnvelope()` from the annotation layout and a seed. It isn't derived from any sound.

The lyric captions and the mudra inset advance on that clock, so they look synchronised to a performance that doesn't exist.

**Fix:**

1. Owner action: licence a real recording per study, add it to `content/media.json` as a video or audio kind, and render a `<video>`/`<audio>` element as the clock source (`currentTime` drives `currentMs`).
2. Until then, label the theatre honestly. Rename "Play Study" to something like "Walk through cues", add a visible note that no recording is attached yet, and rename the waveform to "cue density" in the commit message and docs.
3. Give each study its own `mediaId` once recordings exist; the shared photo hides the gap.

### P0: AI-generated dancers, hands and costume on public pages

**Seen:** all 13 `ai-concept` images depict dancers, costume, hands in mudras, or feet with alta and bells ([contact sheet](2026-11-30/05-ai-concept-media.jpg)):

- `hero-desktop.jpg`
- `hero-mobile.jpg`
- `theatre.jpg`
- `footwork.jpg`
- all 8 `tradition-*.jpg`

They appear on:

- the home page (Act I, Act II and Act IV)
- every `/traditions/*` page
- `/atlas`
- `/theatre`
- every `/study/*` page, where an AI dancer sits under a "Mudra: Pataka" inset

CLAUDE.md says: "Do not add AI-generated media for hands, mudras, costume, a dancer or a performance. `ai-concept` is for atmosphere only." The G9 check `restricted routes carry no ai-concept media` only looks at `/mudras` and `/kuchipudi`, so it doesn't catch this.

`tradition-kuchipudi.jpg` is byte-identical to `hero-mobile.jpg` (same MD5).

**Fix:**

1. Replace with commissioned or licensed photography (owner action), or with atmosphere-only plates: stage, lamp, curtain or architecture, with no figure.
2. Ask the owner to amend the restricted-routes test to cover `/traditions/*`, `/theatre`, `/study/*` and `/atlas`. That is a gate change, so it goes through an amendment.

### P0: two gates red (G7, G9)

See the gate tables above. G9 fixes:

- **Timeline (`nested-interactive`):** move the overlap diamonds out of the `role="slider"` element into a sibling `role="group"` positioned over it. Keep the slider a plain focusable div.
- **Navarasa (`definition-list`):** move the link row out of the `<dl>` into the `<article>` after it.
- **Act III radios:** give the inputs `absolute inset-0 opacity-0` over their label instead of `sr-only`, so the hit box is the label's size.
- **Rail links:** make the mudra and rasa links block-level with `min-h-11` and padding, or turn them into `hairline-btn` chips.

### P1: the opening curtain is trapped inside the top bar

**Seen:** on a first visit to `/en/`, the curtain shows as a 1440 × 56 px strip with "The Living Stage" cut off at the top, then slides away ([screenshot](2026-11-30/01-curtain-trapped-in-top-bar.jpg)). Measured: `[data-opening-curtain]` is 1440 × 56 px.

**Cause:** the curtain is rendered inside `LocaleSwitch`, which lives in the `<header>` (`TopBar.tsx:21`). That header has `backdrop-blur-lg`, and `backdrop-filter` makes the header the containing block for `position: fixed` descendants. So `inset: 0` resolves to the header's box, not the viewport.

Also, the server HTML has no curtain (it can't read `sessionStorage`), so the hero paints first and the curtain appears over it afterwards.

**Fix:**

1. Render the curtain with `createPortal(…, document.body)`, or move it into its own island in the layout, outside the header.
2. To avoid the flash, have the server render the curtain hidden behind `html:not([data-curtain-seen])`. A tiny inline script would set that attribute from `sessionStorage` before paint, but inline scripts are subject to the project's rules, so check G6 first. The simpler alternative is to accept the flash and fade the curtain in.

### P1: the tala cycle starts late and skips Sam

**Seen:** after "Start Cycle", the first stroke is heard about 650 ms later (one beat at 92 BPM) and the counter jumps from `1 / 8` to `2 / 8`. Sam, beat 1, is never struck at the start.

**Cause:** `TalaMandala.tsx:171` only strikes inside `setInterval`, after `advanceBeat()`. The stroke and the `ls:beat` event also fire inside a `setState` updater, which React may call twice in development (StrictMode), giving double strokes under `next dev`.

**Fix:** strike the current beat immediately on play, then advance on the interval. Move the side effects out of the updater: keep the beat in a ref, strike, then `setActiveBeat(ref)`.

For tight timing, schedule strokes on the audio clock instead of `setInterval`. At 92 BPM the measured gaps ran from 583 to 670 ms, against 652 ms expected. After moving the tempo slider to 220 BPM, the first gap was 505 ms instead of 273 ms. Use a look-ahead scheduler (a 25 ms timer that queues strokes up to 100 ms ahead using `ctx.currentTime`).

### P1: the locale switch loses the current study, time and anchor

**Seen:** on `/en/theatre/?study=kathak&t=30000`, the Telugu link points to `/te/theatre/`, which opens Kuchipudi at 0:14. On `/en/mudras/#mudra-pataka` it points to `/te/mudras/`.

**Cause:** `LocaleSwitch.tsx:36` rewrites `pathname` only.

**Fix:** append `window.location.search` and `hash` on click. Building the href from `useSearchParams` would force a Suspense boundary in the static export.

### P1: the theatre layout overflows on phones for some studies

**Seen:** at 390 px on `/en/study/kathakali/`, `/odissi/` and `/mohiniyattam/`, the left column is 416 px wide, and `body` clips the right edge. "CONCEPT ATMOSPHERE PLA…", the "TE" caption button and the timecode are cut off ([screenshot](2026-11-30/03-study-390-overflow.jpg)).

**Cause:** `TheatreControls.tsx:68` sizes the canvas bitmap from `canvas.clientWidth || 560`. The canvas's intrinsic width then feeds the grid track's min-content width, which feeds `clientWidth` back. Whether it settles depends on the study. The canvas is also never redrawn on resize, only when `currentMs` changes.

**Fix:**

1. Add `min-w-0` to the grid columns in `StudyPlayer` (or use `grid-cols-[minmax(0,1fr)]` on mobile).
2. Size the canvas from its parent with a `ResizeObserver`, and redraw on resize.

### P1: the Kuchipudi stage plate shows only the dancer's head

**Seen:** on `/theatre` desktop, the default study (Kuchipudi) shows the top of a head at the bottom edge of a wide frame ([screenshot](2026-11-30/02-theatre-kuchipudi-plate-cropped.jpg)).

**Cause:** `tradition-kuchipudi.jpg` is the portrait `hero-mobile.jpg` copy, shown with `object-fit: cover; object-position: center 20%` in a landscape viewport (`globals.css:976`).

**Fix:** supply a landscape plate (this falls under the P0 media replacement), or set per-plate `object-position` from media metadata.

### P1: Telugu lyrics are transliterations, not translations

**Seen:** a lyric annotation has three fields:

- `en`: an English translation, e.g. "O dear friend, at this very hour, call upon the Lord."
- `te`: the original lyric in Telugu script, e.g. "సఖియే ఇంద వేళయిల్", which is Tamil written in Telugu script
- `iast`: a romanisation

So a Telugu reader gets the sound of the line but never its meaning. The "TE" caption mode and the Telugu songbook show no Telugu translation. The theatre also defaults captions to the page locale, so `/te/theatre` opens on transliteration only.

**Fix:**

- Content model: split into `original` (script plus language code), `iast`, and `translation: { en, te }`.
- Get human-written Telugu translations. Leave them empty in drafts rather than machine-translating.

### P2: the tala ring doesn't fit small phones, and the keyboard strikes the wrong beat

- **Small phones:** the ring is a fixed 340 × 340 px (`TalaMandala.tsx:250,252`). At 360 px it overruns the gutter and is clipped on the right ([screenshot](2026-11-30/04-tala-ring-360px.jpg)). Use `w-full max-w-[340px] aspect-square`, and size the canvas from its box.
- **Keyboard:** focusing the ring and pressing Enter sends a click at clientX/Y 0. `handleRingClick` (`:213`) treats that as a click near the top-left and jumps to beat 15 of 16 instead of advancing. Branch on `ev.detail === 0` (keyboard activation) and advance one beat.
- **Screen readers:** the canvas is `aria-hidden` and nothing announces the beat. Add a polite live region with "Beat 3 of 8 · Tali", throttled to the sam while playing.

### P2: theatre transport details

- **Odd start time:** playback starts at 0:14, not 0:00 (`StudyPlayer.tsx:96,149`), so "Play" skips the opening chapter.
- **Loops forever:** at the end the clock wraps to 0:00 and keeps going (`:151`). Stop and reset the button at the end.
- **Drum ignores the timeline:** the drum keeps its own beat counter. Seeking or changing chapter doesn't realign it, and its tempo is the tala default, not the study's.
- **Slider keys:** the slider only responds to ←/→, through a window-wide listener. Home, End, PageUp and PageDown do nothing, although the ARIA slider pattern requires them.
- **Global keys:** Space and C are also captured window-wide. Pressing Space on a focused button elsewhere toggles playback instead of activating that button. Scope the handler to the player.
- **Desktop hint on phones:** the "KEYS: SPACE PLAY/PAUSE…" hint shows on touch devices. Hide it under `(hover: none)`.
- **Demo control exposed:** "Rights Revocation" is a demo control on the public page, and the footer links to the revoked test fixture ("Media Playback Withdrawn") from every page. On phones the mobile dock also covers that last footer link. Move both behind a `?demo=1` flag or a dedicated `/about/rights` explainer, and add bottom padding equal to the dock height.

### P2: audio levels and robustness

Measured at the destination:

| Sound        | RMS                   | Peak                   |
| ------------ | --------------------- | ---------------------- |
| Drone        | 0.026 (≈ −32 dBFS)    | 0.05                   |
| Tala strokes | quiet between strokes | 0.14–0.15 (≈ −17 dBFS) |

The drone is very quiet on laptop speakers. Its peaks are about a third of the drum peaks, so starting the tala drowns it.

- **No volume control:** add a master volume (stored per viewer) and a `DynamicsCompressor` on the master bus. Raise the drone bus gain to about 0.6.
- **Background tabs:** the drone's plucks are driven by `setInterval(…, 1120)`. Background tabs throttle that, down to once a minute after five minutes, so the drone breaks into isolated plucks. Schedule plucks on the audio clock with look-ahead, or restart the cycle on `visibilitychange`.
- **Node leak:** `stopTanpura()` ramps the bus down but never disconnects it, so each toggle leaves a dead bus attached to `dryBus`. Disconnect after the ramp.
- **iPhone mute switch:** the ring/silent switch mutes Web Audio. Consider a short note near the Tanpura button.

The drone does work and stays in sync across all three buttons: the pressed state matched in the top bar, the theatre and Act V, and it kept playing through client-side navigation and stopped cleanly.

### P2: language tags and untranslated text on Telugu pages

- **Wrong language tag on romanisations:** they inherit `lang="te"` from the Telugu page. Screen readers then read Latin text with a Telugu voice; seen on every `/te/study/*` page, `/te/theatre` and `/te/songbook`. Give `.theatre-iast` elements `lang="sa-Latn"` (or the item's language plus `-Latn`), and `translate="no"`.
- **People roles:** `people.json → role` is a plain English string, so `/te/lineage` shows "Founding poet-choreographer of Kuchipudi Bhama Kalapam" etc. in English. Make `role` bilingual (`Bi`) in the schema.
- **Composer:** `study.item.composer` is also English-only ("Bindadin Maharaj Tradition", "Swathi Thirunal Tradition").
- **Telugu pages with the most English text:** archive 51 strings, lineage 43, songbook 35, traditions 12–21 each. Bibliographic titles can stay in English (they are tagged `lang="en"`, which is correct). The roles and composers can't.

### P2: every page has the same `<title>`

All 56 pages are titled "The Living Stage — Indian Classical Dance Exhibition", or its Telugu equivalent. This hurts tabs, history, bookmarks and search results, and screen-reader users don't hear which page they landed on.

**Fix:** use `generateMetadata` per route ("Kathak · The Living Stage", "Screening Room · The Living Stage", and so on). Layout `title` is at `layout.tsx:66`.

### P2: Navarasa tabs are only partly tabs

- **No tab panel:** there is no `role="tabpanel"` and no `aria-controls`.
- **Focus doesn't move:** arrow keys change the rasa through a window-wide listener, but focus stays on the first tab.
- **Global keys:** digits 1–9 switch rasa from anywhere on the page.

**Fix:** use roving `tabIndex` with arrow handling on the tablist, link the panel by id, and scope the keys to the tablist.

### P3: new pages

- **`/search` has no search.** It is a static index of links. Either add a filter box (it needs a client island, which is an allowlist change), or rename it "Index", as the footer already does.
- **New pages aren't in the main nav.** `/atlas`, `/songbook`, `/lineage` and `/search` are reachable only from the footer; the top bar and the mobile dock don't list them.
- **`/atlas` naming and map:**
  - It is titled "Survey-of-India Classical Dance Atlas". Survey of India is the national mapping agency, so the name suggests an endorsement; rename it.
  - The outline is simplified. Maps of India published in India are expected to show the official boundary, so check the outline against it.
  - The map is vertically centred in a tall column, leaving a large empty block above it on desktop ([screenshot](2026-11-30/07-atlas.jpg)). Make it `sticky top-24`.
- **Cryptic labels:** Act III labels such as "AD VV. 92-100" assume the reader knows AD means Abhinaya Darpana. Expand them on first use, or add a tooltip.
- **Accidental dev artefact:** `next-env.d.ts` was committed pointing at `.next/dev/types`, which the dev server writes. A production build rewrites it, so this looks unintentional; revert it.

### Checked and working

- **Every route:** no console errors on any of the 56 routes at either width, no broken images, no dead internal links, and exactly one `<h1>` per page.
- **Theatre controls:** tab switching (each study has its own plate, title and URL), deep links (`?study=kathak&t=30000`), drag-scrubbing, chapters, speed (0.5× doubled the stroke gap as expected), the caption modes and the rights toggle placard.
- **Client-side navigation into the theatre:** works from `/search` and from the mudra studio cue links, which open the right study at the right time.
- **Home and mudras:** the Act II hover swaps the stage plate, the Act II phone deck scroll-snaps, the mudra-studio filters work, and the motion toggle sets reduced motion.
- **Atmospheric canvas:** animates and reacts to mood.
- **Tala:** switching tala mid-cycle works, and the strokes kept time at 220 BPM after the first beat.

## Implementation plan

Code fixes are done by Haiku agents in three work packages, one after another on `claude/dazzling-rubin-nh2rcp`. After each package `npm run gate` runs (minus the owner-blocked G7) and is reviewed. Owner and content items stay with the owner.

| Package                                     | Scope                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           |
| ------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **WP-1 Gates and layout**                   | <ul><li>The three G9 markup fixes (timeline diamonds out of the slider, Navarasa `<dl>`, Act III radio hit boxes) and rail link targets</li><li>The curtain portal</li><li>Theatre column `min-w-0`, and the canvas sized by `ResizeObserver`</li><li>Dock clearance at the page foot</li><li>Correct `width`/`height` in `media.json`</li><li>Responsive tala ring</li></ul>                                                                                                                                                                                                                                                                                                   |
| **WP-2 Rhythm and sound accuracy**          | <ul><li>Bol-to-stroke mapping so every syllable on screen is the stroke heard (tabla and mridangam)</li><li>Manjira only on Carnatic sam</li><li>Misra Chapu 3 + 2 + 2</li><li>Rupaka notation "O I₄"</li><li>Look-ahead scheduling on the audio clock for tala, theatre and drone</li><li>Tala starts on Sam; keyboard ring activation advances one beat; live region</li><li>Theatre drum follows the timeline position</li><li>No synthetic drum on traditions without a matching voice (Odissi, Kathakali, Manipuri, Sattriya), with a visible note</li><li>Master compressor and louder drone, drone bus disconnected after stop, a pause after the kharaj pluck</li></ul> |
| **WP-3 Language, navigation and semantics** | <ul><li>Locale switch keeps query and hash</li><li>Per-page `<title>`</li><li>Romanised text tagged `lang="und-Latn"` with `translate="no"`</li><li>Navarasa roving-focus tabs with a tabpanel</li><li>Navarasa theatre links point only to a study whose rasa annotation matches</li><li>Theatre starts at 0:00 and stops at the end</li><li>Slider Home, End, PageUp and PageDown</li><li>Keys scoped to the player</li><li>Key hint hidden on touch</li></ul>                                                                                                                                                                                                                |

Any new UI string gets a Telugu draft, which is listed in the commit and marked for Telugu review rather than passed off as reviewed.

**Owner and content, not done by agents:**

- licensed recordings per study
- recorded stroke samples per instrument
- replacing the AI figure imagery and `pataka.jpg` with a correct, licensed Pataka photograph
- licence scope for `/`
- real reviewers in place of `guru-example`
- splitting compound claims
- verifying the Abhinaya Darpana locators
- sourcing the tala and bol data and the percussion for Odissi, Kathakali, Manipuri and Sattriya
- Telugu translations for lyrics, roles and composers
- budgets for the five new routes, and the publisher key
- honest theatre wording ("Play Study", "waveform")
- the restricted-routes amendment

## Suggested order of work

1. **Get the gates green:** the three G9 markup fixes, the curtain portal, the canvas overflow, and the owner adding the budget entries.
2. **Quick fixes:** the locale switch keeping query and hash, starting tala on Sam, keyboard activation of the ring, a responsive ring, per-page titles, IAST `lang`, the Navarasa tab semantics, and the theatre starting at 0:00 and stopping at the end.
3. **Audio:** a look-ahead scheduler on the audio clock, master volume and compressor, a louder drone, and disconnecting the bus.
4. **Owner and content:**
   - real recordings per study
   - replacing the AI figure imagery
   - Telugu translations for lyrics, roles and composers
   - widening the restricted-routes test (an amendment)
   - a publisher signing key
