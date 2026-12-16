import {SCENES,VO,FPS} from './timeline.js';import {execSync} from 'child_process';import fs from 'fs';
const dir='/home/user/claude-animated-shorts/aaji';fs.mkdirSync(dir+'/video',{recursive:true});
const order=Object.keys(SCENES);let start=0;const info={};
for(const sc of order){const n=SCENES[sc].reduce((a,[,d])=>a+Math.round(d*FPS),0);const dur=n/FPS;info[sc]={start,dur,n};start+=dur;}
const only=process.argv[2];
for(const sc of order){if(only&&only!==sc)continue;const {start:s0,dur,n}=info[sc];
 // first frame number of this scene in its own folder is 0..n-1
 const vo=VO.filter(([,t])=>t>=s0-.01&&t<s0+dur).map(([f,t])=>[f,t-s0]);
 let cmd=`ffmpeg -y -loglevel error -framerate ${FPS} -i ${dir}/frames/${sc}/f%05d.jpg`;
 vo.forEach(([f])=>cmd+=` -i ${dir}/audio/${f}.mp3`);
 if(vo.length){const parts=vo.map(([f,t],i)=>`[${i+1}:a]adelay=${Math.round(t*1000)}|${Math.round(t*1000)},volume=1.0[a${i}]`).join(';');
  cmd+=` -filter_complex "${parts};${vo.map((_,i)=>`[a${i}]`).join('')}amix=inputs=${vo.length}:normalize=0,apad[aout]" -map 0:v -map "[aout]" -shortest`;}
 else cmd+=` -f lavfi -i anullsrc=r=44100:cl=mono -map 0:v -map ${1}:a -shortest`;
 cmd+=` -t ${dur} -c:v libx264 -pix_fmt yuv420p -crf 18 -preset medium -c:a aac -b:a 192k ${dir}/video/${sc}.mp4`;
 execSync(cmd,{stdio:'inherit'});console.log(sc,'->',dur.toFixed(2),'s, VO:',vo.map(v=>v[0].split('_')[0]+'@'+v[1].toFixed(1)).join(' '));}
console.log(JSON.stringify(info));
