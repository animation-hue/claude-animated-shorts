import numpy as np,sys,subprocess,json
from scipy.io import wavfile
from scipy.signal import lfilter,butter
SR=44100;T=1.15
sid=int(sys.argv[1]);dur=float(sys.argv[2])
CTA={1:20.0,2:21.85,3:19.5,4:21.45,5:19.2}[sid]/T
n=int(dur*SR);t=np.arange(n)/SR;rng=np.random.default_rng(sid)
def lp(x,f):b,a=butter(2,f/(SR/2));return lfilter(b,a,x)
def bp(x,f0,f1):b,a=butter(2,[f0/(SR/2),f1/(SR/2)],'band');return lfilter(b,a,x)
out=np.zeros(n)
def add(x,at,g=1.0):
    i=int(at*SR)
    if i>=n:return
    x=x[:n-i];out[i:i+len(x)]+=x*g
# drone
d=(np.sin(2*np.pi*55*t)+.6*np.sin(2*np.pi*82.5*t+1)+.4*np.sin(2*np.pi*110.7*t))*(.6+.4*np.sin(2*np.pi*.11*t))
out+=d*.10
wind=lp(rng.standard_normal(n),600)*(.5+.5*np.sin(2*np.pi*.07*t+sid));out+=wind*.9*.05/ (wind.std()+1e-6)*0.6
def tone(freq,L,vib=5,vd=.012,g=1):
    tt=np.arange(int(L*SR))/SR;ph=2*np.pi*np.cumsum(freq*(1+vd*np.sin(2*np.pi*vib*tt)))/SR
    s=np.sin(ph)+.4*np.sin(2*ph)+.15*np.sin(3*ph);env=np.minimum(1,tt/.08)*np.minimum(1,(L-tt)/.25);return s*env*g
def hum(a,b,g=.07):
    mel=[(293.7,.6),(349.2,.6),(440,.9),(392,.6),(349.2,.6),(293.7,1.1),(261.6,.8),(293.7,1.2)];tcur=a;i=0
    while tcur<b-.3:
        f,L=mel[i%len(mel)];add(tone(f,L*1.15,g=g),tcur);tcur+=L*1.15+.12;i+=1
def comb(a,b,g=.16):
    k=a
    while k<b:
        x=bp(rng.standard_normal(int(.55*SR)),2500,7000)*np.hanning(int(.55*SR))**1.5;add(x/ (x.std()+1e-6)*.08,k,g*6);k+=2.2/ (1)*1.0/1.0*1.0/1.0*1.0/1.0*1.0/1.15*1.15
def thump(at,g=.9,f=80):
    L=int(.5*SR);tt=np.arange(L)/SR;x=np.sin(2*np.pi*f*np.exp(-tt*6)*tt*4+0)*np.exp(-tt*9);x+=lp(rng.standard_normal(L),900)*np.exp(-tt*30)*.7;add(x,at,g)
def whoosh(at,L=1.2,g=.3,rise=True):
    m=int(L*SR);x=bp(rng.standard_normal(m),300,3000);env=(np.linspace(0,1,m)**2 if rise else np.exp(-np.linspace(0,5,m)));add(x*env/ (x.std()+1e-6)*.2,at,g)
def heart(a,b,g=.5):
    k=a
    while k<b:
        thump(k,g*.6,55);thump(k+.28,g*.4,50);k+=.95
def sting(at):
    for f in (110,116.5,220,233):add(tone(f,2.2,vib=.3,vd=0,g=.12),at)
    thump(at,1.1,50)
if sid==1:
    hum(2.0/T,CTA,.06);comb(7.0/T,17.5/T);whoosh(CTA-1.6,1.6)
if sid==2:
    for k in (5.5,6.45,7.1):thump(k/T,1.0,70)
    for k in (8.4/T,):pass
    hum(11.4/T,CTA-.2,.06);heart(15.4/T,CTA,.5);whoosh(CTA-2.2,2.2,.35)
if sid==3:
    whoosh(3.3/T,3,.12);hum(14.0/T,CTA,.06);heart(12.7/T,CTA,.4);whoosh(CTA-1.5,1.5,.3)
if sid==4:
    whoosh(5.1/T,.9,.5,False)
    for k in (10.31,11.61,12.864):thump((k+.0)/T,1.3,60)
    heart(14.4/T,CTA,.5);whoosh(CTA-2.5,2.5,.35)
if sid==5:
    rain=lp(rng.standard_normal(n),5000);rain*=(t<7.1/T)*np.clip(1-(t-5.5/T)/(1.6/T+1e-9),0,1);out+=rain/ (rain.std()+1e-6)*.05
    for k in (1.2,3.0):whoosh(k,.5,.4,False)
    hum(10.5/T,CTA,.06);comb(11.5/T,17.0/T,.1);whoosh(CTA-1.8,1.8,.3)
sting(CTA)
out*= np.clip(t/.3,0,1)*np.clip((dur-t)/.5,0,1)
out/= max(1e-6,np.abs(out).max())
wavfile.write(f'audio/sfx{sid}.wav',SR,(out*.9*32767).astype(np.int16))
