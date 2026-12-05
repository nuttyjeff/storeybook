/* layer 6: performance budget. Numbers are recorded per release; a release fails if a figure is 30% worse than the last accepted one (50% for the two wall-clock figures) or over the hard cap.
   Wall-clock figures (load_ms, build3d_ms) depend on the machine and on what else it is doing: load_ms failed at 305 against a 201 recorded a month earlier on
   another machine, while 4.6 and 5.0 loaded in the same time side by side (2 Dec 2026). So load_ms is the median of five reloads, and both wall-clock figures
   are compared after scaling the old figure by how fast this machine is now (cal_ms: a fixed piece of work timed in the page, recorded with the baseline).
   A baseline recorded before cal_ms existed cannot be scaled, so against it only the hard cap applies to those two. */
import fs from 'fs';import path from 'path';import {openApp,row,to3D,ROOT,appVersion} from '../lib.mjs';
export const name='perf';
const FILE=path.join(ROOT,'test/release/perf-baseline.json');
const CAPS={load_ms:4000,sample_objs_min:150,clash_ms:60,planJSON_ms:40,migRoom_ms:3,build3d_ms:12000,idle_renders_2s:6,drawCalls:900,triangles:400000};
export async function run(b,{accept=false}={}){
  const R=[];const pg=await openApp(b,{sample:false});
  const loads=[];for(let i=0;i<5;i++){const t0=Date.now();await pg.reload({waitUntil:'load'});await pg.waitForFunction(()=>window.__osp&&window.__osp.S);loads.push(Date.now()-t0)}loads.sort((a,b)=>a-b);const load_ms=loads[2];
  const cal_ms=await pg.evaluate(()=>{const run=()=>{const t=performance.now();let a=[];for(let i=0;i<60000;i++)a.push({i,s:'x'+i,p:[i%97,i%89]});let n=0;for(let k=0;k<6;k++){n+=JSON.parse(JSON.stringify(a)).length;a.sort((x,y)=>(x.i*7919%1009)-(y.i*7919%1009))}return performance.now()-t};const v=[run(),run(),run()].sort((x,y)=>x-y);return +v[1].toFixed(1)});
  await pg.evaluate(()=>document.querySelector('#m-sample').click());await pg.waitForTimeout(400);
  const m=await pg.evaluate(()=>{const o=window.__osp,S=o.S();const out={sample_objs:S.objs.length};const rooms=S.objs.filter(x=>x.t==='room');
    let t=performance.now();for(let i=0;i<50;i++)o.computeClash();out.clash_ms=+((performance.now()-t)/50).toFixed(2);
    t=performance.now();for(let i=0;i<20;i++)o.planJSON();out.planJSON_ms=+((performance.now()-t)/20).toFixed(2);
    t=performance.now();for(let i=0;i<50;i++)rooms.forEach(r=>o.migRoom(r));out.migRoom_ms=+((performance.now()-t)/50).toFixed(3);return out});
  /* the 3D build is timed three times, the first two in pages of their own, and the middle figure kept: one sample on a shared machine swings by a third */
  const b3=[];for(let k=0;k<2;k++){const p2=await openApp(b,{sample:false});await p2.evaluate(()=>document.querySelector('#m-sample').click());await p2.waitForTimeout(400);const t=Date.now();await to3D(p2);b3.push(Date.now()-t);await p2.ctx.close()}
  const t1=Date.now();await to3D(pg);b3.push(Date.now()-t1);const build3d_ms=b3.sort((x,y)=>x-y)[1];
  const m3=await pg.evaluate(async()=>{const T=window.__osp.T3();let n=0;const orig=T.renderer.render.bind(T.renderer);T.renderer.render=(s,c)=>{n++;return orig(s,c)};await new Promise(r=>setTimeout(r,2000));T.renderer.render=orig;
    let tris=0;T.group.traverse(x=>{if(x.isMesh){const g=x.geometry;if(g&&g.index)tris+=g.index.count/3;else if(g&&g.attributes.position)tris+=g.attributes.position.count/3}});return {idle_renders_2s:n,drawCalls:T.renderer.info.render.calls,triangles:Math.round(tris)}});
  await pg.ctx.close();
  const cur={load_ms,...m,build3d_ms,...m3,cal_ms};const WALL=new Set(['load_ms','build3d_ms']);const scale=prev=>prev&&prev.values&&prev.values.cal_ms>0?cal_ms/prev.values.cal_ms:null;const prev=fs.existsSync(FILE)?JSON.parse(fs.readFileSync(FILE,'utf8')):null;
  const worse=(k,v)=>{if(!(prev&&prev.values&&typeof prev.values[k]==='number')||k==='sample_objs'||k==='cal_ms')return false;let base=prev.values[k];if(WALL.has(k)){const f=scale(prev);if(f==null)return false;base=base*Math.max(1,f)}/* wall-clock figures get 50%: drawing speed does not follow the machine's calculating speed, and a GitHub machine draws the same build a third slower every time */return v>base*(WALL.has(k)?1.5:1.3)&&v-base>(k.endsWith('_ms')?5:0)};
  for(const [k,v] of Object.entries(cur)){if(k==='cal_ms'){R.push(row('perf-cal_ms',`cal_ms: ${v}${prev&&prev.values&&prev.values.cal_ms?' (last '+prev.values.cal_ms+')':''}: this machine's speed, used to scale the wall-clock figures`,true,''));continue}const cap=k==='sample_objs'?CAPS.sample_objs_min:CAPS[k];const capOk=k==='sample_objs'?v>=cap:v<=cap;const regress=worse(k,v);
    R.push(row('perf-'+k,`${k}: ${v}${prev&&prev.values&&prev.values[k]!==undefined?' (last '+prev.values[k]+')':''}, cap ${cap}`,capOk&&!regress,regress?(WALL.has(k)?'50':'30')+'% worse than last accepted release':''))}
  if(accept||!prev)fs.writeFileSync(FILE,JSON.stringify({version:appVersion(),at:new Date().toISOString(),values:cur},null,1));
  return R}
