# Split the five ElevenLabs takes into lines (scribe word timings) and lay them on the picture timeline.
# Writes voice.wav, timeline.json, words.json here and remotion/src/videos/samosa/voiceEnv.ts.
import json, os, re
import numpy as np
import soundfile as sf
from scipy import signal

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, "../../.."))
SR = 48000
FPS = 24
LINES = json.load(open(os.path.join(HERE, "lines.json"), encoding="utf-8"))
ORDER = "N1 N2 M1 C1 N3 C2 K1 C3 N4 M2 C4 N5 K2 C5 N6 M3 S1 C6 C7 N7 S2 C8 K3 M4 C9 K4 N8 N9".split()
# earliest start per line (s) = the picture beat it belongs to; gap = minimum pause after the previous line
TARGET = {"N1": 3.0, "N2": 14.5, "M1": 25.0, "N3": 45.0, "C2": 57.0, "K1": 74.0, "N4": 96.0, "M2": 114.0,
          "N5": 0, "K2": 146.0, "N6": 164.0, "M3": 181.0, "S1": 193.0, "C7": 211.0, "S2": 252.0, "K3": 270.0,
          "M4": 280.0, "C9": 290.0, "N8": 309.0}
GAP = {"C1": 0.55, "C3": 0.6, "C4": 0.7, "N5": 1.2, "C5": 0.6, "C6": 0.6, "N7": 1.0, "C8": 1.0, "K4": 0.8, "N9": 1.0}
TAIL = 4.0

norm = lambda s: re.sub(r"[^ऀ-ॿ]", "", s)


def env_db(x, win=0.02):
    n = int(win * SR)
    e = np.sqrt(np.convolve(x ** 2, np.ones(n) / n, mode="same") + 1e-12)
    return 20 * np.log10(e)


def split_speaker(sp):
    audio, sr = sf.read(os.path.join(HERE, sp + ".wav"))
    assert sr == SR
    W = [w for w in json.load(open(os.path.join(HERE, "stt", sp + ".json"), encoding="utf-8"))["words"]
         if w.get("type", "word") == "word" and norm(w["text"])]
    ids = [l for l in LINES if l[1] == sp]
    out, k = {}, 0
    for lid, _, text in ids:
        target = norm(re.sub(r"\[[^\]]*\]", "", text))
        acc, ws = "", []
        while k < len(W) and len(acc) < len(target):
            acc += norm(W[k]["text"]); ws.append(W[k]); k += 1
        assert acc == target, (lid, acc, target)
        out[lid] = ws
    db = env_db(audio)
    keys = [l[0] for l in ids]
    segs = {}
    for i, lid in enumerate(keys):
        ws = out[lid]
        a = ws[0]["start"]; b = ws[-1]["end"]
        lo = out[keys[i - 1]][-1]["end"] if i else 0.0
        hi = out[keys[i + 1]][0]["start"] if i + 1 < len(keys) else len(audio) / SR
        # cut at the quietest point between lines, then trim silence (keeps laughs/breaths inside the gap edges)
        def quiet(t0, t1):
            i0, i1 = int(t0 * SR), max(int(t1 * SR), int(t0 * SR) + 1)
            return (i0 + int(np.argmin(db[i0:i1]))) / SR
        c0 = quiet(lo, a) if i else 0.0
        c1 = quiet(b, hi) if i + 1 < len(keys) else len(audio) / SR
        thr = db.max() - 42
        i0, i1 = int(c0 * SR), int(c1 * SR)
        act = np.where(db[i0:i1] > thr)[0]
        s0 = max(i0, i0 + act[0] - int(0.04 * SR)); s1 = min(i1, i0 + act[-1] + int(0.12 * SR))
        seg = audio[s0:s1].copy()
        f = int(0.006 * SR); seg[:f] *= np.linspace(0, 1, f); g = int(0.03 * SR); seg[-g:] *= np.linspace(1, 0, g)
        segs[lid] = (seg, s0 / SR, [dict(text=w["text"], s=w["start"], e=w["end"]) for w in ws])
    return segs


