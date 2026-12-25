/* smoke checks: hard clashes between services (goal step G2, 19 Dec 2026).
   Geometry only: two solids that overlap by more than 1 mm. Each check gets its own fresh page (see the folder runner in ../smoke.mjs). Every check
   fails on the code before this work, which had no clash check for services: no list, no markers, nothing in 3D or in the AI's check.
   A new plan: ceiling 2,800 and an 800 void, so the slab soffit is at 3,600 above the floor (owner, 20 Dec 2026). A supply duct starts 30 below the soffit
   (400 x 300: underside 3,270, top 3,570), a pipe 380 below it, a tray 530 below it. Rooms are open to the soffit unless given a false ceiling. */
import {ev,to3D,touch} from './_lib.mjs';
const w=(pg,ms)=>pg.waitForTimeout(ms);
const ROOM={id:'r1',t:'room',name:'Office',pts:[[0,0],[9000,0],[9000,6000],[0,6000]],gid:null};
const plan=async(pg,rooms)=>{await ev(pg,R=>{const o=window.__osp;o.newTab(o.blankPlan());o.addObjs(JSON.parse(JSON.stringify(R)),false);o.fit()},rooms||[ROOM]);await w(pg,300)};
/* L: [{run:[id,sys,[a],[b],{sd|z}]}, {riser:[id,sys,[p]]}, {dev:[id,code,x,y]}, {lib:[id,code,x,y]}] */
const put=(pg,L)=>ev(pg,L=>{const o=window.__osp,out=[];L.forEach(q=>{
  if(q.run){const[id,sys,a,b,lv]=q.run,r=o.svcNew([a,b],sys);r.id=id;if(lv&&lv.z!=null){delete r.sd;r.z=lv.z}else if(lv&&lv.sd!=null)r.sd=lv.sd;out.push(r)}
  else if(q.riser){const[id,sys,p]=q.riser,r=o.svcRiserNew(p,sys);r.id=id;out.push(r)}
  else{const[id,code,x,y]=q.dev||q.lib,d=o.devFromLib(code,x,y);if(!d)throw new Error('no library item '+code);d.id=id;out.push(d)}});o.addObjs(out,false);o.selectIds([]);o.draw();return out.length},L);
