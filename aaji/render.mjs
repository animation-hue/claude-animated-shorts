import {chromium} from '/opt/node22/lib/node_modules/playwright/index.mjs';import {serve} from '/home/user/claude-animated-shorts/horror/anim/serve.mjs';import fs from 'fs';
import {SCENES,FPS} from './timeline.js';
const [scene,wk='1',w='0',lim='0']=process.argv.slice(2);const NW=+wk,WI=+w;
const jobs=[];let g=0;for(const [id,d,ex] of SCENES[scene]){const n=Math.round(d*FPS);for(let k=0;k<n;k++)jobs.push({id,d,ex,k,n,g:g+k});g+=n;}
const mine=jobs.filter((_,i)=>Math.floor(i*NW/jobs.length)===WI).slice(0,+lim||1e9);
const dir=`/home/user/claude-animated-shorts/aaji/frames/${scene}`;fs.mkdirSync(dir,{recursive:true});
const s=await serve('/home/user/claude-animated-shorts');const port=s.address().port;
const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const p=await b.newPage({viewport:{width:1920,height:1080}});p.on('pageerror',e=>console.log('ERR',e.message));
await p.goto(`http://localhost:${port}/aaji/anim.html`);await p.waitForFunction('window.__ready===true',null,{timeout:120000});
let cur=null;const t0=Date.now();let c=0;
for(const j of mine){if(cur!==j.id){await p.evaluate(([id,d,ex])=>window.setup(id,d,ex),[j.id,j.d,j.ex||null]);cur=j.id;}
 const data=await p.evaluate(t=>{window.frame(t);return window.frameData(.9);},j.k/FPS);
 fs.writeFileSync(`${dir}/f${String(j.g).padStart(5,'0')}.jpg`,Buffer.from(data.split(',')[1],'base64'));c++;if(c%20==0)console.log(WI,c,'/',mine.length,((Date.now()-t0)/1000/c).toFixed(2)+'s/frame');}
console.log('done',scene,WI,mine.length);await b.close();s.close();
