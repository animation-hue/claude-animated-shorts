# "रिया की आत्मा · Episode 2: रोल नंबर 13" — full 12:00 audio: one ElevenLabs take per speaker cut by scribe word timings,
# the Ep 1 sound language (drone, heartbeat, stings, whispers, ghost reverb, ElevenLabs SFX) plus synthesized chains,
# landline ring and thunder. -14 LUFS, true peak <= -1 dBTP. Writes ep2.wav / ep2.mp3 / timeline.json (the picture follows it).
import json, os, shutil, subprocess, sys
import numpy as np, soundfile as sf
from scipy import ndimage, signal
HERE = os.path.dirname(os.path.abspath(__file__)); BK = os.path.abspath(os.path.join(HERE, "../.."))
sys.path.insert(0, os.path.join(BK, "audio"))
from dsp import SR, ns, place, dbg, make_ir, integrated, true_peak, st, lp, hp, bp, fades  # noqa: E402
import instruments as I  # noqa: E402
TK = os.path.join(HERE, "../voice/takes"); EL = os.path.join(BK, "audio/el"); SRC = os.path.join(BK, "shorts/audio/src")
DUR = 720.0; N = ns(DUR)
def wav(p):
    x, sr = sf.read(p, always_2d=True); assert sr == SR, p
    return x.T.copy()
def el(n):
    p = os.path.join(EL, n + ".wav"); return st(wav(p if os.path.exists(p) else os.path.join(SRC, n + ".wav")))
_t = {}
def take(sp, a, b, pad=0.06):
    if sp not in _t: _t[sp] = wav(os.path.join(TK, sp + ".wav"))[0]
    seg = _t[sp][max(0, ns(a - pad)): ns(b + 0.2)].copy(); f = ns(0.01); seg[:f] *= np.linspace(0, 1, f); seg[-ns(0.05):] *= np.linspace(1, 0, ns(0.05))
    return seg
def ghost(x, mix=0.5, rt=2.6):
    y = hp(x, 160, 2); ir = make_ir(rt, 33, pre=0.02, hf=0.9); irm = ir.mean(0) if ir.ndim == 2 else ir
    w = signal.fftconvolve(y, irm)[: len(y) + ns(1.6)]; w *= np.abs(y).max() / (np.abs(w).max() + 1e-9)
    o = (1 - mix) * np.pad(y, (0, len(w) - len(y))) + mix * w; o[-ns(0.4):] *= np.linspace(1, 0, ns(0.4)); return o
def phone(x): return bp(ghost(x, 0.35, 1.6), 350, 3200, 2) * 1.4
def room(x, mix=0.18): return ghost(x, mix, 1.2) if mix else x
# (id, take, start, end in the take, treatment)
L = {
 "N0": ("VO", .24, 7.04, None), "N1": ("VO", 7.507, 21.547, None), "N2": ("VO", 21.92, 25.227, None), "N3": ("VO", 25.6, 30.68, None),
 "N4": ("VO", 31.04, 35.96, None), "N5": ("VO", 36.32, 42.04, None), "N6": ("VO", 42.48, 45.76, None), "N7": ("VO", 46.16, 49.8, None), "N8": ("VO", 50.293, 61.28, None),
 "A1": ("A", .155, 4.68, "room"), "A2": ("A", 4.962, 9.735, None), "A3": ("A", 10.066, 11.922, "room"), "A4": ("A", 12.242, 15.562, None), "A5": ("A", 15.922, 17.882, "room"),
 "A6": ("A", 18.162, 19.842, "room"), "A7": ("A", 20.162, 22.162, None), "A8": ("A", 22.473, 25.242, "room"), "A9": ("A", 25.522, 27.202, None),
 "R1": ("R", .08, 1.4, "dist"), "R2": ("R", 1.76, 3.96, "ghost"), "R3": ("R", 4.32, 6.68, "ghost"), "R4": ("R", 7.185, 9.2, "phone"), "R5": ("R", 9.52, 12.68, "ghost2"),
 "R6": ("R", 13.04, 14.08, "ghost"), "R7": ("R", 15.04, 16.24, "ghost3"),
 "P1": ("P", .16, 3.2, "phone"), "P2": ("P", 3.6, 7.44, None), "P3": ("P", 7.835, 9.76, None), "P4": ("P", 10.213, 14.8, None),
 "K1": ("K", .16, 8.32, "room"), "K2": ("K", 8.792, 33.04, "room"), "C1": ("C", .4, 4.96, "room"),
}
def line(i, gain=0.0):
    sp, a, b, fx = L[i]; x = take(sp, a, b)
    x = {None: x, "room": room(x), "dist": ghost(bp(x, 250, 3200, 2) * .6, 0.6, 2.2), "ghost": ghost(x, .5), "ghost2": ghost(x, .55, 3.0), "ghost3": ghost(x, .6, 3.4), "phone": phone(x)}[fx]
    return st(x) * dbg(-16.0 - integrated(st(x)) + gain)
