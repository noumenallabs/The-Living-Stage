# The Living Stage — Spec v11 (Museum First)

Dec 15, 2026 · Hemanth

## 0. What this is

The Living Stage is a modern online museum of India's eight classical dance forms, made to promote the culture. Someone with no background should leave it wanting to watch a live performance. It will be entered for best-design and best-implementation web awards, so craft and engineering are launch requirements, not extras (section 9).

v11 goes back to that goal. v9 and v10 stay as they are: they describe the deep, scholarly version, which becomes Phase 2 of this plan.

### 0.1 Order of rules

Truth first, then credit to artists, then accessibility, then craft. When two rules conflict, the higher one wins.

### 0.2 What changed from v9 and v10

| Topic        | v9 and v10                                                                                                                     | v11                                                                                                       |
| ------------ | ------------------------------------------------------------------------------------------------------------------------------ | --------------------------------------------------------------------------------------------------------- |
| Launch bar   | Nothing live until partners sign and performances are filmed                                                                   | The museum launches with all eight forms, using performances already online                               |
| Performances | Eight commissioned shoots under signed licences                                                                                | Embedded videos from performers' and institutions' own channels, credited; commissioned shoots come later |
| Review       | Per-sentence claims, a reviewer per form and per language, signed publishing                                                   | Sourced text per page, checked by one advisor; a Telugu reader for Telugu text                            |
| Annotation   | Frame-by-frame dance score per performance                                                                                     | Moved to Phase 2; at launch, a short guide to what to watch for, with timestamps                          |
| Enforcement  | 16 gates, publisher keys, CODEOWNERS on content                                                                                | A short launch checklist and a handful of build checks                                                    |
| Unchanged    | No AI-made dancers, hands or mudras; every source and artist credited; bilingual English and Telugu; the lamp-lit stage design | Same                                                                                                      |

## 1. The museum

The site is a walk through a museum, in acts. Each room works on its own, so a visitor can land on any of them from a search or a shared link.

### 1.1 Rooms at launch

| Room                | Route                                                                 | What it shows                                                                                                                                                             |
| ------------------- | --------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Entrance            | /\[locale\]                                                           | Lamp-lit proscenium, then the acts in order: eight forms, mudras, theatre, tala, navarasa                                                                                 |
| Eight form rooms    | /\[locale\]/traditions/\[form\]                                       | One room per form: where it comes from, how it grew, what makes it look and sound like itself, costume and music, one performance to start with, and where to see it live |
| Theatre             | /\[locale\]/theatre                                                   | One featured performance per form, embedded, with a short "what to watch for" guide and timestamps                                                                        |
| Mudras              | /\[locale\]/mudras                                                    | The core hand gestures, drawn, with what each means and which forms use it                                                                                                |
| Navarasa            | /\[locale\]/navarasa                                                  | The nine rasas, each with a moment from a featured performance where it shows                                                                                             |
| Tala                | inside the entrance today; its own /\[locale\]/tala route is new work | A playable tala instrument that teaches the beat cycles behind the dances                                                                                                 |
| Atlas               | /\[locale\]/atlas                                                     | A map of where each form comes from, with a simple side-by-side compare                                                                                                   |
| Credits and sources | /\[locale\]/archive                                                   | Every source, every artist and channel credited, and a way to ask for a correction or removal                                                                             |

### 1.2 Later rooms (Phase 2)

Songbook (lyrics in original script with translation), lineage (gurus and schools), search, and the frame-by-frame dance score from v9. Each is added when its content is ready, not before.

### 1.3 Who it is for

First-time visitors in India and abroad, and students of dance who want a beautiful starting point. Not a teaching course and not a reference archive at launch.

## 2. Content and sources

The text should read like a good museum label: short, vivid, correct, and with its sources one tap away.

### 2.1 Writing

- Each form room has about 600 to 900 words in English, in short sections, and the same in Telugu.
- Plain language first, with the Sanskrit or regional term in brackets the first time it appears.
- Where scholars disagree (origin dates, revival stories), the label says so in one line instead of picking a side.

### 2.2 Sources

- Every page lists its sources at the foot: books, Akademi publications, articles by practitioners and scholars.
- Wikipedia, Medium and Scribd can be used for leads, never as a cited source.
- Each source entry keeps a note of which page and section it supports, so a correction is quick.

### 2.3 Review

