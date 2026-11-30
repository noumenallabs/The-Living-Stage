# Media staging

AI-generated media received from the owner, checked against `docs/media-briefs/ai-prompt-pack.md`. Nothing here is published: files move to `public/media/` with a `content/media.json` entry only after amendment 0003 is accepted and a reviewer of the tradition signs off.

| File | Check | Notes |
| --- | --- | --- |
| `mudras/mudra-mushti.webp` | Pass | Fist, thumb folded over the curled fingers. Gemini sparkle mark bottom right. 1024 px. |
| `mudras/mudra-kapittha.webp` | Pass | Index finger bent over onto the raised thumb tip, other fingers in a fist. 1024 px. |
| `mudras/mudra-kartarimukha.webp` | Pass | Index and middle fingers in a V, ring and little fingers folded under the thumb. Sparkle mark. 1024 px. |
| `mudras/mudra-tripataka.webp` | Pass | Ring finger bent, index, middle and little fingers straight, thumb bent. Sparkle mark. 1024 px. |
| `mudras/rejected/unknown-wrong-finger-bent.webp` | Fail | A left hand with the little finger bent sideways, which matches no mudra in the pack (probably an Arala attempt; Arala bends the index finger). "AI" badge. |
| `mudras/mudra-arala.webp` | Pass | Index finger hooked forward at its middle joint, the other three straight and together. The thumb stands alongside rather than folding across the palm; acceptable. |
| `mudras/mudra-ardhachandra.webp` | Pass | Fingers together, thumb out at about 90 degrees (L shape). Alta circle motif in the palm. |
| `mudras/mudra-alapadma.webp` | Pass | Fingers spread with the little finger curled most and the index least. Alta circle motif. |
| `mudras/mudra-pataka.webp` | Pass | Four fingers straight and together, thumb folded along the palm. Replaces the incorrect `public/media/pataka.jpg` once approved. |
| `mudras/rejected/mayura-attempt-index-not-ring.webp` | Fail | A left hand with the **index** finger folded under the thumb. Mayura joins the **ring** finger to the thumb. |
| `mudras/mudra-hamsasya.webp` | Pass | Index tip joined to the thumb tip in a loop, the other three fingers straight and spread. |
| `mudras/mudra-suchi.webp` | Pass | Index finger straight up, the others curled with the thumb over them. Shown as a left hand. |
| `mudras/mudra-shikhara.webp` | Pass | Fist with the thumb straight up. |
| `mudras/mudra-anjali.webp` | Pass | Palms pressed flat together and aligned, fingers up, at chest height. |
| `mudras/mudra-pushpaputa.webp` | Pass | Both hands cupped and joined along the little-finger edges. Held upright rather than as a flat bowl; acceptable. |
| `mudras/mudra-mayura.webp` | Pass | Ring finger tip closed on the thumb tip; index, middle and little fingers straight. |
| `mudras/mudra-ardhapataka.webp` | Pass | Index and middle fingers up and together, ring and little fingers folded, thumb flat across them. |
| `stage-plate.webp` | Pass, **published** | Empty stage, lamp front stage-left, light from above-left. It has no figure, so it fits the current `ai-concept` rule. Published as `public/media/stage-plate.jpg` and used as the theatre and study stage. |
| `mudras/rejected/katakamukha-attempt-is-hamsasya.webp` | Fail | Only the index finger meets the thumb, with middle, ring and little fingers up, which is Hamsasya. Katakamukha joins the thumb, index **and middle** fingertips. |

15 of 16 mudras pass; Katakamukha has not been received yet. `mudras-contact-sheet.jpg` puts them on one sheet for a guru's sign-off (the Katakamukha slot is blank).

Common notes:
- The tools add a visible AI mark (sparkle or "AI" badge). I have not removed these marks.
- The images are 1024 px, below the 1600 px asked for. That is fine for the mudra grid, but sharper exports are better if the tool offers them.
- The alta pattern varies: some images have a red line along the palm edge and some don't. For a matching set, add "red alta on the fingertips and a thin red line along the edge of the palm" to every prompt.
