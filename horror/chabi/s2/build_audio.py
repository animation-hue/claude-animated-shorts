import numpy as np, json, subprocess
from scipy.io import wavfile
from scipy.signal import butter, lfilter
SR=44100; FPS=30; TEMPO=1.15
def sh(c): subprocess.run(c,shell=True,check=True)
def load(p,tempo=1.0):
    sh(f"ffmpeg -y -v error -i {p} -ac 1 -ar {SR} -af atempo={tempo} /tmp/_t2.wav"); s,x=wavfile.read('/tmp/_t2.wav'); return x.astype(float)/32768
def bp(x,a_,b_): b,a=butter(2,[a_/(SR/2),min(b_,SR/2-1)/(SR/2)],'band'); return lfilter(b,a,x)
A='../audio/'
def sfx(n): return load(A+n+'.wav')
V={k:load(f'audio/{k}.mp3',TEMPO) for k in ['n1','n2','r1','a1','b1','a2','b2','r2','b3']}
D={k:len(v)/SR for k,v in V.items()}
# (id, voice, fixed_dur, pre, post)
PLAN=[('s6','n1',0,.5,.5),('s7','n2',0,.4,.4),('s8','r1',5.8,1.0,.45),('s9','a1',0,.4,.45),('s10',None,3.4,0,0),('s11','b1',0,.35,.4),
 ('s12','a2',0,.35,.5),('s13','b2',0,.35,.45),('s14',None,3.2,0,0),('s15','r2',0,.35,.4),('s16','b3',0,.35,.5),('s17',None,3.0,0,0),('s18',None,6.6,0,0),('s19',None,5.0,0,0)]
shots={};vs={};t=0.0
for sid,vk,fd,pre,post in PLAN:
    d=max(fd,pre+D[vk]+post) if vk else fd
    shots[sid]=[round(t,3),round(t+d,3)]
    if vk: vs[vk]=t+pre
    t+=d
END=t
N=int((END+.6)*SR); mix=np.zeros(N)
def put(x,at,g=1.0,fi=0,fo=0):
    x=x.copy()
    if fi: n=int(fi*SR); x[:n]*=np.linspace(0,1,min(n,len(x)))[:len(x[:n])]
    if fo: n=int(fo*SR); x[-n:]*=np.linspace(1,0,min(n,len(x)))[:len(x[-n:])]
    i=int(at*SR); x=x[:max(0,N-i)]; mix[i:i+len(x)]+=x*g
def loopfill(x,d):
    out=np.zeros(int(d*SR)); i=0
    while i<len(out): seg=x[:len(out)-i]; out[i:i+len(seg)]+=seg; i+=len(x)-int(.5*SR)
    return out
T0=lambda s:shots[s][0]
# ---- ambience: soft day wind throughout
wl=loopfill(sfx('wind_night'),END+.6); put(wl,0,.2,fi=1.5)
# ---- sfx
put(sfx('door_creak'),T0('s8')+.25,.55)
put(sfx('footsteps_dirt')[:int(2.6*SR)],T0('s8')+2.5,.30,fo=.4)
put(sfx('door_creak'),T0('s10')+.05,.5); put(sfx('footsteps_dirt')[:int(3.2*SR)],T0('s10')+.1,.42,fo=.4)
put(sfx('riser')[:int(3*SR)],T0('s14'),.22,fi=1,fo=.5); put(sfx('padlock_clank'),T0('s14')+.45,.6); put(sfx('chain_rattle'),T0('s14')+.1,.3)
put(sfx('key_jingle'),T0('s17')+.4,.6); put(sfx('padlock_clank'),T0('s17')+1.5,.35)
put(sfx('footsteps_dirt')[:int(4.6*SR)],T0('s18')+1.1,.5,fo=.8); put(sfx('door_creak'),T0('s18')+3.9,.55)
# temple bell (synthetic, inharmonic partials)
def bell(at,g):
    d=3.2; tt=np.arange(int(d*SR))/SR; x=sum(a*np.sin(2*np.pi*f*tt)*np.exp(-tt*dc) for f,a,dc in [(520,1,1.3),(1040,.5,1.8),(1560,.35,2.3),(2410,.2,3.2),(3330,.12,4)])
    x*=np.minimum(1,tt/.004); put(x/np.abs(x).max(),at,g)
bell(T0('s18')+.3,.22); bell(T0('s19')+.4,.25); bell(T0('s19')+2.6,.18)
dr=loopfill(sfx('drone_dark'),shots['s19'][1]-T0('s19')+.6); put(dr,T0('s19'),.22,fi=2)
put(loopfill(sfx('crickets'),shots['s19'][1]-T0('s19')+.6),T0('s19')+.5,.18,fi=2)
# ---- voices + lipsync envelopes
env={}
for k,at in vs.items():
    x=V[k]/np.abs(V[k]).max(); put(x,at,1.0)
    hop=SR//FPS; n=len(x)//hop; e=np.array([np.sqrt(np.mean(x[i*hop:(i+1)*hop]**2)) for i in range(n)]); e=np.clip(e/np.percentile(e,95),0,1.2)
    e=np.convolve(e,[.25,.5,.25],'same'); env[k]=dict(start=round(at,3),dur=round(len(x)/SR,3),env=[round(float(v),3) for v in e])
out=mix*np.clip((END+.3-np.arange(N)/SR)/.6,0,1); out=out/np.abs(out).max()*.92
wavfile.write('scene2.wav',SR,(out[:int((END+.3)*SR)]*32767).astype(np.int16))
json.dump(dict(shots=shots,env=env,end=END),open('timing.json','w'))
print('ok',END,shots)