| Who                                                | Checks                                                                 | When                                                             |
| -------------------------------------------------- | ---------------------------------------------------------------------- | ---------------------------------------------------------------- |
| One advisor, ideally a working dancer or teacher   | All eight rooms, the mudra meanings and the "what to watch for" guides | Before launch, and for each correction                           |
| A fluent Telugu reader                             | Every Telugu page                                                      | Before launch                                                    |
| A practitioner of the form, where you can find one | That form's room                                                       | Before or after launch; a room checked by a practitioner says so |

Content has two states: draft and checked. Only checked pages go live. The review is recorded as a name and a date in the content file, not with keys or signatures.

### 2.4 Corrections

The credits page has a correction and removal form. A fix goes live within a week, and the page shows when it was last corrected.

## 3. Media rules

### 3.1 Performances

- Use performances that the dancer, their company or an institution published on its own channel with embedding turned on. Never a re-upload by someone else.
- Embed, never download or re-host. The video stays on its owner's channel, so views and credit go to them.
- Credit the dancer, the accompanists where named, the item and the channel beside every embed.
- Write to each featured dancer or institution to let them know and invite corrections. A request to remove is honoured within a week, no questions asked.
- Annotations at launch are timestamps and short notes beside the video, never drawn over someone else's video.

### 3.2 Mudras and other pictures of dance

- No AI-generated dancers, hands, mudras or costumes, anywhere. This rule from v9 stays.
- Mudras are line illustrations drawn by a person from reference, checked by the advisor. Photos of a dancer's hands replace them when a dancer agrees to a short shoot.
- Photos of performances only with the photographer's or owner's permission, or from collections with a clear open licence.

### 3.3 Mood imagery

AI-generated imagery may be used for mood only: the lamp, curtain, stage light, paper and textures. Never anything a visitor could take for a real person, place, costume or instrument.

### 3.4 Sound

- The tala instrument and an ambient drone may use synthesized sound, labelled as synthesized, with a mute control.
- No synthesized sound plays while a performance video is playing.
- Nothing synthesized is presented as a musician's playing. Where the tala instrument plays a form's beat, it uses that form's own drum, or no drum sound at all (8.1).

## 4. Build

### 4.1 Stack

Next.js static export on the latest versions listed in 10.2, built mobile first. No server. Content stays as JSON in the repo, so a correction is a small pull request.

### 4.2 Embeds

- A light facade: the poster frame and a play button load first; the video player loads only when the visitor presses play. This keeps pages fast and loads no third-party scripts until then.
- Use the platform's privacy-enhanced embed where it has one.
- Each "what to watch for" note is a timestamp that starts the embed at that moment.
- A nightly check flags any embed that has gone private, been removed or had embedding turned off, so its room can fall back to a credit card with a link.

### 4.3 Page weight

All budgets are in 10.4. First-load JavaScript per page, compressed, is at most the Next.js framework baseline plus 20 KB of the museum's own code, excluding an embed after the visitor presses play (amendment 0003). The tala instrument's sound module counts toward its page.

### 4.4 What the Nov 30 build keeps

Most of the current repo already fits v11. The work is swapping media and simplifying content, not rebuilding.

| In the repo now                                                                           | Under v11                                                                                                                                 |
| ----------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------- |
| Entrance, eight tradition rooms, mudras, navarasa, atlas, archive routes                  | Keep                                                                                                                                      |
| /kuchipudi page                                                                           | Keep as a short link to the Kuchipudi room                                                                                                |
| Theatre with eight simulated studies (a timer over an AI picture, with synthesized drums) | Keep the room; replace each study with an embedded performance and its watch-for notes                                                    |
| Tala mandala and synthesized tanpura, mridangam and tabla                                 | Keep on the tala instrument only, with a visible "synthesized" label and mute; silence it while a video plays                             |
| Rights revocation toggle                                                                  | Remove; a removal request means taking the embed out and rebuilding                                                                       |
| Songbook, lineage, search and /study/\[id\] routes                                        | Hide from launch; bring back in Phase 2                                                                                                   |
| All 13 images in public/media, including the hero, theatre and footwork pictures          | Replace before launch: every one shows AI-made dancers, hands or feet, which §3.2 rules out. Keep only mood images with no person in them |
| Pataka hand photo marked "commissioned" with a placeholder credit, used for all 16 mudras | Replace with the drawn mudra set                                                                                                          |
| 87 claim files with placeholder reviewers and licences                                    | Fold into one sourced text file per room; drop the reviewer and licence registries                                                        |
| Fixture studies (active and revoked)                                                      | Delete                                                                                                                                    |

