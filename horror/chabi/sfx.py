import numpy as np, json
from scipy.io import wavfile
from scipy.signal import lfilter, butter
SR=44100; rng=np.random.default_rng(7)
def lp(x,f,o=2): b,a=butter(o,min(f,SR/2-1)/(SR/2)); return lfilter(b,a,x)
def hp(x,f,o=2): b,a=butter(o,f/(SR/2),'high'); return lfilter(b,a,x)
def bp(x,a_,b_,o=2): b,a=butter(o,[a_/(SR/2),min(b_,SR/2-1)/(SR/2)],'band'); return lfilter(b,a,x)
def T(d): return np.arange(int(d*SR))/SR
def nz(d): return rng.standard_normal(int(d*SR))
def norm(x,g=.9): return x/max(1e-6,np.abs(x).max())*g
def mix(parts,d):
    o=np.zeros(int(d*SR))
    for x,at,g in parts:
        i=int(at*SR); x=x[:max(0,len(o)-i)]; o[i:i+len(x)]+=x*g
    return o
def ping(f,d=.5,dec=9,g=1,parts=(1,2.76,5.4)):
    t=T(d); return sum(np.sin(2*np.pi*f*p*t)*np.exp(-t*dec*(1+.4*i))/(i+1) for i,p in enumerate(parts))*g
def thump(f=60,d=.5,dec=8): t=T(d); return (np.sin(2*np.pi*f*np.exp(-t*5)*t*3)*np.exp(-t*dec)+lp(nz(d),700)*np.exp(-t*30)*.5)
def P(*xs):
    n=max(len(x) for x in xs); return sum(np.pad(x,(0,n-len(x))) for x in xs)
S={}
# --- chime / metal ---
S['payal']=mix([(ping(f,.35,10,.5,(1,2.4,4.1,6.3)),k*.11+rng.random()*.03,.6+rng.random()*.4) for k in range(14) for f in (3100+rng.random()*900,)],2.2)
S['key_jingle']=mix([(ping(f,.6,7,.6,(1,2.76,5.4)),k*.07+rng.random()*.02,.7) for k,f in enumerate(rng.uniform(1700,3200,10))],1.4)
S['key_turn_click']=mix([(bp(nz(.05),1500,5000)*np.exp(-T(.05)*80),0,1.2),(ping(900,.2,25,.5),.04,.5),(thump(140,.25,18),.12,.8),(bp(nz(.06),2000,6000)*np.exp(-T(.06)*70),.3,1)],.6)
S['padlock_clank']=mix([(thump(120,.3,14),0,1),(ping(1400,.7,6,.5,(1,2.2,3.7)),.0,.7),(ping(2300,.5,9,.3),.02,.5)],1.0)
def chain(d,n,seed):
    r=np.random.default_rng(seed); return mix([(mix([(ping(r.uniform(1100,2600),.25,18,.6,(1,2.9,5.1)),0,1),(bp(nz(.04),2000,7000)*np.exp(-T(.04)*60)*.8,0,1)],.3),r.random()*d*.9,r.uniform(.4,1)) for _ in range(n)],d)
S['chain_rattle']=chain(1.8,28,1); S['chain_drag']=lp(chain(3,60,2)*.6+hp(lp(nz(3),3500),500)*np.hanning(int(3*SR))*.25,6000)
# --- knocks / door / steps ---
S['door_knock_3']=mix([(P(thump(95,.35,16),bp(nz(.35),200,900)*np.exp(-T(.35)*28)*.7),k*.55,1) for k in range(3)],2.0)
S['door_creak']=(lambda d:(lambda t,f:np.sin(2*np.pi*np.cumsum(f)/SR)*.5*np.hanning(len(t))+bp(nz(d),400,1800)*.25*np.hanning(len(t)))(T(d),180+120*np.sin(2*np.pi*1.3*T(d))*np.sin(np.pi*T(d)/d)+60*T(d)))(2.6)
S['footsteps']=mix([(P(thump(75,.3,14)*.9,lp(nz(.25),900)*np.exp(-T(.25)*22)*.4),k*.78,1-.05*k) for k in range(6)],4.8)
S['wet_step']=mix([(P(lp(nz(.35),1400)*np.exp(-T(.35)*14)*.9,bp(nz(.2),300,1200)*np.exp(-T(.2)*30)*.8,thump(60,.3,16)*.4),k*.95,1) for k in range(4)],3.8)
S['thud_fall']=mix([(thump(48,.9,5)*1.2,0,1),(lp(nz(.5),500)*np.exp(-T(.5)*10),0,.6)],1.1)
S['wood_scratch']=bp(nz(1.6),1200,6000)*(.5+.5*np.sin(2*np.pi*5.5*T(1.6)+np.sin(T(1.6)*3)))*np.sin(np.pi*T(1.6)/1.6)
S['nail_scratch']=bp(nz(2.2),2500,9000)*(.4+.6*np.abs(np.sin(2*np.pi*3.2*T(2.2))))*np.sin(np.pi*T(2.2)/2.2)**.7
# --- creatures / voices ---
def vowel(f0,fm,d,formants,g=1):
    t=T(d); ph=2*np.pi*np.cumsum(f0)/SR; src=sum(np.sin(k*ph)/k**1.1 for k in range(1,18)); y=0
    for fc,bw in formants: y=y+bp(src,max(120,fc-bw),fc+bw,2)
    return y
