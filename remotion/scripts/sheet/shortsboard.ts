// @ts-nocheck
// Vertical (9:16) storyboards for the 3 promo Shorts of "स्कूल का बंद कमरा", drawn with the film's own Style A painters.
import * as S from "../../src/videos/bandkamra/scenes";
const { A } = S;
const person = A.person;
const PW = 540, PH = 960;                    // panel = a 1080 x 1920 frame at half size
/** vertical camera onto the 1920 x 1080 art: centre (cx, cy), zoom k, roll r */
const vcam = (g, cx, cy, k, r, fn) => { const sc = (PH / 1080) * k; g.save(); g.translate(PW / 2, PH / 2); if (r) g.rotate(r); g.scale(sc, sc); g.translate(-cx, -cy); fn(); g.restore(); };
const finish = (g, dark = 0.85) => { A.setSeed(77); A.grain(g, 14); const gr = g.createRadialGradient(PW / 2, PH / 2, PH * 0.25, PW / 2, PH / 2, PH * 0.62); gr.addColorStop(0, "rgba(0,0,0,0)"); gr.addColorStop(1, `rgba(0,0,0,${dark})`); g.fillStyle = gr; g.fillRect(0, 0, PW, PH); };
const black = (g, glow = false) => { g.fillStyle = "#020203"; g.fillRect(0, 0, PW, PH); if (glow) { const gr = g.createRadialGradient(PW / 2, PH * 0.55, 10, PW / 2, PH * 0.55, PH * 0.5); gr.addColorStop(0, "rgba(160,20,30,0.35)"); gr.addColorStop(1, "rgba(0,0,0,0)"); g.fillStyle = gr; g.fillRect(0, 0, PW, PH); } };
/** the new opening of Short 1: Riya sitting on a bench in the dark classroom, seen from behind, creepy light */
function riyaSitting(g) {
  S.haunted(g, { riya: false }); S.night();
  S.horror(g, 960, 640, 900);
  // seated: the figure sits low, its hips at the bench seat; the bench's solid wooden back hides her from the waist down
  const h = 640, feet = 1150;
  person(g, 960, feet, h, "ghost", "stand", "hollow", { back: true });
  const seat = feet - 0.46 * h;
  S.rect(g, 600, seat - 70, 720, 64, "#4a3424", 5);            // top rail of the backrest
  for (let k = 0; k < 3; k++) S.rect(g, 610, seat + k * 56, 700, 44, k % 2 ? "#3a2a20" : "#43301f", 4);   // backrest slats
  S.rect(g, 600, seat + 168, 720, 30, "#2e2118", 4);            // seat edge
  for (const x of [620, 1270]) S.rect(g, x, seat - 70, 30, 360, "#2a1e16", 3);   // legs / posts
  g.fillStyle = "rgba(0,0,0,0.3)"; g.fillRect(0, 0, 1920, 1080);
  S.horror(g, 960, 560, 700);
}
const CTA = "VO: पूरी वीडियो देखने के लिए नीचे दिए लिंक पर क्लिक करें... और ऐसी ही डरावनी कहानियों के लिए, अभी सब्सक्राइब करें!";
const SHORTS = [
  { title: "Short 1 — रिया के साथ क्या हुआ?", panels: [
    ["0–3 s", "Riya sitting from behind, creepy green-red flicker, slow push-in", "VO: स्कूल में आती थी एक छोटी-सी बच्ची... रिया। | giggle, buzz", (g) => { vcam(g, 960, 700, 1.15, 0, () => riyaSitting(g)); finish(g); }],
    ["3–6 s", "Flashback (colour): little Riya smiling in class", "VO: लेकिन एक दिन वो स्कूल के एक कमरे में बंद रह गई... | music box", (g) => { vcam(g, 760, 780, 1.35, 0, () => S.classroom(g)); S.memory(g); }],
    ["6–9 s", "Riya alone in the dark locked room, scared", "VO: और फिर उसके साथ ऐसा क्या हुआ... | heartbeat", (g) => { vcam(g, 960, 640, 1.25, 0, () => S.locked(g)); S.memory(g); }],
    ["9–13 s", "Midnight: the upstairs window lights up, a small figure inside", "VO: कि आज भी उसकी आत्मा इसी स्कूल में भटक रही है? | wind, kids laughing", (g) => { vcam(g, 1240, 470, 1.5, 0, () => S.extNight(g)); finish(g); }],
    ["13–16 s", "Riya floating, back turned, horror light, Dutch tilt", "RIYA (whisper): सर... आप भी मुझे छोड़कर चले जाएंगे?", (g) => { vcam(g, 900, 600, 1.1, -0.1, () => S.haunted(g, { back: true, float: 150, horror: true, rh: 640 })); finish(g); }],
    ["16–17.5 s", "Her head turns all the way round", "SFX bones crack + sting", (g) => { vcam(g, 960, 520, 1.0, 0.1, () => { S.haunted(g, { riya: false }); S.night(); S.horror(g, 960, 700, 1400); person(g, 960, 1960, 1650, "ghost", "stand", "hollow", { back: true, turn: true, clear: true }); }); finish(g, 0.9); }],
    ["17.5–24 s", "The danger-sign door, light under it, push-in to black", CTA + " | laugh echo", (g) => { vcam(g, 960, 520, 1.15, 0, () => S.door(g, { light: true })); finish(g, 0.95); }],
  ] },
  { title: "Short 2 — नए टीचर को कौन-सा राज़ पता चला?", panels: [
    ["0–2 s", "HOOK: the locked door banging, shaking", "SFX धड़ाम ×3 + sting | VO: नया टीचर अमित...", (g) => { vcam(g, 960, 500, 1.15, 0.03, () => S.door(g, { light: true, shake: 18, knock: true })); finish(g); }],
    ["2–5 s", "Amit with the torch on the dark stairs", "VO: और स्कूल का वो कमरा, जो पंद्रह साल से बंद था।", (g) => { vcam(g, 900, 640, 1.15, -0.04, () => S.stairs(g, { k: 0.3 })); finish(g); }],
    ["5–8 s", "Three knocks from inside the door", "VO: आधी रात को उसके अंदर से दस्तक आई... | knock ×3", (g) => { vcam(g, 960, 520, 1.2, 0, () => S.door(g, { knock: true })); finish(g); }],
    ["8–12 s", "Amit close-up, terrified, sweating", "VO: आखिर अमित को उस बंद कमरे का ऐसा कौन-सा राज़ पता चला, कि डर के मारे वो पानी-पानी हो गया? | heartbeat", (g) => { vcam(g, 960, 560, 1.0, 0, () => { S.corr(g); S.night(); person(g, 960, 170 + 2700, 2700, "amit", "stand", "fear"); }); finish(g); }],
    ["12–15.5 s", "The Principal holding the key", "PRINCIPAL: उस कमरे का दरवाजा तो कल रात भी बाहर से बंद था!", (g) => { vcam(g, 1050, 560, 1.0, 0, () => { S.office(g, { principal: false, amit: false, key: true }); S.day(); person(g, 960, 170 + 2700, 2700, "principal", "stand", "fear"); S.rect(g, 1180, 760, 40, 160, "#c9a23a", 4); g.lineWidth = 14; g.strokeStyle = "#c9a23a"; g.beginPath(); g.arc(1200, 720, 48, 0, 7); g.stroke(); }); finish(g, 0.6); }],
    ["15.5–18 s", "The diary's last page: a red line writes itself", "whisper: सर... आज रात फिर मिलेंगे।", (g) => { vcam(g, 1300, 560, 1.15, -0.04, () => S.diary(g, { newLine: 0.7 })); finish(g); }],
    ["18–24 s", "Riya's face half in the dark, then black", CTA + " | Riya's laugh fading", (g) => { black(g, true); vcam(g, 960, 520, 0.95, 0.06, () => { g.globalAlpha = 0.55; S.night(); S.horror(g, 960, 600, 1300); person(g, 960, 3060, 2900, "ghost", "stand", "hollow", { clear: true }); g.globalAlpha = 1; }); finish(g, 0.95); }],
  ] },
  { title: "Short 3 — रिया अब कहाँ है?", panels: [
    ["0–2 s", "HOOK: the school bell ringing by itself, camera shake", "SFX bell + sting | VO: रिया अब कहाँ है?", (g) => { vcam(g, 960, 480, 1.0, 0.03, () => S.bell(g, { ring: 0.2 })); finish(g); }],
    ["2–5 s", "Dolly down the dark corridor to the locked door", "VO: उसकी आत्मा कहाँ है?", (g) => { vcam(g, 960, 470, 1.35, 0, () => S.corr(g)); finish(g); }],
    ["5–9 s", "The door creaks open: Riya floating, back turned", "VO: पंद्रह साल से वो इसी स्कूल के बंद कमरे में कैद है... | creak", (g) => { vcam(g, 900, 620, 1.1, -0.08, () => S.haunted(g, { back: true, float: 160, horror: true, rh: 640 })); finish(g); }],
    ["9–13 s", "Her head turns; lights flicker", "VO: आखिर रिया को इस कमरे में क्यों बंद करके रखा गया है? | bones, buzz", (g) => { vcam(g, 960, 520, 1.0, 0.1, () => { S.haunted(g, { riya: false, flicker: 0.3 }); S.night(); S.horror(g, 960, 700, 1400); person(g, 960, 1960, 1650, "ghost", "stand", "hollow", { back: true, turn: true, clear: true }); }); finish(g, 0.9); }],
    ["13–16 s", "Riya floating, sad, under the flicker", "VO: और उस रात... जब दरवाज़ा खुला... | heartbeat", (g) => { vcam(g, 900, 600, 1.15, -0.05, () => S.haunted(g, { float: 170, horror: true, rexpr: "sad", rh: 680, flicker: 0.35 })); finish(g); }],
    ["16–18 s", "JUMP SCARE: her face pops at the lens, laughing", "SFX sting + Riya's creepy laugh", (g) => { black(g); vcam(g, 960, 540, 1.0, 0.08, () => { S.night(); S.horror(g, 960, 600, 1300); person(g, 960, 3060, 2900, "ghost", "stand", "laugh", { clear: true, talk: 1 }); }); finish(g, 0.9); }],
    ["18–24 s", "Black, faint red glow", CTA + " | the laugh dying out", (g) => { black(g, true); finish(g, 0.6); }],
  ] },
];

