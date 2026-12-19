import {chromium} from 'playwright';import {serve} from './serve.mjs';import fs from 'fs';
const [,,a,b,trim='0']=process.argv;const TL=JSON.parse(fs.readFileSync('timeline.json'));const FPS=24;
const s=await serve(process.cwd());const port=s.address().port;const br=await chromium.launch();const p=await br.newPage({viewport:{width:1920,height:1080}});
p.on('pageerror',e=>console.log('ERR',e.message));await p.goto(`http://localhost:${port}/board.html?x=1`);await p.waitForTimeout(1500);
for(const sh of TL.filter(x=>x.id>=+a&&x.id<=+b)){let n=Math.round(sh.d*FPS);if(sh.id==+b&&+trim>0)n=Math.round(+trim*FPS);const dir=`frames_v/${String(sh.id).padStart(3,'0')}`;fs.mkdirSync(dir,{recursive:true});
 for(let k=0;k<n;k++){const d=await p.evaluate(([id,t,dd])=>window.frameV(id,t,dd),[sh.id,k/FPS,sh.d]);fs.writeFileSync(`${dir}/${String(k).padStart(4,'0')}.jpg`,Buffer.from(d,'base64'));}
 console.log('shot',sh.id);}
await br.close();s.close();