## 5. Design and accessibility

The look from v9 stays, because it already fits a modern museum. What goes is the testing machinery around it.

### 5.1 Art direction (kept)

- **Stillness first:** every scene opens at rest; at most one moving idea per screen.
- **Lamp, not screen:** light falls from a source; nothing glows without a reason, no drop shadows.
- **Unified light (paper) and dark (stage) theme:** the two museum surfaces—Warm Paper (`#F3EFE7` canvas, `#FAF7F1` surface, `#E9E2D4` band, `#191713` ink, vermilion `#A14835`/`#873827` and indigo `#39435E` accents) and Lamp-Lit Stage (`#0D0C0A` canvas, `#171512` surface, `#1E1B17` band, `#F3EFE7` foreground, gold `#C49B63`/`#E8C794` accents)—operate as a unified site-wide Light & Dark theme rather than mixed dark/light polarity within the same page. The site follows the visitor's OS `prefers-color-scheme` by default (with zero-FOUC `<head>` initialization and synchronized `<meta name="theme-color">`) and offers an explicit `System / Light / Dark` switcher in the top bar persisted under `tls-theme`; only video player frames keep dark media framing. All §5.3 contrast invariants hold in both modes (gold `#C49B63` is never used as text on `#F3EFE7` paper).
- **Typography as sculpture:** a sculptural Telugu display face tested against Noto Serif Telugu; Noto for body text.
- **Real dancers are the hero:** the embedded performances carry the visuals; concept art is mood only.

### 5.2 Motion (kept, simplified)

Time in matra (1 matra = 100 ms) and the v9 tokens: --dur-2 to --dur-16, easings abhinaya (slow settle), nritta (crisp) and sthayi (linear, ambient only). Grouped entrances stagger by tala. No animation library. The six signature moments and their bars are in 9.4.

### 5.3 Accessibility

- Works by keyboard, touch targets at least 44 × 44 px, native scroll.
- Respects reduced motion: the curtain is skipped, canvas and shader effects freeze.
- Gold #C49B63 never used as text on paper #F3EFE7. Text contrast at AA or better.
- Telugu body text at line-height 1.75 or more, no letter-spacing, conjuncts never clipped.
- Every page in both English and Telugu at launch.
- Each embedded performance has a text summary beside it; captions come from the source where it has them.

## 6. Checks before launch

### 6.1 Automatic (run on every pull request)

- TypeScript strict, lint and the static build pass.
- Every content file matches its schema, and every room has at least three sources.
- Every page meets the 10.4 budgets on Lighthouse's mobile preset.
- No AI image shows a person, hand, costume or instrument anywhere; AI art is limited to mood textures (3.3).
- Every embed has a dancer and channel credit; every page exists in English and Telugu.
- An automated accessibility scan shows no serious issues on each room at phone and laptop widths.

### 6.2 By hand (once, before launch)

- [ ] The advisor has checked all eight rooms, the mudra set and the watch-for notes.
- [ ] A Telugu reader has checked every Telugu page.
- [ ] Every featured dancer or institution has been told and invited to correct.
- [ ] Every embed plays, starts at its timestamps and is credited.
- [ ] All 13 AI images listed in 8.2 are gone.
- [ ] The site looks right on a mid-range Android phone and a laptop, in both languages and with reduced motion on.
- [ ] main is protected, so changes land by pull request.

## 7. Plan

Two phases. Phase 1 ends with the award entry. No dates until the awards and the advisor are known.

### 7.1 Phase 1: launch the museum

1. **Reshape the repo:** protect main; upgrade the stack and fix mobile (section 10); remove the revocation toggle, fixtures and simulated studies; hide songbook, lineage and search; fold the claim files into one text file per room.
2. **Pick the performances:** one featured performance per form from the dancer's or an institution's own channel, with embedding on; write its watch-for notes.
3. **Write the rooms:** eight form rooms, mudras, navarasa and atlas text in English, with sources; then Telugu.
4. **Replace the pictures:** remove the AI dancer plates; commission or license form images; draw the mudra set.
5. **Find the advisor and Telugu reader** and get the content checked.
6. **Tell the featured artists,** then run the launch checklist and go live. Run the polish pass in 9.6, record the case study and enter the awards (9.5).

### 7.2 Phase 2: deepen (v9 and v10 return here)

