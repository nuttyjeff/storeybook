/* The app's cost estimate against published totals of real Singapore buildings. No AI: it builds each building's floor area in the built app, picks the approved rate range
   the case names (Schedule > Cost plan by element > Published range) and reads what the app gives.
     node test/tools/cost-estimate.mjs [<out dir>]        needs a dev build (node build.js) and playwright; writes <out dir>/summary.json
   HOW A CASE IS SCORED
     app        what the app gives for that area today: the published rate, or, once that is a year old, the rate adjusted by BCA's index (QS-I15)
     then       the published rate for that area, moved to the year of the published sum with BCA's tender price index as approved (QS-I07): x index of that year / index of the rate's quarter.
                Only this test moves a rate back to a past year; the app moves an old rate forward to the newest quarter
     error      the middle of that range against the published sum, per cent. Minus: the app is low
     score      100 less the size of the error, never under 0. inside says whether the published sum lies in the range at all
   WHAT IT DOES NOT SHOW. The published areas are gross floor area; a CFA rate on GFA comes out low, because CFA is larger and no approved rule gives the ratio. Contract sums
   can include design or leave out things the rates include. A few buildings are not a sample. Read the errors, not just the mean.
   A self-check runs first: every case's rate is in the approved rules, and every year is in the approved index. */
import fs from 'fs';import path from 'path';import {createRequire} from 'module';import {fileURLToPath,pathToFileURL} from 'url';
const ROOT=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../..'),reqT=createRequire(path.join(process.env.SB_TOOLS||path.join(ROOT,'node_modules'),'x.js'));
const {parseBlocks}=createRequire(import.meta.url)(path.join(ROOT,'src/rules-compact.js'));const {openApp}=await import(pathToFileURL(path.join(ROOT,'test/release/lib.mjs')).href);
const F=JSON.parse(fs.readFileSync(path.join(ROOT,'test/tools/refs/cost-totals.json'),'utf8')),out=process.argv[2];
const tb=parseBlocks(fs.readFileSync(path.join(ROOT,'docs/rules/quantity-surveying.md'),'utf8')).find(b=>b.id==='QS-I07'&&b.fields.Status==='In use'),TPI=new Map();if(!tb){console.error('QS-I07 is not in use: the index cannot be applied');process.exit(3)}
for(const r of tb.rows){const m=/^(\d{4}|\dQ ?\d{4})[^|]*\|\s*([\d.]+)/.exec(r);if(m)TPI.set(m[1].replace(/ /g,''),+m[2])}
{const m=/([\d.]+) for 1Q 2026/.exec(tb.fields.Rule);if(m&&!TPI.has('1Q2026'))TPI.set('1Q2026',+m[1])}
const {chromium}=reqT('playwright'),b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']}),res=[];let bad=0;
for(const c of F.cases){const pg=await openApp(b,{sample:false}),a=await pg.evaluate(c=>{const o=window.__osp;o.newTab(o.blankPlan());const side=Math.sqrt(c.gfa_m2/c.storeys)*1000,r=o.aiRun([{do:'room',name:'Floor',x:0,y:0,w:side,h:side},{do:'add_floor',total:c.storeys}]);o.cpSet('pub','',c.rate);const x=o.cpCalc();return{err:r.err,cfa:x.cfa,gfa:x.gfa,pub:x.pub}},c);await pg.ctx.close();
  const q=a.pub&&String(a.pub.when).replace(/ /g,''),i0=TPI.get(q),i1=TPI.get(String(c.year));if(!a.pub||!i0||!i1||a.err.length||Math.abs(a.gfa-c.gfa_m2)>c.gfa_m2*0.002){bad++;console.error(`${c.id}: ${!a.pub?'rate not in the approved rules':!i1||!i0?'no approved index for '+c.year+' or '+q:a.err.join()||'the drawn area is '+a.gfa}`);continue}
  /* the published area is GFA, so the CFA rate goes on that too and not on the drawn CFA, which depends on a plate shape this file made up */const O=a.pub.orig||a.pub,lo=O.lo*c.gfa_m2,hi=O.hi*c.gfa_m2,k=i1/i0,mid=(lo+hi)/2*k,e=100*(mid/c.published-1),M=v=>+(v/1e6).toFixed(1);
  res.push({id:c.id,name:c.name,rate:a.pub.id,when:a.pub.when,basis:a.pub.basis,gfa:c.gfa_m2,published_m:M(c.published),per_m2:Math.round(c.published/c.gfa_m2),app_m:[M(a.pub.low),M(a.pub.high)],adjusted_to:a.pub.adj?a.pub.adj.to:null,then_m:[M(lo*k),M(hi*k)],index:+k.toFixed(4),error:+e.toFixed(1),inside:c.published>=lo*k&&c.published<=hi*k,score:Math.max(0,Math.round(100-Math.abs(e))),url:c.url})}
await b.close();const mean=l=>l.length?l.reduce((x,y)=>x+y,0)/l.length:null,S={category:'cost',part:'design',at:new Date().toISOString(),n:res.length,mean:res.length?Math.round(mean(res.map(r=>r.score))):null,meanAbsError:res.length?+mean(res.map(r=>Math.abs(r.error))).toFixed(1):null,inside:res.filter(r=>r.inside).length,cases:res,not_counted:F.not_counted};
for(const r of res)console.log(`${r.id.padEnd(24)} published S$${r.published_m}m (S$${r.per_m2}/m2 GFA)  app today S$${r.app_m.join(' to ')}m  at its year S$${r.then_m.join(' to ')}m  error ${r.error>0?'+':''}${r.error}%  ${r.inside?'inside':'outside'}  score ${r.score}`);
console.log(`cost, design part: mean ${S.mean} over ${S.n} buildings; mean error ${S.meanAbsError}%; ${S.inside} of ${S.n} published sums inside the range; ${F.not_counted.length} looked at and not counted`);
if(out){fs.mkdirSync(out,{recursive:true});fs.writeFileSync(path.join(out,'summary.json'),JSON.stringify(S,null,1)+'\n')}process.exit(bad?3:0);
