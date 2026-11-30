# AI media prompt pack

Prompts for generating the theatre's video and audio, the tradition plates and the mudra stills with external AI tools. Everything is planned around the timings already in `content/studies/*.json`, so each clip and each held mudra lands where the theatre's captions and cues expect it.

## Before you generate

- **The project rules currently forbid this media.** CLAUDE.md and SPEC.md ban AI-generated hands, mudras, costume, dancers and performances. Amendment [`0003-ai-reconstruction-media.md`](../amendments/0003-ai-reconstruction-media.md) is drafted for you to accept, edit or reject. Until you accept it, I will store pasted files but not wire them into pages.
- **Everything generated is labelled** "AI reconstruction, not a recorded performance" on screen, in the same way concept plates are labelled today.
- **A guru should check every mudra and footwork moment** before a clip goes live (see the checklist at the end). Expect to regenerate hand shots several times; they are the weakest point of every current model.

## Workflow (in this order)

1. **Stage plate.** One shared stage for all eight traditions, so the whole museum looks consistent.
2. **Dancer reference sheets.** One fictional dancer per tradition, with front, side, back and hands. Every clip for that tradition uses this sheet as its image or character reference.
3. **Audio first.** One 60-second track per study. Video follows the music, not the other way round.
4. **Keyframes, then video.** For each clip, first make a still keyframe from the reference sheet and the stage plate, then animate that keyframe (image-to-video). This keeps the face, costume and stage identical across clips.
5. **Paste the files here.** I trim, stitch, put the audio under the video, check the timing against the cues, and add the `media.json` entries.

## Shared blocks (paste these into every prompt)

**STYLE** (prefix for every image and video prompt):
> Cinematic documentary footage of a classical Indian dance performance in a museum black-box theatre. Dark polished teak stage floor, deep maroon velvet curtain backdrop, single warm amber key light from above-left, soft gold rim light, faint haze. A traditional brass oil lamp stands at front stage-left, lit. 16:9, 24 fps, natural skin texture, true-to-life anatomy, realistic fabric and jewellery, shallow grain, no text, no logos, no watermark, no audience visible.

**CAMERA** (choose one per clip):
- `WIDE`: locked-off wide shot at eye level, full body visible head to feet with floor space around the dancer, feet always in frame.
- `MEDIUM`: locked-off medium shot from the waist up, both hands and face clearly visible and in focus, hands at least 15% of frame height.
- `CLOSE`: close-up of the face and eyes, still camera.

**NEGATIVE** (use wherever the tool accepts a negative prompt):
> extra fingers, fused fingers, missing fingers, six fingers, bent wrists at impossible angles, blurry hands, motion-smeared hands, deformed feet, floating feet, sliding feet, mismatched costume between shots, changing face, modern clothing, western dance, ballet, hip hop, sneakers, microphones, stage text, subtitles, logos, watermarks, audience, smartphone, cartoon, anime, 3D render look, plastic skin, oversaturated colours

**MUSIC STYLE** (suffix for every audio prompt):
> Acoustic traditional ensemble only, live studio recording feel, warm room reverb. No drum kit, no synthesizers, no electronic beats, no western harmony, no autotune. Exactly 60 seconds. The first beat of the cycle (sam) falls at 0:00, so the music starts immediately with no intro silence and keeps a steady tempo throughout.

## 1. Stage plate (one image)

> [STYLE] Empty stage, no people. WIDE. The brass lamp lit at front stage-left, curtain softly lit, a pool of amber light at centre stage where a dancer would stand. Landscape 16:9, 2400 × 1350 px.

Save as `stage-plate.jpg`.

## 2. Mudra hand stills (16 images)

Standard frame for every mudra image:
> Studio photograph of a classical dancer's hand against a plain dark charcoal background, soft key light from the left. Red alta dye on the fingertips and palm edges, one thin gold ring, gold bangles on the wrist. Photorealistic, anatomically correct hand with exactly five fingers, sharp focus on the fingers. Square 1600 × 1600 px.

Then add the mudra line. **Right hand only** unless stated:

