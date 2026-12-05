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
# tumble: thuds/scrapes 0.4-2.3
tb=np.zeros(n)
for s_,g in [(.5,.5),(.75,.6),(1.0,.5),(1.25,.7),(1.5,.6),(1.8,.8),(2.0,.7),(2.2,.6)]:
    Lh=int(.25*sr); tt=np.arange(Lh)/sr; put(tb,(np.sin(2*np.pi*(90-60*tt)*tt)*np.exp(-tt/.07)+lp(rng.standard_normal(Lh),700)*np.exp(-tt/.03)*.8)*g,s_)
# crash + lantern clink 2.3
Lh=int(.6*sr); tt=np.arange(Lh)/sr
put(tb,(np.sin(2*np.pi*70*tt)*np.exp(-tt/.12)+lp(rng.standard_normal(Lh),1500)*np.exp(-tt/.05)*.8)*.9,2.3)
cl=np.zeros(n)
for f0,a in((2200,.3),(3100,.2),(4100,.12)):
    Lh=int(1.2*sr); tt=np.arange(Lh)/sr; put(cl,np.sin(2*np.pi*f0*tt)*np.exp(-tt/.22)*a,2.32)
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
