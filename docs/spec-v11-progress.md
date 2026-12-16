# Spec v11 progress

Tracks every requirement in [`spec-v11.md`](spec-v11.md) against who can complete it.

**Who:**
- **Code:** engineering on this repo.
- **Draft:** text or data researched and written in the repo as `draft`, waiting for a person to check it.
- **Person:** needs the owner, the advisor, the Telugu reader, an artist or a service account.

Spec 2.3 says only checked pages go live, so nothing marked Draft counts as done until a person checks it.

**Status:** done, in progress, to do, or blocked (with what it waits for).

## Work packages (code and drafts)

| WP | Scope | Spec | Status |
| --- | --- | --- | --- |
| A | **Reshape for launch.** _A1 done (`632e53e`): Phase 2 routes hidden, simulated studies and fixtures deleted, theatre on embeds, `/kuchipudi` is a short link. A2 and A3 done._<br> <ul><li>Hide songbook, lineage, search and `/study/[id]`</li><li>Delete the fixture studies and simulated studies</li><li>`/kuchipudi` becomes a short link to its room</li><li>Synthesized sound: labelled, muted on request, only on the tala instrument and drone, silent while a video plays</li><li>Remove the 13 AI images (mood images only)</li><li>Mark drafts plainly</li><li>Remove "verified", "audited" and "coming soon" wording</li></ul> | 4.4, 7.1-1, 8.1, 8.2, 8.4, 9.6 | done (`632e53e`, `7e45f84`, `bf7efae`) |
| B | **Embeds.** _Done in A1 except VideoObject (needs upload dates) and the rasa moments (need watch-for timestamps)._<br> <ul><li>Poster facade, privacy-enhanced player, loaded on press</li><li>Timestamped watch-for notes</li><li>Credits beside every embed, and a fallback credit card if the embed fails</li><li>VideoObject data</li><li>Theatre rebuilt on embeds</li><li>Navarasa opens each rasa's moment</li></ul> | 3.1, 4.2, 1.1, 9.3 | done except the rasa moments (need watch-for timestamps from someone who has watched). VideoObject done in `44de1de` without upload dates, which are optional |
| C | **Mobile first and speed.** <ul><li>Image pipeline: AVIF and WebP at 480, 768, 1280 and 1920, with srcset; lazy loading</li><li>Fonts: three files at most, mono dropped, Telugu display subset</li><li>Canvas only on the entrance, paused off screen, off on Save-Data or slow devices</li><li>Islands load near the screen</li><li>Phone entrance shows the hero plus an index of acts</li><li>One column by default; svh and dvh units</li><li>View Transitions and Speculation Rules</li><li>Per-room CSS</li><li>First-load JS ≤ 100 KB</li><li>Lighthouse budgets switched to `error`</li></ul> | 10.3, 10.4, 4.3, 9.3 | in progress (`5b070d7`, `a873db2`, `40527c5`, `5e37884`, `ba19f60`, Dec 16 fixes): image pipeline, three subset fonts, lazy islands and Speculation Rules are done. The first-load JS budget was amended to the framework baseline + 20 KB (amendment 0003). Dec 16, Lighthouse mobile with devtools throttling, 8 pages:<ul><li>CLS 0 everywhere. The Telugu font no longer swaps in late; it was 0.16 on /te/.</li><li>Fonts down from 155 to 111 KB.</li><li>Theatre LCP from 3.6 s to about 1.80 s (poster fixes).</li><li>LCP medians 1.68-1.84 s.</li><li>TBT medians 153-201 ms; an empty Next.js page alone is 149-163 ms.</li><li>First-screen bytes 267-280 KB.</li></ul>Open: amendment 0004 (proposed, the owner's call) would measure with devtools throttling, budget TBT as framework + 50 ms, count first-screen bytes up to LCP, and time load moments from hydration. The Lighthouse assertions stay `warn` until it is accepted. /en/theatre/ (1.84 s) and /te/traditions/kuchipudi/ (1.80 s) sit on the 1.8 s LCP line |
| D | **Stack.** <ul><li>Next 16.5, React 19.3, Tailwind 4.3, TypeScript (newest that Next supports), Zod 4 at build time only</li><li>lucide replaced by inline SVGs</li><li>pnpm only</li><li>React Compiler</li></ul> | 10.2 | done |
| E | **Tala room.** `/[locale]/tala` with the tala instrument, labelled synthesized, with mute; each form's own drum or none. | 1.1, 3.4 | done (`0fa4840`, `d5a8833`). The instrument plays Carnatic talas on a labelled synthesized mridangam and teentaal on a labelled synthesized tabla; it plays no form's beat, so no form is given another form's drum (3.4). Sam, tali and khali text waits for the advisor |
| F | **Search, sharing and polish.** <ul><li>Sitemap, hreflang, a designed share image per room (no figures)</li><li>404 page, focus rings, selection colour, loading states, favicon set</li><li>Making-of page</li><li>Correction and removal form on credits, plus a "last corrected" date</li><li>Text readable with JavaScript off</li></ul> | 9.3, 9.5, 9.6, 2.4 | done (`44de1de`, `c9b1504`, `8fa29eb`). `SITE_URL` must be set before launch; sitemap and canonical URLs use `https://living-stage.invalid` until then |
| G | **Content model.** Fold the 87 claim files into one sourced text file per room. Drop the reviewer and licence registries. Review becomes a name and a date. | 4.4, 2.3 | done (`ddb0f3c`, `f722780`) |
| H | **Room texts (Draft).** _Sources: 21 linked and Britannica dropped (`fbf5315`); `epgp-manipuri-m9` and `sna-sattriya-kendra` were cited by no room and are removed (`53a9979`); every source now has a link or a full book reference. 8.3: the Jayantika claim was rewritten from its source; the lyric, tala and item-name errors went with the studies. Four advisor-confirm facts must stay off the site (see G)._<br> <ul><li>Eight form rooms of 600–900 words, plus mudras, navarasa and atlas, in English with sources and page or section notes</li><li>Section 8.3 fixes applied</li><li>Every source given a link or full book reference; Britannica (T4) dropped</li><li>Fact sheets with two sources for risky facts (8.6)</li></ul> | 2, 8.3, 8.4, 8.6 | draft done (`a03359e`, `ddb0f3c`): eight rooms 602–758 words, 4–12 sources each, fact sheets in `docs/room-drafts/`. Navarasa checked against the Natyashastra, Ghosh and Sahityadarpana (`8fda03c`, `7bc3d89`): fact sheet in `docs/room-drafts/navarasa.facts.md`, catalog corrected. Mudras carry Abhinaya Darpana verse refs; atlas uses the room facts. Waiting for the advisor |
| I | **Performances (Draft).** _Eight embeds chosen and checked by oEmbed (`a5a9428`). Watch-for notes are empty until someone has watched each one (advisor); Telugu item names are left for the Telugu reader._<br> <ul><li>One featured performance per form, from the dancer's or an institution's own channel with embedding on, checked by oEmbed</li><li>Item, composer, raga and tala taken from the uploader's own description</li><li>Watch-for notes with timestamps</li></ul> | 3.1, 7.1-2, 8.6-4 | draft done; watch-for notes wait for the advisor |
| J | **Signature moments.** The six moments in 9.4, each to its bar under 4× CPU throttling. | 9.4, 5.2 | built (`b7c504b` … `dab4bcf`, `84b40a2`); `policy/moments.json` lists the six v11 moments (`32a5b75`) and the motion test measures navigation moments on the page they open (`a1c141a`). Not yet to the bar in this container: the curtain and room morph run alongside Next's ~100 ms start-up tasks (10-46% dropped frames); act wipe, mudra, tala and navarasa swing between 0% and 14% across repeat runs on headless Chromium without a GPU, so they need measuring on the real phone in 6.2 |
| K | **Telugu (Draft).** Telugu text for each room, only after its English is checked (8.6-9). | 2.1, 8.6-9 | machine draft done (`f21002e`, `7d8a378`, `d57b2bf`): all eight rooms and the video titles, written by AI and labelled on every page as a draft no Telugu reader has checked. `teChecked` stays unset. The owner chose to skip the English-first order of 8.6-9 |

## Needs a person

| Item | Spec | Who |
| --- | --- | --- |
| Find the advisor, and check all rooms, the mudra meanings and the watch-for notes | 2.3, 6.2, 7.1-5 | Owner, advisor |
| A practitioner read for each form, or "practitioner check pending" shown on that room | 8.6-8 | Owner |
| A Telugu reader checks every Telugu page | 2.3, 6.2 | Telugu reader |
| 16 mudra line illustrations drawn by a person from reference | 3.2, 7.1-4 | Illustrator |
| Licensed or commissioned photographs for the form rooms | 3.2, 7.1-4 | Owner |
| Write to each featured dancer or institution before launch | 3.1, 6.2, 7.1-6 | Owner |
| Protect `main` so changes land by pull request | 6.2 | Owner (repository settings) |
| Hosting on a static CDN with edge locations in India, HTTP/3, Brotli and caching | 10.2 | Owner |
| Test on a mid-range Android phone and a laptop | 6.2 | Owner |
| A first-time visitor read-through | 9.6 | Owner |
| Name the awards and deadlines, record the screen capture, enter | 7.3, 9.5 | Owner |
| Set `SITE_URL` to the real domain before launch | 9.3 | Owner |
| Accept or reject amendment 0004 (how the speed budgets are measured); if accepted, apply its config changes | 9.4, 10.4 | Owner |
| Update CLAUDE.md and AGENTS.md to the v11 checks; they still describe the v9 gates | 0.1 | Owner (agents may not edit them) |
