import numpy as np, json, subprocess, os
from scipy.io import wavfile
from scipy.signal import lfilter, butter, resample_poly
SR=44100; FPS=30; TEMPO=1.15
rng=np.random.default_rng(5)
def sh(c): subprocess.run(c,shell=True,check=True)
def load(p,tempo=1.0):
    sh(f"ffmpeg -y -v error -i {p} -ac 1 -ar {SR} -af atempo={tempo} /tmp/_t.wav"); s,x=wavfile.read('/tmp/_t.wav'); return x.astype(float)/32768
def lp(x,f): b,a=butter(2,f/(SR/2)); return lfilter(b,a,x)
def bp(x,a_,b_): b,a=butter(2,[a_/(SR/2),min(b_,SR/2-1)/(SR/2)],'band'); return lfilter(b,a,x)
A='../audio/'
# ---- timeline (seconds) ----
TM=dict(s1=[0,1.6],s2=[1.6,5.6],s3=[5.6,9.0],s4a=[9.0,10.4],s4b=[10.4,10.75],blk=[10.75,11.15],s5=[11.15,16.45],end=16.45,
        knocks=[9.05,9.62,10.18],flash=10.4)
V=dict(chudail=1.75,aman=5.7,narrator=11.3)
voice={k:load(f'audio/{k}.mp3',TEMPO) for k in V}
N=int(TM['end']*SR)+SR; mix=np.zeros(N)
def put(x,at,g=1.0):
    i=int(at*SR); x=x[:max(0,N-i)]; mix[i:i+len(x)]+=x*g
env={}
for k,at in V.items():
    x=voice[k]; x=x/np.abs(x).max(); put(x,at,{'chudail':.85,'aman':1.0,'narrator':1.05}[k])
    hop=SR//FPS; n=len(x)//hop; e=np.array([np.sqrt(np.mean(x[i*hop:(i+1)*hop]**2)) for i in range(n)]); e=e/np.percentile(e,95); e=np.clip(e,0,1.2)
    e=np.convolve(e,[.25,.5,.25],'same'); env[k]=dict(start=at,env=[round(float(v),3) for v in e],dur=len(x)/SR)
# ---- sfx ----
def sfx(n,tempo=1.0): return load(f'../audio/{n}.wav',tempo)
def loopfill(x,d):
    out=np.zeros(int(d*SR)); i=0
    while i<len(out): seg=x[:len(out)-i]; out[i:i+len(seg)]+=seg; i+=len(x)-int(.5*SR)
    return out
w=sfx('wind_night'); wl=loopfill(w,TM['end']); put(wl*np.minimum(1,np.arange(len(wl))/SR/1.5),0,.55)
dr=sfx('drone_dark'); put(loopfill(dr,TM['end']),0,.38)
put(sfx('crickets')[:int(6*SR)],0,.22)
# dog howl (synth)
d=2.4; t=np.arange(int(d*SR))/SR; f0=360+170*np.sin(np.pi*np.clip(t/1.5,0,1))-90*np.clip((t-1.5)/.9,0,1)+6*np.sin(2*np.pi*5.5*t)
ph=2*np.pi*np.cumsum(f0)/SR; src=sum(np.sin(k*ph)/k**1.2 for k in range(1,14)); howl=(bp(src,350,700)*1.0+bp(src,800,1400)*.5)*np.sin(np.pi*t/d)**1.4
put(howl/np.abs(howl).max(),.35,.30)
put(sfx('payal'),.9,.55); put(sfx('payal'),3.6,.30)           # payal rising (shot1) + faint behind the whisper
put(sfx('heartbeat')[:int(6.5*SR)],5.6,.50)
put(sfx('door_knock_3'),TM['knocks'][0]-.05,1.0)
put(sfx('scare_big'),TM['flash']-.88,.95)
# chudail scream (synth)
d=1.4; t=np.arange(int(d*SR))/SR; f0=650+520*(1-np.exp(-t*7))+40*np.sin(2*np.pi*9*t); ph=2*np.pi*np.cumsum(f0)/SR
src=sum(np.sin(k*ph)/k**.9 for k in range(1,22)); sc=bp(src,600,1100)+bp(src,1200,2400)*.9+bp(src,2600,4200)*.5; sc=np.tanh(sc*2.2/np.abs(sc).max())
sc=(sc+bp(rng.standard_normal(len(t)),1500,6000)*.25)*np.minimum(1,t/.01)*np.exp(-np.maximum(t-.55,0)*3.2)
put(sc/np.abs(sc).max(),TM['flash']-.02,.95)
put(sfx('sting_small'),TM['flash'],.5)
# hard silence at the black cut: duck everything but voice after flash
duck=np.ones(N); a=int((TM['flash']+.4)*SR); b=int(TM['s5'][0]*SR); duck[a:b]=np.linspace(.0,.0,b-a); mix_voice=np.zeros(N)
nar=voice['narrator']; nar=nar/np.abs(nar).max(); i=int(V['narrator']*SR); mix_voice[i:i+len(nar)]=nar*1.05
bed=mix.copy(); bed[i:i+len(nar)]-=nar[:max(0,N-i)][:len(nar)]*1.05   # remove voice from bed to keep duck clean
bed*=duck; ramp=np.clip((np.arange(N)/SR-TM['s5'][0]-.1)/1.5,0,1)*(np.arange(N)/SR>TM['s5'][0]); bed+=(wl[:N] if len(wl)>=N else np.pad(wl,(0,N-len(wl))))*.22*ramp+0
out=bed+mix_voice
out*=np.clip((TM['end']+.0-np.arange(N)/SR)/.8,0,1)
out=out[:int((TM['end']+.3)*SR)]; out=out/np.abs(out).max()*.92
wavfile.write('scene1.wav',SR,(out*32767).astype(np.int16))
json.dump(dict(TM=TM,env=env),open('timing.json','w'))
print('ok',len(out)/SR)
