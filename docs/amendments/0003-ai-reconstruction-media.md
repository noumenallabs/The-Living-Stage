# 0003 — Labelled AI reconstruction media

Status: **proposed**. Needs the owner's acceptance; an agent can't edit `SPEC.md`, `CLAUDE.md`, `policy/**` or tests that enforce them.

## Rule

Today, CLAUDE.md ("You MUST NOT") and the matching SPEC section ban AI-generated media for hands, mudras, costume, a dancer or a performance, and allow `ai-concept` only for atmosphere on unrestricted routes.

Proposed wording:

> AI-generated media may show dancers, costume, hands and performance only under the new media origin `ai-reconstruction`, and only when all of the following hold:
> 1. **Labelled:** every image and video with this origin carries a visible on-screen label: "AI reconstruction, not a recorded performance" (en) and its reviewed Telugu equivalent (te). The label is never cropped, hidden or faded out.
> 2. **Reviewed:** the media entry has a `reviewedBy` reviewer of that tradition who has checked every mudra and footwork moment. Until then the entry is `draft` and is not rendered.
> 3. **Not authoritative:** it is never used as the reference image of a mudra on `/mudras`, never on `/kuchipudi`, and never as evidence in a claim. A mudra's reference image stays `commissioned`, `licensed` or `public-domain`.
> 4. **Replaced when possible:** when a recorded performance of the same item becomes available, it replaces the reconstruction.
>
> `ai-concept` keeps its current meaning (atmosphere only, no figures).

## Reason

The theatre has no recordings, so its eight studies play a clock over a still image. The owner chose to bridge the gap with labelled AI reconstructions, made from the prompt pack in `docs/media-briefs/ai-prompt-pack.md`, while recordings are sought.

The rule keeps the museum honest about what a visitor sees. It keeps hand and footwork errors out of anything presented as authoritative, and it makes a tradition-holder's review a condition of publishing.

## Gates affected

- **G4 (media):**
  - `src/content/schema.ts`: add `"ai-reconstruction"` to the `origin` enum.
  - `scripts/validate-content.ts`: `ai-reconstruction` entries need `reviewedBy` before any status other than `draft`, and are rejected as a mudra's `mediaId` or a claim citation.
- **G9 (browser):**
  - The test "concept images are visibly labelled" extends to `[data-origin="ai-reconstruction"]`, including `<video>` elements.
  - The test "restricted routes carry no ai-concept media" also rejects `ai-reconstruction` on `/mudras` and `/kuchipudi`.
- **G6 (policy):** no change.
- **CLAUDE.md:** replace the AI media bullet with the wording above.
