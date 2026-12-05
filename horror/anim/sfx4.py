import numpy as np, wave
sr=44100; T=56.6; n=int(sr*T); t=np.arange(n)/sr; rng=np.random.default_rng(41)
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
L={'s4_42_monu':4.5,'s4_43_monu':6.9,'s4_44_riya':10.3,'s4_45_riya':12.9,'s4_46_riya':16.3,'s4_47_champa':20.8,'s4_48_monu':26.3,'s4_49_monu':29.4,'s4_410_champa':33.0,'s4_411_riya':39.9,'s4_415_scream':51.15}
ir=np.exp(-np.arange(int(1.1*sr))/(.3*sr))*rng.standard_normal(int(1.1*sr)); ir=lp(ir,3200)*.02
voice=np.zeros(n); ghostv=np.zeros(n)
for k,s in L.items():
    v=rd(k); v=v/(np.abs(v).max()+1e-6)*(.85 if 'scream' not in k else 1.0)
    if 'champa' in k or 'scream' in k: put(ghostv,v,s)
    else: put(voice,v,s)
ghostw=ghostv+np.convolve(ghostv,ir)[:n]*(1.6)
# wind: strong 0..43.8, then dies; flapping cloth bursts
wmask=1-sm(43.6,44.2,t)
wind=hp(lp(rng.standard_normal(n),420),50)*(.45+.55*np.abs(np.sin(2*np.pi*.09*t+1)))*.32*wmask
fl=np.zeros(n)
for s in rng.uniform(.4,43.4,70):
    Lh=int(rng.uniform(.12,.4)*sr); tt=np.arange(Lh)/sr; put(fl,hp(lp(rng.standard_normal(Lh),2600),350)*np.sin(np.pi*tt/(Lh/sr))**2*rng.uniform(.05,.14),s)
fl*=(1-sm(32,36,t)*.3)
# crickets, faint
cr=np.zeros(n)
for base,g in((4300,.5),(4750,.35)):
    env=(np.sin(2*np.pi*(3.0 if base<4500 else 2.6)*t)>.2)*(np.sin(2*np.pi*(30 if base<4500 else 26)*t)>0); cr+=g*np.sin(2*np.pi*base*t)*env
cr=lp(cr,6000)*.016*(1-sm(32,34,t))
# humming (returns 10.0 -> stops 47.2)
notes=[(0,293.7,1.0),(1.0,349.2,.9),(1.9,392,1.4),(3.3,349.2,.8),(4.1,293.7,.8),(4.9,261.6,1.6),(6.5,293.7,1.2),(7.7,220,2.4)]
def hum_at(start):
    buf=np.zeros(n)
    for s,f,d in notes:
        i0=int((start+s)*sr); Ln=int(d*sr); tt=np.arange(Ln)/sr
        vib=f*(1+.012*np.sin(2*np.pi*5.2*tt)); ph=2*np.pi*np.cumsum(vib)/sr
        v=np.sin(ph)+.5*np.sin(2*ph)+.25*np.sin(3*ph)+.1*np.sin(5*ph); e=np.clip(np.minimum(tt/.15,1)*np.minimum((d-tt)/.3,1),0,1)
        if i0+Ln<=n: buf[i0:i0+Ln]+=v*e*.12
    return lp(buf,1800)
hum=np.zeros(n)
for st_ in (10.0,20.5,31.0,41.5): hum+=hum_at(st_)
hum*=sm(10,12.5,t)*(1-sm(46.8,47.2,t))*.8
hum=hum+np.convolve(hum,ir*1.5)[:n]*.8
# comb scrape in sync with ghost (ph .35-.6 of 2.2s), 12.6..47.2 (starts audible when kids hear it from 10.0)
cm=np.zeros(n)
for k in range(0,22):
    s=k*2.2+.77
    if s<10.2 or s>47.2: continue
    Lh=int(.55*sr); tt=np.arange(Lh)/sr
    teeth=(np.sin(2*np.pi*110*tt)>0)*1.0
    sc=hp(lp(rng.standard_normal(Lh),6500),1800)*teeth*np.sin(np.pi*tt/.55)**1.5*.07
    put(cm,sc,s)
# heartbeat 26..39, accelerating
hb=np.zeros(n); s=26.0; per=.82
while s<44:
    for off,g in((0,1.0),(.18,.7)):
        Lh=int(.3*sr); tt=np.arange(Lh)/sr
        put(hb,np.sin(2*np.pi*58*tt*(1-.3*tt))*np.exp(-tt/.07)*g*.55+lp(rng.standard_normal(Lh),150)*np.exp(-tt/.04)*.12,s+off)
    s+=per; per=max(.6,per-.012)
