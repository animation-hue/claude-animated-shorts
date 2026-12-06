import numpy as np
from scipy.io import wavfile
from scipy.signal import lfilter, butter, fftconvolve
SR=44100; rng=np.random.default_rng(21)
def lp(x,f,o=2): b,a=butter(o,min(f,SR/2-1)/(SR/2)); return lfilter(b,a,x)
def hp(x,f,o=2): b,a=butter(o,f/(SR/2),'high'); return lfilter(b,a,x)
def bp(x,a_,b_,o=2): b,a=butter(o,[a_/(SR/2),min(b_,SR/2-1)/(SR/2)],'band'); return lfilter(b,a,x)
def T(d): return np.arange(int(d*SR))/SR
def nz(d): return rng.standard_normal(int(d*SR))
def place(o,x,at,g=1):
    i=int(at*SR)
    if i>=len(o): return
    x=x[:len(o)-i]; o[i:i+len(x)]+=x*g
def reverb(x,rt=1.1,wet=.28,seed=3):
    r=np.random.default_rng(seed); n=int(rt*SR); ir=r.standard_normal(n)*np.exp(-np.arange(n)/SR*6.9/rt); ir=lp(ir,4500)
    ir[:int(.012*SR)]*=np.linspace(0,1,int(.012*SR)); y=fftconvolve(x,ir)[:len(x)]; y=y/max(1e-6,np.abs(y).max())*np.abs(x).max()
    return x*(1-wet*.5)+y*wet*1.6
def modes(freqs,decs,amps,d):
    t=T(d); return sum(a*np.sin(2*np.pi*f*t+rng.random()*6)*np.exp(-t*dc) for f,dc,a in zip(freqs,decs,amps))
# ---------- KNOCK: knuckles on a heavy old wooden door ----------
def knock(force=1.0,pitch=1.0):
    d=.5; t=T(d)
    body=modes([95*pitch,170*pitch,265*pitch,410*pitch,640*pitch],[22,30,38,55,80],[1,.8,.55,.35,.2],d)      # door panel resonances
    tap=bp(nz(d),700,3200)*np.exp(-t*220)*.9                                                               # knuckle skin/bone transient
    thud=lp(nz(d),260)*np.exp(-t*60)*.8                                                                    # low contact thump
    x=(body*.8+tap+thud)*force; x[:int(.0015*SR)]*=np.linspace(0,1,int(.0015*SR)); return x
def knocks(times,forces,d,seed=0):
    o=np.zeros(int(d*SR))
    for k,(tm,f) in enumerate(zip(times,forces)): place(o,knock(f,1+.03*((k*7)%3-1)),tm)
    return reverb(o,1.0,.3)
S={}
S['door_knock_3']=knocks([.05,.62,1.18],[1,.95,1.1],2.2)
S['door_knock_slow']=knocks([.05,1.0,2.1,3.3],[.8,.9,1,1.15],4.4)
S['door_bang_heavy']=knocks([.05,.4,.72,1.02],[1.5,1.7,1.8,2.0],2.6)
# ---------- CHAIN: lots of tiny, very short inharmonic metal impacts ----------
def link_hit(v=1.0):
    d=.18; t=T(d); f0=rng.uniform(2300,4600)
    ring=sum(np.sin(2*np.pi*f0*r*t+rng.random()*6)*np.exp(-t*dc)*a for r,dc,a in [(1,70,1),(1.58,95,.7),(2.31,130,.5),(3.12,170,.35)])
    tick=hp(nz(d),3500)*np.exp(-t*380)*.6; return (ring*.5+tick)*v
def cluster(o,at,n,spread,v=1):
    for _ in range(n): place(o,link_hit(rng.uniform(.4,1)*v),at+rng.random()*spread,1)
def chain_rattle():
    o=np.zeros(int(2.4*SR))
    for bt in [.05,.55,.95,1.5]: cluster(o,bt,rng.integers(10,18),.28,rng.uniform(.6,1))
    return reverb(o,.9,.22)
S['chain_rattle']=chain_rattle()
def chain_shake_long():
    o=np.zeros(int(3.6*SR)); t=0.05
    while t<3.0: cluster(o,t,rng.integers(5,10),.12,rng.uniform(.4,1)); t+=rng.uniform(.08,.2)
    return reverb(o,.9,.2)