| File | Mudra | Hand shape to add to the prompt |
| --- | --- | --- |
| `mudra-pataka.jpg` | Pataka | Single right hand raised, palm facing the camera, all four fingers fully straight and pressed tightly together with no gaps, thumb bent inward and pressed against the side of the palm at the base of the index finger. |
| `mudra-tripataka.jpg` | Tripataka | Same as Pataka, but the ring finger alone is bent down toward the palm; index, middle and little fingers straight and together; thumb bent against the palm. |
| `mudra-ardhapataka.jpg` | Ardhapataka | Index and middle fingers straight and together, ring and little fingers bent down toward the palm, thumb bent against the palm. |
| `mudra-kartarimukha.jpg` | Kartarimukha | Index and middle fingers straight and spread apart in a V like open scissors, ring and little fingers bent down, thumb pressing on the bent ring finger. |
| `mudra-mayura.jpg` | Mayura | Tip of the ring finger touching the tip of the thumb; index, middle and little fingers straight and slightly apart; the shape suggests a peacock's head. |
| `mudra-ardhachandra.jpg` | Ardhachandra | All four fingers straight and together, thumb stretched fully away from the fingers so the hand forms a wide L or crescent. |
| `mudra-arala.jpg` | Arala | Like Pataka, but the index finger is curved and bent forward at its middle joint; the other fingers straight and together, thumb bent. |
| `mudra-mushti.jpg` | Mushti | A firm fist: all four fingers curled tightly into the palm, thumb folded across the front of the curled index and middle fingers. |
| `mudra-shikhara.jpg` | Shikhara | A fist with all four fingers curled into the palm and the thumb raised straight up. |
| `mudra-kapittha.jpg` | Kapittha | A fist with the thumb raised, and the index finger bent over so its tip presses down on the tip of the thumb. |
| `mudra-katakamukha.jpg` | Katakamukha | Tips of the thumb, index finger and middle finger touching together; ring and little fingers raised and slightly curved. |
| `mudra-suchi.jpg` | Suchi | Index finger pointing straight up; middle, ring and little fingers curled into the palm; thumb resting on the curled middle finger. |
| `mudra-alapadma.jpg` | Alapadma | All five fingers spread wide apart and each curved slightly back, fanned out progressively from the little finger to the index like a fully open lotus, palm facing up and outward. |
| `mudra-hamsasya.jpg` | Hamsasya | Tip of the index finger touching the tip of the thumb; middle, ring and little fingers straight and spread apart. |
| `mudra-anjali.jpg` | Anjali (both hands) | Both hands with the palms pressed flat together, fingers straight and together pointing upward, thumbs alongside, held at chest height. |
| `mudra-pushpaputa.jpg` | Pushpaputa (both hands) | Both hands cupped with the fingers together and slightly hollowed, joined along the little-finger edges to form one open bowl facing up, as if holding flowers to offer. |

Save the 16 images with the filenames in the table. `mudra-pataka.jpg` replaces the current `pataka.jpg`, which shows the wrong gesture.

## 3. Per-tradition material

Each tradition section gives a CHARACTER line, a reference-sheet prompt, a landscape plate prompt, an audio prompt and an 8-clip shot list.

**Clip plan:** every study is 60 seconds, cut into 8 clips of 7.5 seconds. Generate 8-second clips; I trim them.

| Clip | Study time | Purpose | Camera |
| --- | --- | --- | --- |
| C1 | 0:00–0:07.5 | Chapter 1 opening | WIDE |
| C2 | 0:07.5–0:15 | First mudra begins at 0:10 (2.5 s into the clip) | MEDIUM |
| C3 | 0:15–0:22.5 | First mudra held until 0:22 (7 s into the clip), then released | MEDIUM |
| C4 | 0:22.5–0:30 | Second lyric line begins at 0:28 | WIDE |
| C5 | 0:30–0:37.5 | Abhinaya on the second line | CLOSE or MEDIUM |
| C6 | 0:37.5–0:45 | Abhinaya or pure dance | WIDE |
| C7 | 0:45–0:52.5 | Second mudra begins at 0:48 (3 s into the clip) | MEDIUM |
| C8 | 0:52.5–1:00 | Second mudra held until 0:58, then final pose | MEDIUM, then hold |

