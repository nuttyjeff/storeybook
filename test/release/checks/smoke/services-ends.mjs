/* smoke checks: the owner's review of the services demo office (20 Dec 2026). Labels that keep clear, the notice on a shared (typical) floor,
   see-through runs, sanitary fittings, connections and open ends. Each check gets its own fresh page (see the folder runner in ../smoke.mjs).
   Every check fails on the code before this work: riser labels ran into one string, a run's label sat on the room name, nothing was said while
   drawing on a typical floor, runs were drawn solid, the Library had no WC, basin or urinal, and nothing knew what a run end touched. */
import {ev,libClick,C} from './_lib.mjs';
const w=(pg,ms)=>pg.waitForTimeout(ms);
const ROOM={id:'r1',t:'room',name:'Office',pts:[[0,0],[9000,0],[9000,6000],[0,6000]],gid:null};
const plan=async(pg,objs)=>{await ev(pg,R=>{const o=window.__osp;o.newTab(o.blankPlan());o.addObjs(JSON.parse(JSON.stringify(R)),false);o.fit()},objs||[ROOM]);await w(pg,300)};
/* L: [{run:[id,sys,[a],[b],{sd|z}]}, {riser:[id,sys,[p]]}, {lib:[id,code,x,y,extra]}] */
const put=(pg,L)=>ev(pg,L=>{const o=window.__osp,out=[];L.forEach(q=>{
  if(q.run){const[id,sys,a,b,lv]=q.run,r=o.svcNew([a,b],sys);r.id=id;if(lv&&lv.z!=null){delete r.sd;r.z=lv.z}else if(lv&&lv.sd!=null)r.sd=lv.sd;out.push(r)}
  else if(q.riser){const[id,sys,p]=q.riser,r=o.svcRiserNew(p,sys);r.id=id;out.push(r)}
  else{const[id,code,x,y,ex]=q.lib,d=o.devFromLib(code,x,y);if(!d)throw new Error('no library item '+code);d.id=id;if(ex)Object.assign(d,ex);out.push(d)}});o.addObjs(out,false);o.selectIds([]);o.draw();return out.length},L);
