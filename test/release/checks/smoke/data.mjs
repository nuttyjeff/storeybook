/* smoke checks: plan data: snapshots, checks and exports, plan file, cost, GFA, revisions, My plans. Each check gets its own fresh page (see the folder runner in ../smoke.mjs).
   Moved here from the desktop group of smoke.mjs (12 Dec 2026) with their code unchanged: each opens the sample plan,
   as the group did first; from: names the group, whose "left no console errors" check also counts the errors on these pages.
   A check that records several ids lists the others in also: and records each with add(R,id,name,pass,detail) */
import {ev,C} from './_lib.mjs';
export const checks=[
  /* snapshots and compare */
{id:'s-snap',from:'desktop',open:{sample:true},
 run:async(pg,{b,add})=>{const R=[],e0=()=>pg.errs.length;
  {const r=await ev(pg,()=>{const o=window.__osp,S=o.S();const b=(S.snaps||[]).length;o.snapTake('release');const a=S.snaps.length;const id=S.snaps[S.snaps.length-1].id;let cmp=true;try{o.snapCompare(id)}catch(e){cmp=false}return {b,a,cmp,hasUnderlay:JSON.stringify(S.snaps[S.snaps.length-1]).includes('"src"')}});
   add(R,'s-snap','snapshot taken, compare runs, snapshot carries no underlay image',r.a===r.b+1&&r.cmp&&!r.hasUnderlay&&e0()===0,r)}
  return R}},
  /* MIG, exits, exports */
{id:'s-mig',also:['s-egress','s-dxf','s-ifc'],from:'desktop',open:{sample:true},
 run:async(pg,{b,add})=>{const R=[],e0=()=>pg.errs.length;
  {const r=await ev(pg,()=>{const o=window.__osp,S=o.S();const cb=document.querySelector('#s-mig');const was=cb.checked;if(!was){cb.checked=true;cb.dispatchEvent(new Event('change'))}const code=[...o.migMap().keys()][0];const room=Object.assign({},S.objs.find(x=>x.t==='room'),{ent:code});const mig=o.migRoom(room);if(!was){cb.checked=false;cb.dispatchEvent(new Event('change'))}let eg=null;try{eg=o.egressCompute()}catch(e){eg='ERR '+e.message}const dxf=o.exportDXF();const ifc=o.exportIFC();return {mig:!!mig,eg:eg!=null&&!String(eg).startsWith('ERR'),dxf:typeof dxf==='string'&&dxf.includes('ENTITIES')&&dxf.length>5000,ifc:typeof ifc==='string'&&ifc.startsWith('ISO-10303')&&ifc.includes('IFCWALL')}});
   add(R,'s-mig','MIG check evaluates a room',r.mig);add(R,'s-egress','exits check computes',r.eg);add(R,'s-dxf','DXF export has an ENTITIES section',r.dxf);add(R,'s-ifc','IFC export is STEP with walls',r.ifc)}
  return R}},
  /* building: floors and plan JSON */
{id:'s-plan-json',from:'desktop',open:{sample:true},
 run:async(pg,{b,add})=>{const R=[],e0=()=>pg.errs.length;
  {const r=await ev(pg,()=>{const o=window.__osp,S=o.S();const tabs=o.tabs();const j=JSON.parse(o.planJSON());return {tabs:tabs.length,v:j.v,objs:j.objs.length,bld:!!S.bld}});add(R,'s-plan-json','plan serialises with version, objects and building',r.v>=6&&r.objs>100&&r.bld,r)}
  return R}},
  /* 4.6.1: cost estimate (A&A / new build, rate × GFA, own GFA, undo, saved) */
{id:'s-cost',from:'desktop',open:{sample:true},
 run:async(pg,{b,add})=>{const R=[],e0=()=>pg.errs.length;
  {const r=await ev(pg,async()=>{const o=window.__osp,S=o.S(),q=s=>document.querySelector(s),w=t=>new Promise(r=>setTimeout(r,t));if(q('#d-insp').hidden)q('#t-insp').click();q('[data-tab=sch]').click();await w(150);
     const ty=q('#cost-box [data-cost-type=nb]');ty.click();await w(80);const rate=q('#cost-rate');rate.focus();rate.value='4000';rate.dispatchEvent(new Event('input',{bubbles:true}));rate.dispatchEvent(new Event('change',{bubbles:true}));rate.blur();await w(80);
     const c1=o.costCalc(),shown=q('#cost-total').textContent;const g=q('#cost-gfa');g.focus();g.value='1000';g.dispatchEvent(new Event('input',{bubbles:true}));g.dispatchEvent(new Event('change',{bubbles:true}));g.blur();await w(80);const c2=o.costCalc();
     const saved=JSON.parse(o.planJSON()).cost;o.undo();await w(80);const c3=o.costCalc();q('[data-tab=sel]').click();
     return {type:c1.type,m:c1.measured,t1:Math.round(c1.total),shown,t2:c2.total,saved,undoGfa:c3.override}});
   add(R,'s-cost','cost: New build rate × measured GFA shows as the total; own GFA overrides; saved with the plan; undo puts the GFA back',r.type==='nb'&&r.m>0&&r.t1===Math.round(4000*r.m)&&/S\$ [\d,]+/.test(r.shown)&&r.t2===4000000&&r.saved&&r.saved.type==='nb'&&r.saved.rate.nb===4000&&r.undoGfa===false,r)}
  return R}},
  /* 4.6.1: GFA basis: internal is the floor plate less the external wall band (A − P·t + 4t²), external is the full plate */
{id:'s-gfa-basis',from:'desktop',open:{sample:true},
 run:async(pg,{b,add})=>{const R=[],e0=()=>pg.errs.length;
  {const r=await ev(pg,async()=>{const o=window.__osp,q=s=>document.querySelector(s),w=t=>new Promise(r=>setTimeout(r,t));q('[data-tab=sch]').click();await w(120);const fp=o.floorPlate();const t=o.P().wall||150;
     let A=0,Per=0;fp.forEach(p=>{let a=0;for(let i=0;i<p.length;i++){const u=p[i],v=p[(i+1)%p.length];a+=u[0]*v[1]-v[0]*u[1];Per+=Math.hypot(v[0]-u[0],v[1]-u[1])}A+=Math.abs(a/2)});
     q('#cost-box [data-gfa-b=ext]').click();await w(80);const ext=o.costCalc().measured;q('#cost-box [data-gfa-b=int]').click();await w(80);const C=o.costCalc();const lbl=q('#cost-note').textContent;
     o.undo();await w(80);const back=o.costCalc().basis;q('[data-tab=sel]').click();return {ext:+ext.toFixed(2),int:+C.measured.toFixed(2),want:+((A-Per*t+4*t*t)/1e6).toFixed(2),A:+(A/1e6).toFixed(2),basis:C.basis,lbl:/inside face/.test(lbl),back}});
   add(R,'s-gfa-basis','cost: GFA can be measured to the inside or the outside face of the external walls; internal = plate less the wall band; undo goes back',r.basis==='int'&&r.ext===r.A&&Math.abs(r.int-r.want)<0.05&&r.int<r.ext&&r.lbl&&r.back==='ext',r)}
  return R}},
  /* 4.6.1: revisions and revision clouds: issue Rev 1, change two things, compare: clouds drawn round them, tagged △2; the revision table is listed */
{id:'s-rev-clouds',from:'desktop',open:{sample:true},
 run:async(pg,{b,add})=>{const R=[],e0=()=>pg.errs.length;
  {const r=await ev(pg,async()=>{const o=window.__osp,S=o.S(),w=t=>new Promise(r=>setTimeout(r,t));o.setClouds(false);const no=o.revIssue('PDR issue');const its=S.objs.filter(x=>x.t==='item');its[0].x+=2000;its[its.length-1].y+=3000;o.render();
     o.snapCompare(o.revs().find(x=>x.no===no).snapId);/* the compare legend with its Clouds button is drawn on the next frame too: wait for it (up to 2 s) rather than a fixed 60 ms, which Safari's engine on a busy machine does not always give */for(let k=0;k<40&&!document.querySelector('#cmp-cl');k++)await w(50);await w(60);const none=document.querySelectorAll('#L-cmp .rev-cloud').length;document.querySelector('#cmp-cl').click();/* the clouds are drawn on the next frame, which a busy machine can take over 80 ms to give */for(let k=0;k<40;k++){await w(50);if(document.querySelectorAll('#L-cmp .rev-cloud').length)break}
     const clouds=document.querySelectorAll('#L-cmp .rev-cloud').length,tag=[...document.querySelectorAll('#L-cmp .rev-clouds text')].map(t=>t.textContent);const boxes=o.cloudBoxes().length;
     its[0].x-=2000;its[its.length-1].y-=3000;o.setClouds(false);document.querySelector('#cmp-x').click();await w(40);return {no,none,clouds,boxes,tag:[...new Set(tag)],revs:o.revs().length}});
   add(R,'s-rev-clouds','revisions: Issue revision numbers it; compare shows clouds round each changed area only when Clouds is on, tagged with the next revision number',r.none===0&&r.clouds>=1&&r.clouds===r.boxes&&r.tag.join()===String(r.no+1)&&r.revs>=1,r)}
  return R}},
  /* My plans: a thumbnail per row, Export all round-trips through Import (a newer copy in the browser wins) */
{id:'s-plans-export',from:'desktop',open:{sample:false},
 run:async(pg,{b,add})=>{const R=[],e0=()=>pg.errs.length;
  /* the slow computer, each time: the empty plan the page opens with has been autosaved before the sample is opened, as for a person who looks round first. Up to 6.0.0 it went into My plans
     too; when both were written in one go they had the same time, the list then goes by the plans' ids, which are chance, and the newest row was the empty plan with no picture: this check failed
     now and then. An empty plan is no longer put there (planNew, 493), so there is one row */
  await ev(pg,async()=>{const o=window.__osp,P=o.PLANS,nap=ms=>new Promise(r=>setTimeout(r,ms));await nap(1000);document.querySelector('#m-sample').click();await nap(1000);P.flush();await P.wait(o.S().pid)});
  {const r=await ev(pg,async()=>{const o=window.__osp,P=o.PLANS;o.markDirty();await new Promise(r=>setTimeout(r,1800));P.flush();await new Promise(r=>setTimeout(r,300));const rows=await P.list();const t=await P.exportAll();const j=JSON.parse(t);const same=await P.importAll(t);
     const j2=JSON.parse(t);j2.plans=[Object.assign({},j2.plans[0],{pid:'gate-import',updated:Date.now()+5})];const imp=await P.importAll(JSON.stringify(j2));const got=await P.get('gate-import');await P.del('gate-import');
     document.querySelector('#m-plans').click();for(let k=0;k<100&&!document.querySelector('#plans-list .pt svg');k++)await new Promise(r=>setTimeout(r,50));const th=document.querySelectorAll('#plans-list .pt svg').length;const btns=!!document.querySelector('[data-pexport]')&&!!document.querySelector('[data-pimport]');document.querySelector('#plans-modal').hidden=true;
     return{rows:rows.length,of:rows.map(r=>[r.name,r.objs,!!r.thumb,r.updated-rows[0].updated].join()),thumb:!!(rows[0]&&rows[0].thumb&&/<svg/.test(rows[0].thumb)),exported:j.plans.length,same,imp,gotPid:got&&JSON.parse(got.data).pid,th,btns}});
   add(R,'s-plans-export','My plans: thumbnails drawn, the empty plan the page opened with is not among them, Export all / Import round-trip keeps pids and skips newer copies',r.thumb&&r.rows===1&&r.exported===1&&r.same.added===0&&r.imp.added===1&&r.gotPid==='gate-import'&&r.th>=1&&r.btns,r)}
  return R}},
  /* My plans: the plan is kept in the browser store, listed, duplicated, and the copy can be deleted once its tab is closed */
{id:'s-my-plans',from:'desktop',open:{sample:true},
 run:async(pg,{b,add})=>{const R=[],e0=()=>pg.errs.length;
  {const r=await ev(pg,async()=>{const o=window.__osp;const S=o.S();S.name='Gate plan';o.markDirty();await new Promise(r=>setTimeout(r,2400));const l1=await o.PLANS.list();const me=l1.find(p=>p.pid===S.pid);
     document.querySelector('#m-plans').click();await new Promise(r=>setTimeout(r,400));const rows=document.querySelectorAll('.plan-row').length,cur=!!document.querySelector('.plan-row.cur');
     document.querySelector('.plan-row.cur [data-pact=dup]').click();await new Promise(r=>setTimeout(r,2400));const copyName=o.S().name;const l2=await o.PLANS.list();const copy=l2.find(p=>p.pid===o.S().pid);
     const t=o.tabsRaw().find(t=>t.S&&t.S.pid===copy.pid)||null;const cf=window.confirm;window.confirm=()=>true;const pre={isCur:t===o.curTab(),dirty:o.isDirty(),conf:window.confirm('x'),idx:o.tabsRaw().indexOf(t),ids:o.tabsRaw().map(x=>x.id)};let cerr=null;try{o.closeTab(t||o.tabsRaw()[o.tabsRaw().length-1])}catch(e){cerr=String(e)}const closed=o.tabsRaw().length;pre.idsAfter=o.tabsRaw().map(x=>x.id);pre.curAfter=o.curTab().id;await o.PLANS.del(copy.pid);window.confirm=cf;const l3=await o.PLANS.list();const before=l2.length;
     document.querySelector('#plans-modal').hidden=true;return {stored:!!me,items:me&&me.items,rows,cur,copyName,copyStored:!!copy,afterDel:l3.length,tabs:o.tabsRaw().length,closed,cerr,found:!!t,pre,before}});
   add(R,'s-my-plans','My plans: plan stored with counts, listed as current, Duplicate opens a copy that is stored too, Delete removes it',r.stored&&r.items>100&&r.rows>=1&&r.cur&&/copy$/.test(r.copyName)&&r.copyStored&&r.afterDel===r.before-1&&r.closed===r.pre.ids.length-1,r)}
  return R}},
];
