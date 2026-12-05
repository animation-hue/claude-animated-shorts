import numpy as np, wave
sr=44100; T=3.0; n=int(sr*T); t=np.arange(n)/sr; rng=np.random.default_rng(67)
def sm(a,b,x): u=np.clip((x-a)/(b-a),0,1); return u*u*(3-2*u)
def lp(x,fc):
    X=np.fft.rfft(x); f=np.fft.rfftfreq(len(x),1/sr); X*=1/(1+(f/fc)**4); return np.fft.irfft(X,len(x))
def hp(x,fc):
    X=np.fft.rfft(x); f=np.fft.rfftfreq(len(x),1/sr); X*=1-1/(1+(f/fc)**4); return np.fft.irfft(X,len(x))
def put(buf,x,s):
    i=int(s*sr); L=min(len(x),len(buf)-i)
    if L>0 and i>=0: buf[i:i+L]+=x[:L]
with wave.open('audio/s6_67_scream.wav') as w: v=np.frombuffer(w.readframes(w.getnframes()),dtype=np.int16)/32768.
voice=np.zeros(n); put(voice,v/(np.abs(v).max()+1e-6)*.9,.1)
Lh=int(2.6*sr); tt=np.arange(Lh)/sr; th=np.zeros(n)
put(th,hp(rng.standard_normal(Lh),1000)*np.exp(-tt/.05)+lp(rng.standard_normal(Lh),350)*np.exp(-tt/.9)*.9+np.sin(2*np.pi*48*tt)*np.exp(-tt/.6)*.7,0)
rain=hp(lp(rng.standard_normal(n),7000),1500)*.10*sm(1.1,1.8,t)
ring=np.sin(2*np.pi*3200*t)*.025*sm(1.0,1.4,t)*(1-sm(2.4,3.0,t))  # tinnitus ring while she's frozen
mix=voice*1.1+th*.8+rain+ring
mix*=1-sm(2.6,3.0,t)
mix/=max(1,np.abs(mix).max()/.92)
wv=(np.stack([mix,mix],1)*32767).astype(np.int16)
with wave.open('audio/scene6x.wav','wb') as o: o.setnchannels(2);o.setsampwidth(2);o.setframerate(sr);o.writeframes(wv.tobytes())
