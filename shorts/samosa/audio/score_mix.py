# Sound for "लालची समोसे वाला": an original score (synthesized here) following the script's music table, the real
# ElevenLabs SFX (el/*.wav: oil sizzle, the "phuss", the fly, the mela, the crowd gasp, chowk / night / birds beds),
# and the mix: voice + ducked music + SFX -> -15 LUFS integrated, true peak <= -1.2 dBTP (4x oversampled limiter).
# Writes mix.wav, mix_preview.mp3 (if ffmpeg is present), stems, and cues.md. Picture times from shorts/samosa/SCRIPT.md
# + remotion/src/videos/samosa/story.ts (seconds).
import json, os, shutil, subprocess
import numpy as np
from scipy import ndimage, signal
from dsp import SR, ns, rng, pan, place, dbg, make_ir, convolve_st, integrated, momentary_max, true_peak, lra, hp, lp, read_wav, write_wav, st, fades
import instruments as I

HERE = os.path.dirname(os.path.abspath(__file__))
V = os.path.join(HERE, "../voice")
TL = json.load(open(os.path.join(V, "timeline.json"), encoding="utf-8"))
DUR = TL["total"] + 0.3
N = ns(DUR)
LINE = {l["id"]: (l["start"], l["end"]) for l in TL["lines"]}
Q = 60.0 / 104.0
F = I.m2f
R = rng(4711)
_r = lambda: rng(int(R.integers(1 << 30)))

MOTIF = [(0, .5, 74), (.5, .5, 76), (1, 1, 79), (2, 1, 76), (3, 1, 74), (4, .5, 71), (4.5, .5, 74), (5, 1, 76), (6, 2, 74),
         (8, .5, 71), (8.5, .5, 74), (9, 1, 76), (10, 1, 79), (11, 1, 81), (12, 1.5, 79), (13.5, .5, 76), (14, 2, 74)]
MINOR = {71: 70, 76: 75, 81: 80}
# story beats (s)
RUPEE = 49.9; PHUSS1 = 112.45; WAH1 = 114.1; FLY = (172.6, 191.0); SARPANCH = 189.0; MELA = (225.0, 309.0)
BREAKS = [240.2 + 0.42 * i for i in range(11)]; POP = 243.2; GASP = 244.0; SHOUT = 252.0; KAMLA_IN = 264.0; REAL = 280.0
LAST = LINE["N9"][1] - 1.3


class Band:
    def __init__(self):
        self.tr, self.send, self.cues = {}, {}, []

    def track(self, name, send=0.15):
        if name not in self.tr: self.tr[name] = np.zeros((2, N)); self.send[name] = send
        return self.tr[name]

    def add(self, name, x, t, p=0.0, g=1.0):
        if 0 <= t < DUR: place(self.track(name), pan(x, p) if np.ndim(x) == 1 else x, t, g)


def motif(b, name, t0, q=Q, vel=0.7, fn="fife", transpose=0, minor=False, until=None, p=0.0):
    for (bt, d, m) in MOTIF:
        t = t0 + bt * q
        if until is not None and t >= until - 0.12: continue
        mm = (MINOR.get(m, m) if minor else m) + transpose
        dd = max(0.1, d * q if until is None else min(d * q, until - t - 0.02))
        x = {"fife": lambda: I.fife(F(mm), dd * 0.92, vel * R.uniform(0.94, 1.04), _r()),
             "glock": lambda: I.glock(F(mm), vel, _r()),
             "musicbox": lambda: I.musicbox(F(mm), vel, _r()),
             "vibes": lambda: I.vibes(F(mm), vel, _r(), dur=max(1.2, dd + 0.8), damp=dd + 0.35),
             "pluck": lambda: I.pluck(F(mm), vel, _r(), dur=0.9, bright=0.65)}[fn]()
        b.add(name, x, t, p)


def loop_motif(b, name, t0, t1, **kw):
    t = t0
    while t < t1 - 1.0: motif(b, name, t, until=t1, **kw); t += 16 * kw.get("q", Q)


