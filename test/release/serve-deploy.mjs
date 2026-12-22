/* serves deploy/ on this machine the way Cloudflare Pages does, with the headers written in deploy/_headers (so the Content-Security-Policy is in force).
   opt.root: another folder; opt.throttle etc. are the browser's business */
import http from 'http';import fs from 'fs';import path from 'path';import {ROOT} from './lib.mjs';
const TYPES={'.html':'text/html; charset=utf-8','.js':'text/javascript','.json':'application/json','.webmanifest':'application/manifest+json','.png':'image/png','.webp':'image/webp','.woff2':'font/woff2','.txt':'text/plain; charset=utf-8','.css':'text/css'};
export function headerRules(text){const rules=[];for(const l of text.split('\n')){if(!l.trim())continue;if(/^\S/.test(l))rules.push({re:new RegExp('^'+l.trim().split('*').map(x=>x.replace(/[.+?^${}()|[\]\\]/g,'\\$&')).join('.*')+'$'),h:[]});
  else{const i=l.indexOf(':');rules.at(-1).h.push([l.slice(0,i).trim(),l.slice(i+1).trim()])}}return rules}
export async function serveDeploy({root=path.join(ROOT,'deploy')}={}){const rules=headerRules(fs.readFileSync(path.join(root,'_headers'),'utf8'));
  const s=http.createServer((q,r)=>{const u=decodeURIComponent(new URL(q.url,'http://x').pathname),f=path.join(root,path.normalize(u.endsWith('/')?u+'index.html':u));
    if(!f.startsWith(root)||!fs.existsSync(f)||fs.statSync(f).isDirectory()){r.statusCode=404;r.end();return}
    for(const x of rules)if(x.re.test(u))for(const [k,v] of x.h)r.setHeader(k,v);r.setHeader('content-type',TYPES[path.extname(f)]||'application/octet-stream');fs.createReadStream(f).pipe(r)});
  await new Promise(res=>s.listen(0,'127.0.0.1',res));return{url:'http://127.0.0.1:'+s.address().port,close:()=>{s.closeAllConnections&&s.closeAllConnections();s.close()}}}