One form at a time, with a partner who agrees: a filmed performance, the frame-by-frame dance score, songbook lyrics in original script, lineage and search. Kuchipudi goes first, as v9 planned. v10's per-form rules apply from this phase on.

### 7.3 Open decisions

| Decision                                                    | Default in this spec                                                                                                                                                             |
| ----------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Which awards, and their deadlines                           | Best design and best implementation, for example Awwwards (Site of the Day and Developer Award) and CSS Design Awards. Phase 1 gets dates once you name the awards and deadlines |
| Who the advisor is                                          | A working Kuchipudi dancer or teacher, since Kuchipudi leads Phase 2 too                                                                                                         |
| Whether to write to featured artists before or after launch | Before; it costs little and avoids surprises                                                                                                                                     |
| Mudra pictures                                              | Drawn illustrations at launch, a hand-photo shoot later                                                                                                                          |

## 8. Fixes due before launch

These come from a check of the Nov 30 build against the rules above (Dec 15). Every item here is due before the site goes public. Phase 1 step 1 starts with this list.

### 8.1 Fake sound

- **Synthesized tanpura and drums:** the tanpura drone and the mridangam, tabla and manjira beats are made in the browser. Label them as synthesized wherever they play, or remove them. They must stay silent while a performance video plays (rule 3).
- **One drum for every form:** the Carnatic mridangam sound plays for Kathakali, Odissi, Manipuri, Sattriya, Mohiniyattam and Bharatanatyam too. Most of these forms use other drums (chenda and maddalam, mardala, pung, khol). Remove the per-form beat or replace it with a correct, labelled sound.
- **Fake waveform:** the "Acoustic Performance Timeline" is drawn from the annotations, not from any recording. Remove it.
- **Tanpura button:** the button says only "Tanpura". Add "synthesized" to the label in both languages, and take the extra tanpura switches out of the language switch and the tala wheel.

### 8.2 Fake performances and pictures

- **Timer playback:** the eight studies "play" by running a timer over a still picture while drum beats sound. Replace each with a real performance embedded from the artist's own channel, with timestamps (section 4).
- **Placeholder studies:** all eight studies are 60-second drafts with 4 chapters, 2 lyric lines, the same pataka photo and 80 notes by "guru-example". Remove them from the launch build; Phase 2 rebuilds them with a real advisor.
- **AI pictures of dancers:** all 13 images in the site (home hero on desktop and mobile, theatre, footwork, pataka and the 8 tradition plates) show AI-made dancers. Replace each with credited photos used with permission, or with drawn art that shows no dancer.
- **Duplicate picture:** the Kuchipudi plate is the same file as the mobile home hero. Replace it with its own picture.
- **Wrong mudra photo:** the photo marked "pataka" shows two open palms, not pataka, and is used for all 16 mudras. It is also labelled "commissioned" with a placeholder credit. Replace it with the 16 drawn mudras (section 3).
- **Theatre room:** the /theatre room uses the AI plates as its stage. Take them out; the room comes back with the eight embedded performances (4.4).
- **Simulated revocation switch:** remove the switch that pretends an artist withdrew consent.
- **Placeholder records:** the reviewers list, licence list and the single corrections entry are placeholders. Remove them or fill them with real entries before launch.

### 8.3 Wrong or unconfirmed facts

- **Kuchipudi lyrics:** the two Telugu lines in the Kuchipudi study were not found in any source and look invented. Remove them, or replace them with a sourced text the advisor checks.
- **Kathak lyric:** "Kāhe cheṛa cheṛa mohe" is taken from the film Devdas, and the English adds a Yamuna that is not in the line. Replace it with a traditional thumri or bhajan text, translated as written.
- **Wrong talas:** the Kathakali, Odissi, Manipuri and Sattriya studies use Carnatic talas (adi, rupaka, misra chapu, khanda chapu). Use each form's own talas, for example chempata or panchari for Kathakali. The Kathakali padam "Dayite" could not be found in Nalacharitham day 2; confirm it or replace it.
- **Manipuri item:** the study pairs Basanta Ras with Pung Cholom, which is a separate drum dance. Fix the title and description.
- **Mohiniyattam item:** the study is called "Sopana Padam" but the item is Swathi Thirunal's padam "Panimathi mukhi bale". Use the correct title.
- **Jayantika claim:** the claim leaves out people and dates. Sources show the first meeting in Cuttack on June 22, 1958, meetings until 1964, and Raghunath Dutta and Dayanidhi Das among the leaders. Rewrite it from those sources.
- **To confirm with the advisor:** Natya Shastra 6.23 as the source line, Kalamandalam founded with Kunjunni Thamburan's patronage, the 1965 Sathyabhama hair bun claim, and Kanak Rele's work with Kavalam. Keep each off the site until confirmed.
- **Checked and fine:** navarasa colours and deities, the Abhinaya Darpana mudra meanings, the tala structures themselves, the Odissi Gita Govinda lines and most of the dossier history.

