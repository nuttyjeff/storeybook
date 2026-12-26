/* Score the services an AI drew, from the saved plan alone: measured only, no photo judge (owner's rule: AI output is scored, not eyeballed).
     node test/tools/svc-score.mjs <run dir> <spec.json>        <run dir> holds plan.json as test/tools/ref-ai.mjs leaves it
     node test/tools/svc-score.mjs --self-test                  a clean plan and a faulty plan made through the AI's commands in the dev build: no AI
   The spec is test/tools/refs/svc-<name>.json: "request" (what a user types), "expect": {"services": {...}}:
     systems        ["sa","ra","spm|spb","dr"]  the systems the request asks for; "a|b" is met by either
     systems_min    n                           at least n different systems (for a request that names none)
     risers         true                        a multi-storey request: every floor with rooms has services, and each system drawn on two or more floors is fed by a riser
                                               of its system or by plant serving it on each of those floors (the app's SVC_PLANT list)
     cross          [["sa","ra"],["spm","spb"]] the request makes a run of the first group cross one of the second on plan: at least one such crossing is drawn
     weights        {check: points}             overrides the weights below
   Facts come from the app's own checks (plan-facts.mjs: the Checks tab's counts on every floor), so the score is the app's numbers:
     clashes 0 · headroom breaches 0 (rule ARC-51, 2.0 m) · open ends 0 · connected on plan only 0 · drainage falls within rule SVC-D18 (1:20 to 1:60)
     every service on a floor that has rooms.
   Each check scores 0 to 1. Clashes and headroom lose half for each fault, connected on plan only a fifth; open ends and falls are the share of
   run ends and drainage pipes that pass. A check that does not apply (falls with no drainage, risers on one
   floor) is left out and the rest are scaled to 100. No services drawn at all scores 0.
   Writes <run dir>/score.json in the shape ref-score.mjs writes, with grade "measured only". */
import fs from 'fs';import path from 'path';import {fileURLToPath} from 'url';import {devPage,loadPlan,svcFacts,makePlan} from './plan-facts.mjs';
const here=path.dirname(fileURLToPath(import.meta.url));
export const SVC_WEIGHTS={systems:20,clashes:15,headroom:15,open_ends:15,plan_only:5,falls:10,on_floors_with_rooms:5,risers:15,cross:10};
/* points off a check for each fault: a hard clash or a headroom breach is half the check; a run end on plan only a fifth */
const PER_FAULT={clashes:0.5,headroom:0.5,plan_only:0.2},FAM={spb:'spm',tr:'ct'},fam=s=>FAM[s]||s;
/* the plant that feeds each system, by library code: the app's SVC_PLANT (454-services-ends.js) */
const PLANT={AHU:['sa','ra','chw','dr'],PUMP:['spm','dw','chw'],TANK:['spm','dw'],SWB:['ct','tr'],DB:['ct','tr'],EXF:['ea'],ROUT:['ea']};

/* plan segments a-b and c-d cross (their interiors) */
const crosses=(a,b,c,d)=>{const o=(p,q,r)=>Math.sign((q[0]-p[0])*(r[1]-p[1])-(q[1]-p[1])*(r[0]-p[0]));return o(a,b,c)*o(a,b,d)<0&&o(c,d,a)*o(c,d,b)<0};