d=1.1; t=T(d); f0=420+320*np.sin(np.pi*t/d)**.6+rng.normal(0,3,len(t)); env=np.sin(np.pi*t/d)**.6
S['cat_meow']=vowel(f0,0,d,[(900-300*np.sin(np.pi*t/d),160)[0:1][0] if False else (900,140),(2300,220),(3300,300)])*env
S['cat_hiss']=hp(bp(nz(1.4),3000,10000),2500)*np.sin(np.pi*T(1.4)/1.4)**.5*(1+.5*np.sin(2*np.pi*9*T(1.4)))
S['whisper_noise']=bp(nz(2.4),1500,6500)*(.5+.5*np.sin(2*np.pi*3.1*T(2.4)))*np.sin(np.pi*T(2.4)/2.4)
S['breath_rasp']=mix([(bp(nz(1.0),600,3200)*np.sin(np.pi*T(1.0))**1.5*.8,k*1.7,1) for k in range(2)],3.2)
d=2.0; t=T(d); f0=240+40*np.sin(2*np.pi*6*t)-70*t/d; S['ghost_moan']=vowel(f0,0,d,[(500,100),(1000,150),(2400,250)])*np.sin(np.pi*t/d)**.8
d=1.2; t=T(d); S['owl']=mix([(np.sin(2*np.pi*(400-30*T(.4))*T(.4))*np.hanning(int(.4*SR)),k*.55,.8) for k in range(2)],d)
S['crickets']=mix([(np.sin(2*np.pi*4300*T(.03))*np.hanning(int(.03*SR))*1.0,k*.045+(k//6)*.18,.4) for k in range(180)],8.5)
# --- ambience ---
S['wind_night']=norm(lp(nz(10),900)*(.55+.45*np.sin(2*np.pi*.17*T(10)+1))+bp(nz(10),400,1400)*.3*(.5+.5*np.sin(2*np.pi*.31*T(10))),.7)
S['drone_dark']=norm(sum(np.sin(2*np.pi*f*T(10)+k)*a for k,(f,a) in enumerate([(55,1),(82.4,.6),(110.7,.45),(164.1,.15)]))*(.7+.3*np.sin(2*np.pi*.13*T(10))),.7)
S['well_echo_drip']=mix([(ping(1100,.3,18,.7,(1,1.5,2.7)),k,1) for k in (0,2.3)]+[(ping(1100,.3,18,.7,(1,1.5,2.7)),k+.35,.45) for k in (0,2.3)]+[(lp(nz(.6),2000)*np.exp(-T(.6)*8)*.25,k+.2,1) for k in (0,2.3)],4)
S['rope_creak']=bp(nz(1.8),500,2200)*(.4+.6*np.abs(np.sin(2*np.pi*3*T(1.8)**1.2)))*np.sin(np.pi*T(1.8)/1.8)
S['heartbeat']=mix([(thump(55,.3,12)*1.0,k*.9,1) for k in range(8)]+[(thump(48,.3,12)*.7,k*.9+.28,1) for k in range(8)],7.4)
# --- stings ---
S['whoosh']=bp(nz(1.4),250,4500)*(np.linspace(0,1,int(1.4*SR))**2)
S['sting_small']=mix([(sum(np.sin(2*np.pi*f*T(1.8))*np.exp(-T(1.8)*2.2) for f in (116.5,123.5,233,246.9))*.4,0,1),(thump(52,.8,6),0,1)],1.8)
S['scare_big']=mix([(bp(nz(.9),400,6000)*np.linspace(0,1,int(.9*SR))**3,0,.8),(thump(42,1.6,3.5)*1.5,.88,1),(sum(np.sin(2*np.pi*f*T(2.2))*np.exp(-T(2.2)*1.6) for f in (98,103.8,196,207.6,311))*.35,.88,1),(hp(nz(.5),2500)*np.exp(-T(.5)*9)*.6,.88,1)],3.2)
S['riser']=mix([(sum(np.sin(2*np.pi*np.cumsum(f*np.linspace(1,2.2,int(4*SR)))/SR) for f in (110,165,220))*np.linspace(0,1,int(4*SR))**2*.3,0,1),(bp(nz(4),500,6000)*np.linspace(0,1,int(4*SR))**3*.4,0,1)],4)
# --- car ---
S['car_door']=mix([(P(thump(85,.4,12),bp(nz(.3),300,2500)*np.exp(-T(.3)*20)*.8),0,1),(ping(1700,.3,22,.3),.01,.6)],.8)
S['car_ignition']=mix([(sum(np.sin(2*np.pi*np.cumsum(60+25*np.linspace(0,1,int(1.2*SR)))/SR*k)/k for k in range(1,5))*np.hanning(int(1.2*SR))*.6*(1+.5*np.sin(2*np.pi*22*T(1.2))),0,1),(thump(70,.2,25),1.2,1),(lp(sum(np.sin(2*np.pi*np.cumsum(np.full(int(2*SR),48))/SR*k)/k for k in range(1,6)),600)*(1+.3*np.sin(2*np.pi*18*T(2)))*.5,1.2,1)],3.4)
S['engine_idle']=norm(lp(sum(np.sin(2*np.pi*48*T(8)*k)/k for k in range(1,7)),700)*(1+.35*np.sin(2*np.pi*16*T(8)))+lp(nz(8),300)*.15,.6)
S['car_brake']=mix([(P(bp(nz(1.4),1500,5000)*np.linspace(1,.2,int(1.4*SR))*.8,ping(2200,1.2,2,.2)),0,1)],1.4)
meta={}
for k,v in S.items():
    v=norm(np.asarray(v,float)); n=int(.01*SR); v[:n]*=np.linspace(0,1,n); v[-n*3:]*=np.linspace(1,0,n*3)
    wavfile.write(f'audio/{k}.wav',SR,(v*32767*.9).astype(np.int16)); meta[k]=round(len(v)/SR,2)
json.dump(meta,open('audio/sfx_manifest.json','w'),indent=1,ensure_ascii=False); print(len(meta),'sfx')