# synthesized: chains, landline ring, thunder, page flips
rg = np.random.default_rng(7)
def p1(o, x, t, g=1.0):
    i = ns(t); j = min(len(o), i + len(x))
    if j > i: o[i:j] += x[: j - i] * g
def chains(dur, density=9, seed=1):
    r = np.random.default_rng(seed); o = np.zeros(ns(dur))
    for t in np.sort(r.uniform(0, dur - 0.4, int(dur * density))):
        f = r.uniform(2200, 6500); n = ns(r.uniform(.05, .22)); tt = np.arange(n) / SR
        c = np.sin(2 * np.pi * f * tt) * np.exp(-tt * r.uniform(18, 40)) + .4 * np.sin(2 * np.pi * f * 1.51 * tt) * np.exp(-tt * 30)
        p1(o, c * r.uniform(.2, 1), t)
    return st(o)
def chain_drop():
    o = np.zeros(ns(3.0)); r = np.random.default_rng(3)
    for k in range(26):
        t = (k / 26) ** 1.6 * 1.6; f = r.uniform(1800, 5000) ; n = ns(.25); tt = np.arange(n) / SR
        p1(o, np.sin(2 * np.pi * f * tt) * np.exp(-tt * 22) * (1 - k / 40), t)
    return st(o)
def ring(n_rings=3):
    o = np.zeros(ns(n_rings * 2.0 + .4)); tt = np.arange(ns(.9)) / SR
    for k in range(n_rings):
        base = k * 2.0
        for j in range(14):
            m = np.sin(2 * np.pi * 440 * tt[:ns(.04)]) + np.sin(2 * np.pi * 480 * tt[:ns(.04)])
            p1(o, m * np.hanning(len(m)) * 0.5, base + j * .06)
        b = np.sin(2 * np.pi * 1950 * tt) * np.exp(-tt * 5) * 0.3; p1(o, b * (np.sin(2 * np.pi * 22 * tt) > -.2), base)
    return st(bp(o, 300, 4500, 2))
def thunder(dur=4.0):
    n = ns(dur); r = np.random.default_rng(11); x = lp(r.standard_normal(n), 140, 2) * np.exp(-np.arange(n) / SR / 1.6) * (1 + .6 * np.sin(np.arange(n) / SR * 9))
    x[: ns(.05)] *= np.linspace(0, 1, ns(.05)); return st(x / np.abs(x).max())
def pageflip(n=6):
    o = np.zeros(ns(n * .5 + .5)); r = np.random.default_rng(5)
    for k in range(n):
        m = ns(.22); x = hp(r.standard_normal(m), 1800, 2) * np.hanning(m) * np.linspace(1, .2, m); p1(o, x, k * .5 + r.uniform(0, .1))
    return st(o)
