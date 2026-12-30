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
{id:'s-ai-held-rules',name:'Rules added since the last scoring reach the specialists only on a page opened for scoring (?ainext=1); an ordinary page gives them the text last scored; the app itself (cost plan, design team) always has the rules in use',
 open:{sample:false,viewport:{width:1400,height:900}},timeout:60000,run:async pg=>{const d={};
  const read=()=>ev(pg,async()=>{const B=k=>window.__osp.aiSpecBlock(k),e=await B('elec'),q=await B('qs'),a=await B('arch'),T=window.__osp.aiSpecRules();return{app:/^ELE-35 /m.test(T.elec)&&/^QS-I15 /m.test(T.qs),n:[e.length,q.length,a.length],e35:/^ELE-35 /m.test(e),e1:/^ELE-01 /m.test(e),i15:/^QS-I15 /m.test(q),a67:/^ARC-67 /m.test(a),a46:/^ARC-46 /m.test(a),m:(m=>[/^MEC-43 /m.test(m),/^MEC-52 /m.test(m)])(await B('mech')),fire:/^MEC-52 /m.test(T.mech)&&/^ARC-67 /m.test(T.arch),a60:/^ARC-60 /m.test(a),a97:/^ARC-97 /m.test(a),acc:/^ARC-97 /m.test(T.arch),i7:(/^QS-I07 [\s\S]*?1Q 2026/m.exec(q)||[''])[0].match(/140\.\d/g)}});
  const a=await read();await pg.goto(pg.url().replace(/(\?[^#]*)?#/,'?ainext=1#'),{waitUntil:'load'});await pg.waitForFunction(()=>window.__osp&&window.__osp.S);const b=await read();Object.assign(d,{a,b});
  return{pass:a.app&&b.app&&!a.e35&&!a.i15&&a.e1&&b.e35&&b.i15&&b.e1&&/* fire protection, one staircase and the accessible shower, 27 Dec 2026 */a.fire&&b.fire&&a.a46&&!a.a67&&b.a67&&String(a.m)==='true,false'&&String(b.m)==='true,true'&&a.acc&&b.acc&&a.a60&&!a.a97&&b.a97&&String(a.i7)==='140.2'&&String(b.i7)==='140.3'&&!pg.errs.length,detail:d}}},
];
