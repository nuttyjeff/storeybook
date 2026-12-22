/* Facts read from a saved StoreyBook plan by the app itself, for the measured scorers (svc-score.mjs, layout-score.mjs). No AI is called.
   The plan is opened in the local dev build (it has the #osp-debug test hooks; the deployed build has none), and the app's own functions give
   the numbers: the services checks are the ones the Checks tab shows (svcClashAll, svcHeadAll, svcEndsAll, svcFallAll), so a score is the app's count.
   The dev build is made first if it is missing (node build.js, into this checkout's out/ folder or SB_OUT). */
import fs from 'fs';import path from 'path';import {spawnSync} from 'child_process';
import {browser,openApp,ROOT,devFile} from '../release/lib.mjs';

export async function devPage(){const f=devFile().replace(/^file:\/\//,'').replace(/#.*$/,'');
  if(!fs.existsSync(f)){const r=spawnSync('node',[path.join(ROOT,'build.js')],{cwd:ROOT,encoding:'utf8'});if(r.status)throw new Error('dev build failed: '+(r.stderr||r.stdout).slice(-400))}
  const b=await browser(),pg=await openApp(b,{sample:false});return{b,pg}}

/* open a plan's text in the page as the Open command does */
export async function loadPlan(pg,text){const ok=await pg.evaluate(t=>{const o=window.__osp;o.openPlanText(t,'scored-plan.json');return !!(o.S().bld&&o.S().bld.levels)},text);await pg.waitForTimeout(150);if(!ok)throw new Error('the plan did not open');}

/* each floor, read with that floor open (so a typical floor's room names, cores and fit-out are as the app shows them on that floor) */
const FLOORS=()=>{const o=window.__osp;o.syncFloorOut();const b=o.S().bld,act=b.active,out=[];let i=0;
  for(const l of b.levels){o.switchFloor(l.id,true);const objs=o.S().objs;
    out.push({lid:l.id,kind:l.kind||'L',index:i++,objs:objs.map(q=>({id:q.id,t:q.t,name:q.name||'',shape:q.shape||'',code:q.code||'',cat:q.cat||'',sys:q.sys||'',site:q.site||'',setback:q.setback,pts:q.pts||null,x:q.x,y:q.y,w:q.w,d:q.d,h:q.h,z:q.z,sd:q.sd,area:q.t==='room'&&Array.isArray(q.pts)&&q.pts.length>2?o.polyArea(q.pts):null,
      run:q.t==='trunk'&&Array.isArray(q.pts)&&q.pts.length>=2,riser:o.isRiser(q),dev:o.isDev(q)}))})}
  o.switchFloor(act,true);return out};

/* services: what is drawn on each floor, and the five services checks, every floor, as the Checks tab counts them */
export async function svcFacts(pg){return pg.evaluate(F=>{const o=window.__osp,floors=(0,eval)('('+F+')')();
  const sum=L=>L.map(f=>({lid:f.lid,n:(f.list||[]).length,list:(f.list||[]).map(c=>c.txt)}));
  const ends=o.svcEndsAll();
  return{floors,clash:sum(o.svcClashAll()),head:sum(o.svcHeadAll()),open:sum(ends),plan:ends.map(f=>({lid:f.lid,n:(f.plan||[]).length,list:(f.plan||[]).map(c=>c.txt)})),falls:sum(o.svcFallAll()),systems:Object.fromEntries(Object.entries(o.svcSys()).map(([k,v])=>[k,v.n]))}},FLOORS.toString())}

/* rooms, cores and the site boundary of every floor */
export async function layoutFacts(pg){return pg.evaluate(F=>({floors:(0,eval)('('+F+')')()}),FLOORS.toString())}

/* structure: columns and beams of each floor, and the structure checks as the Checks tab lists them. max: the span limit the case asks for, set in the
   page only, so a plan cannot pass by raising its own limit */
export async function structFacts(pg,max){return pg.evaluate(max=>{const o=window.__osp;o.syncFloorOut();const b=o.S().bld;b.struct=Object.assign({},b.struct,max?{max}:{});if(!max)delete b.struct.max;
  return{floors:o.strFloors(),issues:o.strIssues().map(q=>({kind:q.kind,sev:q.sev,rule:q.rule,ids:q.ids,floors:q.floors,text:q.text})),bare:o.strBare(),limit:o.structCfg().max}},max||null)}

/* a plan made in the dev build through the AI's own command layer (aiRun: the same commands an AI answer runs), for self-tests and start plans.
   steps: a list of command lists, each run in turn; extra(o) may change the plan by hand after them (for faults the commands refuse). Returns the plan's JSON */
export async function makePlan(pg,steps,extra){return pg.evaluate(([steps,extra])=>{const o=window.__osp;o.newTab(o.blankPlan());const err=[];
  for(const c of steps){const r=o.aiRun(c);err.push(...r.err)}
  if(extra)(0,eval)('('+extra+')')(o);if(err.length)throw new Error('commands refused: '+err.join(' | '));return o.planJSON()},[steps,extra?extra.toString():null])}
