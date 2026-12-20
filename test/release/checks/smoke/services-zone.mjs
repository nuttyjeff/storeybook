/* smoke checks: one services zone and offset crossings, the Building view without services, Pass under next to a tee, and headroom under services
   (owner, 20 Dec 2026). Each check gets its own fresh page (see the folder runner in ../smoke.mjs). Every check fails on the code before this work:
   the Building view drew every service, a pass next to a tee made a new clash, there was no Levels setting, no Offset crossings and no headroom row.
   A new plan: ceiling 2,800 and an 800 void, so the slab soffit is at 3,600 above the floor (owner, 20 Dec 2026). Levels are worked out from the plan's
   soffit (window.__osp.svcSoffit()), so a supply duct 30 below it has its top at SOF-30 and its underside at SOF-330. */
import {ev,to3D,touch} from './_lib.mjs';
const w=(pg,ms)=>pg.waitForTimeout(ms);
const ROOM={id:'r1',t:'room',name:'Office',pts:[[0,0],[12000,0],[12000,9000],[0,9000]],gid:null};
const plan=async(pg,rooms)=>{await ev(pg,R=>{const o=window.__osp;o.newTab(o.blankPlan());o.addObjs(JSON.parse(JSON.stringify(R)),false);o.fit()},rooms||[ROOM]);await w(pg,300)};
/* L: [{run:[id,sys,[a],[b],{sd|z}]}, {riser:[id,sys,[p]]}, {dev:[id,code,x,y]}] */
const put=(pg,L)=>ev(pg,L=>{const o=window.__osp,out=[];L.forEach(q=>{
  if(q.run){const[id,sys,a,b,lv]=q.run,r=o.svcNew([a,b],sys);r.id=id;if(lv&&lv.z!=null){delete r.sd;r.z=lv.z}else if(lv&&lv.sd!=null)r.sd=lv.sd;out.push(r)}
  else if(q.riser){const[id,sys,p]=q.riser,r=o.svcRiserNew(p,sys);r.id=id;out.push(r)}
  else{const[id,code,x,y]=q.dev,d=o.devFromLib(code,x,y);if(!d)throw new Error('no library item '+code);d.id=id;out.push(d)}});o.addObjs(out,false);o.selectIds([]);o.draw();return out.length},L);
