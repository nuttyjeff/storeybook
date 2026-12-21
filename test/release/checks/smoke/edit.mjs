/* smoke checks: drawing and editing on the plan (rooms, library items, undo, arrays, Shift-drag, clashes, lock, stretch, tabs). Each check gets its own fresh page (see the folder runner in ../smoke.mjs).
   Moved here from the desktop group of smoke.mjs (12 Dec 2026) with their code unchanged: each opens the sample plan,
   as the group did first; from: names the group, whose "left no console errors" check also counts the errors on these pages.
   A check that records several ids lists the others in also: and records each with add(R,id,name,pass,detail) */
import {ev,n,C,mdrag,libClick} from './_lib.mjs';
export const checks=[
  /* draw a room with the mouse */
{id:'s-room',from:'desktop',open:{sample:true},
 run:async(pg,{b,add})=>{const R=[],e0=()=>pg.errs.length;
  {const n0=await n(pg);await ev(pg,()=>window.__osp.setTool('room'));await mdrag(pg,await C(pg,0.4,0.2),await C(pg,0.55,0.35));await ev(pg,()=>window.__osp.setTool('select'));
   add(R,'s-room','draw a room by dragging',await n(pg)===n0+1)}
  return R}},
  /* place from the library */
{id:'s-place',from:'desktop',open:{sample:true},
 run:async(pg,{b,add})=>{const R=[],e0=()=>pg.errs.length;
  {await ev(pg,()=>{const b=document.querySelector('#t-lib');if(b&&document.querySelector('#d-lib').hidden)b.click()});await pg.waitForTimeout(150);const n0=await n(pg);await libClick(pg,'Task chair');await pg.waitForTimeout(100);
   const a=await C(pg,0.45,0.72);await pg.mouse.click(a[0],a[1]);await pg.waitForTimeout(150);await ev(pg,()=>window.__osp.setTool('select'));add(R,'s-place','place a library item by clicking',await n(pg)===n0+1)}
  return R}},
  /* undo / redo through delete */
{id:'s-undo',from:'desktop',open:{sample:true},
 run:async(pg,{b,add})=>{const R=[],e0=()=>pg.errs.length;
  {const n0=await n(pg);await ev(pg,()=>{const S=window.__osp.S();const it=S.objs.find(o=>o.t==='item');window.__osp.setSel([it.id])});await pg.keyboard.press('Delete');const n1=await n(pg);await ev(pg,()=>window.__osp.undo());const n2=await n(pg);await ev(pg,()=>window.__osp.redo());const n3=await n(pg);
   add(R,'s-undo','delete, undo restores, redo removes',n1===n0-1&&n2===n0&&n3===n0-1,{n0,n1,n2,n3})}
  return R}},
  /* drag-array of a workstation set: rows at desk depth + 1200 */
{id:'s-array-pitch',from:'desktop',open:{sample:true},
 run:async(pg,{b,add})=>{const R=[],e0=()=>pg.errs.length;
  {await ev(pg,()=>{if(document.querySelector('#d-lib').hidden)document.querySelector('#t-lib').click()});await pg.waitForTimeout(100);await libClick(pg,'Workstation set');await pg.waitForTimeout(100);
   const n0=await n(pg);const k=await ev(pg,()=>window.__osp.V.k);const a=await C(pg,0.55,0.55);await mdrag(pg,a,[a[0],a[1]+4000*k],14);
   const r=await ev(pg,n0=>{const S=window.__osp.S();const nw=S.objs.slice(n0);const desks=nw.filter(o=>/^WS/.test(o.code));const ys=[...new Set(desks.map(o=>o.y))].sort((a,b)=>a-b);return {added:nw.length,rows:ys.length,pitch:ys.length>1?ys[1]-ys[0]:null,want:desks[0]?desks[0].d+1200:null}},n0);
   await ev(pg,()=>window.__osp.setTool('select'));add(R,'s-array-pitch','dragging a workstation set out repeats rows at desk depth + 1.2 m',r.rows>=2&&r.pitch===r.want,r)}
  return R}},
  /* single item dragged out becomes an editable array */
{id:'s-array-edit',from:'desktop',open:{sample:true},
 run:async(pg,{b,add})=>{const R=[],e0=()=>pg.errs.length;
  {await ev(pg,()=>{if(document.querySelector('#d-lib').hidden)document.querySelector('#t-lib').click()});await pg.waitForTimeout(100);await libClick(pg,'Workstation 1200');await pg.waitForTimeout(100);
   const n0=await n(pg);const k=await ev(pg,()=>window.__osp.V.k);const a=await C(pg,0.35,0.88);await mdrag(pg,a,[a[0]+5000*k,a[1]],14);await ev(pg,()=>window.__osp.setTool('select'));
   const r=await ev(pg,n0=>{const o=window.__osp,S=o.S();const nw=S.objs.slice(n0);if(!nw.length||!nw[0].arr)return {added:nw.length,arr:false};o.editArray(nw[0],{rows:3});return {added:nw.length,arr:true,after:S.objs.filter(x=>x.arr&&x.arr.id===nw[0].arr.id).length,cols:nw[0].arr.cols}},n0);
   add(R,'s-array-edit','a dragged row of one item is an array; Rows=3 triples it',r.arr&&r.after===r.cols*3,r)}
  return R}},
  /* a dragged workstation set becomes a set array; Rows and Gap down rebuild every cell */
{id:'s-set-array',from:'desktop',open:{sample:true},
 run:async(pg,{b,add})=>{const R=[],e0=()=>pg.errs.length;
  {await ev(pg,()=>{if(document.querySelector('#d-lib').hidden)document.querySelector('#t-lib').click()});await pg.waitForTimeout(100);await libClick(pg,'Workstation set');await pg.waitForTimeout(100);
   const n0=await n(pg);const k=await ev(pg,()=>window.__osp.V.k);const a=await C(pg,0.62,0.2);await mdrag(pg,a,[a[0]+2500*k,a[1]+3800*k],14);await ev(pg,()=>window.__osp.setTool('select'));
   const r=await ev(pg,n0=>{const o=window.__osp,S=o.S();const nw=S.objs.slice(n0);const m=nw[0];if(!m||!m.arr||!m.arr.set)return {set:false,added:nw.length};const id=m.arr.id;const per=m.arr.set;
     o.editArray(m,{rows:3,cols:2});const mem=S.objs.filter(x=>x.arr&&x.arr.id===id);const sel1=[...o.sel()].length;const m2=S.objs.find(x=>x.arr&&x.arr.id===id);o.editArray(m2,{gy:2000});const desks=S.objs.filter(x=>x.arr&&x.arr.id===id&&/^WS/.test(x.code));const ys=[...new Set(desks.map(x=>x.y))].sort((a,b)=>a-b);
     const cnt=S.objs.filter(x=>x.arr&&x.arr.id===id).length;o.undo();o.undo();const back=S.objs.length-n0;return {set:true,per,members:mem.length,want:per*6,selAfter:sel1,pitch:ys[1]-ys[0],wantPitch:m2.arr.d+2000,cnt,back}},n0);
   add(R,'s-set-array','a dragged set is a set array: Rows 3 × Cols 2 gives 6 cells, Gap down moves rows, editor keeps one cell selected, undo restores',r.set&&r.members===r.want&&r.selAfter===1&&r.pitch===r.wantPitch&&r.cnt===r.want,r)}
  return R}},
  /* Shift while dragging keeps the move on one axis */
{id:'s-axis-shift',from:'desktop',open:{sample:true},
 run:async(pg,{b,add})=>{const R=[],e0=()=>pg.errs.length;
  {const it=await ev(pg,()=>{const S=window.__osp.S();const it=S.objs.find(o=>o.t==='item'&&/^WS/.test(o.code));const el=document.querySelector(`[data-id="${it.id}"]`);const r=el.getBoundingClientRect();return {id:it.id,x:r.left+r.width/2,y:r.top+r.height/2,ox:it.x,oy:it.y}});
   await pg.mouse.move(it.x,it.y);await pg.mouse.down();await pg.mouse.move(it.x+6,it.y+4);await pg.keyboard.down('Shift');for(let i=1;i<=10;i++){await pg.mouse.move(it.x+8*i,it.y+5*i);await pg.waitForTimeout(16)}await pg.mouse.up();await pg.keyboard.up('Shift');await pg.waitForTimeout(100);
   const r=await ev(pg,id=>{const o=window.__osp.S().objs.find(x=>x.id===id);return [o.x,o.y]},it.id);await ev(pg,()=>window.__osp.undo());add(R,'s-axis-shift','Shift-drag moves along one axis only',r[0]-it.ox>0&&r[1]-it.oy===0,{dx:r[0]-it.ox,dy:r[1]-it.oy})}
  return R}},
  /* clash detection */
{id:'s-clash',from:'desktop',open:{sample:true},
 run:async(pg,{b,add})=>{const R=[],e0=()=>pg.errs.length;
  {const r=await ev(pg,()=>{const o=window.__osp,S=o.S();const d=S.objs.find(x=>x.t==='item'&&/^WS/.test(x.code));const c=Object.assign({},d,{id:'clashA',x:d.x+100});S.objs.push(c);const cc=o.clash();const hit=(cc.bad&&(cc.bad.size??Object.keys(cc.bad).length))||0;S.objs.pop();o.clash();return {hit}});
   add(R,'s-clash','overlapping desks are reported as a clash',r.hit>0,r)}
  return R}},
  /* lock */
{id:'s-lock',from:'desktop',open:{sample:true},
 run:async(pg,{b,add})=>{const R=[],e0=()=>pg.errs.length;
  {const r=await ev(pg,()=>{const o=window.__osp,S=o.S();document.querySelector('#b-lock').click();const l1=S.locked;document.querySelector('#b-lock').click();return {l1,l2:S.locked}});add(R,'s-lock','lock toggles on and off',r.l1===true&&r.l2===false,r)}
  return R}},
  /* 8 Dec 2026: stretch handles: one selected item shows eight; dragging the right-hand one 600 mm makes a 1400 desk 2000 wide with its left side where it was, its
     name follows ("… 2000 x 700"), and one undo puts it back; SketchUp-style axes are drawn through the origin, solid and dotted */
{id:'s-stretch',from:'desktop',open:{sample:true},
 run:async(pg,{b,add})=>{const R=[],e0=()=>pg.errs.length;
  {await ev(pg,()=>{const o=window.__osp;if(!document.querySelector('#ai-panel').hidden)document.querySelector('[data-ai=close]').click();o.newTab(o.blankPlan());o.aiRun([{do:'room',name:'S',x:-3000,y:-2000,w:9000,h:6000},{do:'place',code:'WS1470',x:2000,y:1000}]);o.fit();const id=o.S().objs.find(x=>x.t==='item').id;o.setSel([id]);o.render()});await pg.waitForTimeout(250);
   const p=await ev(pg,()=>{const hs=document.querySelectorAll('[data-sh]'),r=document.querySelector('[data-sh=e] rect:not(.hit)').getBoundingClientRect();return {n:hs.length,x:r.left+r.width/2,y:r.top+r.height/2,k:window.__osp.V.k}});
   await pg.mouse.move(p.x,p.y);await pg.mouse.down();await pg.mouse.move(p.x+300*p.k,p.y,{steps:3});await pg.mouse.move(p.x+600*p.k,p.y,{steps:3});await pg.mouse.up();await pg.waitForTimeout(200);
   const a=await ev(pg,()=>{const x=window.__osp.S().objs.find(x=>x.t==='item');return {name:x.name,w:x.w,d:x.d,left:x.x-x.w/2}});await pg.keyboard.press('Control+z');await pg.waitForTimeout(200);
   const u=await ev(pg,()=>{const x=window.__osp.S().objs.find(x=>x.t==='item');const ax=[...document.querySelectorAll('#L-origin line')];return {w:x.w,name:x.name,axes:ax.length,dotted:ax.filter(l=>l.getAttribute('stroke-dasharray')).length}});await ev(pg,()=>window.__osp.setSel([]));
   add(R,'s-stretch','Stretch handles and axes: a selected item has eight handles; dragging its right side 600 mm widens it from 1400 to 2000 with the left side fixed and renames it; undo restores it; red and green axes run through the origin, solid one way and dotted the other',
     p.n===8&&a.w===2000&&a.d===700&&a.left===1300&&/2000\s*[x×]\s*700/.test(a.name)&&u.w===1400&&/1400\s*[x×]\s*700/.test(u.name)&&u.axes===4&&u.dotted===2,{handles:p.n,after:a,undo:u});
   /* tidy: drop the preview and the extra plan tab this check opened, so the next checks start on the first plan */await ev(pg,async()=>{const o=window.__osp,A=o.AI(),c0=window.confirm;if(A.pending)o.aiReject();A.imp=null;if(o.aiImpUI)o.aiImpUI();window.confirm=()=>true;try{for(const t of o.tabsRaw().slice(1))o.closeTab(t)}finally{window.confirm=c0}await new Promise(r=>setTimeout(r,200))});}
  return R}},
  /* 4.6.1: plan tabs drag to reorder like browser tabs; a plain click still switches */
{id:'s-tab-drag',from:'desktop',open:{sample:true},
 run:async(pg,{b,add})=>{const R=[],e0=()=>pg.errs.length;
  {const r0=await ev(pg,async()=>{const o=window.__osp,w=t=>new Promise(r=>setTimeout(r,t));document.querySelector('#ptab-add').click();await w(200);document.querySelector('#ptab-add').click();await w(200);const ts=[...document.querySelectorAll('#ptabs .ptab')];const a=ts[0].getBoundingClientRect(),z=ts[ts.length-1].getBoundingClientRect();return {cur0:o.curTab().id,ids:ts.map(t=>t.dataset.tab),from:[a.left+20,a.top+a.height/2],to:[z.right-6,z.top+z.height/2]}});
   await pg.mouse.move(r0.from[0],r0.from[1]);await pg.mouse.down();for(let i=1;i<=14;i++){await pg.mouse.move(r0.from[0]+(r0.to[0]-r0.from[0])*i/14,r0.from[1]);await pg.waitForTimeout(12)}await pg.mouse.up();await pg.waitForTimeout(150);
   const r=await ev(pg,async r0=>{const o=window.__osp,w=t=>new Promise(r=>setTimeout(r,t));const ids=[...document.querySelectorAll('#ptabs .ptab')].map(t=>t.dataset.tab),raw=o.tabsRaw().map(t=>t.id),cur=o.curTab().id;
     const first=document.querySelector('#ptabs .ptab');first.click();await w(200);const sw=o.curTab().id===ids[0];/* tidy: close the two extra tabs, back to the first plan */for(const t of o.tabsRaw().slice())if(t.id!==r0.ids[0])o.closeTab(t);await w(200);return {ids,raw,cur,sw,left:o.tabsRaw().length}},r0);
   add(R,'s-tab-drag','plan tabs: dragging the first tab past the others moves it to the end, the open plan stays open, and a click still switches tabs',r0.ids.length>=2&&r.ids.length===r0.ids.length&&r.ids[r.ids.length-1]===r0.ids[0]&&r.ids.join()===r.raw.join()&&r.cur===r0.cur0&&r.sw&&r.left===1,{before:r0.ids,...r})}
  return R}},
  /* Details after Undo and Redo (backlog, 18 Dec 2026): a room's Width typed in Details, then Ctrl+Z and Ctrl+Y with the room still selected */
{id:'s-undo-details',open:{sample:false,viewport:{width:1400,height:900}},
 run:async(pg,{add})=>{const R=[];const d={};try{
   await ev(pg,()=>{const o=window.__osp,p=o.blankPlan();o.newTab(p);o.addObjs([{id:'r1',t:'room',name:'Office',pts:[[0,0],[6000,0],[6000,4000],[0,4000]],gid:null}],false);o.fit();o.selectIds(['r1'])});await pg.waitForTimeout(400);
   const rd=()=>ev(pg,()=>[document.querySelectorAll('#p-sel input')[1].value,window.__osp.byId('r1').pts[1][0]]);
   d.w0=await rd();const w=pg.locator('#p-sel input').nth(1);await w.fill('8000');await w.press('Enter');await pg.waitForTimeout(400);d.typed=await rd();
   const c=await ev(pg,()=>{const v=window.__osp.view(),r=document.querySelector('#plan').getBoundingClientRect();return [r.left+(3000-v.x)*v.k,r.top+(2000-v.y)*v.k]});await pg.mouse.click(c[0],c[1]);await pg.waitForTimeout(300);await pg.keyboard.press('Control+z');await pg.waitForTimeout(500);d.undo=await rd();
   await pg.keyboard.press('Control+y');await pg.waitForTimeout(500);d.redo=await rd();d.errs=pg.errs.slice(0,3)}catch(e){d.err=String(e).slice(0,200)}
  add(R,'s-undo-details','Details follows Undo and Redo: a room\'s Width typed as 8000 reads 6000 again after Ctrl+Z and 8000 after Ctrl+Y while the room stays selected',!d.err&&d.w0[0]==='6000'&&d.typed.join()==='8000,8000'&&d.undo.join()==='6000,6000'&&d.redo.join()==='8000,8000'&&!d.errs.length,d);return R}},
];
