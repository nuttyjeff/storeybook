/* layer 1: build integrity */
import {execSync,spawnSync} from 'child_process';import fs from 'fs';import {createRequire} from 'module';import path from 'path';import {ROOT,OUT,TOOLS,appVersion,row} from '../lib.mjs';
import {cases as keepCases} from '../model/keep-plans.mjs';import {joinCases} from '../../tools/join-suite.mjs';import {structCases} from '../../tools/struct-suite.mjs';import {siteCases} from '../../tools/site-suite.mjs';import {hallCases} from '../../tools/halls-suite.mjs';import {cases as liftCases} from '../../tools/lifts-suite.mjs';import {cases as washCases} from '../../tools/toilets-suite.mjs';import {cases as occCases} from '../../tools/occ-suite.mjs';import {cases as homesCases} from '../../tools/homes-rules.mjs';import {cases as shellCases} from '../../tools/shell-suite.mjs';import {cases as floorCases} from '../../tools/floors-keep.mjs';import {cases as readCases} from '../../tools/brief-reads.mjs';import {cases as linkedCases} from '../../tools/linked-ai.mjs';import {cases as itselfCases} from '../../tools/floor-suite.mjs';import {cases as roomFloorCases} from '../../tools/room-floor-suite.mjs';import {cases as finishCases} from '../../tools/finish-suite.mjs';import {cases as campCases} from '../../tools/camp-suite.mjs';import {cases as numCases} from '../../tools/numbers-sheets.mjs';import {cases as ruleCases} from '../../tools/rules-suite.mjs';import {cases as pathCases} from '../../tools/paths-join.mjs';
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
  /* the pill look (24 Dec 2026): six corner sizes, named in head.html, the table in docs/corners.md. A size written out by hand is refused, or the twenty there were come back. Allowed besides the
     names: --rc, a container's corner, and --r-logo, 0, 50% (a circle), inherit (the size of what it stands in) and 3 px (a colour key of 11 px). Every file is read: the list of files not yet moved is gone (25 Dec 2026) */
  {const bad=[];
    const scan=(n,t)=>{for(const m of t.matchAll(/border-radius:([^;}"'`]*)/g)){const v=m[1].replace(/var\(--(r-(pill|sheet|l|tool|m|s|logo)|rc)\)/g,'0').replace(/!important/,'').trim().split(/\s+/);if(!v.every(x=>x==='0'||x==='50%'||x==='inherit'||x==='3px'))bad.push(n+' '+m[1])}};
    const hd=fs.readFileSync(path.join(ROOT,'head.html'),'utf8');scan('head.html',hd.slice(0,hd.indexOf('id="pdfjs-worker-src"')));
    for(const f of fs.readdirSync(path.join(ROOT,'src/app')))if(f.endsWith('.js'))scan(f,fs.readFileSync(path.join(ROOT,'src/app',f),'utf8'));
    R.push(row('b14','corners: only the six named sizes of docs/corners.md in the page and in every app file',!bad.length,[...new Set(bad)].slice(0,12).join(' · ')))}
  /* a plan and its copies: work is never lost to an older one. The app's own code in a model without a browser, so every order of events can be tried */
  try{for(const c of await keepCases())R.push(row('b-keep-'+c.id,c.name,c.ok,c.d))}catch(e){R.push(row('b-keep','the model of a plan and its copies runs',false,String(e&&e.message||e)))}
  /* the shell of a planned building, its sheets and how a large plan is kept (24 trial buildings, 26 Dec 2026) */
  try{for(const c of shellCases())R.push(row('b-shell-'+c.id,c.name,c.ok,c.d))}catch(e){R.push(row('b-shell','the checks of the building shell run',false,String(e&&e.message||e)))}
  /* beams by their span, heights, halls, stages and what stands in a room (24 buildings judged, 27 Dec 2026) */
  /* structure, core and fire protection of the 24 judged buildings */try{for(const c of await structCases())R.push(row('b-struct4-'+c.id,c.name,c.ok,c.d))}catch(e){R.push(row('b-struct4','structure, core and fire protection',false,String(e&&e.message||e)))}
  /* what went wrong only where the branches of 27 Dec 2026 met */try{for(const c of await joinCases())R.push(row('b-join-'+c.id,c.name,c.ok,c.d))}catch(e){R.push(row('b-join','the checks of the join run',false,String(e&&e.message||e)))}
  /* cars under a building, large doors, terraces, the faces of blocks, the report card (28 Dec 2026) */try{for(const c of await siteCases())R.push(row('b-site4-'+c.id,c.name,c.ok,c.d))}catch(e){R.push(row('b-site4','the checks of the ground of round four',false,String(e&&e.message||e)))}
  try{for(const c of hallCases())R.push(row('b-hall-'+c.id,c.name,c.ok,c.d))}catch(e){R.push(row('b-hall','the checks of structure and halls run',false,String(e&&e.message||e)))}
  /* numbers, schedules and exports that came out wrong once (26 Dec 2026), on the real app in node */
  /* fire protection, one staircase and paving in m2 */try{for(const c of await ruleCases())R.push(row('b-rule-'+c.id,c.name,c.ok,c.d))}catch(e){R.push(row('b-rule','the checks of the rules of 27 Dec 2026 run',false,String(e&&e.message||e)))}
  try{for(const c of pathCases())R.push(row('b-path-'+c.id,c.name,c.ok,c.d))}catch(e){R.push(row('b-path','the checks of paths and paved areas run',false,String(e&&e.message||e)))}
  try{for(const c of numCases())R.push(row('b-num-'+c.id,c.name,c.ok,c.d))}catch(e){R.push(row('b-num','the checks of numbers and exports run',false,String(e&&e.message||e)))}
  /* the rules for homes reach nothing but homes (owner, 26 Dec 2026) */
  /* the number of lifts, and rules ARC-48 and MEC-11 as brought up to date (27 Dec 2026) */
  try{for(const c of liftCases())R.push(row('b-lift-'+c.id,c.name,c.ok,c.d))}catch(e){R.push(row('b-lift','the checks of the lifts run',false,String(e&&e.message||e)))}
  /* how many people a room counts for: the app's figures against rules ARC-04 and ARC-48 as the rule file has them */
  try{for(const c of occCases())R.push(row('b-occ-'+c.id,c.name,c.ok,c.d))}catch(e){R.push(row('b-occ','the checks of how many people a room counts for run',false,String(e&&e.message||e)))}
  try{for(const c of homesCases())R.push(row('b-homes-'+c.id,c.name,c.ok,c.d))}catch(e){R.push(row('b-homes','the checks of the rules for homes run',false,String(e&&e.message||e)))}
  /* the list of floors changed: stairs, names, pins, the brief and a second window keep step (26 Dec 2026) */
  try{for(const c of floorCases())R.push(row('b-floors-'+c.id,c.name,c.ok,c.d))}catch(e){R.push(row('b-floors','the checks of the list of floors run',false,String(e&&e.message||e)))}
  try{for(const c of readCases())R.push(row('b-brief-'+c.id,c.name,c.ok,c.d))}catch(e){R.push(row('b-brief','the checks of what is read from a brief run',false,String(e&&e.message||e)))}
  /* the floor itself, from exact lists: street, lobby, what is left over, walls against a neighbour, the kitchen and its stores (468-arch-floor.js) */try{for(const c of await itselfCases())R.push(row('b-floor-'+c.id,c.name,c.ok,c.d))}catch(e){R.push(row('b-floor','the checks of the floor itself run',false,String(e&&e.message||e)))}
  /* no more floor than the rooms need, toilets by their fittings, rooms that open to one another (468-arch-less.js, 468-arch-near.js) */try{for(const c of await roomFloorCases())R.push(row('b-room-floor-'+c.id,c.name,c.ok,c.d))}catch(e){R.push(row('b-room-floor','the checks of the rooms on a floor run',false,String(e&&e.message||e)))}
  /* toilets and showers for the people on each floor (27 Dec 2026) */
  try{for(const c of washCases())R.push(row('b-wash-'+c.id,c.name,c.ok,c.d))}catch(e){R.push(row('b-wash','the checks of toilets and showers run',false,String(e&&e.message||e)))}
  /* whole jobs as a person's own AI does them, through the connector's server and the tab, with no AI */try{for(const c of await linkedCases())R.push(row('b-ai-'+c.id,c.name,c.ok,c.d))}catch(e){R.push(row('b-ai','the checks of a linked AI at work run',false,String(e&&e.message||e)))}
  /* several blocks on one site, and the ground round a building, as exact fields */try{for(const c of await campCases())R.push(row('b-site-'+c.id,c.name,c.ok,c.d))}catch(e){R.push(row('b-site','the checks of several blocks on one site run',false,String(e&&e.message||e)))}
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
