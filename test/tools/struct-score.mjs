/* Score the structure of a saved building, from the plan alone: measured only, no AI, no photo judge.
     node test/tools/struct-score.mjs <run dir> <spec.json>      <run dir> holds plan.json as test/tools/ref-ai.mjs leaves it
     node test/tools/struct-score.mjs <plan.json> [max span]     any saved building; the span limit is 9000 unless given
     node test/tools/struct-score.mjs --self-test                sound and faulty plans made in the dev build: no AI
   The spec is test/tools/refs/struct-<name>.json: "expect": {"structure": {"max_span": mm, "floors": n, "weights": {...}}}.
   max_span is the figure the request gives. It replaces the plan's own setting while scoring, so a plan cannot pass by raising its limit.
   The facts are the app's own (plan-facts.mjs structFacts: the Checks tab's structure list). This is not a structural design check: it says whether
   columns line up, floors have supports near them and nothing stands in the way. Each check scores 0 to 1:
     support     share of the floor area that has a column or core wall within reach (half the diagonal of a bay at the span limit)
     continuous  share of columns that carry on down to the lowest floor under them (one on a beam counts half: a transfer)
     spans       share of beams within the span limit                 ends      share of beams held at both ends
     framed      share of floors with rooms that have beams           clear     share of columns clear of doors, corridors, stairs, lifts, sanitary fittings, risers and substation rooms
     height      beams under 2,000 (ARC-51), or 2,200 in a car park (CNS-56), lose half each; one below a ceiling a tenth
     floors      the storeys the request asks for are there
   No beams: spans, ends and height score 0. A building with no column at all scores 0. Writes <run dir>/score.json in the shape ref-score.mjs writes. */
import fs from 'fs';import os from 'os';import path from 'path';import {fileURLToPath} from 'url';import {devPage,loadPlan,structFacts,makePlan} from './plan-facts.mjs';
const here=path.dirname(fileURLToPath(import.meta.url));
export const STRUCT_WEIGHTS={support:25,continuous:20,spans:15,ends:10,framed:10,clear:10,height:10,floors:10};