const clashes=pg=>ev(pg,()=>window.__osp.svcClashActive().map(c=>({a:c.a,b:c.b||null,kind:c.kind,txt:c.txt})));
const pair=(L,a,b)=>L.some(c=>(c.a===a&&c.b===b)||(c.a===b&&c.b===a));
const runs=pg=>ev(pg,()=>{const o=window.__osp;return o.S().objs.filter(x=>x.t==='trunk').map(x=>{const lv=o.svcLevel(x);return{id:x.id,sys:x.sys,pts:x.pts,sd:x.sd,z:x.z,top:Math.round(lv.top),bot:Math.round(lv.bot)}})});
const checksTab=async pg=>{await ev(pg,()=>window.__osp.showTab('fire'));await w(pg,250)};
const toastLast=pg=>ev(pg,()=>{const t=window.__osp.toasts();return t.length?String(t[t.length-1].m):''});
const scr=(pg,x,y)=>ev(pg,([x,y])=>{const v=window.__osp.view(),r=document.querySelector('#plan').getBoundingClientRect();return [r.left+(x-v.x)*v.k,r.top+(y-v.y)*v.k]},[x,y]);
/* (a toast at the top of the plan would take a click meant for the plan under it) */const clickAt=async(pg,x,y)=>{await ev(pg,()=>window.__osp.toastOff());const p=await scr(pg,x,y);await pg.mouse.move(p[0],p[1]);await pg.mouse.click(p[0],p[1]);await w(pg,200)};
const toolOn=async pg=>{await ev(pg,()=>{const o=window.__osp;if(o.tool()!=='trunk')document.querySelector('#lib-list [data-ltool="trunk"]').click();if(!o.P().insp)document.querySelector('#t-insp').click();o.showTab('sel')});await w(pg,300)};
const setT=async(pg,k,v)=>{await ev(pg,([k,v])=>{const e=document.querySelector(`#p-sel [data-st="${k}"]`);if(!e)throw new Error('no tool field '+k);e.value=v;e.dispatchEvent(new Event('input',{bubbles:true}));e.dispatchEvent(new Event('change',{bubbles:true}))},[k,v]);await w(pg,200)};
/* a run drawn with the Services tool: two clicks and Enter */
const draw=async(pg,sys,a,b)=>{await toolOn(pg);await setT(pg,'sys',sys);await clickAt(pg,a[0],a[1]);await clickAt(pg,b[0],b[1]);await pg.keyboard.press('Enter');await w(pg,350);const t=await toastLast(pg),sel=await ev(pg,()=>window.__osp.sel());await ev(pg,()=>window.__osp.selectIds([]));await w(pg,150);return{t,sel}};
/* the solid of the piece of a run that is over a point on plan */
const at=(R,x,y)=>R.find(r=>{const[a,b]=r.pts,t=((x-a[0])*(b[0]-a[0])+(y-a[1])*(b[1]-a[1]))/((b[0]-a[0])**2+(b[1]-a[1])**2);return t>0&&t<1&&Math.abs((b[0]-a[0])*(y-a[1])-(b[1]-a[1])*(x-a[0]))/Math.hypot(b[0]-a[0],b[1]-a[1])<1});
const SOF=pg=>ev(pg,()=>window.__osp.svcSoffit());
const fin=(pg,d,ok)=>{d.errs=pg.errs.slice(0,3);d.ok=ok;return{pass:ok.every(Boolean)&&!pg.errs.length,detail:d}};
const DESK={sample:false,viewport:{width:1400,height:900}};
/* every mesh the 3D scene holds, counted with its triangles */
const sceneSize=pg=>ev(pg,()=>{const T=window.__osp.T3();let n=0,v=0,ids=new Set(),sv=0;T.scene.traverse(m=>{if(m.userData&&m.userData.id)ids.add(m.userData.id);if(!m.isMesh||!m.visible)return;n++;const g=m.geometry;v+=g.index?g.index.count:(g.attributes.position?g.attributes.position.count:0);if(m.userData&&m.userData.svc)sv++});return{n,v,ids:[...ids],sv}});
export const checks=[
{id:'s-zone-bldview',name:'The Building view shows the facade only: with a supply duct, a pipe, a riser and a diffuser on the floor it draws exactly what it draws with Services hidden in Tags, while the 3D view of the floor draws the duct, the riser and the diffuser',
 open:DESK,timeout:150000,
 run:async(pg)=>{const d={};try{await plan(pg);await put(pg,[{run:['sa1','sa',[500,1000],[8500,1000]]},{run:['chw1','chw',[2000,3000],[8000,3000]]},{riser:['rs1','sa',[8500,1000]]},{dev:['f1','DIFS',3000,1000]}]);
   await to3D(pg);await w(pg,800);const D3=await sceneSize(pg);d.D3={n:D3.n,sv:D3.sv,ids:D3.ids.filter(i=>['sa1','chw1','rs1','f1'].includes(i))};
   const ok1=['sa1','chw1','f1'].every(i=>D3.ids.includes(i))&&D3.sv>=1;
   await ev(pg,()=>document.querySelector('#vbld').click());await w(pg,2500);const B1=await sceneSize(pg);
   await ev(pg,()=>{const o=window.__osp;o.P().layers.svc=false;o.build3D()});await w(pg,800);const B0=await sceneSize(pg);
   await ev(pg,()=>{const o=window.__osp;delete o.P().layers.svc;o.build3D()});await w(pg,300);d.B=[B1.n,B1.v,B1.sv,B0.n,B0.v];
   return fin(pg,d,[ok1,B1.n>10,B1.n===B0.n&&B1.v===B0.v&&B1.sv===0,(await ev(pg,()=>window.__osp.bldView()))])}catch(e){d.err=String(e).slice(0,300);return{pass:false,detail:d}}}},
{id:'s-zone-tee',name:'Pass under next to a tee: a return branch that comes off its main 700 mm from a supply main passes under it with no new clash (the drop is clear of the return main); where the gap is too small for the drop it is refused with a toast that says why, and nothing changes',
 open:DESK,timeout:120000,
 run:async(pg)=>{const d={};try{await plan(pg,[Object.assign({},ROOM,{pts:[[0,0],[12000,0],[12000,20000],[0,20000]]})]);
   await put(pg,[{run:['ram','ra',[0,6300],[12000,6300]]},{run:['rab','ra',[6000,6300],[6000,2000]]},{run:['sam','sa',[0,5600],[12000,5600]]},
     {run:['ram2','ra',[0,16300],[12000,16300]]},{run:['rab2','ra',[6000,16300],[6000,12000]]},{run:['sam2','sa',[0,15750],[12000,15750]]}]);
   const L0=await clashes(pg);d.L0=L0;await checksTab(pg);
   /* the first row's Pass under: the branch under the supply main */
   d.btn=await ev(pg,()=>{const b=document.querySelector('#chk-svc [data-svcc-fix="under"][data-a="rab"]');return b?b.dataset.b:null});
   await pg.click('#chk-svc [data-svcc-fix="under"][data-a="rab"]');await w(pg,400);const L1=await clashes(pg);d.L1=L1;const R=await runs(pg),sof=await SOF(pg);
   const drop=R.filter(r=>r.sys==='ra'&&r.pts[0][0]===6000&&r.bot<sof-330-1);d.drop=drop;
   const ok1=L0.length===2&&pair(L0,'rab','sam')&&pair(L0,'rab2','sam2')&&L1.length===1&&pair(L1,'rab2','sam2')&&drop.length===1&&Math.max(drop[0].pts[0][1],drop[0].pts[1][1])<=6100-150+0.5;
   const n0=await ev(pg,()=>window.__osp.S().objs.length);await ev(pg,()=>window.__osp.svcPass('rab2','sam2',0,-1));await w(pg,300);const t=await toastLast(pg),n1=await ev(pg,()=>window.__osp.S().objs.length);d.t=t;d.n=[n0,n1];
   return fin(pg,d,[ok1,/No room to pass under here/.test(t)&&/where this run joins the Return air duct RA 400×300/.test(t)&&n0===n1,(await clashes(pg)).length===1])}catch(e){d.err=String(e).slice(0,300);return{pass:false,detail:d}}}},
{id:'s-zone-onezone',name:'Levels in the Services tool: a new plan starts in Separate bands (a pipe 380 below the soffit); choosing One zone puts a new chilled water pipe and a cable tray at the duct\'s level (top 30 below the soffit) unless a level is typed; the setting is saved in the plan and comes back on open, Undo takes it back, and a plan saved before it opens in Separate bands',
 open:DESK,timeout:120000,
 run:async(pg)=>{const d={};try{await plan(pg);await toolOn(pg);const s0=await ev(pg,()=>{const o=window.__osp;return{zone:document.querySelector('#p-sel [data-st="zone"]').value,chw:o.svcSpec('chw').sd,on:o.svcZoneOn()}});
   await setT(pg,'zone','one');const s1=await ev(pg,()=>{const o=window.__osp;return{zone:document.querySelector('#p-sel [data-st="zone"]').value,on:o.svcZoneOn(),svz:o.S().svz,sa:o.svcSpec('sa').sd,chw:o.svcSpec('chw').sd,ct:o.svcSpec('ct').sd,note:document.querySelector('#p-sel').textContent.includes('One zone: every new run starts')}});
   await draw(pg,'sa',[500,1000],[8500,1000]);await draw(pg,'chw',[500,3000],[8500,3000]);await draw(pg,'ct',[500,5000],[8500,5000]);const R=await runs(pg),sof=await SOF(pg);d.R=R.map(r=>[r.sys,r.top]);d.sof=sof;
   /* a typed level still wins */
   await setT(pg,'sys','dw');await setT(pg,'sd','380');const typed=await ev(pg,()=>window.__osp.svcSpec('dw').sd);await ev(pg,()=>{const o=window.__osp;delete o.P().svc.def.dw});
   const file=await ev(pg,()=>JSON.parse(window.__osp.planJSON()).svz);
   const back=await ev(pg,()=>{const o=window.__osp,t=o.planJSON();o.openPlanText(t,'zone');return{on:o.svcZoneOn(),svz:o.S().svz}});
   const old=await ev(pg,()=>{const o=window.__osp,j=JSON.parse(o.planJSON());delete j.svz;o.openPlanText(JSON.stringify(j),'old');return{on:o.svcZoneOn(),has:'svz' in o.S(),chw:o.svcSpec('chw').sd}});
   await plan(pg);await toolOn(pg);await setT(pg,'zone','one');await ev(pg,()=>{const o=window.__osp;o.setTool('select');document.activeElement&&document.activeElement.blur&&document.activeElement.blur()});await w(pg,200);
   await pg.keyboard.press('Control+z');await w(pg,300);const un=await ev(pg,()=>window.__osp.svcZoneOn());d.s=[s0,s1,typed,file,back,old,un];
   return fin(pg,d,[s0.zone==='bands'&&s0.chw===380&&!s0.on,s1.zone==='one'&&s1.on&&s1.svz===1&&s1.sa===30&&s1.chw===30&&s1.ct===30&&s1.note,
     sof===3600&&R.length===3&&R.every(r=>r.top===sof-30),typed===380,file===1&&back.on&&back.svz===1,!old.on&&!old.has&&old.chw===380,un===false])}catch(e){d.err=String(e).slice(0,300);return{pass:false,detail:d}}}},
{id:'s-zone-auto',name:'One zone: drawing a chilled water pipe and then a cable tray across a supply duct with the Services tool offsets each at the crossing as the run is finished: the pipe and the tray dip under the duct, the duct does not move, no clash is left, the toast says what moved, and the moved piece is selected',
 open:DESK,timeout:150000,
 run:async(pg)=>{const d={};try{await plan(pg);await toolOn(pg);await setT(pg,'zone','one');/* clear of the services legend at the top left of the plan */await draw(pg,'sa',[500,5000],[11500,5000]);
   const D1=await draw(pg,'chw',[6000,3500],[6000,7000]),t1=D1.t,sel1=D1.sel;
   const t2=(await draw(pg,'ct',[9000,3500],[9000,7000])).t;const R=await runs(pg),L=await clashes(pg);
   const sa=R.filter(r=>r.sys==='sa'),pc=at(R.filter(r=>r.sys==='chw'),6000,5000),tc=at(R.filter(r=>r.sys==='ct'),9000,5000),sof=await SOF(pg);d.v={t1,t2,sel1,sa,pc,tc,L,sof};
   return fin(pg,d,[sa.length===1&&sa[0].top===sof-30&&sa[0].bot===sof-330,!!pc&&pc.top===sof-330-50,!!tc&&tc.top===sof-330-50,L.length===0,
     /Offset crossings: 1 piece moved \(Chilled water pipe under Supply air duct\)/.test(t1)&&/Cable tray under Supply air duct/.test(t2),!!pc&&sel1.includes(pc.id)])}catch(e){d.err=String(e).slice(0,300);return{pass:false,detail:d}}}},
{id:'s-zone-drain',name:'Offset all crossings in Checks, by a real click: drainage keeps its line, so the supply duct dips under the drain and a chilled water pipe of the same size as the drain gives way too; two drain pipes that cross are left listed with the reason',
 open:DESK,timeout:150000,
 run:async(pg)=>{const d={};try{await plan(pg);await put(pg,[{run:['sa1','sa',[500,1000],[8500,1000]]},{run:['dr1','dr',[6000,200],[6000,6000],{sd:30}]},{run:['chw1','chw',[500,4000],[8500,4000],{sd:30}]},{run:['dr2','dr',[500,5000],[8500,5000],{sd:30}]}]);
   const L0=await clashes(pg);const dr0=await ev(pg,()=>JSON.stringify(['dr1','dr2'].map(i=>window.__osp.byId(i))));await checksTab(pg);
   const has=await ev(pg,()=>{const b=document.querySelector('#chk-svc [data-svc-offset]');return b?b.textContent:null});await pg.click('#chk-svc [data-svc-offset]');await w(pg,500);
   const L1=await clashes(pg),R=await runs(pg),dr1=await ev(pg,()=>JSON.stringify(['dr1','dr2'].map(i=>window.__osp.byId(i)))),t=await toastLast(pg),sel=await ev(pg,()=>window.__osp.sel());
   const why=await ev(pg,()=>[...document.querySelectorAll('#chk-svc [data-svc-why]')].map(e=>e.textContent));
   const sa=at(R.filter(r=>r.sys==='sa'),6000,1000),ch=at(R.filter(r=>r.sys==='chw'),6000,4000),sof=await SOF(pg);d.v={L0,L1,t,sel,why,sa,ch,has,sof};
   /* the drain's underside is 130 below the soffit (30 down, ø100): what gives way dips 50 under it */
   return fin(pg,d,[L0.length===3,has==='Offset all crossings on this floor',dr0===dr1,!!sa&&sa.top===sof-130-50,!!ch&&ch.top===sof-130-50,L1.length===1&&pair(L1,'dr1','dr2'),
     why.length===1&&/Both are drainage pipes/.test(why[0]),/2 pieces moved/.test(t)&&/1 left in Checks/.test(t),!!sa&&!!ch&&sel.includes(sa.id)&&sel.includes(ch.id)])}catch(e){d.err=String(e).slice(0,300);return{pass:false,detail:d}}}},
{id:'s-zone-undo',name:'One Undo takes back every dip that Offset all crossings made: three crossings on the floor (two pipes and a tray through a duct, at one level) are offset together, and one Undo gives back the plan exactly as it was, with the three clashes',
 open:DESK,timeout:150000,
 run:async(pg)=>{const d={};try{await plan(pg);await put(pg,[{run:['sa1','sa',[500,1000],[8500,1000]]},{run:['p1','chw',[2000,200],[2000,2500],{sd:30}]},{run:['p2','dw',[4000,200],[4000,2500],{sd:30}]},{run:['c1','ct',[6000,200],[6000,2500],{sd:30}]}]);
   const s0=await ev(pg,()=>JSON.stringify(window.__osp.S().objs));const L0=await clashes(pg);await checksTab(pg);await pg.click('#chk-svc [data-svc-offset]');await w(pg,500);
   const L1=await clashes(pg),n1=await ev(pg,()=>window.__osp.S().objs.length);await ev(pg,()=>document.activeElement&&document.activeElement.blur&&document.activeElement.blur());await pg.keyboard.press('Control+z');await w(pg,500);
   const s2=await ev(pg,()=>JSON.stringify(window.__osp.S().objs)),L2=await clashes(pg);d.v=[L0.length,L1.length,n1,L2.length,s0===s2];
   return fin(pg,d,[L0.length===3,L1.length===0,n1===1+4+3*2,s0===s2,L2.length===3])}catch(e){d.err=String(e).slice(0,300);return{pass:false,detail:d}}}},
{id:'s-zone-robust',name:'A dip never makes a new clash: where a pipe passing under a duct would hit a cable tray hung under the duct, it passes over instead; where both ways are blocked it is not moved and its clash row says why',
 open:DESK,timeout:150000,
 run:async(pg)=>{const d={};try{await plan(pg);await put(pg,[
     {run:['sa1','sa',[500,1000],[8500,1000],{sd:200}]},{run:['ct1','ct',[1000,1000],[3000,1000],{sd:540}]},{run:['p1','chw',[2000,200],[2000,2500],{sd:230}]},
     {run:['sa2','sa',[500,5000],[8500,5000],{sd:30}]},{run:['ct2','ct',[1000,5000],[3000,5000],{sd:370}]},{run:['p2','chw',[2000,4200],[2000,6500],{sd:30}]}]);
   const L0=await clashes(pg);await checksTab(pg);await pg.click('#chk-svc [data-svc-offset]');await w(pg,500);const L1=await clashes(pg),R=await runs(pg),p2=await ev(pg,()=>JSON.stringify(window.__osp.byId('p2')));
   const why=await ev(pg,()=>[...document.querySelectorAll('#chk-svc [data-svc-why]')].map(e=>e.textContent));const pc=at(R.filter(r=>r.sys==='chw'),2000,1000),sof=await SOF(pg);d.v={L0,L1,why,pc,p2,sof};
   /* the first duct's top is 200 below the soffit: the pipe passes 50 over it */
   return fin(pg,d,[L0.length===2,!!pc&&pc.bot===sof-200+50,L1.length===1&&pair(L1,'p2','sa2'),JSON.parse(p2).pts[0][1]===4200&&JSON.parse(p2).sd===30,why.length===1&&/make a new clash/.test(why[0])&&/No room to pass over/.test(why[0])])}catch(e){d.err=String(e).slice(0,300);return{pass:false,detail:d}}}},
{id:'s-zone-head',name:'Headroom under services (rule ARC-51, BCA Approved Document cl. C.3.2.1): a pipe with its underside 1,900 above the floor is listed with its floor and height, one at 2,100 is not, nor is a floor trap; the note cites the clause; clicking the row selects the pipe',
 open:DESK,timeout:120000,
 run:async(pg)=>{const d={};try{await plan(pg);await put(pg,[{run:['lo','chw',[500,1000],[8500,1000],{z:1900}]},{run:['hi','chw',[500,3000],[8500,3000],{z:2100}]},{run:['sa1','sa',[500,5000],[8500,5000]]},{dev:['ft','FTRP',4000,7000]}]);
   await checksTab(pg);const T=await ev(pg,()=>{const e=document.querySelector('#chk-head');return e?{text:e.textContent,rows:[...e.querySelectorAll('[data-svch-row]')].map(b=>b.textContent)}:null});d.T=T;
   if(T&&T.rows.length)await pg.click('#chk-head [data-svch-row]');await w(pg,400);const sel=await ev(pg,()=>window.__osp.sel());d.sel=sel;
   return fin(pg,d,[!!T&&T.rows.length===1&&/^Chilled water pipe ø100, underside 1,900 above the floor, L1$/.test(T.rows[0]),!!T&&/Headroom under services · ARC-51/.test(T.text)&&/C\.3\.2\.1/.test(T.text)&&/1 piece with the underside below 2,000/.test(T.text),sel.join()==='lo'])}catch(e){d.err=String(e).slice(0,300);return{pass:false,detail:d}}}},
{id:'p-zone-phone',name:'Phone (iPhone 13): in Checks the Offset all crossings button is on screen and at least 32 px high, a tap offsets the crossing, and the headroom row fits the screen',
 open:{phone:true,sample:false},timeout:120000,
 run:async(pg)=>{const d={};try{await plan(pg);await put(pg,[{run:['sa1','sa',[500,1000],[8500,1000]]},{run:['chw1','chw',[4000,200],[4000,2500],{sd:30}]},{run:['lo','dw',[500,3000],[8500,3000],{z:1800}]}]);
   await pg.tap('#mbar [data-m="insp"]');await w(pg,400);await pg.tap('#tab-fire');await w(pg,400);
   const box=sel=>ev(pg,sel=>{const e=document.querySelector(sel);if(!e)return null;e.scrollIntoView({block:'center'});const r=e.getBoundingClientRect();return{l:r.left,r:r.right,t:r.top,b:r.bottom,h:r.height,vw:innerWidth,vh:innerHeight}},sel);
   const fits=(b,h)=>!!b&&b.l>=0&&b.r<=b.vw+0.5&&b.t>=0&&b.b<=b.vh&&b.h>=h;
   const hb=await box('#chk-head [data-svch-row]');const b=await box('#chk-svc [data-svc-offset]');d.b=[hb,b];const{tap}=await touch(pg);if(b)await tap((b.l+b.r)/2,(b.t+b.b)/2);await w(pg,500);d.L=await clashes(pg);
   return fin(pg,d,[fits(hb,44),fits(b,32),d.L.length===0])}catch(e){d.err=String(e).slice(0,300);return{pass:false,detail:d}}}},
];
