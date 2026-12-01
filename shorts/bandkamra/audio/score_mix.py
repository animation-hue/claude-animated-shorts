# Sound for "स्कूल का बंद कमरा": an original horror score (synthesized here: low drones, an eerie music-box lullaby,
# a tremolo tension bed, the flashback theme, a bright shimmer for the white light, silence before the scare),
# the 17 ElevenLabs SFX (el/*.wav) on their picture beats, and the mix: voice + ducked score + SFX ->
# -15 LUFS integrated, true peak <= -1.2 dBTP. Writes mix.wav, mix_preview.mp3, cues.md (stems are not committed).
import json, os, shutil, subprocess
import numpy as np
from scipy import ndimage, signal
from dsp import SR, ns, rng, pan, place, dbg, make_ir, convolve_st, integrated, momentary_max, true_peak, lra, hp, lp, read_wav, write_wav, st, fades
import instruments as I

HERE = os.path.dirname(os.path.abspath(__file__))
V = os.path.join(HERE, "../voice")
TL = json.load(open(os.path.join(V, "timeline.json"), encoding="utf-8"))
DUR = TL["total"] + 0.45
N = ns(DUR)
F = I.m2f
R = rng(1313)
_r = lambda: rng(int(R.integers(1 << 30)))
SCARE = 327.55; BLACK = 331.2
# the lullaby: D minor, slow, a little out of tune (music box)
LULL = [(0, 1, 74), (1, 1, 77), (2, 1, 76), (3, 1, 74), (4, 2, 69), (6, 1, 70), (7, 1, 69), (8, 1, 67), (9, 1, 65), (10, 2, 64),
        (12, 1, 62), (13, 1, 65), (14, 1, 64), (15, 3, 62)]


class Band:
    def __init__(self):
        self.tr, self.send, self.cues = {}, {}, []

    def add(self, name, x, t, p=0.0, g=1.0, send=0.25):
        if name not in self.tr: self.tr[name] = np.zeros((2, N)); self.send[name] = send
        if 0 <= t < DUR: place(self.tr[name], pan(x, p) if np.ndim(x) == 1 else x, t, g)


def lullaby(b, t0, t1, q=0.62, vel=0.42, tr=0, detune=0.0, name="musicbox"):
    t = t0
    while t < t1 - 1:
        for (bt, d, m) in LULL:
            tt = t + bt * q
            if tt >= t1 - 0.3: break
            f = F(m + tr) * (1 + detune * np.sin(tt * 3.1))
            b.add(name, I.musicbox(f, vel * R.uniform(0.85, 1.05), _r(), dur=2.2), tt, 0.25 * np.sin(bt))
        t += 18 * q


def drone(b, t0, t1, root=38, vel=0.35, warm=500, trem=None, chord=(0, 7, 12)):
    if t1 - t0 > 0.3: b.add("pad", I.pad([F(root + c) for c in chord], t1 - t0, vel, _r(), att=min(2.5, (t1 - t0) / 3), rel=1.5, warm=warm, trem=trem), t0)


def tremolo(rate):
    return lambda t: 0.6 + 0.4 * np.sin(2 * np.pi * rate * t)


