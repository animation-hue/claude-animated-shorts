import json,subprocess,os
TL=json.load(open('timeline.json'));total=sum(s['d'] for s in TL)
A='audio/';cmd=['ffmpeg','-y','-loglevel','error'];flt=[];lab=[];n=0
def add(src_args,filt,at):
    global n
    cmd.extend(src_args);flt.append(f'[{n}:a]{filt},adelay={int(at*1000)}|{int(at*1000)}[a{n}]');lab.append(f'[a{n}]');n+=1
# dark drone bed
add(['-f','lavfi','-t',str(total),'-i','sine=f=55:sample_rate=44100'],'volume=0.10,tremolo=f=0.15:d=0.5',0)
add(['-f','lavfi','-t',str(total),'-i','sine=f=82.4:sample_rate=44100'],'volume=0.05,tremolo=f=0.1:d=0.6',0)
add(['-f','lavfi','-t',str(total),'-i','anoisesrc=c=brown:a=0.5:sample_rate=44100'],'lowpass=f=400,volume=0.20',0)
for s in TL:
    if s['af']: add(['-i',A+s['af']],'aformat=sample_rates=44100:channel_layouts=stereo,volume=1.6',s['t0']+0.05)
    if s['sc']:
        add(['-f','lavfi','-t','1.4','-i','anoisesrc=c=white:a=0.9:sample_rate=44100'],'highpass=f=900,afade=t=out:st=0.05:d=0.9,volume=1.0',s['t0'])
        add(['-f','lavfi','-t','1.6','-i','sine=f=48:sample_rate=44100'],'afade=t=out:st=0.1:d=1.4,volume=3.0',s['t0'])
        add(['-f','lavfi','-t','0.6','-i','sine=f=1800:sample_rate=44100'],'afade=t=out:st=0:d=0.5,volume=0.5',s['t0'])
cmd+=['-filter_complex',';'.join(flt)+';'+''.join(lab)+f'amix=inputs={n}:duration=longest:normalize=0,alimiter=limit=0.95,atrim=0:{total}[out]','-map','[out]','-ar','44100','chhat_mix.wav']
subprocess.run(cmd,check=True);print('mix ok',total)
