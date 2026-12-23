/* The AI scorecard (owner, 22 Dec 2026: "the report shall show a score of the various categories and then an overall score ... this is how the AI
   will judge itself and improve upon"). One score per category, from the suites that measure it, and an overall score.
     node test/tools/scorecard.mjs ingest ref <ref-suite out dir or its scores.json>      buildings: facade and massing
     node test/tools/scorecard.mjs ingest svc <ref-suite out dir with svc-* cases>         services design cases
     node test/tools/scorecard.mjs ingest struct <ref-suite out dir with struct-* cases>   structure design cases
     node test/tools/scorecard.mjs ingest layout <layout-suite out dir or its scores.json>  space planning cases
     node test/tools/scorecard.mjs ingest spec <spec-suite out dir or its summary.json>    the discipline specialists (rules knowledge)
     node test/tools/scorecard.mjs ingest ux <ux-suite out dir or its scores.json>         ease of use: the journeys a new person takes (no AI)
     node test/tools/scorecard.mjs report                                                   prints the scorecard and writes docs/ai-scorecard.md
   Every ingest keeps the part's latest score, case count and date in test/tools/scorecard.json, and appends it to that file's history.
   A category's score is the mean of its parts that have a score; the overall is the weighted mean of the categories that have one (weights in
   scorecard.json, equal unless the owner sets them). A category with no part scored shows as not scored and is left out of the overall, and the
   report says so: the overall is never padded. The weakest category is named as the next run's first target. */
import fs from 'fs';import path from 'path';import {fileURLToPath} from 'url';
const here=path.dirname(fileURLToPath(import.meta.url)),ROOT=path.resolve(here,'../..'),/* SB_SCORECARD: another card and report, to try a suite's numbers without touching the owner's */DB=process.env.SB_SCORECARD?path.resolve(process.env.SB_SCORECARD):path.join(here,'scorecard.json'),MD=process.env.SB_SCORECARD?path.resolve(process.env.SB_SCORECARD).replace(/\.json$/,'.md'):path.join(ROOT,'docs','ai-scorecard.md');
const db=JSON.parse(fs.readFileSync(DB,'utf8'));
/* ease of use (22 Dec 2026): a category of its own, from the ux suite. Added here when the stored card does not have it yet */
if(!db.categories.some(c=>c.key==='ease'))db.categories.push({key:'ease',name:'Ease of use',parts:['ux'],gaps:['real fingers and real Safari','how fast a person reads, and taste','journeys with the real AI (the suite uses the app\u2019s own interview and planner)']});db.names=db.names||{};if(!db.names.ux)db.names.ux='journeys a new person takes, on desktop, laptop, iPad and phone';const[,,cmd,kind,src]=process.argv;
const today=()=>new Date(Date.now()+8*3600e3).toISOString().slice(0,10);
const read=(p,f)=>{const q=fs.existsSync(p)&&fs.statSync(p).isDirectory()?path.join(p,f):p;return JSON.parse(fs.readFileSync(q,'utf8'))};
const mean=a=>a.length?Math.round(10*a.reduce((s,x)=>s+x,0)/a.length)/10:null;
function put(part,score,cases,note){if(score==null)return;db.parts[part]=Object.assign(db.parts[part]||{},{score,cases,date:today(),note:note||''});db.history.push({part,score,cases,date:today()});console.log(`${part}: ${score} over ${cases}`)}
if(cmd==='ingest'){
  if(kind==='ref'){const s=read(src,'scores.json'),v=Object.entries(s).filter(([n,x])=>!/^(svc|struct)-/.test(n)&&x&&x.kind!=='services'&&x.judged!=null&&x.overall!=null);put('buildings',mean(v.map(([,x])=>x.overall)),v.length,'reference buildings, measured and judged against photos')}
  else if(kind==='svc'){const s=read(src,'scores.json'),v=Object.entries(s).filter(([n,x])=>/^svc-/.test(n)&&x&&x.overall!=null);put('services_design',mean(v.map(([,x])=>x.overall)),v.length,'services cases, measured by the app\u2019s own checks')}
  else if(kind==='struct'){const s=read(src,'scores.json'),v=Object.entries(s).filter(([n,x])=>/^struct-/.test(n)&&x&&x.overall!=null);put('structure_design',mean(v.map(([,x])=>x.overall)),v.length,'structure cases, measured by the app\u2019s own checks')}
  else if(kind==='layout'){const s=read(src,'scores.json'),v=Object.values(s).filter(x=>x&&x.overall!=null);put('layouts',mean(v.map(x=>x.overall)),v.length,'room layout cases')}
  else if(kind==='ux'){const s=read(src,'scores.json'),v=Object.values(s).filter(x=>x&&x.kind==='ease'&&x.score!=null),n=Object.values(s).filter(x=>x&&x.kind==='ease'&&x.score==null).length;put('ux',mean(v.map(x=>x.score)),v.length,`journeys and screens, measured with the real controls${n?`; ${n} could not be run and are not scored`:''}`)}
  else if(kind==='spec'){const s=read(src,'summary.json');for(const[d,S]of Object.entries(s.disciplines||{}))put('spec_'+d,S.on&&S.on.mean,S.cases,'specialist answers on its rules')}
  else{console.error('ingest what? ref | svc | struct | layout | spec | ux');process.exit(2)}
  fs.writeFileSync(DB,JSON.stringify(db,null,1)+'\n')}
