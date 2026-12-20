/* smoke checks: pins, review, security zones and the Details tabs. Each check gets its own fresh page (see the folder runner in ../smoke.mjs).
   Moved here from the desktop group of smoke.mjs (12 Dec 2026) with their code unchanged: each opens the sample plan,
   as the group did first; from: names the group, whose "left no console errors" check also counts the errors on these pages.
   A check that records several ids lists the others in also: and records each with add(R,id,name,pass,detail) */
import {ev,C} from './_lib.mjs';
export const checks=[
  /* pins: drop, double-click opens Notes focused, Delete key removes */
{id:'s-pin-drop',also:['s-pin-dbl','s-pin-del'],from:'desktop',open:{sample:true},
 run:async(pg,{b,add})=>{const R=[],e0=()=>pg.errs.length;
  {await ev(pg,()=>window.__osp.setTool('pin'));const a=await C(pg,0.4,0.4);await pg.mouse.click(a[0],a[1]);await pg.waitForTimeout(250);
   const r1=await ev(pg,()=>({pins:window.__osp.pins().length,notes:!document.querySelector('#p-notes').hidden,focus:!!document.activeElement.dataset.pintext}));await ev(pg,()=>document.activeElement.blur());
   await ev(pg,()=>window.__osp.setTool('select'));await ev(pg,()=>document.querySelector('[data-tab=sel]').click());
   const pp=await ev(pg,()=>{const r=document.querySelector('[data-pin]').getBoundingClientRect();return [r.left+r.width/2,r.top+r.height/2]});await pg.mouse.dblclick(pp[0],pp[1]);await pg.waitForTimeout(250);
   const r2=await ev(pg,()=>({notes:!document.querySelector('#p-notes').hidden,focus:!!document.activeElement.dataset.pintext}));await ev(pg,()=>document.activeElement.blur());
   await pg.keyboard.press('Delete');const r3=await ev(pg,()=>window.__osp.pins().length);
   add(R,'s-pin-drop','dropping a pin opens Notes with the cursor in it',r1.pins>=1&&r1.notes&&r1.focus,r1);add(R,'s-pin-dbl','double-click a pin opens its note',r2.notes&&r2.focus,r2);add(R,'s-pin-del','Delete key removes the selected pin',r3===r1.pins-1,{before:r1.pins,after:r3})}
  return R}},
  /* 4.6.1: security zones: set on a room, overlay toggles on and off in 2D, room floor takes the colour in 3D */
{id:'s-zones',from:'desktop',open:{sample:true},
 run:async(pg,{b,add})=>{const R=[],e0=()=>pg.errs.length;
  {const r=await ev(pg,async()=>{const o=window.__osp,S=o.S(),q=s=>document.querySelector(s),w=t=>new Promise(r=>setTimeout(r,t));const room=S.objs.find(x=>x.t==='room');o.setZoneLayer(false);
     o.setSel([room.id]);q('[data-tab=sel]').click();await w(100);const btn=q('#p-sel [data-zone=red]');if(btn)btn.click();/* drawn on the next frame or two: wait for it (a fixed 150 ms flaked under load, 20 Dec 2026) */for(let i=0;i<20&&!(q('#L-egress .sz-red')&&!q('#sz-legend').hidden);i++)await w(50);
     const on1=o.P().layers.secz===true,drawn=!!q('#L-egress .sz-red'),leg=!q('#sz-legend').hidden,zone=o.S().objs.find(x=>x.id===room.id).zone;
     q('[data-tab=secz]').click();await w(80);const cbx=q('#p-secz [data-szshow=red]');cbx.click();/* hidden on the next frame or two: wait for it, as below (it flaked once at a fixed 100 ms, 20 Dec 2026) */let oneOff=false;for(let i=0;i<20&&!oneOff;i++){await w(50);oneOff=!q('#L-egress .sz-red')&&!q('#sz-legend').hidden}q('#p-secz [data-szshow=red]').click();/* the zone is drawn on the next frame or two; a slower engine needs longer than a fixed 100 ms */let oneOn=false;for(let i=0;i<20&&!oneOn;i++){await w(50);oneOn=!!q('#L-egress .sz-red')}const hdr=q('#b-ai');hdr.click();await w(80);const aiOpen=!q('#ai-panel').hidden;hdr.click();await w(60);const aiShut=q('#ai-panel').hidden;q('[data-tab=sel]').click();
     q('#sz-legend [data-sz=off]').click();/* redrawn on the next frame or two: wait for it, as above */let off=false;for(let i=0;i<20&&!off;i++){await w(50);off=!q('#L-egress .sz-red')&&q('#sz-legend').hidden}o.undo();await w(100);const und=o.S().objs.find(x=>x.id===room.id).zone;o.redo();await w(50);o.setSel([]);
     return {btn:!!btn,zone,on1,drawn,leg,off,und,oneOff,oneOn,aiOpen,aiShut}});
   add(R,'s-zones','security zones: Red set from Selection shows on the plan with a legend, the legend hides it, undo clears the zone',r.btn&&r.zone==='red'&&r.on1&&r.drawn&&r.leg&&r.off&&r.und==null&&r.oneOff&&r.oneOn&&r.aiOpen&&r.aiShut,r)}/* 4.6.1 later the same day: each zone colour has its own Show box; the header AI button opens and closes the AI panel */
  return R}},
  /* 4.6.1: Details tabs scroll sideways when they do not fit, with an arrow that works */
{id:'s-tabs-scroll',from:'desktop',open:{sample:true},
 run:async(pg,{b,add})=>{const R=[],e0=()=>pg.errs.length;
  {const r=await ev(pg,async()=>{const q=s=>document.querySelector(s),w=t=>new Promise(r=>setTimeout(r,t));const tb=q('#d-insp .tabs'),wr=tb.parentNode;const d=q('#d-insp');const w0=d.style.width;d.style.width='260px';await w(200);
     const ovf=tb.scrollWidth>tb.clientWidth,ar=wr.querySelector('.tabs-arr.r'),vis=!ar.hidden;ar.click();await w(600);const moved=tb.scrollLeft>0;q('[data-tab=notes]').click();await w(300);const tr=q('#tab-notes').getBoundingClientRect(),br=tb.getBoundingClientRect();const inView=tr.right<=br.right+1&&tr.left>=br.left-1;
     q('[data-tab=sel]').click();d.style.width=w0;return {ovf,vis,moved,inView}});
   add(R,'s-tabs-scroll','Details tabs: a narrow panel scrolls the tab row with its arrow, and the open tab is kept in view',r.ovf&&r.vis&&r.moved&&r.inView,r)}
  return R}},
  /* 4.6.1: review: pins keep their number, resolve stamps who and when, replies, open filter, export rows */
{id:'s-review',from:'desktop',open:{sample:true},
 run:async(pg,{b,add})=>{const R=[],e0=()=>pg.errs.length;
  {const r=await ev(pg,async()=>{const o=window.__osp,S=o.S(),q=s=>document.querySelector(s),w=t=>new Promise(r=>setTimeout(r,t));o.P().me='Tester';S.pins=[];const a=o.newPin(1000,1000);S.pins.push(a);const b=o.newPin(3000,1000);S.pins.push(b);o.render();
     o.setSel([]);q('[data-tab=notes]').click();await w(150);const cb=q(`#p-notes [data-pindone="${a.id}"]`);cb.click();await w(100);const A=S.pins.find(p=>p.id===a.id);
     const inp=q(`#p-notes [data-pinrep="${b.id}"]`);inp.value='Agreed, will move it';q(`#p-notes [data-pinrepgo="${b.id}"]`).click();await w(100);const B=S.pins.find(p=>p.id===b.id);
     q('#p-notes [data-revf=open]').click();await w(100);const listed=[...document.querySelectorAll('#p-notes [data-pindone]')].map(x=>x.dataset.pindone);const plan=[...document.querySelectorAll('#plan [data-pin] .pin-n')].map(t=>t.textContent);
     const rows=o.reviewRows();q('#p-notes [data-revf=all]').click();S.pins=[];o.render();q('[data-tab=sel]').click();
     return {nos:[a.no,b.no],done:A.done,by:A.doneBy,at:!!A.doneAt,rep:(B.replies||[]).map(x=>x.by+':'+x.text),listed,plan,hdr:rows[3]&&rows[3][2],r1:rows[4]&&rows[4].slice(0,5)}});
   add(R,'s-review','review: pins keep numbers 1 and 2, Resolved stamps the reviewer and date, a reply is kept, the Open filter lists only open pins, export has status and author',
     r.nos.join()==='1,2'&&r.done&&r.by==='Tester'&&r.at&&r.rep.join()==='Tester:Agreed, will move it'&&r.listed.length===1&&r.plan.includes('2')&&r.hdr==='Status'&&r.r1&&r.r1[2]==='Resolved'&&r.r1[4]==='Tester',r)}
  return R}},
];
