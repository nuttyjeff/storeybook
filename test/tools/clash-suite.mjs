/* Ten buildings from the app's own planner, framed, with every service drawn in two orders, and the clashes left counted by pair of systems. No AI and no
   network. It is how a change to the planner, the ducts and pipes or the trays is measured on more than the four buildings of team-suite.mjs.

     node build.js && node test/tools/clash-suite.mjs [out dir] [sizes] [--order=trays|team]
       out dir   where clashes.json goes (default: none is written)
       sizes     for example 2x500,3x700 (storeys x floor area in m2); default: the ten below
       SB_OUT    the folder with the build to measure

   trays: the cable tray first, then ducts, exhaust, water, drains and sprinklers one after another. team: the design team's own steps, in their own order. */
import fs from 'node:fs';
import path from 'node:path';
import {pathToFileURL} from 'node:url';
import {devPage} from './plan-facts.mjs';
export const SIZES=[[2,500],[3,700],[3,900],[3,1300],[4,600],[4,1000],[5,800],[6,900],[6,1500],[8,1200]];
export const ORDERS=['trays','team'];
/* one building on an open dev page: {err, ms, list: [{f, kind, txt, x, y, pair}], head, fall, open, miss}. miss: what the layouts say they found no way to (no clash is no
   use where the run is not there) */
export const layOut=(pg,n,a,order)=>pg.evaluate(([n,a,order])=>{const o=window.__osp,t0=performance.now();o.newTab(o.blankPlan(),true);const miss=[],run=c=>{const r=o.aiRun(c);err.push(...r.err);say(r.info||[])},say=L=>L.join('\n').split('\n').forEach(t=>{if(/no way (was )?found|no place (is|for)/i.test(t))miss.push(t.slice(0,300))}),err=o.aiRun([{do:'plan_floor',sprinklers:false,storeys:n,area_m2:a,people:Math.round(a/13)}]).err;o.strPropose('all');
  /* tray: the power tray alone, which is quick */if(order==='tray')run([{do:'elec_power'},{do:'elec_containment'}]);
  else if(order==='trays'){run([{do:'elec_power'},{do:'elec_containment'}]);['air','exhaust','water','drainage','sprinklers'].forEach(k=>run([{do:'design_services',system:k}]))}
  else o.designSteps().filter(s=>/^(mech|plumb|fire|elec)\./.test(s.id)).forEach(s=>{const p=s.plan({});say(p.notes||[]);if(p.cmds&&p.cmds.length)run(p.cmds)});
  o.syncFloorOut();const nm=t=>t.replace(/\s*[ø\d][\d.,×x ø-]*(mm)?/g,' ').replace(/, (drop to|bend|vertical piece|change of level).*$/,(m,q)=>/^drop/.test(q)?' drop':'').replace(/\s+\([A-Z]+\)/,'').replace(/^beam.*/,'beam').replace(/\s+/g,' ').trim(),
    pair=t=>{const p=t.split(/ (?:through|drawn over) /).map(nm);return p.length<2?p[0]:p.join(' x ')};
  const sum=F=>F.reduce((s,f)=>s+f.list.length,0),list=o.svcClashAll().flatMap(f=>f.list.map(c=>({f:f.name,kind:c.kind,txt:c.txt,x:Math.round(c.x),y:Math.round(c.y),pair:pair(c.txt)})));
  return{err,miss,ms:Math.round(performance.now()-t0),list,head:sum(o.svcHeadAll()),fall:sum(o.svcFallAll()),open:sum(o.svcEndsAll())}},[n,a,order]);
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const A=process.argv.slice(2),flag=A.find(x=>x.startsWith('--order=')),free=A.filter(x=>!x.startsWith('--')),isS=x=>/^\d+x\d+(,\d+x\d+)*$/.test(x),sz=free.find(isS),dir=free.find(x=>!isS(x)),sizes=sz?sz.split(',').map(x=>x.split('x').map(Number)):SIZES,orders=flag?[flag.slice(8)]:ORDERS;
  if(orders.some(o=>!ORDERS.includes(o))){console.error('order: trays or team');process.exit(2)}
  const {b,pg}=await devPage(),rows=[],pairs=new Map();
  for(const order of orders)for(const[n,a]of sizes){const r=await layOut(pg,n,a,order);rows.push({order,storeys:n,area:a,...r});
    console.log(`${order.padEnd(6)}${(n+' x '+a).padEnd(10)}${String(r.list.length).padStart(3)} clashes  headroom ${r.head}  falls ${r.fall}  open ends ${r.open}  not reached ${r.miss.length}  ${(r.ms/1000).toFixed(1)} s${r.err.length?'  ERROR '+r.err[0]:''}`);
    r.list.forEach(c=>{const p=pairs.get(c.pair)||{};p[order]=(p[order]||0)+1;pairs.set(c.pair,p)})}
  const W=Math.max(16,...[...pairs.keys()].map(k=>k.length))+2,tot=o=>rows.filter(r=>r.order===o).reduce((s,r)=>s+r.list.length,0);
  console.log('\n'+'clash between'.padEnd(W)+orders.map(o=>o.padStart(8)).join(''));
  [...pairs].sort((x,y)=>x[0]<y[0]?-1:1).forEach(([k,p])=>console.log(k.padEnd(W)+orders.map(o=>String(p[o]||0).padStart(8)).join('')));
  console.log('all'.padEnd(W)+orders.map(o=>String(tot(o)).padStart(8)).join(''));
  rows.forEach(r=>r.list.forEach(c=>console.log(`  ${r.order} ${r.storeys}x${r.area} ${c.f}: ${c.txt} at ${c.x}, ${c.y}`)));
  rows.forEach(r=>r.miss.forEach(t=>console.log(`  ${r.order} ${r.storeys}x${r.area} not reached: ${t}`)));
  if(dir){fs.mkdirSync(dir,{recursive:true});fs.writeFileSync(path.join(dir,'clashes.json'),JSON.stringify({pairs:Object.fromEntries(pairs),rows},null,1))}
  await b.close();if(rows.some(r=>r.err.length))process.exit(1)}