export function scoreStruct(F,spec){const E=(spec.expect||{}).structure||{},W=Object.assign({},STRUCT_WEIGHTS,E.weights||{}),checks=[],add=(k,what,s,got,want)=>checks.push({key:k,what,score:Math.round(Math.max(0,Math.min(1,s))*100)/100,got,want,weight:W[k]});
  const fl=F.floors.filter(f=>f.rooms),cols=new Set(F.floors.flatMap(f=>f.cols.map(c=>c.id))),beams=new Set(F.floors.flatMap(f=>f.beams.map(b=>b.id))),of=(...k)=>F.issues.filter(q=>k.includes(q.kind)),ids=(set,...k)=>new Set(of(...k).map(q=>q.ids.find(i=>set.has(i))).filter(Boolean)).size;
  const tr=of('transfer'),hard=tr.filter(q=>q.sev==='must').length,soft=tr.length-hard,area=F.floors.reduce((a,f)=>a+f.area,0),nh=of('head').length,nc=of('ceiling').length,sup=fl.filter(f=>f.cols.length||f.cores);
  const facts={floors:F.floors.length,floors_with_rooms:fl.length,columns:cols.size,beams:beams.size,span_limit:F.limit,longest_span:Math.round(Math.max(0,...F.floors.flatMap(f=>f.beams.map(b=>b.span)))),area_m2:Math.round(area),area_no_support_m2:Math.round(F.bare),transfers:tr.length,over_span:ids(beams,'span'),beam_ends_loose:ids(beams,'beamend'),columns_in_the_way:ids(cols,'door','corridor','core','fitting','sub'),low_beams:nh,beams_below_ceiling:nc};
  if(!cols.size)return{facts,checks:[{key:'none',what:'any columns',score:0,got:0,want:'columns',weight:100}],measured:0,examples:[]};
  add('support','floor area within reach of a column or core wall',area?(1-F.bare/area)*(sup.length/Math.max(1,fl.length)):0,`${facts.area_no_support_m2} of ${facts.area_m2} m2 has none`,0);
  add('continuous','columns that carry on down',1-(hard+soft*0.5)/cols.size,`${tr.length} of ${cols.size} do not`,0);
  if(beams.size){add('spans',`beams within the ${F.limit} span limit`,1-facts.over_span/beams.size,`${facts.over_span} of ${beams.size} over`,0);add('ends','beams held at both ends',1-facts.beam_ends_loose/beams.size,`${facts.beam_ends_loose} of ${beams.size} are not`,0);add('height','beams under the headroom rules ARC-51 and CNS-56, or below a ceiling',1-nh*0.5-nc*0.1,`${nh} too low, ${nc} below a ceiling`,0)}
  /* no beams at all: these score 0, not left out, or a building with no frame would beat one with a poor frame */else{add('spans','beams within the span limit',0,'no beams','beams');add('ends','beams held at both ends',0,'no beams','beams');add('height','beams clear of the headroom rules',0,'no beams','beams')}
  add('framed','floors with rooms that have beams',fl.length?fl.filter(f=>f.beams.length).length/fl.length:0,`${fl.filter(f=>f.beams.length).length} of ${fl.length}`,'all');
  add('clear','columns clear of doors, corridors, stairs and lifts',1-facts.columns_in_the_way/cols.size,`${facts.columns_in_the_way} of ${cols.size} in the way`,0);
  if(E.floors){const n=F.floors.filter(f=>f.rooms&&!/^B/.test(f.name)).length;add('floors','storeys the request asks for',1-Math.abs(n-E.floors)/E.floors,n,E.floors)}
  const tw=checks.reduce((a,c)=>a+c.weight,0);return{facts,checks,measured:Math.round(100*checks.reduce((a,c)=>a+c.score*c.weight,0)/tw),examples:F.issues.filter(q=>q.sev!=='note').slice(0,5).map(q=>q.floors+': '+q.text)}}

const DEF={name:'Structure',expect:{structure:{max_span:9000}}};
export async function scorePlan(pg,text,spec){await loadPlan(pg,text);const E=(spec.expect||{}).structure||{};return scoreStruct(await structFacts(pg,E.max_span||9000),spec)}
export async function scoreRun(pg,run,specFile){const spec=JSON.parse(fs.readFileSync(specFile,'utf8')),out={name:spec.name,kind:'structure',measured:null,judged:null,overall:null,grade:'',facts:{},checks:[],differences:[]};
  try{out.model=fs.readFileSync(path.join(run,'model.txt'),'utf8').trim()}catch(e){}try{out.usage=JSON.parse(fs.readFileSync(path.join(run,'usage.json'),'utf8'))}catch(e){}
  const pf=path.join(run,'plan.json');if(fs.existsSync(pf)){const r=await scorePlan(pg,fs.readFileSync(pf,'utf8'),spec);Object.assign(out,r);out.differences=diffs(r)}else out.facts={error:'no plan.json in the run folder'};
  out.overall=out.measured;out.grade=out.overall==null?'no score':'measured only';fs.writeFileSync(path.join(run,'score.json'),JSON.stringify(out,null,1));return out}
const diffs=r=>r.checks.filter(c=>c.score<1).sort((a,b)=>(1-b.score)*b.weight-(1-a.score)*a.weight).map(c=>`${c.what}: ${c.got}`).slice(0,3);