**Prompt assembly for each clip:** STYLE, then CHARACTER, then CAMERA, then the clip's action line, then "Use the reference image for face, costume and jewellery." For hand clips, also paste that mudra's hand-shape line from section 2.

**Audio:** generate one 60 s track per study. If the generator can't hold the tempo exactly, keep the best take anyway: I measure its real tempo and align the cues to it.

### Kuchipudi: Bala Gopala Tarangam

**CHARACTER-KU:**
> A fictional adult female Kuchipudi dancer, not resembling any real person. Silk Kuchipudi costume in deep red with a gold zari border and a single long pleated fan falling from the waist, gold temple jewellery (forehead ornament, necklaces, waist belt), long braid decorated with flowers, ghungroo ankle bells, red alta on fingertips, palms and feet, kohl-lined eyes.

**Reference sheet:**
> [STYLE] Character reference sheet of CHARACTER-KU: front view, side view, back view and a close-up of both hands, all on the same stage, consistent face and costume. Landscape 16:9.

**Plate** (replaces the portrait plate that crops to a head in the theatre):
> [STYLE] CHARACTER-KU standing centre stage in a poised half-seated stance, hands in Pataka at chest level. WIDE, landscape 16:9, 2400 × 1350 px.

**Audio** (`kuchipudi.m4a`):
> Carnatic classical music for Kuchipudi dance, raga Mohanam (pentatonic: Sa Ri Ga Pa Dha), Adi tala at 92 beats per minute. Female vocalist singing the line "Bāla Gopāla Kṛṣṇa pāhi pāhi" from 0:00 to 0:28, then "Nīlameghaśarīra nityānandaṁ dehi" from 0:28 to 0:60. Mridangam, violin, bamboo flute and nattuvangam hand cymbals marking the tala. Brighter, faster rhythmic passage from 0:50 to the end. [MUSIC STYLE]

**Clips:**

| Clip | Action |
| --- | --- |
| C1 | Dancer enters from stage-right with light rhythmic steps, comes to centre, and offers a namaskaram greeting with joined palms. |
| C2 | Dancer raises the right hand into Pataka at shoulder height by 2.5 s and holds it, steady and gentle, eyes following the hand. |
| C3 | Pataka held still and clear until 7 s, then the hand opens and lowers smoothly. |
| C4 | Graceful sideways steps with flowing arm movements; at 5.5 s turns toward the audience with a devotional expression. |
| C5 | CLOSE: face showing loving devotion to the child Krishna, eyes softening and brows gently raised, small smile. |
| C6 | Rhythmic footwork in a half-seated stance, feet striking the floor in time, arms in clean lines. |
| C7 | Dancer steps onto the rim of a large flat brass plate placed centre stage, balancing; at 3 s both hands open into Alapadma. |
| C8 | Balancing on the brass plate rim with small rhythmic movements, Alapadma held clearly until 5.5 s, then a still final pose. |

### Bharatanatyam: Sakhiye Inda Velaiyil, pada varnam

**CHARACTER-BN:**
> A fictional adult female Bharatanatyam dancer, not resembling any real person. Silk Bharatanatyam costume in maroon and gold with three pleated fans of different lengths at the front, gold temple jewellery with head ornaments for the sun and moon, braid with flowers, ghungroo, red alta on fingers and feet.

**Reference sheet:** as for Kuchipudi, with CHARACTER-BN.

**Plate:**
> [STYLE] CHARACTER-BN in a deep half-seated stance (aramandi), knees turned out, arms extended to the sides. WIDE, 16:9, 2400 × 1350 px.