segs = {}
for sp in "VO C K M S".split():
    segs.update(split_speaker(sp))

level = {"VO": 1.0, "C": 1.0, "K": 1.0, "M": 1.0, "S": 1.0}
# loudness-match the speakers (voice-band RMS on active parts)
def act_rms(x):
    d = env_db(x); m = d > d.max() - 30
    return np.sqrt(np.mean(x[m] ** 2))
ref = np.median([act_rms(segs[l][0]) for l in ORDER if l.startswith("N")])
for sp in level:
    r = np.median([act_rms(segs[l[0]][0]) for l in LINES if l[1] == sp])
    level[sp] = ref / r

t = 0.0; placed = []; words = []
for lid in ORDER:
    seg, off, ws = segs[lid]
    sp = next(l[1] for l in LINES if l[0] == lid)
    start = max(TARGET.get(lid, 0), t + GAP.get(lid, 0.45))
    end = start + len(seg) / SR
    placed.append((lid, sp, start, end, seg * level[sp]))
    for w in ws:
        words.append(dict(text=w["text"], start=round(start + w["s"] - off, 3), end=round(start + w["e"] - off, 3), sp=sp, line=lid))
    t = end
total = round(t + TAIL, 3)
buf = np.zeros(int(total * SR) + SR)
for lid, sp, a, b, seg in placed:
    i = int(a * SR); buf[i:i + len(seg)] += seg
buf = buf[:int(total * SR)]
pk = np.abs(buf).max(); buf *= 10 ** (-3 / 20) / pk
sf.write(os.path.join(HERE, "voice.wav"), buf.astype(np.float32), SR, subtype="PCM_24")
text = {l[0]: re.sub(r"\[[^\]]*\]\s*", "", l[2]) for l in LINES}
json.dump(dict(total=total, lines=[dict(id=l, sp=s, start=round(a, 3), end=round(b, 3), text=text[l]) for l, s, a, b, _ in placed]),
          open(os.path.join(HERE, "timeline.json"), "w", encoding="utf-8"), ensure_ascii=False, indent=1)
json.dump(dict(words=words), open(os.path.join(HERE, "words.json"), "w", encoding="utf-8"), ensure_ascii=False)

# mouth envelope: voice band, per frame, 0..100
sos = signal.butter(4, [250, 3500], "bandpass", fs=SR, output="sos")
vb = signal.sosfilt(sos, buf)
nf = int(np.ceil(total * FPS)); hop = SR // FPS
rms = np.array([np.sqrt(np.mean(vb[i * hop:(i + 1) * hop] ** 2) + 1e-12) for i in range(nf)])
db = 20 * np.log10(rms / np.percentile(rms[rms > 1e-4], 95))
env = np.clip((db + 36) / 36 * 100, 0, 100).round().astype(int)
os.makedirs(os.path.join(ROOT, "remotion/src/videos/samosa"), exist_ok=True)
with open(os.path.join(ROOT, "remotion/src/videos/samosa/voiceEnv.ts"), "w", encoding="utf-8") as f:
    f.write("// generated by shorts/samosa/voice/assemble.py (the user's ElevenLabs voices, eleven_v4):\n")
    f.write("// every spoken line [id, speaker VO|C|K|M|S, start s, end s] and the voice-band envelope at 24 fps (0..100) for the mouths\n")
    f.write(f"export const VOICE_TOTAL = {total};\nexport const LINES: [string, string, number, number][] = [\n")
    for l, s, a, b, _ in placed:
        f.write(f'  ["{l}", "{s}", {round(a, 3)}, {round(b, 3)}],\n')
    f.write("];\nexport const VOICE: number[] = [" + ",".join(map(str, env)) + "];\n")
for l, s, a, b, _ in placed:
    print(f"{l:4s} {s:2s} {a:7.2f} {b:7.2f}  {b - a:5.2f}")
print("total", total, "levels", {k: round(v, 2) for k, v in level.items()})
