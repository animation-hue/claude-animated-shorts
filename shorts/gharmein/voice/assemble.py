# Cut the 6 ElevenLabs takes into lines (word timings from ElevenLabs), treat the supernatural voices, lay them on timeline.json
import json, os, subprocess, numpy as np, soundfile as sf
from scipy import signal
H = os.path.dirname(os.path.abspath(__file__)); SR = 48000
for s in ["N","A","D","W","P1","P2"]:
    if not os.path.exists(f"{H}/{s}.wav"): subprocess.run(["ffmpeg","-nostdin","-y","-loglevel","error","-i",f"{H}/{s}.mp3","-ar",str(SR),"-ac","1",f"{H}/{s}.wav"],check=True)
SEG = {  # line: (take, start, end)  from the word timings
 "N1":("N",.083,11.2),"N2":("N",11.16,20.9),"N3":("N",20.96,25.7),"N4":("N",25.68,33.7),"N5":("N",33.76,42.4),
 "A1":("A",.07,1.99),"A2":("A",2.7,3.65),"A3":("A",3.9,9.5),"A4":("A",9.5,13.4),"A5":("A",13.43,14.8),"A6":("A",15.0,19.3),"A7":("A",19.34,20.7),
 "A8":("A",21.05,21.85),"A9":("A",22.1,25.95),"A10":("A",25.98,27.35),"A11":("A",27.43,28.35),"A12":("A",28.43,30.15),"A13":("A",30.2,31.4),
 "A14":("A",31.58,33.2),"A15":("A",33.25,36.85),"A16":("A",36.9,38.25),"A17":("A",38.46,42.9),"A18":("A",42.9,45.2),"A19":("A",45.25,47.05),"A20":("A",47.42,48.3),
 "D1":("D",.07,2.0),"D2":("D",2.66,3.4),"D3":("D",3.55,7.25),"D4":("D",7.5,10.3),"D5":("D",10.45,13.8),
 "W1":("W",.3,1.05),"W2":("W",1.66,3.55),"W3":("W",4.28,7.2),"P1":("P1",0,99),"P2":("P2",0,99)}
SPEAKER = {k: v[0] for k, v in SEG.items()}
sos = lambda *a, **k: signal.butter(*a, fs=SR, output="sos", **k)
def ir(sec, seed, hf=0.7):
    r = np.random.RandomState(seed); n = int(sec*SR); t = np.arange(n)/SR; x = r.randn(n)*np.exp(-t*6.9/sec)
    x = signal.sosfilt(sos(1, 8000*hf, "lowpass"), x); x[0]=0; return x/np.abs(x).max()
def reverb(y, sec, mix, seed):
    L = len(y)+int(.3*SR); w = signal.fftconvolve(y, ir(sec, seed))[:L]; w = np.pad(w,(0,L-len(w))); w[-int(.25*SR):] *= np.linspace(1,0,int(.25*SR)); w *= np.abs(y).max()/(np.abs(w).max()+1e-9)
    d = np.pad(y,(0,L-len(y))); return (1-mix)*d + mix*w
def treat(lid, x):
    if lid.startswith("D"):   # the other Amit: pitched down (resample), hollow, a touch of reverb
        x = signal.resample(x, int(len(x)/0.86)); x = signal.sosfilt(sos(2, 90, "highpass"), x)
        x = x + 0.25*signal.sosfilt(sos(2,[100,500],"bandpass"), x); x = reverb(x, 1.6, 0.28, 7)
    elif lid.startswith("W"):  # close raspy whisper: hi-pass, soft clip, short air
        x = signal.sosfilt(sos(2, 250, "highpass"), x); x = np.tanh(2.2*x)/np.tanh(2.2); x = reverb(x, 1.2, 0.25, 9)*1.6
    elif lid.startswith("N"):
        x = reverb(x, 1.4, 0.12, 5)
    return x
LINES = {}
takes = {s: sf.read(f"{H}/{s}.wav")[0] for s in ["N","A","D","W","P1","P2"]}
for lid,(tk,a,b) in SEG.items():
    x = takes[tk]; i0 = max(0,int((a-0.04)*SR)); i1 = min(len(x), int((b+0.12)*SR)); seg = x[i0:i1].copy()
    f = int(.008*SR); seg[:f]*=np.linspace(0,1,f); g=int(.05*SR); seg[-g:]*=np.linspace(1,0,g)
    seg = treat(lid, seg); LINES[lid] = seg; sf.write(f"{H}/takes/{lid}.wav", seg, SR)
TL = json.load(open(f"{H}/../timeline.json")); N = int((TL["total"]+3)*SR)
mix = np.zeros(N); lead = {}
for c in TL["cues"]:
    s = LINES[c["line"]]; i = int(c["t"]*SR); mix[i:i+len(s)] += s; lead[c["line"]] = dict(t=c["t"], dur=round(len(s)/SR,3), spk=SPEAKER[c["line"]])
pk = np.abs(mix).max(); mix = mix/pk*0.8
sf.write(f"{H}/voice.wav", mix, SR); json.dump(lead, open(f"{H}/lines_timing.json","w"), indent=1)
print("voice.wav", round(len(mix)/SR,1), "s; lines", len(lead))
