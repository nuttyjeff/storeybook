/* Build every reference building with the real AI on a deployed StoreyBook, score each, and say what moved since the last run.
     node test/tools/ref-suite.mjs <site url> <out dir> [name ...]
   Specs: test/tools/refs/<name>.json (not cmpb-lookalike.json, which is a commands file). Photos: test/tools/refs/photos (credits in its ATTRIBUTION.md), or REF_PHOTOS=<dir>; with them the
   photos are attached to the build and the result is judged against them. Each building costs about four quick AI requests, plus one to judge.
   Writes <out dir>/<name>/…, <out dir>/scores.json and <out dir>/scores.md. A previous scores.json in <out dir> is the baseline to compare with. */
import fs from 'fs';import path from 'path';import {spawnSync} from 'child_process';import {fileURLToPath} from 'url';
const here=path.dirname(fileURLToPath(import.meta.url)),[,,site,out,...only]=process.argv;if(!site||!out){console.error('usage: ref-suite.mjs <site> <out dir> [name ...]');process.exit(2)}
fs.mkdirSync(out,{recursive:true});const refs=path.join(here,'refs'),names=fs.readdirSync(refs).filter(f=>f.endsWith('.json')).map(f=>f.slice(0,-5)).filter(n=>{try{return !!JSON.parse(fs.readFileSync(path.join(refs,n+'.json'),'utf8')).expect}catch(e){return false}}).filter(n=>!only.length||only.includes(n));
const prevFile=path.join(out,'scores.json'),prev=fs.existsSync(prevFile)?JSON.parse(fs.readFileSync(prevFile,'utf8')):{},now={};
for(const n of names){const spec=JSON.parse(fs.readFileSync(path.join(refs,n+'.json'),'utf8')),dir=path.join(out,n),P=process.env.REF_PHOTOS||path.join(refs,'photos'),photos=(spec.photos||[]).map(f=>path.join(P,f)).filter(f=>fs.existsSync(f));
  fs.rmSync(dir,{recursive:true,force:true});const ask=spec.request+(photos.length?' Use the attached photos as reference.':'');
  spawnSync('node',[path.join(here,'ref-ai.mjs'),site,dir,ask,...photos],{stdio:['ignore','ignore','inherit'],timeout:900000});
  const r=spawnSync('node',[path.join(here,'ref-score.mjs'),dir,path.join(refs,n+'.json'),site],{encoding:'utf8',timeout:300000});process.stdout.write(r.stdout||'');
  try{now[n]=JSON.parse(fs.readFileSync(path.join(dir,'score.json'),'utf8'))}catch(e){now[n]={name:spec.name,overall:null,grade:'no result'}}}
const all=Object.assign({},prev,now),rows=Object.keys(all).sort().map(n=>{const s=all[n],p=prev[n],d=now[n]&&p&&s.overall!=null&&p.overall!=null?s.overall-p.overall:null;return `| ${s.name} | ${s.overall??'-'} | ${s.grade} | ${s.measured??'-'} | ${s.judged??'-'} | ${d==null?'':(d>0?'+':'')+d} | ${(s.differences||[])[0]||(s.checks||[]).filter(c=>c.score<1).map(c=>c.what).slice(0,3).join(', ')} |`});
const scored=Object.values(all).filter(s=>s.judged!=null&&s.overall!=null),mean=scored.length?Math.round(scored.reduce((a,s)=>a+s.overall,0)/scored.length):null,mj=scored.length?Math.round(scored.reduce((a,s)=>a+s.judged,0)/scored.length):null,unj=Object.values(all).filter(s=>s.judged==null).length;
fs.writeFileSync(prevFile,JSON.stringify(all,null,1));
fs.writeFileSync(path.join(out,'scores.md'),`# Reference build scores\n\nSite: ${site}\nRun: ${new Date().toISOString()}\nJudged buildings: ${scored.length} · mean overall ${mean} · mean judged ${mj} · match ${scored.filter(s=>s.overall>=80).length} · close ${scored.filter(s=>s.overall>=60&&s.overall<80).length} · not close ${scored.filter(s=>s.overall<60).length}\nMeasured only (no photos to judge against, no grade): ${unj}\n\n| Building | Overall | Grade | Measured | Judged | Change | Biggest difference |\n|---|---|---|---|---|---|---|\n${rows.join('\n')}\n`);
console.log(`mean ${mean} (judged ${mj}) over ${scored.length} judged, ${unj} measured only · scores in ${path.join(out,'scores.md')}`);
