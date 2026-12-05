import numpy as np, wave
sr=44100; T=46.6; n=int(sr*T); t=np.arange(n)/sr; rng=np.random.default_rng(23)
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
L={'s3_33_monu':10.15,'s3_34_riya':13.6,'s3_35a_monu':16.3,'s3_35b_riya':17.9,'s3_35c_monu':19.0,'s3_35d_riya':21.1,'s3_37a_riya':31.4,'s3_37b_monu':33.4,'s3_310_scream':42.2}
voice=np.zeros(n)
for k,s in L.items():
    v=rd(k); v=v/(np.abs(v).max()+1e-6)*(.85 if 'scream' not in k else 1.0); put(voice,v,s)
# scream gets a touch of tail reverb
ir=np.exp(-np.arange(int(.9*sr))/(.25*sr))*rng.standard_normal(int(.9*sr)); ir=lp(ir,3000)*.02
sc=np.zeros(n); put(sc,rd('s3_310_scream'),42.2); voice+=np.convolve(sc,ir)[:n]*1.2
# room tone
wind=hp(lp(rng.standard_normal(n),380),50)*(.4+.6*np.abs(np.sin(2*np.pi*.07*t+1)))*.3
cr=np.zeros(n)
for base,g in((4300,.5),(4750,.35)):
    env=(np.sin(2*np.pi*(3.0 if base<4500 else 2.6)*t)>.2)*(np.sin(2*np.pi*(30 if base<4500 else 26)*t)>0); cr+=g*np.sin(2*np.pi*base*t)*env
cr=lp(cr,6000)*.02
amb=(wind+cr)*sm(0,1.5,t)
# clock ticks 0..3, chimes from 3.0
tk=np.zeros(n)
for i,s in enumerate(np.arange(.3,3.0,.5)):
    Lh=int(.05*sr); tt=np.arange(Lh)/sr; put(tk,(hp(rng.standard_normal(Lh),1800)*np.exp(-tt/.006)*.5+np.sin(2*np.pi*(1500 if i%2 else 1150)*tt)*np.exp(-tt*90)*.3),s)
ch=np.zeros(n)
for i in range(12):
    s=3.0+i*.5; Lh=int(2.8*sr); tt=np.arange(Lh)/sr
    b=sum(np.sin(2*np.pi*f*tt)*np.exp(-tt*d)*a for f,d,a in((392,1.3,.5),(784,1.8,.35),(1175,2.6,.2),(1960,3.5,.12),(2330,5,.06)))
    put(ch,b*.22*(1-i*.04),s)
# humming lullaby (quiet)
notes=[(0,293.7,1.0),(1.0,349.2,.9),(1.9,392,1.4),(3.3,349.2,.8),(4.1,293.7,.8),(4.9,261.6,1.6),(6.5,293.7,1.2),(7.7,220,2.4)]
def hum_at(start):
    buf=np.zeros(n)
    for s,f,d in notes:
        i0=int((start+s)*sr); Ln=int(d*sr); tt=np.arange(Ln)/sr
        vib=f*(1+.012*np.sin(2*np.pi*5.2*tt)); ph=2*np.pi*np.cumsum(vib)/sr
        v=np.sin(ph)+.5*np.sin(2*ph)+.25*np.sin(3*ph)+.1*np.sin(5*ph); e=np.clip(np.minimum(tt/.15,1)*np.minimum((d-tt)/.3,1),0,1)
        if i0+Ln<=n: buf[i0:i0+Ln]+=v*e*.12
    return lp(buf,1800)
hum=hum_at(3.6)*sm(3.6,6,t)*(1-sm(10.0,11.0,t))*.9
hum2=hum_at(13.0)*sm(13.0,14,t)*(1-sm(22.0,24.0,t))*.7
hum=hum+hum2; hum=hum+np.convolve(hum,ir*1.5)[:n]*.8
# roof footsteps above (muffled)
fs=np.zeros(n)
for s in np.arange(5.6,10.0,.8):
    Lh=int(.25*sr); tt=np.arange(Lh)/sr; put(fs,lp(rng.standard_normal(Lh),220)*np.exp(-tt/.06)*.9,s)
for s in np.arange(13.9,16.0,.9):
    Lh=int(.25*sr); tt=np.arange(Lh)/sr; put(fs,lp(rng.standard_normal(Lh),220)*np.exp(-tt/.06)*.6,s)
# blanket rustle 16-25
rs=np.zeros(n)
for s in rng.uniform(16.2,24.5,22):
    Lh=int(rng.uniform(.15,.4)*sr); tt=np.arange(Lh)/sr; put(rs,hp(lp(rng.standard_normal(Lh),3500),500)*np.sin(np.pi*tt/(Lh/sr))**2*.07,s)