def build():
    b = Band()
    # 1 midnight: a low D drone, the out-of-tune lullaby from far away
    drone(b, 0.0, 37.6, root=26, vel=0.34, warm=380)
    lullaby(b, 12.5, 30.5, vel=0.3, detune=0.012)
    b.cues.append((0.0, "midnight: a low D drone; a faint, slightly out-of-tune music-box lullaby from the locked room"))
    # 2 the day: a calm, warm bed; minor colour when the principal warns
    drone(b, 37.5, 72.0, root=50, vel=0.22, warm=1400, chord=(0, 4, 7, 12))
    t = 38.0
    while t < 70: b.add("pluck", I.pluck(F([62, 66, 69, 74][int((t - 38) / 1.2) % 4]), 0.28, _r(), dur=0.8, bright=0.6), t, 0.2); t += 1.2
    drone(b, 72.0, 80.4, root=50, vel=0.26, warm=900, chord=(0, 3, 7))
    b.add("timpani", I.timpani(F(38), 0.4, _r(), dur=2.4), 72.3)
    b.cues.append((37.5, "the day: a calm major bed with soft plucks; a minor chord and a low timpani on the warning"))
    # 3 the first night: low drone, tension tremolo rising up the stairs, a hit on the knocks
    drone(b, 80.0, 98.0, root=26, vel=0.3, warm=420)
    drone(b, 98.0, 124.6, root=27, vel=0.34, warm=700, trem=tremolo(6.5), chord=(0, 6, 12))
    for h in (118.3, 119.25, 120.2): b.add("timpani", I.timpani(F(31), 0.55, _r(), dur=1.4), h)
    drone(b, 124.5, 129.6, root=26, vel=0.3, warm=400)
    b.cues.append((98.0, "the stairs: a tremolo tension bed on a tritone; low timpani under each knock"))
    # 4 the old story: a sad bed, then the flashback theme on music box (in time with the memory), sorrow at "bahut der"
    drone(b, 129.5, 144.6, root=38, vel=0.24, warm=700, chord=(0, 3, 7))
    lullaby(b, 144.8, 171.5, q=0.7, vel=0.4)
    drone(b, 144.5, 172.2, root=38, vel=0.2, warm=900, chord=(0, 3, 7, 10))
    b.add("vibes", I.vibes(F(62), 0.4, _r(), dur=4.0), 163.6); b.add("vibes", I.vibes(F(57), 0.35, _r(), dur=4.0), 165.0)
    drone(b, 172.0, 181.2, root=38, vel=0.24, warm=600, chord=(0, 3, 7))
    b.cues.append((144.5, "the flashback: the lullaby, clear and in tune (the living Riya); a sad bed under it"))
    # 5 the second night: deep drone; the bell; tension tremolo to the door; a dissonant cluster as it opens
    drone(b, 181.0, 230.2, root=26, vel=0.32, warm=420)
    drone(b, 193.0, 229.9, root=39, vel=0.24, warm=800, trem=tremolo(7.5), chord=(0, 1, 6))
    for h in (222.6, 223.6, 224.6): b.add("timpani", I.timpani(F(29), 0.7, _r(), dur=1.6), h)
    drone(b, 230.2, 256.6, root=25, vel=0.38, warm=600, chord=(0, 1, 6, 11))
    lullaby(b, 237.0, 250.0, q=0.75, vel=0.3, tr=-1, detune=0.02)
    b.cues.append((230.2, "the door opens: a dissonant cluster drone; the lullaby returns, detuned and slow"))
    # 6 the revelation: her story (sad, still eerie), the white light: a rising glock + a D major glow
    drone(b, 256.5, 284.2, root=38, vel=0.28, warm=700, chord=(0, 3, 7))
    lullaby(b, 258.0, 283.0, q=0.66, vel=0.34, detune=0.006)
    for j, m in enumerate([74, 78, 81, 86, 90, 93, 98, 102]): b.add("glock", I.glock(F(m), 0.32 + 0.03 * j, _r()), 285.2 + 0.22 * j, 0.3 * np.sin(j))
    drone(b, 285.0, 296.2, root=50, vel=0.3, warm=1600, chord=(0, 4, 7, 12, 16))
    b.cues.append((285.0, "the white light: a rising glock shimmer into a soft D major glow - she is free"))
    # 7 the twist: calm, then the swell under the key, rising tremolo to the diary, SILENCE, the scare
    drone(b, 296.0, 306.6, root=50, vel=0.2, warm=1200, chord=(0, 4, 7))
    drone(b, 306.5, 316.2, root=38, vel=0.3, warm=700, chord=(0, 1, 6))
    b.add("timpani", I.timpani(F(38), 0.6, _r(), dur=2.6), 312.9)
    drone(b, 316.0, SCARE - 0.35, root=27, vel=0.38, warm=900, trem=tremolo(9.0), chord=(0, 6, 11))
    b.cues.append((SCARE - 0.35, "a breath of total silence before the jump scare"))
    return b


TARGET = {"pad": -4.0, "musicbox": -1.0, "pluck": -6.0, "timpani": -5.0, "vibes": -5.0, "glock": -5.0}


