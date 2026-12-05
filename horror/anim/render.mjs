// usage: node render.mjs page.html outdir w h [workers] [frames]
import {chromium} from 'playwright';import {serve} from './serve.mjs';import fs from 'fs';
const [,, page,outdir,w,h,workers='3',total='900']=process.argv;fs.mkdirSync(outdir,{recursive:true});
const s=await serve(process.cwd());const port=s.address().port;const N=+workers,T=+total;
async function work(k){
 const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
 const p=await b.newPage({viewport:{width:+w,height:+h}});p.on('pageerror',e=>console.log('ERR',e.message));
 await p.goto(`http://localhost:${port}/${page}`);await p.waitForFunction('window.__ready===true',null,{timeout:300000});
 for(let f=k;f<T;f+=N){const out=`${outdir}/f${String(f).padStart(4,'0')}.jpg`;if(fs.existsSync(out))continue;
  await p.evaluate(f=>window.renderFrame(f),f);
  const d=await p.evaluate(()=>document.querySelector('canvas').toDataURL('image/jpeg',0.95));fs.writeFileSync(out,Buffer.from(d.split(',')[1],'base64'));
  if(f%90===k)console.log('worker',k,'frame',f);}
 await b.close();}
await Promise.all([...Array(N).keys()].map(work));s.close();console.log('done');