# creaking steps 25-31
cr2=np.zeros(n)
for s in [25.8,27.3,28.9,30.2]:
    Lh=int(.55*sr); tt=np.arange(Lh)/sr; f=180+120*np.sin(tt*9)+tt*200
    c_=np.sin(2*np.pi*np.cumsum(f)/sr)*np.sin(np.pi*tt/.55)**1.5*.12+hp(rng.standard_normal(Lh),900)*np.sin(np.pi*tt/.55)**2*.04
    put(cr2,c_,s); put(cr2,lp(rng.standard_normal(int(.08*sr)),200)*.5,s)
# drone rising 25..41
dr=(np.sin(2*np.pi*48*t)+.6*np.sin(2*np.pi*51*t)+.35*np.sin(2*np.pi*72*t*(1+.002*np.sin(.5*t))))*sm(24,41,t)*.22*(1-sm(41.0,41.1,t))
dr+=hp(lp(rng.standard_normal(n),700),150)*sm(30,41,t)*.04*(1-sm(41.0,41.1,t))
# flame out
fo=np.zeros(n); Lh=int(.5*sr); tt=np.arange(Lh)/sr; put(fo,hp(lp(rng.standard_normal(Lh),4000),1200)*np.exp(-tt/.12)*.35,33.4)
# knocks
kn=np.zeros(n)
for s in [37.6,39.1,40.6]:
    Lh=int(.7*sr); tt=np.arange(Lh)/sr
    k=(np.sin(2*np.pi*95*tt*(1-.25*tt))*np.exp(-tt/.12)*.9+lp(rng.standard_normal(Lh),900)*np.exp(-tt/.03)*.7+np.sin(2*np.pi*210*tt)*np.exp(-tt/.05)*.3)
    put(kn,k*.8,s)
# bang + screech + gust
bg=np.zeros(n); Lh=int(1.6*sr); tt=np.arange(Lh)/sr
bang=(np.sin(2*np.pi*60*tt*(1-.4*np.minimum(tt,1)))*np.exp(-tt/.4)*1.0+lp(rng.standard_normal(Lh),2500)*np.exp(-tt/.08)*.9+hp(rng.standard_normal(Lh),1500)*np.exp(-tt/.02)*.6)
put(bg,bang,42.1)
Lh=int(1.3*sr); tt=np.arange(Lh)/sr; fr=2800+2200*np.sin(tt*14)*0+1400*tt; screech=(np.sin(2*np.pi*np.cumsum(fr)/sr)+.5*np.sin(2*np.pi*np.cumsum(fr*1.5)/sr))*np.exp(-tt/.6)*.2; put(bg,screech,42.12)
Lh=int(2.6*sr); tt=np.arange(Lh)/sr; gust=lp(hp(rng.standard_normal(Lh),150),1800)*sm(0,.15,tt)*np.exp(-tt/1.2)*.7; put(bg,gust,42.1)
# sting 44.6
st=np.zeros(n); Lh=int(2.0*sr); tt=np.arange(Lh)/sr
s_=(np.sin(2*np.pi*1760*tt)+np.sin(2*np.pi*1865*tt)+.6*np.sin(2*np.pi*2637*tt)+.5*np.sin(2*np.pi*55*tt))*np.exp(-tt/.9)*.22+np.sin(2*np.pi*45*tt)*np.exp(-tt/.5)*.7*(tt<1.2)
put(st,s_,44.6)
duck=1-.45*np.clip(lp(np.abs(voice),6)*10,0,1)
mix=(amb+hum*1.0+fs*.8+rs+cr2*.9)*duck+tk+ch*.8+dr+fo+kn+bg+st+voice*1.15
# 3.9 total silence 41.05-41.6 and ambience dip until the bang
mask=1-(sm(41.0,41.06,t)*(1-sm(41.58,41.6,t)))
mix*=mask
mix*=np.where((t>41.6)&(t<42.1),.25,1)+0*t
# sting only: after 44.6 keep only sting/gust/tail
mix=np.where(t>44.6,mix*np.minimum(1,np.exp(-(t-44.6)*0.7)+.5),mix)
mix*=sm(0,.6,t)*(1-sm(T-.3,T,t))
mix/=max(1,np.abs(mix).max()/.92)
wv=(np.stack([mix,mix],1)*32767).astype(np.int16)
with wave.open('audio/scene3.wav','wb') as o: o.setnchannels(2);o.setsampwidth(2);o.setframerate(sr);o.writeframes(wv.tobytes())
print('ok',float(np.abs(mix).max()))
