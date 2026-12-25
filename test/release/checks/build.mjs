/* layer 1: build integrity */
import {execSync,spawnSync} from 'child_process';import fs from 'fs';import {createRequire} from 'module';import path from 'path';import {ROOT,OUT,TOOLS,appVersion,row} from '../lib.mjs';
export const name='build';
export async function run(){
  const R=[];const ver=appVersion();
  let devOk=false,webOk=false,err='';
  try{execSync('node build.js',{cwd:ROOT,stdio:'pipe'});devOk=true;execSync('node build.js --web --nozip',{cwd:ROOT,stdio:'pipe'});webOk=true}catch(e){err=String(e.stderr||e.message).slice(0,300)}
  R.push(row('b1','dev build writes the single file',devOk&&fs.existsSync(path.join(OUT,`StoreyBook v${ver}.html`)),err));
  R.push(row('b2','web build completes (no dev-only leak)',webOk,err));
  if(!webOk)return R;
  const dep=path.join(ROOT,'deploy');const files=fs.readdirSync(dep);
  const app=files.find(f=>/^app\.[0-9a-f]{8}\.js$/.test(f));const vendor=fs.existsSync(path.join(dep,'vendor'))?fs.readdirSync(path.join(dep,'vendor')):[];
  R.push(row('b3','deploy has index, hashed app, three, pdf, worker, icons, manifest, headers',!!app&&vendor.some(f=>/^three\./.test(f))&&vendor.some(f=>/^pdf\.[0-9a-f]+\.js$/.test(f))&&vendor.some(f=>/^pdf\.worker\./.test(f))&&['index.html','manifest.webmanifest','_headers','version.json','robots.txt'].every(f=>files.includes(f))&&[180,192,512].every(s=>fs.existsSync(path.join(dep,'icons',`icon-${s}.png`))),files.join(' ')));
  const vj=JSON.parse(fs.readFileSync(path.join(dep,'version.json'),'utf8'));R.push(row('b4','version.json matches APP_VERSION',vj.v===ver,vj.v+' vs '+ver));
  const html=fs.readFileSync(path.join(dep,'index.html'),'utf8');
  R.push(row('b5','index.html is blank: no sample, no debug hook, no Master name',!/m-sample|osp-debug|loadSample|Master/.test(html)));
  R.push(row('b6','index.html references the hashed app and vendor files it ships',html.includes(app)&&vendor.every(f=>html.includes('vendor/'+f))));
  const kb=f=>fs.statSync(path.join(dep,f)).size/1024;const sizes={index:kb('index.html'),app:kb(app),three:kb('vendor/'+vendor.find(f=>/^three/.test(f)))};
  R.push(/* app budget: 480 → 520 KB on 11 Nov 2026 (the AI assistant), then 1 MB (1,024 KB) on 12 Nov 2026 (Programme, building generator, AI stacking advice), then 1,280 KB on 12 Dec 2026 (it stood at 1,017 KB after the discipline specialists and stepped massing). All set by Jeff. 1,280 → 1,408 KB on 21 Dec 2026 (owner: raise once for the rest of G3; load the AI code only when used before 1.5 MB) (DECISIONS.md, "App script size cap, again"): main stood at 1,277 KB and the AI's services commands (G3) add 9 KB. 1,408 KB → 5 MB (5,120 KB) on 21 Dec 2026 (owner, after 5.1.1 went live: "make the app code have a 5mb limit from now on").
    index budget: 120 → 128 KB on 26 Nov 2026 for the 5.0.0 release (5.0.0 sat at 119.9 KB), agreed with Jeff */row('b7','size budget: index ≤ 128 KB, app ≤ 5,120 KB, three ≤ 700 KB',sizes.index<=128&&sizes.app<=5120&&sizes.three<=700,Object.fromEntries(Object.entries(sizes).map(([k,v])=>[k,Math.round(v)+' KB']))));
  /* the book landing page (12 Dec 2026): its own hashed file, cached for a year, loaded by a small loader that comes before the app script and does not
     hold it up; index.html stays within its budget; the single file has none of it */
  {const land=files.find(f=>/^landing\.[0-9a-f]{8}\.js$/.test(f)),hd=fs.readFileSync(path.join(dep,'_headers'),'utf8'),iL=land?html.indexOf(land):-1,iA=html.indexOf(`<script defer src="${app}"`);
    const lsz=land?Math.round(fs.statSync(path.join(dep,land)).size/1024):0,body=land?fs.readFileSync(path.join(dep,land),'utf8'):'';
    R.push(row('b10','the book: landing.<hash>.js exists, index.html loads it before the app script (which stays deferred), it is cached for a year, index.html ≤ 128 KB',
      !!land&&iL>0&&iA>iL&&/\/landing\.\*\.js\n\s+Cache-Control: public, max-age=31536000, immutable/.test(hd)&&sizes.index<=128&&/storeybook\.openStraightAway/.test(html)&&/navigator\.webdriver/.test(html)&&body.includes('texElementSubImage2D'),
      {landing:land,landingKB:lsz,indexKB:Math.round(sizes.index*10)/10}))}
  const dev=fs.readFileSync(path.join(OUT,`StoreyBook v${ver}.html`),'utf8');
  R.push(row('b11','the single file has no book: no loader, no landing script',!/landing\.[0-9a-f]{8}\.js|sbbk|storeybook\.forceBook/.test(dev)));
  /* the pill look (24 Dec 2026): five corner sizes, named in head.html. A size written out by hand is refused, or the twenty there were come back. Allowed besides the
     names: 0, 50% (a circle), inherit (the size of what it stands in) and up to 4 px (a colour key of 11 px). Not yet moved to the names: the assistant's own window and files other work holds, listed here;
     take a file off the list when it is done, never add one */
  {const later=/^(480-interview|482-|540-|572-|577-|58[0-2]-|292-|294-|295-|296-|345-|695-|45[3-7]-|463-|467-|469-|480-walk|390-sketchup|260-inspector)/,bad=[];
    const scan=(n,t)=>{for(const m of t.matchAll(/border-radius:([^;}"'`]*)/g)){const v=m[1].replace(/var\(--r-(pill|sheet|l|m|s)\)/g,'0').replace(/!important/,'').trim().split(/\s+/);if(!v.every(x=>x==='0'||x==='50%'||x==='inherit'||(/^\d+px$/.test(x)&&parseInt(x)<=4)))bad.push(n+' '+m[1])}};
    const hd=fs.readFileSync(path.join(ROOT,'head.html'),'utf8');scan('head.html',hd.slice(0,hd.indexOf('id="pdfjs-worker-src"')));
    for(const f of fs.readdirSync(path.join(ROOT,'src/app')))if(f.endsWith('.js')&&!later.test(f))scan(f,fs.readFileSync(path.join(ROOT,'src/app',f),'utf8'));
    R.push(row('b14','corners: only the five named sizes (24 Dec 2026 pill look) in the page and in every app file that has moved to them',!bad.length,[...new Set(bad)].slice(0,12).join(' · ')))}
  /* the app files are joined into one script, where a second function of the same name silently takes the place of the first (24 Dec 2026: one for a design run took the place of the site's quantities) */
  /* a parser reads the joined files as one module, where a second one of a name is an error: so it sees every function wherever it stands in its line, and passes one inside a block or a comment (25 Dec 2026: a pattern over the lines missed 22, planJSON among them) */
  {const F=fs.readdirSync(path.join(ROOT,'src/app')).filter(f=>f.endsWith('.js')).sort().map(f=>[f,fs.readFileSync(path.join(ROOT,'src/app',f),'utf8')]),es=createRequire(path.join(TOOLS,'x.js'))('esbuild');
    const two=async L=>{let at=1;const from=L.map(([f,t])=>{const a=at;at+=t.split('\n').length;return[a,f]}),who=n=>from.filter(x=>x[0]<=n).pop()[1];try{await es.transform(L.map(x=>x[1]).join('\n')+'\nexport{};',{loader:'js',format:'esm',logLevel:'silent'});return[]}catch(e){return(e.errors||[{text:String(e)}]).map(q=>q.text+(q.location?' in '+who(q.location.line):''))}};
    const now=await two(F),sees=await two([...F,['zz.js','/* x */function planJSON(){return 1}']]),lets=await two([...F,['zz.js','{\nfunction planJSON(){return 1}\n}\n/*\nfunction planJSON(){}\n*/']]);
    R.push(row('b20','no two app files define a function of the same name (and the check itself finds one that does not start its line, and passes one in a block or a comment)',F.length>100&&!now.length&&sees.length===1&&/planJSON.* in zz\.js/.test(sees[0])&&!lets.length,{now:now.slice(0,8),sees,lets}))}
  R.push(row('b8','single file keeps the watermark and the version',dev.includes('Designed by Jeff Ying, BI')&&dev.includes(`APP_VERSION='${ver}'`)));
  R.push(row('b9','single file starts with the doctype and charset',/^<!doctype html>/i.test(dev)&&dev.includes('charset="utf-8"')));
  /* the gate's own command line and its pictures (23 Dec 2026: "--help" ran the whole gate for nine minutes, and pictures went to a folder named "undefined") */
  {const run=(...a)=>spawnSync('node',[path.join(ROOT,'test/release/runner.mjs'),...a],{encoding:'utf8',timeout:20000}),bad=run('--only=build','--quik'),bare=run('build'),help=run('--help');
    R.push(row('b12','the runner refuses a flag it does not know, by name, and runs nothing; --help prints its options and runs nothing',bad.status===2&&/Not known: --quik/.test(bad.stderr)&&!bad.stdout&&bare.status===2&&help.status===0&&/--only=/.test(help.stdout)&&/--accept-visual/.test(help.stdout)&&!/RELEASE/.test(help.stdout),{bad:[bad.status,bad.stderr.slice(0,200)],bare:bare.status,help:help.status}));
    const odd=[],walk=d=>fs.readdirSync(d,{withFileTypes:true}).forEach(f=>{const p=path.join(d,f.name);if(f.isDirectory())return walk(p);if(/\.mjs$/.test(f.name))fs.readFileSync(p,'utf8').split('\n').forEach((l,i)=>{if(/process\.env\.SB_OUT\+['"`]|\$\{process\.env\.SB_OUT\}/.test(l)&&!/if\(process\.env\.SB_OUT\)/.test(l))odd.push(f.name+':'+(i+1))})});walk(path.join(ROOT,'test/release/checks'));
    R.push(row('b13','no check writes a picture to a folder named "undefined" when SB_OUT is not set',!odd.length&&!fs.existsSync(path.join(ROOT,'undefined')),odd))}
  return R}