**Audio** (`bharatanatyam.m4a`):
> Carnatic classical music for a Bharatanatyam varnam, raga Anandabhairavi, Adi tala at 92 BPM. From 0:00 to 0:12 the nattuvanar recites rhythmic solkattu syllables, with cymbals and mridangam playing in three speeds. Then a female vocalist sings "Sakhiyē inda vēḷaiyil" until 0:28, and "Anbuḍan aḻaittu vāḍi" from 0:28. Mridangam, violin, veena and nattuvangam cymbals. [MUSIC STYLE]

**Clips:**

| Clip | Action |
| --- | --- |
| C1 | Sharp rhythmic footwork in deep aramandi, arms extended in clean geometric lines, feet striking on the beat. |
| C2 | Comes upright with an expressive face; at 2.5 s the right hand forms Tripataka at shoulder height and holds. |
| C3 | Tripataka held clearly until 7 s, then lowered. |
| C4 | Abhinaya: the dancer, as the heroine, gestures to her friend beside her; at 5.5 s turns, imploring. |
| C5 | CLOSE: longing and gentle urgency, eyes looking far, then softening. |
| C6 | Short rhythmic passage, sideways jumps landing in aramandi. |
| C7 | MEDIUM: at 3 s the right hand forms Katakamukha near the shoulder, as if holding a garland. |
| C8 | Katakamukha held until 5.5 s, then a final pose in aramandi. |

### Kathak: thumri, gat nikas and tatkar in Teentaal

**CHARACTER-KT:**
> A fictional adult female Kathak dancer, not resembling any real person. Ivory angarkha-style long frock with gold border flaring at the hem, fitted churidar, sheer dupatta draped across one shoulder, many rows of ghungroo bells on each ankle, simple gold jewellery, hair in a low bun, red alta on palms and soles.

**Plate:**
> [STYLE] CHARACTER-KT mid-spin (chakkar) with the frock flared in a perfect circle, feet flat on the floor. WIDE, 16:9, 2400 × 1350 px.

**Audio** (`kathak.m4a`):
> Hindustani classical music for Kathak dance, Teentaal (16 beats) at 104 BPM. From 0:00 to 0:28 a male voice clearly recites the tabla theka bols "Dha Dhin Dhin Dha | Dha Dhin Dhin Dha | Dha Tin Tin Ta | Ta Dhin Dhin Dha" with tabla and crisp ankle-bell footwork. From 0:28 a female thumri vocal in raga Khamaj sings "Kāhe cheṛa cheṛa mohe garavā lagāye", with harmonium and sarangi. From 0:50 fast footwork (tatkar) and spins, accelerating to a strong finish on sam. Tabla only, no pakhawaj. [MUSIC STYLE]

**Clips:**

| Clip | Action |
| --- | --- |
| C1 | Thaat: the dancer stands still, one arm curved overhead, the other at the waist, with small elegant neck and wrist movements; then a graceful entrance (amad). |
| C2 | Speaking rhythm syllables aloud with lips moving; at 2.5 s the right hand forms Mayura near the face. |
| C3 | Mayura held until 7 s, then a quick three-part rhythmic ending with three foot stamps. |
| C4 | Gat: a slow, gliding walk, drawing the dupatta across as a veil; at 5.5 s a playful sideways glance. |
| C5 | CLOSE: teasing, mock-annoyed expression, eyes flicking sideways, then a small smile. |
| C6 | Gliding gait continuing, with subtle wrist rotations. |
| C7 | Fast flat-foot footwork (tatkar) with bells ringing; at 3 s the right hand forms Hamsasya at chest level. |
| C8 | Two rapid spins ending on a clean stop, Hamsasya visible at the final pose at 5.5 s. |

### Odissi: Gita Govinda abhinaya ("Lalita lavanga lata")

**CHARACTER-OD:**
> A fictional adult female Odissi dancer, not resembling any real person. Odissi costume of traditional Odisha silk (deep blue with an orange border) with a pleated front panel, silver filigree jewellery, a white temple-shaped crown headpiece (tahiya) on a bun, red alta on palms and feet, ghungroo.

**Plate:**
> [STYLE] CHARACTER-OD in tribhanga, the three-bend posture (head, torso and hips deflected in opposite directions), hands in Alapadma. WIDE, 16:9, 2400 × 1350 px.