S['chain_shake']=chain_shake_long()
def chain_drag():
    d=4.0; o=np.zeros(int(d*SR)); env=np.sin(np.pi*T(d)/d)**.7
    for i in range(int(d*95)):                               # dense slipping links along stone
        tm=rng.random()*(d-.2); place(o,link_hit(rng.uniform(.15,.55))*np.interp(tm,T(d),env),tm)
    scr=bp(nz(d),150,900)*env*(.25+.15*np.sin(2*np.pi*7*T(d)+np.sin(T(d)*2)))                      # heavy links scraping the floor
    rumble=lp(nz(d),220)*env*.25
    return reverb(o*.8+scr+rumble,1.0,.22)
S['chain_drag']=chain_drag()
def padlock():
    o=np.zeros(int(1.3*SR)); t=T(.5)
    place(o,modes([480,1180,2250,3400],[34,45,60,85],[1,.7,.5,.3],.5)+hp(nz(.5),2500)*np.exp(-t*250)*.7,0)   # shackle snap onto body
    cluster(o,.03,6,.18,.7); place(o,lp(nz(.3),300)*np.exp(-T(.3)*40)*.6,0)
    return reverb(o,.8,.25)
S['padlock_clank']=padlock()
# ---------- FOOTSTEPS: heel strike -> toe roll, shoe on stone/ wood ----------
def step(kind='stone',v=1.0,heavy=1.0):
    d=.45; t=T(d); o=np.zeros(int(d*SR))
    heel=(lp(nz(d),380)*np.exp(-t*55)*1.0+np.sin(2*np.pi*(70+20*heavy)*t)*np.exp(-t*38)*.8)
    heelclick=bp(nz(d),900,3500)*np.exp(-t*260)*.5
    place(o,heel+heelclick,0,1.0)
    toe=lp(nz(d),520)*np.exp(-t*70)*.6+bp(nz(d),300,1400)*np.exp(-t*90)*.4
    place(o,toe,rng.uniform(.085,.12),.75)
    if kind=='stone': place(o,bp(nz(d),1500,5000)*np.exp(-t*110)*.28,.002)                    # grit/tap on stone
    if kind=='dirt': place(o,hp(lp(nz(d),6000),1200)*np.exp(-t*30)*.3,.01); o*=.8             # sandy crunch
    if kind=='wood': place(o,modes([120,210,330],[18,26,40],[.7,.5,.3],d),0,.6)
    place(o,bp(nz(.35),500,1800)*np.sin(np.pi*T(.35)/.35)*.12*rng.random(),.05)                 # leather creak
    return o*v
def walk(n,gap,kind,d,jit=.06,rv=(1.1,.3)):
    o=np.zeros(int(d*SR)); 
    for k in range(n): place(o,step(kind,1-.05*(k%2),1+.2*(k%2)),.1+k*gap+rng.uniform(-jit,jit))
    return reverb(o,*rv)
S['footsteps']=walk(8,.72,'stone',6.4)
S['footsteps_wood']=walk(8,.68,'wood',6.2,rv=(.7,.2))
S['footsteps_dirt']=walk(8,.62,'dirt',5.6,rv=(.5,.1))
S['footsteps_fast']=walk(10,.34,'stone',4.0,.03)
def wet():
    o=np.zeros(int(4.6*SR))
    for k in range(5):
        tm=.1+k*.85; place(o,step('stone',.5),tm)
        sq=bp(nz(.28),400,1600)*np.exp(-T(.28)*12)*np.sin(np.pi*T(.28)/.28)*.5; place(o,sq,tm+.02)                     # squelch
        sw=np.sin(2*np.pi*np.cumsum(300+900*np.exp(-T(.12)*28))/SR)*np.exp(-T(.12)*30)*.25; place(o,sw,tm+.07)         # water slap bubble
    place(o,np.sin(2*np.pi*np.cumsum(1400+1500*np.exp(-T(.1)*30))/SR)*np.exp(-T(.1)*40)*.3,3.9); return reverb(o,1.2,.3)
S['wet_step']=wet()
for k,v in S.items():
    v=np.asarray(v,float); v=v/max(1e-6,np.abs(v).max())*.9; n=int(.008*SR); v[:n]*=np.linspace(0,1,n); v[-n*4:]*=np.linspace(1,0,n*4)
    wavfile.write(f'audio/{k}.wav',SR,(v*32767).astype(np.int16)); print(k,round(len(v)/SR,1))