### 8.4 Incomplete

- **Unchecked text shown as checked:** 86 of 87 claims are drafts, but the site shows them all. Show only checked text at launch (section 2), or mark drafts plainly.
- **"Verified" labels:** remove "Verified Citations", "Audited Source Registry", "verified lineage", "Recorded guru-shishya lineages" and "Verified verses" until the advisor has checked that content.
- **Lineage page:** it promises all eight forms but holds three Kuchipudi people. Remove it for launch or limit its wording to what it holds.
- **Sources without links:** 27 of 30 sources have no link. Add a link or a full book reference to each.
- **Weak source:** drop the Britannica Kuchipudi entry (tier T4) as a source for any claim the site states as fact.

### 8.5 How to track it

The hand checklist in 6.2 counts as passed only when every item in 8.1 to 8.4 is fixed or removed from the launch build, and every room has passed the steps in 8.6.

### 8.6 How to get every fact right

8.3 fixes the errors already found. These steps stop new ones. A room goes from draft to checked only when all of them are done.

1. **One fact sheet per room.** Before writing a room, list every fact it will state: dates, names, places, firsts, item titles, ragas, talas, instruments. Each fact gets a source with its page or section.
2. **Two sources for the risky facts.** Dates, founders, "first" and "oldest" claims, and revival stories need two independent sources. If they disagree, the room says so in one line (2.1). An encyclopedia or a tier T4 source can lead you to a fact but never stands as one of the two.
3. **Each form judged by its own tradition.** Talas, drums, music system and costume come from that form's own literature, never borrowed from another form. Kathakali, Odissi, Manipuri and Sattriya do not use Carnatic talas or the mridangam by default.
4. **Item names from the performance itself.** For each featured performance, take the item title, composer, raga and tala from the performer's or institution's own description, and confirm them against a second source. If a detail is not stated anywhere, leave it out.
5. **No lyrics at launch.** Songbook is Phase 2. When it returns, every lyric comes from a published text in its original script, with a transliteration and a literal translation, checked by a reader of that language (Telugu, Hindi or Braj, Malayalam, Odia, Sanskrit, Meitei, Assamese). Nothing is written from memory or generated.
6. **Mudras from the text.** Each mudra's name and meanings cite the Abhinaya Darpana verse, and each drawing is checked by the advisor against a real hand.
7. **A person checks, not a tool.** AI can draft and find sources, but only the advisor (or the Telugu reader, for Telugu) can mark a fact checked. The fact sheet records who checked it and when.
8. **Practitioner read for each form.** The advisor checks all eight rooms. Where the advisor is not trained in a form, a practitioner or scholar of that form reads its room too; until then the room says "practitioner check pending".
9. **Telugu from checked English.** Translate a room only after its English is checked, so an error is not carried into both languages.
10. **Spot check before launch.** Pick 20 facts at random across the site and trace each to its source. If any one fails, the whole room it came from goes back to draft.

## 9. Award readiness

The site is judged twice: once on how it looks and feels, once on how it is built. Both bars are written here so they can be checked before entry, not hoped for.

### 9.1 How the juries score

| Award             | How it is judged                                                                                                                                                                                                                                                |
| ----------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Awwwards          | At least 18 jurors score Design 40%, Usability 30%, Creativity 20%, Content 10%. 6.5 or more earns an Honorable Mention; the highest scores win Site of the Day. Site of the Day winners go to a developer jury, and a score above 7 earns the Developer Award. |
| CSS Design Awards | Judges score UI, UX and Innovation. An average above 8.0 earns Website of the Day; above 6.0 earns Special Kudos.                                                                                                                                               |

Sources: Awwwards' evaluation page (awwwards.com/about-evaluation) and an award reference for CSSDA (webdesignawards.io/awards/cssda), read Dec 15. Check each award's current rules and fees before entering.

