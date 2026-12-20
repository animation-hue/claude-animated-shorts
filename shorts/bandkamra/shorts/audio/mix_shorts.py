# Audio for the 3 vertical promo Shorts of "स्कूल का बंद कमरा": continuous narration (narrator voice, no gaps), the
# film's own dialogue cut from its takes (Riya / Principal), dense horror sound design (ElevenLabs SFX: stings,
# risers, whispers, laughter, bones, bangs, knocks, bell, heartbeat, drone) and the shared call-to-action line.
# Writes short{1..6}.wav + .mp3 and timeline.json (the picture follows these beats). -14 LUFS, -1 dBTP (mobile).
import json, os, shutil, subprocess, sys
import numpy as np
import soundfile as sf
from scipy import ndimage, signal

HERE = os.path.dirname(os.path.abspath(__file__))
BK = os.path.abspath(os.path.join(HERE, "../.."))
sys.path.insert(0, os.path.join(BK, "audio"))
from dsp import SR, ns, place, dbg, make_ir, convolve_st, integrated, momentary_max, true_peak, st, lp, hp, fades  # noqa: E402
import instruments as I  # noqa: E402

def wav(p):
    x, sr = sf.read(p, always_2d=True); assert sr == SR, p
    return x.T.copy()

SRC = os.path.join(HERE, "src"); EL = os.path.join(BK, "audio/el"); VO = os.path.join(BK, "voice")
def el(n): return st(wav(os.path.join(EL, n + ".wav")) if os.path.exists(os.path.join(EL, n + ".wav")) else wav(os.path.join(SRC, n + ".wav")))
def take(sp, a, b, pad=0.06):
    x = wav(os.path.join(VO, sp + ".wav"))[0]
    seg = x[max(0, ns(a - pad)): ns(b + 0.18)].copy(); f = ns(0.01); seg[:f] *= np.linspace(0, 1, f); seg[-ns(0.05):] *= np.linspace(1, 0, ns(0.05))
    return seg

def ghost(x, mix=0.5, rt=2.6):
    y = hp(x, 160, 2) if x.ndim == 1 else x
    ir = make_ir(rt, 33, pre=0.02, hf=0.9); irm = ir.mean(0) if ir.ndim == 2 else ir
    w = signal.fftconvolve(y, irm)[: len(y) + ns(1.6)]; w *= np.abs(y).max() / (np.abs(w).max() + 1e-9)
    out = (1 - mix) * np.pad(y, (0, len(w) - len(y))) + mix * w; out[-ns(0.4):] *= np.linspace(1, 0, ns(0.4))
    return out

# dialogue from the film takes (seconds inside each take, from the scribe word timings)
LINES = {
    "R2": lambda: ghost(take("R", 3.50, 6.54), 0.5),               # सर... हमें बाहर निकालिए!
    "R3": lambda: ghost(take("R", 7.10, 8.95), 0.55, 3.0),         # सर... आज तो दरवाजा खोल दीजिए...
    "R4": lambda: ghost(take("R", 9.52, 12.72), 0.45),             # सर... आप भी मुझे छोड़कर चले जाएंगे?
    "R5": lambda: ghost(take("R", 12.96, 16.19), 0.55),            # मैं पंद्रह साल से यहीं इंतजार कर रही हूं...
    "R7": lambda: ghost(take("R", 22.96, 25.68), 0.5),             # सर... आज रात फिर मिलेंगे।
    "R8": lambda: ghost(take("R", 26.12, 27.44), 0.6),             # ही... ही... ही...
    "R9": lambda: ghost(take("R", 28.56, 30.72), 0.6, 3.4),        # हा... हा... हा... हाहाहाहा!
    "P5": lambda: take("P", 25.68, 28.64),                          # उस कमरे का दरवाजा तो कल रात भी बाहर से बंद था!
}

