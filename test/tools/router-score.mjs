/* Score the specialist router aiDiscipline(q) (src/app/575-ai-specialist.js) against test/tools/refs/router.json.
     node test/tools/router-score.mjs              accuracy per label on the tuning cases and on the held-back cases; lists the tuning cases it gets wrong
     node test/tools/router-score.mjs --holdout    also lists the held-back cases it gets wrong (look only once tuning is finished)
   The 20 held-back cases are a fixed seeded draw over the case list, so which ones they are does not depend on anyone's choice; they are left out of tuning.
   The 'fresh' cases were written after the patterns were frozen and are reported with their misses; they are not for tuning either.
   No AI request: the router is word patterns. Exit 1 when a tuning case fails. */
import fs from 'fs';import path from 'path';import {fileURLToPath} from 'url';
const ROOT=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../..');
export function loadRouter(){const src=fs.readFileSync(path.join(ROOT,'src/app/575-ai-specialist.js'),'utf8'),m=/\/\*router:begin\*\/([\s\S]*?)\/\*router:end\*\//.exec(src);if(!m)throw new Error('router markers not found in 575-ai-specialist.js');return new Function(m[1]+'\nreturn aiDiscipline;')()}
export function split(cases,n=20,seed=20261212){let s=seed>>>0;const rnd=()=>{s=(s+0x6D2B79F5)>>>0;let t=s;t=Math.imul(t^(t>>>15),t|1);t^=t+Math.imul(t^(t>>>7),t|61);return((t^(t>>>14))>>>0)/4294967296};const idx=cases.map((_,i)=>i);for(let i=idx.length-1;i>0;i--){const j=Math.floor(rnd()*(i+1));[idx[i],idx[j]]=[idx[j],idx[i]]}const hold=new Set(idx.slice(0,n));return {tune:cases.filter((_,i)=>!hold.has(i)),hold:cases.filter((_,i)=>hold.has(i))}}
if(process.argv[1]&&path.resolve(process.argv[1])===fileURLToPath(import.meta.url)){
  const route=loadRouter(),{cases,fresh}=JSON.parse(fs.readFileSync(path.join(ROOT,'test/tools/refs/router.json'),'utf8')),{tune,hold}=split(cases);
  const score=(set,show)=>{const by={};let ok=0;const bad=[];for(const c of set){const got=route(c.q),L=String(c.label),b=by[L]||(by[L]={n:0,ok:0});b.n++;if(got===c.label){b.ok++;ok++}else bad.push(c)}
    console.log(`  all: ${ok}/${set.length} (${Math.round(100*ok/set.length)}%)  `+Object.entries(by).map(([k,v])=>`${k} ${v.ok}/${v.n}`).join(' · '));if(show)bad.forEach(c=>console.log(`    WRONG ${JSON.stringify(c.q)}: want ${c.label}, got ${route(c.q)}`));return bad.length};
  console.log(`tuning set (${tune.length} cases)`);const bt=score(tune,true);
  console.log(`held-back set (${hold.length} cases)`);score(hold,process.argv.includes('--holdout'));
  if(fresh&&fresh.length){console.log(`fresh set, written after the patterns were frozen (${fresh.length} cases)`);score(fresh,true)}
  /* the cost questions (22 Dec 2026): tuning cases, so a miss fails; their fresh set is reported only */
  const RC=JSON.parse(fs.readFileSync(path.join(ROOT,'test/tools/refs/router-cost.json'),'utf8'));console.log(`cost questions and near misses (${RC.cases.length} cases)`);const bc=score(RC.cases,true);
  if(RC.fresh.length){console.log(`cost questions written after the patterns were frozen (${RC.fresh.length} cases)`);score(RC.fresh,true)}
  /* every question the specialists are scored on (spec-suite.mjs): one that is not routed is answered by the plain assistant, which has no rules. A miss
     outside quantity surveying is reported; one inside it fails */let bq=0;console.log('the specialists\u2019 own scoring questions');
  for(const d of ['arch','elec','mech','cns','qs']){const n=score(JSON.parse(fs.readFileSync(path.join(ROOT,`test/tools/refs/spec-${d}.json`),'utf8')).cases.map(c=>({q:c.q,label:d})),true);if(d==='qs')bq=n}
  process.exit(bt||bc||bq?1:0)}
