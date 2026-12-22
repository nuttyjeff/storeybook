/* smoke check: the AI's new instructions of 22 Dec 2026 are held back until they are scored (AIN in 490-ai-core.js). The number is the sha256 of the
   instruction text before the library list as it was on main at 635753c: if the text is changed on purpose, score it first, then change the number. */
import {createHash} from 'node:crypto';
import {ev} from './_lib.mjs';
const HELD='80cfd92a8c139223',NEW=/"do":"(plan_floor|structure|beam|cost_plan|design_services|pass|bends)"/;
export const checks=[
{id:'s-ai-held',name:'AI instructions: an ordinary page sends the assistant exactly the instructions that were scored; the page opened for scoring (?ainext=1) and the design team get the new commands as well; the Design team window opens on No AI',
 open:{sample:false,viewport:{width:1400,height:900}},timeout:60000,run:async pg=>{const d={};
  const read=()=>ev(pg,()=>{const o=window.__osp,cut=t=>t.split('Library items (code|name')[0];return{own:cut(o.aiSystem()),team:cut(o.aiSystem(true))}});
  const a=await read();d.hash=createHash('sha256').update(a.own).digest('hex').slice(0,16);d.off=!NEW.test(a.own);d.team=NEW.test(a.team);
  d.page=await ev(pg,()=>{const o=window.__osp;return typeof o.teamDraftMode==='function'?o.teamDraftMode():null});
  await pg.goto(pg.url().replace(/(\?[^#]*)?#/,'?ainext=1#'),{waitUntil:'load'});await pg.waitForFunction(()=>window.__osp&&window.__osp.S);const b=await read();d.on=NEW.test(b.own)&&b.own===b.team&&b.own===a.team;
  return{pass:d.hash===HELD&&d.off&&d.team&&d.on&&d.page==='auto'&&!pg.errs.length,detail:d}}},
];
