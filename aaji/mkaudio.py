import numpy as np
from scipy.signal import butter,lfilter
from scipy.io import wavfile
SR=44100;T=57.0;N=int(SR*T);rng=np.random.default_rng(7)
L=np.zeros(N);R=np.zeros(N)
def add(buf,x,t,g=1.0):
    i=int(t*SR);j=min(N,i+len(x))
    if i<N and j>i:buf[i:j]+=x[:j-i]*g
def tt(d):return np.arange(int(d*SR))/SR
def bp(x,lo,hi,o=2):b,a=butter(o,[lo/(SR/2),hi/(SR/2)],'band');return lfilter(b,a,x)
def lp(x,f,o=2):b,a=butter(o,f/(SR/2),'low');return lfilter(b,a,x)
def hp(x,f,o=2):b,a=butter(o,f/(SR/2),'high');return lfilter(b,a,x)
def fl(f,d,vib=5.0,vd=.004):  # soft flute
    t=tt(d);ph=2*np.pi*f*t+vd*f/vib*np.sin(2*np.pi*vib*t)*2*np.pi*0+ (vd*f*np.sin(2*np.pi*vib*t)/vib)*2*np.pi
    x=np.sin(ph)+.25*np.sin(2*ph)+.08*np.sin(3*ph)+.02*rng.standard_normal(len(t))
    env=np.minimum(1,t/.08)*np.exp(-t/(d*.9))*np.minimum(1,(d-t)/.15);return x*env
def pluck(f,d=1.2):
    n=int(SR/f);buf=rng.uniform(-1,1,n);out=np.zeros(int(d*SR))
    for i in range(len(out)):
        out[i]=buf[i%n];buf[i%n]=.5*(buf[i%n]+buf[(i+1)%n])*.996
    return lp(out,3500)
def pad(fs,d):
    t=tt(d);x=sum(np.sin(2*np.pi*f*t)+.3*np.sin(4*np.pi*f*t) for f in fs)/len(fs)
    return x*np.minimum(1,t/1.2)*np.minimum(1,(d-t)/1.5)
n={'C3':130.81,'D3':146.83,'E3':164.81,'G3':196,'A3':220,'C4':261.63,'D4':293.66,'E4':329.63,'G4':392,'A4':440,'C5':523.25,'D5':587.33,'E5':659.25}
chords=[['C3','E3','G3'],['A3','C4','E4'],['F3x','A3','C4'],['G3','D4','G4']]
n['F3x']=174.61
M=np.zeros(N)
# pad chords every 4s across the whole piece
t0=0;k=0
while t0<T-1:
    add(M,pad([n[c] for c in chords[k%4]],4.4),t0,.16);t0+=4;k+=1
# flute melody (pentatonic), sparse before 39s, fuller after
mel=[(1.0,'E4',2.2),(3.4,'G4',1.6),(5.2,'A4',2.4),(8.0,'G4',1.8),(10.2,'E4',2.4),(13.0,'D4',2.2),(15.5,'E4',2.4),(18.4,'G4',2.0),(21.0,'A4',2.6),(24.0,'G4',2.2),(26.8,'E4',2.4),(29.5,'D4',2.2),(32.0,'E4',2.6),(35.0,'G4',2.2),(37.5,'A4',1.5),
     (39.0,'C5',.8),(40.0,'A4',.8),(41.0,'G4',.8),(42.0,'E4',1.0),(43.5,'G4',.8),(44.5,'A4',.8),(45.5,'C5',1.2),(47.0,'D5',1.0),(48.2,'C5',1.0),(49.5,'A4',1.2),(51.0,'G4',1.6),(52.8,'A4',1.4),(54.4,'C5',2.6)]
for t,nn,d in mel:add(M,fl(n[nn],d),t,.22)
# guitar plucks, eighth notes 39->51 (tempo 96)
step=60/96/2;tp=39.0;i=0;pat=['C3','G3','E3','G3','A3','E4','C4','E4','F3x','A3','C4','A3','G3','D4','G3','D4']
while tp<51:
    add(M,pluck(n[pat[i%16]]),tp,.28);tp+=step;i+=1
# light beat: soft shaker + kick 39->51
tp=39.0;i=0
while tp<51:
    add(M,hp(rng.standard_normal(int(.05*SR)),6000)*np.exp(-tt(.05)*60),tp,.12 if i%2 else .07)
    if i%4==0:add(M,np.sin(2*np.pi*(60+60*np.exp(-tt(.25)*20))*tt(.25))*np.exp(-tt(.25)*14),tp,.35)
    tp+=step;i+=1
