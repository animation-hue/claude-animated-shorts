import numpy as np, wave
sr=44100; T=39.8; n=int(sr*T); t=np.arange(n)/sr; rng=np.random.default_rng(66)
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
L={'s6_61_nani':.8,'s6_62a_champa':9.0,'s6_62b_kamla':12.8,'s6_63_nani':15.0,'s6_64_champa':23.2,'s6_67_scream':31.05,'s6_68_nani':33.4}
voice=np.zeros(n)
for k,s in L.items():
    v=rd(k); put(voice,v/(np.abs(v).max()+1e-6)*.85,s)
# storm bed: wind + rain, fades out into dawn at 33
storm=(1-sm(32,34,t))
wind=lp(rng.standard_normal(n),500)*(.5+.5*np.sin(2*np.pi*.11*t+1))*.22
rain=hp(lp(rng.standard_normal(n),7000),1500)*.12
bed=(wind+rain)*storm
bed*=1-(t>30.5)*(t<31.0)  # silence beat
# wind only after 33
dawn=lp(rng.standard_normal(n),300)*.06*sm(33,35,t)
# thunder
def thunder(s,a=1.0,d=2.2):
    Lh=int(d*sr); tt=np.arange(Lh)/sr; r=np.zeros(n)
    put(r,(hp(rng.standard_normal(Lh),1000)*np.exp(-tt/.05)+lp(rng.standard_normal(Lh),350)*np.exp(-tt/.8)*.9+np.sin(2*np.pi*48*tt)*np.exp(-tt/.6)*.7)*a,s); return r
th=sum(thunder(s,a) for s,a in((.5,.8),(6.8,.7),(11.0,.8),(19.6,.9),(28.0,.9)))+thunder(31.0,1.2,3.0)
# cloth flaps 0-8
cl=np.zeros(n)
for s_ in np.arange(.4,8.5,.7):
    Lh=int(.18*sr); tt=np.arange(Lh)/sr; put(cl,lp(rng.standard_normal(Lh),900)*np.sin(np.pi*tt/.18)*rng.uniform(.06,.14),s_)
# door open creak 15.6-16.8, slam 16.9
dr=np.zeros(n); Lh=int(1.2*sr); tt=np.arange(Lh)/sr
put(dr,np.sin(2*np.pi*(180+90*np.sin(2*np.pi*3*tt))*tt)*.07*np.sin(np.pi*tt/1.2),15.6)
Lh=int(.8*sr); tt=np.arange(Lh)/sr
put(dr,(np.sin(2*np.pi*70*tt)*np.exp(-tt/.15)+lp(rng.standard_normal(Lh),1500)*np.exp(-tt/.06))*.9,16.9)
# latch clack 20.2
for f0,a in((2200,.25),(3100,.15)):
    Lh=int(.6*sr); tt=np.arange(Lh)/sr; put(dr,np.sin(2*np.pi*f0*tt)*np.exp(-tt/.12)*a,20.2)
# banging fists 23-26
bg=np.zeros(n)
for k,s_ in enumerate(np.arange(23.0,26.0,.19)):
    Lh=int(.25*sr); tt=np.arange(Lh)/sr; g=rng.uniform(.5,.9)
    put(bg,(np.sin(2*np.pi*95*tt)*np.exp(-tt/.07)+lp(rng.standard_normal(Lh),1100)*np.exp(-tt/.03)*.6)*g,s_)
# breathing 26-30.5
br=np.zeros(n)
for s_ in np.arange(26.1,30.4,.9):
    Lh=int(.6*sr); tt=np.arange(Lh)/sr; put(br,hp(lp(rng.standard_normal(Lh),2600),500)*np.sin(np.pi*tt/.6)**2*.10,s_)
# birds late
bd=np.zeros(n)
for s_ in np.arange(35.5,39.2,.45):
    Lh=int(.12*sr); tt=np.arange(Lh)/sr; f=rng.uniform(2600,3800)
    put(bd,np.sin(2*np.pi*(f+800*tt/.12)*tt)*np.sin(np.pi*tt/.12)*.03*rng.uniform(.5,1),s_+rng.uniform(0,.2))
duck=1-.35*np.clip(lp(np.abs(voice),6)*10,0,1)
sil=1-((t>30.5)&(t<31.0))
mix=(bed+dawn)*duck+(th+cl+dr+bg+br)*sil+bd+voice*1.15
mix*=sm(0,.4,t)*(1-sm(T-.8,T,t))
mix/=max(1,np.abs(mix).max()/.92)
wv=(np.stack([mix,mix],1)*32767).astype(np.int16)
with wave.open('audio/scene6.wav','wb') as o: o.setnchannels(2);o.setsampwidth(2);o.setframerate(sr);o.writeframes(wv.tobytes())
print('ok')
