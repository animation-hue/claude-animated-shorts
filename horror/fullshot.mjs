import {chromium} from 'playwright';
const [,, url, out] = process.argv;
const b = await chromium.launch(); const p = await b.newPage({viewport:{width:1920,height:1080}});
await p.goto('file:///home/user/claude-animated-shorts/horror/'+url); await p.waitForTimeout(1500);
await (await p.$('#c')).screenshot({path:out}); await b.close();