# resolve: low pluck chord at 51
for f in ['C3','G3','E4']:add(M,pluck(n[f],3.0),51.0,.3)
# fade music in/out
env=np.ones(N);env[:int(1.5*SR)]=np.linspace(0,1,int(1.5*SR));env[-int(2*SR):]=np.linspace(1,0,int(2*SR));M*=env
# ambience: soft breeze + occasional birds
br=lp(rng.standard_normal(N),500)*(.6+.4*np.sin(2*np.pi*np.arange(N)/SR/7))
A=br*.05
for tb in [2.5,9.4,13.8,25.2,30.0,38.0,52.8]:
    for k in range(3):
        d=.12;t=tt(d);f0=3200+rng.uniform(-300,300);x=np.sin(2*np.pi*(f0+800*np.sin(np.pi*t/d))*t)*np.sin(np.pi*t/d)
        add(A,x,tb+k*.18,.025)
# SFX
S=np.zeros(N)
def noise_env(d,lo,hi,env):return bp(rng.standard_normal(int(d*SR)),lo,hi)*env(tt(d))
# cloth wipe 2.3-3.9 (swish x4)
for k in range(4):add(S,noise_env(.35,800,4000,lambda t:np.sin(np.pi*t/.35)**2),2.3+k*.4,.35)
# soft blow 4.15, lock glint 4.5
add(S,noise_env(.5,500,2500,lambda t:np.sin(np.pi*t/.5)),4.15,.3)
def bell(f,d,g=1):t=tt(d);return (np.sin(2*np.pi*f*t)+.4*np.sin(2*np.pi*f*2.7*t))*np.exp(-t*7)*g
add(S,bell(2200,.9),4.5,.18)
# sneeze 5.4
t=tt(.22);add(S,(bp(rng.standard_normal(len(t)),1500,6000)*np.exp(-t*14)*.5+np.sin(2*np.pi*(900-900*t)*t)*np.exp(-t*12)*.2),5.4,1)
# lock click 6.05 + creak 6.2-7.3
add(S,bp(rng.standard_normal(int(.03*SR)),1500,5000)*np.exp(-tt(.03)*150),6.05,.5)
t=tt(1.1);f=180+120*np.sin(2*np.pi*3*t)+50*t;cr=(((np.cumsum(f)/SR)%1)*2-1)*.5;add(S,bp(cr,200,1200)*np.minimum(1,t/.1)*np.minimum(1,(1.1-t)/.2),6.2,.4)
# dust sparkle on open chest 7.2
add(S,bell(2600,1.0),7.3,.1)
# tea cups clink 12.4, 12.9
add(S,bell(3000,.5),12.4,.12);add(S,bell(3400,.5),12.7,.1)
# chulha crackle + bubble 17.0-20.7
t0=17.0
while t0<20.9:add(S,hp(rng.standard_normal(int(.01*SR)),2000)*np.exp(-tt(.01)*300),t0,rng.uniform(.04,.15));t0+=rng.uniform(.04,.16)
t0=17.0
while t0<20.9:
    d=.12;t=tt(d);add(S,np.sin(2*np.pi*(200+300*t/d)*t)*np.exp(-t*30),t0,.06);t0+=rng.uniform(.25,.7)
# ladle 18.9-20.8
for k in range(3):add(S,bp(rng.standard_normal(int(.3*SR)),300,1200)*np.sin(np.pi*tt(.3)/.3),18.9+k*.65,.12)
# jar clinks 21.6, 22.0, 22.3
for tj in [21.6,21.95,22.3]:add(S,bell(2800+tj*10,.4),tj,.12)
# breeze for 24-27 already in ambience; gameplay
add(S,noise_env(1.0,1500,6000,lambda t:np.sin(np.pi*t)),39.4,.25)  # water pour
add(S,bell(1800,.3),40.5,.12)  # sprout pop
t=tt(2.0);add(S,bp((((np.cumsum(120+40*np.sin(2*np.pi*2*t))/SR)%1)*2-1)*.5,150,900),41.0,.2)  # crank creak
for k in range(4):add(S,noise_env(.25,300,1500,lambda t:np.sin(np.pi*t/.25)),43.0+k*.45,.15)  # wooden press
t0=44.9
for k in range(6):
    t=tt(.1);add(S,np.sin(2*np.pi*(250+350*t/.1)*t)*np.exp(-t*25),t0+k*.1,.08)  # bubbles
t=tt(.12);add(S,(np.sin(2*np.pi*(700-500*t/.12)*t))*np.exp(-t*30),45.7,.45)  # jar pop
for k,f in enumerate([1200,1500,1800,2200]):add(S,bell(f,.6),46.2+k*.12,.15)  # coins
for k in range(6):add(S,bell(3500+k*200,.4),46.4+k*.08,.06)  # xp sparkle
add(S,bell(1760,1.2),47.6,.15)  # warm chime resolve
add(S,bell(2000,1.0),50.0,.1)   # recipe page chime
for k,f in enumerate([2093,2637,3136,4186]):add(S,bell(f,1.2),54.3+k*.18,.14)  # end card sparkle
# normalize groups, pan slightly, write
M=np.tanh(M);S=np.tanh(S*1.2)
L=M*.9+A+S;R=M*.9+A+S
st=np.stack([L,R],1);st/=max(1e-6,np.abs(st).max());st*=.8
wavfile.write('audio/mx_music_sfx.wav',SR,(st*32767).astype(np.int16));print('ok')
