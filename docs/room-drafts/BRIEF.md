# Brief: draft one form room for The Living Stage (spec v11)

The Living Stage is a bilingual (English and Telugu) online museum of India's eight classical dance forms, for first-time visitors and students. Each form has a room. You are drafting the English text of one room. An advisor (a working dancer or teacher) will check every fact before it goes live. Your job is to make that check fast and to give them nothing false to catch.

## Rules (from spec v11, sections 0.1, 2 and 8.6)

1. **Truth first.** Every factual statement needs a source you actually opened and read, with the page or section that supports it. If you can't find a real source for a fact, leave the fact out. Never guess a date, name, place, raga, tala, number or locator.
2. **Allowed sources:**
   - Government and institutional pages: indianculture.gov.in, sangeetnatak.gov.in, ignca.gov.in, the institutions' own sites, UNESCO.
   - Sahapedia, and academic journals and books.
   - Practitioners' and scholars' own published writing.
   - **Never cite** Wikipedia (any language), Medium, Scribd, Quora, blogs, AI output, or tourism and coaching sites (testbook, gktoday, drishti, byjus and the like). Encyclopedias such as Britannica may lead you to a fact but never count as its source.
3. **Two independent sources for risky facts:** dates, founders, "first" or "oldest" claims, revival stories, and numbers. If the two disagree, say so in one plain line ("Sources differ on whether …") instead of picking a side.
4. **Each form on its own terms:** talas, drums, music system and costume come from that form's own literature. Never borrow from another form. Kathakali, Odissi, Manipuri and Sattriya do not use Carnatic talas or the mridangam by default.
5. **No lyrics.** Do not quote song texts.
6. **Keep these off the page; they are waiting for the advisor:**
   - Natya Shastra 6.23 as the source line for fourfold abhinaya
   - Kalamandalam founded with Kunjunni Thamburan's patronage
   - Kalamandalam Sathyabhama introducing the side hair bun in 1965
   - Kanak Rele's work with Kavalam Narayana Panicker
7. **Telugu:** leave every `te` field as an empty string. A Telugu reader translates after the English is checked.

## Writing (spec 2.1)

- **Length:** 600 to 900 words of English across the room, in short sections, written like a good museum label: plain, vivid, correct.
- **Terms:** plain language first, with the Sanskrit or regional term in brackets the first time it appears.
- **Sections:** use these, in this order, with these ids:
  - `origins`: Where it comes from
  - `history`: How it grew
  - `look-and-sound`: What makes it look and sound like itself
  - `costume-and-music`: Costume and music
  - `start-here`: One performance to start with. Write 2 or 3 sentences introducing the featured performance named in your task. Use only what is certain from its title and channel, plus general facts about that item type from your sources. Don't describe moments you haven't seen.
  - `see-it-live`: Where to see it live. Name festivals, institutions or seasons, each sourced.
- **Sources per room:** at least three distinct sources across the room.
- **Paragraph sources:** each paragraph lists the sources for every fact in it.

## Output (two files, written only under the folder given in your task; do not touch the repository)

1. **`<id>.json`**, exactly this shape:

```json
{
  "id": "<form id>",
  "status": "draft",
  "sections": [
    {
      "id": "origins",
      "heading": { "en": "Where it comes from", "te": "" },
      "paragraphs": [
        {
          "text": { "en": "…", "te": "" },
          "sources": [{ "sourceId": "<id>", "locator": "<page, section heading or paragraph>" }]
        }
      ]
    }
  ],
  "newSources": [
    {
      "id": "<kebab-id>",
      "tier": "T1|T2|T3",
      "title": "…",
      "publisher": "…",
      "author": "… (omit if none)",
      "year": "… (omit if none)",
      "url": "https://…"
    }
  ]
}
```

- `sourceId` is either an id from the existing source list (`/home/user/The-Living-Stage/content/sources.json`) or an id you add to `newSources`.
- Tiers:
  - T1: primary texts, government or institutional pages of the form's own institutions, UNESCO
  - T2: scholarly books and articles, Sahapedia
  - T3: reputable journalism or practitioner writing

2. **`<id>.facts.md`**, the fact sheet. One row per fact: the fact as stated in the room, the source id, the locator, and a short exact quote (25 words at most) from the source that supports it. For risky facts, give both sources and both quotes. List any fact you dropped for lack of a source in a final section "Dropped", with the reason.

## Before you finish

Re-read every paragraph against the fact sheet. Delete any sentence whose facts are not all in the sheet with a quote. Count the English words (600 to 900). Check that the room has at least three distinct sources.
