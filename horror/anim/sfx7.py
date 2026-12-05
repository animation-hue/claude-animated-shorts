import numpy as np, wave
sr=44100; T=54.8; n=int(sr*T); t=np.arange(n)/sr; rng=np.random.default_rng(77)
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
L={'s7_71a_riya':.5,'s7_71b_nani':4.8,'s7_73_champa':13.6,'s7_74a_nani':19.2,'s7_74b_riya':23.2,'s7_77a_champa':40.2,'s7_77b_nani':43.8,'s7_78_narr':48.0}
voice=np.zeros(n); echo=np.zeros(n)
for k,s in L.items():
    v=rd(k); v=v/(np.abs(v).max()+1e-6)*.85; put(voice,v,s)
    if k=='s7_73_champa':
        for d,g in((.28,.5),(.6,.3),(.95,.18)): put(echo,lp(v,2500)*g,s+d)
    if k=='s7_77a_champa':
        for d,g in((.2,.25),(.45,.12)): put(echo,lp(v,3000)*g,s+d)
# room drone + faint wind
drone=(np.sin(2*np.pi*55*t)+.5*np.sin(2*np.pi*82.5*t))*.07*sm(0,2,t)*(1-sm(36,38,t))
wind=lp(rng.standard_normal(n),300)*(.4+.6*np.abs(np.sin(2*np.pi*.07*t)))*.12*(1-sm(36,39,t))
# knocks
kn=np.zeros(n)
for s_ in (9.2,10.4,11.6):
    Lh=int(.9*sr); tt=np.arange(Lh)/sr
    put(kn,(np.sin(2*np.pi*95*tt)*np.exp(-tt/.09)+lp(rng.standard_normal(Lh),1400)*np.exp(-tt/.025)*.9+np.sin(2*np.pi*190*tt)*np.exp(-tt/.05)*.3)*.95,s_)
    put(kn,lp(rng.standard_normal(Lh),600)*np.exp(-tt/.35)*.18,s_)
# warm shimmer behind the door 12.6-18.6 and again at the open
sh=np.sin(2*np.pi*880*t)*(.5+.5*np.sin(2*np.pi*5.5*t))*.02*sm(12.6,15,t)*(1-sm(17.5,18.8,t))
# piano
def note(f,dur=2.6,amp=.2):
    Lh=int(dur*sr); tt=np.arange(Lh)/sr; x=np.zeros(Lh)
    for h,a in((1,1),(2,.55),(3,.3),(4,.15),(5,.08)): x+=a*np.sin(2*np.pi*f*h*tt*(1+.0004*h*h))*np.exp(-tt/(.9/(1+.35*h)+.2))
    x*=(1-np.exp(-tt/.004)); x+=np.sin(2*np.pi*f*8*tt)*np.exp(-tt/.012)*.05
    return x*amp
pn=np.zeros(n)
ch=[(220,262,330),(175,262,349),(131,196,262),(196,247,294)]  # Am F C G (arps)
mel=[659,587,523,587,659,784,659,523]
bar=0
tp=18.6
while tp<52.3:
    r=ch[bar%4]; vol=.1+.18*sm(18.6,30,tp)
    for k,f in enumerate((r[0],r[1],r[2],r[1],r[2],r[1])):
        put(pn,note(f,2.2,vol*(1.0 if k else 1.25)),tp+k*.5)
    if tp>27:
        put(pn,note(mel[bar%8],2.8,vol*1.1),tp+.5)
    tp+=3.0; bar+=1
# final resolve C major at 52.4
for f,a in((131,.25),(262,.22),(330,.2),(392,.2),(523,.16)): put(pn,note(f,5.0,a),52.4)
# footsteps climbing 28.4-34.4
ft=np.zeros(n)
for s_ in np.arange(28.5,34.3,.72):
    Lh=int(.18*sr); tt=np.arange(Lh)/sr
    put(ft,(lp(rng.standard_normal(Lh),700)*np.exp(-tt/.03)+np.sin(2*np.pi*90*tt)*np.exp(-tt/.05)*.7)*.55,s_)
# hand-over rustle 20-21.5
ru=np.zeros(n); Lh=int(1.4*sr); tt=np.arange(Lh)/sr
put(ru,hp(lp(rng.standard_normal(Lh),4000),1200)*np.sin(np.pi*tt/1.4)*.05,20.0)
# hinge creak 36.1-38 + warm swell + white bloom
cr=np.zeros(n); Lh=int(2.0*sr); tt=np.arange(Lh)/sr
fr=300+160*np.sin(2*np.pi*1.3*tt)+80*tt
cr_=np.sin(2*np.pi*np.cumsum(fr)/sr)*.06*np.sin(np.pi*tt/2.0)
put(cr,cr_,36.0)
sw=np.zeros(n)
for f,a in((131,.5),(196,.35),(262,.3),(330,.25),(392,.2)):
    env=sm(36.6,37.8,t)*(1-sm(40.0,45.0,t))
    sw+=np.sin(2*np.pi*f*t)*a*env*.12
bl=np.zeros(n); Lh=int(2.4*sr); tt=np.arange(Lh)/sr
put(bl,hp(lp(rng.standard_normal(Lh),6000),800)*np.exp(-tt/.7)*sm(0,.2,tt)*.28,37.0)
# door close: soft wood thud + latch click
dc=np.zeros(n); Lh=int(.7*sr); tt=np.arange(Lh)/sr
put(dc,(np.sin(2*np.pi*70*tt)*np.exp(-tt/.12)+lp(rng.standard_normal(Lh),900)*np.exp(-tt/.04)*.5)*.38,52.7)
for f0,a in((2200,.14),(3100,.09)):
    Lh=int(.5*sr); tt=np.arange(Lh)/sr; put(dc,np.sin(2*np.pi*f0*tt)*np.exp(-tt/.1)*a,52.95)
mix=drone+wind+kn+sh+pn+ft+ru+cr+sw+bl+dc+voice*1.25+echo*1.25
mix*=sm(0,.5,t)*(1-sm(T-1.6,T,t))
mix/=max(1,np.abs(mix).max()/.92)
wv=(np.stack([mix,mix],1)*32767).astype(np.int16)
with wave.open('audio/scene7.wav','wb') as o: o.setnchannels(2);o.setsampwidth(2);o.setframerate(sr);o.writeframes(wv.tobytes())
print('ok')