def drone(b, t0, t1, root=43, vel=0.33, warm=1000):
    if t1 - t0 > 0.3: b.add("pad", I.pad([F(root), F(root + 7), F(root + 12), F(root + 19)], t1 - t0, vel, _r(), att=min(1.2, (t1 - t0) / 3), rel=1.0, warm=warm), t0)


def santoor(b, t0, t1, chord=(67, 71, 74, 79, 83), q=Q / 2, vel=0.4):
    t, k = t0, 0
    while t < t1:
        b.add("pluck", I.pluck(F(chord[k % len(chord)] + (12 if (k // len(chord)) % 2 else 0)), vel * (0.8 + 0.2 * (k % 2)), _r(), dur=0.7, bright=0.75), t, 0.25 * np.sin(k)); t += q; k += 1


def bass(b, t0, t1, notes=(43, 50), q=Q, vel=0.45, brush=True):
    t, k = t0, 0
    while t < t1:
        b.add("pluck", I.pluck(F(notes[k % len(notes)]), vel, _r(), dur=0.5, bright=0.5), t, -0.15)
        if brush and k % 2: b.add("brush", I.brush(0.3, _r(), 0.2), t, 0.1)
        t += q; k += 1


def sneak(b, t0, t1, vel=0.42, notes=(55, 58, 62, 58, 55, 54, 55, 62)):
    """the greedy tiptoe: staccato minor pizzicato, every other step"""
    t, k = t0, 0
    while t < t1:
        if k % 4 != 3: b.add("pluck", I.pluck(F(notes[k % len(notes)]), vel, _r(), dur=0.28, bright=0.9), t, 0.3 * np.sin(k * 1.3))
        t += Q / 2; k += 1


def dhol(b, t0, t1, vel=0.6, q=0.29):
    """mela dhol (dha-ge-na-dhin): low timpani strokes + bright slaps"""
    t, k = t0, 0
    pat = [1, 0, 0.5, 1, 0, 0.5, 0.7, 0.4]
    while t < t1:
        a = pat[k % 8]
        if a >= 0.7: b.add("timpani", I.timpani(F(40), vel * a, _r(), dur=0.5), t, -0.2)
        if 0 < a < 0.7 or k % 2: b.add("snare", I.snare(vel * 0.55 * (a or 0.6), _r(), dur=0.12, tune=1.4), t, 0.25)
        t += q / 2; k += 1


def build():
    b = Band()
    for name, send in [("fife", 0.22), ("glock", 0.24), ("musicbox", 0.28), ("vibes", 0.28), ("pluck", 0.2), ("pad", 0.3),
                       ("tuba", 0.1), ("snare", 0.12), ("brush", 0.12), ("timpani", 0.15), ("triangle", 0.2), ("stab", 0.16)]:
        b.track(name, send)
    # 01 the village + the famous samosa: light rural (bansuri over drone + santoor), then cheerful with bass
    drone(b, 0, 14.6); santoor(b, 0.4, 14.4, vel=0.34); motif(b, "fife", 1.2, vel=0.58, until=14.3)
    b.cues.append((0.0, "village intro: drone, santoor ripples, the bansuri theme (G pentatonic, 104 bpm)"))
    drone(b, 14.3, 41.2, vel=0.3); bass(b, 14.3, 41.0); santoor(b, 14.3, 41.0, vel=0.3)
    loop_motif(b, "fife", 14.5, 41.0, vel=0.62, q=Q * 0.9)
    b.cues.append((14.3, "the famous samosa: cheerful - walking bass, brighter theme"))
    # 02 greed begins: night, slow + sneaky; a gold "ching" on the rupee eyes
    drone(b, 41.0, 89.6, root=31, vel=0.3, warm=600)
    motif(b, "musicbox", 41.4, q=Q * 1.3, vel=0.3, until=49.6)
    for j, m in enumerate([79, 83, 86, 91, 95]): b.add("glock", I.glock(F(m), 0.5, _r()), RUPEE + 0.07 * j, 0.3)
    b.add("triangle", I.triangle(0.4, _r(), 1.2), RUPEE + 0.35)
    sneak(b, 52.3, 73.4); b.add("tuba", I.brass(F(38), 0.6, 0.45, _r(), "tuba"), 57.1)
    motif(b, "vibes", 74.2, q=Q * 1.5, vel=0.34, minor=True, until=82.2, p=-0.15)
    sneak(b, 82.4, 89.4, vel=0.36)
    b.cues.append((RUPEE, "'...lalach': glock + triangle 'ching' as the rupee eyes light up; a sneaky minor pizzicato"))
    # 03 the air samosas: dawn, comic double-time time-lapse, sneak, the PHUSS (SFX) + a tuba wah-wah, comic, then sad
    drone(b, 89.5, 96.1, vel=0.28); motif(b, "musicbox", 89.8, q=Q * 1.1, vel=0.3, until=96.0)
    bass(b, 96.0, 104.4, q=Q / 2, vel=0.38); loop_motif(b, "fife", 96.1, 104.4, vel=0.56, q=Q * 0.6, minor=True)
    sneak(b, 104.4, 112.3, vel=0.38)
    b.add("tuba", I.brass(F(43), 0.9, 0.7, _r(), "tuba", fall=-7), WAH1); b.add("stab", I.brass(F(55), 0.5, 0.45, _r(), "horn", fall=-5), WAH1 + 0.06)
    sneak(b, 119.2, 125.6, vel=0.34, notes=(62, 65, 61, 65))
    drone(b, 125.6, 140.1, root=43, vel=0.28, warm=650); motif(b, "pluck", 126.0, q=Q * 1.7, vel=0.36, minor=True, until=139.8)
    b.cues.append((96.0, "time-lapse: comic double-time minor theme (less potato, more flour, black oil)"))
    b.cues.append((WAH1, "after the 'phuss': a tuba wah-wah fall + horn"))
    b.cues.append((125.6, "the line shrinks: slow, sad minor pluck"))
    # 04 Kamla's own stall: firm (low brass + drone) at night, then hopeful for the thela, comic tuba for the fly
    drone(b, 140.0, 161.6, root=38, vel=0.3, warm=700)
    for k, m in enumerate([43, 50, 47, 50]): b.add("tuba", I.brass(F(m), 1.1, 0.4, _r(), "soft"), 146.2 + 2.4 * k)
    b.add("stab", I.brass(F(55), 0.6, 0.45, _r(), "horn", fall=-3), 156.5)
    for j, m in enumerate([74, 79, 83, 86, 91, 95]): b.add("glock", I.glock(F(m), 0.38, _r()), 161.6 + 0.16 * j, 0.3)
    drone(b, 161.5, 189.1, vel=0.3); santoor(b, 161.8, 172.4, vel=0.32); bass(b, 167.8, 189.0, vel=0.36)
    loop_motif(b, "fife", 164.0, 188.8, vel=0.56)
    t = FLY[0] + 0.4
    while t < FLY[1] - 1: b.add("tuba", I.brass(F(36), 0.35, 0.3, _r(), "tuba"), t, -0.1); t += 2 * Q
    b.cues.append((140.0, "Kamla's resolve: firm low brass over a drone"))
    b.cues.append((161.5, "the new thela: hopeful - glock shimmer, santoor, the theme returns; a lazy tuba under the fly"))
    # 05 Sarpanch ji's order: authoritative brass, then greedy sneak again
    for m in [43, 50, 55]: b.add("stab", I.brass(F(m), 0.9, 0.5, _r(), "horn"), SARPANCH + 0.3)
    b.add("timpani", I.timpani(F(43), 0.6, _r(), dur=1.6), SARPANCH + 0.3)
    drone(b, 189.0, 206.0, root=43, vel=0.26)
    for j, m in enumerate([79, 83, 86, 91, 95]): b.add("glock", I.glock(F(m), 0.45, _r()), 201.7 + 0.07 * j, 0.3)
    sneak(b, 206.0, 224.9, vel=0.4); drone(b, 206.0, 225.0, root=31, vel=0.28, warm=550)
    b.cues.append((SARPANCH, "Sarpanch ji: authoritative horn chord + timpani; then the greedy sneak (rupee 'ching' again)"))
    # 06 the mela: dhol + shehnai-ish theme, then silence before the phuss-phuss, a pop, the gasp, a timpani on the shout
    dhol(b, 225.0, 240.0); drone(b, 225.0, 240.2, vel=0.28)
    loop_motif(b, "fife", 225.3, 240.0, vel=0.6, q=Q * 0.75, transpose=12)
    for i, tb in enumerate(BREAKS[:6]): b.add("tuba", I.brass(F(43 - i), 0.35, 0.4, _r(), "tuba", fall=-4), tb + 0.15)
    b.add("glock", I.glock(F(98), 0.5, _r()), POP); b.add("triangle", I.triangle(0.35, _r(), 0.8), POP + 0.02)
    b.add("timpani", I.timpani(F(38), 0.8, _r(), dur=2.4), SHOUT + 0.1)
    drone(b, 252.0, 264.2, root=31, vel=0.3, warm=500); motif(b, "vibes", 253.0, q=Q * 1.6, vel=0.3, minor=True, until=264.0)
    b.cues.append((225.0, "the mela: dhol rhythm + a high shehnai-like theme"))
    b.cues.append((240.2, "silence: each 'phuss' gets a little tuba fall; a glock 'ping' as one samosa floats off; timpani on Sarpanch's shout"))
    # 07 Kamla saves the day: warm, happy; the dhol comes back on "ye hua asli samosa!"
    drone(b, 264.0, 290.1, vel=0.32); santoor(b, 264.2, 280.0, vel=0.32); motif(b, "fife", 265.0, vel=0.55, until=279.8)
    for j, m in enumerate([74, 79, 83, 86, 91, 95, 98]): b.add("glock", I.glock(F(m), 0.4, _r()), 277.8 + 0.12 * j, 0.25)
    dhol(b, REAL, 290.0, vel=0.62); loop_motif(b, "fife", REAL + 0.2, 289.8, vel=0.6, q=Q * 0.75, transpose=12)
    b.cues.append((KAMLA_IN, "Kamla's baskets: warm, happy theme; glock shimmer on the real samosa; the dhol returns"))
    # 08 the lesson: emotional (vibes, slow), then inspirational full theme, a button on the last word
    drone(b, 290.0, 309.1, root=43, vel=0.3, warm=800); motif(b, "vibes", 290.5, q=Q * 1.5, vel=0.36, until=308.8)
    for j in range(10): b.add("glock", I.glock(F([74, 79, 83, 86, 91, 95, 98, 103, 107, 110][j]), 0.3 + 0.03 * j, _r()), 309.0 + 0.18 * j, 0.4 * np.sin(j))
    drone(b, 309.0, DUR, vel=0.4); santoor(b, 309.2, DUR - 1.0, vel=0.32); bass(b, 309.0, LAST, vel=0.34)
    loop_motif(b, "fife", 309.4, LAST - 0.1, vel=0.6)
    for m in [43, 55, 62, 67, 71, 74]: b.add("stab", I.brass(F(m), 1.1, 0.45, _r(), "soft"), LAST)
    b.add("glock", I.glock(F(91), 0.5, _r()), LAST); b.add("triangle", I.triangle(0.35, _r(), 1.4), LAST)
    b.cues.append((290.0, "the apology: emotional, slow vibes"))
    b.cues.append((309.0, "the next morning: inspirational full theme; a G major button on the last word"))
    return b


TARGET = {"fife": 0.0, "glock": -6.0, "musicbox": -2.0, "vibes": -4.0, "pluck": -3.0, "pad": -5.0, "tuba": -3.0,
          "snare": -6.0, "brush": -12.0, "timpani": -4.0, "triangle": -15.0, "stab": -4.0}


def render(b, ref=-20.0):
    hall = make_ir(1.6, 9, pre=0.02, hf=1.3)
    dry = np.zeros((2, N)); wet = np.zeros((2, N))
    for k, x in b.tr.items():
        if not np.any(x): continue
        x = x * dbg(ref + TARGET.get(k, -6) - integrated(x)); dry += x; wet += b.send[k] * x
    return hp(dry + 0.75 * convolve_st(wet.mean(0), hall), 30, 2)


# ================================================================ SFX (ElevenLabs files)
def el(name):
    x, sr = read_wav(os.path.join(HERE, "el", name + ".wav")); assert sr == SR
    return st(x)


def bed(buf, name, t0, t1, lufs, fade=1.2):
    """loop an ambience under [t0, t1) with crossfaded seams, at an integrated level"""
    x = el(name); n = ns(t1 - t0); L = x.shape[1]; xf = ns(0.8)
    out = np.zeros((2, n)); pos = 0
    while pos < n:
        seg = x[:, : min(L, n - pos)].copy()
        if pos: seg[:, :xf] *= np.linspace(0, 1, xf)
        if pos + seg.shape[1] < n: seg[:, -xf:] *= np.linspace(1, 0, xf)
        out[:, pos: pos + seg.shape[1]] += seg
        pos += L - xf
    out = fades(out, fade, fade) * dbg(lufs - integrated(out))
    place(buf, out, t0)


def event(buf, name, t, lufs, rate=1.0, p=0.0, x=None):
    x = el(name) if x is None else x
    if rate != 1.0: x = signal.resample(x, int(x.shape[1] / rate), axis=-1)
    x = x * dbg(lufs - momentary_max(x))
    if p: x = np.vstack([x[0] * (1 - max(0, p)), x[1] * (1 + min(0, p))])
    place(buf, x, t)


def pop(r):
    n = ns(0.12); t = np.arange(n) / SR
    x = (r.standard_normal(n) * np.exp(-t / 0.012) + 0.8 * np.sin(2 * np.pi * 900 * t * np.exp(-t * 8)) * np.exp(-t / 0.03))
    return st(lp(x, 6000))


def coin(r, f):
    n = ns(0.35); t = np.arange(n) / SR
    return st(sum(a * np.sin(2 * np.pi * f * m * t) * np.exp(-t / d) for m, a, d in [(1, 1, 0.08), (2.76, 0.5, 0.05), (5.4, 0.3, 0.03)]) * 0.5)


def sfx():
    s = np.zeros((2, N)); cues = []
    # beds: birds at the dawns, the chowk murmur by day, crickets in the room at night, the mela crowd
    for a, b_ in [(0, 16), (89.5, 97), (161.5, 173), (309, DUR)]: bed(s, "birds_morning", a, b_, -33)
    for a, b_ in [(12, 42), (94, 140), (167, 225), (309, DUR)]: bed(s, "chowk", a, b_, -36)
    for a, b_ in [(41.5, 89.6), (139.8, 161.6)]: bed(s, "night", a, b_, -35)
    bed(s, "mela", 225, 240.4, -30); bed(s, "mela", 252.2, 309, -34, fade=2.0); bed(s, "mela", 240.4, 252.2, -42, fade=0.4)
    cues += ["birds at every dawn; chowk murmur by day; crickets in the lantern room; the mela crowd (hushed during the phuss)"]
    # the kadhai: oil sizzle under every shop shot (louder in the close-ups)
    for a, b_, l in [(0, 42, -34), (14.3, 19.0, -27), (89.5, 140, -35), (94.2, 104.4, -28), (161.5, 225, -38), (220.6, 225, -29), (309, DUR, -33)]:
        bed(s, "sizzle", a, b_, l, fade=0.5)
    cues += ["oil sizzle (chhan-chhan) under the shop; up in the kadhai close-ups"]
    r = rng(99)
    for k in range(4): place(s, coin(r, 2600 + 300 * k) * dbg(-24), 38.2 + 0.4 * k)
    for k in range(5): place(s, coin(r, 2300 + 250 * k) * dbg(-30), 46 + 2.1 * k)
    event(s, "phuss", PHUSS1 - 0.05, -17)
    cues += [f"{PHUSS1:.2f} s: the first air samosa - 'phusss' (ElevenLabs)"]
    bed(s, "fly", FLY[0], FLY[1], -30, fade=0.6)
    cues += [f"{FLY[0]}-{FLY[1]} s: the fly buzzing round Chhedilal (ElevenLabs)"]
    for i, tb in enumerate(BREAKS): event(s, "phuss", tb, -20 - (i % 3), rate=1.0 + 0.08 * ((i * 5) % 7 - 3), p=0.35 * np.sin(i * 1.7))
    event(s, None, POP, -23, x=pop(r))
    event(s, "crowd_gasp", GASP, -21)
    cues += ["240.2-244.4 s: eleven 'phuss' one after another, panned across the crowd; a 'pop' as one floats off (243.2); the crowd gasps (244.0)"]
    return s, cues


# ================================================================ mix
def speech_env(depth_db=-9.0):
    W = json.load(open(os.path.join(V, "words.json"), encoding="utf-8"))["words"]
    g = np.zeros(N)
    for w in W: g[ns(max(0, w["start"] - 0.1)): ns(w["end"] + 0.15)] = 1
    g = ndimage.maximum_filter1d(g, ns(0.35))
    k = ns(0.12); g = np.convolve(g, np.ones(k) / k, mode="same")
    return dbg(depth_db * g)


def limiter(x, ceil_db=-1.2, look=0.003, rel=0.08):
    c = dbg(ceil_db); n = x.shape[1]
    up = np.abs(signal.resample_poly(x, 4, 1, axis=-1)).max(0)
    pk = np.pad(up, (0, max(0, 4 * n - len(up))))[: 4 * n].reshape(n, 4).max(1)
    gr = np.minimum(1.0, c / np.maximum(pk, 1e-12))
    La = max(1, ns(look))
    g1 = ndimage.minimum_filter1d(gr, 2 * La + 1, mode="nearest")
    # release: run a max-filter then smooth (gain recovers over ~rel)
    g2 = np.minimum(1.0, ndimage.minimum_filter1d(g1, ns(rel), mode="nearest"))
    g3 = np.minimum(ndimage.uniform_filter1d(g2, ns(rel), mode="nearest"), g1)
    return x * g3[None, :], g3


def main():
    v, sr = read_wav(os.path.join(V, "voice.wav")); assert sr == SR
    v = st(v); v = np.pad(v, ((0, 0), (0, max(0, N - v.shape[1]))))[:, :N]
    v = v * dbg(-15.8 - integrated(v))
    v, _ = limiter(v, ceil_db=true_peak(v) - 4.5, look=0.002, rel=0.05)  # tame the narrator's plosive peaks
    v = v * dbg(-15.8 - integrated(v))
    b = build(); m = render(b)
    m = m * dbg(-25.0 - integrated(m))   # music bed under the voice
    m = m * speech_env()[None, :] * dbg(4.0)  # louder in the gaps, ducked under speech
    s, scues = sfx()
    mix0 = v + m + s
    G = 0.0
    for _ in range(6):
        y, g = limiter(mix0 * dbg(G)); L = integrated(y); G += -15.0 - L
        if abs(-15.0 - L) < 0.05: break
    y, g = limiter(mix0 * dbg(G))
    y = fades(y, 0.02, 1.5)
    I_, TP, LR = integrated(y), true_peak(y), lra(y)
    write_wav(os.path.join(HERE, "mix.wav"), y)
    for nm, x in [("stem_voice", v), ("stem_music", m), ("stem_sfx", s)]: write_wav(os.path.join(HERE, nm + ".wav"), x * dbg(G))
    ff = shutil.which("ffmpeg")
    if ff: subprocess.run([ff, "-y", "-loglevel", "error", "-i", os.path.join(HERE, "mix.wav"), "-b:a", "192k", os.path.join(HERE, "mix_preview.mp3")])
    with open(os.path.join(HERE, "cues.md"), "w", encoding="utf-8") as f:
        f.write(f"# Samosa sound cues\n\nMix: {I_:.2f} LUFS integrated, true peak {TP:.2f} dBTP, LRA {LR:.1f} LU, {DUR:.2f} s, 48 kHz stereo 24-bit.\n"
                f"Master gain {G:+.2f} dB, max limiter reduction {-20 * np.log10(g.min()):.2f} dB.\n\n## Music\n")
        for t, d in sorted(b.cues): f.write(f"- {t:7.2f} s: {d}\n")
        f.write("\n## SFX (ElevenLabs: el/*.wav)\n"); [f.write(f"- {c}\n") for c in scues]
    print(f"mix {I_:.2f} LUFS, TP {TP:.2f} dBTP, LRA {LR:.1f}, gain {G:+.2f}, GR {-20 * np.log10(g.min()):.2f} dB, {DUR:.2f} s")


if __name__ == "__main__":
    main()
