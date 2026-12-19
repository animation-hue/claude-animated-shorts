import json,subprocess,numpy as np,re
from scipy import signal
SR=44100;rng=np.random.default_rng(7)
TL=json.load(open('timeline.json'));META={m['id']:m for m in json.load(open('shotmeta.json'))}
T=sum(s['d'] for s in TL)+1.5;N=int(T*SR);tt=np.arange(N)/SR
def z():return np.zeros(N)
def put(buf,x,t0,g=1.0):
    i=int(t0*SR)
    if i>=N or i+len(x)<=0:return
    a=max(0,-i);b=min(len(x),N-i);buf[i+a:i+b]+=x[a:b]*g
def env_ad(n,a,dec):
    t=np.arange(n)/SR;e=np.minimum(t/max(a,1e-4),1)*np.exp(-t/dec);return e
def lp(x,f,o=2):return signal.sosfilt(signal.butter(o,f,'low',fs=SR,output='sos'),x)
def hp(x,f,o=2):return signal.sosfilt(signal.butter(o,f,'high',fs=SR,output='sos'),x)
def bp(x,f1,f2,o=2):return signal.sosfilt(signal.butter(o,[f1,f2],'band',fs=SR,output='sos'),x)
def noise(n):return rng.standard_normal(n)
def reverb(x,sec=2.6,wet=.5):
    n=int(sec*SR);ir=noise(n)*np.exp(-np.arange(n)/SR/(sec/4.5));ir=lp(ir,5000);ir/=np.sqrt((ir**2).sum())
    y=signal.fftconvolve(x,ir)[:len(x)];return x*(1-wet)+y*wet
def saw(f,n,ph=0):t=np.arange(n)/SR;return 2*((t*f+ph)%1)-1
# ---------- MUSIC ----------
chords=[[73.4,110.0,174.6],[58.3,87.3,146.8],[49.0,73.4,116.5],[55.0,82.4,130.8],[73.4,110.0,155.6]]
mus=z();seg=22.0
for ci,start in enumerate(np.arange(0,T,seg)):
    ch=chords[ci%len(chords)];n=int((seg+5)*SR);x=np.zeros(n)
    for f in ch:
        for dt in(-.003,0,.004):
            x+=saw(f*(1+dt),n,rng.random())
    x=lp(x,420+120*np.sin(ci),3)*0.12
    tt2=np.arange(n)/SR;x*=np.minimum(tt2/5,1)*np.minimum((seg+5-tt2)/5,1)*(0.7+0.3*np.sin(tt2*2*np.pi/7+ci))
    put(mus,x,start)
# sub drone
mus+=0.10*np.sin(2*np.pi*36.7*tt)*(0.6+0.4*np.sin(2*np.pi*tt/13))
# sparse music-box / bell notes
notes=[293.7,311.1,349.2,392.0,440.0,466.2,293.7*2,349.2*2]
t=6.0;bells=z()
while t<T-4:
    f=rng.choice(notes);n=int(3.5*SR);tn=np.arange(n)/SR
    x=(np.sin(2*np.pi*f*tn)+.35*np.sin(2*np.pi*f*2.76*tn)*np.exp(-tn*6)+.2*np.sin(2*np.pi*f*5.4*tn)*np.exp(-tn*12))*np.exp(-tn/1.1)*np.minimum(tn/.004,1)
    put(bells,x,t,.05+.03*rng.random());t+=rng.uniform(3.2,7.5)
mus+=bells
mus=reverb(mus,3.0,.45)
# ---------- AMBIENCE / FOLEY ----------
amb=z();sfx=z();heart=z()
def gate(buf,x,t0,d,fade=.25):
    n=min(len(x),int(d*SR));x=x[:n].copy();f=int(fade*SR);x[:f]*=np.linspace(0,1,f);x[-f:]*=np.linspace(1,0,f);put(buf,x,t0)
def windbed(n,g):
    x=bp(noise(n),250,900,2);m=0.6+0.4*np.sin(2*np.pi*np.arange(n)/SR/5.3+rng.random()*6);return x*m*g
