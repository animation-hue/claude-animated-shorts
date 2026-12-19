import json,subprocess,os
from PIL import Image,ImageDraw,ImageFont,ImageFilter
B='/usr/share/fonts/truetype/liberation/LiberationSans-Bold.ttf'
TL={s['id']:s for s in json.load(open('../timeline.json'))}
CTA=4.9;FPS=24
shorts=[('short1_thaali',11,18,None,"Totke ki thaali par pair rakha... aur phir?"),
        ('short2_midnight',31,35,3.8,"Raat 12 baje, Chintu ne kya dekha?"),
        ('short3_gauri',63,67,None,"Tanu ke andar kaun hai?")]
def font(s):return ImageFont.truetype(B,s)
def center(d,txt,y,f,fill,W=1080,stroke=0,sf=(0,0,0)):
    w=d.textlength(txt,font=f);d.text(((W-w)/2,y),txt,font=f,fill=fill,stroke_width=stroke,stroke_fill=sf)
def wrap(d,txt,f,maxw):
    out=[];cur=''
    for w in txt.split():
        t=(cur+' '+w).strip()
        if d.textlength(t,font=f)>maxw:out.append(cur);cur=w
        else:cur=t
    out.append(cur);return out
def overlay(cap,fn):
    im=Image.new('RGBA',(1080,1920),(0,0,0,0));d=ImageDraw.Draw(im)
    d.rounded_rectangle((200,90,880,170),30,fill=(0,0,0,170));center(d,'CHHAT PAR 6 MURTIYAN',108,font(38),(255,217,138))
    f=font(60);lines=wrap(d,cap,f,940);y=1500
    for l in lines:center(d,l,y,f,(255,255,255),stroke=5);y+=80
    im.save(fn)
def card(fn):
    bg=Image.open('../frames/001/0060.jpg').convert('RGB').resize((1920,1080)).crop((420,0,1500,1080)).resize((1080,1080))
    im=Image.new('RGB',(1080,1920),(8,8,14));big=bg.resize((1920,1920)).crop((420,0,1500,1920)).filter(ImageFilter.GaussianBlur(14))
    im=Image.blend(im,big,.35);d=ImageDraw.Draw(im)
    center(d,'POORI KAHANI',360,font(96),(255,217,138),stroke=4);center(d,'DEKHNE KE LIYE',470,font(96),(255,217,138),stroke=4)
    d.rounded_rectangle((190,760,890,940),40,fill=(210,20,30));center(d,'SUBSCRIBE',800,font(92),(255,255,255))
    center(d,'Chhat par 6 Murtiyan',1040,font(64),(255,255,255),stroke=3);center(d,'Full video: link in description',1140,font(46),(210,210,220))
    center(d,'Like  |  Share  |  Follow',1420,font(50),(255,217,138))
    im.save(fn)
card('card.png')
for name,a,b,trim,cap in shorts:
    t0=TL[a]['t0'];t1=TL[b]['t0']+TL[b]['d'] if trim is None else TL[b]['t0']+trim
    lst=f'{name}.txt'
    with open(lst,'w') as f:
        for i in range(a,b+1):
            n=round(TL[i]['d']*FPS)
            if i==b and trim is not None:n=round(trim*FPS)
            for k in range(n):f.write(f"file '../frames/{i:03d}/{k:04d}.jpg'\nduration {1/FPS:.6f}\n")
    dur=t1-t0;overlay(cap,f'{name}_ov.png')
    subprocess.run(['ffmpeg','-y','-loglevel','error','-f','concat','-safe','0','-i',lst,'-i',f'{name}_ov.png','-ss',f'{t0}','-t',f'{dur}','-i','../chhat_mix.wav',
     '-filter_complex','[0:v]fps=24,split[a][b];[a]scale=1080:1920:force_original_aspect_ratio=increase,crop=1080:1920,boxblur=40:5,eq=brightness=-0.12[bg];[b]crop=1344:1080:288:0,scale=1080:868[fg];[bg][fg]overlay=0:(H-h)/2[m];[m][1:v]overlay=0:0,format=yuv420p[v];[2:a]afade=t=in:d=0.15,afade=t=out:st=%.2f:d=0.25[a]'%(dur-.25),
     '-map','[v]','-map','[a]','-c:v','libx264','-preset','veryfast','-crf','20','-r','24','-c:a','aac','-b:a','192k',f'{name}_c.mp4'],check=True)
    subprocess.run(['ffmpeg','-y','-loglevel','error','-loop','1','-framerate','24','-t',str(CTA),'-i','card.png','-i','cta_voice.mp3','-f','lavfi','-t',str(CTA),'-i','sine=f=55:sample_rate=44100',
     '-filter_complex',f'[0:v]fade=t=in:d=0.3,format=yuv420p[v];[1:a]adelay=350|350,aformat=sample_rates=44100:channel_layouts=stereo,volume=1.5[vo];[2:a]volume=0.12,aformat=channel_layouts=stereo,afade=t=out:st={CTA-0.8:.2f}:d=0.8[dr];[vo][dr]amix=inputs=2:duration=longest:normalize=0,atrim=0:{CTA}[a]',
     '-map','[v]','-map','[a]','-c:v','libx264','-preset','veryfast','-crf','20','-r','24','-c:a','aac','-b:a','192k',f'{name}_cta.mp4'],check=True)
    subprocess.run(['ffmpeg','-y','-loglevel','error','-i',f'{name}_c.mp4','-i',f'{name}_cta.mp4','-filter_complex','[0:v]setsar=1[v0];[1:v]setsar=1[v1];[v0][0:a][v1][1:a]concat=n=2:v=1:a=1[v][a]','-map','[v]','-map','[a]','-c:v','libx264','-preset','veryfast','-crf','20','-c:a','aac','-b:a','192k',f'{name}.mp4'],check=True)
    print(name,round(dur+CTA,1))
