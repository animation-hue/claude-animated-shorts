# Study 2: railway batch (3 unique shorts, uploaded 2026-12-05)
Private study only. Never upload, publish or copy the videos, scripts, characters or shots. Frames/sheets only; videos are NOT in the repo.
Material: "Railway Tracks" (rail, 64 s), "They Put ... " (put, 73 s, night train, flat-tyre joke), "Perfect Railroads" (perf, 65 s, expansion gaps).
Uploaded copies were 360x640 30 fps, so line widths and fine texture could not be measured. Colour and motion numbers are from 10 fps samples (caption band masked).
Five files were uploaded but two were byte-identical duplicates. The other 8 of the 11 listed videos did not arrive, so this study covers 3 of them.

## Measured (per video)
| | lum mean | lum std | p2 | p98 | saturation | frame-diff med (10fps) |
|---|---|---|---|---|---|---|
| rail | 0.52 | 0.21 | 0.06 | 0.91 | 0.47 | 0.061 |
| put (night) | 0.35 | 0.23 | 0.07 | 0.88 | 0.52 | 0.077 |
| perf | 0.48 | 0.22 | 0.11 | 0.95 | 0.50 | 0.060 |
Matches STYLE_BIBLE targets: deep darks (p2 <= 0.11), bright highlights (p98 0.88-0.95), saturation about 0.5. Night video is darker overall (0.35), but its saturation does not drop.
Scene-cut detector fired 0 times in all three: every change of place is a continuous camera move or a crossfade, never a hard cut.

## Shot / camera language (what to copy as a RULE, not as shots)
- **Camera lives at ground level, close to the thing the story is about.** Extreme low angle on rail head, ballast, tyres, wheels. Macro hero shots of the key object (rail with bolt + gap, thermometer + ruler, flat tyre) fill the whole 9:16 frame.
- **Scale-jump moves:** wide landscape with a tiny character far down the track, then a push/dolly down to a close-up of the object, then to the character's face. 3 sizes per beat: wide establishing (character ~5% of frame height), medium (full body), huge close-up (face fills ~60% of the frame, face partly cropped).
- **Follow-through:** camera tracks along the object (train side, wagon wheels sliding past, rail receding), then settles on the character as the train passes. Long object (train side) used as a wipe/transition between beats.
- **Moves are continuous**: dolly forward along the track, orbit around a seated character, tilt down from sky to ground, crane/tilt-up on a bridge truss. Roll (dutch) on dramatic beats and on the fall/jump.
- **Foreground framing:** out-of-focus ballast, rail ends, train bodies and station posts in the near plane; the character in the mid plane; haze + blurred trees/horizon in the far plane.
- **Place changes by crossfade or object wipe**, ~6-8 frames. Weather/time-of-day changes are done inside one continuous shot (sun -> rain -> back to sun on the same spot).
- **Reaction cadence:** a face/pose change every ~1 s (neutral -> shocked -> grin), comedic beat on a close-up, then pull out.
- Time of day follows the story: sunny blue sky -> rain/grey haze -> golden sunset for the resolution; night-blue + warm interior lamps for the train story.

## Characters (artstyle)
- 2D flat "card" characters placed in the 3D world: a huge round/bean head (about 1/3 of body height), thin black stick legs, tiny hands, torso = a short rounded capsule with painted details (hi-vis vest with reflective stripes, buttons, coat pockets, scarf, belt, tie). Long thin legs, very small feet/shoes.
- Faces: dot/oval eyes with brow lines, small moustache or nose line, minimal mouth; expression set = neutral, worried, shocked (wide eyes + O mouth), smug/grin, sleeping (curved lids), angry (teeth + brows). Ink outline is a thin dark navy/black line, thicker on the head than on limbs.
- Characters are shaded by the scene: dark rim/side shadow on face and body, ground contact shadow, warm interior-lamp tint at night. NOT pure flat.
- Costume = role at a glance: hi-vis orange worker with cap; green-cap conductor; tall top hat / bowler hat gentlemen; striped engineer cap. Strong 2-3 colour palettes per character; contrast with the background hue.
- Background extras are the same style, small, blurred, often crowded in rows (train seats, station platform).

## 3D world / objects
- Low-poly but dense hand-painted look: ballast is a field of individual chunky rocks with painted facets, warm sand/blue-purple shadows, black ink at edges and creases. Rail = chunky I-beam with brown/rust body and lighter top, sleepers pale concrete, black clips. Everything is oversized/simplified and exaggerated (rails wider than a man's torso).
- Props are literal and big: thermometer, ruler/feeler gauge, air pump, tyre, coin, calendar page, newspaper "headline" cards, "YOU'RE FIRED" sign.
- Sets: open countryside (rice fields, palms, trees as lollipop clumps, overhead wires on poles); night station with signs; carriage interior (green seats, wood floor, brass lamp); grand glass-roof station hall (red brick, checkered floor, clock, bunting); desert canyon bridge with orange cliffs.
- Trains: simple big shapes with painted panels, brass trim stripe, big wheels with red hub + rivets, glowing headlamp with bloom.
- Texture variety: every surface has a painted texture with subtle noise, not flat colour (wood grain planks, brick, cliff strata, stone ballast).

## Lighting and grade
- One strong key (low sun or lamp) + cool fill: shadows lean blue/purple, lights lean warm orange. Sun low in shot = long soft shadows on gravel.
- Sky = vertical gradient (deep blue top -> pale horizon), puffy flat white clouds with soft grey base, haze at horizon colour, fog = horizon colour.
- Night: deep indigo sky, warm window lights and headlamp bloom, rim light on carriage roof, wet-looking highlights on metal.
- Effects: spark particles, steam puff, dust puff, rain streaks with grey grade, glow when something heats (rail colour shifts rust -> pink -> magenta -> yellow for hot metal: a colour-coded temperature).
- Slight vignette; high local contrast; no pastel washout.

## Depth of field
- Backgrounds always softly blurred in close-ups (cheap-bokeh, large radius); foreground ballast/rails also blurred when the camera is low. Sharp plane is the character's eyes or the key object. Focus pulls between character and object.

## What to change in OUR pipeline (actionable)
1. CAMS: add a ground-level macro shot library (rail/object close-ups) and 3-size beat template: tiny-wide -> medium -> face close-up. Camera height 0.2-0.6 m on hero beats.
2. Ease-out bursts + continuous dolly; no hard cuts. Crossfade or object-wipe (train side / wagon passing) between places.
3. Characters: bigger heads (1/3 height), thinner legs, 6-expression library, role costumes; ground contact shadow; scene-lit cards (rim + warm tint).
4. Props: oversized, outlined, literal; allow "info props" like thermometer/ruler as 3D-in-world objects.
5. Colour coding of state (cold -> hot) as a visual explainer instead of captions.
6. Night/day sets with the lighting recipes above; bloom on lamps.
7. Keep: no captions (the reference burns one-word captions in; we do not).
