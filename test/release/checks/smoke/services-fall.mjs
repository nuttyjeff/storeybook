/* smoke checks: falls on service runs (backlog item "Drainage falls", 20 Dec 2026). Each check gets its own fresh page (see the folder runner in ../smoke.mjs).
   Every check fails on the code before this work, where a run had one level along its whole length: no Fall field, a flat solid, a plan length only,
   no headroom breach or clash at a low end, cut pieces that kept the whole run's level, and no Drainage falls row.
   A new plan: ceiling 2,800 and an 800 void, so the slab soffit is at 3,600 above the floor. A drain ø100 with its top 30 below the soffit has its high
   end's underside at 3,470. The levels the checks expect are worked out here from the stored fields (lvl below), not by the app, so a check of a level
   is not the app agreeing with itself. */
import {ev,to3D,touch} from './_lib.mjs';
const w=(pg,ms)=>pg.waitForTimeout(ms);
const ROOM={id:'r1',t:'room',name:'Office',pts:[[0,0],[12000,0],[12000,9000],[0,9000]],gid:null};
const plan=async(pg,rooms)=>{await ev(pg,R=>{const o=window.__osp;o.newTab(o.blankPlan());o.addObjs(JSON.parse(JSON.stringify(R)),false);o.fit()},rooms||[ROOM]);await w(pg,300)};
/* L: [{run:[id,sys,[a],[b],{sd|z, fall, low, label}]}, {item:[id,code,x,y]}] */
const put=(pg,L)=>ev(pg,L=>{const o=window.__osp,out=[];L.forEach(q=>{
  if(q.run){const[id,sys,a,b,lv]=q.run,r=o.svcNew([a,b],sys);r.id=id;if(lv&&lv.z!=null){delete r.sd;r.z=lv.z}else if(lv&&lv.sd!=null)r.sd=lv.sd;if(lv&&lv.fall)r.fall=lv.fall;if(lv&&lv.low!=null)r.low=lv.low;if(lv&&lv.label)r.label=lv.label;out.push(r)}
  else{const[id,code,x,y]=q.item,d=o.devFromLib(code,x,y);if(!d)throw new Error('no library item '+code);d.id=id;out.push(d)}});o.addObjs(out,false);o.selectIds([]);o.draw();return out.length},L);