export function scoreSvc(F,spec){const E=(spec.expect||{}).services||{},W=Object.assign({},SVC_WEIGHTS,E.weights||{}),checks=[],add=(k,what,s,got,want)=>checks.push({key:k,what,score:Math.round(s*100)/100,got,want,weight:W[k]});
  const floors=F.floors,runs=floors.flatMap(f=>f.objs.filter(q=>q.run).map(q=>Object.assign({lid:f.lid},q))),risers=floors.flatMap(f=>f.objs.filter(q=>q.riser).map(q=>Object.assign({lid:f.lid},q))),devs=floors.flatMap(f=>f.objs.filter(q=>q.dev));
  const sysOf=q=>q.sys||'tr',drawn=new Set(runs.map(sysOf).concat(risers.map(sysOf))),n=c=>c.reduce((a,f)=>a+f.n,0),cnt=(k,s)=>Math.max(0,1-PER_FAULT[k]*s);
  const facts={runs:runs.length,risers:new Set(risers.map(r=>r.id)).size,devices:devs.length,systems:[...drawn].sort(),clashes:n(F.clash),headroom_breaches:n(F.head),open_ends:n(F.open),connected_on_plan_only:n(F.plan),falls_outside_rule:n(F.falls),
    floors:floors.length,floors_with_rooms:floors.filter(f=>f.objs.some(q=>q.t==='room')).length};
  if(!runs.length&&!risers.length){return{facts,checks:[{key:'none',what:'any services drawn',score:0,got:0,want:'runs',weight:100}],measured:0,examples:{}}}
  /* the systems asked for */
  const parts=[];if(E.systems&&E.systems.length){const met=E.systems.filter(a=>a.split('|').some(s=>drawn.has(s)));parts.push(met.length/E.systems.length);facts.systems_missing=E.systems.filter(a=>!met.includes(a))}
  if(E.systems_min)parts.push(Math.min(1,drawn.size/E.systems_min));
  if(parts.length)add('systems','systems the request asks for',parts.reduce((a,b)=>a+b,0)/parts.length,facts.systems,E.systems?E.systems.join(', ')+(E.systems_min?' · at least '+E.systems_min:''):'at least '+E.systems_min);
  add('clashes','services clashes (hard)',cnt('clashes',facts.clashes),facts.clashes,0);
  add('headroom','headroom breaches, rule ARC-51 (underside under 2.0 m)',cnt('headroom',facts.headroom_breaches),facts.headroom_breaches,0);
  add('open_ends','open ends (share of run ends that touch nothing)',Math.max(0,1-facts.open_ends/(2*Math.max(1,runs.length))),facts.open_ends,0);
  add('plan_only','connected on plan only',cnt('plan_only',facts.connected_on_plan_only),facts.connected_on_plan_only,0);
  {const nd=runs.filter(r=>r.sys==='dr').length;if(nd)add('falls','drainage pipes with a fall outside rule SVC-D18 (1:20 to 1:60), share of the drainage pipes',Math.max(0,1-facts.falls_outside_rule/nd),facts.falls_outside_rule,0)}
  /* every run and device on a floor that has rooms */
  {const all=floors.flatMap(f=>{const rooms=f.objs.some(q=>q.t==='room');return f.objs.filter(q=>q.run||q.dev).map(()=>rooms)}),ok=all.filter(Boolean).length;add('on_floors_with_rooms','services on a floor that has rooms',all.length?ok/all.length:1,`${ok} of ${all.length}`,'all')}
  /* a multi-storey request: every floor with rooms has services, and each system on two or more floors has a riser of its system */
  if(E.risers){const roomed=floors.filter(f=>f.objs.some(q=>q.t==='room')),served=roomed.filter(f=>f.objs.some(q=>q.run)),by=new Map();runs.forEach(r=>{const k=fam(sysOf(r));by.set(k,(by.get(k)||new Set()).add(r.lid))});
    /* fed: a riser of its system, or plant that serves it on every floor it is on (an AHU on each floor needs no air riser) */
    const plantOn=(lid,k)=>floors.find(f=>f.lid===lid).objs.some(q=>q.t==='item'&&(PLANT[q.code]||[]).some(s=>fam(s)===k));
    const multi=[...by].filter(([,s])=>s.size>1).map(([k])=>k),rs=new Set(risers.map(r=>fam(sysOf(r)))),withR=multi.filter(k=>rs.has(k)||[...by.get(k)].every(l=>plantOn(l,k)));facts.floors_served=served.length;facts.systems_on_2_floors=multi;facts.systems_fed=withR;
    const a=roomed.length?served.length/roomed.length:0,b=multi.length?withR.length/multi.length:0;add('risers','every floor served, and each system on 2+ floors fed by a riser or by plant on each floor',(a+b)/2,`${served.length} of ${roomed.length} floors served · ${withR.length} of ${multi.length} systems on 2+ floors fed`,'all')}
  /* the crossing the request sets up is drawn, on one floor */
  if(E.cross){const[A,B]=E.cross;let x=0;floors.forEach(f=>{const ra=runs.filter(r=>r.lid===f.lid&&A.includes(sysOf(r))),rb=runs.filter(r=>r.lid===f.lid&&B.includes(sysOf(r)));
      ra.forEach(p=>rb.forEach(q=>{for(let i=0;i<p.pts.length-1;i++)for(let j=0;j<q.pts.length-1;j++)if(crosses(p.pts[i],p.pts[i+1],q.pts[j],q.pts[j+1]))x++}))});
    facts.crossings=x;add('cross','the crossing the request asks for is drawn',x>0?1:0,x,'1 or more')}
  const tw=checks.reduce((a,c)=>a+c.weight,0),measured=Math.round(100*checks.reduce((a,c)=>a+c.score*c.weight,0)/tw);
  const ex={};['clash','head','open','plan','falls'].forEach(k=>{const l=F[k].flatMap(f=>f.list);if(l.length)ex[k]=l.slice(0,3)});
  return{facts,checks,measured,examples:ex}}