const fin=(pg,d,ok)=>{d.errs=pg.errs.slice(0,3);d.ok=ok;return{pass:ok.every(Boolean)&&!pg.errs.length,detail:d}};
const DESK={sample:false,viewport:{width:1400,height:900}},PHONE={phone:true,sample:false};
/* screen boxes of the plan's labels */
const boxes=(pg,sel)=>ev(pg,sel=>[...document.querySelectorAll(sel)].filter(e=>e.getClientRects().length).map(e=>{const r=e.getBoundingClientRect();return{t:e.textContent,x0:r.left,y0:r.top,x1:r.right,y1:r.bottom}}),sel);
const hit=(a,b)=>a.x0<b.x1-1&&b.x0<a.x1-1&&a.y0<b.y1-1&&b.y0<a.y1-1;
const anyHit=L=>{for(let i=0;i<L.length;i++)for(let j=i+1;j<L.length;j++)if(hit(L[i],L[j]))return[L[i].t,L[j].t];return null};
const detailsText=async(pg,id)=>{await ev(pg,id=>{const o=window.__osp;o.selectIds([id]);o.showTab('sel');o.draw()},id);await w(pg,200);return ev(pg,()=>document.querySelector('#p-sel').innerText)};
/* five risers in a services shaft, 250 apart, with the whole office on screen */
const SHAFT=async pg=>{await plan(pg);await put(pg,[{lib:['sh','SH1015',7000,3000]},{riser:['r1','chw',[6700,2600]]},{riser:['r2','spm',[6950,2600]]},{riser:['r3','dw',[7200,2600]]},{riser:['r4','dr',[6700,3000]]},{riser:['r5','ea',[7000,3200]]}]);await ev(pg,()=>window.__osp.fit());await w(pg,300)};
const DUCT_THRU=async pg=>{await plan(pg);await put(pg,[{run:['sa1','sa',[500,3000],[8500,3000]]}]);await ev(pg,()=>window.__osp.fit());await w(pg,300)};
export const checks=[
{id:'s-ends-risers',name:'Five risers in one services shaft: their labels (CHW riser, SPM riser, DW riser, DR riser, EA riser) are all on the plan and no two overlap; they are listed beside the shaft with a leader to each',
 open:DESK,timeout:120000,
 run:async(pg)=>{const d={};try{await SHAFT(pg);const L=(await boxes(pg,'#plan text.svc-lbl')).filter(b=>/riser$/.test(b.t));d.L=L.map(b=>b.t);d.hit=anyHit(L);d.ldr=await ev(pg,()=>document.querySelectorAll('#plan .svc-ldr').length);
   return fin(pg,d,[L.length===5,!d.hit,d.ldr===5])}catch(e){d.err=String(e).slice(0,300);return{pass:false,detail:d}}}},
{id:'s-ends-runlbl',name:'A supply duct straight through the middle of an office: its label "SA 400×300" is on the plan and clear of the room\'s name and area',
 open:DESK,timeout:120000,
 run:async(pg)=>{const d={};try{await DUCT_THRU(pg);const R=await boxes(pg,'#plan text.room-lbl,#plan text.room-area'),S=(await boxes(pg,'#plan text.svc-lbl')).filter(b=>/^SA 400×300$/.test(b.t));d.R=R;d.S=S;
   return fin(pg,d,[R.length===2,S.length===1,S.length===1&&!R.some(r=>hit(r,S[0]))])}catch(e){d.err=String(e).slice(0,300);return{pass:false,detail:d}}}},
{id:'s-ends-typical',name:'On a typical floor the first change to the shared layout shows one line naming the floors that change too (L2, L3) with Make this floor unique and Keep shared; Make this floor unique keeps the new wall on L1 only. On L2, Keep shared hides it and the next change does not bring it back',
 open:DESK,timeout:150000,
 run:async(pg)=>{const d={};try{
   const note=()=>ev(pg,()=>{const e=document.querySelector('#typ-note');return e&&!e.hidden&&e.getClientRects().length?e.innerText:null});
   const ids=await ev(pg,()=>{const o=window.__osp;o.newTab(o.blankPlan());o.aiRun([{do:'add_floor',total:3}]);o.aiRun([{do:'room',name:'Office',x:0,y:0,w:6000,h:4000}]);o.fit();o.draw();return o.S().bld.levels.map(l=>l.id)});await w(pg,300);
   d.n0=await note();
   const wall=id=>ev(pg,id=>{const o=window.__osp;o.checkpoint();o.addObjs([{id,t:'wall',pts:[[3000,0],[3000,4000]],th:100,gid:null}],false);o.draw()},id);
   /* furniture is each floor's own: no notice */await put(pg,[{lib:['d1','WS1470',1500,1500]}]);await w(pg,350);d.nF=await note();
   await wall('w1');await w(pg,350);d.n1=await note();
   await ev(pg,()=>document.querySelector('#typ-note [data-typ="uniq"]').click());await w(pg,300);
   d.u=await ev(pg,()=>{const o=window.__osp,b=o.S().bld;return{l1:b.levels[0].unique,l2:b.levels[1].unique,inL1:!!o.byId('w1'),inTyp:(b.typical||[]).some(x=>x.id==='w1'),hidden:document.querySelector('#typ-note').hidden}});
   await ev(pg,id=>window.__osp.switchFloor(id),ids[1]);await w(pg,300);await wall('w2');await w(pg,350);d.n2=await note();
   await ev(pg,()=>document.querySelector('#typ-note [data-typ="keep"]').click());await w(pg,200);await ev(pg,()=>{const o=window.__osp;o.checkpoint();o.addObjs([{id:'w3',t:'wall',pts:[[0,2000],[3000,2000]],th:100,gid:null}],false);o.draw()});await w(pg,400);d.n3=await note();
   d.l2wall=await ev(pg,()=>{const o=window.__osp;return o.S().bld.levels[1].unique===false&&!!o.byId('w3')});
   return fin(pg,d,[d.n0===null,d.nF===null,!!d.n1&&/L1 shares its layout/.test(d.n1)&&/change on L2, L3 too/.test(d.n1)&&/Make this floor unique/.test(d.n1)&&/Keep shared/.test(d.n1),
     d.u.l1===true&&d.u.l2===false&&d.u.inL1&&!d.u.inTyp&&d.u.hidden,!!d.n2&&/L2 shares its layout/.test(d.n2)&&/L3 too/.test(d.n2)&&!/L1/.test(d.n2.replace('L2 shares','')),d.n3===null,d.l2wall])}catch(e){d.err=String(e).slice(0,300);return{pass:false,detail:d}}}},
{id:'s-ends-see',name:'A supply duct over a desk is drawn see-through on the plan: the duct\'s fill shows at 0.45 to 0.55 opacity (owner, 20 Dec 2026: 50 percent), its outline solid, the desk under it is drawn; the services legend swatches stay solid',
 open:DESK,timeout:120000,
 run:async(pg)=>{const d={};try{await plan(pg);await put(pg,[{lib:['d1','WS1470',4000,3000]},{run:['sa1','sa',[500,3000],[8500,3000]]}]);await w(pg,200);
   d.v=await ev(pg,()=>{const eff=e=>{let a=1;for(let n=e;n&&n.id!=='plan';n=n.parentElement)a*=+getComputedStyle(n).opacity;return a};const p=document.querySelector('#plan path.trunk.svc[data-id="sa1"]'),ol=document.querySelector('#plan .svc-ol'),desk=document.querySelector('#plan [data-id="d1"]'),sw=document.querySelector('#svc-legend li i');
     return{fill:p?eff(p):null,ol:ol?eff(ol):null,desk:!!desk,sw:sw?eff(sw)*+getComputedStyle(sw).opacity:null}});
   return fin(pg,d,[d.v.fill>=0.45&&d.v.fill<=0.55,d.v.ol===1,d.v.desk,d.v.sw===1])}catch(e){d.err=String(e).slice(0,300);return{pass:false,detail:d}}}},
{id:'s-ends-sanitary',name:'The Library has WC, wash basin and urinal under Sanitary, beside the sink unit; a WC placed from the Library is on the plan and in the schedule',
 open:DESK,timeout:120000,
 run:async(pg)=>{const d={};try{await plan(pg);
   d.lib=await ev(pg,()=>{const o=window.__osp;o.libOpenAll();const rows=[...document.querySelectorAll('#lib-list .lib-row')].map(r=>r.textContent);const L=['WC4070','WB6045','UR4035','PS9060'].map(c=>{const q=o.devFromLib(c,0,0);return q?[q.name,q.cat,q.shape,q.mount||'floor']:null});return{L,rows:['WC (water closet)','Wash basin','Urinal'].map(n=>rows.some(t=>t.includes(n))),grp:document.querySelector('#lib-list').textContent.includes('Sanitary')}});
   await libClick(pg,'WC \\(water closet\\)');await w(pg,200);const p=await C(pg,0.5,0.5);await pg.mouse.move(p[0],p[1]);await w(pg,100);await pg.mouse.click(p[0],p[1]);await w(pg,300);await pg.keyboard.press('Escape');
   d.placed=await ev(pg,()=>window.__osp.S().objs.filter(o=>o.code==='WC4070').length);d.sch=await ev(pg,()=>JSON.stringify(window.__osp.schedData().lines.filter(l=>/WC|basin|Urinal/.test(l.name))));
   const L=d.lib.L;return fin(pg,d,[L[0]&&L[0][1]==='Sanitary'&&L[0][2]==='wc',L[1]&&L[1][3]==='wall'&&L[1][2]==='basin',L[2]&&L[2][3]==='wall'&&L[2][2]==='urinal',!!L[3],d.lib.rows.every(Boolean),d.lib.grp,d.placed===1,/WC4070/.test(d.sch)])}catch(e){d.err=String(e).slice(0,300);return{pass:false,detail:d}}}},
{id:'s-ends-ahu',name:'A supply duct that ends on an air handling unit: its Details read "Connects: Air handling unit", that end is not an open end, the unit\'s Details list the duct and the schedule gives it 1 connection',
 open:DESK,timeout:120000,
 run:async(pg)=>{const d={};try{await plan(pg);await put(pg,[{lib:['ahu','AHU',4000,3000]},{run:['sa1','sa',[1000,3000],[3000,3000]]}]);
   d.t=await detailsText(pg,'sa1');d.u=await detailsText(pg,'ahu');d.ends=await ev(pg,()=>window.__osp.svcEndsAll()[0].list.map(c=>c.id+':'+c.e));d.sch=await ev(pg,()=>window.__osp.svcConnSched());
   return fin(pg,d,[/Connects: Air handling unit\./.test(d.t),/Open end: the start touches nothing/.test(d.t),JSON.stringify(d.ends)==='["sa1:0"]',/Runs connected: Supply air duct SA 400×300/.test(d.u),d.sch.length===1&&d.sch[0].n===1])}catch(e){d.err=String(e).slice(0,300);return{pass:false,detail:d}}}},
{id:'s-ends-open',name:'A chilled water pipe that starts and ends in mid air is listed twice under Open ends · services in Checks; a branch ending on its main and a pipe ending in its riser are not; clicking a row selects the pipe and zooms to that end',
 open:DESK,timeout:120000,
 run:async(pg)=>{const d={};try{await plan(pg);await put(pg,[{run:['chw1','chw',[1000,5000],[6000,5000]]},{run:['spm1','spm',[500,1000],[8500,1000]]},{run:['spb1','spb',[3000,1000],[3000,2500]]},{lib:['h1','SPRH',3000,2500]},{riser:['rs','dw',[8000,4000]]},{run:['dw1','dw',[8000,4000],[8000,2000]]},{lib:['v1','VLV',8000,2000]}]);
   await ev(pg,()=>window.__osp.showTab('fire'));await w(pg,400);
   d.rows=await ev(pg,()=>[...document.querySelectorAll('#chk-ends [data-svce-row]')].map(b=>b.textContent));d.head=await ev(pg,()=>{const e=document.querySelector('#chk-ends');return e?e.textContent.slice(0,120):null});
   const k0=await ev(pg,()=>window.__osp.V.k);await ev(pg,()=>{const b=[...document.querySelectorAll('#chk-ends [data-svce-row]')].find(b=>/Chilled water pipe CHW ø100, end/.test(b.textContent));b.click()});await w(pg,400);
   d.after=await ev(pg,()=>{const o=window.__osp,r=document.querySelector('#plan').getBoundingClientRect(),V=o.V;return{sel:o.sel(),k:V.k,sx:r.left+(6000-V.x)*V.k,sy:r.top+(5000-V.y)*V.k,r:[r.left,r.top,r.right,r.bottom]}});d.k0=k0;
   const A=d.after,on=A.sx>A.r[0]&&A.sx<A.r[2]&&A.sy>A.r[1]&&A.sy<A.r[3];
   return fin(pg,d,[d.rows.filter(t=>/Chilled water pipe CHW ø100/.test(t)).length===2,!d.rows.some(t=>/Sprinkler branch|Domestic water/.test(t)),/Open ends · services/.test(d.head||''),JSON.stringify(A.sel)==='["chw1"]',A.k>k0,on])}catch(e){d.err=String(e).slice(0,300);return{pass:false,detail:d}}}},
{id:'s-ends-drain',name:'A drainage pipe on L1 that runs under a WC on L2 is connected to it: the pipe\'s Details say it is under the WC on L2 and drains it; the WC\'s Details say it drains to the pipe on L1; a drain on L1 that ends under the WC is not an open end',
 open:DESK,timeout:150000,
 run:async(pg)=>{const d={};try{await plan(pg);const ids=await ev(pg,()=>{const o=window.__osp;o.aiRun([{do:'add_floor',total:2}]);return o.S().bld.levels.map(l=>l.id)});await w(pg,200);
   await ev(pg,id=>window.__osp.switchFloor(id),ids[1]);await w(pg,200);await put(pg,[{lib:['wc','WC4070',5000,3000]}]);
   await ev(pg,id=>window.__osp.switchFloor(id),ids[0]);await w(pg,200);await put(pg,[{run:['dr1','dr',[2000,3000],[8000,3000]]},{run:['dr2','dr',[5000,5500],[5000,3100]]}]);
   d.p=await detailsText(pg,'dr1');d.hit=await ev(pg,()=>window.__osp.svcEndHit('dr2',1));d.open=await ev(pg,()=>window.__osp.svcEndsAll()[0].list.map(c=>c.id+':'+c.e));
   await ev(pg,id=>window.__osp.switchFloor(id),ids[1]);await w(pg,200);d.wc=await detailsText(pg,'wc');
   return fin(pg,d,[/Under WC \(water closet\) on L2: drains it through the slab/.test(d.p),/Drains to Drainage pipe DR ø100 on L1, under the slab/.test(d.wc),!!d.hit&&d.hit.k==='above'&&d.hit.id==='wc',!d.open.includes('dr2:1')&&d.open.includes('dr2:0')])}catch(e){d.err=String(e).slice(0,300);return{pass:false,detail:d}}}},
{id:'p-ends-phone',name:'Phone (iPhone 13): five riser labels in a shaft do not overlap, a duct\'s label keeps clear of the room name, and the typical-floor notice fits the screen with both buttons at least 36 px tall',
 open:PHONE,timeout:150000,
 run:async(pg)=>{const d={};try{await SHAFT(pg);const L=(await boxes(pg,'#plan text.svc-lbl')).filter(b=>/riser$/.test(b.t));d.risers=L.length;d.hit1=anyHit(L);
   await DUCT_THRU(pg);const R=await boxes(pg,'#plan text.room-lbl,#plan text.room-area'),S=(await boxes(pg,'#plan text.svc-lbl')).filter(b=>/^SA 400×300$/.test(b.t));d.S=S.length;d.hit2=S.length?R.some(r=>hit(r,S[0])):true;
   await ev(pg,()=>{const o=window.__osp;o.newTab(o.blankPlan());o.aiRun([{do:'add_floor',total:2}]);o.aiRun([{do:'room',name:'Office',x:0,y:0,w:6000,h:4000}]);o.fit();o.draw()});await w(pg,300);
   await ev(pg,()=>{const o=window.__osp;o.checkpoint();o.addObjs([{id:'w1',t:'wall',pts:[[3000,0],[3000,4000]],th:100,gid:null}],false);o.draw()});await w(pg,400);
   d.n=await ev(pg,()=>{const e=document.querySelector('#typ-note');if(!e||e.hidden)return null;const r=e.getBoundingClientRect();return{l:r.left,r:r.right,t:r.top,b:r.bottom,vw:innerWidth,vh:innerHeight,btn:[...e.querySelectorAll('button')].map(b=>b.getBoundingClientRect().height)}});
   const n=d.n;return fin(pg,d,[d.risers===5,!d.hit1,d.S===1,!d.hit2,!!n&&n.l>=0&&n.r<=n.vw&&n.t>=0&&n.b<=n.vh&&n.btn.length===2&&n.btn.every(h=>h>=36)])}catch(e){d.err=String(e).slice(0,300);return{pass:false,detail:d}}}}
];