const clashes=pg=>ev(pg,()=>window.__osp.svcClashActive().map(c=>({a:c.a,b:c.b||null,kind:c.kind,txt:c.txt})));
const pair=(L,a,b)=>L.some(c=>(c.a===a&&c.b===b)||(c.a===b&&c.b===a));
const SOF=3600;
/* a run's underside at each end, from what is stored: the level is the high end's, the low end (low 0 the start, 1 the end) is length/fall lower */
const lvl=r=>{const h=r.h,L=Math.hypot(r.pts[1][0]-r.pts[0][0],r.pts[1][1]-r.pts[0][1]),hi=r.z!=null?r.z:SOF-r.sd-h,dz=r.fall>0?L/r.fall:0,lo=r.low===0?0:1;return{e:[lo===0?hi-dz:hi,lo===1?hi-dz:hi],dz,L}};
const runs=pg=>ev(pg,()=>window.__osp.S().objs.filter(x=>x.t==='trunk').map(x=>JSON.parse(JSON.stringify(x))));
const checksTab=async pg=>{await ev(pg,()=>window.__osp.showTab('fire'));await w(pg,250)};
const toastLast=pg=>ev(pg,()=>{const t=window.__osp.toasts();return t.length?String(t[t.length-1].m):''});
const details=async(pg,id)=>{await ev(pg,id=>{const o=window.__osp;o.selectIds([id]);if(!o.P().insp)document.querySelector('#t-insp').click();o.showTab('sel');o.draw()},id);await w(pg,300)};
/* real typing into a Details box: click it, select what is there, type, Enter */
const typeIn=async(pg,f,txt)=>{const s=`#p-sel [data-f="${f}"]`;await pg.click(s,{clickCount:3});await pg.keyboard.press('Control+a');await pg.keyboard.type(txt);await pg.keyboard.press('Enter');await w(pg,300)};
const fin=(pg,d,ok)=>{d.errs=pg.errs.slice(0,3);d.ok=ok;return{pass:ok.every(Boolean)&&!pg.errs.length,detail:d}};
const DESK={sample:false,viewport:{width:1400,height:900}};
const near=(a,b,t)=>Math.abs(a-b)<=(t==null?0.6:t);
export const checks=[
{id:'s-fall-details',name:'Details of a drainage run, by real typing: a new run is level and its Fall box reads level; typing 1:40 makes it fall toward its end with the high end where it was (top 30 below the soffit) and the low end 200 lower over 8 m; typing 20 keeps the high end and doubles the drop; Lower end Start turns it; typing level makes it level again; the plan label reads DR ø100 1:40',
 open:DESK,timeout:120000,
 run:async(pg)=>{const d={};try{await plan(pg);await put(pg,[{run:['d1','dr',[1000,1000],[9000,1000],{sd:30}]}]);await details(pg,'d1');
   const get=()=>ev(pg,()=>{const r=window.__osp.byId('d1'),f=document.querySelector('#p-sel [data-f="fall"]');return{fall:r.fall,low:r.low,sd:r.sd,z:r.z,box:f?f.value:null,note:(document.querySelector('#p-sel [data-svcfall]')||{}).textContent||''}});
   const s0=await get();await typeIn(pg,'fall','1:40');const s1=await get();
   await ev(pg,()=>{const o=window.__osp;o.selectIds([]);o.draw()});await w(pg,200);const lbl=await ev(pg,()=>[...document.querySelectorAll('#plan .svc-lbl')].map(t=>t.textContent));await details(pg,'d1');
   await typeIn(pg,'fall','20');const s2=await get();
   await pg.selectOption('#p-sel [data-f="low"]','0');await w(pg,300);const s3=await get();await typeIn(pg,'fall','level');const s4=await get();
   const R=await runs(pg);d.s=[s0,s1,s2,s3,s4];d.lbl=lbl;
   return fin(pg,d,[s0.fall==null&&s0.box==='level',s1.fall===40&&s1.low===1&&s1.sd===30&&s1.box==='1:40'&&/Falls 1:40 toward the end: 200 mm lower over 8,000 mm/.test(s1.note),lbl.includes('DR ø100 1:40'),
     s2.fall===20&&s2.sd===30&&/400 mm lower/.test(s2.note),s3.low===0&&s3.sd===30&&/toward the start/.test(s3.note),s4.fall==null&&s4.sd===30&&R[0].fall==null])}catch(e){d.err=String(e).slice(0,300);return{pass:false,detail:d}}}},
{id:'s-fall-3d',name:'3D and Walk: a drain falling 1:40 over 8 m is drawn as one sloped solid, tilted by the fall (its axis 200 lower at the end) with its middle at the mean of its two ends, and the same solid is there in Walk',
 open:DESK,timeout:150000,
 run:async(pg)=>{const d={};try{await plan(pg);await put(pg,[{run:['d1','dr',[1000,1000],[9000,1000],{sd:30,fall:40}]}]);await to3D(pg);await w(pg,600);
   const mesh=()=>ev(pg,()=>{const T=window.__osp.T3();let m=null;T.scene.traverse(x=>{if(!m&&x.isMesh&&x.userData&&x.userData.id==='d1'&&!x.userData.svc)m=x});if(!m)return null;m.updateWorldMatrix(true,false);
     const g=m.geometry;g.computeBoundingBox();const bb=g.boundingBox,V=window.THREE,a=new V.Vector3(bb.min.x,0,0).applyMatrix4(m.matrixWorld),b=new V.Vector3(bb.max.x,0,0).applyMatrix4(m.matrixWorld);return{a:[a.x,a.y,a.z],b:[b.x,b.y,b.z],y:m.getWorldPosition(new V.Vector3()).y,rz:m.rotation.z}});
   const M=await mesh();d.M=M;const s=M?Math.hypot(M.b[0]-M.a[0],M.b[2]-M.a[2])/8000:0;
   await ev(pg,()=>{const o=window.__osp;if(o.walkStart)o.walkStart({pos:[5000,4000],yaw:0})});await w(pg,1200);const W=await mesh(),walking=await ev(pg,()=>document.querySelector('#main').classList.contains('walking'));d.W=W;d.walking=walking;
   /* the axis at each end, in mm: from 3,520 (the high end's centre) to 3,320 */
   const ya=M?Math.max(M.a[1],M.b[1])/s:0,yb=M?Math.min(M.a[1],M.b[1])/s:0;d.y=[ya,yb];
   return fin(pg,d,[!!M&&M.rz<0&&near(Math.tan(-M.rz),1/40,1e-4),!!M&&near(ya-yb,200,2),!!M&&near(M.y/s,(3520+3320)/2,3),walking&&!!W&&near(W.rz,M.rz,1e-6)])}catch(e){d.err=String(e).slice(0,300);return{pass:false,detail:d}}}},
{id:'s-fall-sched',name:'Schedule: a drain 8 m on plan falling 1:20 counts its length along the slope (8.010 m), the line under it says 8.01 along the slope, falling 0.400, and the CSV has a Fall m column with 0.400',
 open:DESK,timeout:120000,
 run:async(pg)=>{const d={};try{await plan(pg);await put(pg,[{run:['d1','dr',[1000,1000],[9000,1000],{sd:30,fall:20}]},{run:['c1','chw',[1000,3000],[5000,3000]]}]);
   const L=await ev(pg,()=>window.__osp.svcSched());await ev(pg,()=>{const o=window.__osp;if(!o.P().insp)document.querySelector('#t-insp').click();o.showTab('sch')});await w(pg,400);
   const txt=await ev(pg,()=>document.querySelector('#p-sch').textContent);
   const csv=await ev(pg,()=>window.__osp.svcCSV());d.L=L;d.csv=csv&&String(csv).split('\n').filter(l=>/Drainage|System,Code/.test(l));
   const dr=L&&L.find(c=>c.sys==='dr');const want=Math.hypot(8000,400)/1000;
   return fin(pg,d,[!!dr&&near(dr.len,want,1e-6),/8\.01 along the slope, falling 0\.400/.test(txt),!!csv&&/Of which vertical m,Fall m/.test(csv)&&/Drainage pipe,DR,100,100,1,8\.01,0\.00,0\.400/.test(csv)])}catch(e){d.err=String(e).slice(0,300);return{pass:false,detail:d}}}},
{id:'s-fall-head',name:'Headroom (ARC-51) at the low end: a pipe whose high end has its underside 2,100 above the floor and falls 1:40 over 8 m (low end 1,900) is listed at 1,900; the same pipe level is not',
 open:DESK,timeout:120000,
 run:async(pg)=>{const d={};try{await plan(pg);await put(pg,[{run:['lo','dr',[1000,1000],[9000,1000],{z:2100,fall:40}]},{run:['flat','dr',[1000,3000],[9000,3000],{z:2100}]}]);await checksTab(pg);
   const T=await ev(pg,()=>{const e=document.querySelector('#chk-head');return e?[...e.querySelectorAll('[data-svch-row]')].map(b=>b.textContent):null});d.T=T;
   return fin(pg,d,[!!T&&T.length===1&&/^Drainage pipe ø100, underside 1,900 above the floor, L1$/.test(T[0])])}catch(e){d.err=String(e).slice(0,300);return{pass:false,detail:d}}}},
{id:'s-fall-clash',name:'Clash check on the sloped solid: a drain falling 1:40 from 30 below the soffit hits a cable tray (top 250 below the soffit) that crosses it near its low end, and not the same tray where it crosses near its high end',
 open:DESK,timeout:120000,
 run:async(pg)=>{const d={};try{await plan(pg);await put(pg,[{run:['d1','dr',[1000,1000],[9000,1000],{sd:30,fall:40}]},{run:['tlo','ct',[8000,200],[8000,2500],{sd:250}]},{run:['thi','ct',[2000,200],[2000,2500],{sd:250}]}]);
   const L=await clashes(pg);d.L=L;return fin(pg,d,[L.length===1&&pair(L,'d1','tlo'),!pair(L,'d1','thi')])}catch(e){d.err=String(e).slice(0,300);return{pass:false,detail:d}}}},
{id:'s-fall-ubend',name:'Pass under on a falling pipe: a chilled water pipe falling 1:100 dips under a supply duct and every piece keeps falling 1:100 toward the same end, the outer pieces on the pipe\'s own line and the dip parallel to it, clear of the duct; a falling drain is refused with the reason and nothing changes',
 open:DESK,timeout:120000,
 run:async(pg)=>{const d={};try{await plan(pg);await put(pg,[{run:['sa1','sa',[500,4000],[11500,4000],{sd:30}]},{run:['p1','chw',[6000,500],[6000,8500],{sd:30,fall:100}]},{run:['d1','dr',[3000,500],[3000,8500],{sd:30,fall:40}]}]);
   const before=lvl((await runs(pg)).find(r=>r.id==='p1'));const L0=await clashes(pg);
   const ok=await ev(pg,()=>window.__osp.svcPass('p1','sa1',0,-1));await w(pg,300);const R=(await runs(pg)).filter(r=>r.sys==='chw').sort((a,b)=>a.pts[0][1]-b.pts[0][1]);
   /* the original line's underside at y: 3,470 at y 500 falling 1:100 toward y 8,500 */const line=y=>3470-(y-500)/100;
   const pieces=R.map(r=>{const v=lvl(r);return{y:[r.pts[0][1],r.pts[1][1]],e:v.e,fall:r.fall,low:r.low===0?0:1}});d.pieces=pieces;d.before=before;
   const cont=pieces.length===3&&pieces.every(p=>p.fall===100&&p.low===1)&&near(pieces[0].e[0],line(500))&&near(pieces[0].e[1],line(pieces[0].y[1]))&&near(pieces[2].e[0],line(pieces[2].y[0]))&&near(pieces[2].e[1],line(8500))
     &&near(pieces[1].e[0]-pieces[1].e[1],(pieces[1].y[1]-pieces[1].y[0])/100)&&near(pieces[0].y[1],pieces[1].y[0])&&near(pieces[1].y[1],pieces[2].y[0]);
   /* the dip's top where it crosses the duct (y 4,000) is under the duct's underside, 3,270, by the gap */const mid=pieces[1],topAt=mid?mid.e[0]+100-(4000-mid.y[0])/100:0;d.topAt=topAt;
   const L1=await clashes(pg);const n0=await ev(pg,()=>window.__osp.S().objs.length),dr0=await ev(pg,()=>JSON.stringify(window.__osp.byId('d1')));
   const ok2=await ev(pg,()=>window.__osp.svcPass('d1','sa1',0,-1));await w(pg,300);const t=await toastLast(pg),n1=await ev(pg,()=>window.__osp.S().objs.length),dr1=await ev(pg,()=>JSON.stringify(window.__osp.byId('d1')));d.t=t;
   return fin(pg,d,[pair(L0,'p1','sa1'),ok===true,cont,topAt<=3270-50+0.6&&topAt>=3270-50-3,!L1.some(c=>c.a==='p1'||c.b==='p1'||R.some(r=>r.id===c.a||r.id===c.b)),ok2===false&&/A drainage pipe that falls cannot dip under/.test(t)&&n0===n1&&dr0===dr1])}catch(e){d.err=String(e).slice(0,300);return{pass:false,detail:d}}}},
{id:'s-fall-row',name:'Checks row "Drainage falls · SVC-D18" (PUB Table 7, 1:20 to 1:60; SVC-D23, condensate at least 1:100): lists a level drain and one at 1:100, not one at 1:40; a drain from an AHU at 1:120 is listed as a condensate drain under SVC-D23 and one labelled condensate at 1:100 is not; the note cites PUB Table 7; clicking a row selects the pipe',
 open:DESK,timeout:120000,
 run:async(pg)=>{const d={};try{await plan(pg);await put(pg,[{run:['dlev','dr',[1000,1000],[9000,1000],{sd:30}]},{run:['d100','dr',[1000,2000],[9000,2000],{sd:30,fall:100}]},{run:['d40','dr',[1000,3000],[9000,3000],{sd:30,fall:40}]},
     {item:['ahu','AHU',3000,6500]},{run:['cnd','dr',[3000,6500],[8000,6500],{sd:30,fall:120}]},{run:['cnd2','dr',[1000,8000],[9000,8000],{sd:30,fall:100,label:'Condensate'}]}]);await checksTab(pg);
   const T=await ev(pg,()=>{const e=document.querySelector('#chk-fall');return e?{text:e.textContent,rows:[...e.querySelectorAll('[data-svcf-row]')].map(b=>b.textContent)}:null});d.T=T;
   const has=(re)=>!!T&&T.rows.some(r=>re.test(r));
   if(T&&T.rows.length)await pg.click('#chk-fall [data-svcf-row]');await w(pg,400);const sel=await ev(pg,()=>window.__osp.sel());d.sel=sel;
   return fin(pg,d,[!!T&&T.rows.length===3,has(/^Drainage pipe ø100, level, no fall \(SVC-D18\), L1$/),has(/^Drainage pipe ø100, falls 1:100, shallower than 1:60 \(SVC-D18\), L1$/),has(/^Condensate drain ø100, falls 1:120, shallower than 1:100 \(SVC-D23\), L1$/),
     !!T&&/Drainage falls · SVC-D18/.test(T.text)&&/Table 7/.test(T.text)&&/SVC-D23/.test(T.text)&&/3 drainage pipes with a fall outside the rule: L1 3/.test(T.text),sel.length===1&&['dlev','d100','cnd'].includes(sel[0])])}catch(e){d.err=String(e).slice(0,300);return{pass:false,detail:d}}}},
{id:'s-fall-save',name:'Save and open keep the fall: a drain at 1:40 falling toward its start comes back with fall 40, low 0 and the same level, and Details says it falls 1:40 toward the start; the file holds them',
 open:DESK,timeout:120000,
 run:async(pg)=>{const d={};try{await plan(pg);await put(pg,[{run:['d1','dr',[1000,1000],[9000,1000],{sd:30,fall:40,low:0}]}]);
   const v=await ev(pg,()=>{const o=window.__osp,t=o.planJSON(),j=JSON.parse(t),f=(j.objs||[]).concat(...((j.bld&&j.bld.levels)||[]).map(l=>l.objs||[])).find(x=>x&&x.id==='d1');o.openPlanText(t,'fall');const r=o.byId('d1');return{file:f?[f.fall,f.low]:null,back:r?[r.fall,r.low,r.sd]:null}});d.v=v;
   await details(pg,'d1');const note=await ev(pg,()=>(document.querySelector('#p-sel [data-svcfall]')||{}).textContent||'');d.note=note;
   return fin(pg,d,[!!v.file&&v.file[0]===40&&v.file[1]===0,!!v.back&&v.back[0]===40&&v.back[1]===0&&v.back[2]===30,/Falls 1:40 toward the start: 200 mm lower/.test(note)])}catch(e){d.err=String(e).slice(0,300);return{pass:false,detail:d}}}},
{id:'s-fall-old',name:'A plan saved before falls opens level: its drain has no fall, its Fall box reads level, its plan label has no fall, and its clash and headroom are as they were',
 open:DESK,timeout:120000,
 run:async(pg)=>{const d={};try{await plan(pg);await put(pg,[{run:['d1','dr',[1000,1000],[9000,1000],{sd:30}]}]);
   await ev(pg,()=>{const o=window.__osp,j=JSON.parse(o.planJSON());o.openPlanText(JSON.stringify(j),'old')});await w(pg,300);const r=(await runs(pg)).find(x=>x.id==='d1');await details(pg,'d1');
   const box=await ev(pg,()=>{const f=document.querySelector('#p-sel [data-f="fall"]');return f?f.value:null});await ev(pg,()=>{const o=window.__osp;o.selectIds([]);o.draw()});await w(pg,200);
   const lbl=await ev(pg,()=>[...document.querySelectorAll('#plan .svc-lbl')].map(t=>t.textContent));d.v={r,box,lbl};
   return fin(pg,d,[!!r&&r.fall==null&&r.sd===30,box==='level',lbl.includes('DR ø100')&&!lbl.some(t=>/1:/.test(t))])}catch(e){d.err=String(e).slice(0,300);return{pass:false,detail:d}}}},
{id:'s-fall-step',name:'A step where falling runs join: a drain falling 1:40 ends where the next piece starts 50 mm higher; Details of the next piece warns of the step with both levels, and Line up with it moves it so the two meet (within 5 mm) and the warning goes',
 open:DESK,timeout:120000,
 run:async(pg)=>{const d={};try{await plan(pg);/* the first piece's low end, at x 5,000: underside 3,470 less 4,000/40 = 3,370; the next piece's high end has its underside at 3,420 */
   await put(pg,[{run:['u1','dr',[1000,1000],[5000,1000],{sd:30,fall:40}]},{run:['u2','dr',[5000,1000],[9000,1000],{z:3420,fall:40}]}]);await details(pg,'u2');
   const w0=await ev(pg,()=>[...document.querySelectorAll('#p-sel [data-svcstep-w]')].map(e=>e.textContent));await pg.click('#p-sel [data-svcstep]');await w(pg,400);
   const w1=await ev(pg,()=>[...document.querySelectorAll('#p-sel [data-svcstep-w]')].map(e=>e.textContent));const R=await runs(pg),a=lvl(R.find(r=>r.id==='u1')),b=lvl(R.find(r=>r.id==='u2'));d.v={w0,w1,a:a.e,b:b.e};
   return fin(pg,d,[w0.length===1&&/Step at the start/.test(w0[0])&&/3,420 above the floor/.test(w0[0])&&/3,370/.test(w0[0])&&/50 mm apart/.test(w0[0]),w1.length===0,Math.abs(a.e[1]-b.e[0])<=5])}catch(e){d.err=String(e).slice(0,300);return{pass:false,detail:d}}}},
{id:'p-fall-phone',name:'Phone (iPhone 13): the Fall box in Details is on screen and at least 32 px high, and typing 1:40 there sets the drain\'s fall',
 open:{phone:true,sample:false},timeout:120000,
 run:async(pg)=>{const d={};try{await plan(pg);await put(pg,[{run:['d1','dr',[1000,1000],[9000,1000],{sd:30}]}]);
   await ev(pg,()=>window.__osp.selectIds(['d1']));await w(pg,200);await pg.tap('#mbar [data-m="insp"]');await w(pg,400);await ev(pg,()=>window.__osp.showTab('sel'));await w(pg,300);
   const b=await ev(pg,()=>{const e=document.querySelector('#p-sel [data-f="fall"]');if(!e)return null;e.scrollIntoView({block:'center'});const r=e.getBoundingClientRect();return{l:r.left,r:r.right,t:r.top,b:r.bottom,h:r.height,vw:innerWidth,vh:innerHeight}});d.b=b;
   const{tap}=await touch(pg);if(b){await tap((b.l+b.r)/2,(b.t+b.b)/2);await w(pg,300);await ev(pg,()=>{const e=document.activeElement;if(e&&e.select)e.select()});await pg.keyboard.type('1:40');await w(pg,300)}
   const f=await ev(pg,()=>window.__osp.byId('d1').fall);d.f=f;
   return fin(pg,d,[!!b&&b.l>=0&&b.r<=b.vw+0.5&&b.t>=0&&b.b<=b.vh&&b.h>=32,f===40])}catch(e){d.err=String(e).slice(0,300);return{pass:false,detail:d}}}},
{id:'s-fall-new',name:'A drainage pipe drawn with the Services tool starts at 1:60 (owner, 20 Dec 2026: the shallowest fall SVC-D18 allows): drawn as two pieces by real clicks, both fall 1:60 toward the last point, the second starts where the first ends with no step, and the Drainage falls row lists nothing; a supply duct drawn the same way stays level',
 open:{sample:false,viewport:{width:1400,height:900}},timeout:150000,
 run:async(pg)=>{const d={};try{await plan(pg);
   const scr=async(x,y)=>ev(pg,([x,y])=>{const v=window.__osp.view(),r=document.querySelector('#plan').getBoundingClientRect();return [r.left+(x-v.x)*v.k,r.top+(y-v.y)*v.k]},[x,y]);
   const draw=async(sys,P)=>{await ev(pg,s=>{const o=window.__osp;o.setTool('trunk')},null);await w(pg,300);
     {const sel=pg.locator('#p-sel select').filter({hasText:/Cable trunking/}).first();const v=await sel.locator('option').evaluateAll((os,s)=>os.find(o=>new RegExp(s).test(o.textContent)).value,sys);await sel.selectOption(v);await w(pg,250)}
     for(const q of P){const c=await scr(q[0],q[1]);await pg.mouse.click(c[0],c[1]);await w(pg,150)}await pg.keyboard.press('Enter');await w(pg,400);await pg.keyboard.press('Escape');await w(pg,200)};
   await draw('Drainage',[[1000,3000],[7000,3000],[7000,8000]]);await draw('Supply air',[[1000,1000],[9000,1000]]);
   const R=await runs(pg);const dr=R.filter(r=>r.sys==='dr'),sa=R.filter(r=>r.sys==='sa');d.dr=dr.map(r=>({pts:r.pts,fall:r.fall,low:r.low,sd:r.sd,z:r.z,lv:lvl(r)}));d.sa=sa.map(r=>({fall:r.fall||0}));
   const a=dr.find(r=>r.pts[0][0]===1000),b=dr.find(r=>r.pts[0][0]===7000&&r.pts[1][1]===8000);
   d.row=await ev(pg,()=>{window.__osp.showTab('fire');const t=document.querySelector('#p-fire').innerText.replace(/\s+/g,' ');return(t.match(/Drainage falls.{0,80}/)||[''])[0]});
   const ok=dr.length===2&&dr.every(r=>r.fall===60&&r.low===undefined)&&!!a&&!!b&&Math.abs(lvl(a).e[1]-lvl(b).e[0])<=1&&sa.length===1&&!sa[0].fall&&/Every drainage pipe falls within the rule/.test(d.row);
   d.errs=pg.errs.slice(0,3);return{pass:ok&&!pg.errs.length,detail:d}}catch(e){d.err=String(e).slice(0,300);return{pass:false,detail:d}}}},
];