**Audio** (`odissi.m4a`):
> Odissi classical music, raga Vasanta, slow lilting cycle at 88 BPM with three beats per cycle. Female vocalist singing Jayadeva's lines "Lalita lavaṅga latā pariśīlana komala malaya samīre" from 0:00 to 0:28, then "Viharati harir-iha sarasa vasante" from 0:28. Mardala drum (the Odishan barrel drum, not mridangam or tabla), bamboo flute, sitar and small gini cymbals. [MUSIC STYLE]

Note: the study says "Rupaka", but Odissi music has its own talas. Ask an Odissi musician which tala this ashtapadi is set to, and regenerate if needed.

**Clips:**

| Clip | Action |
| --- | --- |
| C1 | Mangalacharan: the dancer enters holding flowers, offers them, and bows to touch the earth (bhumi pranam). |
| C2 | Moves into tribhanga; at 2.5 s both hands open into Alapadma beside the face. |
| C3 | Alapadma held until 7 s, then a shift into the square chowka stance. |
| C4 | Abhinaya: Radha in a spring garden, gesturing the breeze and vines; at 5.5 s she looks up, searching for Krishna. |
| C5 | CLOSE: delight and longing as she imagines Krishna dancing. |
| C6 | Sculptural poses shifting fluidly between tribhanga and chowka. |
| C7 | MEDIUM: at 3 s the hands join in Anjali at the chest, in salutation. |
| C8 | Anjali held until 5.5 s, then complete stillness, eyes lowered, in final repose (moksha). |

### Kathakali: Nalacharitham, second day ("Dayite, ni kel")

**CHARACTER-KK:**
> A fictional adult male Kathakali actor in Pacha vesham as King Nala, not resembling any real person. Bright green face paint, a raised white rice-paste border (chutti) framing the jaw, red-tinted eyes, black-lined eyes and eyebrows, a tall gold and red ornamented crown (kireedam), a huge white pleated skirt, a red and gold upper costume with many necklaces, long silver nail extensions on the left fingers.

**Plate:**
> [STYLE] CHARACTER-KK seated on a low stool behind a large tall brass Kathakali lamp with a big flame, face lit by the flame. WIDE, 16:9, 2400 × 1350 px.

**Audio** (`kathakali.m4a`):
> Kathakali music in the Sopana style, raga Maradhanasi, an eight-beat cycle at 92 BPM. Two male singers: the lead strikes a small bronze gong (chengila), the second plays small cymbals (ilathalam), singing in Malayalam "Dayitē nī kēḷ mama vacanam" from 0:00 to 0:28, then "Kamaladaḷalōcanē kāruṇyaśīlē" from 0:28. Chenda (cylindrical drum played with sticks) and maddalam (barrel drum). Powerful chenda crescendo from 0:50. [MUSIC STYLE]

Note: the study labels the tala "Adi". Kathakali names its 8-beat cycle differently. Ask a Kathakali musician which tala is correct.

**Clips:**

| Clip | Action |
| --- | --- |
| C1 | Tiranokku: two attendants hold a hand-held cloth curtain (tirassila); the actor's crown and eyes slowly rise over the top of the curtain, then he lowers it with both hands. |
| C2 | Nala stands in a wide stance; at 2.5 s the right hand forms a firm Mushti at the chest, expressing resolve. |
| C3 | Mushti held until 7 s, eyes intense and steady, then released. |
| C4 | Nala addresses his beloved: extending the hands toward her with a gentle gaze; at 5.5 s his eyes widen with tender emotion. |
| C5 | CLOSE: Kathakali eye expressions (netrabhinaya), eyeballs moving slowly left and right, eyebrows quivering, love and compassion. |
| C6 | WIDE: slow, majestic movements, the skirt swaying. |
| C7 | MEDIUM: a powerful rhythmic flourish (kalasham), then at 3 s the right hand forms Shikhara (fist with the thumb raised). |
| C8 | Shikhara held until 5.5 s, then a final strong pose with the chest lifted. |

