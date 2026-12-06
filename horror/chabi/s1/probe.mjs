import {chromium} from 'playwright';import {serve} from '../../serve.mjs';import fs from 'fs';
const frames=process.argv.slice(2).map(Number);
const s=await serve(process.cwd());const port=s.address().port;
const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});const p=await b.newPage({viewport:{width:1920,height:1080}});
p.on('pageerror',e=>console.log('ERR',e.message));p.on('console',m=>{if(!/GPU stall/.test(m.text()))console.log('c:',m.text())});
await p.goto(`http://localhost:${port}/horror/chabi/scene1.html`);await p.waitForFunction('window.__ready===true',null,{timeout:90000});
for(const f of frames){await p.evaluate(f=>window.renderFrame(f),f);const d=await p.evaluate(()=>document.querySelector('canvas').toDataURL('image/jpeg',.9));fs.writeFileSync('/tmp/t'+f+'.jpg',Buffer.from(d.split(',')[1],'base64'));}
await b.close();s.close();