def crickets(n,g):
    t=np.arange(n)/SR;c=np.sin(2*np.pi*4300*t)*(np.sin(2*np.pi*13*t)>.2)*(np.sin(2*np.pi*.4*t)>-.3);return c*g
def tube(n,g):
    t=np.arange(n)/SR;h=sum(np.sin(2*np.pi*100*k*t)/k for k in range(1,7))*0.4;fl=(rng.random(n//2000+2)>.12).astype(float);fl=np.repeat(fl,2000)[:n];return (h*fl+hp(noise(n),3000)*.05*fl)*g
def fire(n,g):
    x=noise(n)*0;
    for _ in range(int(n/SR*18)):
        i=rng.integers(0,n-3000);k=rng.integers(300,2500);x[i:i+k]+=hp(noise(k),1500)*np.exp(-np.arange(k)/k*6)*rng.uniform(.3,1)
    return x*g+lp(noise(n),300)*g*.3
def beep(t0,f=1000,d=.09,g=.12):
    n=int(d*SR);tn=np.arange(n)/SR;put(sfx,np.sin(2*np.pi*f*tn)*np.minimum(tn/.003,1)*np.minimum((d-tn)/.01,1),t0,g)
def thump(buf,t0,g,f=55):
    n=int(.28*SR);tn=np.arange(n)/SR;put(buf,np.sin(2*np.pi*(f*(1+.9*np.exp(-tn*25)))*tn)*np.exp(-tn*14)*np.minimum(tn/.004,1),t0,g)
def step(t0,g=.18):
    n=int(.14*SR);tn=np.arange(n)/SR;put(sfx,lp(noise(n),500)*np.exp(-tn*40)+np.sin(2*np.pi*70*tn)*np.exp(-tn*30)*.8,t0,g)
def creak(t0,d=1.6,g=.10):
    n=int(d*SR);tn=np.arange(n)/SR;f=170+60*np.sin(2*np.pi*3*tn)+90*tn/d;ph=np.cumsum(f)/SR;x=lp(2*((ph)%1)-1,1500)*np.hanning(n)*(1+.5*noise(n)*.2);put(sfx,x,t0,g)
def scrape(t0,d,g=.1):
    n=int(d*SR);x=bp(noise(n),600,2500)*(0.5+0.5*np.sin(2*np.pi*3.1*np.arange(n)/SR));put(sfx,x*np.hanning(n),t0,g)
for s in TL:
    m=META[s['id']];bg=m['bg'];t0=s['t0'];d=s['d'];n=int((d+.5)*SR);note=m['note'].lower()
    if bg.startswith('B1') or bg.startswith('B2'):
        gate(amb,windbed(n,.5)+crickets(n,.025),t0-.25,d+.5)
    elif bg.startswith('B3'):
        gate(amb,lp(noise(n),180)*.25+np.sin(2*np.pi*60*np.arange(n)/SR)*.03,t0-.25,d+.5)
        if not any('ecg' in f for f in m['fx']) and not m['sc']:
            tb=t0+.2
            while tb<t0+d-.1:beep(tb);tb+=1.15 if 'speed' not in m['sus'].lower() else .8
        if any('ecg' in f for f in m['fx']):
            gate(sfx,np.sin(2*np.pi*1000*np.arange(n)/SR)*.10,t0,d+.4,.05)
    elif bg.startswith('B4'):
        gate(amb,tube(n,.07)+lp(noise(n),200)*.2,t0-.25,d+.5)
        if 'drip' in note or 'drag' in note:scrape(t0+.3,min(1.8,d-.4),.10)
    elif bg.startswith('B5'):
        gate(amb,fire(n,.25),t0-.25,d+.5)
    elif bg.startswith('B6'):
        gate(amb,lp(noise(n),220)*.18,t0-.25,d+.5)
        tc=t0
        while tc<t0+d:
            k=int(.02*SR);put(sfx,hp(noise(k),2500)*np.exp(-np.arange(k)/k*7),tc,.05);tc+=1.0
    if m['sus'] or ('breath' in note):
        tb=t0
        while tb<t0+d-.3:thump(heart,tb,.55);thump(heart,tb+.26,.38);tb+=0.95
    if re.search(r'walk|stride|run|race|chas',note) and not m['sc']:
        tb=t0+.1
        while tb<t0+d-.1:step(tb);tb+=.55 if 'run' not in note and 'race' not in note else .32
    if 'door' in note and not m['sc']:creak(t0+.2,min(1.6,d-.3))
# ---------- SCARES ----------
duck=np.ones(N)
for s in TL:
    if not s['sc']:continue
    t0=s['t0']
    # riser
    rd=2.6;n=int(rd*SR);tn=np.arange(n)/SR;prog=tn/rd
    r=bp(noise(n),300,3000,2)*0;nz=noise(n)
    # swept noise via time-varying lowpass blocks
    out=np.zeros(n);B=2205
    for i in range(0,n-B,B):
        c=200+3800*(i/n)**2;seg_=signal.sosfilt(signal.butter(2,[c*.7,c*1.3],'band',fs=SR,output='sos'),nz[i:i+B+1000])[:B];out[i:i+B]=seg_
    f1=180*(1+6*prog**2);f2=f1*1.4142;g=(prog**2.2)
    x=(out*1.6+np.sin(np.cumsum(f1)/SR*2*np.pi)*.45+np.sin(np.cumsum(f2)/SR*2*np.pi)*.35)*g*.55
    put(sfx,x,t0-rd-.3)
    # silence gap before hit
    a=int((t0-.3)*SR);b=int(t0*SR);duck[a:b]=0.0;j=max(0,int((t0-rd-.3)*SR));duck[j:a]*=np.linspace(1,.4,a-j)
    # impact
    n=int(2.2*SR);tn=np.arange(n)/SR
    boom=np.sin(2*np.pi*np.cumsum(30+110*np.exp(-tn*5))/SR)*np.exp(-tn*1.6)*1.4
    burst=lp(noise(n),7000)*np.exp(-tn*9)*1.2+hp(noise(n),1500)*np.exp(-tn*5)*.5
    scr=sum(np.sin(2*np.pi*np.cumsum(f*(1.0-.25*(1-np.exp(-tn*2))))/SR) for f in(880,932,1245,1319,1760))*np.exp(-tn*2.2)*.18
    put(sfx,boom+burst+scr,t0,1.0)
    i0=int(t0*SR);i1=min(N,int((t0+1.4)*SR));duck[i0:i1]*=np.linspace(.15,1,i1-i0)
# reverb on sfx impacts lightly
sfx=reverb(sfx,1.8,.22)
# ---------- VOICES ----------
voi=z()
def load(fn):
    p=subprocess.run(['ffmpeg','-v','error','-i','audio/'+fn,'-f','f32le','-ac','1','-ar',str(SR),'-'],capture_output=True);return np.frombuffer(p.stdout,dtype=np.float32).astype(float)
for s in TL:
    if s['af']:
        x=load(s['af']);x/=max(np.abs(x).max(),1e-6)
        if re.search(r'_Gauri_',s['af']):
            d=int(.16*SR);e=np.zeros(len(x)+d*3);e[:len(x)]=x;e[d:d+len(x)]+=.4*x;e[2*d:2*d+len(x)]+=.2*x;x=reverb(e,2.0,.35)
        put(voi,x*.9,s['t0']+.05)
env=lp(np.abs(voi),6,1);env=np.clip(env/ (np.percentile(env,98)+1e-6),0,1);vduck=1-.6*env
# ---------- MIX ----------
music=mus*duck*vduck*0.55;ambm=amb*duck*vduck*0.9;sf=sfx*1.0;hb=heart*duck*vduck*.7
L=voi+music+ambm+sf+hb;R=voi+np.roll(music,int(.012*SR))+np.roll(ambm,int(.008*SR))+sf+hb
st=np.stack([L,R],1);st=np.tanh(st*.9)/np.tanh(.9);st/=np.abs(st).max()/.93
import scipy.io.wavfile as w;w.write('chhat_mix.wav',SR,(st*32767).astype(np.int16));print('ok',T)
