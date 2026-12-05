import wave,numpy as np,json,glob,os,sys
pre=sys.argv[1]; out={}
for f in sorted(glob.glob(f'audio/{pre}_*.wav')):
    w=wave.open(f); n=w.getnframes(); sr=w.getframerate()
    x=np.frombuffer(w.readframes(n),dtype=np.int16).astype(float)/32768
    h=sr//30; m=n//h
    r=np.sqrt((x[:m*h].reshape(m,h)**2).mean(1)); r=r/(r.max()+1e-9)
    r=np.convolve(r,[.25,.5,.25],'same')
    out[os.path.basename(f)[:-4]]=[round(float(v),3) for v in r]
    print(os.path.basename(f),round(n/sr,2))
json.dump(out,open(f'{pre}_env.json','w'))
