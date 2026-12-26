/* smoke checks: new plans start with open ceilings, and the walls of an open room rise to the slab soffit (owner, 18 Dec 2026).
   Each check gets its own fresh page (see the folder runner in ../smoke.mjs). Every check fails on the code before this work: a plan had no oc mark,
   every room was on the floor's ceiling, every wall in 3D stopped at the floor's ceiling height, and the conference kit sat on whatever ceiling the room had. */
import {ev,to3D} from './_lib.mjs';
const w=(pg,ms)=>pg.waitForTimeout(ms);
const near=(a,b,t=2)=>Math.abs(a-b)<=t;
const ROOMS=[{id:'r1',t:'room',name:'Office',pts:[[0,0],[9000,0],[9000,6000],[0,6000]],gid:null},{id:'r2',t:'room',name:'Store',pts:[[9000,0],[13000,0],[13000,6000],[9000,6000]],gid:null}];
/* old: a plan as they were made before (no oc mark) */
const plan=async(pg,old)=>{await ev(pg,([R,old])=>{const o=window.__osp,p=o.blankPlan();if(old)delete p.oc;o.newTab(p);o.addObjs(JSON.parse(JSON.stringify(R)),false);o.fit()},[ROOMS,!!old]);await w(pg,350)};
const get=(pg,id)=>ev(pg,id=>{const o=window.__osp.byId(id);return o?JSON.parse(JSON.stringify(o)):null},id);
const pick=async(pg,id)=>{await ev(pg,id=>{const o=window.__osp;o.setTool('select');o.selectIds([id]);if(!o.P().insp)document.querySelector('#t-insp').click();o.showTab('sel')},id);await w(pg,250)};
const press=async(pg,k)=>{await ev(pg,k=>{const b=document.querySelector(`#p-sel [data-fc="${k}"]`);if(!b)throw new Error('no ceiling button '+k);b.click()},k);await w(pg,300)};
const H=pg=>ev(pg,()=>{const o=window.__osp;return{ceil:o.svcCeil(),sof:o.svcSoffit(),oc:o.S().oc}});
const light=pg=>ev(pg,()=>{const o=window.__osp,L=o.LIB().find(l=>l.cat==='Ceiling'&&!/^cctv/.test(l.shape||''))||o.LIB().find(l=>l.cat==='Ceiling');o.addObjs([Object.assign({},JSON.parse(JSON.stringify(L)),{id:'lt1',t:'item',x:3000,y:3000,r:0,gid:null,label:'',drop:0})],false);o.selectIds([])});
/* in 3D: the top of an item or group by id, in mm */
const topOf=(pg,id)=>ev(pg,id=>{const T=window.__osp.T3();let y=null;T.scene.traverse(m=>{if(y===null&&m.userData&&m.userData.id===id&&m.children&&m.children.length){m.updateWorldMatrix(true,true);y=Math.round(new T.THREE.Box3().setFromObject(m).max.y*1000)}});return y},id);
/* in 3D: how high the wall stands at a point on plan (the tallest wall solid whose box holds the point) */
const wallTop=(pg,x,y)=>ev(pg,([x,y])=>{const T=window.__osp.T3(),k=1000;let top=null;T.group.traverse(m=>{if(!m.isMesh||!m.userData||m.userData.paint!=='wall')return;const b=new T.THREE.Box3().setFromObject(m);if(x/k>=b.min.x-0.02&&x/k<=b.max.x+0.02&&y/k>=b.min.z-0.02&&y/k<=b.max.z+0.02)top=Math.max(top||0,Math.round(b.max.y*k))});return top},[x,y]);
const ui=pg=>ev(pg,()=>({say:(document.querySelector('#p-sel [data-fcsay]')||{dataset:{}}).dataset.fcsay,btn:[...document.querySelectorAll('#p-sel [data-fc]')].map(b=>b.dataset.fc+':'+b.textContent).join('|')}));
const labels=pg=>ev(pg,()=>[...document.querySelectorAll('#plan text.fc-lbl')].map(t=>t.textContent).join('|'));
export const checks=[
{id:'s-oc-new',name:'A new blank plan has open ceilings: it carries the mark, a room in it is open to the slab soffit with nothing stored on the room, and a ceiling light hangs from the soffit; Add false ceiling still gives the room one at the floor\'s ceiling height, Use the floor\'s ceiling gives it the floor\'s ceiling and says so on the plan, Remove opens it again; the mark is saved and comes back',
 open:{sample:false,viewport:{width:1400,height:900}},timeout:150000,
 run:async(pg)=>{const d={};try{await plan(pg);const h=await H(pg);await light(pg);
   const a=await ev(pg,()=>{const o=window.__osp,r=o.byId('r1');return{k:o.roomCeil(r),fc:r.fc,at:o.ceilAt(3000,3000),out:o.ceilAt(-5000,-5000)}});const l0=await labels(pg);await pick(pg,'r1');const u0=await ui(pg);d.a=[h,a,u0,l0];
   const ok1=h.oc===1&&a.fc===undefined&&a.k.kind==='open'&&a.k.h===h.sof&&a.at===h.sof&&a.out===h.sof&&u0.say==='open'&&u0.btn==="add:Add false ceiling|follow:Use the floor's ceiling"&&l0==='';
   await ev(pg,()=>window.__osp.selectIds([]));await to3D(pg);await w(pg,700);const t0=await topOf(pg,'lt1');
   await pick(pg,'r1');await press(pg,'add');const o1=await get(pg,'r1');await w(pg,400);const t1=await topOf(pg,'lt1');
   await press(pg,'follow');const o2=await get(pg,'r1'),u2=await ui(pg),k2=await ev(pg,()=>window.__osp.roomCeil(window.__osp.byId('r1')));await w(pg,400);const t2=await topOf(pg,'lt1');
   await press(pg,'remove');const o3=await get(pg,'r1'),k3=await ev(pg,()=>window.__osp.roomCeil(window.__osp.byId('r1')));await w(pg,400);const t3=await topOf(pg,'lt1');d.t=[t0,t1,t2,t3,o1.fc,o2.fc,o3.fc,u2];
   const ok2=near(t0,h.sof,3)&&o1.fc===h.ceil&&near(t1,h.ceil,3)&&o2.fc==='floor'&&k2.kind==='floor'&&k2.h===h.ceil&&near(t2,h.ceil,3)&&u2.say==='floor'&&u2.btn==='add:Add false ceiling|remove:Open ceiling'&&o3.fc===0&&k3.kind==='open'&&near(t3,h.sof,3);
   await ev(pg,()=>document.querySelector('#v2d').click());await w(pg,400);const lb=await ev(pg,()=>{const o=window.__osp;o.byId('r1').fc='floor';o.byId('r2').fc=2400;o.selectIds([]);o.draw();return[...document.querySelectorAll('#plan text.fc-lbl')].map(t=>t.textContent).join('|')});
   const sv=await ev(pg,async()=>{const o=window.__osp,j=o.planJSON(),p=JSON.parse(j);o.openPlanText(j,'oc-save');await new Promise(r=>setTimeout(r,300));return{file:p.oc,v:p.v,oc:o.S().oc,k:['r1','r2'].map(id=>o.roomCeil(o.byId(id)).kind).join(),fc:['r1','r2'].map(id=>o.byId(id).fc).join()}});d.sv=[lb,sv];
   const ok3=lb===`Ceiling ${h.ceil.toLocaleString('en-SG')}|False ceiling 2,400`&&sv.file===1&&sv.v===8&&sv.oc===1&&sv.k==='floor,own'&&sv.fc==='floor,2400';
   d.errs=pg.errs.slice(0,3);d.ok=[ok1,ok2,ok3];return{pass:d.ok.every(Boolean)&&!pg.errs.length,detail:d}}catch(e){d.err=String(e).slice(0,300);return{pass:false,detail:d}}}},
{id:'s-oc-old',name:'A plan made before open ceilings is untouched: with no mark its rooms are on the floor\'s ceiling, a ceiling light hangs from it, every wall in 3D stops at it, and the plan saves with no mark and with its objects and building unchanged, through a second save and reopen too; laid over a blank plan (as the app does when it reloads a tab) it still has no mark; undo and redo keep a new plan\'s mark',
 open:{sample:false,viewport:{width:1400,height:900}},timeout:150000,
 run:async(pg)=>{const d={};try{await plan(pg,true);const h=await H(pg);await light(pg);
   const a=await ev(pg,async()=>{const o=window.__osp,st=()=>({oc:o.S().oc,has:'oc' in JSON.parse(o.planJSON()),k:['r1','r2'].map(id=>o.roomCeil(o.byId(id)).kind+':'+o.roomCeil(o.byId(id)).h).join(),at:o.ceilAt(3000,3000)});const s0=st(),j0=o.planJSON(),p0=JSON.parse(j0);/* closed first: while it is open its tab only comes forward */window.confirm=()=>true;const shut=()=>o.closeTab(o.curTab());shut();o.openPlanText(j0,'old1');await new Promise(r=>setTimeout(r,300));const s1=st(),j1=o.planJSON(),p1=JSON.parse(j1);shut();o.openPlanText(j1,'old2');await new Promise(r=>setTimeout(r,300));const s2=st(),p2=JSON.parse(o.planJSON());
     const same=(x,y)=>JSON.stringify(x.objs)===JSON.stringify(y.objs)&&JSON.stringify(x.bld)===JSON.stringify(y.bld)&&Object.keys(x).join()===Object.keys(y).join();const over=Object.assign(o.blankPlan(),o.S());return{s0,s1,s2,same:[same(p0,p1),same(p1,p2)],over:over.oc,keys:Object.keys(p1).join()}});d.a=a;
   const want=`floor:${h.ceil},floor:${h.ceil}`,ok1=h.oc===undefined&&[a.s0,a.s1,a.s2].every(s=>s.oc===undefined&&!s.has&&s.k===want&&s.at===h.ceil)&&/* the first save writes the test's own objects out in full; from the saved file on, nothing changes */a.same[1]===true&&a.over===undefined&&!/\boc\b/.test(a.keys);
   await ev(pg,()=>window.__osp.fit());await to3D(pg);await w(pg,700);const t=await topOf(pg,'lt1'),W=[await wallTop(pg,0,3000),await wallTop(pg,9000,3000),await wallTop(pg,13000,3000),await wallTop(pg,4500,0)];d.W=[t,W];
   const ok2=near(t,h.ceil,3)&&W.every(v=>near(v,h.ceil,2));
   /* a new plan keeps its mark through undo and redo */
   await ev(pg,()=>document.querySelector('#v2d').click());await w(pg,300);await plan(pg);const u=await ev(pg,async()=>{const o=window.__osp,zz=t=>new Promise(r=>setTimeout(r,t));o.addObjs([{id:'r9',t:'room',name:'X',pts:[[0,8000],[3000,8000],[3000,10000],[0,10000]],gid:null}],false);o.undo();await zz(100);const a=o.S().oc;o.redo();await zz(100);return[a,o.S().oc]});const ok3=u.join()==='1,1';
   d.errs=pg.errs.slice(0,3);d.ok=[ok1,ok2,ok3];return{pass:d.ok.every(Boolean)&&!pg.errs.length,detail:d}}catch(e){d.err=String(e).slice(0,300);return{pass:false,detail:d}}}},
{id:'s-oc-ways',name:'Every way of making a new plan gives it open ceilings: New from the menu, the + tab, My plans, the sample floor and the tutorial\'s plan, as the first plan of a session does; opening an older file does not, and opening a file saved from a new plan does',
 open:{sample:false,viewport:{width:1400,height:900}},timeout:150000,
 run:async(pg)=>{const d={};try{
   const oc=()=>ev(pg,()=>window.__osp.S().oc),r={};
   r.boot=await oc();
   await ev(pg,()=>document.querySelector('#m-new').click());await w(pg,300);r.menu=await oc();
   await ev(pg,()=>document.querySelector('#ptab-add').click());await w(pg,300);r.tab=await oc();
   r.sample=await ev(pg,async()=>{const b=document.querySelector('#m-sample');if(!b)return'none';b.click();await new Promise(r=>setTimeout(r,600));return window.__osp.S().oc});
   r.plans=await ev(pg,async()=>{const m=document.querySelector('#m-plans');if(!m)return'none';m.click();await new Promise(r=>setTimeout(r,400));const b=document.querySelector('#plans-modal [data-pnew]');if(!b)return'nobtn';b.click();await new Promise(r=>setTimeout(r,400));return window.__osp.S().oc});
   r.tut=await ev(pg,async()=>{const o=window.__osp;o.tutStart(0);await new Promise(r=>setTimeout(r,800));const v=[o.S().name,o.S().oc];try{document.querySelector('#tut [data-tut="x"],#tut .tut-x,#tut [aria-label="Close"]').click()}catch(e){}return v});await pg.keyboard.press('Escape');await w(pg,300);
   /* an older file, then the file of a new plan */
   r.files=await ev(pg,async()=>{const o=window.__osp,zz=t=>new Promise(r=>setTimeout(r,t));const p=o.blankPlan();o.newTab(p,true);o.addObjs([{id:'q1',t:'room',name:'A',pts:[[0,0],[4000,0],[4000,3000],[0,3000]],gid:null}],false);const jn=o.planJSON(),old=JSON.parse(jn);delete old.oc;o.openPlanText(JSON.stringify(old),'older');await zz(300);const a=[o.S().oc,o.roomCeil(o.byId('q1')).kind];o.openPlanText(jn,'newer');await zz(300);return a.concat([o.S().oc,o.roomCeil(o.byId('q1')).kind])});
   d.r=r;const ok1=r.boot===1&&r.menu===1&&r.tab===1&&r.sample===1&&r.plans===1&&/^Tutorial/.test(r.tut[0])&&r.tut[1]===1&&r.files.join()===',floor,1,open';
   d.errs=pg.errs.slice(0,3);d.ok=[ok1];return{pass:d.ok.every(Boolean)&&!pg.errs.length,detail:d}}catch(e){d.err=String(e).slice(0,300);return{pass:false,detail:d}}}},
{id:'s-oc-walls',name:'Walls of an open room rise to the slab soffit: in 3D with full-height walls, the walls of a room that is open stand to the soffit, those of a room with a false ceiling stop at the floor\'s ceiling height, and the wall the two share takes the higher; giving the open room a ceiling brings its own walls down; walking, the open room\'s walls reach at least the soffit',
 open:{sample:false,viewport:{width:1400,height:900}},timeout:150000,
 run:async(pg)=>{const d={};try{await plan(pg);const h=await H(pg);await ev(pg,()=>{const o=window.__osp;o.P().wall3d='full';o.byId('r2').fc=2600;o.selectIds([])});await to3D(pg);await w(pg,800);
   const read=async()=>({west:await wallTop(pg,0,3000),north1:await wallTop(pg,4500,0),shared:await wallTop(pg,9000,3000),east:await wallTop(pg,13000,3000),north2:await wallTop(pg,11000,0)});
   const a=await read();d.a=a;const ok1=h.sof>h.ceil&&a.west===h.sof&&a.north1===h.sof&&a.shared===h.sof&&a.east===h.ceil&&a.north2===h.ceil;
   await ev(pg,()=>window.__osp.fcAdd(['r1']));await w(pg,600);const b=await read();d.b=b;const ok2=Object.values(b).every(v=>v===h.ceil);
   await ev(pg,()=>window.__osp.fcRemove(['r1']));await w(pg,600);const c=await read();const ok3=c.west===h.sof&&c.shared===h.sof&&c.east===h.ceil;
   await ev(pg,()=>window.__osp.walkStart({pos:[4500,3000],yaw:0}));await w(pg,1500);const wk=await read(),on=await ev(pg,()=>window.__osp.WALK.on);d.wk=wk;const ok4=on&&wk.west>=h.sof&&wk.shared>=h.sof;
   d.errs=pg.errs.slice(0,3);d.ok=[ok1,ok2,ok3,ok4];return{pass:d.ok.every(Boolean)&&!pg.errs.length,detail:d}}catch(e){d.err=String(e).slice(0,300);return{pass:false,detail:d}}}},
{id:'s-oc-conf',name:'The conference room preset in a new plan (open ceiling): what it puts on the ceiling is hung down to the floor\'s ceiling height, so every piece of the kit stands at the same height as in a plan with ceilings, nothing is above the slab soffit, nothing on the ceiling is lower than the floor\'s ceiling height less its own depth, and the projector is still level with the top of its screen\'s wall',
 open:{sample:false,viewport:{width:1400,height:900}},timeout:180000,
 run:async(pg)=>{const d={};try{
   const build=async old=>{await ev(pg,old=>{const o=window.__osp,p=o.blankPlan();if(old)delete p.oc;o.newTab(p,true)},old);await w(pg,300);const id=await ev(pg,()=>window.__osp.confNew({w:9000,h:6000,seats:16,disp:'projector'}));await w(pg,400);await ev(pg,()=>{window.__osp.selectIds([]);window.__osp.fit()});await to3D(pg);await w(pg,900);
     const r=await ev(pg,id=>{const o=window.__osp,T=o.T3(),k=1000,its=o.S().objs.filter(x=>x.tp===id&&x.t==='item'),out=[];its.forEach(it=>{let g=null;T.scene.traverse(m=>{if(!g&&m.userData&&m.userData.id===it.id&&m.children&&m.children.length)g=m});if(!g)return;g.updateWorldMatrix(true,true);const b=new T.THREE.Box3().setFromObject(g);out.push({code:it.code,shape:it.shape,ceil:it.cat==='Ceiling'||it.mount==='ceiling',drop:it.drop||0,h:it.h,lo:Math.round(b.min.y*k),hi:Math.round(b.max.y*k)})});return{out,kind:o.roomCeil(o.byId(id)).kind,sof:o.svcSoffit(),ceil:o.svcCeil()}},id);await ev(pg,()=>document.querySelector('#v2d').click());await w(pg,400);return r};
   const N=await build(false),O=await build(true);d.n=N.out.filter(x=>x.ceil).map(x=>[x.code,x.drop,x.lo,x.hi]);d.o=O.out.filter(x=>x.ceil).map(x=>[x.code,x.drop,x.lo,x.hi]);d.kinds=[N.kind,O.kind,N.out.length,O.out.length];
   const cN=N.out.filter(x=>x.ceil),cO=O.out.filter(x=>x.ceil),proj=N.out.filter(x=>x.shape==='proj'),scr=N.out.filter(x=>x.shape==='screen');d.ps=[proj.map(x=>[x.lo,x.hi]),scr.map(x=>[x.lo,x.hi])];
   const ok1=N.kind==='open'&&O.kind==='floor'&&N.out.length===O.out.length&&N.out.length>10&&cN.length>=3&&cN.length===cO.length;
   /* piece for piece the same heights as with a ceiling; in the open room the hangers reach up to the soffit, so only the body's underside is compared there */
   const ok2=N.out.every((x,i)=>x.code===O.out[i].code&&x.lo===O.out[i].lo&&(x.ceil||x.hi===O.out[i].hi))&&cN.every((x,i)=>x.drop===cO[i].drop+(N.sof-N.ceil));
   const ok3=N.out.every(x=>x.hi<=N.sof+2)&&cN.every(x=>x.lo>=N.ceil-Math.max(x.h||0,50)-600)&&proj.length>=1&&scr.length>=1&&proj.every(p=>p.lo<=N.ceil&&p.lo>=N.ceil-700)&&scr.every(s=>s.hi<=N.ceil+2);
   d.errs=pg.errs.slice(0,3);d.ok=[ok1,ok2,ok3];return{pass:d.ok.every(Boolean)&&!pg.errs.length,detail:d}}catch(e){d.err=String(e).slice(0,300);return{pass:false,detail:d}}}},
{id:'p-oc-phone',name:'Phone: in a new plan a room\'s Details says the ceiling is open and has Add false ceiling and Use the floor\'s ceiling inside the screen; a tap on each works',
 open:{phone:true,sample:false},timeout:120000,
 run:async(pg)=>{const d={};try{await plan(pg);const h=await H(pg);await pick(pg,'r1');await w(pg,300);
   const box=sel=>ev(pg,sel=>{const e=document.querySelector('#p-sel '+sel);if(!e)return null;e.scrollIntoView({block:'center'});const r=e.getBoundingClientRect();return{l:Math.round(r.left),r:Math.round(r.right),w:Math.round(r.width),h:Math.round(r.height),vw:innerWidth,vis:r.top>=0&&r.bottom<=innerHeight}},sel);
   const say=await ev(pg,()=>(document.querySelector('#p-sel [data-fcsay]')||{dataset:{}}).dataset.fcsay),b0=await box('[data-fc="add"]'),b1=await box('[data-fc="follow"]');await w(pg,200);await pg.tap('#p-sel [data-fc="follow"]');await w(pg,400);const o1=await get(pg,'r1');await ev(pg,()=>document.querySelector('#p-sel [data-fc="add"]').scrollIntoView({block:'center'}));await w(pg,200);await pg.tap('#p-sel [data-fc="add"]');await w(pg,400);const o2=await get(pg,'r1'),sw=await ev(pg,()=>[document.querySelector('#p-sel').scrollWidth,document.querySelector('#p-sel').clientWidth]);d.b=[say,b0,b1,o1.fc,o2.fc,sw];
   const ok=x=>!!x&&x.l>=0&&x.r<=x.vw+0.5&&x.w>=60&&x.h>=28&&x.vis;
   const ok1=say==='open'&&ok(b0)&&ok(b1)&&b0.vw<=400&&o1.fc==='floor'&&o2.fc===h.ceil&&sw[0]<=sw[1]+1;
   d.errs=pg.errs.slice(0,3);d.ok=[ok1];return{pass:d.ok.every(Boolean)&&!pg.errs.length,detail:d}}catch(e){d.err=String(e).slice(0,300);return{pass:false,detail:d}}}},
];
