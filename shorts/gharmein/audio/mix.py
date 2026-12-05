# Score + SFX + mix for "मेरे घर में कोई और रहता है": synthesized drones/stings/tension, the ElevenLabs SFX (el/*.wav)
# placed on the picture beats of ../timeline.json, mixed with ../voice/voice.wav -> mix.wav (-15 LUFS, <= -1.2 dBTP).
import json, os, sys, shutil, subprocess
import numpy as np
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "../../bandkamra/audio"))
from dsp import SR, ns, rng, pan, place, dbg, make_ir, convolve_st, integrated, momentary_max, true_peak, lra, hp, lp, read_wav, write_wav, st, fades
import instruments as I
from scipy import ndimage, signal

HERE = os.path.dirname(os.path.abspath(__file__))
TL = json.load(open(os.path.join(HERE, "../timeline.json"), encoding="utf-8"))
S = {s["id"]: s["start"] for s in TL["shots"]}
E = {s["id"]: s["start"] + s["dur"] for s in TL["shots"]}
DUR = TL["total"] + 0.45
N = ns(DUR); F = I.m2f; R = rng(2217)
_r = lambda: rng(int(R.integers(1 << 30)))
CUT = E["face_full"]          # hard audio cut

class Band:
    def __init__(s): s.tr = {}; s.cues = []
    def add(s, name, x, t, g=1.0):
        if name not in s.tr: s.tr[name] = np.zeros((2, N))
        if 0 <= t < DUR: place(s.tr[name], x, t, g)

def drone(b, t0, t1, root=26, vel=0.3, warm=420, trem=None, chord=(0, 7, 12)):
    if t1 - t0 > 0.5: b.add("pad", I.pad([F(root + c) for c in chord], t1 - t0, vel, _r(), att=min(2.5, (t1 - t0) / 3), rel=1.2, warm=warm, trem=trem), t0)
def tremolo(rate): return lambda t: 0.6 + 0.4 * np.sin(2 * np.pi * rate * t)

def build():
    b = Band()
    drone(b, 0, S["bed_wide"] + 1, 26, .30)                                  # night, the house
    b.add("timp", I.timpani(F(31), .5, _r(), dur=2.2), S["liv_shadow"] + .2)  # shadow on the wall
    drone(b, S["bed_wide"], S["hall_walk"] + 1, 27, .30, 500, chord=(0, 6, 12))
    drone(b, S["hall_walk"], S["clock"] + .5, 26, .32, 420, tremolo(5.5), (0, 6, 12))
    drone(b, S["clock"], S["black1"] + 2.4, 27, .38, 600, tremolo(8), (0, 1, 6))   # 2:17 .. grab .. black
    for h in (S["hand_grab"] + .05,): b.add("timp", I.timpani(F(29), .9, _r(), dur=2.6), h)
    drone(b, S["morn_wide"], S["cc_bed"], 38, .22, 800, chord=(0, 3, 7))     # morning, uneasy calm
    drone(b, S["cc_bed"], S["static"], 37, .30, 600, tremolo(6), (0, 3, 6))   # CCTV footage
    b.add("timp", I.timpani(F(31), .6, _r(), dur=2.2), S["cc_bed"] + 7.5)      # figure turns to camera
    drone(b, S["liv_doors"], S["jeep"] - .2, 27, .34, 560, tremolo(7), (0, 1, 6))
    b.add("timp", I.timpani(F(29), .7, _r(), dur=2.4), S["ots_copy"] + 10.4)
    drone(b, S["jeep"], S["cops_empty"] + 1, 38, .18, 900, chord=(0, 3, 7))   # day, cold
    drone(b, S["cops_empty"], CUT - .2, 26, .38, 500, tremolo(9), (0, 6, 11))   # final push
    for j, m in enumerate([62, 65, 68, 71, 74, 77]): b.add("glock", I.glock(F(m), .25 + .03 * j, _r()), S["cc_final"] + 6.5 + .33 * j)
    b.cues += [(0, "night drone under the house; low timpani when the shadow appears"), (S["clock"], "2:17: tremolo tension, tritone drone, timpani on the grab"),
               (S["morn_wide"], "uneasy morning calm"), (S["cops_empty"], "final tremolo push; hard cut at the end of the face shot")]
    return b