### Mohiniyattam: Sopana padam and lasya sway

**CHARACTER-MO:**
> A fictional adult female Mohiniyattam dancer, not resembling any real person. White Kerala kasavu saree costume with a broad gold border and a pleated front fan, gold jewellery, hair gathered in a round bun on the left side of the head ringed with white jasmine, subtle makeup with kohl-lined eyes, red alta on hands and feet, ghungroo.

**Plate:**
> [STYLE] CHARACTER-MO swaying gently in the half-seated stance, torso inclined in a soft curve. WIDE, 16:9, 2400 × 1350 px.

**Audio** (`mohiniyattam.m4a`):
> Kerala Sopana-style classical music for Mohiniyattam, raga Ahiri, Misra Chapu (seven beats: 3 + 2 + 2) at 108 BPM. Female vocalist, slow and serene, singing "Panimatimukhi bālē Padmanābhan" from 0:00 to 0:28, then "Mandahāsasundara Mādhavan" from 0:28. Mridangam, edakka (a small hourglass drum with a gliding pitch), veena and flute. [MUSIC STYLE]

**Clips:**

| Clip | Action |
| --- | --- |
| C1 | Cholkettu invocation: gentle entrance with soft swaying steps, salutation. |
| C2 | Continuous swaying of the torso (andolika); at 2.5 s the right hand forms Ardhachandra and holds. |
| C3 | Ardhachandra held until 7 s, then lowered softly. |
| C4 | Slow lyrical abhinaya; at 5.5 s she turns her gaze downward with a gentle sorrow. |
| C5 | CLOSE: compassion and quiet longing, eyes moist and calm. |
| C6 | Flowing circular body movements with no abrupt motion. |
| C7 | MEDIUM: at 3 s the right hand forms Kapittha near the shoulder. |
| C8 | Kapittha held until 5.5 s, then a serene still final pose. |

### Manipuri: Basanta Ras and Pung Cholom

**CHARACTER-MN** (Ras dancer):
> A fictional adult female Manipuri Ras dancer, not resembling any real person. Stiff cylindrical potloi skirt in green and red with mirror work and gold embroidery, a sheer white veil over the head, an ornate small headdress, a fitted velvet blouse, no ankle bells (bare soft feet), delicate gold jewellery.

**CHARACTER-MN-PUNG** (for C7 and C8 background):
> Two fictional male Pung Cholom drummer-dancers in white dhoti and white turban, each with a pung barrel drum slung at the waist, played with both hands while leaping and spinning.

**Plate:**
> [STYLE] CHARACTER-MN mid-turn with soft rounded arms, the potloi skirt catching the light. WIDE, 16:9, 2400 × 1350 px.

**Audio** (`manipuri.m4a`):
> Manipuri Sankirtana music, devotional, raga Vasanta, steady seven-beat cycle at 108 BPM. Male group vocal singing "Jaya Rādhe Govinda madhuvana vihārī" from 0:00 to 0:28, then "Mṛdaṅga karatāla bāje rasa maṇḍale" from 0:28. Pung barrel drums and large kartal cymbals, with an esraj drone. From 0:50 an energetic Pung Cholom drum climax. [MUSIC STYLE]

Note: the study labels the tala "Misra Chapu", which is a Carnatic name. Manipuri music has its own talas. Ask a Manipuri musician.

**Clips:**

| Clip | Action |
| --- | --- |
| C1 | Sankirtana prelude: blurred background of male singers in white with cymbals; the Ras dancer enters with gliding, rounded steps. |
| C2 | Soft circular arm movements; at 2.5 s both hands form Pushpaputa, offering flowers. |
| C3 | Pushpaputa held until 7 s, then a gentle bow. |
| C4 | Graceful gliding gait (chali) with soft knee bends; at 5.5 s a gentle turn. |
| C5 | MEDIUM: serene, inward devotional expression, veil framing the face. |
| C6 | Slow continuous spiralling movements with no jerks. |
| C7 | Background: CHARACTER-MN-PUNG leaping while drumming. Foreground: at 3 s the Ras dancer's hands open into Alapadma. |
| C8 | Alapadma held until 5.5 s while the drummers spin behind; final still pose. |