const clashes=pg=>ev(pg,()=>window.__osp.svcClashActive().map(c=>({a:c.a,b:c.b||null,kind:c.kind,txt:c.txt,x:Math.round(c.x),y:Math.round(c.y),hidden:c.hidden})));
const pair=(L,a,b)=>L.some(c=>(c.a===a&&c.b===b)||(c.a===b&&c.b===a));
const marks=pg=>ev(pg,()=>document.querySelectorAll('#plan .svcc-m').length);
const checksTab=async pg=>{await ev(pg,()=>window.__osp.showTab('fire'));await w(pg,250);return ev(pg,()=>{const e=document.querySelector('#chk-svc');return e?{text:e.textContent,rows:[...e.querySelectorAll('[data-svcc-row]')].map(b=>b.textContent),floors:[...e.querySelectorAll('[data-svcc-floor]')].map(f=>f.textContent)}:null})};
const fin=(pg,d,ok)=>{d.errs=pg.errs.slice(0,3);d.ok=ok;return{pass:ok.every(Boolean)&&!pg.errs.length,detail:d}};
const DESK={sample:false,viewport:{width:1400,height:900}};
export const checks=[
{id:'s-g2-pipe-duct',name:'A chilled water pipe run through a supply duct at the duct\'s level is found: one clash, named "Chilled water pipe ø100 through Supply air duct 400×300", a red marker where they cross, and a row in Checks; the same pipe at its own level (380 below the soffit, under the duct) is not a clash',
 open:DESK,timeout:120000,
 run:async(pg)=>{const d={};try{await plan(pg);await put(pg,[{run:['sa1','sa',[500,1000],[8500,1000]]},{run:['chw1','chw',[4000,200],[4000,2500],{sd:100}]},{run:['chw2','chw',[6000,200],[6000,2500]]}]);
   const L=await clashes(pg),m=await marks(pg),T=await checksTab(pg);d.L=L;d.m=m;d.T=T;
   const ok1=L.length===1&&pair(L,'sa1','chw1')&&L[0].txt==='Chilled water pipe ø100 through Supply air duct 400×300'&&L[0].x===4000&&L[0].y===1000&&L[0].kind==='svc'&&!L[0].hidden;
   const ok2=m===1&&!!T&&T.rows.length===1&&/Chilled water pipe ø100 through Supply air duct 400×300, L1/.test(T.rows[0])&&/1 hard clash/.test(T.text)&&/L1 1/.test(T.text);
   return fin(pg,d,[ok1,ok2])}catch(e){d.err=String(e).slice(0,300);return{pass:false,detail:d}}}},
{id:'s-g2-tray-grille',name:'A cable tray across a return grille is found, while the grille on its own return duct is not a clash',
 open:DESK,timeout:120000,
 run:async(pg)=>{const d={};try{await plan(pg);await put(pg,[{run:['ra1','ra',[500,2000],[8500,2000]]},{dev:['g1','GRLR',3000,2000]}]);
   const g=await ev(pg,()=>{const o=window.__osp,q=o.byId('g1');return{on:q.on||null,lv:o.devLevel(q)}});d.g=g;const L0=await clashes(pg);
   /* the tray crosses the grille 50 mm into it from below */
   await put(pg,[{run:['ct1','ct',[3000,500],[3000,4000],{z:Math.round(g.lv.bot)-50}]}]);const L=await clashes(pg);d.L=[L0,L];
   const ok1=g.on==='ra1'&&L0.length===0&&L.length===1&&pair(L,'g1','ct1')&&/Cable tray 300×100/.test(L[0].txt)&&/Return grille \(RA\)/.test(L[0].txt);
   return fin(pg,d,[ok1,(await marks(pg))===1])}catch(e){d.err=String(e).slice(0,300);return{pass:false,detail:d}}}},
{id:'s-g2-joints',name:'Not clashes: a diffuser on its duct, a sprinkler head on its branch, a valve in its pipe, a corner where two supply duct pieces meet end to end, a sprinkler branch ending on the main, and a supply duct ending in its own riser',
 open:DESK,timeout:120000,
 run:async(pg)=>{const d={};try{await plan(pg);await put(pg,[{run:['sa1','sa',[500,1000],[6000,1000]]},{run:['sa2','sa',[6000,1000],[6000,4000]]},{dev:['f1','DIFS',3000,1000]},{dev:['f2','DIFS',6000,1000]},
     {run:['spm1','spm',[500,3000],[5000,3000]]},{run:['spb1','spb',[2000,3000],[2000,5000]]},{dev:['h1','SPRH',2000,4500]},{run:['chw1','chw',[500,5500],[5000,5500]]},{riser:['rs1','sa',[6000,4000]]}]);
   /* the valve's library code is looked up, not assumed */
   const vc=await ev(pg,()=>{const o=window.__osp;return o.libCodes().find(c=>{const q=o.devFromLib(c,0,0);return q&&q.shape==='dvl'})||null});if(vc)await put(pg,[{dev:['v1',vc,2500,5500]}]);
   const on=await ev(pg,()=>{const o=window.__osp;return['f1','f2','h1','v1'].map(id=>{const q=o.byId(id);return q?q.on||null:'missing'})});const L=await clashes(pg);d.on=on;d.L=L;d.vc=vc;
   const ok1=on[0]==='sa1'&&!!on[1]&&on[2]==='spb1'&&on[3]==='chw1'&&L.length===0;
   /* and the control: a second diffuser of the same system not on the duct, placed hanging into it, is a clash */
   await ev(pg,()=>{const o=window.__osp,q=o.devFromLib('DIFS',3000,1000);q.id='f9';q.p=[3000,1000];o.addObjs([q],false);const x=o.byId('f9');x.on=undefined;delete x.on;x.p=[x.x,x.y];x.sd=200;o.draw()});
   const L2=await clashes(pg);d.L2=L2;const ok2=L2.some(c=>c.a==='f9'||c.b==='f9')||(await ev(pg,()=>window.__osp.byId('f9').on))==='sa1';
   return fin(pg,d,[ok1,ok2])}catch(e){d.err=String(e).slice(0,300);return{pass:false,detail:d}}}},
{id:'s-g2-parallel',name:'Parallel runs at different levels are not clashes: a return duct straight under a supply duct, touching it, and two pipes side by side and a little apart in height; lowering the return duct\'s top 10 mm into the supply duct is',
 open:DESK,timeout:120000,
 run:async(pg)=>{const d={};try{await plan(pg);await put(pg,[{run:['sa1','sa',[500,1000],[8500,1000]]},{run:['ra1','ra',[500,1000],[8500,1000],{sd:330}]},{run:['dw1','chw',[500,3000],[8500,3000],{sd:380}]},{run:['dw2','dr',[500,3090],[8500,3090],{sd:290}]}]);
   const L0=await clashes(pg);await ev(pg,()=>{const o=window.__osp;o.byId('ra1').sd=320;o.markDirty();o.draw()});const L1=await clashes(pg);d.L=[L0,L1];
   return fin(pg,d,[L0.length===0,L1.length===1&&pair(L1,'sa1','ra1')])}catch(e){d.err=String(e).slice(0,300);return{pass:false,detail:d}}}},
{id:'s-g2-column',name:'A supply duct through a column is found and named with the column; a riser standing in a services shaft is not a clash',
 open:DESK,timeout:120000,
 run:async(pg)=>{const d={};try{await plan(pg);await put(pg,[{run:['sa1','sa',[500,1000],[8500,1000]]},{lib:['c1','C400',4000,1000]},{lib:['sh1','SH1015',7000,4000]},{riser:['rs1','chw',[7000,4000]]}]);
   const L=await clashes(pg);d.L=L;const ok1=L.length===1&&L[0].a==='sa1'&&L[0].b==='c1'&&L[0].kind==='col'&&L[0].txt==='Supply air duct 400×300 through Column 400 x 400'&&L[0].x===4000&&L[0].y===1000;
   return fin(pg,d,[ok1])}catch(e){d.err=String(e).slice(0,300);return{pass:false,detail:d}}}},
{id:'s-g2-ceiling',name:'A supply duct that a room\'s false ceiling cuts is found ("through the false ceiling of Office"), with no clash once the ceiling is lowered under it; a run raised above the slab soffit is "through the slab above"',
 open:DESK,timeout:120000,
 run:async(pg)=>{const d={};try{await plan(pg);await put(pg,[{run:['sa1','sa',[500,1000],[8500,1000]]}]);
   /* the ceiling 80 above the duct's underside (the soffit less 330), then 70 under it: from the plan's soffit, not a fixed number */
   const at=k=>ev(pg,k=>{const o=window.__osp,b=o.svcLevel(o.byId('sa1')).bot;o.byId('r1').fc=b+k;o.markDirty();o.draw();return b+k},k);d.fc=[await at(80)];const L0=await clashes(pg);
   d.fc.push(await at(-70));const L1=await clashes(pg);
   await ev(pg,()=>{const o=window.__osp;o.byId('sa1').sd=-50;o.byId('r1').fc=2000;o.markDirty();o.draw()});const L2=await clashes(pg);d.L=[L0,L1,L2];
   const ok1=L0.length===1&&L0[0].a==='sa1'&&L0[0].b==='r1'&&L0[0].kind==='ceil'&&L0[0].txt==='Supply air duct 400×300 through the false ceiling of Office';
   return fin(pg,d,[ok1,L1.length===0,L2.length===1&&L2[0].kind==='slab'&&/through the slab above/.test(L2[0].txt)])}catch(e){d.err=String(e).slice(0,300);return{pass:false,detail:d}}}},
{id:'s-g2-under',name:'A pipe that hangs wholly under the ceiling of a room that has one is named in Checks, in the review and in what an AI reads, with the floor, the room, the system and by how much; a room open to the slab, a lower ceiling and a shaft have none; and the mechanical note says "above the ceiling" only where there is a ceiling',
 open:DESK,timeout:120000,
 run:async(pg)=>{const d={};try{await plan(pg);await put(pg,[{run:['sa1','sa',[500,1000],[8500,1000]]},{run:['dw1','chw',[500,3000],[8500,3000],{sd:900}]}]);
   const look=()=>ev(pg,()=>{const o=window.__osp;o.markDirty();o.draw();const f=o.svcClashAll()[0];return{list:f.list.map(c=>c.txt),under:(f.under||[]).map(u=>[u.room,u.sys,u.ids.join(),u.mm]),rev:o.designReview({fresh:true}).issues.filter(i=>/below the (?:false )?ceiling of/.test(i.text)).map(i=>[i.sev,i.disc,i.floor,i.text]),ai:(o.aiRun([{do:'check',what:'clashes'}]).info||[]).join(' '),note:JSON.stringify(o.consultSheets())}});
   const set=v=>ev(pg,v=>{const o=window.__osp;Object.assign(o.byId('r1'),v)},v),bot=await ev(pg,()=>{const o=window.__osp;return o.svcLevel(o.byId('dw1')).bot});
   const open=await look();await set({fc:bot+140});const A=await look();await set({fc:bot-20});const low=await look();await set({fc:bot+140,name:'Services shaft'});const sh=await look();d.r=[bot,open,A,low,sh].map(x=>x.note?Object.assign({},x,{note:x.note.length}):x);
   const none=x=>x.under.length===0&&x.rev.length===0&&!/below a ceiling/.test(x.ai),say=/^Chilled water pipe: 1 piece hangs below the false ceiling of Office \([\d,]+ mm\), by 140 mm/;
   d.note=[/above the ceiling/.test(open.note),/above the ceiling/.test(A.note),/mm for services under the slab/.test(open.note)];
   return fin(pg,d,[none(open),A.list.length===0,JSON.stringify(A.under)==='[["r1","chw","dw1",140]]',A.rev.length===1&&A.rev[0][0]==='should'&&A.rev[0][1]==='mech'&&A.rev[0][2]==='L1'&&say.test(A.rev[0][3]),/Services below a ceiling: L1: Chilled water pipe: 1 piece hangs/.test(A.ai),none(low),none(sh),!d.note[0],d.note[1],d.note[2]])}catch(e){d.err=String(e).slice(0,300);return{pass:false,detail:d}}}},
{id:'s-g2-floors',name:'The count is per floor: one clash on L1 and two on L2 show as "L1 1 · L2 2" in Checks, each floor with its own heading and rows naming the floor; the AI\'s clashes check gives the same',
 open:DESK,timeout:150000,
 run:async(pg)=>{const d={};try{await plan(pg);const ids=await ev(pg,()=>{const o=window.__osp;o.aiRun([{do:'add_floor',total:3}]);return o.S().bld.levels.map(l=>l.id)});await w(pg,300);
   await put(pg,[{run:['a1','sa',[500,1000],[8500,1000]]},{run:['a2','chw',[4000,200],[4000,2500],{sd:100}]}]);
   await ev(pg,id=>window.__osp.switchFloor(id),ids[1]);await w(pg,300);await put(pg,[{run:['b1','sa',[500,1000],[8500,1000]]},{run:['b2','chw',[3000,200],[3000,2500],{sd:100}]},{run:['b3','ct',[6000,200],[6000,2500],{sd:30}]}]);
   await ev(pg,id=>window.__osp.switchFloor(id),ids[0]);await w(pg,300);
   const A=await ev(pg,()=>window.__osp.svcClashAll().map(f=>[f.name,f.list.length]));const T=await checksTab(pg);const ai=await ev(pg,()=>{const r=window.__osp.aiRun([{do:'check',what:'clashes'}]);return(r.info||[]).join('\n')});d.A=A;d.T=T;d.ai=ai;
   const ok1=JSON.stringify(A)==='[["L1",1],["L2",2],["L3",0]]';
   const ok2=!!T&&/3 hard clashes: L1 1 · L2 2/.test(T.text)&&T.floors.join('|')==='L1 · 1 clash|L2 · 2 clashes'&&T.rows.length===3&&T.rows.filter(r=>/, L2/.test(r)).length===2;
   const ok3=/Service clashes/.test(ai)&&/L1 1, L2 2/.test(ai)&&/Chilled water pipe ø100 through Supply air duct 400×300 \(ids a2, a1\)/.test(ai);
   return fin(pg,d,[ok1,ok2,ok3])}catch(e){d.err=String(e).slice(0,300);return{pass:false,detail:d}}}},
{id:'s-g2-click',name:'Clicking a clash row in Checks goes to its floor, selects both pieces and zooms to them, with the marker on screen inside the plan',
 open:DESK,timeout:150000,
 run:async(pg)=>{const d={};try{await plan(pg);const ids=await ev(pg,()=>{const o=window.__osp;o.aiRun([{do:'add_floor',total:2}]);return o.S().bld.levels.map(l=>l.id)});await w(pg,300);
   await ev(pg,id=>window.__osp.switchFloor(id),ids[1]);await w(pg,300);await put(pg,[{run:['b1','sa',[500,1000],[8500,1000]]},{run:['b2','chw',[3000,200],[3000,2500],{sd:100}]}]);
   await ev(pg,id=>window.__osp.switchFloor(id),ids[0]);await w(pg,300);await ev(pg,()=>window.__osp.fit());const k0=await ev(pg,()=>window.__osp.view().k);
   await checksTab(pg);await pg.click('#chk-svc [data-svcc-row]');await w(pg,500);
   const r=await ev(pg,()=>{const o=window.__osp,m=document.querySelector('#plan .svcc-m circle'),mr=m?m.getBoundingClientRect():null,pr=document.querySelector('#plan').getBoundingClientRect();return{act:o.S().bld.active,sel:o.sel().sort(),k:o.view().k,m:mr?[mr.left,mr.top,mr.right,mr.bottom]:null,p:[pr.left,pr.top,pr.right,pr.bottom],chk:!document.querySelector('#p-fire').hidden}});d.r=r;d.k0=k0;
   const inside=!!r.m&&r.m[0]>=r.p[0]&&r.m[2]<=r.p[2]&&r.m[1]>=r.p[1]&&r.m[3]<=r.p[3];
   return fin(pg,d,[r.act===ids[1],r.sel.join()==='b1,b2',r.k>k0,inside,r.chk])}catch(e){d.err=String(e).slice(0,300);return{pass:false,detail:d}}}},
{id:'s-g2-undo',name:'Undo takes a clash away: drawing a pipe through a duct adds a clash and a marker, Undo removes both, and the Checks list follows while it is open',
 open:DESK,timeout:120000,
 run:async(pg)=>{const d={};try{await plan(pg);await put(pg,[{run:['sa1','sa',[500,1000],[8500,1000]]}]);const T0=await checksTab(pg);
   await ev(pg,()=>{const o=window.__osp,r=o.svcNew([[4000,200],[4000,2500]],'chw');r.id='chw1';r.sd=100;o.addObjs([r],true);o.markDirty();o.draw()});await w(pg,200);
   const L1=await clashes(pg),m1=await marks(pg),r1=await ev(pg,()=>document.querySelectorAll('#chk-svc [data-svcc-row]').length);
   await ev(pg,()=>{window.__osp.undo();window.__osp.draw()});await w(pg,300);const L2=await clashes(pg),m2=await marks(pg),r2=await ev(pg,()=>document.querySelectorAll('#chk-svc [data-svcc-row]').length),gone=await ev(pg,()=>!window.__osp.byId('chw1'));d.v=[T0&&T0.rows.length,L1.length,m1,r1,L2.length,m2,r2,gone];
   return fin(pg,d,[T0&&T0.rows.length===0,L1.length===1,m1===1,r1===1,gone,L2.length===0,m2===0,r2===0])}catch(e){d.err=String(e).slice(0,300);return{pass:false,detail:d}}}},
{id:'s-g2-3d',name:'In 3D the clashing duct and pipe are tinted red and the pieces that do not clash keep their system colour',
 open:DESK,timeout:150000,
 run:async(pg)=>{const d={};try{await plan(pg);await put(pg,[{run:['sa1','sa',[500,1000],[8500,1000]]},{run:['chw1','chw',[4000,200],[4000,2500],{sd:100}]},{run:['ra1','ra',[500,4000],[8500,4000]]}]);await to3D(pg);await w(pg,600);
   const c=await ev(pg,()=>{const T=window.__osp.T3(),r={};T.scene.traverse(m=>{const id=m.userData&&m.userData.id;if(m.isMesh&&id&&!r[id]){const k=m.material.color.clone().convertLinearToSRGB();r[id]=[k.r,k.g,k.b].map(v=>Math.round(v*255))}});return r});d.c=c;
   const red=x=>!!x&&x[0]>170&&x[1]<130&&x[2]<130;
   return fin(pg,d,[red(c.sa1),red(c.chw1),!!c.ra1&&!red(c.ra1)])}catch(e){d.err=String(e).slice(0,300);return{pass:false,detail:d}}}},
{id:'s-g2-speed',name:'A floor with 300 runs (150 one way, 150 across at another level, ten of them dropped into the others) is checked in under 50 ms, finds the clashes, and is not worked out again on a redraw with nothing changed',
 open:DESK,timeout:150000,
 run:async(pg)=>{const d={};try{await plan(pg,[{id:'r1',t:'room',name:'Hall',pts:[[0,0],[160000,0],[160000,160000],[0,160000]],gid:null}]);
   const r=await ev(pg,()=>{const o=window.__osp,L=[];for(let i=0;i<150;i++){const a=o.svcNew([[0,500+i*1000],[150000,500+i*1000]],'sa');a.id='h'+i;L.push(a);const b=o.svcNew([[500+i*1000,0],[500+i*1000,150000]],'chw');b.id='v'+i;b.sd=i<10?100:380;L.push(b)}
     o.addObjs(L,false);o.selectIds([]);o.draw();o.svcClashFloor();const t=[];let n=0;for(let k=0;k<5;k++){const t0=performance.now();n=o.svcClashFloor().length;t.push(performance.now()-t0)}t.sort((a,b)=>a-b);
     const A=o.svcClashActive();o.draw();const same=o.svcClashActive()===A&&o.svcClashDirty()===false;return{ms:t[2],n,same,runs:o.S().objs.filter(x=>x.t==='trunk').length}});d.r=r;
   return fin(pg,d,[r.runs===300,r.n===1500,r.ms<50,r.same])}catch(e){d.err=String(e).slice(0,300);return{pass:false,detail:d}}}},
{id:'p-g2-phone',name:'Phone (iPhone 13): the Checks tab lists the clash, the row fits the screen and is at least 44 px high, and a tap on it selects both pieces and shows them on the plan',
 open:{phone:true,sample:false},timeout:120000,
 run:async(pg)=>{const d={};try{await plan(pg);await put(pg,[{run:['sa1','sa',[500,1000],[8500,1000]]},{run:['chw1','chw',[4000,200],[4000,2500],{sd:100}]}]);
   await pg.tap('#mbar [data-m="insp"]');await w(pg,400);await pg.tap('#tab-fire');await w(pg,400);
   const b=await ev(pg,()=>{const e=document.querySelector('#chk-svc [data-svcc-row]');if(!e)return null;e.scrollIntoView({block:'center'});const r=e.getBoundingClientRect();return{l:r.left,r:r.right,t:r.top,b:r.bottom,h:r.height,vw:innerWidth,vh:innerHeight,txt:e.textContent}});d.b=b;
   const ok1=!!b&&b.l>=0&&b.r<=b.vw+0.5&&b.h>=44&&b.t>=0&&b.b<=b.vh&&/Chilled water pipe/.test(b.txt);
   const{tap}=await touch(pg);if(b)await tap((b.l+b.r)/2,(b.t+b.b)/2);await w(pg,500);
   const r=await ev(pg,()=>{const o=window.__osp,m=document.querySelector('#plan .svcc-m circle'),mr=m?m.getBoundingClientRect():null;return{sel:o.sel().sort(),m:mr?[mr.left,mr.top,mr.right,mr.bottom]:null,vw:innerWidth,vh:innerHeight}});d.r=r;
   const onScreen=!!r.m&&r.m[0]>=0&&r.m[2]<=r.vw&&r.m[1]>=0&&r.m[3]<=r.vh;
   return fin(pg,d,[ok1,r.sel.join()==='chw1,sa1',onScreen])}catch(e){d.err=String(e).slice(0,300);return{pass:false,detail:d}}}},
/* fixes on the clash row (owner, 20 Dec 2026): Pass under, Pass over and Set level, fixed where the clash is listed */
{id:'s-g2-fix-pass',name:'A clash row offers Pass under and Pass over: Pass under drops the chilled water pipe under the supply duct at that crossing and the clash is gone; Undo brings it back; Pass over is refused where there is no room under the slab and the clash stays',
 open:DESK,timeout:120000,
 run:async(pg)=>{const d={};try{await plan(pg);await put(pg,[{run:['sa1','sa',[500,1000],[8500,1000]]},{run:['chw1','chw',[4000,200],[4000,2500],{sd:100}]}]);await checksTab(pg);
   d.btns=await ev(pg,()=>[...document.querySelectorAll('#chk-svc [data-svcc-fix]')].map(b=>b.textContent));
   const n0=await ev(pg,()=>window.__osp.S().objs.length);
   await pg.click('#chk-svc [data-svcc-fix="over"]');await w(pg,400);d.over=await clashes(pg);d.toast=await ev(pg,()=>[...document.querySelectorAll('.toast,#toast')].map(e=>e.textContent).join(' | '));
   await pg.click('#chk-svc [data-svcc-fix="under"]');await w(pg,400);d.under=await clashes(pg);d.n1=(await ev(pg,()=>window.__osp.S().objs.length))-n0;
   d.rows=await ev(pg,()=>document.querySelectorAll('#chk-svc [data-svcc-row]').length);
   await ev(pg,()=>document.activeElement&&document.activeElement.blur&&document.activeElement.blur());await pg.keyboard.press('Control+z');await w(pg,400);d.undo=await clashes(pg);
   return fin(pg,d,[d.btns.join()==='Pass under,Pass over,Set level',d.over.length===1&&/No room to pass over/.test(d.toast),d.under.length===0&&d.n1>=2&&d.rows===0,d.undo.length===1&&pair(d.undo,'sa1','chw1')])}catch(e){d.err=String(e).slice(0,300);return{pass:false,detail:d}}}},
{id:'s-g2-fix-level',name:'Set level on a clash row selects the first piece, opens Details on its level box ready to type, and a new drop typed there moves it clear: a supply duct 2,900 below the soffit through a desk-height pipe is fixed by typing 30',
 open:DESK,timeout:120000,
 run:async(pg)=>{const d={};try{await plan(pg);await put(pg,[{run:['sa1','sa',[500,1000],[8500,1000],{sd:2300}]},{run:['chw1','chw',[4000,200],[4000,2500],{sd:2350}]}]);d.L0=await clashes(pg);await checksTab(pg);
   const first=d.L0[0]&&d.L0[0].a;await pg.click('#chk-svc [data-svcc-fix="level"]');await w(pg,400);
   d.st=await ev(pg,()=>{const a=document.activeElement;return{sel:window.__osp.sel(),f:a&&a.getAttribute('data-f'),tab:!document.querySelector('#p-sel').hidden}});
   await pg.keyboard.type('30');await pg.keyboard.press('Enter');await w(pg,400);d.L1=await clashes(pg);
   return fin(pg,d,[d.L0.length===1,d.st.sel.length===1&&d.st.sel[0]===first&&d.st.f==='sd'&&d.st.tab,d.L1.length===0])}catch(e){d.err=String(e).slice(0,300);return{pass:false,detail:d}}}},
{id:'p-g2-fix-phone',name:'Phone (iPhone 13): the clash row\'s Pass under button is on screen, at least 32 px high, and a tap fixes the clash',
 open:{phone:true,sample:false},timeout:120000,
 run:async(pg)=>{const d={};try{await plan(pg);await put(pg,[{run:['sa1','sa',[500,1000],[8500,1000]]},{run:['chw1','chw',[4000,200],[4000,2500],{sd:100}]}]);
   await pg.tap('#mbar [data-m="insp"]');await w(pg,400);await pg.tap('#tab-fire');await w(pg,400);
   const b=await ev(pg,()=>{const e=document.querySelector('#chk-svc [data-svcc-fix="under"]');if(!e)return null;e.scrollIntoView({block:'center'});const r=e.getBoundingClientRect();return{l:r.left,r:r.right,t:r.top,b:r.bottom,h:r.height,vw:innerWidth,vh:innerHeight}});d.b=b;
   const{tap}=await touch(pg);if(b)await tap((b.l+b.r)/2,(b.t+b.b)/2);await w(pg,500);d.L=await clashes(pg);
   return fin(pg,d,[!!b&&b.l>=0&&b.r<=b.vw+0.5&&b.t>=0&&b.b<=b.vh&&b.h>=32,d.L.length===0])}catch(e){d.err=String(e).slice(0,300);return{pass:false,detail:d}}}},
];
