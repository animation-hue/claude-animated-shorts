import numpy as np, wave
sr=44100; T=24.6; n=int(sr*T); t=np.arange(n)/sr; rng=np.random.default_rng(55)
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
L={'s5_51_nani':3.0,'s5_52_riya':6.5,'s5_53_nani':12.6,'s5_54_monu':16.3,'s5_55_nani':20.2}
voice=np.zeros(n)
for k,s in L.items():
    v=rd(k); put(voice,v/(np.abs(v).max()+1e-6)*.85,s)
# stairwell room tone + faint wind through the door
amb=hp(lp(rng.standard_normal(n),300),40)*(.4+.6*np.abs(np.sin(2*np.pi*.08*t)))*.18*sm(0,1,t)
# door bang open + running footsteps down stairs 0.3-2.9
tb=np.zeros(n); cl=np.zeros(n)
Lh=int(.7*sr); tt=np.arange(Lh)/sr
put(tb,(np.sin(2*np.pi*80*tt)*np.exp(-tt/.12)+lp(rng.standard_normal(Lh),1200)*np.exp(-tt/.05)*.8)*.8,.25)
for k,s_ in enumerate(np.arange(.5,2.95,.17)):
    Lh=int(.1*sr); tt=np.arange(Lh)/sr; g=(.3+.6*sm(.5,2.4,s_))*(1 if k%2 else .85)
    put(tb,(lp(rng.standard_normal(Lh),900)*np.exp(-tt/.025)+np.sin(2*np.pi*110*tt)*np.exp(-tt/.04)*.5)*g,s_)
for f0,a in((2200,.25),(3100,.16),(4100,.1)):
    Lh=int(1.2*sr); tt=np.arange(Lh)/sr; put(cl,np.sin(2*np.pi*f0*tt)*np.exp(-tt/.22)*a,2.75)
# heavy breathing 3.5-12.3 (two kids), pulses ~ every 1.1s
br=np.zeros(n)
for s_ in np.arange(3.6,12.2,1.15):
    Lh=int(.7*sr); tt=np.arange(Lh)/sr; put(br,hp(lp(rng.standard_normal(Lh),2600),500)*np.sin(np.pi*tt/.7)**2*.08*(1-.4*sm(9,12,s_)),s_)
# lantern chain rattle 12.3-16.5
ch=np.zeros(n)
for s_ in np.arange(12.4,16.3,.09):
    Lh=int(.05*sr); tt=np.arange(Lh)/sr; put(ch,np.sin(2*np.pi*rng.uniform(2800,4200)*tt)*np.exp(-tt/.01)*rng.uniform(.04,.09),s_)
# drone grows 12 -> 24 + thunder rumble 19.5-24
dr=(np.sin(2*np.pi*50*t)+.5*np.sin(2*np.pi*75*t))*sm(12,23.8,t)*.12*(1-sm(23.9,24.0,t))
rum=lp(rng.standard_normal(n),140)*sm(20,23,t)*.5*(1-sm(23.9,24.0,t))
# lightning crack 23.9 + rolling thunder to end
cr=np.zeros(n); Lh=int(2.5*sr); tt=np.arange(Lh)/sr
put(cr,(hp(rng.standard_normal(Lh),1200)*np.exp(-tt/.05)*1.0+lp(rng.standard_normal(Lh),400)*np.exp(-tt/.7)*.9+np.sin(2*np.pi*45*tt)*np.exp(-tt/.5)*.7),23.9)
duck=1-.35*np.clip(lp(np.abs(voice),6)*10,0,1)
mix=(amb+br+dr+rum)*duck+tb+cl+ch+voice*1.15+cr
mix*=sm(0,.5,t)*(1-sm(T-.15,T,t)*0)
mix/=max(1,np.abs(mix).max()/.92)
wv=(np.stack([mix,mix],1)*32767).astype(np.int16)
with wave.open('audio/scene5.wav','wb') as o: o.setnchannels(2);o.setsampwidth(2);o.setframerate(sr);o.writeframes(wv.tobytes())
print('ok')
