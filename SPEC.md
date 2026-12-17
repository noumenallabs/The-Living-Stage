# The Living Stage — Production Next.js Technical Specification (v8.0 Reference)

**Target Stack:** [Next.js 16 (App Router + Turbopack + Cache Components)](https://nextjs.org/blog/next-16) · React 19 · TypeScript 5.x · [Tailwind CSS v4 (CSS-first `@theme`)](https://tailwindcss.com/docs/guides/nextjs) · Zod · WebGL1/Canvas2D · Web Audio API · Playwright  
**Scope:** Independent, bilingual (English / Telugu) digital museum exhibition covering all **8 Sangeet Natak Akademi classical dance traditions** ([Sangeet Natak Akademi](https://sangeetnatak.gov.in/sections/dance)), **8 verified Performance Studies**, **9 Navarasa emotions** (_Natya Shastra_ Ch. 6 + _Shanta_), **16 _Abhinaya Darpana_ mudras** ([Abhinaya Darpana Reference](https://maargxupsc.com/study-material/art-and-culture/mudras-and-hand-gestures/)), and **5 classical rhythmic cycles** (Carnatic + Hindustani).

---

## 1. Architecture & Rendering Strategy

Adopt a **Server-First App Router architecture** ([Next.js Server & Client Components](https://nextjs.org/docs/app/getting-started/server-and-client-components)) where all cultural dossiers, citations, metadata, and static shells render as React Server Components (RSC) with zero client JS overhead, and only the 6 interactive exhibition instruments ship as isolated `'use client'` islands.

| Layer               | Technology & Pattern                                                                                                       | Rationale                                                                                                                  |
| :------------------ | :------------------------------------------------------------------------------------------------------------------------- | :------------------------------------------------------------------------------------------------------------------------- |
| **Framework**       | [Next.js 16 App Router](https://nextjs.org/docs/app) (`src/` directory, `turbopack`)                                       | Nested persistent layouts, `generateStaticParams` for all 8 traditions, typed Metadata API, streaming Suspense.            |
| **Styling**         | [Tailwind CSS v4](https://tailwindcss.com/docs/guides/nextjs) (`@tailwindcss/postcss`, `@import "tailwindcss";`, `@theme`) | CSS-first design tokens directly in `globals.css`; eliminates `tailwind.config.js` and keeps production CSS compact.       |
| **Typography**      | `next/font/google` (`Cormorant_Garamond`, `Inter`, `JetBrains_Mono`, `Noto_Serif_Telugu`)                                  | Self-hosted at build time, zero FOUC, zero external font-network stalls.                                                   |
| **Validation**      | `zod` schemas on all JSON dossiers, studies, and search queries                                                            | Guarantees zero `[object Object]` bugs, enforces verified source URLs on every record at build time.                       |
| **Media**           | `next/image` (AVIF/WebP, `priority` on Hero, `sizes` tuned for 390px/1440px)                                               | Replaces base64 inlining from the single-file prototype with responsive edge-cached plates.                                |
| **Audio & Shaders** | Pure Web Audio API + Pure WebGL1/GLSL (Canvas2D fallback)                                                                  | Zero heavy 3D/audio npm bloat; strict user-gesture unlock (zero autoplay); DPR capped at `1.5`.                            |
| **QA & Regression** | Playwright (`390×844` mobile + `1440×900` desktop, EN + Telugu + Reduced Motion)                                           | Enforces `0` console errors, `0` broken images, `0` horizontal overflow, `>= 44px` touch targets, `telugu_min_lh >= 1.75`. |

### Project Scaffolding

```bash
npx create-next-app@latest the-living-stage --typescript --tailwind --eslint --app --src-dir --import-alias "@/*"
cd the-living-stage
npm install zod lucide-react
npm install -D @playwright/test axe-core
```

---

## 2. Repository & App Router Directory Structure

```text
src/
├── app/
│   ├── globals.css                        # Tailwind v4 @theme tokens + Telugu ligature rules
│   ├── layout.tsx                         # Root fonts (next/font), skip-link, WebGL backdrop shell
│   └── [locale]/                          # Dynamic locale segment: "en" | "te"
│       ├── layout.tsx                     # Persistent TopBar, Mobile ThumbDock, Footer, DrawerProvider
│       ├── page.tsx                       # Home Exhibition (Acts I–V) — Server Component shell
│       ├── atlas/page.tsx                 # Interactive Survey-of-India Atlas + Compare Mode
│       ├── traditions/[id]/page.tsx       # Statically generated dossiers for all 8 traditions
│       ├── theatre/page.tsx               # 8-Tradition Performance Screening Room (?study=kuchipudi&t=14000)
│       ├── navarasa/page.tsx              # Nine Sacred Emotions Chamber (Natya Shastra Ch. 6)
│       ├── mudras/page.tsx                # 16-Hasta Abhinaya Darpana Studio + Compare Mode
│       ├── songbook/page.tsx              # Bilingual Tarangam & repertoire verses with Jump-to-Cue
│       ├── lineage/page.tsx               # Documented masters & oral-lineage confidence badges
│       ├── archive/page.tsx               # Rights states, provenance disclosures & audited sources
│       └── search/page.tsx                # Instant bilingual search across all verified corpora
├── components/
│   ├── shell/                             # TopBar, MobileThumbDock, OpeningCurtain, SlideOverDrawer
│   ├── islands/                           # Isolated 'use client' interactive exhibition engines
│   │   ├── AtmosphericShader.tsx          # WebGL1 temple-lamp cone + gold embers + beat pulse
│   │   ├── EightWorldsGallery.tsx         # Act II mobile snap-deck + desktop shutter-wipe stage
│   │   ├── IndiaOriginMap.tsx             # Survey-of-India-aligned SVG map + 8 lat/lon pins
│   │   ├── MudraConstellation.tsx         # Act III interactive SVG overlay + 16 calligraphic SVGs
│   │   ├── PerformanceTheatre.tsx         # 8-study switcher, waveform scrubber, overlapping cues, rights gate
│   │   ├── CymaticTalaMandala.tsx         # Canvas2D 5-tala brass mandala + Web Audio synthesizer
│   │   └── NavarasaChamber.tsx            # 9-emotion interactive aura stage + keyboard 1–9 nav
│   └── ui/                                # HairlineTrigger, SegmentedControl, ConfidenceBadge, SourceLink
├── lib/
│   ├── audio/soundscape.ts                # Pure Web Audio Tanpura (4-string) + Mridangam/Tabla/Manjira
│   ├── geo/indiaProjection.ts             # cos(22°) equirectangular projection + Survey of India boundary
│   ├── schemas/exhibition.ts              # Strict Zod schemas for all verified cultural records
│   └── i18n/dictionaries.ts               # Verified EN / TE UI strings (including తంబురా / చలనం)
├── data/
│   ├── traditions.json                    # All 8 traditions (treatises, instruments, repertoire, masters, URLs)
│   ├── studies/                           # 8 JSON Performance Studies (kuchipudi.json ... sattriya.json)
│   ├── mudras.json                        # All 16 verified Abhinaya Darpana hastas
│   ├── navarasa.json                      # All 9 verified Natya Shastra rasas
│   └── talas.json                         # Adi (8), Rupaka (3), Misra Chapu (7), Khanda Chapu (5), Teentaal (16)
└── public/images/                         # 12 fine-art plates (hero-desktop, hero-mobile, theatre, mudras, footwork, 8 portraits)
```

---

## 3. Design System, Color Contrast & Telugu Typography Contract

Define all semantic tokens inside `src/app/globals.css` using Tailwind CSS v4 `@theme`:

```css
@import "tailwindcss";

@theme {
  --color-stage: #11100e;
  --color-stage-deep: #0d0c0a;
  --color-ink: #191713;
  --color-paper: #f3efe7;
  --color-body: #25221d;
  --color-gold: #c49b63;
  --color-gold-bright: #e8c794;
  --color-vermilion: #a14835;
  --color-indigo: #39435e;
  --font-serif: var(--font-cormorant), Georgia, serif;
  --font-sans: var(--font-inter), system-ui, sans-serif;
  --font-mono: var(--font-jetbrains), ui-monospace, monospace;
  --font-telugu: var(--font-noto-telugu), serif;
}
```

### Non-Negotiable Visual & Accessibility Rules

1. **WCAG 2.2 AA Surface Polarity:**
   - `--color-gold` (`#C49B63`) is **strictly forbidden as text on `#F3EFE7` paper** (2.23:1 contrast fails AA); use it **only on dark `#0D0C0A` / `#11100E` stage surfaces** (7.44:1).
   - Use `--color-vermilion` (`#A14835`, 5.24:1) and `--color-indigo` (`#39435E`, 8.56:1) for accents and links on paper surfaces.
2. **Telugu Unicode (`ottulu` Conjunct) Protection:**
   - All Telugu body, label, caption, and dock text (`[lang="te"], .te`) MUST enforce `line-height: 1.85`, `letter-spacing: 0`, `text-transform: none`, and `padding-block: 0.08em` so stacked subscript conjuncts (`స్థ`, `ద్మ`, `జ్ఞ`, `ష్ణ`) never clip or detach.
   - Display H1 Telugu headlines (`.hero-title`) use `line-height: 1.38` with `padding-block: 0.12em` for sculptural rhythm without clipping.
3. **Zero Boxy Chrome & Native Scroll Only:**
   - Zero raw `<select>` dropdowns in Theatre or Studio controls (use hairline segmented buttons with `min-height: 44px`).
   - Zero scroll hijacking (`wheel` interception is forbidden); native browser scrolling only, paired with `IntersectionObserver` + scroll-sweep reveals so `[data-shutter]` images never remain hidden.
   - Relocate `Colophon & Provenance` into the footer (never `position: fixed` floating over CTAs or section seams).
4. **Reduced Motion:** Respect both `@media (prefers-reduced-motion: reduce)` and a user-controlled `html[data-reduced-motion="true"]` toggle that freezes WebGL/Canvas animations, bypasses the opening curtain instantly, and disables CSS transforms.

---

## 4. Typed Data Layer & Rights-Revocation Contract

Validate all JSON files at build time inside `src/lib/schemas/exhibition.ts` using Zod:

```ts
import { z } from "zod";

export const SourceSchema = z.object({
  title: z.string().min(1),
  publisher: z.string().min(1),
  url: z.string().url(),
});

export const MomentCueSchema = z.object({
  id: z.string(),
  startMs: z.number().int().nonnegative(),
  endMs: z.number().int().positive(),
  type: z.enum(["context", "gesture", "music", "study", "lyric"]),
  titleByLocale: z.object({ en: z.string(), te: z.string() }),
  descriptionByLocale: z.object({ en: z.string(), te: z.string() }),
  mudras: z.array(z.string()).default([]),
  lyric: z
    .object({
      local: z.string().optional(),
      te: z.string().optional(),
      iast: z.string().optional(),
      en: z.string(),
    })
    .optional(),
});

export const TraditionSchema = z.object({
  id: z.enum(["kuchipudi", "bharatanatyam", "kathak", "odissi", "kathakali", "mohiniyattam", "manipuri", "sattriya"]),
  name: z.string(),
  localName: z.string(),
  state: z.string(),
  musicSystem: z.string(),
  musicGroup: z.enum(["Carnatic", "Hindustani", "Regional"]),
  canonicalTexts: z.array(
    z.union([
      z.string(),
      z.object({
        title: z.string(),
        author: z.string().optional(),
        period: z.string().optional(),
        note: z.string().optional(),
      }),
    ]),
  ),
  keyInstruments: z.array(z.union([z.string(), z.object({ name: z.string(), role: z.string().optional() })])),
  signatureRepertoire: z.array(
    z.union([z.string(), z.object({ name: z.string(), description: z.string().optional() })]),
  ),
  documentedMasters: z.array(
    z.object({
      name: z.string(),
      era: z.string().optional(),
      contribution: z.string(),
      confidence: z.enum(["documented", "traditional account", "disputed"]),
    }),
  ),
  sources: z.array(SourceSchema).min(2),
});
```

- **Rights-Revocation Gate (`rightsState: "active" | "revoked"`):** When a study enters `revoked` state (either via CMS metadata or the interactive Rights Revocation simulation button), immediately suppress the stage media element and render a dignified archival placard while keeping **100% of bilingual transcripts, Moment Cue timestamps, and audited source links accessible**.

---

## 5. Interactive Exhibition Modules (`'use client'` Islands)

### 5.1 Act I — Proscenium & `AtmosphericShader.tsx`

- Full-bleed `100svh` proscenium using `<picture>` / `next/image` art direction (`16:9` desktop plate at `>= 960px`, `9:16` vertical portrait on `< 960px`, `object-position: 50% 18%` mobile / `76% center` desktop).
- Subtle WebGL1 volumetric temple-lamp cone (`opacity: 0.36`, `mix-blend-mode: screen`) shifting RGB temperature via `setMoodRGB(r, g, b)` per tradition/rasa and blooming via `triggerBeatPulse(intensity)` on Tala Sam beats.
- Cap `devicePixelRatio` at `1.5`, auto-pause on `document.hidden`, and fall back silently to Canvas2D if WebGL is unavailable.

### 5.2 Act II & Atlas — `EightWorldsGallery.tsx` + `IndiaOriginMap.tsx`

- **Geographic Accuracy Mandate:** `src/lib/geo/indiaProjection.ts` projects a **Survey-of-India-aligned boundary** (`67.2°E–98.4°E`, `6.2°N–37.8°N`) using `cos(22°)` equirectangular aspect correction into a `360×400` SVG viewBox — depicting the complete northern **Jammu & Kashmir and Ladakh** crown, **Gujarat** (Rann of Kutch, Gulf of Kutch, Kathiawar/Saurashtra, Gulf of Khambhat), **Sikkim**, **Arunachal Pradesh** and all Seven Sisters, **Lakshadweep**, and **Andaman & Nicobar** islands.
- Plot all 8 origins from exact lat/lon coordinates (`Kuchipudi 16.25°N, 80.92°E`, `Thanjavur 10.79°N, 79.14°E`, `Lucknow 26.85°N, 80.95°E`, `Bhubaneswar 20.27°N, 85.84°E`, `Thrissur 10.52°N, 76.21°E`, `Thiruvananthapuram 8.52°N, 76.94°E`, `Imphal 24.82°N, 93.94°E`, `Majuli 26.95°N, 94.17°E`).
- **Desktop (`>= 960px`):** `100svh` split-stage (`52fr / 48fr`) with sibling-dimmed 8-tradition index (inactive opacity `0.58`, active `1.0`), vertical `clip-path` shutter wipes on hover/focus, and a floating `Origin Atlas` SVG map synced bidirectionally.
- **Mobile (`< 960px`):** `86svh` horizontal `scroll-snap-type: x mandatory` deck with top bar offset `calc(var(--top-h) + var(--safe-top) + 12px)` so the Origin Map pill never collides with the fixed header.
- **Atlas Route (`/atlas`):** Constrain map SVG to `max-height: 520px; width: auto;` so the entire peninsula frames cleanly inside one desktop viewport above the filterable 8-tradition grid and side-by-side **Compare Mode** table.

### 5.3 Act III & `/mudras` — `MudraConstellation.tsx`

- Warm `#F3EFE7` archival parchment spread displaying the crimson-alta hands plate with an interactive SVG node constellation (`Alapadma`, `Pataka`, `Mayura`, `Anjali`, `Tripataka`, `Katakamukha`) using `paint-order: stroke; stroke: rgba(17,16,14,0.92); stroke-width: 4.5px;` halos for legibility over skin and gold rings.
- On `< 640px`, dock the active specimen badge cleanly beneath the image (`position: static; width: 100%`) so 100% of both hands and all 6 hotspots remain unobstructed.
- Full `/mudras` studio displays all **16 verified _Abhinaya Darpana_ hastas** (each with its own bespoke minimalist calligraphic SVG diagram, `Asamyuta` / `Samyuta` filters, side-by-side Compare Mode, and clickable primary source links).

### 5.4 Act IV & `/theatre` — `PerformanceTheatre.tsx`

- **8-Tradition Repertoire Switcher:** Horizontal hairline switcher loading any of the 8 verified studies (`Kuchipudi`, `Bharatanatyam`, `Kathak`, `Odissi`, `Kathakali`, `Mohiniyattam`, `Manipuri`, `Sattriya`) with URL query sync (`?study=kathak&t=14000`).
- **Waveform & Overlapping Cues:** Interactive SVG/Canvas acoustic waveform scrubber with glowing diamond markers at overlapping cue windows (`00:14`, `00:52`), simultaneous Moment Cue cards in the right rail, word-highlighted native-script + IAST + English captions, independent Caption & Note language toggles, and keyboard shortcuts (`Space`, `←/→`, `C`).
- **Viewport Ergonomics:** Constrain desktop `.lst5-viewport` to `max-height: clamp(290px, 42vh, 410px)` so `PLAY` + segmented `SPD`/`CAP`/`NOTE` controls sit 100% above the `900px` desktop fold; on `< 860px`, keep the stage `position: static` with `padding-bottom: 110px` above the floating thumb dock and a right-edge horizontal fade mask on the chapter strip.

### 5.5 Act V — `CymaticTalaMandala.tsx` & `soundscape.ts`

- **5 Classical Cycles:** Carnatic `Adi (8)` (`I₄ O O`), `Rupaka (3)`, `Misra Chapu (7)` (`3+4`), `Khanda Chapu (5)` (`2+3`), and Hindustani `Teentaal (16)` (`4+4+4+4`, Tali on 1/5/13, Khali wave on 9: _Dha Dhin Dhin Dha · Dha Dhin Dhin Dha · Dha Tin Tin Ta · Ta Dhin Dhin Dha_).
- **Pure Web Audio Synthesis:** 4-string Tanpura drone (`Pa-Sa-Sa-Low Sa` with gentle _jawari_ harmonic shimmer), pitched Mridangam/Tabla Dayan & Bayan impulses (open Khali timbre on beat 9 of Teentaal), and Manjira brass bell on Sam. Strictly user-gesture triggered (zero autoplay).
- **Canvas2D Cymatic Brass Mandala:** High-DPI interactive orbital instrument where tapping directly on the ring strikes a beat, emits expanding golden cymatic wave rings, and triggers `AtmosphericShader.triggerBeatPulse()`.
- **BPM Slider:** Explicit `min-height: 44px` touch box with visible `::-webkit-slider-runnable-track` and `::-moz-range-track` (`height: 2px; background: rgba(196,155,99,0.58)`).

### 5.6 `/navarasa` — `NavarasaChamber.tsx`

- Interactive 9-emotion chamber (_Shringara, Hasya, Karuna, Raudra, Veera, Bhayanaka, Bibhatsa, Adbhuta, Shanta_) grounded in Bharata's _Natya Shastra_ (Ch. 6) and Abhinavagupta's _Abhinavabharati_, with keyboard `1–9` / arrow navigation, authentic traditional hue aura synced to `AtmosphericShader`, _Sthayibhava_, presiding deity, _Abhinaya_ eye/brow cues, direct cross-links into Tradition Dossiers and Performance Studies, and verified citations.

---

## 6. Automated Testing & CI Quality Gate

Run Playwright (`npx playwright test`) in CI on every PR across two viewports (`mobile: 390×844 @ 2x`, `desktop: 1440×900 @ 1x`) and three modes (`en`, `te`, `prefers-reduced-motion: reduce`). Every build MUST pass all 10 binary assertions:

| Gate                         | Assertion                                                                                                                                                                                                     |
| :--------------------------- | :------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| **Zero Runtime Errors**      | `pageerror` + `console.error` count === `0` across all 9 routes.                                                                                                                                              |
| **Zero Broken Media**        | Every rendered `<img>` has `complete === true && naturalWidth > 0`.                                                                                                                                           |
| **Zero Horizontal Overflow** | `document.documentElement.scrollWidth <= document.documentElement.clientWidth` on both 390px and 1440px in EN and Telugu.                                                                                     |
| **Header Fit**               | Zero right-edge clipping of `.wordmark` or utility controls at `360px` and `390px` (EN & `తెలుగు`).                                                                                                            |
| **Mobile Touch Targets**     | Zero visible interactive buttons/links/inputs/SVG triggers smaller than `44×44px` on `390×844`.                                                                                                               |
| **Telugu Legibility Floor**  | Computed `lineHeight / fontSize >= 1.75` for all Telugu body/UI/dock elements (`>= 1.35` for display H1) and `letterSpacing === "0px"`.                                                                       |
| **Act II Sync**              | Hovering/focusing or swiping to Kathakali updates both the portrait plate and the active `IndiaOriginMap` pin.                                                                                                |
| **Theatre Contract**         | Switching studies loads the target study's portrait, raga/tala, and sources; `00:14` and `00:52` render `>= 2` overlapping Moment Cues; Rights Revocation suppresses media while keeping transcripts visible. |
| **Dossier Integrity**        | Navigating to any of the 8 traditions renders verified treatises, instruments, repertoire, masters, `>= 2` clickable external source links, and zero `[object Object]` strings.                               |
| **Accessibility Audit**      | `axe-core` WCAG 2.2 AA scan passes with `0` critical or serious violations.                                                                                                                                   |

---

## 7. Phased Implementation Roadmap

1. **Phase 1 — Foundation & Schema Lock:** Scaffold Next.js 16 + Tailwind v4 + `next/font`, commit `src/data/*` verified JSON corpora with Zod build-time validation, and implement `[locale]` routing + persistent TopBar/ThumbDock/Footer/Drawer shell.
2. **Phase 2 — Cartography & Core Acts:** Implement `indiaProjection.ts` + `IndiaOriginMap.tsx`, `AtmosphericShader.tsx`, `EightWorldsGallery.tsx`, and `MudraConstellation.tsx` (all 16 bespoke SVGs).
3. **Phase 3 — Screening Room, Cymatics & Navarasa:** Build `PerformanceTheatre.tsx` (8-study switcher + waveform + Rights Revocation), `CymaticTalaMandala.tsx` + `soundscape.ts` (5 cycles including Teentaal 16), and `NavarasaChamber.tsx`.
4. **Phase 4 — Verification & Edge Deployment:** Run the full Playwright + `axe-core` visual/functional matrix across `390×844` and `1440×900`, audit Core Web Vitals (LCP `< 2.0s`, CLS `0`), and deploy to Vercel or containerized Node 20+ with static pre-rendering (`generateStaticParams`) for all 8 traditions and both locales.
