import http from 'http';import fs from 'fs';import path from 'path';
export function serve(root,port=0){return new Promise(r=>{const s=http.createServer((q,res)=>{let p=decodeURIComponent(q.url.split('?')[0]);if(p==='/')p='/index.html';const f=path.join(root,p);
 if(!f.startsWith(root)||!fs.existsSync(f)){res.writeHead(404);return res.end();}
 const ext=path.extname(f);res.writeHead(200,{'content-type':{'.html':'text/html','.js':'text/javascript','.mjs':'text/javascript'}[ext]||'application/octet-stream'});fs.createReadStream(f).pipe(res);}).listen(port,()=>r(s));});}