else if(cmd!=='report'){console.error('usage: scorecard.mjs ingest <ref|svc|struct|layout|spec|ux> <dir> | report');process.exit(2)}
/* the report */
const rows=db.categories.map(c=>{const parts=c.parts.map(p=>({p,...(db.parts[p]||{})}));const got=parts.filter(x=>x.score!=null);
  return{...c,score:mean(got.map(x=>x.score)),parts,missing:c.gaps||[]}});
const scored=rows.filter(r=>r.score!=null),W=r=>(db.weights&&db.weights[r.key])||1,overall=scored.length?Math.round(10*scored.reduce((s,r)=>s+r.score*W(r),0)/scored.reduce((s,r)=>s+W(r),0))/10:null;
const last=db.history.length?db.history[db.history.length-1].date:'';
const prevOverall=db.overallHistory&&db.overallHistory.length?db.overallHistory[db.overallHistory.length-1]:null;
if(cmd==='ingest'){db.overallHistory=(db.overallHistory||[]).concat([{date:today(),overall}]);fs.writeFileSync(DB,JSON.stringify(db,null,1)+'\n')}
const weakest=scored.slice().sort((a,b)=>a.score-b.score)[0];
const L=['# AI scorecard','',`Updated ${last}. Each category is scored by the real AI on the preview site with the suites named under it, except ease of use, which is measured in the dev build with the real controls and no AI; the overall is the mean of the categories that have a score${db.weights&&Object.keys(db.weights).length?' (weighted)':' (equal weights)'}.`,'',
  `**Overall: ${overall==null?'not scored':overall+' / 100'}**${prevOverall&&prevOverall.overall!=null&&cmd==='report'?` (last recorded ${prevOverall.overall} on ${prevOverall.date})`:''} · ${scored.length} of ${rows.length} categories scored`,'',
  '| Category | Score | Made of | Not measured yet |','|---|---|---|---|',
  ...rows.map(r=>`| ${r.name} | ${r.score==null?'not scored':r.score} | ${r.parts.map(x=>`${db.names[x.p]||x.p} ${x.score==null?'(not run)':x.score+' ('+x.cases+' cases, '+x.date+')'}`).join('; ')} | ${r.missing.join('; ')||'-'} |`),'',
  weakest?`**Weakest category: ${weakest.name} (${weakest.score}).** The next AI run works on it first.`:'',''];
fs.writeFileSync(MD,L.join('\n'));console.log(L.join('\n'));