def lull(t0, t1):
    out = np.zeros((2, ns(t1 - t0 + 3))); r = np.random.default_rng(5); notes = [74, 77, 76, 74, 69, 70, 69, 67, 65, 64]; k = 0; t = 0
    while t < t1 - t0:
        m = notes[k % len(notes)]; place(out, st(I.musicbox(I.m2f(m) * (1 + .012 * np.sin(k * 2.1)), .4, r, dur=2.0)), t); t += .6; k += 1
        if k % len(notes) == 0: t += 1.2
    return out
def bed(buf, x, t0, t1, lufs, fade=1.2):
    n = ns(t1 - t0); Ln = x.shape[1]; out = np.zeros((2, n)); pos = 0; xf = ns(.5)
    while pos < n:
        seg = x[:, : min(Ln, n - pos)].copy(); q = min(xf, seg.shape[1] // 2)
        if pos and q: seg[:, :q] *= np.linspace(0, 1, q)
        if pos + seg.shape[1] < n and q: seg[:, -q:] *= np.linspace(1, 0, q)
        out[:, pos: pos + seg.shape[1]] += seg; pos += Ln - xf
    place(buf, fades(out, fade, fade) * dbg(lufs - integrated(out)), t0)
def hit(buf, x, t, lufs, p=0.0):
    x = st(x); x = x * dbg(lufs - integrated(x)) if x.shape[1] > ns(.4) else x * dbg(lufs - 20 * np.log10(np.abs(x).max() + 1e-9) - 3)
    if p: x = np.vstack([x[0] * (1 - max(0, p)), x[1] * (1 + min(0, p))])
    place(buf, x, t)
def limit(x, ceil=-1.0):
    c = dbg(ceil); n = x.shape[1]; up = np.abs(signal.resample_poly(x, 4, 1, axis=-1)).max(0); pk = np.pad(up, (0, max(0, 4 * n - len(up))))[: 4 * n].reshape(n, 4).max(1)
    g = np.minimum(1.0, c / np.maximum(pk, 1e-12)); La = ns(.003); g1 = ndimage.minimum_filter1d(g, 2 * La + 1, mode="nearest")
    g2 = np.minimum(ndimage.uniform_filter1d(ndimage.minimum_filter1d(g1, ns(.08)), ns(.08)), g1); return x * g2[None, :]
# ---------------- the timeline (seconds) ----------------
VOICE = [("N0", .5), ("A1", 8.0), ("R1", 13.8, -3), ("A2", 16.0),
 ("N1", 24.0), ("N2", 40.5), ("A3", 50.0), ("C1", 54.0), ("K1", 70.0), ("N3", 100.0),
 ("A4", 148.0), ("N4", 214.0), ("A5", 240.0), ("R2", 252.0, -2), ("A6", 270.0),
 ("N5", 302.0), ("K2", 312.0), ("R3", 360.0, -3), ("A7", 366.0),
 ("N6", 424.0), ("P1", 448.0), ("R4", 454.0, -2), ("P2", 462.0), ("P3", 522.0), ("R5", 552.0, 0), ("P4", 566.0), ("R7", 585.0, -2),
 ("A8", 636.0), ("R6", 643.0, -4), ("N7", 674.0), ("A9", 685.0), ("N8", 700.0)]
FX = [("bed", "drone", 0, 720, -25), ("bed", "wind", 0, 22, -29),
 ("hit", "sting", 14.4, -17), ("hit", "creak", 18.2, -22), ("bed", "heartbeat", 12.0, 22, -26),
 ("bed", "school_day", 40, 118, -27), ("hit", "bell", 43.5, -22), ("hit", "kids_laugh", 62.0, -28, .4), ("bed", "whispers", 90, 118, -29), ("hit", "creak", 96, -26),
 ("bed", "flicker", 122, 150, -26), ("hit", "creak", 128, -24), ("bed", "wind", 125, 205, -30), ("hit", "riser", 152, -22), ("hit", "page", 160, -26), ("hit", "knock3", 186, -18),
 ("hit", "creak", 196, -22), ("hit", "gust", 201, -24), ("hit", "sting", 203, -26),
 ("bed", "heartbeat", 226, 300, -26), ("bed", "whispers", 232, 262, -27), ("hit", "sting", 241.5, -17), ("hit", "knock3", 246, -22), ("bed", "chains", 256, 272, -26), ("hit", "riser", 273, -21), ("hit", "sting", 283, -14), ("hit", "bang", 283.2, -17),
 ("bed", "wind", 308, 345, -28), ("hit", "thunder", 322, -20), ("hit", "thunder", 336, -21), ("hit", "bang", 328, -23), ("lull", 346, 380, -28), ("hit", "creak", 358, -26), ("hit", "sting", 372, -18),
 ("bed", "flicker", 428, 432, -26), ("hit", "ring", 432, -18), ("hit", "ring", 436, -17), ("bed", "heartbeat", 470, 600, -25), ("hit", "run_steps", 478, -24), ("bed", "whispers", 486, 520, -28), ("hit", "creak", 510, -22),
 ("hit", "knock3", 516, -20), ("hit", "riser", 541, -19), ("hit", "bang", 547.5, -13), ("hit", "sting", 547.6, -14), ("bed", "chains", 538, 548, -27), ("hit", "sting", 555.5, -16), ("hit", "ghost_laugh", 576, -19, -.3), ("hit", "bones", 574, -20),
 ("hit", "kids_laugh", 590, -25, .4), ("hit", "chain_drop", 648, -17), ("lull", 654, 672, -29), ("hit", "riser", 676, -21), ("hit", "sting", 687.2, -12), ("hit", "bones", 687.2, -18),
 ("bed", "heartbeat", 680, 700, -24), ("hit", "ghost_laugh", 712, -21, .3), ("hit", "sting", 714, -17)]
GEN = {"chains": lambda: chains(20), "chain_drop": chain_drop, "ring": ring, "thunder": thunder, "page": pageflip}
def build():
    voice = np.zeros((2, N)); fx = np.zeros((2, N)); beats = []
    for v in VOICE:
        i, t = v[0], v[1]; g = v[2] if len(v) > 2 else 0.0; x = line(i, g); place(voice, x, t)
        beats.append({"id": i, "sp": L[i][0], "start": round(t, 2), "end": round(t + x.shape[1] / SR, 2)})
    for f in FX:
        k = f[0]
        if k == "bed": _, name, t0, t1, l = f; bed(fx, GEN[name]() if name in GEN else el(name), t0, t1, l)
        elif k == "hit": _, name, t, l, *p = f; hit(fx, GEN[name]() if name in GEN else el(name), t, l, p[0] if p else 0.0)
        elif k == "lull": _, t0, t1, l = f; x = lull(t0, t1); place(fx, x * dbg(l - integrated(x)), t0)
    env = np.abs(voice).max(0); env = ndimage.maximum_filter1d(env, ns(.25)); env = ndimage.uniform_filter1d(env, ns(.15))
    duck = dbg(-5.0 * np.clip(env / (np.percentile(env[env > 1e-4], 90) + 1e-9), 0, 1))
    mix = hp(voice + fx * duck[None, :], 30, 2); G = 0.0
    for _ in range(6):
        y = limit(mix * dbg(G)); Lk = integrated(y); G += -14.0 - Lk
        if abs(Lk + 14.0) < .05: break
    return fades(limit(mix * dbg(G)), .005, 1.5), beats
if __name__ == "__main__":
    y, beats = build(); p = os.path.join(HERE, "ep2.wav"); sf.write(p, y.T.astype(np.float32), SR, subtype="PCM_24")
    subprocess.run([shutil.which("ffmpeg"), "-nostdin", "-y", "-loglevel", "error", "-i", p, "-b:a", "192k", p[:-4] + ".mp3"])
    json.dump({"dur": DUR, "voice": beats}, open(os.path.join(HERE, "timeline.json"), "w"), indent=1, ensure_ascii=False)
    print(f"ep2: {DUR}s, {integrated(y):.2f} LUFS, TP {true_peak(y):.2f} dBTP")
