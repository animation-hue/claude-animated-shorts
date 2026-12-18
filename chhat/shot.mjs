import {chromium} from 'playwright';import {serve} from './serve.mjs';
const [,, page, out, w='1200', h='600', ...rest]=process.argv;
const s=await serve(process.cwd());const port=s.address().port;
const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const p=await b.newPage({viewport:{width:+w,height:+h}});
p.on('console',m=>console.log('console:',m.text()));p.on('pageerror',e=>console.log('ERR',e.message));
await p.goto(`http://localhost:${port}/${page}`);await p.waitForTimeout(1500);
if(rest[0]) await p.evaluate(rest[0]);
await p.screenshot({path:out});await b.close();s.close();
