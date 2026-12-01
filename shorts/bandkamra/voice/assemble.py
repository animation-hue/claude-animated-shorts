# "स्कूल का बंद कमरा": split the four ElevenLabs takes into lines (scribe word timings), give Riya's lines their space
# (distant through the walls, muffled through the door, ghostly reverb), and lay everything on the storyboard timeline.
# Writes voice.wav, timeline.json, words.json here and remotion/src/videos/bandkamra/voiceEnv.ts.
import json, os, re, sys
import numpy as np
import soundfile as sf
from scipy import signal

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, "../../.."))
sys.path.insert(0, os.path.join(ROOT, "shorts/samosa/audio"))
from dsp import make_ir  # noqa: E402

SR, FPS = 48000, 24
LINES = json.load(open(os.path.join(HERE, "lines.json"), encoding="utf-8"))
SPK = {l[0]: l[1] for l in LINES}
# (line, earliest start s, min gap after the previous line) - the storyboard beats
ORDER = [("N1", 3.0, 0), ("N2", 12.5, 0.6), ("R8", 25.5, 0.8), ("N3", 31.0, 0.6),
         ("N4", 38.0, 0.6), ("A1", 58.5, 0.6), ("P1", 0, 0.6), ("A2", 0, 0.6), ("P2", 0, 0.7),
         ("R1", 87.0, 0.6), ("A3", 95.0, 0.6), ("R8", 104.0, 0.6), ("R2", 121.0, 0.6),
         ("A4", 131.0, 0.6), ("P3", 0, 1.0), ("N5", 149.0, 1.2), ("N6", 0, 1.4), ("A5", 0, 1.2),
         ("R3", 196.0, 0.6), ("A6", 0, 1.2), ("N7", 213.0, 0.6), ("A7", 0, 0.7), ("R4", 246.0, 0.6),
         ("A8", 254.0, 0.6), ("R5", 258.0, 0.7), ("A9", 0, 0.9), ("R6", 279.0, 0.6),
         ("P4", 300.0, 0.6), ("A10", 0, 0.6), ("P5", 0, 0.6), ("N8", 318.0, 0.6), ("R7", 324.0, 0.4), ("R9", 328.0, 0.6)]
FX = {"R1": "distant", "R2": "door", "R8": "distant", "R3": "ghost", "R4": "ghost", "R5": "ghost", "R6": "ghost", "R7": "ghost", "R9": "laugh"}
TAIL = 3.0
norm = lambda s: re.sub(r"[^ऀ-ॿ]", "", s)


def env_db(x, win=0.02):
    n = int(win * SR)
    return 20 * np.log10(np.sqrt(np.convolve(x ** 2, np.ones(n) / n, mode="same") + 1e-12))


def split_speaker(sp):
    audio, sr = sf.read(os.path.join(HERE, sp + ".wav")); assert sr == SR
    W = [w for w in json.load(open(os.path.join(HERE, "stt", sp + ".json"), encoding="utf-8"))["words"] if w.get("type", "word") == "word" and norm(w["text"])]
    ids = [l for l in LINES if l[1] == sp]
    out, k = {}, 0
    for lid, _, text in ids:
        target = norm(re.sub(r"\[[^\]]*\]", "", text)); acc, ws = "", []
        while k < len(W) and len(acc) < len(target): acc += norm(W[k]["text"]); ws.append(W[k]); k += 1
        assert acc == target, (lid, acc, target)
        out[lid] = ws
    db = env_db(audio); keys = [l[0] for l in ids]; segs = {}
    for i, lid in enumerate(keys):
        ws = out[lid]; a, b = ws[0]["start"], ws[-1]["end"]
        lo = out[keys[i - 1]][-1]["end"] if i else 0.0
        hi = out[keys[i + 1]][0]["start"] if i + 1 < len(keys) else len(audio) / SR
        quiet = lambda t0, t1: (int(t0 * SR) + int(np.argmin(db[int(t0 * SR): max(int(t1 * SR), int(t0 * SR) + 1)]))) / SR
        c0 = quiet(lo, a) if i else 0.0
        c1 = quiet(b, hi) if i + 1 < len(keys) else len(audio) / SR
        thr = db.max() - 42; i0, i1 = int(c0 * SR), int(c1 * SR)
        act = np.where(db[i0:i1] > thr)[0]
        s0 = max(i0, i0 + act[0] - int(0.04 * SR)); s1 = min(i1, i0 + act[-1] + int(0.15 * SR))
        seg = audio[s0:s1].copy(); f = int(0.006 * SR); seg[:f] *= np.linspace(0, 1, f); g = int(0.03 * SR); seg[-g:] *= np.linspace(1, 0, g)
        segs[lid] = (seg, s0 / SR, [dict(text=w["text"], s=w["start"], e=w["end"]) for w in ws])
    return segs


