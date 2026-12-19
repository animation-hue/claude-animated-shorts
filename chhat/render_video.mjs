import {chromium} from 'playwright';import {serve} from './serve.mjs';import fs from 'fs';
const [,,part='0',parts='1',fps='24']=process.argv;const TL=JSON.parse(fs.readFileSync('timeline.json'));
const mine=TL.filter((_,i)=>i%+parts==+part);
const s=await serve(process.cwd());const port=s.address().port;
const b=await chromium.launch();const p=await b.newPage({viewport:{width:1920,height:1080}});
p.on('pageerror',e=>console.log('ERR',e.message));
await p.goto(`http://localhost:${port}/board.html?x=1`);await p.waitForTimeout(1500);
fs.mkdirSync('frames',{recursive:true});
for(const sh of mine){const n=Math.round(sh.d*+fps);const dir=`frames/${String(sh.id).padStart(3,'0')}`;fs.mkdirSync(dir,{recursive:true});
 for(let k=0;k<n;k++){const f=`${dir}/${String(k).padStart(4,'0')}.jpg`;if(fs.existsSync(f))continue;
  const d=await p.evaluate(([id,t,dd])=>window.frame(id,t,dd),[sh.id,k/+fps,sh.d]);fs.writeFileSync(f,Buffer.from(d,'base64'));}
 console.log('shot',sh.id,'done');}
await b.close();s.close();
