import numpy as np, wave
sr=44100; T=30.8; n=int(sr*T); t=np.arange(n)/sr; rng=np.random.default_rng(88)
def sm(a,b,x): u=np.clip((x-a)/(b-a),0,1); return u*u*(3-2*u)
def lp(x,fc):
    X=np.fft.rfft(x); f=np.fft.rfftfreq(len(x),1/sr); X*=1/(1+(f/fc)**4); return np.fft.irfft(X,len(x))
def hp(x,fc):
    X=np.fft.rfft(x); f=np.fft.rfftfreq(len(x),1/sr); X*=1-1/(1+(f/fc)**4); return np.fft.irfft(X,len(x))
def put(buf,x,s):
    i=int(s*sr); L=min(len(x),len(buf)-i)
    if L>0 and i>=0: buf[i:i+L]+=x[:L]
def rd(name):
    with wave.open(f'audio/{name}.wav') as w: return np.frombuffer(w.readframes(w.getnframes()),dtype=np.int16)/32768.
L={'s8_81_narr':.6,'s8_83_monu':11.6,'s8_86_kamla':18.0,'s8_87_narr':21.8}
voice=np.zeros(n); rev=np.zeros(n)
for k,s in L.items():
    v=rd(k); v=v/(np.abs(v).max()+1e-6)*.85; put(voice,v,s)
    if k=='s8_86_kamla':
        for d,g in((.09,.5),(.2,.35),(.35,.22),(.55,.12)): put(rev,lp(v,3500)*g,s+d)
live=(t<17.4)|((t>=18.0)&(t<21.0))|(t>=21.0)   # 17.4-18.0 is total silence
silent=((t>=17.4)&(t<18.0))
# room tone + morning birds (0-17.4)
room=lp(rng.standard_normal(n),250)*.05*(1-sm(16,17.4,t))
bd=np.zeros(n)
for s_ in np.arange(.2,17.0,.38):
    if rng.random()<.6:
        Lh=int(.14*sr); tt=np.arange(Lh)/sr; f=rng.uniform(2800,4600)
        put(bd,np.sin(2*np.pi*(f+900*np.sin(tt*40)+1400*tt/.14)*tt)*np.sin(np.pi*tt/.14)*rng.uniform(.02,.05),s_+rng.uniform(0,.2))
bd*=(1-sm(12,14.5,t))*.8+.2*(t>14.5)*(1-sm(15.5,17,t))
# soft hum (female, simple melody) from 9.6, louder 14.2-17.4
melody=[(0,392),(.7,440),(1.4,349),(2.1,392),(2.8,330),(3.5,349),(4.2,392),(4.9,294),(5.6,330),(6.3,349),(7.0,330),(7.7,392)]
hum=np.zeros(n)
for k,(o,f) in enumerate(melody):
    Lh=int(.8*sr); tt=np.arange(Lh)/sr; vib=1+.012*np.sin(2*np.pi*5.5*tt)
    x=(np.sin(2*np.pi*f*vib*tt)+.35*np.sin(2*np.pi*2*f*vib*tt)+.12*np.sin(2*np.pi*3*f*tt))*np.sin(np.pi*tt/.8)**.7
    put(hum,x*.1,9.6+o)
hum*=sm(9.6,13,t)*.35+sm(14.0,14.6,t)*.65
hum*=1-sm(17.2,17.4,t)
# comb scrape 14.3-17.3
cb=np.zeros(n)
for s_ in np.arange(14.4,17.3,.55):
    Lh=int(.32*sr); tt=np.arange(Lh)/sr
    put(cb,hp(lp(rng.standard_normal(Lh),5500),1800)*np.sin(np.pi*tt/.32)**1.5*.07,s_)
# rustle of her turning
rt=np.zeros(n); Lh=int(1.0*sr); tt=np.arange(Lh)/sr
put(rt,hp(lp(rng.standard_normal(Lh),3000),800)*np.sin(np.pi*tt/1.0)*.05,15.6)
# jump-scare sting 18.0-21.0
st=np.zeros(n); Lh=int(3.0*sr); tt=np.arange(Lh)/sr
chord=(0,1,1.0595,1.4983,2.1,1.12)
for f0,a in((110,.5),(116.5,.45),(165,.3),(233,.25),(329,.16)):
    st_=np.sin(2*np.pi*f0*tt*(1+.02*np.exp(-tt/.3)))*np.exp(-tt/1.3)*a
    put(st,st_,18.0)
put(st,hp(rng.standard_normal(Lh),900)*np.exp(-tt/.06)*1.0+lp(rng.standard_normal(Lh),400)*np.exp(-tt/.5)*.8,18.0)
# hiss
hs=np.zeros(n); Lh=int(2.6*sr); tt=np.arange(Lh)/sr
put(hs,hp(rng.standard_normal(Lh),4500)*np.exp(-tt/1.2)*.13*sm(0,.05,tt),18.0)
# hard cut at 21.0 (everything from the scare stops), then drone for end card
cut=1-((t>=20.98)&(t<21.0))
scare_cut=(t<21.0)
dr=(np.sin(2*np.pi*55*t)+.5*np.sin(2*np.pi*82.5*t))*.1*sm(21.4,24,t)*(1-sm(28.5,30.6,t))
mix=(room+bd+hum+cb+rt)*(~silent)+(st+hs)*scare_cut+voice*1.2+rev*1.2*scare_cut+dr
mix[silent]=0
mix*=sm(0,.5,t)*(1-sm(T-1.4,T,t))
mix/=max(1,np.abs(mix).max()/.92)
wv=(np.stack([mix,mix],1)*32767).astype(np.int16)
with wave.open('audio/scene8.wav','wb') as o: o.setnchannels(2);o.setsampwidth(2);o.setframerate(sr);o.writeframes(wv.tobytes())
print('ok')