// ---- layout: one sheet per Short, 7 vertical panels (4 + 3) with captions ----
const COLS = 4, CAP = 230, GAP = 26, M = 36, SW = M * 2 + COLS * PW + (COLS - 1) * GAP, SH = 110 + 2 * (PH + CAP + GAP);
const wrap = (g, t, x, y, w, lh, max) => { const ws = t.split(" "); let l = "", n = 0; for (const wd of ws) { const tt = l ? l + " " + wd : wd; if (g.measureText(tt).width > w && l) { g.fillText(l, x, y + n * lh); n++; l = wd; if (n >= max) return; } else l = tt; } g.fillText(l, x, y + n * lh); };
const out = [];
for (const sh of SHORTS) {
  const cv = document.createElement("canvas"); cv.width = SW; cv.height = SH; const g = cv.getContext("2d");
  g.fillStyle = "#0e0f14"; g.fillRect(0, 0, SW, SH);
  g.fillStyle = "#e8e4f0"; g.font = "bold 42px sans-serif"; g.fillText(`${sh.title}  ·  9:16 vertical storyboard`, M, 66);
  sh.panels.forEach(([time, pic, snd, draw], i) => {
    const x = M + (i % COLS) * (PW + GAP), y = 110 + Math.floor(i / COLS) * (PH + CAP + GAP);
    const c = document.createElement("canvas"); c.width = PW; c.height = PH; const pg = c.getContext("2d", { willReadFrequently: true });
    pg.fillStyle = "#000"; pg.fillRect(0, 0, PW, PH); draw(pg);
    g.drawImage(c, x, y); g.strokeStyle = "#3a3f52"; g.lineWidth = 3; g.strokeRect(x, y, PW, PH);
    g.fillStyle = "#c8323a"; g.fillRect(x, y, 96, 40); g.fillStyle = "#fff"; g.font = "bold 24px sans-serif"; g.fillText(`#${i + 1}`, x + 12, y + 29);
    g.fillStyle = "rgba(0,0,0,0.65)"; g.fillRect(x + PW - 150, y, 150, 40); g.fillStyle = "#e8e4f0"; g.font = "22px sans-serif"; g.fillText(time, x + PW - 140, y + 28);
    g.fillStyle = "#9fc8e8"; g.font = "bold 21px sans-serif"; wrap(g, pic, x, y + PH + 30, PW, 26, 2);
    g.fillStyle = "#f2c94c"; g.font = "20px sans-serif"; wrap(g, snd, x, y + PH + 92, PW, 26, 5);
  });
  out.push(cv.toDataURL("image/jpeg", 0.88));
}
(window as any).SHORTS_BOARD = out;
