# Study 3: long-form horizontal (5 videos, uploaded 2026-12-05)
Private study only. Never upload/publish/copy the videos, scripts, characters or shots. Videos are NOT in the repo.
Material (uploaded copies are low-res, 240p-480p, 30 fps, 16:9): Buffett story (22.9 min), Chinese chip-smuggling story (19.8 min), AI-bubble/finance story (27.5 min), Anthropic IPO explainer (14.1 min, 480p), stock-market explainer (15 min).
Sampled contact sheets every 25 s + 2-min measurement windows. Line widths/fine texture not measurable at this resolution.

## KEY FINDING: long-form is a DIFFERENT look from the shorts
Shorts = 2D cards in painted 3D world with moving camera. Long-form = **flat 2D vector "stage" scenes** (no 3D): layered flat backgrounds, thin dark outlines, big readable props, camera = slow pan/zoom/parallax on layers. Same character DNA (round white-ish heads, stick limbs), but the world is illustration, not geometry.
=> For long-form we need a 2D layered compositor (Remotion + canvas/SVG layers with parallax), NOT three.js. Reuse our Pen character drawing (toon.ts) and the audio pipeline.

## Format / pacing (measured)
- Duration 14-27 min. Scene changes (hard cuts or wipes) 21-33 per minute in 4/5 videos (one every ~2 s); the infographic-heavy IPO video 9/min. Frame-to-frame motion between cuts is tiny (median diff 0.007-0.024): holds with gentle drift/zoom, characters animate in place.
- Every narrated sentence gets its own picture. Concept per scene = ONE big prop or a small diorama (a bank sign, a jar labelled "AUCTION" with a red 35% fill line, a chart with a green arrow, a clipboard BLACKLIST).
- Chapter/idea breaks use a black screen with white handwritten-script italic text of the key line (several in each video): a rest beat + emphasis.
- Corner marker/watermark small (ignore). One-word dated labels ("AUG 1991", "WEDNESDAY", "DEC 2025") on a calendar or tag to anchor time. No continuous captions in most shots (subtitle line appears only in some).

## Colour / light (measured on 2-min windows)
| video | lum mean | lum std | p2 | p98 | saturation |
|---|---|---|---|---|---|
| buffett | 0.40 | 0.30 | 0.00 | 0.92 | 0.39 |
| chip-smuggling (night thriller) | 0.23 | 0.25 | 0.00 | 0.91 | 0.39 |
| AI-bubble | 0.34 | 0.31 | 0.00 | 0.97 | 0.38 |
| IPO explainer (paper/chart look) | 0.58 | 0.28 | 0.00 | 0.95 | 0.14 |
| stock explainer | 0.42 | 0.30 | 0.00 | 0.92 | 0.34 |
- Deliberately limited palette per scene: 2-3 hues + neutrals. Backgrounds muted (grey-blue, brick red, cream, dark teal); ONE saturated accent (green money/glow, red loss tag, yellow label) draws the eye.
- Mood by time/topic: warm tan/cream paper for explainers and charts; dark navy/teal night with a single lamp pool or monitor glow for secrecy/crime; golden-orange sunset gradient for payoff; green glow = money/chips/good, red = loss/danger.
- Light is painted not simulated: soft radial glow, gradient overlays, vignette, window light shafts, lens flare dots (bokeh circles) in night scenes. Real contrast (p2 ~0, p98 0.9+) => strong darks even in daytime offices.

## Characters
- Same simple recipe: round head, dot eyes, small brows, tiny mouth, thin black outline; body = block/suit shapes with a few painted details (tie, lapel, glasses, hairdos). Many NPCs in crowds are pure silhouettes (black) or tiny.
- Variety by hair/hat/glasses/skin tone/clothes colour; background crowds repeated with tint changes. Face closeups for jokes: wide-eyed shock, side-eye, smirk.
- Characters are mostly in profile-ish or front view behind desks/counters/podiums so the lower body is hidden (cheap to animate: head + arms).
- Anthropomorphised objects/mascots (a smiling green chip, a robot "CLAUDIUS" with a face and screen, a smiling green bar named PROFIT) carry abstract finance ideas.

## Set / prop vocabulary (reusable list)
bank counter + teller cage, boardroom desk with nameplate, trading floor with ticker boards + flying paper, podium with seal, office with city-window + skyline, server room aisle with glowing racks, warehouse shelves, factory with brick chimneys, suburb houses + picket fence, newspaper stands/shops, map with pin + zoom circle, calendar page, clipboard, chart with hand-drawn green arrow, thermometer/pie/gauge infographics, stacks of cash, jar/vault meters, blueprint grid for plans. Everything labelled with short sign text on the object itself.

## Camera / motion
- Mostly locked-off frame + slow push-in or parallax drift (foreground desk and background skyline move at different rates). Occasional whip/horizontal slide to next location; zoom into a map circle; match-cut on a shape.
- Animated infographics: bars grow, arrows draw on, counters tick (numbers scale-pop), pie slices pull out, liquid fills a jar to a dashed line.
- Hard cuts every ~2 s but each scene has internal motion (blinks, head bob, arm gestures, props sliding in with ease-out overshoot).

## Actionable for OUR long-form pipeline
1. New template `templates/longform2d/`: Remotion comp 1920x1080 30 fps; layer stack (bg, mid props, character, fg props, glow/vignette overlay) with per-layer parallax; scene list driven by word timings (one picture per sentence, scene length 1.5-4 s).
2. Component kit: Desk/Counter, Podium, Window+Skyline, Server racks, Trading floor, Map+zoom, Chart (animated arrow/bars), Jar-meter, Calendar, Clipboard, Sign/Label, Character (head+arms, expressions) from our Pen.
3. Palette system: per-scene {bg, accent} from the rules above; night scene preset (dark navy + single lamp pool + bokeh), explainer preset (cream paper), payoff preset (sunset gradient).
4. Black-screen "key line" interstitial in handwriting font, 2-3 s, 1 per ~2 minutes.
5. Pacing target: 20-30 scene changes/min for story chapters, ~10/min for chart chapters. Script every sentence with a visual noun.
6. 14-27 min runtime => render in chunks per chapter, checkpoint each (PROGRESS.md), concat with ffmpeg.
7. Keep our rules: original story/characters/voice; no copying shots; no channel name.