hb*=sm(26,27,t)*(1-sm(40.5,43.8,t))
# drone 32.4 -> 47.2
dr=(np.sin(2*np.pi*46*t)+.6*np.sin(2*np.pi*49*t)+.35*np.sin(2*np.pi*69*t*(1+.002*np.sin(.5*t))))*sm(32.4,46,t)*.2*(1-sm(47.0,47.4,t))
dr+=hp(lp(rng.standard_normal(n),700),150)*sm(34,46,t)*.04*(1-sm(47.0,47.4,t))
# 4.14 silence mask 47.2-51.1: only faint room tone
amb=(wind+fl+cr)
# scare: bang + screech + sting at 51.1
bg=np.zeros(n); Lh=int(1.8*sr); tt=np.arange(Lh)/sr
bang=(np.sin(2*np.pi*58*tt*(1-.4*np.minimum(tt,1)))*np.exp(-tt/.45)*1.0+lp(rng.standard_normal(Lh),2800)*np.exp(-tt/.09)*.9+hp(rng.standard_normal(Lh),1500)*np.exp(-tt/.02)*.7)
put(bg,bang,51.1)
Lh=int(1.5*sr); tt=np.arange(Lh)/sr; fr=2600+1600*tt; screech=(np.sin(2*np.pi*np.cumsum(fr)/sr)+.5*np.sin(2*np.pi*np.cumsum(fr*1.5)/sr))*np.exp(-tt/.7)*.22; put(bg,screech,51.12)
Lh=int(2.8*sr); tt=np.arange(Lh)/sr; put(bg,lp(hp(rng.standard_normal(Lh),150),1900)*sm(0,.12,tt)*np.exp(-tt/1.3)*.8,51.1)
# 4.16: sneakers + kid screams (synth placeholders) + door slam
rn=np.zeros(n)
for i,s in enumerate(np.arange(54.3,56.4,.17)):
    Lh=int(.06*sr); tt=np.arange(Lh)/sr; put(rn,lp(rng.standard_normal(Lh),900)*np.exp(-tt/.015)*.55*(1-.3*(i%2)),s)
def kscream(f0,start,dur,g):
    Lh=int(dur*sr); tt=np.arange(Lh)/sr; f=f0*(1+.05*np.sin(2*np.pi*6*tt))*(1+.25*np.exp(-tt*3))
    ph=2*np.pi*np.cumsum(f)/sr; v=sum(np.sin(k*ph)/k for k in range(1,12))
    v=lp(hp(v,350),3200)*np.minimum(tt/.05,1)*np.exp(-tt/(dur*.55))
    out=np.zeros(n); put(out,v*g,start); return out
ks=kscream(820,54.2,2.2,.16)+kscream(1050,54.28,2.0,.12)
ks=ks*(1-sm(55.6,56.5,t)); ks+=np.convolve(ks,ir*.8)[:n]*.5
door=np.zeros(n); Lh=int(.9*sr); tt=np.arange(Lh)/sr; put(door,(np.sin(2*np.pi*70*tt)*np.exp(-tt/.15)*.7+lp(rng.standard_normal(Lh),1500)*np.exp(-tt/.04)*.5),56.1)
duck=1-.4*np.clip(lp(np.abs(voice+ghostv),6)*10,0,1)
quiet=np.where((t>=47.2)&(t<51.1),1-sm(47.2,47.6,t)*.97,1.0)
quiet=np.where((t>=50.6)&(t<51.1),0,quiet)
body=(amb*quiet*1.0+hum+cm*.9+hb*.9)*duck*np.where((t>=47.2)&(t<51.1),np.where(t<50.6,.03,0),1)
mix=body+dr+hb*0+voice*1.15+ghostw*1.1+bg+rn+ks+door
mix=mix*np.where((t>=50.6)&(t<51.1),0,1)
mix*=sm(0,.6,t)*(1-sm(T-.5,T,t))
mix/=max(1,np.abs(mix).max()/.92)
wv=(np.stack([mix,mix],1)*32767).astype(np.int16)
with wave.open('audio/scene4.wav','wb') as o: o.setnchannels(2);o.setsampwidth(2);o.setframerate(sr);o.writeframes(wv.tobytes())
print('ok',float(np.abs(mix).max()))
