import {chromium} from '/opt/node22/lib/node_modules/playwright/index.mjs';import {serve} from '/home/user/claude-animated-shorts/horror/anim/serve.mjs';
const modes=process.argv.slice(2);const s=await serve('/home/user/claude-animated-shorts');const port=s.address().port;
const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
for(const m of modes){const p=await b.newPage({viewport:{width:1400,height:900}});p.on('pageerror',e=>console.log('ERR',e.message));p.on('console',x=>{if(x.type()==='error')console.log('C',x.text())});
 await p.goto(`http://localhost:${port}/aaji/sheet.html?m=${m}`);await p.waitForFunction('window.__ready===true',null,{timeout:120000});await p.waitForTimeout(500);
 const d=await p.evaluate(()=>document.querySelector('canvas').toDataURL('image/png'));
 const cvH=await p.evaluate(()=>[document.querySelector('canvas').width,document.querySelector('canvas').height]);
 // composite overlay: screenshot full page
 await p.setViewportSize({width:cvH[0],height:cvH[1]});await p.waitForTimeout(300);await p.screenshot({path:`/home/user/claude-animated-shorts/aaji/s_${m}.png`,fullPage:true});console.log(m,'ok');await p.close();}
await b.close();s.close();
