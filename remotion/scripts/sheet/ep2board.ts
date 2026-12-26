// @ts-nocheck
// 16:9 storyboard for "रिया की आत्मा · Episode 2: रोल नंबर 13" in the approved Style A (same painters/cast as Ep 1 + the new Ep 2 props). 6 panels per sheet.
import * as S from "../../src/videos/bandkamra/scenes";
import * as E from "../../src/videos/bandkamra/ep2scenes";
const { A } = S; const person = A.person;
const PW = 800, PH = 450;
const cam = (g, cx, cy, k, r, fn) => { const sc = (PW / 1920) * k; g.save(); g.translate(PW / 2, PH / 2); if (r) g.rotate(r); g.scale(sc, sc); g.translate(-cx, -cy); fn(); g.restore(); };
const finish = (g, dark = 0.8) => { A.setSeed(77); A.grain(g, 12); const gr = g.createRadialGradient(PW / 2, PH / 2, PH * 0.3, PW / 2, PH / 2, PH * 0.85); gr.addColorStop(0, "rgba(0,0,0,0)"); gr.addColorStop(1, `rgba(0,0,0,${dark})`); g.fillStyle = gr; g.fillRect(0, 0, PW, PH); };
const black = (g, red = false) => { g.fillStyle = "#020203"; g.fillRect(0, 0, PW, PH); if (red) { const gr = g.createRadialGradient(PW / 2, PH * 0.55, 10, PW / 2, PH * 0.55, PH * 0.6); gr.addColorStop(0, "rgba(170,20,30,0.4)"); gr.addColorStop(1, "rgba(0,0,0,0)"); g.fillStyle = gr; g.fillRect(0, 0, PW, PH); } };
const cuP = (who, expr, cx = 960, size = 2700, y0 = 170, bg = () => {}) => (g) => { cam(g, 960, 540, 1, 0, () => { bg(); S.A.setNight && 0; person(g, cx, y0 + size, size, who, "stand", expr); }); finish(g, 0.85); };
const cat = (g, x, y, s) => { A.ell(g, x, y, 90 * s, 50 * s, "#1a1a1e"); A.ell(g, x + 95 * s, y - 40 * s, 42 * s, 38 * s, "#1a1a1e"); for (const d of [-1, 1]) S.poly(g, [[x + (95 + d * 22) * s, y - 62 * s], [x + (95 + d * 38) * s, y - 100 * s], [x + (95 + d * 4) * s, y - 72 * s]], "#1a1a1e"); for (const d of [-1, 1]) A.ell(g, x + (95 + d * 16) * s, y - 42 * s, 8 * s, 11 * s, "#c8e86a"); A.line(g, [[x - 85 * s, y - 10 * s], [x - 150 * s, y - 70 * s]], 14 * s, "#1a1a1e"); };
const pageGlare = (g) => { g.save(); g.globalAlpha = 0.5; S.glow(g, 960, 540, 800, "rgba(255,255,255,0.4)"); g.restore(); };
const CTA = "VO: आप होते तो रिया का नाम पुकारते? कमेंट में बताइए... अगला एपिसोड शनिवार शाम 7 बजे: रोल नंबर चौदह।";
const SCENES = [
 { title: "सीन 1 · Cold open + लोक नियम (0:00–0:22)", p: [
  ["0:00", "रात की क्लास: बच्चे अपनी बेंचों पर बैठे, बीच में एक कुर्सी ख़ाली; धीमा push-in", "VO नैरेटर: लोक नियम... अमावस की रात, हाज़िरी में... रिया का नाम मत पुकारना। | ड्रोन, हवा", (g) => { cam(g, 960, 620, 1.12, 0, () => E.classNight(g, { kids: true })); finish(g); }],
  ["0:08", "अमित रजिस्टर लेकर आगे खड़ा, रात की हाज़िरी", "अमित: रोल नंबर ग्यारह... बारह... तेरह... | गूँज", (g) => { cam(g, 700, 640, 1.15, 0, () => E.classNight(g, { amit: true, kids: true })); finish(g); }],
  ["0:13", "ख़ाली कुर्सी पर रोशनी पड़ती है और वहाँ रिया बैठी दिखती है, मुस्कुराती; बाकी बच्चे साथ बैठे; क्लोज़", "रिया: प्रेज़ेंट, सर। | sting, कुर्सी की चरमराहट", (g) => { cam(g, 1100, 830, 1.6, 0, () => E.classNight(g, { kids: true, spot: true, riya: true, rx: 1100, rexpr: "smile" })); finish(g, 0.9); }],
  ["0:16", "अमित का चेहरा: सन्न, फुसफुसाता", "अमित (V.O.): उस रात मैंने वो नाम पुकारा... जो पंद्रह साल से किसी ने नहीं पुकारा था।", cuP("amit", "fear", 960, 2700, 170, () => {   })],
  ["0:24", "स्कूल की बाहरी रात, ऊपर की खिड़की में हल्की रोशनी", "VO: उस रात रिया को घर तो मिल गया था... | हवा", (g) => { cam(g, 1240, 470, 1.3, 0, () => S.extNight(g)); finish(g); }],
  ["0:34", "फ्लैशबैक (रंग): बंद कमरे में रिया, अकेली; इल्ज़ाम हटा नहीं", "VO: ...पर जिस इल्ज़ाम ने उसे उस कमरे में बंद किया था... वो आज तक हटा नहीं था। रूह पूरी तरह नहीं जाती। | धड़कन", (g) => { cam(g, 960, 640, 1.2, 0, () => S.locked(g)); S.memory(g); }],
 ] },
 { title: "सीन 2 · अगली सुबह: रिया है ही नहीं (0:40–2:00)", p: [
  ["0:40", "दिन की बाहरी तस्वीर, स्कूल की घंटी", "VO: अगली सुबह... क्लास में रिया कहीं नहीं थी। | school_day, bell", (g) => { cam(g, 960, 560, 1.0, 0, () => S.extDay(g)); finish(g, 0.5); }],
  ["0:46", "क्लास: रिया की जगह ख़ाली बेंच पर धूप; अमित बोर्ड के पास", "अमित: बच्चों, रिया आज क्यों नहीं आई?", (g) => { cam(g, 1080, 700, 1.2, 0, () => E.classDay(g, { amit: true, spot: true })); finish(g, 0.5); }],
  ["0:54", "सारे बच्चे हैरानी से देखते हैं (वाइड)", "बच्चे: रिया? सर, हमारी क्लास में तो कोई रिया है ही नहीं! | कोई हँसी नहीं", (g) => { cam(g, 960, 640, 1.0, 0, () => E.classDay(g, { amit: true, kexpr: "fear" })); finish(g, 0.5); }],
  ["1:10", "गलियारे में रामू काका (नया किरदार): लाठी, गमछा, चिंतित", "रामू काका: बाबूजी, उस पुराने रजिस्टर को मत खोलना... और अमावस की रात में... भूल से भी उसका नाम मत लेना।", (g) => { cam(g, 960, 620, 1.0, 0, () => E.corrDay(g, { amit: true })); finish(g, 0.5); }],
  ["1:16", "रामू काका का क्लोज़-अप", "(वही लाइन, धीमी, खुरदरी आवाज़)", (g) => { cam(g, 960, 540, 1, 0, () => { S.day(); S.corr(g); S.day(); person(g, 960, 170 + 2700, 2700, "ramu", "stand", "sad"); }); finish(g, 0.6); }],
  ["1:40", "स्टाफ़ रूम की रात: अमित अकेला, मेज़ पर लैंप", "VO: स्टाफ़ रूम की बंद अलमारी में... पंद्रह साल पुराना एक रजिस्टर रखा था। | flicker, हवा", (g) => { cam(g, 960, 600, 1.05, 0, () => E.almirah(g, {})); finish(g); }],
 ] },
 { title: "सीन 3 · Scare 1 (नकली): अलमारी और रजिस्टर (2:00–3:30)", p: [
  ["2:00", "अलमारी खुलती है, अंदर रजिस्टर, लाल सी चमक", "अमित की साँस, creak | riser", (g) => { cam(g, 1400, 600, 1.4, 0, () => E.almirah(g, { open: 0.9 })); finish(g); }],
  ["2:28", "रजिस्टर क्लोज़: हाथ की लिखावट: 13 · रिया शर्मा · 8-B", "अमित: रिया शर्मा... आठ-बी... रोल नंबर तेरह। | काग़ज़ की सरसराहट", (g) => { cam(g, 960, 560, 1.15, 0, () => E.register(g, { riya: 1, rows: 5, hands: true })); finish(g); }],
  ["2:40", "आख़िरी हाज़िरी के बाद लाल लकीर अपने-आप खिंचती है", "whisper bed, धड़कन", (g) => { cam(g, 960, 560, 1.4, 0.02, () => E.register(g, { riya: 1, red: 0.7, rows: 5 })); finish(g); }],
  ["3:06", "बंद कमरे के दरवाज़े से खट-खट-खट; दरवाज़ा काँपता है", "knock3, धड़ाम | sting", (g) => { cam(g, 960, 520, 1.12, 0.02, () => S.door(g, { knock: true, shake: 12 })); finish(g); }],
  ["3:14", "दरवाज़ा खुलता है... अंधेरे में चमकती दो आँखें", "creak, धीमी साँस | riser", (g) => { cam(g, 960, 560, 1.1, 0, () => { S.door(g, { open: 0.55 }); for (const d of [-1, 1]) { A.ell(g, 1000 + d * 46, 600, 16, 11, "#d8f08a"); A.ell(g, 1000 + d * 46, 600, 6, 8, "#101010"); } }); finish(g, 0.9); }],
  ["3:18", "...सिर्फ़ एक बिल्ली! अमित की राहत", "gust, म्याऊँ की जगह सन्नाटा | राहत की साँस", (g) => { cam(g, 960, 700, 1.1, 0, () => { S.door(g, { open: 0.7 }); cat(g, 900, 920, 1.4); }); finish(g); }],
 ] },
 { title: "सीन 4 · Scare 2: नाम पुकारा, हर बेंच पर \"13\" (3:30–5:00)", p: [
  ["3:34", "अमावस की रात: अमित अकेला क्लास में सबूत ढूँढता, टॉर्च", "VO: और फिर आई अमावस की रात... अमित सबूत ढूँढने के लिए स्कूल में रुक गया। | heartbeat", (g) => { cam(g, 700, 620, 1.1, 0, () => E.classNight(g, { amit: true, aexpr: "fear" })); finish(g); }],
  ["4:00", "अमित काँपते हुए नाम पुकार देता है (क्लोज़)", "अमित: रिया शर्मा... रोल नंबर तेरह! | sting", cuP("amit", "fear")],
  ["4:06", "हर बेंच पर चॉक से \"13\" उभरता है, एक-एक करके", "फुसफुसाहट, चॉक की खरखराहट | riser", (g) => { cam(g, 960, 700, 1.15, 0, () => E.classNight(g, { chalk: 1 })); finish(g); }],
  ["4:12", "ब्लैकबोर्ड पर चॉक से लिखा उभरता है: मुझे बाहर निकालो", "रिया (फुसफुसाहट): मुझे... बाहर निकालो... | ghost reverb", (g) => { cam(g, 960, 380, 1.3, 0, () => E.classNight(g, { chalk: 1, write: 1 })); finish(g, 0.9); }],
  ["4:16", "बंद कमरे की ज़ंजीरें खनकती हैं; ताला हिलता है", "chains rattle | धड़ाम", (g) => { cam(g, 1270, 560, 1.6, 0.03, () => S.door(g, { shake: 18 })); finish(g, 0.9); }],
  ["4:30", "अमित: कौन है? क्या चाहती हो? पीछे खिड़की पर हल्का भूत-सा साया", "अमित: कौन है? क्या चाहती हो तुम? | sting, ज़ोर की धड़कन", (g) => { cam(g, 960, 600, 1.0, -0.04, () => E.classNight(g, { chalk: 1, write: 1, amit: true, aexpr: "fear", riya: true, rx: 1550, rexpr: "hollow" })); finish(g, 0.9); }],
 ] },
 { title: "सीन 5 · रामू काका की कहानी: पंद्रह साल पहले (5:00–7:00)", p: [
  ["5:02", "रामू काका बरामदे में बैठकर सच बताते हैं; सामने अमित", "VO: रामू काका ने वो सच खोला... जो पंद्रह साल से इस स्कूल की दीवारों में दबा था।", (g) => { cam(g, 960, 620, 1.0, 0, () => E.corrDay(g, { amit: true, aexpr: "sad", rx: 1250 })); finish(g, 0.55); }],
  ["5:12", "फ्लैशबैक (सेपिया): क्लास, रिया पर कॉपी चोरी का इल्ज़ाम", "रामू काका: पंद्रह साल पहले... रिया पर कॉपी चोरी का इल्ज़ाम लगा था...", (g) => { cam(g, 760, 780, 1.2, 0, () => S.classroom(g)); S.memory(g); }],
  ["5:24", "टीचर (आज के प्रिंसिपल, जवान) रिया को सज़ा देते हैं; रिया रोती है", "...उस वक़्त के टीचर ने सज़ा में उसे इसी कमरे में बंद कर दिया...", (g) => { cam(g, 960, 700, 1.1, 0, () => { S.office(g, { amit: false, principal: false }); person(g, 600, 1240, 900, "principal", "stand", "stern"); person(g, 1300, 1160, 560, "riya", "stand", "sad"); }); S.memory(g); }],
  ["5:36", "बंद कमरे में अकेली रिया, दरवाज़े के नीचे से जाती रोशनी", "(चुप) | दरवाज़े की खड़खड़", (g) => { cam(g, 960, 640, 1.25, 0, () => S.locked(g)); S.memory(g); }],
  ["5:48", "उसी रात तूफ़ान: बिजली कड़कती है, स्कूल अँधेरे में", "...उस रात ऐसा तूफ़ान आया, बिजली चली गई, सब घर चले गए... | thunder, wind", (g) => { cam(g, 1240, 480, 1.1, 0, () => { S.extNight(g); g.fillStyle = "rgba(255,255,255,0.55)"; g.fillRect(0, 0, 1920, 1080); S.glow(g, 960, 300, 900, "rgba(200,220,255,0.6)"); }); finish(g, 0.4); }],
  ["6:00", "...और वो बच्ची भुला दी गई: उसकी ख़ाली बेंच पर धूल", "...और वो बच्ची... भुला दी गई। | music box, धीमी", (g) => { cam(g, 1080, 800, 1.3, 0, () => E.classDay(g, { spot: true })); S.memory(g); }],
 ] },
 { title: "सीन 6 · ट्विस्ट: Ep 1 की डायरी रिया की थी (6:05–7:00)", p: [
  ["6:20", "वही पुरानी डायरी (Ep 1 वाली): आख़िरी पन्ने पर काँपती लिखावट (सिर्फ़ लकीरें, कोई शब्द नहीं)", "रिया (V.O.): सर... मैंने चोरी नहीं की। | whisper reverb", (g) => { cam(g, 960, 560, 1.05, 0, () => S.diary(g, {})); finish(g); }],
  ["6:30", "प्रिंसिपल का चेहरा: वही जिन्होंने बंद किया था; स्टर्न, फिर सहमा", "रामू काका: और वो टीचर कोई और नहीं... आज के प्रिंसिपल साहब हैं। | sting, चुप्पी", cuP("principal", "stern")],
  ["6:45", "अमित का सदमा; पीछे रामू काका", "(सन्नाटा) | धड़कन", (g) => { cam(g, 960, 600, 1.0, 0, () => E.corrDay(g, { amit: true, aexpr: "fear", ax: 500, rx: 1350 })); finish(g, 0.55); }],
 ] },
 { title: "सीन 7 · Scare 3: आधी रात का फ़ोन, कमरा, रिया पीछे (7:00–10:30)", p: [
  ["7:04", "आधी रात: प्रिंसिपल के दफ़्तर का पुराना काला लैंडलाइन बज उठता है", "VO: आधी रात... स्कूल का पुराना फ़ोन बज उठा... | फ़ोन की घंटी ×2", (g) => { cam(g, 960, 560, 1.3, 0, () => E.landline(g, { ring: 0.6 })); finish(g); }],
  ["7:28", "प्रिंसिपल अकेले दफ़्तर में, रिसीवर उठाते हैं", "प्रिंसिपल: हैलो? कौन... कौन बोल रहा है इस वक़्त?", (g) => { cam(g, 1000, 600, 1.0, 0, () => E.officeNight(g, {})); finish(g); }],
  ["7:34", "फ़ोन से आवाज़: रिया की फुसफुसाहट; खिड़की में धुँधला साया", "रिया (फ़ोन पर): सर... मेरी हाज़िरी लगा दो। | phone-filter + ghost reverb", (g) => { cam(g, 1000, 600, 1.0, 0, () => { E.officeNight(g, {}); person(g, 310, 470, 260, "ghost", "stand", "hollow"); }); finish(g, 0.9); }],
  ["7:42", "प्रिंसिपल का चेहरा: डर से सफ़ेद", "प्रिंसिपल: रिया...? नहीं... नहीं, ये नहीं हो सकता... | sting", cuP("principal", "fear")],
  ["8:00", "चाबी लेकर टॉर्च के साथ गलियारे में, बंद कमरे की ओर", "क़दमों की आहट, चाबियों की खनक | heartbeat", (g) => { cam(g, 960, 600, 1.05, 0, () => { S.corr(g); person(g, 700, 1080, 640, "principal", "torch", "fear"); }); finish(g); }],
  ["8:35", "ताला खुलता है, दरवाज़ा धीरे-धीरे चरमराता खुलता है", "creak | riser", (g) => { cam(g, 960, 540, 1.12, 0, () => S.door(g, { open: 0.6 })); finish(g, 0.9); }],
 ] },
 { title: "सीन 7 (जारी) · दरवाज़ा धड़ाम, रिया ठीक पीछे (8:42–10:30)", p: [
  ["8:42", "अंदर: धूल भरी बेंचें और एक पुरानी स्लेट; चाँदनी की लकीर", "प्रिंसिपल: कोई... कोई है यहाँ? | हवा", (g) => { cam(g, 1000, 640, 1.05, 0, () => { S.haunted(g, { riya: false }); person(g, 520, 1150, 720, "principal", "stand", "fear"); }); finish(g, 0.85); }],
  ["9:08", "दरवाज़ा अपने आप धड़ाम से बंद; चौखट काँपती है", "bang | sting (सबसे तेज़)", (g) => { cam(g, 960, 520, 1.15, 0.03, () => S.door(g, { shake: 26, knock: true })); finish(g, 0.9); }],
  ["9:12", "प्रिंसिपल सामने, रिया ठीक उनके पीछे तैरती, हरी-लाल रोशनी", "(क्षण भर की चुप्पी) | heartbeat तेज़", (g) => { cam(g, 960, 640, 1.0, -0.05, () => { S.haunted(g, { riya: false }); S.night(); S.horror(g, 1180, 650, 1000); person(g, 560, 1180, 760, "principal", "stand", "fear"); person(g, 1180, 1060, 620, "ghost", "stand", "hollow"); }); finish(g, 0.9); }],
  ["9:14", "रिया का चेहरा क्लोज़-अप, आँखें काली", "रिया: आपने मेरा नाम... कभी पुकारा ही नहीं, सर... | ghost reverb", (g) => { cam(g, 960, 540, 1, 0, () => { S.haunted(g, { riya: false }); S.night(); S.horror(g, 960, 700, 1400); person(g, 960, 1960, 1650, "ghost", "stand", "hollow", { clear: true }); }); finish(g, 0.9); }],
  ["9:26", "घुटनों पर प्रिंसिपल, गिड़गिड़ाते हैं", "प्रिंसिपल: मैं तो बस... उसे सबक सिखाना चाहता था... मुझे माफ़ कर दो...", cuP("principal", "sad")],
  ["9:45", "रिया हँसती है: लंबा, डरावना क्लोज़-अप, फिर काला", "रिया: ही... ही... ही... | ghost-laugh, kids laugh | अचानक चुप्पी", (g) => { cam(g, 960, 540, 1, 0.05, () => { S.haunted(g, { riya: false }); S.night(); S.horror(g, 960, 700, 1400); person(g, 960, 1960, 1650, "ghost", "stand", "laugh", { clear: true }); }); finish(g, 0.92); }],
 ] },
 { title: "सीन 8 · मुक्ति, फिर नई लाल लकीर, और CTA (10:30–12:00)", p: [
  ["10:36", "सुबह जैसी हल्की रोशनी: अमित रजिस्टर में रिया के आगे हरा \"P\" लगाता है", "अमित: रिया शर्मा... रोल नंबर तेरह... उपस्थित। | धीमा संगीत-बॉक्स", (g) => { cam(g, 960, 560, 1.15, 0, () => E.register(g, { riya: 1, P: true, rows: 5, hands: true, glow: "rgba(255,244,214,0.35)" })); finish(g, 0.6); }],
  ["10:43", "रिया सुकून से हल्की मुस्कान, धुँधली होती हुई", "रिया: धन्यवाद, सर... | सुकून भरी हवा", (g) => { cam(g, 960, 540, 1, 0, () => { E.classNight(g, { riya: true, rx: 960, rexpr: "smile", horror: false }); g.fillStyle = "rgba(255,244,214,0.15)"; g.fillRect(0, 0, 1920, 1080); }); finish(g, 0.6); }],
  ["10:50", "बंद कमरे की ज़ंजीरें गिरती हैं, ताला खुल जाता है", "chain drop | फिर गहरी चुप्पी", (g) => { cam(g, 960, 700, 1.15, 0, () => { S.door(g, { open: 0.3 }); for (let k = 0; k < 7; k++) A.ell(g, 1100 + k * 40, 985 + (k % 2) * 12, 30, 17, null, 6); }); finish(g, 0.7); }],
  ["11:02", "प्रिंसिपल का दफ़्तर ख़ाली, कुर्सी पर कोई नहीं; सुबह की रोशनी", "(सन्नाटा)", (g) => { cam(g, 1000, 600, 1.0, 0, () => E.officeNight(g, { p: false })); finish(g, 0.8); }],
  ["11:14", "रजिस्टर में नई लाल लकीर उभरने लगती है", "VO: रजिस्टर में एक नई लाल लकीर उभर रही थी... | riser, धड़कन", (g) => { cam(g, 960, 560, 1.1, 0, () => E.register(g, { riya: 1, P: true, rows: 5, new: 0.45 })); finish(g); }],
  ["11:26", "ख़ून-सी लाल लिखावट: 14 · अमित · Absent (अमित की साँस थमती है)", "अमित: रोल नंबर... चौदह? | sting + bones", (g) => { cam(g, 700, 600, 1.45, -0.03, () => E.register(g, { riya: 1, P: true, rows: 5, new: 1 })); finish(g, 0.9); }],
 ] },
 { title: "सीन 9 · अंतिम (11:40–12:00): सवाल + अगला एपिसोड", p: [
  ["11:40", "काली स्क्रीन पर धीमी लाल आभा (कोई टेक्स्ट नहीं)", CTA + " | ड्रोन", (g) => { black(g, true); finish(g, 0.6); }],
  ["11:55", "रिया की धुँधली मुस्कान, फिर काला", "रिया की फीकी हँसी | अंतिम sting", (g) => { black(g, true); cam(g, 960, 540, 0.95, 0.05, () => { g.globalAlpha = 0.5; S.night(); S.horror(g, 960, 600, 1300); person(g, 960, 3060, 2900, "ghost", "stand", "smile", { clear: true }); g.globalAlpha = 1; }); finish(g, 0.95); }],
 ] },
];
const COLS = 2, CAP = 130, GAP = 22, M = 30, SW = M * 2 + COLS * PW + (COLS - 1) * GAP;
const wrap = (g, t, x, y, w, lh, max) => { const ws = t.split(" "); let l = "", n = 0; for (const wd of ws) { const tt = l ? l + " " + wd : wd; if (g.measureText(tt).width > w && l) { g.fillText(l, x, y + n * lh); n++; l = wd; if (n >= max) return; } else l = tt; } g.fillText(l, x, y + n * lh); };
const panels = []; SCENES.forEach((sc) => sc.p.forEach((p) => panels.push([sc.title, ...p])));
const per = 6, out = [];
let num = 0;
for (let s = 0; s < panels.length; s += per) {
  const chunk = panels.slice(s, s + per), rowsN = Math.ceil(chunk.length / COLS), SH = 90 + rowsN * (PH + CAP + GAP);
  const cv = document.createElement("canvas"); cv.width = SW; cv.height = SH; const g = cv.getContext("2d");
  g.fillStyle = "#0e0f14"; g.fillRect(0, 0, SW, SH); g.fillStyle = "#e8e4f0"; g.font = "bold 34px sans-serif"; g.fillText(`रिया की आत्मा · Ep 2 "रोल नंबर 13" — स्टोरीबोर्ड ${s / per + 1}/${Math.ceil(panels.length / per)}  ·  16:9, Style A`, M, 58);
  chunk.forEach(([title, time, pic, snd, draw], i) => {
    num++; const x = M + (i % COLS) * (PW + GAP), y = 90 + Math.floor(i / COLS) * (PH + CAP + GAP);
    const c = document.createElement("canvas"); c.width = PW; c.height = PH; const pg = c.getContext("2d", { willReadFrequently: true }); pg.fillStyle = "#000"; pg.fillRect(0, 0, PW, PH);
    try { draw(pg); } catch (e) { console.log("panel", num, e.message); pg.fillStyle = "#400"; pg.fillRect(0, 0, PW, PH); }
    g.drawImage(c, x, y); g.strokeStyle = "#3a3f52"; g.lineWidth = 3; g.strokeRect(x, y, PW, PH);
    g.fillStyle = "#c8323a"; g.fillRect(x, y, 86, 36); g.fillStyle = "#fff"; g.font = "bold 22px sans-serif"; g.fillText(`#${num}`, x + 10, y + 26);
    g.fillStyle = "rgba(0,0,0,0.65)"; g.fillRect(x + PW - 110, y, 110, 36); g.fillStyle = "#e8e4f0"; g.font = "20px sans-serif"; g.fillText(time, x + PW - 100, y + 26);
    g.fillStyle = "#8a8fa8"; g.font = "16px sans-serif"; g.fillText(title, x, y + PH + 22);
    g.fillStyle = "#9fc8e8"; g.font = "bold 19px sans-serif"; wrap(g, pic, x, y + PH + 48, PW, 24, 2);
    g.fillStyle = "#f2c94c"; g.font = "18px sans-serif"; wrap(g, snd, x, y + PH + 100, PW, 22, 2);
  });
  out.push(cv.toDataURL("image/jpeg", 0.9));
}
(window as any).EP2_BOARD = out;