TARGET = {"pad": -4.0, "timp": -5.0, "glock": -9.0}
def render(b, ref=-20.0):
    hall = make_ir(2.4, 13, pre=0.03, hf=0.9); dry = np.zeros((2, N)); wet = np.zeros((2, N))
    for k, x in b.tr.items():
        if not np.any(x): continue
        x = x * dbg(ref + TARGET.get(k, -6) - integrated(x)); dry += x; wet += 0.4 * x
    out = hp(dry + 0.8 * convolve_st(wet.mean(0), hall), 28, 2)
    out[:, ns(CUT):] = 0.0
    return out

def el(n): x, sr = read_wav(os.path.join(HERE, "el", n + ".wav")); assert sr == SR; return st(x)
def bed(buf, name, t0, t1, lufs, fade=1.2):
    x = el(name); n = ns(t1 - t0); L = x.shape[1]; xf = ns(.25); out = np.zeros((2, n)); pos = 0
    while pos < n:
        seg = x[:, :min(L, n - pos)].copy(); q = min(xf, seg.shape[1] // 2)
        if pos and q: seg[:, :q] *= np.linspace(0, 1, q)
        if pos + seg.shape[1] < n and q: seg[:, -q:] *= np.linspace(1, 0, q)
        out[:, pos:pos + seg.shape[1]] += seg; pos += max(1, L - xf)
    place(buf, fades(out, fade, fade) * dbg(lufs - integrated(out)), t0)
def ev(buf, name, t, lufs, p=0.0, lpf=None, verb=0.0):
    x = el(name)
    if lpf: x = lp(x, lpf, 2)
    x = x * dbg(lufs - momentary_max(x))
    if verb:
        w = convolve_st(x.mean(0), make_ir(2.0, 77, pre=.02, hf=.8))[:, :x.shape[1] + ns(2)]
        x = np.pad(x, ((0, 0), (0, w.shape[1] - x.shape[1]))) + verb * w * (np.abs(x).max() / (np.abs(w).max() + 1e-9))
    if p: x = np.vstack([x[0] * (1 - max(0, p)), x[1] * (1 + min(0, p))])
    place(buf, x, t)

def sfx():
    s = np.zeros((2, N)); c = []
    bed(s, "wind", 0, S["bed_wide"], -33); bed(s, "night", 0, S["liv_wide"], -34)
    bed(s, "wind", S["bed_wide"], S["kit_wide"], -38)
    bed(s, "fridge", S["kit_wide"], S["clock"], -36)
    bed(s, "clock", S["liv_wide"], S["bed_wide"], -38); bed(s, "clock", S["clock"], S["door_ajar"], -24)
    bed(s, "heart", S["clock"], S["black1"] + 2.2, -26, .6)
    bed(s, "steps", S["hall_walk"], S["kit_wide"] + 1.5, -26, .4)
    bed(s, "claws", S["under_hand"], S["hand_grab"], -22, .3)
    bed(s, "breath", S["black1"], S["morn_wide"], -22, .2)
    bed(s, "birds", S["morn_wide"], S["cc_bed"], -30); bed(s, "birds", S["jeep"], S["cops_empty"], -32)
    bed(s, "wind", S["liv_doors"], S["jeep"], -40)
    bed(s, "heart", S["cc_final"], CUT, -27, .8)
    ev(s, "chair", S["liv_chair"] + 1.2, -26); ev(s, "sting", S["liv_shadow"] + .3, -22)
    ev(s, "bat", S["bed_bat"] + .35, -14, verb=.3); ev(s, "sting", S["bed_bat"] + .5, -16)
    ev(s, "whoosh", S["kit_hall"] - .3, -22); ev(s, "spoon", S["kit_spoon"] + .3, -20); ev(s, "chair", S["kit_hall"] + 3, -34)
    ev(s, "creak", S["door_ajar"] + .3, -22, verb=.3); ev(s, "flicker", S["door_flick"] + .2, -21); ev(s, "flicker", S["door_flick"] + 3.4, -23)
    ev(s, "scream", S["hand_grab"] + .1, -13, verb=.4)
    ev(s, "phone", S["phone_cctv"] + .1, -24); ev(s, "phone", S["phone_cctv2"] + .1, -22)
    ev(s, "glitch", S["cc_kit"] + 3.6, -22); ev(s, "glitch", S["static"], -16); ev(s, "glitch", S["phone_cctv2"] - .05, -26)
    ev(s, "whoosh", S["copy_face"] - .3, -22); ev(s, "scream", S["ots_copy"] + 10.5, -13, verb=.4); ev(s, "sting", S["copy_face"], -14)
    ev(s, "jeep", S["jeep"], -22); ev(s, "smash", S["cops_door"] + .3, -15, verb=.3)
    ev(s, "demon", S["face_full"] - .05, -10, verb=.3)
    s[:, ns(CUT):] = 0.0
    c += ["beds: wind, crickets, clock, fridge, heartbeat, footsteps, claws, breath, birds", "events on picture beats: sting/bat/spoon/flicker/scream/phone/glitch/jeep/smash/demon"]
    return s, c

def limiter(x, ceil_db=-1.2, look=0.003, rel=0.08):
    c = dbg(ceil_db); n = x.shape[1]
    up = np.abs(signal.resample_poly(x, 4, 1, axis=-1)).max(0)
    pk = np.pad(up, (0, max(0, 4 * n - len(up))))[:4 * n].reshape(n, 4).max(1)
    gr = np.minimum(1.0, c / np.maximum(pk, 1e-12)); La = max(1, ns(look))
    g1 = ndimage.minimum_filter1d(gr, 2 * La + 1, mode="nearest")
    g2 = np.minimum(1.0, ndimage.minimum_filter1d(g1, ns(rel), mode="nearest"))
    g3 = np.minimum(ndimage.uniform_filter1d(g2, ns(rel), mode="nearest"), g1)
    return x * g3[None, :], g3

def speech_env(depth_db=-9.0):
    L = json.load(open(os.path.join(HERE, "../voice/lines_timing.json"), encoding="utf-8"))
    g = np.zeros(N)
    for k, v in (L.items() if isinstance(L, dict) else enumerate(L)):
        t, d = v["t"], v["dur"]; g[ns(max(0, t - .1)): ns(t + d + .2)] = 1
    g = ndimage.maximum_filter1d(g, ns(.3)); k = ns(.12)
    return dbg(depth_db * np.convolve(g, np.ones(k) / k, mode="same"))

def main():
    v, sr = read_wav(os.path.join(HERE, "../voice/voice.wav")); assert sr == SR
    v = st(v); v = np.pad(v, ((0, 0), (0, max(0, N - v.shape[1]))))[:, :N]; v = v * dbg(-15.8 - integrated(v))
    b = build(); m = render(b); m = m * dbg(-25.0 - integrated(m)) * speech_env()[None, :] * dbg(3.0)
    s, sc = sfx(); mix0 = v + m + s; G = 0.0
    for _ in range(6):
        y, g = limiter(mix0 * dbg(G)); Lu = integrated(y); G += -15.0 - Lu
        if abs(-15.0 - Lu) < .05: break
    y, g = limiter(mix0 * dbg(G)); y = fades(y, .02, .5)
    write_wav(os.path.join(HERE, "mix.wav"), y)
    subprocess.run(["ffmpeg", "-nostdin", "-y", "-loglevel", "error", "-i", os.path.join(HERE, "mix.wav"), "-b:a", "192k", os.path.join(HERE, "mix_preview.mp3")])
    print(f"mix {integrated(y):.2f} LUFS, TP {true_peak(y):.2f} dBTP, LRA {lra(y):.1f}, {DUR:.1f}s")
if __name__ == "__main__": main()