/* a tower on a wider base, as its rooms only */
const T=[[{do:'clear_floor'},{do:'add_floor',total:6},{do:'room',name:'Shop',x:0,y:0,w:40000,h:24000,floors:'L1-L2'},{do:'room',name:'Office',x:8000,y:4000,w:24000,h:16000,floors:'L3-L6'},{do:'go_floor',floor:'L1'},{do:'place',code:'ST2654',x:20000,y:12000}]];
export const CASES={good:T.concat([[{do:'structure'}]]),none:T,
  /* a long-span grid that the brief's 9 m does not allow, and the plan's own limit raised to hide it */wide:T.concat([[{do:'structure',bay:12000,max_span:13000}]]),
  /* tower columns with nothing under them, no beams, one column in the stair */floating:T.concat([[{do:'column',x:9000,y:5000,from:'L3',to:'L6'},{do:'column',x:31000,y:5000,from:'L3',to:'L6'},{do:'column',x:9000,y:19000,from:'L3',to:'L6'},{do:'column',x:20000,y:12000,size:400}]])};
async function selfTest(){const{b,pg}=await devPage();let fails=0;const ok=(c,what,got)=>{console.log(`${c?'PASS':'FAIL'}  ${what}  (got ${JSON.stringify(got)})`);if(!c)fails++};
  const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'struct-self-'));
  try{const spec={name:'self-test',expect:{structure:{max_span:9000,floors:6}}},sf=path.join(tmp,'spec.json');fs.writeFileSync(sf,JSON.stringify(spec));const R={};for(const[k,st]of Object.entries(CASES)){const dir=path.join(tmp,k);fs.mkdirSync(dir);fs.writeFileSync(path.join(dir,'plan.json'),await makePlan(pg,st));R[k]=await scoreRun(pg,dir,sf);console.log(k+':',R[k].measured,JSON.stringify(R[k].facts))}
    ok(R.good.measured>=95,'a proposed grid and frame scores 95 or more',R.good.measured);ok(R.none.measured===0,'a building with no structure scores 0',R.none.measured);
    ok(R.wide.facts.over_span>0&&R.wide.facts.span_limit===9000&&R.wide.measured<R.good.measured-10,'spans over the brief\'s limit are found though the plan raised its own, and cost more than 10',R.wide.measured);
    ok(R.floating.facts.transfers>=3&&R.floating.facts.columns_in_the_way>=1&&R.floating.measured<=40,'columns with nothing under them and one in the stair score 40 or less',R.floating.measured);
    const v=JSON.parse(fs.readFileSync(path.join(here,'refs','struct-vague.json'),'utf8')),start=fs.readFileSync(path.join(here,'refs',v.start_plan),'utf8');ok((await scorePlan(pg,start,v)).measured===0,'the start plan of struct-vague scores 0 before anything is done',0);
    const done=await pg.evaluate(()=>{const o=window.__osp,r=o.aiRun([{do:'structure'}]);if(r.err.length)throw new Error(r.err.join());return o.planJSON()}),D=await scorePlan(pg,done,v);ok(D.measured>=90,'the same plan with the structure command scores 90 or more',[D.measured,diffs(D)]);
  }finally{await b.close();fs.rmSync(tmp,{recursive:true,force:true})}
  console.log(fails?`${fails} failed`:'self-test passed');process.exit(fails?1:0)}

if(process.argv[1]&&path.resolve(process.argv[1])===fileURLToPath(import.meta.url)){const[,,a,c]=process.argv;
  if(a==='--self-test')await selfTest();
  else if(!a||(!/\.json$/i.test(a)&&!c)){console.error('usage: struct-score.mjs <run dir> <spec.json>  |  <plan.json> [max span mm]  |  --self-test');process.exit(2)}
  else{const{b,pg}=await devPage();let o;try{if(/\.json$/i.test(a)){const r=await scorePlan(pg,fs.readFileSync(a,'utf8'),{...DEF,expect:{structure:{max_span:+c||9000}}});o={name:path.basename(a),overall:r.measured,grade:'measured only',differences:diffs(r)};console.log(JSON.stringify(r.facts))}else o=await scoreRun(pg,a,c)}finally{await b.close()}
    console.log(`${o.name}: overall ${o.overall??'-'} (${o.grade})${o.differences.length?' · '+o.differences.join(' · '):''}`)}}
