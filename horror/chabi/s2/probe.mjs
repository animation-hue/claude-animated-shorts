import {chromium} from 'playwright';import {serve} from '../../anim/serve.mjs';import fs from 'fs';
const s=await serve(process.cwd());const port=s.address().port;
const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const p=await b.newPage({viewport:{width:960,height:540}});p.on('pageerror',e=>console.log('ERR',e.message));p.on('console',m=>{if(m.type()==='error')console.log('C',m.text())});
await p.goto(`http://localhost:${port}/horror/chabi/scene2.html`);await p.waitForFunction('window.__ready===true',null,{timeout:120000});
for(const f of process.argv.slice(2)){await p.evaluate(f=>window.renderFrame(f),+f);const d=await p.evaluate(()=>document.querySelector('canvas').toDataURL('image/jpeg',.85));fs.writeFileSync(`/tmp/p${f}.jpg`,Buffer.from(d.split(',')[1],'base64'));}
await b.close();s.close();