export async function scoreRun(pg,run,specFile){const spec=JSON.parse(fs.readFileSync(specFile,'utf8')),out={name:spec.name,kind:'services',measured:null,judged:null,overall:null,grade:'',facts:{},checks:[],differences:[]};
  try{out.model=fs.readFileSync(path.join(run,'model.txt'),'utf8').trim()}catch(e){}
  try{const u=JSON.parse(fs.readFileSync(path.join(run,'usage.json'),'utf8'));out.usage=u}catch(e){}
  const pf=path.join(run,'plan.json');
  if(fs.existsSync(pf)){await loadPlan(pg,fs.readFileSync(pf,'utf8'));const r=scoreSvc(await svcFacts(pg),spec);Object.assign(out,{facts:r.facts,checks:r.checks,measured:r.measured,examples:r.examples});
    out.differences=r.checks.filter(c=>c.score<1).sort((a,b)=>(1-b.score)*b.weight-(1-a.score)*a.weight).map(c=>`${c.what}: ${typeof c.got==='object'?JSON.stringify(c.got):c.got}`).slice(0,3)}
  else out.facts={error:'no plan.json in the run folder'};
  out.overall=out.measured;out.grade=out.overall==null?'no score':'measured only';fs.writeFileSync(path.join(run,'score.json'),JSON.stringify(out,null,1));return out}

/* the self-test: the scorer must score a clean services plan high and a faulty one low. Both are made through the AI's own commands in the dev build */
const ROOMS=[{do:'clear_floor'},{do:'room',name:'Waiting',x:0,y:0,w:10000,h:12000},{do:'room',name:'Consult 1',x:10000,y:0,w:10000,h:12000},{do:'add_floor',total:2}];
const FLOOR=(lv,wc)=>[{do:'go_floor',floor:lv},{do:'place',code:'AHU',x:2000,y:3000},
  {do:'service',system:'sa',pts:[[1300,3000],[1300,6000],[16000,6000]]},{do:'device',code:'DIFS',x:16000,y:6000},
  {do:'service',system:'ra',pts:[[2700,3000],[2700,1000],[16000,1000]]},{do:'device',code:'GRLR',x:16000,y:1000},
  {do:'service',system:'spm',pts:[[1000,10000],[18000,10000]]},{do:'device',code:'SPRH',x:18000,y:10000}].concat(wc?[{do:'place',code:'WC4070',x:15000,y:9000}]:[]);
export const GOOD=[ROOMS,[{do:'riser',system:'spm',x:1000,y:10000},{do:'riser',system:'dr',x:9000,y:9000}],FLOOR('L1',false),FLOOR('L2',true),
  /* the WC on L2 drains through the slab to a pipe on L1 under it, which falls to the stack */[{do:'go_floor',floor:'L1'},{do:'service',system:'dr',pts:[[15000,9000],[9000,9000]],level:{above_floor:2700}}]];
/* one floor, 30 m x 15 m: a supply duct from the AHU along the length, a sprinkler main from its riser across it */
export const CROSS=[[{do:'clear_floor'},{do:'room',name:'Open office',x:0,y:0,w:30000,h:15000}],[{do:'place',code:'AHU',x:2000,y:7500},{do:'service',system:'sa',pts:[[2000,7500],[28000,7500]]},{do:'device',code:'DIFS',x:28000,y:7500},
  {do:'riser',system:'spm',x:15000,y:1000},{do:'service',system:'spm',pts:[[15000,1000],[15000,14000]]},{do:'device',code:'SPRH',x:15000,y:14000}]];
/* the faults the commands refuse go in by hand: the sprinkler main raised to the supply duct's level where it crosses it (a clash), a cable tray at 1.5 m (headroom, and an open end at each end), a drain laid level */
const BAD_EXTRA=o=>{const S=o.S(),m=S.objs.find(q=>q.sys==='spm'),t=o.svcNew([[3000,8000],[8000,8000]],'ct'),d=o.svcNew([[12000,4000],[19000,4000]],'dr');m.sd=30;t.z=1500;delete t.sd;d.fall=0;S.objs.push(t,d);o.markDirty()};
/* the clean plan's duct ends over each floor's AHU are joined to it with a drop, as the AI's "drop" command does */
const GOOD_EXTRA=o=>{const b=o.S().bld;b.levels.forEach(l=>{o.switchFloor(l.id,true);o.svcDropAll()});o.switchFloor(b.levels[0].id,true)};
export const BAD=[ROOMS,[{do:'go_floor',floor:'L1'},{do:'service',system:'sa',pts:[[1000,6000],[19000,6000]]},{do:'service',system:'spm',pts:[[9000,500],[9000,11500]]}]];

