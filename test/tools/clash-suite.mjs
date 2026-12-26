/* Ten buildings from the app's own planner, framed, with every service drawn in two orders, and the clashes left counted by pair of systems. No AI and no
   network. It is how a change to the planner, the ducts and pipes or the trays is measured on more than the four buildings of team-suite.mjs.

     node build.js && node test/tools/clash-suite.mjs [out dir] [sizes] [--order=trays|team] [--set=plain,spr,paths]
       out dir   where clashes.json goes (default: none is written)
       sizes     for example 2x500,3x700 (storeys x floor area in m2); default: the ten below
       --set     which runs: plain (the sizes, sprinklers where a rule asks), spr (the sizes with sprinklers on every floor), paths (the two
                 ways a user starts below, through the design team itself); default: all three
       SB_OUT    the folder with the build to measure

   trays: the cable tray first, then ducts, exhaust, water, drains and sprinklers one after another. team: the design team's own steps, in their own order.
   paths: the design team from the words alone, and the interview's design (rooms and sprinklers) then the design team on it. They count what the
   team's own review leaves as must-fix too. */
import fs from 'node:fs';
import path from 'node:path';
import {pathToFileURL} from 'node:url';
import {devPage} from './plan-facts.mjs';
export const SIZES=[[2,500],[3,700],[3,900],[3,1300],[4,600],[4,1000],[5,800],[6,900],[6,1500],[8,1200]];
export const ORDERS=['trays','team'];
export const PATHS=[{name:'words 8 x 600',way:'words',text:'Design an eight-storey office of 4,800 m² for 200 people'},{name:'interview 8 x 1200',way:'iv',text:'An office, 8 storeys of 40 x 30 m'}];
const SETS=['plain','spr','paths'];
/* a clash's two systems, without sizes: "Supply air duct x Column" */
const PAIR=`t=>{const nm=t=>t.replace(/\\s*[ø\\d][\\d.,×x ø-]*(mm)?/g,' ').replace(/, (drop to|bend|vertical piece|change of level).*$/,(m,q)=>/^drop/.test(q)?' drop':'').replace(/\\s+\\([A-Z]+\\)/,'').replace(/^beam.*/,'beam').replace(/\\s+/g,' ').trim(),p=t.split(/ (?:through|drawn over) /).map(nm);return p.length<2?p[0]:p.join(' x ')}`;
/* one building on an open dev page: {err, ms, list: [{f, kind, txt, x, y, pair}], head, fall, open, miss}. miss: what the layouts say they found no way to (no clash is no
   use where the run is not there) */
export const layOut=(pg,n,a,order,spr)=>pg.evaluate(([n,a,order,spr,PAIR])=>{const o=window.__osp,t0=performance.now();o.newTab(o.blankPlan(),true);const miss=[],run=c=>{const r=o.aiRun(c);err.push(...r.err);say(r.info||[])},say=L=>L.join('\n').split('\n').forEach(t=>{if(/no way (was )?found|no place (is|for)/i.test(t))miss.push(t.slice(0,300))}),err=o.aiRun([{do:'plan_floor',sprinklers:!!spr,storeys:n,area_m2:a,people:Math.round(a/13)}]).err;o.strPropose('all');
  /* tray: the power tray alone, which is quick */if(order==='tray')run([{do:'elec_power'},{do:'elec_containment'}]);
  else if(order==='trays'){run([{do:'elec_power'},{do:'elec_containment'}]);['air','exhaust','water','drainage','sprinklers'].forEach(k=>run([{do:'design_services',system:k}]))}
  else o.designSteps().filter(s=>/^(mech|plumb|fire|elec)\./.test(s.id)).forEach(s=>{const p=s.plan({});say(p.notes||[]);if(p.cmds&&p.cmds.length)run(p.cmds)});
  o.syncFloorOut();const pair=(0,eval)('('+PAIR+')');
  const sum=F=>F.reduce((s,f)=>s+f.list.length,0),list=o.svcClashAll().flatMap(f=>f.list.map(c=>({f:f.name,kind:c.kind,txt:c.txt,x:Math.round(c.x),y:Math.round(c.y),pair:pair(c.txt)})));
  return{err,miss,ms:Math.round(performance.now()-t0),list,head:sum(o.svcHeadAll()),fall:sum(o.svcFallAll()),open:sum(o.svcEndsAll())}},[n,a,order,spr,PAIR]);
