/* Build every layout case with the real AI on a deployed StoreyBook, score each from its saved plan, and say what moved since the last run.
     node test/tools/layout-suite.mjs <site url> <out dir> [name ...]          (REF_MODEL=<model id> to choose the model)
   Cases: test/tools/layouts/<name>.json (layout-score.mjs says what each holds). "attach" files go with the request as a user attaches them.
   A case marked "optional" runs only when named. Each case is one request to the AI as test/tools/ref-ai.mjs sends it (the AI may make more than one
   call in that build); scoring is measured only and calls no AI.
   Writes <out dir>/<name>/…, <out dir>/scores.json and <out dir>/scores.md, as test/tools/ref-suite.mjs does. A previous scores.json in <out dir> is the
   baseline to compare with. Without a site (--score-only) it scores the plans already in <out dir>/<name>/plan.json and builds nothing. */
import fs from 'fs';import path from 'path';import {spawnSync} from 'child_process';import {fileURLToPath} from 'url';
import {devPage} from './plan-facts.mjs';import {scoreRun} from './layout-score.mjs';
const here=path.dirname(fileURLToPath(import.meta.url)),[,,site,out,...only]=process.argv;if(!site||!out){console.error('usage: layout-suite.mjs <site url | --score-only> <out dir> [name ...]');process.exit(2)}
const build=site!=='--score-only',dir0=path.join(here,'layouts');fs.mkdirSync(out,{recursive:true});
const names=fs.readdirSync(dir0).filter(f=>f.endsWith('.json')).map(f=>f.slice(0,-5)).filter(n=>{const s=JSON.parse(fs.readFileSync(path.join(dir0,n+'.json'),'utf8'));return only.length?only.includes(n):!s.optional});
const prevFile=path.join(out,'scores.json'),prev=fs.existsSync(prevFile)?JSON.parse(fs.readFileSync(prevFile,'utf8')):{},now={};
const {b,pg}=await devPage();
try{for(const n of names){const specFile=path.join(dir0,n+'.json'),spec=JSON.parse(fs.readFileSync(specFile,'utf8')),dir=path.join(out,n);
  if(build){fs.rmSync(dir,{recursive:true,force:true});const att=(spec.attach||[]).map(f=>path.resolve(dir0,f)),miss=att.filter(f=>!fs.existsSync(f));if(miss.length){console.error(n+': missing attachment '+miss.join(', '));continue}
    spawnSync('node',[path.join(here,'ref-ai.mjs'),site,dir,spec.request,...att],{stdio:['ignore','ignore','inherit'],timeout:900000,env:Object.assign({},process.env,spec.start_plan?{REF_PLAN:path.resolve(dir0,spec.start_plan)}:{})})}
  else fs.mkdirSync(dir,{recursive:true});
  try{now[n]=await scoreRun(pg,dir,specFile)}catch(e){now[n]={name:spec.name,kind:'layout',overall:null,grade:'no result',differences:[String(e.message||e).slice(0,120)]}}
  const s=now[n];console.log(`${s.name}: overall ${s.overall??'-'} (${s.grade})${(s.differences||[]).length?' · '+s.differences[0]:''}`)}}
finally{await b.close()}
const all=Object.assign({},prev,now),rows=Object.keys(all).sort().map(n=>{const s=all[n],p=prev[n],d=now[n]&&p&&s.overall!=null&&p.overall!=null?s.overall-p.overall:null;return `| ${s.name} | ${s.overall??'-'} | ${s.grade} | ${d==null?'':(d>0?'+':'')+d} | ${(s.differences||[]).slice(0,2).join('; ')} |`});
const sc=Object.values(all).filter(s=>s.overall!=null),mean=sc.length?Math.round(sc.reduce((a,s)=>a+s.overall,0)/sc.length):null;
const moved=Object.keys(now).filter(n=>prev[n]&&now[n].overall!=null&&prev[n].overall!=null&&Math.abs(now[n].overall-prev[n].overall)>5).map(n=>`${now[n].name} ${prev[n].overall} → ${now[n].overall}`);
const pm=Object.values(prev).filter(s=>s.overall!=null),pmean=pm.length?Math.round(pm.reduce((a,s)=>a+s.overall,0)/pm.length):null;
fs.writeFileSync(prevFile,JSON.stringify(all,null,1));
fs.writeFileSync(path.join(out,'scores.md'),`# Layout scores\n\nSite: ${build?site:'(scored only, nothing built)'}\nRun: ${new Date().toISOString()}\nCases scored: ${sc.length} · mean ${mean}${pmean!=null?' · previous mean '+pmean:''} · meets ${sc.filter(s=>s.overall>=80).length} · close ${sc.filter(s=>s.overall>=60&&s.overall<80).length} · not close ${sc.filter(s=>s.overall<60).length}\nMoved by more than 5 points: ${moved.length?moved.join(' · '):'none'}\n\n| Case | Overall | Grade | Change | Biggest differences |\n|---|---|---|---|---|\n${rows.join('\n')}\n`);
console.log(`layout mean ${mean} over ${sc.length}${pmean!=null?' (previous '+pmean+')':''} · moved: ${moved.length?moved.join(' · '):'none'} · scores in ${path.join(out,'scores.md')}`);
