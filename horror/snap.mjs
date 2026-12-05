import {chromium} from 'playwright';import {serve} from './serve.mjs';
const [,, page,out]=process.argv;
const s=await serve(process.cwd());const port=s.address().port;
const b=await chromium.launch();const p=await b.newPage({viewport:{width:1920,height:1080}});
p.on('pageerror',e=>console.log('ERR',e.message));p.on('console',m=>console.log('c:',m.text()));
await p.goto(`http://localhost:${port}/${page}`);await p.waitForFunction('window.__ready===true');
await p.locator('canvas').first().screenshot({path:out});await b.close();s.close();
