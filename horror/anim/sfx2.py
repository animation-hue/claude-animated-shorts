import numpy as np, wave
sr=44100; T=39.2; n=int(sr*T); t=np.arange(n)/sr; rng=np.random.default_rng(11)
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
LINES={'s2_22_monu':3.1,'s2_23_nani':5.8,'s2_24_riya':10.8,'s2_25_nani':14.6,'s2_26_monu':18.2,'s2_27_nani':21.6,'s2_28_narr':28.0,'s2_29_riya':34.6}
voice=np.zeros(n)
for k,s in LINES.items():
    v=rd(k); v=v/ (np.abs(v).max()+1e-6)*(0.9 if 'narr' not in k else 1.0); put(voice,v,s)
# ambience
wind=lp(rng.standard_normal(n),420); wind=hp(wind,60)*(.5+.5*np.sin(2*np.pi*.09*t+1)*np.sin(2*np.pi*.05*t))*.5
wind*=1-.85*sm(21.2,22.2,t)*(1-sm(34.0,36.0,t)*0)
cr=np.zeros(n)
for base,g in((4400,.5),(4800,.35)):
    env=(np.sin(2*np.pi*(3.0 if base<4600 else 2.6)*t)>.2)*(np.sin(2*np.pi*(30 if base<4600 else 26)*t)>0); cr+=g*np.sin(2*np.pi*base*t)*env
cr=lp(cr,6000)*.035
# birds 0-6
bd=np.zeros(n)
for s in [.4,.9,1.6,2.2,3.0,4.1,5.0]:
    f0=rng.uniform(2800,3800); L=int(.12*sr); tt=np.arange(L)/sr; ch=np.sin(2*np.pi*(f0*tt+900*tt**2/.12*.5))*np.sin(np.pi*tt/.12)**2*.07; put(bd,ch,s); put(bd,ch*.7,s+.15)
# cow bells
cb=np.zeros(n)
for s in [1.3,2.1,7.8,12.4,19.0,25.5]:
    L=int(1.4*sr); tt=np.arange(L)/sr; b=sum(np.sin(2*np.pi*f*tt)*np.exp(-tt*d) for f,d in((640,3.2),(1020,4.5),(1730,6)))*.05; put(cb,b,s)
cb*=1-sm(21.2,21.8,t)
# footsteps 2.9-4.5
fs=np.zeros(n)
for i,s in enumerate(np.arange(2.95,4.45,.2)):
    L=int(.09*sr); tt=np.arange(L)/sr; th=lp(rng.standard_normal(L),500)*np.exp(-tt/.025)*(.5 if i%2 else .38); put(fs,th*1.2,s); put(fs,th*.9,s+.09)
# plate clang 14.3 + rolling
cl_=np.zeros(n); L=int(2.0*sr); tt=np.arange(L)/sr
clang=sum(np.sin(2*np.pi*f*tt)*np.exp(-tt*d)*a for f,d,a in((880,3.0,.5),(1370,4.0,.4),(2210,5.0,.3),(3370,7,.2),(4800,9,.1)))
clang+=hp(rng.standard_normal(L),1500)*np.exp(-tt/.03)*.4
put(cl_,clang*.55,14.3)
s=14.55; L=int(1.7*sr); tt=np.arange(L)/sr; rate=18*np.exp(-tt/1.0); ph=np.cumsum(rate)/sr*2*np.pi
roll=hp(rng.standard_normal(L),900)*(.5+.5*np.sin(ph))**2*np.exp(-tt/.9)*.25*(tt<1.55)
put(cl_,roll,s); L=int(.2*sr); tt=np.arange(L)/sr; put(cl_,np.sin(2*np.pi*1500*tt)*np.exp(-tt*25)*.12,16.2)
# padlock click 31.05, with second 31.1
def click(s,g=1):
    L=int(.12*sr); tt=np.arange(L)/sr
    x=hp(rng.standard_normal(L),2000)*np.exp(-tt/.004)*.7+np.sin(2*np.pi*2300*tt)*np.exp(-tt*45)*.5+np.sin(2*np.pi*3100*tt)*np.exp(-tt*60)*.3
    return x*g
pl=np.zeros(n); put(pl,click(1,.9),31.05); put(pl,click(1,.6),31.16)
# match strike 33.1 + flare + flame crackle
mt=np.zeros(n); L=int(.28*sr); tt=np.arange(L)/sr
put(mt,hp(rng.standard_normal(L),2500)*np.sin(np.pi*tt/.28)**1.5*.28,32.3)
L=int(.7*sr); tt=np.arange(L)/sr; put(mt,lp(rng.standard_normal(L),2500)*np.exp(-tt/.2)*.35*np.minimum(tt/.01,1),32.85)
cr2=np.zeros(n)
for s in rng.uniform(32.9,39.2,70):
    L=int(.01*sr); cr2[int(s*sr):int(s*sr)+L]+=rng.standard_normal(L)[:max(0,min(L,n-int(s*sr)))]*rng.uniform(.01,.05)
cr2=lp(cr2,5000)
for i,s_ in enumerate(np.arange(31.5,32.4,.3)):
    L=int(.09*sr); tt=np.arange(L)/sr; put(fs,lp(rng.standard_normal(L),450)*np.exp(-tt/.03)*.3,s_)
# drone from 34.4
dr=np.zeros(n); tt=np.maximum(t-34.0,0); e=sm(34.0,37.0,t)*.28
dr=(np.sin(2*np.pi*55*t)+.6*np.sin(2*np.pi*58.2*t)+.3*np.sin(2*np.pi*82.5*t*(1+.003*np.sin(.7*t))))*e
# mix
duck=1-.45*np.clip(lp(np.abs(voice),6)*10,0,1)
amb=(wind*sm(0,1.2,t)+cr+bd+cb)*duck
mix=amb+fs*.9+cl_+pl+mt+cr2*.6+dr+voice*1.15
mix*=sm(0,.7,t)*(1-sm(T-.25,T,t)*0)
mix/=max(1,np.abs(mix).max()/.92)
wv=(np.stack([mix,mix],1)*32767).astype(np.int16)
with wave.open('audio/scene2.wav','wb') as o: o.setnchannels(2);o.setsampwidth(2);o.setframerate(sr);o.writeframes(wv.tobytes())
print('ok',float(np.abs(mix).max()))