/* one of PATHS, through the design team (no AI: its own steps): the same, and must: what its review leaves as must-fix */
export const pathRun=(pg,P)=>pg.evaluate(async([P,PAIR])=>{const o=window.__osp,t0=performance.now(),err=[],miss=[];o.newTab(o.blankPlan(),true);
  if(P.way==='iv'){/* what the interview's Design button draws: the brief's plan, then sprinklers where a rule asks for them */let st=o.interviewStart(P.text,{});st=o.interviewAnswer(st,{judge:true});const B=o.interviewBrief(st);err.push(...o.aiRun([Object.assign({do:'plan_floor'},B.options),{do:'design_services',system:'sprinklers'}]).err)}
  const T=o.TEAM();T.run=null;T.draft={b:o.teamBriefClean(o.teamBriefRead(P.text)),own:{},mode:'auto',stages:2,limits:{rounds:4,usd:0,requests:0}};o.teamStart();if(!T.run)return{err:['the design team did not start: '+T.note],miss,ms:0,list:[],head:0,fall:0,open:0,must:[]};
  while(T.ctrl)await new Promise(r=>setTimeout(r,30));const R=JSON.parse(JSON.stringify(T.run));T.run=null;o.newTab(R.plan,true);o.syncFloorOut();const pair=(0,eval)('('+PAIR+')'),sum=F=>F.reduce((s,f)=>s+f.list.length,0);
  return{err,miss,ms:Math.round(performance.now()-t0),list:o.svcClashAll().flatMap(f=>f.list.map(c=>({f:f.name,kind:c.kind,txt:c.txt,x:Math.round(c.x),y:Math.round(c.y),pair:pair(c.txt)}))),head:sum(o.svcHeadAll()),fall:sum(o.svcFallAll()),open:sum(o.svcEndsAll()),
    must:R.issues.filter(i=>i.sev==='must').map(i=>(i.floor?i.floor+': ':'')+i.text)}},[P,PAIR]);
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const A=process.argv.slice(2),flag=A.find(x=>x.startsWith('--order=')),sf=A.find(x=>x.startsWith('--set=')),sets=sf?sf.slice(6).split(','):SETS,free=A.filter(x=>!x.startsWith('--')),isS=x=>/^\d+x\d+(,\d+x\d+)*$/.test(x),sz=free.find(isS),dir=free.find(x=>!isS(x)),sizes=sz?sz.split(',').map(x=>x.split('x').map(Number)):SIZES,orders=flag?[flag.slice(8)]:ORDERS;
  if(orders.some(o=>!ORDERS.includes(o))||sets.some(x=>!SETS.includes(x))){console.error('order: trays or team; set: plain, spr or paths');process.exit(2)}
  const {b,pg}=await devPage(),rows=[],pairs=new Map(),cols=[],add=(col,name,r)=>{if(!cols.includes(col))cols.push(col);rows.push({order:col,name,...r});
    console.log(`${col.padEnd(10)}${name.padEnd(20)}${String(r.list.length).padStart(3)} clashes  headroom ${r.head}  falls ${r.fall}  open ends ${r.open}  not reached ${r.miss.length}${r.must?`  must-fix ${r.must.length}`:''}  ${(r.ms/1000).toFixed(1)} s${r.err.length?'  ERROR '+r.err[0]:''}`);
    r.list.forEach(c=>{const p=pairs.get(c.pair)||{};p[col]=(p[col]||0)+1;pairs.set(c.pair,p)})};
  for(const set of sets){if(set==='paths'){for(const P of PATHS)add('paths',P.name,await pathRun(pg,P));continue}for(const order of orders)for(const[n,a]of sizes)add(set==='spr'?order+' spr':order,n+' x '+a,await layOut(pg,n,a,order,set==='spr'))}
  const orders2=cols,W=Math.max(16,...[...pairs.keys()].map(k=>k.length))+2,tot=o=>rows.filter(r=>r.order===o).reduce((s,r)=>s+r.list.length,0);
  console.log('\n'+'clash between'.padEnd(W)+orders2.map(o=>o.padStart(11)).join(''));
  [...pairs].sort((x,y)=>x[0]<y[0]?-1:1).forEach(([k,p])=>console.log(k.padEnd(W)+orders2.map(o=>String(p[o]||0).padStart(11)).join('')));
  console.log('all'.padEnd(W)+orders2.map(o=>String(tot(o)).padStart(11)).join(''));
  rows.forEach(r=>r.list.forEach(c=>console.log(`  ${r.order} ${r.name} ${c.f}: ${c.txt} at ${c.x}, ${c.y}`)));
  rows.forEach(r=>(r.must||[]).forEach(t=>console.log(`  ${r.order} ${r.name} must-fix: ${t}`)));
  rows.forEach(r=>r.miss.forEach(t=>console.log(`  ${r.order} ${r.name} not reached: ${t}`)));
  if(dir){fs.mkdirSync(dir,{recursive:true});fs.writeFileSync(path.join(dir,'clashes.json'),JSON.stringify({pairs:Object.fromEntries(pairs),rows},null,1))}
  await b.close();if(rows.some(r=>r.err.length))process.exit(1)}