def render(b, ref=-20.0):
    hall = make_ir(2.4, 13, pre=0.03, hf=0.9)
    dry = np.zeros((2, N)); wet = np.zeros((2, N))
    for k, x in b.tr.items():
        if not np.any(x): continue
        x = x * dbg(ref + TARGET.get(k, -6) - integrated(x)); dry += x; wet += {"musicbox": 0.5, "glock": 0.4}.get(k, b.send[k]) * x
    out = hp(dry + 0.85 * convolve_st(wet.mean(0), hall), 28, 2)
    out[:, ns(SCARE - 0.35):] = 0.0   # hard silence into the scare
    return out


# ================================================================ SFX
def el(name):
    x, sr = read_wav(os.path.join(HERE, "el", name + ".wav")); assert sr == SR
    return st(x)


def bed(buf, name, t0, t1, lufs, fade=1.5):
    x = el(name); n = ns(t1 - t0); L = x.shape[1]; xf = ns(1.0)
    out = np.zeros((2, n)); pos = 0
    while pos < n:
        seg = x[:, : min(L, n - pos)].copy(); q = min(xf, seg.shape[1] // 2)
        if pos and q: seg[:, :q] *= np.linspace(0, 1, q)
        if pos + seg.shape[1] < n and q: seg[:, -q:] *= np.linspace(1, 0, q)
        out[:, pos: pos + seg.shape[1]] += seg; pos += L - xf
    place(buf, fades(out, fade, fade) * dbg(lufs - integrated(out)), t0)


def event(buf, name, t, lufs, p=0.0, lpf=None, verb=0.0):
    x = el(name)
    if lpf: x = lp(x, lpf, 2)
    x = x * dbg(lufs - momentary_max(x))
    if verb:
        ir = make_ir(2.2, 77, pre=0.02, hf=0.8); w = convolve_st(x.mean(0), ir)[:, : x.shape[1] + ns(2.0)]
        x = np.pad(x, ((0, 0), (0, w.shape[1] - x.shape[1]))) + verb * w * (np.abs(x).max() / (np.abs(w).max() + 1e-9))
    if p: x = np.vstack([x[0] * (1 - max(0, p)), x[1] * (1 + min(0, p))])
    place(buf, x, t)


def sfx():
    s = np.zeros((2, N)); c = []
    # beds
    for a, b_, l in [(0, 37.6, -31), (80, 129.6, -40), (181, 296.2, -38), (316, SCARE - 0.35, -40)]: bed(s, "wind", a, b_, l)
    for a, b_, l in [(0, 37.6, -31), (80, 129.6, -32), (181, 230.2, -30), (230.2, 284.5, -27), (316, SCARE - 0.35, -30)]: bed(s, "drone", a, b_, l)
    for a, b_, l in [(37.5, 58.4, -30), (58.3, 80.2, -42), (129.5, 144.6, -42), (172.0, 181.2, -42), (296.0, 316.2, -42)]: bed(s, "school_day", a, b_, l)
    bed(s, "clock", 80.0, 98.2, -34, fade=0.8)
    for a, b_, l in [(124.5, 129.6, -24), (250.0, 256.6, -28), (316.0, SCARE - 0.35, -25)]: bed(s, "heartbeat", a, b_, l, fade=0.6)
    c += ["beds: night wind + crickets; dark drone; the school yard by day (far off in the office); the staff-room clock; heartbeat under the fear"]
    # events
    event(s, "kids_laugh", 24.8, -26, p=0.3, verb=0.6); event(s, "kids_laugh", 102.6, -30, p=-0.3, verb=0.7)
    event(s, "knock3", 34.0, -18, verb=0.4); event(s, "knock3", 117.9, -17, verb=0.4)
    event(s, "run_steps", 84.3, -21, lpf=2500, verb=0.3)
    event(s, "midnight", 181.3, -22, verb=0.3)
    event(s, "bell", 187.4, -17, verb=0.5)
    event(s, "slide", 203.5, -22)
    event(s, "bang", 222.4, -15, verb=0.3)
    event(s, "creak", 230.3, -19, verb=0.4)
    event(s, "bones", 250.9, -19)
    event(s, "flicker", 275.0, -22)
    event(s, "gust", 284.8, -20)
    event(s, "sting", SCARE, -12)
    c += ["24.8 s / 102.6 s: distant children's laughter", "34.0 s / 117.9 s: three knocks from inside the locked room", "84.3 s: footsteps running upstairs",
          "181.3 s: the clock strikes twelve", "187.4 s: the school bell rings by itself", "203.5 s: the diary slides out", "222.4 s: the door bangs",
          "230.3 s: the door creaks open", "250.9 s: bones crack as her head turns", "275.0 s: the lights flicker", "284.8 s: the window bursts open",
          f"{SCARE} s: the jump-scare sting, then Riya's laugh"]
    s[:, ns(BLACK + 0.1):] *= np.linspace(1, 0.3, s.shape[1] - ns(BLACK + 0.1))[None, :]
    return s, c


def speech_env(depth_db=-8.0):
    W = json.load(open(os.path.join(V, "words.json"), encoding="utf-8"))["words"]
    g = np.zeros(N)
    for w in W: g[ns(max(0, w["start"] - 0.1)): ns(w["end"] + 0.15)] = 1
    g = ndimage.maximum_filter1d(g, ns(0.35)); k = ns(0.12)
    return dbg(depth_db * np.convolve(g, np.ones(k) / k, mode="same"))


def limiter(x, ceil_db=-1.2, look=0.003, rel=0.08):
    c = dbg(ceil_db); n = x.shape[1]
    up = np.abs(signal.resample_poly(x, 4, 1, axis=-1)).max(0)
    pk = np.pad(up, (0, max(0, 4 * n - len(up))))[: 4 * n].reshape(n, 4).max(1)
    gr = np.minimum(1.0, c / np.maximum(pk, 1e-12)); La = max(1, ns(look))
    g1 = ndimage.minimum_filter1d(gr, 2 * La + 1, mode="nearest")
    g2 = np.minimum(1.0, ndimage.minimum_filter1d(g1, ns(rel), mode="nearest"))
    g3 = np.minimum(ndimage.uniform_filter1d(g2, ns(rel), mode="nearest"), g1)
    return x * g3[None, :], g3


def main():
    v, sr = read_wav(os.path.join(V, "voice.wav")); assert sr == SR
    v = st(v); v = np.pad(v, ((0, 0), (0, max(0, N - v.shape[1]))))[:, :N]
    v = v * dbg(-15.8 - integrated(v))
    v, _ = limiter(v, ceil_db=true_peak(v) - 4.0, look=0.002, rel=0.05)
    v = v * dbg(-15.8 - integrated(v))
    b = build(); m = render(b)
    m = m * dbg(-26.0 - integrated(m)) * speech_env()[None, :] * dbg(4.0)
    s, sc = sfx()
    mix0 = v + m + s; G = 0.0
    for _ in range(6):
        y, g = limiter(mix0 * dbg(G)); Lu = integrated(y); G += -15.0 - Lu
        if abs(-15.0 - Lu) < 0.05: break
    y, g = limiter(mix0 * dbg(G)); y = fades(y, 0.02, 1.0)
    I_, TP, LR = integrated(y), true_peak(y), lra(y)
    write_wav(os.path.join(HERE, "mix.wav"), y)
    ff = shutil.which("ffmpeg")
    if ff: subprocess.run([ff, "-nostdin", "-y", "-loglevel", "error", "-i", os.path.join(HERE, "mix.wav"), "-b:a", "192k", os.path.join(HERE, "mix_preview.mp3")])
    with open(os.path.join(HERE, "cues.md"), "w", encoding="utf-8") as f:
        f.write(f"# स्कूल का बंद कमरा - sound cues\n\nMix: {I_:.2f} LUFS integrated, true peak {TP:.2f} dBTP, LRA {LR:.1f} LU, {DUR:.2f} s, 48 kHz stereo 24-bit. "
                f"Master gain {G:+.2f} dB, max limiter reduction {-20 * np.log10(g.min()):.2f} dB.\n\n## Score\n")
        for t, d in sorted(b.cues): f.write(f"- {t:7.2f} s: {d}\n")
        f.write("\n## SFX (ElevenLabs: el/*.wav)\n"); [f.write(f"- {c}\n") for c in sc]
    print(f"mix {I_:.2f} LUFS, TP {TP:.2f} dBTP, LRA {LR:.1f}, gain {G:+.2f}, GR {-20 * np.log10(g.min()):.2f} dB, {DUR:.2f} s")


if __name__ == "__main__":
    main()