### Sattriya: Borgeet and Mati Akhora

**CHARACTER-SA:**
> A fictional adult female Sattriya dancer, not resembling any real person. Traditional Assamese pat silk costume in ivory with red woven motifs, an ivory head cloth, traditional Assamese gold jewellery, red alta on hands and feet, ghungroo.

**CHARACTER-SA-GB** (C1 background):
> Male Gayan-Bayan musicians in white dhoti and white turban, playing khol drums slung from the shoulder and large cymbals (bortal).

**Plate:**
> [STYLE] CHARACTER-SA in the basic Sattriya stance with knees bent and turned out, hands in Anjali. WIDE, 16:9, 2400 × 1350 px.

**Audio** (`sattriya.m4a`):
> Assamese Borgeet devotional music, raga Dhanashri, a five-beat cycle at 112 BPM. From 0:00 to 0:12 a Gayan-Bayan prelude of khol drums and large cymbals. A male vocalist sings in Brajavali "Nārāyaṇa kāhe bhakati karoṁ terā" from 0:12 to 0:28, then "Meri pāmara mana Mādhava ghane ghane" from 0:28. Khol, bortal cymbals and flute. No mridangam or tabla. [MUSIC STYLE]

Note: the study labels the tala "Khanda Chapu", which is a Carnatic name. Sattriya has its own talas. Ask a Sattriya musician.

**Clips:**

| Clip | Action |
| --- | --- |
| C1 | Background: CHARACTER-SA-GB musicians in a line, drumming and swaying; the dancer waits at the side. |
| C2 | The dancer comes centre; at 2.5 s the hands join in Anjali at the chest. |
| C3 | Anjali held until 7 s, then an introduction to the drama with open arms. |
| C4 | Devotional abhinaya with gentle movements; at 5.5 s she looks upward, imploring. |
| C5 | CLOSE: deep devotion and calm surrender. |
| C6 | Grounded movement from the Mati Akhora exercises, knees bent and feet flat. |
| C7 | MEDIUM: at 3 s the right hand forms Pataka at shoulder height. |
| C8 | Pataka held until 5.5 s, then a still final pose. |

## Delivery

Paste files in this conversation. Name them like this:

| Kind | Name | Spec |
| --- | --- | --- |
| Stage plate | `stage-plate.jpg` | 2400 × 1350, JPEG |
| Tradition plates | `plate-<tradition>.jpg` | 2400 × 1350, JPEG |
| Reference sheets | `ref-<tradition>.jpg` | any; I don't publish these |
| Mudra stills | `mudra-<id>.jpg` | 1600 × 1600 |
| Audio | `<tradition>.m4a` or `.wav` | 60 s |
| Clips | `<tradition>-c1.mp4` … `-c8.mp4` | 8 s, 16:9, 24 fps, at least 1280 × 720 |

After you paste, I will:
1. Trim clips to 7.5 s and stitch each study into one 60 s, 1280 × 720, H.264 video with the audio under it.
2. Measure the audio's real tempo and first sam, and align the theatre's beat to it.
3. Add the `media.json` entries.
4. Wire the video as the theatre's clock: captions and cues will follow the real playback.
5. Turn off the synthetic drum where a real track exists.

## Quality check, per clip (before you send it)

- **Hands:** exactly five fingers on each hand in every frame, and the mudra matches the table in section 2 for the whole hold, with no melting or changing fingers.
- **Feet:** both feet in frame on WIDE shots, landing flat and grounded, not sliding.
- **Consistency:** same face, costume colours, jewellery and stage as the reference sheet.
- **Timing:** the mudra starts and ends near the seconds given.
- **No artefacts:** no text, logos, extra people or modern objects.
- **Audio:** the music starts on the first beat with no lead-in, the instruments match the prompt, and there are no electronic sounds.

Regenerate anything that fails. Then have a guru of that tradition watch the stitched 60 s before it goes live.
