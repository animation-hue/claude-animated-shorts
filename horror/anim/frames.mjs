// usage: node frames.mjs page.html outdir w h f1,f2,f3...   (still frames for checking)
import {chromium} from 'playwright';import {serve} from './serve.mjs';import fs from 'fs';
const [,, page,outdir,w,h,fl]=process.argv;fs.mkdirSync(outdir,{recursive:true});
const s=await serve(process.cwd());const port=s.address().port;
const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const p=await b.newPage({viewport:{width:+w,height:+h}});
p.on('console',m=>console.log('console:',m.text()));p.on('pageerror',e=>console.log('ERR',e.message));
await p.goto(`http://localhost:${port}/${page}`);await p.waitForFunction('window.__ready===true',null,{timeout:120000});
for(const f of fl.split(',')){const t0=Date.now();await p.evaluate(f=>window.renderFrame(+f),f);
 const d=await p.evaluate(()=>document.querySelector('canvas').toDataURL('image/jpeg',0.92));fs.writeFileSync(`${outdir}/f${String(f).padStart(4,'0')}.jpg`,Buffer.from(d.split(',')[1],'base64'));console.log('frame',f,Date.now()-t0,'ms');}
await b.close();s.close();