def treat(x, kind):
    """Riya's spaces: distant (through the building), door (muffled behind wood), ghost (cold reverb), laugh (huge reverb)"""
    sos = lambda *a, **k: signal.butter(*a, fs=SR, output="sos", **k)
    if kind == "distant":
        y = signal.sosfilt(sos(2, [250, 3200], "bandpass"), x) * 0.55
        ir = make_ir(2.2, 31, pre=0.03, hf=0.6)
    elif kind == "door":
        y = signal.sosfilt(sos(4, 1400, "lowpass"), x) * 0.8
        ir = make_ir(0.9, 32, pre=0.01, hf=0.5)
    elif kind == "ghost":
        y = signal.sosfilt(sos(2, 160, "highpass"), x)
        ir = make_ir(2.6, 33, pre=0.02, hf=0.9)
    else:
        y = x * 1.0
        ir = make_ir(3.4, 34, pre=0.02, hf=1.0)
    irm = ir.mean(0) if ir.ndim == 2 else ir
    wet = signal.fftconvolve(y, irm)[: len(y) + int(1.5 * SR)]
    wet *= np.abs(y).max() / (np.abs(wet).max() + 1e-9)
    dry = np.pad(y, (0, len(wet) - len(y)))
    mixk = {"distant": 0.75, "door": 0.35, "ghost": 0.45, "laugh": 0.6}[kind]
    out = (1 - mixk) * dry + mixk * wet
    n = int(0.4 * SR); out[-n:] *= np.linspace(1, 0, n)
    return out


segs = {}
for sp in "VO A P R".split(): segs.update(split_speaker(sp))
def act_rms(x):
    d = env_db(x); return np.sqrt(np.mean(x[d > d.max() - 30] ** 2))
ref = np.median([act_rms(segs[l][0]) for l in segs if l.startswith("N")])
level = {sp: ref / np.median([act_rms(segs[l][0]) for l in segs if SPK[l] == sp]) for sp in "VO A P R".split()}

t = 0.0; placed = []; words = []; seen = {}
for lid, target, gap in ORDER:
    seg, off, ws = segs[lid]
    sp = SPK[lid]; seen[lid] = seen.get(lid, 0) + 1
    tag = lid if seen[lid] == 1 else f"{lid}b"
    x = seg * level[sp]
    if lid in FX: x = treat(x, FX[lid])
    start = max(target, t + gap); end = start + len(seg) / SR
    placed.append((tag, sp, start, end, x))
    for w in ws: words.append(dict(text=w["text"], start=round(start + w["s"] - off, 3), end=round(start + w["e"] - off, 3), sp=sp, line=tag))
    t = end
total = round(t + TAIL, 3)
buf = np.zeros(int(total * SR) + 3 * SR)
for _, _, a, _, x in placed: i = int(a * SR); buf[i:i + len(x)] += x
buf = buf[: int(total * SR)]
buf *= 10 ** (-3 / 20) / np.abs(buf).max()
sf.write(os.path.join(HERE, "voice.wav"), buf.astype(np.float32), SR, subtype="PCM_24")
text = {l[0]: re.sub(r"\[[^\]]*\]\s*", "", l[2]) for l in LINES}
json.dump(dict(total=total, lines=[dict(id=l, sp=s, start=round(a, 3), end=round(b, 3), text=text[l.rstrip("b") if l.endswith("b") and l[:-1] in text else l]) for l, s, a, b, _ in placed]),
          open(os.path.join(HERE, "timeline.json"), "w", encoding="utf-8"), ensure_ascii=False, indent=1)
json.dump(dict(words=words), open(os.path.join(HERE, "words.json"), "w", encoding="utf-8"), ensure_ascii=False)
# mouth envelope (dry voice band, per frame)
sos = signal.butter(4, [250, 3500], "bandpass", fs=SR, output="sos")
dry = np.zeros_like(buf)
for _, _, a, _, x in placed: pass
vb = signal.sosfilt(sos, buf); nf = int(np.ceil(total * FPS)); hop = SR // FPS
rms = np.array([np.sqrt(np.mean(vb[i * hop:(i + 1) * hop] ** 2) + 1e-12) for i in range(nf)])
db = 20 * np.log10(rms / np.percentile(rms[rms > 1e-4], 95))
env = np.clip((db + 36) / 36 * 100, 0, 100).round().astype(int)
os.makedirs(os.path.join(ROOT, "remotion/src/videos/bandkamra"), exist_ok=True)
with open(os.path.join(ROOT, "remotion/src/videos/bandkamra/voiceEnv.ts"), "w", encoding="utf-8") as f:
    f.write("// generated by shorts/bandkamra/voice/assemble.py (narrator + Amit: the user's ElevenLabs voices; Principal: Danish Khan; Riya: Kavya)\n")
    f.write("// every spoken line [id, speaker VO|A|P|R, start s, end s] and the voice-band envelope at 24 fps (0..100) for the mouths\n")
    f.write(f"export const VOICE_TOTAL = {total};\nexport const LINES: [string, string, number, number][] = [\n")
    for l, s, a, b, _ in placed: f.write(f'  ["{l}", "{s}", {round(a, 3)}, {round(b, 3)}],\n')
    f.write("];\nexport const VOICE: number[] = [" + ",".join(map(str, env)) + "];\n")
for l, s, a, b, _ in placed: print(f"{l:4s} {s:2s} {a:7.2f} {b:7.2f} {b - a:5.2f}")
print("total", total, {k: round(v, 2) for k, v in level.items()})