def bed(buf, x, t0, t1, lufs, fade=0.8):
    n = ns(t1 - t0); L = x.shape[1]; out = np.zeros((2, n)); pos = 0; xf = ns(0.5)
    while pos < n:
        seg = x[:, : min(L, n - pos)].copy(); q = min(xf, seg.shape[1] // 2)
        if pos and q: seg[:, :q] *= np.linspace(0, 1, q)
        if pos + seg.shape[1] < n and q: seg[:, -q:] *= np.linspace(1, 0, q)
        out[:, pos: pos + seg.shape[1]] += seg; pos += L - xf
    place(buf, fades(out, fade, fade) * dbg(lufs - integrated(out)), t0)

def hit(buf, x, t, lufs, p=0.0):
    x = st(x) * dbg(lufs - momentary_max(st(x)))
    if p: x = np.vstack([x[0] * (1 - max(0, p)), x[1] * (1 + min(0, p))])
    place(buf, x, t)

def lullaby(t0, t1, vel=0.4):
    n = ns(t1 - t0 + 3); out = np.zeros((2, n)); r = np.random.default_rng(5)
    notes = [74, 77, 76, 74, 69, 70, 69, 67, 65, 64]
    for k, m in enumerate(notes):
        tt = k * 0.55
        if tt > t1 - t0: break
        x = I.musicbox(I.m2f(m) * (1 + 0.012 * np.sin(k * 2.1)), vel, r, dur=2.0); place(out, st(x), tt)
    return out

def short(spec):
    D = spec["dur"]; N = ns(D)
    voice = np.zeros((2, N)); fx = np.zeros((2, N)); beats = []
    for name, t, gain in spec["voice"]:
        x = wav(os.path.join(SRC, name + ".wav"))[0] if name in ("nar1", "nar2", "nar3", "nar4", "nar5", "nar6", "cta") else LINES[name]()
        x = st(x) * dbg(-16.0 - integrated(st(x)) + gain)
        place(voice, x, t); beats.append({"id": name, "start": round(t, 2), "end": round(t + x.shape[1] / SR, 2)})
    for kind, *a in spec["fx"]:
        if kind == "bed": name, t0, t1, l = a; bed(fx, el(name), t0, t1, l)
        elif kind == "hit": name, t, l, *p = a; hit(fx, el(name), t, l, p[0] if p else 0.0)
        elif kind == "lull": t0, t1, l = a; x = lullaby(t0, t1); place(fx, x * dbg(l - integrated(x)), t0)
    # duck the beds under the words a little (the scares stay loud between the words)
    env = np.abs(voice).max(0); env = ndimage.maximum_filter1d(env, ns(0.25)); env = ndimage.uniform_filter1d(env, ns(0.15))
    duck = dbg(-5.0 * np.clip(env / (np.percentile(env[env > 1e-4], 90) + 1e-9), 0, 1))
    mix = voice + fx * duck[None, :]
    mix = hp(mix, 30, 2)
    G = 0.0
    for _ in range(6):
        y = limit(mix * dbg(G)); L = integrated(y); G += -14.0 - L
        if abs(L + 14.0) < 0.05: break
    y = fades(limit(mix * dbg(G)), 0.005, 0.4)
    return y, beats, integrated(y), true_peak(y)

def limit(x, ceil=-1.0):
    c = dbg(ceil); n = x.shape[1]
    up = np.abs(signal.resample_poly(x, 4, 1, axis=-1)).max(0); pk = np.pad(up, (0, max(0, 4 * n - len(up))))[: 4 * n].reshape(n, 4).max(1)
    g = np.minimum(1.0, c / np.maximum(pk, 1e-12)); La = ns(0.003)
    g1 = ndimage.minimum_filter1d(g, 2 * La + 1, mode="nearest"); g2 = np.minimum(ndimage.uniform_filter1d(ndimage.minimum_filter1d(g1, ns(0.08)), ns(0.08)), g1)
    return x * g2[None, :]

SPECS = {
    1: {"dur": 24.8,
        "voice": [("R8", 0.0, -3), ("nar1", 0.9, 0), ("R4", 14.6, 0), ("cta", 18.2, 0)],
        "fx": [("bed", "drone", 0, 24.8, -24), ("bed", "flicker", 0, 3.4, -24), ("lull", 3.0, 8.5, -26), ("bed", "heartbeat", 6.5, 14.6, -22),
               ("bed", "wind", 9.0, 14.8, -26), ("hit", "kids_laugh", 9.6, -24, 0.4), ("bed", "whispers", 13.6, 18.0, -23), ("hit", "riser", 15.2, -18),
               ("hit", "bones", 17.6, -16), ("hit", "sting", 17.9, -13), ("hit", "ghost_laugh", 22.6, -20, -0.3), ("hit", "creak", 19.0, -24)]},
    2: {"dur": 26.2,
        "voice": [("nar2", 1.1, 0), ("R7", 12.6, -9), ("P5", 16.0, 0), ("cta", 19.4, 0)],
        "fx": [("hit", "bang", 0.0, -13), ("hit", "sting", 0.05, -15), ("bed", "drone", 0, 26.2, -24), ("hit", "knock3", 6.0, -18),
               ("bed", "heartbeat", 8.6, 16.0, -21), ("bed", "whispers", 11.8, 15.8, -25), ("hit", "riser", 13.4, -19), ("hit", "sting", 15.95, -16),
               ("hit", "ghost_laugh", 23.8, -19, 0.3), ("hit", "kids_laugh", 4.0, -27, -0.4)]},
    3: {"dur": 24.6,
        "voice": [("nar3", 1.2, 0), ("R5", 5.6, -10), ("R9", 14.6, 1), ("cta", 17.4, 0)],
        "fx": [("hit", "bell", 0.0, -15), ("hit", "sting", 0.05, -16), ("bed", "drone", 0, 24.6, -23), ("hit", "creak", 4.4, -20),
               ("hit", "bones", 8.4, -18), ("bed", "flicker", 8.4, 13.0, -24), ("bed", "heartbeat", 9.6, 14.2, -21), ("bed", "whispers", 5.0, 13.8, -26),
               ("hit", "riser", 11.6, -18), ("hit", "sting", 14.55, -12), ("hit", "ghost_laugh", 15.0, -17, -0.2), ("hit", "kids_laugh", 21.5, -26, 0.3)]},
    4: {"dur": 28.8,
        "voice": [("nar4", 0.4, 0), ("R3", 19.9, -6), ("cta", 22.1, 0)],
        "fx": [("hit", "bell", 0.0, -22), ("bed", "drone", 0, 28.8, -24), ("hit", "sting", 0.1, -17), ("bed", "wind", 6.0, 14.0, -26), ("hit", "creak", 8.0, -24),
               ("bed", "heartbeat", 10.0, 20.0, -22), ("hit", "run_steps", 11.4, -25), ("bed", "flicker", 14.5, 18.5, -24), ("bed", "whispers", 15.5, 20.0, -25),
               ("hit", "riser", 16.2, -19), ("hit", "knock3", 18.1, -16), ("hit", "bang", 19.0, -17), ("hit", "sting", 19.8, -14), ("hit", "ghost_laugh", 26.0, -21, 0.3)]},
    5: {"dur": 29.4,
        "voice": [("nar5", 0.4, 0), ("R2", 20.4, -5), ("cta", 22.7, 0)],
        "fx": [("hit", "knock3", 0.0, -14), ("hit", "bang", 1.2, -18), ("bed", "drone", 0, 29.4, -24), ("bed", "school_day", 2.8, 7.0, -26), ("hit", "bell", 4.0, -20),
               ("lull", 7.0, 15.0, -27), ("bed", "wind", 7.0, 12.0, -27), ("bed", "heartbeat", 11.0, 20.6, -22), ("bed", "whispers", 12.0, 17.0, -26),
               ("hit", "kids_laugh", 15.0, -27, -0.4), ("hit", "creak", 17.0, -20), ("hit", "riser", 18.0, -19), ("hit", "sting", 20.35, -15), ("hit", "ghost_laugh", 27.0, -21, -0.3)]},
    6: {"dur": 26.8,
        "voice": [("nar6", 0.4, 0), ("R7", 14.9, -8), ("R9", 17.2, 1), ("cta", 20.1, 0)],
        "fx": [("hit", "slide", 0.0, -17), ("bed", "drone", 0, 26.8, -24), ("bed", "flicker", 6.0, 12.0, -25), ("lull", 2.5, 9.0, -27), ("hit", "creak", 4.0, -24),
               ("bed", "heartbeat", 8.0, 17.0, -22), ("bed", "whispers", 10.0, 15.0, -25), ("hit", "riser", 12.6, -19), ("hit", "kids_laugh", 14.2, -23, 0.4),
               ("hit", "sting", 17.1, -12), ("hit", "bones", 17.1, -17), ("hit", "ghost_laugh", 17.8, -18, -0.2), ("hit", "kids_laugh", 24.0, -27, 0.3)]},
}

if __name__ == "__main__":
    TL = {}
    for k, spec in SPECS.items():
        y, beats, L, tp = short(spec)
        p = os.path.join(HERE, f"short{k}.wav"); sf.write(p, y.T.astype(np.float32), SR, subtype="PCM_24")
        ff = shutil.which("ffmpeg")
        if ff: subprocess.run([ff, "-nostdin", "-y", "-loglevel", "error", "-i", p, "-b:a", "192k", p[:-4] + ".mp3"])
        TL[k] = {"dur": spec["dur"], "voice": beats}
        print(f"short{k}: {spec['dur']} s, {L:.2f} LUFS, TP {tp:.2f} dBTP")
    json.dump(TL, open(os.path.join(HERE, "timeline.json"), "w"), indent=1)
