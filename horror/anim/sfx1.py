import numpy as np, wave, subprocess, sys
sr=44100; T=20; n=sr*T; t=np.arange(n)/sr; rng=np.random.default_rng(3)
def lp(x,fc):
    X=np.fft.rfft(x); f=np.fft.rfftfreq(len(x),1/sr); X*=1/(1+(f/fc)**4); return np.fft.irfft(X,len(x))
def hp(x,fc):
    X=np.fft.rfft(x); f=np.fft.rfftfreq(len(x),1/sr); X*=1-1/(1+(f/fc)**4); return np.fft.irfft(X,len(x))
def sm(a,b,x): u=np.clip((x-a)/(b-a),0,1); return u*u*(3-2*u)
# wind
w=lp(rng.standard_normal(n),500); w=hp(w,60); lfo=.55+.45*np.sin(2*np.pi*.11*t+1)*np.sin(2*np.pi*.047*t); wind=w*lfo*.5
# crickets: chirp trains
cr=np.zeros(n)
for base,gain in((4300,.5),(4700,.35)):
    ph=rng.random()*6; env=(np.sin(2*np.pi*(3.1 if base<4500 else 2.7)*t+ph)>.2)*(np.sin(2*np.pi*(31 if base<4500 else 27)*t)>0)
    slow=(np.sin(2*np.pi*.23*t+base)>-.3)
    cr+=gain*np.sin(2*np.pi*base*t)*env*slow
cr=lp(cr,6000)*.05
# humming lullaby (voice-ish): notes in D minor pentatonic, 6s..16.6s
notes=[(0,293.7,1.0),(1.0,349.2,.9),(1.9,392,1.4),(3.3,349.2,.8),(4.1,293.7,.8),(4.9,261.6,1.6),(6.5,293.7,1.2),(7.7,220,2.4)]
hum=np.zeros(n)
for s,f,d in notes:
    s+=6.0; i0=int(s*sr); L=int(d*sr); tt=np.arange(L)/sr
    vib=f*(1+.012*np.sin(2*np.pi*5.2*tt)); ph=2*np.pi*np.cumsum(vib)/sr
    v=np.sin(ph)+.5*np.sin(2*ph)+.25*np.sin(3*ph)+.1*np.sin(5*ph)
    e=np.minimum(tt/.15,1)*np.minimum((d-tt)/.3,1); e=np.clip(e,0,1)
    if i0+L<=n: hum[i0:i0+L]+=v*e*.14
hum=lp(hum,1800)*sm(6,8.5,t)*(1-sm(16.3,17.0,t))
# fake room reverb
ir=np.exp(-np.arange(int(1.2*sr))/(.35*sr))*rng.standard_normal(int(1.2*sr)); ir=lp(ir,2500)*.02
hum=hum+np.convolve(hum,ir)[:n]*.8
# comb scrapes
sc=np.zeros(n)
k=0
while 6.4+2.2*k<17.0:
    s=6.4+2.2*k; i0=int(s*sr); L=int(.5*sr); tt=np.arange(L)/sr
    nz=hp(rng.standard_normal(L),2200)*(np.sin(2*np.pi*38*tt)>-.2)*np.sin(np.pi*tt/.5)**2
    nz=lp(nz,7000)*.12*(1+.4*sm(0,8,s)); sc[i0:i0+L]+=nz; k+=1
# title sting + drone
dr=np.zeros(n); s=17.2; m=t>=s; tt=t[m]-s
env=sm(0,.5,tt)*np.exp(-tt/2.2)
d=np.sin(2*np.pi*55*tt)+.6*np.sin(2*np.pi*58.3*tt)+.4*np.sin(2*np.pi*164.8*tt)+.25*np.sin(2*np.pi*233*tt*(1+.02*np.sin(5*tt)))
dr[m]=d*env*.35
dr+=hp(lp(rng.standard_normal(n),900),200)*(m*np.exp(-np.maximum(t-17.2,0)/.4))*.25*sm(17.2,17.25,t)
# narration
subprocess.run(['ffmpeg','-v','error','-y','-i','audio/narr1.mp3','-ar',str(sr),'-ac','1','audio/narr1.wav'],check=True)
with wave.open('audio/narr1.wav') as wf: nr=np.frombuffer(wf.readframes(wf.getnframes()),dtype=np.int16)/32768.
nar=np.zeros(n); o=int(5.2*sr); L=min(len(nr),n-o); nar[o:o+L]=nr[:L]*1.0
# duck ambience under narration
duck=1-.35*np.clip(lp(np.abs(nar),8)*8,0,1)
amb=(wind*(sm(0,1.5,t))+cr)*duck+hum*duck+sc*duck
mix=amb+dr+nar*1.15
fade=sm(0,.8,t)*(1-sm(19.4,20,t)); mix*=fade
mix/=max(1,np.abs(mix).max()/.92)
L_=mix+np.roll(mix,60)*.0; R_=mix
st=np.stack([L_,R_],1)
wv=(st*32767).astype(np.int16)
with wave.open('audio/scene1.wav','wb') as o_: o_.setnchannels(2);o_.setsampwidth(2);o_.setframerate(sr);o_.writeframes(wv.tobytes())
print('ok',np.abs(mix).max())