/* the start plan of svc-vague.json: a 2-storey office 24 m x 12 m with toilets, a lift and a stair, and no services. --make-start <file> writes it */
const FIT=lv=>[{do:'go_floor',floor:lv},{do:'place',code:'WC4070',x:17000,y:10500},{do:'place',code:'WC4070',x:21000,y:10500}];
export const START=[[{do:'clear_floor'},{do:'room',name:'Open office',x:0,y:0,w:16000,h:12000},{do:'room',name:'Meeting',x:16000,y:0,w:8000,h:5000},{do:'room',name:'Lift lobby',x:16000,y:5000,w:8000,h:3000},
  {do:'room',name:'WC male',x:16000,y:8000,w:4000,h:4000},{do:'room',name:'WC female',x:20000,y:8000,w:4000,h:4000},{do:'add_floor',total:2}],
  [{do:'place',code:'LF2022',x:17500,y:6500},{do:'place',code:'ST2654',x:22000,y:6500,rotation:90}],FIT('L1'),FIT('L2'),[{do:'go_floor',floor:'L1'}]];
async function makeStart(file){const {b,pg}=await devPage();try{const j=JSON.parse(await makePlan(pg,START));j.name='Two-storey office';fs.writeFileSync(file,JSON.stringify(j))}finally{await b.close()}console.log('wrote '+file)}

async function selfTest(){const {b,pg}=await devPage();let fails=0;const ok=(c,what,got)=>{console.log(`${c?'PASS':'FAIL'}  ${what}  (got ${JSON.stringify(got)})`);if(!c)fails++};
  const tmp=fs.mkdtempSync(path.join(process.env.TMPDIR||'/tmp','svc-self-'));
  try{const spec=path.join(here,'refs','svc-clinic.json'),runs={good:[GOOD,GOOD_EXTRA],bad:[BAD,BAD_EXTRA]},res={};
    for(const[k,[steps,extra]]of Object.entries(runs)){const dir=path.join(tmp,k);fs.mkdirSync(dir);fs.writeFileSync(path.join(dir,'plan.json'),await makePlan(pg,steps,extra));res[k]=await scoreRun(pg,dir,spec)}
    const G=res.good,B=res.bad;console.log('good:',G.measured,JSON.stringify(G.facts),JSON.stringify(G.examples));console.log('bad: ',B.measured,JSON.stringify(B.facts));
    ok(G.measured>=90,'the clean plan scores 90 or more',G.measured);
    ok(G.facts.clashes===0&&G.facts.headroom_breaches===0&&G.facts.open_ends===0&&G.facts.connected_on_plan_only===0&&G.facts.falls_outside_rule===0,'the clean plan has no faults by the app\'s checks',G.facts);
    ok(B.measured<=50,'the faulty plan scores 50 or less',B.measured);
    ok(B.facts.clashes>0&&B.facts.headroom_breaches>0&&B.facts.open_ends>0&&B.facts.falls_outside_rule>0,'the faulty plan\'s clash, low tray, open ends and level drain are all found',B.facts);
    /* the crossing case: a duct and a sprinkler main that cross in their own bands (no clash) score high; the faulty plan's crossing is found, with its clash */
    {const dir=path.join(tmp,'cross');fs.mkdirSync(dir);fs.writeFileSync(path.join(dir,'plan.json'),await makePlan(pg,CROSS,GOOD_EXTRA));const C=await scoreRun(pg,dir,path.join(here,'refs','svc-office-cross.json')),D=await scoreRun(pg,path.join(tmp,'bad'),path.join(here,'refs','svc-office-cross.json'));
      console.log('cross:',C.measured,JSON.stringify(C.facts),'· faulty plan on the crossing case:',D.measured);ok(C.measured>=90&&C.facts.crossings>0&&C.facts.clashes===0,'a clean crossing scores 90 or more',C.measured);ok(D.facts.crossings>0&&D.measured<C.measured-15,'a clashing crossing scores well below it',D.measured)}
    /* a plan with no services at all scores 0 */const dir=path.join(tmp,'none');fs.mkdirSync(dir);fs.writeFileSync(path.join(dir,'plan.json'),await makePlan(pg,[ROOMS]));const N=await scoreRun(pg,dir,spec);ok(N.measured===0,'a plan with no services scores 0',N.measured);
  }finally{await b.close();fs.rmSync(tmp,{recursive:true,force:true})}
  console.log(fails?`${fails} failed`:'self-test passed');process.exit(fails?1:0)}

if(process.argv[1]&&path.resolve(process.argv[1])===fileURLToPath(import.meta.url)){
  if(process.argv[2]==='--self-test')await selfTest();
  else if(process.argv[2]==='--make-start')await makeStart(process.argv[3]||path.join(here,'refs','plans','svc-office-2st.json'));
  else{const[,,run,specFile]=process.argv;if(!run||!specFile){console.error('usage: svc-score.mjs <run dir> <spec.json>   or   svc-score.mjs --self-test');process.exit(2)}
    const {b,pg}=await devPage();let o;try{o=await scoreRun(pg,run,specFile)}finally{await b.close()}
    console.log(`${o.name}: overall ${o.overall??'-'} (${o.grade})${o.differences.length?' · '+o.differences[0]:''}`)}}