### 9.2 What earns each score here

| Criterion      | What this site does                                                                                                                                                                                                                                                               |
| -------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Design         | The lamp-lit stage and paper, hard seams between acts, sculptural Telugu display type. Each form room takes one accent colour sampled from real photographs of that form's own costume or stage, tuned by eye against paper and stage, never a generated palette, and AA on text. |
| Usability      | Every room is two taps from the entrance. The language switch keeps your place. Works by keyboard and touch, mobile first, reduced motion fully supported.                                                                                                                        |
| Creativity     | A tala instrument you can play; mudras that draw themselves; each rasa opens a real performance at the moment it shows; the curtain that opens the museum.                                                                                                                        |
| Content        | Real artists' performances, credited; short checked text in English and Telugu; sources one tap away. This is where most culture sites are thin, and where this one should lead.                                                                                                  |
| Implementation | The targets in 9.3, met on every room, in both languages.                                                                                                                                                                                                                         |

### 9.3 Implementation targets

- **Speed:** the phone targets and budgets in 10.4, on every room, in both languages. Lighthouse 95 or more for performance, accessibility, best practices and SEO, aiming for 98 on performance.
- **Markup:** semantic landmarks, one h1 per page, headings in order, real buttons and links, every page's text readable with JavaScript off.
- **Search and sharing:** sitemap, hreflang for English and Telugu, a designed share image per room (no AI dancers), VideoObject data for each embed taken from the source's own details.
- **Fonts and images:** Telugu display font subset to the characters used, preloaded, with no layout shift on swap. Images in AVIF or WebP with fixed sizes.
- **Motion:** View Transitions between rooms; only transform, opacity and clip-path animate; no animation library.
- **Clean run:** no console errors or warnings, no third-party script before the visitor presses play, no broken links.

### 9.4 Signature moments

Each is recorded under 4× CPU throttling and must show 5% or fewer dropped frames, no task over 50 ms and no layout shift. A moment that plays while its page loads (the opening curtain, the room morph) is measured from the point the framework finishes hydrating, and its animation must be compositor-only (amendment 0004).

| Moment              | Bar                                                                                                                                                                                                                                                     |
| ------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Opening curtain     | A non-blocking, CSS-only tonal lamp reveal settles over 1.6 s on the abhinaya easing (`pointer-events: none`). The stage plate and title paint immediately at `t = 0`, so the entrance never blocks interaction or delays LCP; reduced motion skips it. |
| Act change          | A vertical clip-path wipe in 600 ms between acts, with no flash of the old scene.                                                                                                                                                                       |
| Into a form room    | The form's card on the entrance morphs into its room's heading in 800 ms (View Transitions). Back reverses it.                                                                                                                                          |
| Mudra constellation | The drawn mudras draw in on an Adi stagger (4+2+2). Labels never cover a hand. Tap or focus opens a mudra large in 300 ms.                                                                                                                              |
| Tala strike         | Sound within 15 ms of the strike; the ring starts on the same frame. Labelled synthesized, muted on request.                                                                                                                                            |
| Navarasa aura       | The colour temperature moves over 800 ms with no banding, text stays AA throughout, and each rasa opens its performance at the right moment.                                                                                                            |

### 9.5 Submission kit

- A making-of page on the site: the idea, the research, the design system, who made it, and plainly which images are AI mood art (3.3).
- A 30 to 60 second screen recording at laptop and phone sizes, in both languages, showing the six moments.
- Six to eight stills, a one-paragraph description and the credits list.
- Enter only after the 6.2 checklist and 9.3 targets pass. Entering, and any entry fee, is yours.

### 9.6 Polish pass before entry

- Designed focus rings, text selection colour, 404 page and loading states in the museum's style.
- Favicon set and share images checked on WhatsApp, X and LinkedIn.
- Every room checked at 360, 390, 768, 1280 and 1440 px wide, in both languages, light and reduced motion.
- One read-through by someone who has never seen the site, noting where they get lost.
- Nothing on the site says "verified", "audited" or "coming soon" unless it is true.

## 10. Mobile first and speed

Most visitors in India will arrive on a phone, and jurors check phones too. The phone is the main design, and the laptop is the enhancement.

### 10.1 What the Nov 30 build does on a phone

Read from the code on Dec 15, not yet measured on a device.

