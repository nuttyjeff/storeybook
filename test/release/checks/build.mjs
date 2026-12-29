/* layer 1: build integrity */
import {execSync,spawnSync} from 'child_process';import fs from 'fs';import path from 'path';import {createRequire} from 'module';import {createHash} from 'crypto';import {ROOT,OUT,appVersion,row} from '../lib.mjs';
import {cases as keepCases} from '../model/keep-plans.mjs';import {cases as homesCases} from '../../tools/homes-rules.mjs';import {cases as workInside} from '../../tools/work-inside-app.mjs';import {cases as homesApp} from '../../tools/homes-app.mjs';import {cases as kitDraw} from '../../tools/kit-draw-app.mjs';import {cases as kitMore} from '../../tools/kit-more-app.mjs';import {cases as kitSite} from '../../tools/kit-site-app.mjs';import {cases as kitReq} from '../../tools/kit-req-app.mjs';import {cases as kitNext} from '../../tools/kit-next-app.mjs';import {cases as kitLook} from '../../tools/kit-look-app.mjs';import {cases as kitWork} from '../../tools/kit-work-app.mjs';import {cases as kitLandApp} from '../../tools/kit-land-app.mjs';import {cases as kitInside} from '../../tools/kit-inside-app.mjs';import {cases as kitLooks} from '../../tools/kit-looks-app.mjs';import {cases as kitCases} from '../../tools/kit-score-cases.mjs';
import {cases as partsApp} from '../../tools/parts-app.mjs';import {cases as floorCases} from '../../tools/floors-keep.mjs';import {cases as readCases} from '../../tools/brief-reads.mjs';import {cases as linkedCases} from '../../tools/linked-ai.mjs';import {cases as finishCases} from '../../tools/finish-suite.mjs';import {cases as numCases} from '../../tools/numbers-sheets.mjs';import {cases as pathCases} from '../../tools/paths-join.mjs';import {cases as cableCases} from '../../tools/cable-suite.mjs';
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
  const kb=f=>fs.statSync(path.join(dep,f)).size/1024;const partF=fs.existsSync(path.join(dep,'parts'))?fs.readdirSync(path.join(dep,'parts')):[],partKB=Object.fromEntries(partF.map(f=>[f.split('.')[0],kb('parts/'+f)])),sizes={index:kb('index.html'),app:kb(app),three:kb('vendor/'+vendor.find(f=>/^three/.test(f)))};
  R.push(/* app budget: 480 → 520 KB on 11 Nov 2026 (the AI assistant), then 1 MB (1,024 KB) on 12 Nov 2026 (Programme, building generator, AI stacking advice), then 1,280 KB on 12 Dec 2026 (it stood at 1,017 KB after the discipline specialists and stepped massing). All set by Jeff. 1,280 → 1,408 KB on 21 Dec 2026 (owner: raise once for the rest of G3; load the AI code only when used before 1.5 MB) (DECISIONS.md, "App script size cap, again"): main stood at 1,277 KB and the AI's services commands (G3) add 9 KB. 1,408 KB → 5 MB (5,120 KB) on 21 Dec 2026 (owner, after 5.1.1 went live: "make the app code have a 5mb limit from now on").
    the app comes in a main script and a few parts since 27 Dec 2026, fetched when asked for or once the page is up (docs/parts.md)
    index budget: 120 → 128 KB on 26 Nov 2026 for the 5.0.0 release (5.0.0 sat at 119.9 KB), agreed with Jeff */row('b7','size budget: index ≤ 128 KB, app ≤ 5,120 KB, three ≤ 700 KB, each part of the app ≤ 1,024 KB',Object.values(partKB).every(v=>v<=1024)&&sizes.index<=128&&sizes.app<=5120&&sizes.three<=700,Object.fromEntries(Object.entries({...sizes,...partKB,three:sizes.three,'part three':partKB.three}).map(([k,v])=>[k,Math.round(v)+' KB']))));
  {const ids=Object.keys(createRequire(import.meta.url)('../../../src/parts.js').parts),v=JSON.parse((/window\.SB_VENDOR=(\{.*?\}\})/.exec(html)||[])[1]||'{}');
    R.push(row('b17','the parts of the app: each a file named by its content, in the page\'s list, kept for a year, allowed by the site\'s own rule for scripts; version.json names the app\'s script',ids.every(k=>{const f=(v.parts||{})[k]||'';return /^parts\/[a-z]+\.[0-9a-f]{8}\.js$/.test(f)&&fs.existsSync(path.join(dep,f))&&f.includes(createHash('sha1').update(fs.readFileSync(path.join(dep,f))).digest('hex').slice(0,8))})&&partF.length===ids.length&&v.app===app&&vj.app===app&&/\/parts\/\*\n\s+Cache-Control: public, max-age=31536000, immutable/.test(fs.readFileSync(path.join(dep,'_headers'),'utf8')),{parts:v.parts,app:[v.app,vj.app]}))}
  /* the book landing page (12 Dec 2026): its own hashed file, cached for a year, loaded by a small loader that comes before the app script and does not
     hold it up; index.html stays within its budget; the single file has none of it */
  {const land=files.find(f=>/^landing\.[0-9a-f]{8}\.js$/.test(f)),hd=fs.readFileSync(path.join(dep,'_headers'),'utf8'),iL=land?html.indexOf(land):-1,iA=html.indexOf(`<script defer src="${app}"`);
    const lsz=land?Math.round(fs.statSync(path.join(dep,land)).size/1024):0,body=land?fs.readFileSync(path.join(dep,land),'utf8'):'';
    R.push(row('b10','the book: landing.<hash>.js exists, index.html loads it before the app script (which stays deferred), it is cached for a year, index.html ≤ 128 KB',
      !!land&&iL>0&&iA>iL&&/\/landing\.\*\.js\n\s+Cache-Control: public, max-age=31536000, immutable/.test(hd)&&sizes.index<=128&&/storeybook\.openStraightAway/.test(html)&&/navigator\.webdriver/.test(html)&&body.includes('texElementSubImage2D'),
      {landing:land,landingKB:lsz,indexKB:Math.round(sizes.index*10)/10}))}
  const dev=fs.readFileSync(path.join(OUT,`StoreyBook v${ver}.html`),'utf8');
  R.push(row('b11','the single file has no book: no loader, no landing script',!/landing\.[0-9a-f]{8}\.js|sbbk|storeybook\.forceBook/.test(dev)));
  /* the pill look (24 Dec 2026): six corner sizes, named in head.html, the table in docs/corners.md. A size written out by hand is refused, or the twenty there were come back. Allowed besides the
     names: --rc, a container's corner, and --r-logo, 0, 50% (a circle), inherit (the size of what it stands in) and 3 px (a colour key of 11 px). Every file is read: the list of files not yet moved is gone (25 Dec 2026) */
  {const bad=[];
    const scan=(n,t)=>{for(const m of t.matchAll(/border-radius:([^;}"'`]*)/g)){const v=m[1].replace(/var\(--(r-(pill|sheet|l|tool|m|s|logo)|rc)\)/g,'0').replace(/!important/,'').trim().split(/\s+/);if(!v.every(x=>x==='0'||x==='50%'||x==='inherit'||x==='3px'))bad.push(n+' '+m[1])}};
    const hd=fs.readFileSync(path.join(ROOT,'head.html'),'utf8');scan('head.html',hd.slice(0,hd.indexOf('id="pdfjs-worker-src"')));
    for(const f of fs.readdirSync(path.join(ROOT,'src/app')))if(f.endsWith('.js'))scan(f,fs.readFileSync(path.join(ROOT,'src/app',f),'utf8'));
    R.push(row('b14','corners: only the six named sizes of docs/corners.md in the page and in every app file',!bad.length,[...new Set(bad)].slice(0,12).join(' · ')))}
  /* a plan and its copies: work is never lost to an older one. The app's own code in a model without a browser, so every order of events can be tried */
  try{for(const c of await keepCases())R.push(row('b-keep-'+c.id,c.name,c.ok,c.d))}catch(e){R.push(row('b-keep','the model of a plan and its copies runs',false,String(e&&e.message||e)))}
  /* the rules for homes reach nothing but homes (owner, 26 Dec 2026) */
  try{for(const c of homesCases())R.push(row('b-homes-'+c.id,c.name,c.ok,c.d))}catch(e){R.push(row('b-homes','the checks of the rules for homes run',false,String(e&&e.message||e)))}
  try{for(const c of await kitReq())R.push(row('b-kitreq-'+c.id,c.name,c.ok,c.d))}catch(e){R.push(row('b-kitreq','the checks of the requirements an AI hands over from a sales kit run',false,String(e&&e.message||e)))}
  try{for(const c of await kitLook())R.push(row('b-kitlook-'+c.id,c.name,c.ok,c.d))}catch(e){R.push(row('b-kitlook','the checks of the first view, the halves, fins, bays, metal and roofs of a block of homes run',false,String(e&&e.message||e)))}
  try{for(const c of await kitLandApp())R.push(row('b-kitland-'+c.id,c.name,c.ok,c.d))}catch(e){R.push(row('b-kitland','the checks of the garden, the backdrop, the arrival and the shade round a block of homes run',false,String(e&&e.message||e)))}
  try{for(const c of await kitNext())R.push(row('b-kitnext-'+c.id,c.name,c.ok,c.d))}catch(e){R.push(row('b-kitnext','the checks of the look in values, lobbies, rooms upstairs and on the roof run',false,String(e&&e.message||e)))}
  try{for(const c of await kitWork())R.push(row('b-kitwork-'+c.id,c.name,c.ok,c.d))}catch(e){R.push(row('b-kitwork','the checks of cars, cores and work on the drawn plan of a condominium run',false,String(e&&e.message||e)))}
  try{for(const c of await workInside())R.push(row('b-work-'+c.id,c.name,c.ok,c.d))}catch(e){R.push(row('b-work','the checks of the inside of offices and barracks run',false,String(e&&e.message||e)))}
  try{for(const c of await kitInside())R.push(row('b-inside-'+c.id,c.name,c.ok,c.d))}catch(e){R.push(row('b-inside','the checks of the inside of homes run',false,String(e&&e.message||e)))}
  try{for(const c of await kitLooks())R.push(row('b-looks-'+c.id,c.name,c.ok,c.d))}catch(e){R.push(row('b-looks','the checks of the look of homes run',false,String(e&&e.message||e)))}
  try{for(const c of await kitSite())R.push(row('b-kitsite-'+c.id,c.name,c.ok,c.d))}catch(e){R.push(row('b-kitsite','the checks of the ground and the look of a condominium run',false,String(e&&e.message||e)))}
  try{for(const c of await kitMore())R.push(row('b-kitmore-'+c.id,c.name,c.ok,c.d))}catch(e){R.push(row('b-kitmore','the checks of what a sales kit has beside its homes run',false,String(e&&e.message||e)))}
  try{for(const c of await kitDraw())R.push(row('b-kitdraw-'+c.id,c.name,c.ok,c.d))}catch(e){R.push(row('b-kitdraw','the checks of a condominium drawn from the form run',false,String(e&&e.message||e)))}
  try{for(const c of await homesApp())R.push(row('b-homeapp-'+c.id,c.name,c.ok,c.d))}catch(e){R.push(row('b-homeapp','the checks of homes in the app run',false,String(e&&e.message||e)))}
  /* the app is a main script and a few parts on the website (docs/parts.md, 27 Dec 2026) */try{for(const c of await partsApp())R.push(row('b-parts-'+c.id,c.name,c.ok,c.d))}catch(e){R.push(row('b-parts','the checks of the parts of the app run',false,String(e&&e.message||e)))}
  /* the marks a plan gets against a sales kit are the same every time, and no kit gets into this repository (26 Dec 2026) */
  try{for(const c of kitCases())R.push(row('b-kit-'+c.id,c.name,c.ok,c.d))}catch(e){R.push(row('b-kit','the checks of the kit scoring tool run',false,String(e&&e.message||e)))}
  /* numbers, schedules and exports that came out wrong once (26 Dec 2026), on the real app in node */
  try{for(const c of pathCases())R.push(row('b-path-'+c.id,c.name,c.ok,c.d))}catch(e){R.push(row('b-path','the checks of paths and paved areas run',false,String(e&&e.message||e)))}
  try{for(const c of cableCases())R.push(row('b-cable-'+c.id,c.name,c.ok,c.d))}catch(e){R.push(row('b-cable','the checks of the way a cable takes run',false,String(e&&e.message||e)))}
  try{for(const c of numCases())R.push(row('b-num-'+c.id,c.name,c.ok,c.d))}catch(e){R.push(row('b-num','the checks of numbers and exports run',false,String(e&&e.message||e)))}
    /* the list of floors changed: stairs, names, pins, the brief and a second window keep step (26 Dec 2026) */
  try{for(const c of floorCases())R.push(row('b-floors-'+c.id,c.name,c.ok,c.d))}catch(e){R.push(row('b-floors','the checks of the list of floors run',false,String(e&&e.message||e)))}
  try{for(const c of readCases())R.push(row('b-brief-'+c.id,c.name,c.ok,c.d))}catch(e){R.push(row('b-brief','the checks of what is read from a brief run',false,String(e&&e.message||e)))}
  /* whole jobs as a person's own AI does them, through the connector's server and the tab, with no AI */try{for(const c of await linkedCases())R.push(row('b-ai-'+c.id,c.name,c.ok,c.d))}catch(e){R.push(row('b-ai','the checks of a linked AI at work run',false,String(e&&e.message||e)))}
  /* is it finished: faults planted in a finished building, each named and cured */try{for(const c of await finishCases())R.push(row('b-fin-'+c.id,c.name,c.ok,c.d))}catch(e){R.push(row('b-fin','the checks of an honest finish run',false,String(e&&e.message||e)))}
  /* a check file with a slip in it was only named as "could not be loaded" deep in a long run, and its checks went unrun for a night (26 Dec 2026) */
  const slips=['test/release/checks','test/release/checks/smoke','test/release/checks/matrix','test/release/model','test/tools'].flatMap(d=>fs.existsSync(path.join(ROOT,d))?fs.readdirSync(path.join(ROOT,d)).filter(f=>f.endsWith('.mjs')).map(f=>d+'/'+f):[]).filter(f=>spawnSync(process.execPath,['--check',path.join(ROOT,f)],{stdio:'pipe'}).status!==0);
  R.push(row('b15','every check file and test tool can be read by Node',!slips.length,slips.join(', ')));
  R.push(row('b8','single file keeps the watermark and the version',dev.includes('Designed by Jeff Ying, BI')&&dev.includes(`APP_VERSION='${ver}'`)));
  R.push(row('b9','single file starts with the doctype and charset',/^<!doctype html>/i.test(dev)&&dev.includes('charset="utf-8"')));
  /* all files of the app share one scope: of two functions with one name the later one silently takes the place of the other. Two branches had each named one aicFinish, and the whole design review of a linked AI was dead (27 Dec 2026) */
  {const at=new Map(),dir=path.join(ROOT,'src/app');fs.readdirSync(dir).filter(f=>/\.js$/.test(f)).sort().forEach(f=>fs.readFileSync(path.join(dir,f),'utf8').split('\n').forEach((l,i)=>{const m=/^(?:async )?function\*? ?([\w$]+)/.exec(l);if(m)at.set(m[1],(at.get(m[1])||[]).concat(`${f}:${i+1}`))}));const two=[...at].filter(([,L])=>L.length>1);
    R.push(row('b16','no two functions of the app have the same name',at.size>1000&&!two.length,two.slice(0,10)))}
  /* the gate's own command line and its pictures (23 Dec 2026: "--help" ran the whole gate for nine minutes, and pictures went to a folder named "undefined") */
  {const run=(...a)=>spawnSync('node',[path.join(ROOT,'test/release/runner.mjs'),...a],{encoding:'utf8',timeout:20000}),bad=run('--only=build','--quik'),bare=run('build'),help=run('--help');
    R.push(row('b12','the runner refuses a flag it does not know, by name, and runs nothing; --help prints its options and runs nothing',bad.status===2&&/Not known: --quik/.test(bad.stderr)&&!bad.stdout&&bare.status===2&&help.status===0&&/--only=/.test(help.stdout)&&/--accept-visual/.test(help.stdout)&&!/RELEASE/.test(help.stdout),{bad:[bad.status,bad.stderr.slice(0,200)],bare:bare.status,help:help.status}));
    const odd=[],walk=d=>fs.readdirSync(d,{withFileTypes:true}).forEach(f=>{const p=path.join(d,f.name);if(f.isDirectory())return walk(p);if(/\.mjs$/.test(f.name))fs.readFileSync(p,'utf8').split('\n').forEach((l,i)=>{if(/process\.env\.SB_OUT\+['"`]|\$\{process\.env\.SB_OUT\}/.test(l)&&!/if\(process\.env\.SB_OUT\)/.test(l))odd.push(f.name+':'+(i+1))})});walk(path.join(ROOT,'test/release/checks'));
    R.push(row('b13','no check writes a picture to a folder named "undefined" when SB_OUT is not set',!odd.length&&!fs.existsSync(path.join(ROOT,'undefined')),odd))}
  return R}