| Problem                                                                                                                        | Effect on a phone                                                          |
| ------------------------------------------------------------------------------------------------------------------------------ | -------------------------------------------------------------------------- |
| Every image except the hero is set to load eagerly                                                                             | The home page pulls about 1.2 MB of pictures before the visitor scrolls    |
| One JPG per picture, image optimisation turned off, no sizes                                                                   | A phone downloads desktop-width files                                      |
| The ember canvas runs from the layout on every page, all the time                                                              | Drains battery and competes with taps for the main thread                  |
| Four font families, including Telugu in three weights and a code font                                                          | Slow first text, layout shift when fonts swap                              |
| Layouts written for wide screens first in places (54 large-screen rules, 1 medium) and every act stacked on one long home page | Long scroll, heavy first load, small-screen layouts that are afterthoughts |
| Two lockfiles (npm and pnpm)                                                                                                   | Builds can differ between machines                                         |
| Older major versions: Zod 3, TypeScript 5.8, lucide 0.511                                                                      | Larger, slower tooling than current releases                               |

### 10.2 Stack (latest releases, checked on npm Dec 15)

- **Next.js 16.5** static export, Turbopack builds, React Compiler on.
- **React 19.3**, server components by default; client code only in the playable islands.
- **Tailwind CSS 4.3**, mobile-first: base styles are the phone, only min-width rules above it.
- **TypeScript 7.0** (the native compiler) if Next 16.5's type check runs on it; otherwise the newest version it supports.
- **Zod 4** for content validation at build time only, never shipped to the browser.
- **Icons** inlined as the dozen SVGs actually used; the lucide package goes.
- **pnpm only**; delete the npm lockfile.
- **Hosting** on a static CDN with edge locations in India, HTTP/3, Brotli, immutable caching for hashed files and a short cache for HTML.

### 10.3 Mobile-first rules

- Design and build every room at 360 and 390 px first, in Telugu as well as English, then widen.
- One column by default. Side-by-side layouts appear only where the screen is wide enough to earn them.
- Use small-viewport units (svh, dvh) for full-screen scenes, never vh, and respect safe-area insets.
- Nothing depends on hover. Touch targets at least 44 px. Main navigation sits in the thumb zone on phones.
- On a phone, the entrance shows the hero and an index of acts; each act's interactive piece loads as it comes near the screen.
- On Save-Data, a slow connection or a low-end device, the ember canvas and shader stay off and embeds show their poster only.

### 10.4 Speed rules and budgets

Measured with Lighthouse's mobile preset (mid-range Android, throttled 4G) using applied (devtools) throttling, median of three runs, and with real-user Web Vitals after launch (amendment 0004).

| Measure                                | Target per page                                                                                                                      |
| -------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------ |
| Largest Contentful Paint               | 1.8 s or less                                                                                                                        |
| Interaction to Next Paint              | 150 ms or less                                                                                                                       |
| Cumulative Layout Shift                | 0.05 or less                                                                                                                         |
| Total Blocking Time                    | The empty Next.js page's TBT, measured the same way, plus at most 50 ms (amendment 0004; 211 ms with Next 16.5)                      |
| First-load JavaScript                  | The Next.js framework baseline plus at most 20 KB of the museum's own code, compressed (amendment 0003; about 192 KB with Next 16.5) |
| Everything needed for the first screen | 400 KB or less, compressed: every request that starts before LCP (amendment 0004)                                                    |
| Font files                             | three at most, critical ones preloaded                                                                                               |

- **Images:** a build step makes AVIF and WebP at 480, 768, 1280 and 1920 px, with srcset and sizes. Only the first-screen image loads eagerly with high priority; every other image loads lazily with a tiny colour placeholder.
- **Fonts:** self-hosted through next/font. Drop the code font. The Telugu display face is cut to the characters the site uses. Body text uses one variable file per script.
- **JavaScript:** the tala instrument, mudra constellation, navarasa and the canvas load only when their section comes near the screen. The canvas leaves the shared layout, lives on the entrance only, and pauses when hidden or off screen.
- **Navigation:** View Transitions between rooms, and the next likely room prerendered with Speculation Rules, so a room opens without waiting. Pages stay back-forward cache friendly.
- **Embeds:** the poster facade from 4.2; the player's connection opens only when the visitor reaches for play.
- **CSS:** split by room so a page loads only its own styles; the first screen's CSS inlined.
- **Checks:** Lighthouse CI on the mobile preset runs on every pull request and fails any page over budget. After launch, Web Vitals from real visits are recorded without cookies.
