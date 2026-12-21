/* smoke checks: the Services tool (goal step G1, slices 1 and 2, 18 Dec 2026): ceiling trunking grown into typed service runs, one per straight piece,
   each system at its own starting level, vertical pieces where a run changes level, Pass under and Pass over, round pipes and risers through floors.
   Each check gets its own fresh page (see the folder runner in ../smoke.mjs). Every check fails on the code before this work: there was no system,
   no level from the floor, no Services part of the schedule, no svcBox, and the Library row and the tool's Details did not exist. */
import {ev,to3D,mdrag} from './_lib.mjs';
const w=(pg,ms)=>pg.waitForTimeout(ms);
const room=async pg=>{await ev(pg,()=>{const o=window.__osp;o.newTab(o.blankPlan());o.addObjs([{id:'sr1',t:'room',name:'Office',pts:[[0,0],[9000,0],[9000,6000],[0,6000]]}],false);o.fit()});await w(pg,350)};
const scr=(pg,x,y)=>ev(pg,([x,y])=>{const v=window.__osp.view(),r=document.querySelector('#plan').getBoundingClientRect();return [r.left+(x-v.x)*v.k,r.top+(y-v.y)*v.k]},[x,y]);
const clickAt=async(pg,x,y)=>{const p=await scr(pg,x,y);await pg.mouse.move(p[0],p[1]);await pg.mouse.click(p[0],p[1]);await w(pg,200)};
const moveTo=async(pg,x,y)=>{const p=await scr(pg,x,y);await pg.mouse.move(p[0],p[1]);await w(pg,120)};
const runs=pg=>ev(pg,()=>window.__osp.S().objs.filter(x=>x.t==='trunk').map(x=>JSON.parse(JSON.stringify(x))));
const get=(pg,id)=>ev(pg,id=>{const o=window.__osp.byId(id);return o?JSON.parse(JSON.stringify(o)):null},id);
const near=(a,b,t=2)=>Math.abs(a-b)<=t;
const rgb=h=>{const n=parseInt(h.slice(1),16);return`rgb(${n>>16&255}, ${n>>8&255}, ${n&255})`};
const libStart=async pg=>{await ev(pg,()=>{const o=window.__osp;if(o.tool()!=='trunk')document.querySelector('#lib-list [data-ltool="trunk"]').click()});await w(pg,300)};
const setT=async(pg,k,v)=>{await ev(pg,([k,v])=>{const e=document.querySelector(`#p-sel [data-st="${k}"]`);if(!e)throw new Error('no tool field '+k);e.value=v;e.dispatchEvent(new Event('input',{bubbles:true}));e.dispatchEvent(new Event('change',{bubbles:true}))},[k,v]);await w(pg,200)};
const setF=async(pg,f,v)=>{await ev(pg,([f,v])=>{const e=document.querySelector(`#p-sel [data-f="${f}"]`);if(!e)throw new Error('no Details field '+f);e.value=v;e.dispatchEvent(new Event('input',{bubbles:true}));e.dispatchEvent(new Event('change',{bubbles:true}))},[f,v]);await w(pg,200)};
const pick=async(pg,id)=>{await ev(pg,id=>{const o=window.__osp;o.setTool('select');o.selectIds([id]);if(!o.P().insp)document.querySelector('#t-insp').click();o.showTab('sel')},id);await w(pg,250)};
/* what the plan draws for a run: the band's class, width, colour and ends, and the text along it */
const dom=(pg,id)=>ev(pg,id=>{const p=document.querySelector(`#plan path.trunk[data-id="${id}"]`);if(!p)return null;const cs=getComputedStyle(p),o=window.__osp.byId(id);
  const txt=[...document.querySelectorAll('#plan text.it-lbl')].map(t=>t.textContent);return{cls:p.getAttribute('class'),d:p.getAttribute('d'),sw:p.getAttribute('stroke-width'),stroke:cs.stroke,cap:cs.strokeLinecap,style:p.getAttribute('style'),txt}},id);
/* every solid the 3D view drew for a run: centre, size along its own axes and turn, in mm */
const solids=(pg,id)=>ev(pg,id=>{const T=window.__osp.T3(),out=[];T.scene.traverse(m=>{if(m.isMesh&&m.userData&&m.userData.id===id&&!m.userData.svc&&m.geometry&&m.geometry.parameters){const g=m.geometry.parameters,k=1000;m.updateWorldMatrix(true,false);const p=new T.THREE.Vector3();m.getWorldPosition(p);
  out.push({len:g.width*k,h:g.height*k,w:g.depth*k,y:p.y*k,ry:m.rotation.y,x:m.position.x*k,z:m.position.z*k})}});return out},id);
/* the solids the 3D view drew of one kind ('' a run, 'set' a vertical joining piece, 'ball' a pipe bend, 'riser'): type and world extents in mm */
const meshes=(pg,kind,id)=>ev(pg,([kind,id])=>{const T=window.__osp.T3(),out=[];T.scene.traverse(m=>{if(!m.isMesh||!m.userData||(m.userData.svc||'')!==kind)return;if(id&&m.userData.id!==id)return;if(!kind&&!m.userData.id)return;const g=m.geometry.parameters||{},k=1000;m.updateWorldMatrix(true,false);const b=new T.THREE.Box3().setFromObject(m);
  out.push({type:m.geometry.type,r:Math.round((g.radiusTop||g.radius||0)*k*10)/10,x0:b.min.x*k,x1:b.max.x*k,y0:b.min.y*k,y1:b.max.y*k,z0:b.min.z*k,z1:b.max.z*k,id:m.userData.id||null})});return out},[kind||'',id||null]);
const joints=pg=>ev(pg,()=>window.__osp.svcJoints());
const toastLast=pg=>ev(pg,()=>{const t=window.__osp.toasts();return t.length?String(t[t.length-1].m):''});
/* two boxes from svcBoxes and the like share no space (their plan outlines here are square to the axes) */
const apart=(a,b)=>{const ex=q=>[Math.min(...q.plan.map(p=>p[0])),Math.max(...q.plan.map(p=>p[0])),Math.min(...q.plan.map(p=>p[1])),Math.max(...q.plan.map(p=>p[1]))],A=ex(a),B=ex(b);return A[1]<=B[0]+0.01||B[1]<=A[0]+0.01||A[3]<=B[2]+0.01||B[3]<=A[2]+0.01||a.z1<=b.z0+0.01||b.z1<=a.z0+0.01};
const three=async pg=>{await ev(pg,()=>{const o=window.__osp;o.newTab(o.blankPlan());o.addObjs([{id:'sr1',t:'room',name:'Office',pts:[[0,0],[9000,0],[9000,6000],[0,6000]]}],false);o.aiRun([{do:'add_floor',total:3}]);o.fit()});await w(pg,400);return ev(pg,()=>{const o=window.__osp,b=o.S().bld;return{ids:b.levels.map(l=>l.id),act:b.active,n:b.levels.length}})};
const floorTo=async(pg,id)=>{await ev(pg,id=>window.__osp.switchFloor(id),id);await w(pg,400)};
const risers=pg=>ev(pg,()=>window.__osp.S().objs.filter(x=>window.__osp.isRiser(x)).map(x=>JSON.parse(JSON.stringify(x))));
const SYS={sa:['Supply air duct','SA',400,300,'#1b9aaa',30],ra:['Return air duct','RA',400,300,'#b89b14',30],ea:['Exhaust air duct','EA',300,250,'#9a6a3c',30],chw:['Chilled water pipe','CHW',100,100,'#7a5fd0',380],spm:['Sprinkler main','SPM',100,100,'#d2478f',380],
  spb:['Sprinkler branch','SPB',40,40,'#dd77aa',380],dw:['Domestic water pipe','DW',50,50,'#4f7fa8',380],dr:['Drainage pipe','DR',100,100,'#6e7a2e',380],ct:['Cable tray','CT',300,100,'#e8711a',530],tr:['Cable trunking','TR',150,100,null,530]};
const PIPE=['chw','spm','spb','dw','dr'];
export const checks=[
{id:'s-svc-draw',name:'Services tool: the Library row "Services" and Search start it and Details shows the system, section and level for the next run; each of the ten systems is drawn with two clicks and Enter and comes out with its system, starting section, starting level, colour and code on the plan, and the tool stays on; a typed length, a double-click end and Esc work as for walls (Esc again leaves the tool); a size set for a system is kept for the next run and Reset size puts it back; undo and redo',
 open:{sample:false,viewport:{width:1400,height:900}},timeout:180000,
 run:async(pg)=>{const d={};try{await room(pg);
   const row=await ev(pg,()=>{const r=document.querySelector('#lib-list [data-ltool="trunk"]');return r?r.querySelector('.nm').textContent:null});await libStart(pg);
   d.tool=await ev(pg,()=>({tool:window.__osp.tool(),hint:(document.querySelector('#hint')||{}).textContent||'',big:(document.querySelector('#p-sel .big')||{}).textContent,opts:[...document.querySelectorAll('#p-sel [data-st="sys"] option')].map(x=>x.value).join(),f:['w','h','lvlby','sd'].map(k=>!!document.querySelector(`#p-sel [data-st="${k}"]`)).join(),dock:!!document.querySelector('.dock [data-tool="trunk"]'),table:Object.entries(window.__osp.svcSys()).map(([k,v])=>[k,v.n,v.code,v.w,v.h,v.col,v.sd].join(':')).join('|')}));
   const ok1=row==='Services'&&d.tool.tool==='trunk'&&/Services/.test(d.tool.hint)&&d.tool.big==='Services'&&d.tool.opts===Object.keys(SYS).join()&&d.tool.f==='true,true,true,true'&&!d.tool.dock&&d.tool.table===Object.entries(SYS).map(([k,v])=>[k,...v].join(':')).join('|');
   /* every system: one run each, 500 apart down the room */
   const bad=[];let i=0;for(const k of Object.keys(SYS)){const y=400+i*500;i++;await libStart(pg);await setT(pg,'sys',k);const hint=await ev(pg,()=>document.querySelector('#hint').textContent);
     await clickAt(pg,1000,y);await clickAt(pg,8000,y);await pg.keyboard.press('Enter');await w(pg,350);const L=await runs(pg),o=L[L.length-1],[nm,code,W,H,col,DROP]=SYS[k];if(L.length!==i||!o){bad.push(k+' not drawn');continue}
     const D=await dom(pg,o.id);await ev(pg,()=>window.__osp.selectIds([]));await w(pg,120);const D2=await dom(pg,o.id),lab=code+' '+(PIPE.includes(k)?'ø'+W:W+'×'+H)+(k==='dr'?' 1:60':'');/* a new drainage pipe starts at 1:60 (owner, 20 Dec 2026), its label shows the fall */
     if(!(o.sys===k&&o.w===W&&o.h===H&&o.sd===DROP&&(k==='dr'?o.fall===60:!o.fall)&&o.drop===undefined&&o.z===undefined&&o.pts.length===2&&near(o.pts[1][0]-o.pts[0][0],7000)))bad.push(k+' object '+JSON.stringify(o));
     if(!hint.includes(nm))bad.push(k+' hint '+hint);
     if(!(D2&&/\bsvc\b/.test(D2.cls)&&D2.sw===String(W)&&D2.cap==='butt'&&(col?D2.stroke===rgb(col):D2.stroke===rgb('#9aa1a8'))&&D2.txt.includes(lab)))bad.push(k+' plan '+JSON.stringify(D2));
     if(!(D&&/\bsel\b/.test(D.cls)))bad.push(k+' not selected after drawing')}
   /* the tool stays on after each run (owner, 18 Dec 2026) */d.bad=bad;const ok2=!bad.length&&(await ev(pg,()=>window.__osp.tool()))==='trunk';
   /* a typed length: 2,500 along the way the pointer went; then a double-click end; then Esc half-way */
   await libStart(pg);await setT(pg,'sys','sa');await clickAt(pg,1000,5600);await moveTo(pg,4000,5600);await pg.keyboard.type('2500');await pg.keyboard.press('Enter');await w(pg,150);await pg.keyboard.press('Enter');await w(pg,250);
   let L=await runs(pg);const a=L[L.length-1];d.typed=a&&a.pts;const ok3=L.length===11&&a.sys==='sa'&&near(Math.hypot(a.pts[1][0]-a.pts[0][0],a.pts[1][1]-a.pts[0][1]),2500,1)&&near(a.pts[1][1],5600,1);
   await libStart(pg);await clickAt(pg,5000,5600);await clickAt(pg,5000,5000);await clickAt(pg,7000,5000);await clickAt(pg,7000,5000);await w(pg,250);L=await runs(pg);const b=L[L.length-1];d.dbl=L.slice(11).map(x=>x.pts);const ok4=L.length===13&&L[11].pts.length===2&&b.pts.length===2&&b.sys==='sa'&&L[11].pts[1][0]===b.pts[0][0]&&L[11].pts[1][1]===b.pts[0][1];
   await libStart(pg);await clickAt(pg,8500,5600);await moveTo(pg,8500,5000);await pg.keyboard.press('Escape');await w(pg,200);const nEsc=(await runs(pg)).length,tEsc1=await ev(pg,()=>window.__osp.tool());await pg.keyboard.press('Escape');await w(pg,200);const tEsc2=await ev(pg,()=>window.__osp.tool());d.esc=[nEsc,tEsc1,tEsc2];/* Esc cancels the line and keeps the tool; Esc again leaves the tool */const ok5=nEsc===13&&tEsc1==='trunk'&&tEsc2==='select';
   /* the size for a system is kept, per system, and Reset size puts the table's back */
   await libStart(pg);await setT(pg,'sys','ra');await setT(pg,'w','600');await setT(pg,'h','350');await setT(pg,'sys','ct');await setT(pg,'sys','ra');const sp1=await ev(pg,()=>window.__osp.svcSpec());
   await clickAt(pg,8200,400);await clickAt(pg,8200,2000);await pg.keyboard.press('Enter');await w(pg,250);L=await runs(pg);const c=L[L.length-1];await libStart(pg);await ev(pg,()=>document.querySelector('#p-sel [data-svc="reset"]').click());await w(pg,150);const sp2=await ev(pg,()=>window.__osp.svcSpec());
   d.kept=[sp1.w,sp1.h,c&&c.w,c&&c.h,sp2.w,sp2.h];const ok6=sp1.sys==='ra'&&sp1.w===600&&sp1.h===350&&c.sys==='ra'&&c.w===600&&c.h===350&&sp2.w===400&&sp2.h===300;await ev(pg,()=>window.__osp.setTool('select'));
   /* Search finds it by its name and by trunking's old one */
   const viaSearch=async q=>{await ev(pg,()=>{if(document.activeElement)document.activeElement.blur()});await pg.keyboard.press('Control+k');await w(pg,300);await pg.keyboard.type(q);await w(pg,350);const top=await ev(pg,()=>(document.querySelector('#cmdk-list .cmdk-it.on .nm')||{}).textContent);await pg.keyboard.press('Enter');await w(pg,150);const t=await ev(pg,()=>window.__osp.tool());await ev(pg,()=>window.__osp.setTool('select'));return[top,t]};
   d.search=[await viaSearch('Services'),await viaSearch('Trunk')];const ok7=d.search.every(x=>/^Services/.test(x[0]||'')&&x[1]==='trunk');
   await ev(pg,()=>window.__osp.undo());await w(pg,150);const nU=(await runs(pg)).length;await ev(pg,()=>window.__osp.redo());await w(pg,150);const nR=(await runs(pg)).length;d.undo=[nU,nR];const ok8=nU===13&&nR===14;
   await ev(pg,()=>{delete window.__osp.P().svc});
   d.errs=pg.errs.slice(0,3);d.ok=[ok1,ok2,ok3,ok4,ok5,ok6,ok7,ok8];return{pass:d.ok.every(Boolean)&&!pg.errs.length,detail:d}}catch(e){d.err=String(e).slice(0,300);return{pass:false,detail:d}}}},
{id:'s-svc-level',name:'Service level: a run holds either its drop below the slab soffit or its underside above the floor; Details switches between the two without moving the run, shows the other one worked out from the soffit (the floor\'s ceiling plus its void), and raising the soffit moves a run set by drop but not one set from the floor; a level set from the floor can be picked for the next run',
 open:{sample:false,viewport:{width:1400,height:900}},timeout:120000,
 run:async(pg)=>{const d={};try{await room(pg);const ceil=await ev(pg,()=>window.__osp.svcSoffit());
   const id=await ev(pg,()=>{const o=window.__osp,r=o.svcNew([[1000,1000],[8000,1000]],'sa');o.addObjs([r],false);return r.id});await w(pg,200);
   let o=await get(pg,id),lv=await ev(pg,id=>window.__osp.svcLevel(window.__osp.byId(id)),id);d.a=[o.sd,o.z,lv,ceil];const ok1=o.sd===30&&o.drop===undefined&&o.z===undefined&&lv.by==='sd'&&lv.top===ceil-30&&lv.bot===ceil-330;
   await pick(pg,id);const note=()=>ev(pg,()=>(document.querySelector('#p-sel [data-svcout]')||{}).textContent||'');const n1=await note(),f1=await ev(pg,()=>[!!document.querySelector('#p-sel [data-f="sd"]'),!!document.querySelector('#p-sel [data-f="z"]')].join());
   const ok2=f1==='true,false'&&n1.includes((ceil-330).toLocaleString('en-SG'))&&/above the floor \(soffit at/.test(n1);
   await setF(pg,'lvlby','z');o=await get(pg,id);const f2=await ev(pg,()=>[!!document.querySelector('#p-sel [data-f="sd"]'),!!document.querySelector('#p-sel [data-f="z"]'),(document.querySelector('#p-sel [data-f="z"]')||{}).value].join()),n2=await note();d.b=[o.sd,o.z,f2,n2];
   const ok3=o.z===ceil-330&&o.sd===undefined&&o.drop===undefined&&f2==='false,true,'+(ceil-330)&&/30 mm below the soffit/.test(n2);
   await setF(pg,'z','2000');o=await get(pg,id);const n3=await note();lv=await ev(pg,id=>window.__osp.svcLevel(window.__osp.byId(id)),id);d.c=[o.z,n3,lv];const ok4=o.z===2000&&lv.bot===2000&&lv.top===2300&&lv.sd===ceil-2300&&n3.includes((ceil-2300).toLocaleString('en-SG')+' mm below');
   await ev(pg,()=>{if(document.activeElement)document.activeElement.blur()});await w(pg,150);await pick(pg,id);await setF(pg,'lvlby','sd');o=await get(pg,id);d.e=[o.sd,o.z];const ok5=o.sd===ceil-2300&&o.z===undefined;
   /* a second run set from the floor; then the floor's ceiling goes up 400 */
   const id2=await ev(pg,()=>{const o=window.__osp,r=o.svcNew([[1000,2000],[8000,2000]],'ct');delete r.sd;r.z=2200;o.addObjs([r],false);return r.id});
   const mv=await ev(pg,([a,b])=>{const o=window.__osp,S=o.S();if(!S.bld)return null;const c0=o.svcSoffit(),k0=o.svcCeil();S.bld.levels.forEach(l=>{l.ceiling=k0+400});const c1=o.svcSoffit();return{c0,c1,A:o.svcLevel(o.byId(a)),B:o.svcLevel(o.byId(b))}},[id,id2]);d.mv=mv;
   const ok6=!!mv&&mv.c1===mv.c0+400&&mv.A.top===mv.c1-(ceil-2300)&&mv.A.bot===2000+400&&mv.B.bot===2200&&mv.B.top===2300&&mv.B.sd===mv.c1-2300;
   /* the level for the next run: from the floor, 2,100 */
   await libStart(pg);await setT(pg,'sys','dw');await setT(pg,'lvlby','z');await setT(pg,'z','2100');await clickAt(pg,1000,3000);await clickAt(pg,5000,3000);await pg.keyboard.press('Enter');await w(pg,250);const L=await runs(pg),n=L[L.length-1];d.n=[n.sys,n.z,n.sd];const ok7=n.sys==='dw'&&n.z===2100&&n.sd===undefined&&n.drop===undefined;
   await ev(pg,()=>{delete window.__osp.P().svc});
   d.errs=pg.errs.slice(0,3);d.ok=[ok1,ok2,ok3,ok4,ok5,ok6,ok7];return{pass:d.ok.every(Boolean)&&!pg.errs.length,detail:d}}catch(e){d.err=String(e).slice(0,300);return{pass:false,detail:d}}}},
{id:'s-svc-3d',name:'Services in 3D: a supply duct is a solid of its width and height with its top at its drop below the ceiling and its ends where it was drawn; a cable tray set from the floor has its underside at that height, one solid per straight piece, closed at the bend; each takes its system colour; and every solid is the box svcBoxes gives for that piece (old trunking with no system too)',
 open:{sample:false,viewport:{width:1400,height:900}},timeout:120000,
 run:async(pg)=>{const d={};try{await room(pg);
   const r=await ev(pg,()=>{const o=window.__osp,a=o.svcNew([[1000,1000],[8000,1000]],'sa'),b=o.svcNew([[2000,2000],[2000,5000],[7000,5000]],'ct');delete b.sd;b.z=2200;const c={id:'oldtk',t:'trunk',pts:[[1000,5500],[4000,5500]],w:150,h:100,drop:30,gid:null};o.addObjs([a,b,c],false);
     /* the pure box: a diagonal piece on a floor 4,000 up */
     const bx=o.svcBox([0,0],[3000,4000],400,300,2500,4000);return{a:a.id,b:b.id,ceil:o.svcSoffit(),bx}});await w(pg,200);const ceil=r.ceil;
   const bx=r.bx;d.bx=bx;const ok0=bx.len===5000&&bx.w===400&&bx.h===300&&bx.cx===1500&&bx.cy===2000&&bx.z0===2500&&bx.z1===2800&&bx.wz0===6500&&bx.wz1===6800&&near(bx.u[0],0.6,0.001)&&near(bx.u[1],0.8,0.001)&&near(bx.plan[0][0],-160,0.01)&&near(bx.plan[0][1],120,0.01)&&near(bx.plan[2][0],3160,0.01)&&near(bx.plan[2][1],3880,0.01);
   await to3D(pg);await w(pg,600);const A=await solids(pg,r.a),B=await solids(pg,r.b);d.A=A;d.B=B;
   const ok1=A.length===1&&near(A[0].len,7000,1)&&near(A[0].w,400,1)&&near(A[0].h,300,1)&&near(A[0].y+150,ceil-30,1)&&near(A[0].y-150,ceil-330,1);
   const ok2=B.length===2&&B.every(m=>near(m.w,300,1)&&near(m.h,100,1)&&near(m.y-50,2200,1)&&near(m.y+50,2300,1))&&near(B[0].len,3150,1)&&near(B[1].len,5150,1);
   const cmp=await ev(pg,ids=>{const o=window.__osp,T=o.T3(),bad=[];let n=0;ids.forEach(id=>{const bs=o.svcBoxes(o.byId(id)),ms=[];T.scene.traverse(m=>{if(m.isMesh&&m.userData&&m.userData.id===id&&m.geometry&&m.geometry.parameters)ms.push(m)});if(ms.length!==bs.length){bad.push(id+' '+ms.length+' solids, '+bs.length+' boxes');return}
     bs.forEach((b,i)=>{const m=ms[i],g=m.geometry.parameters,k=1000,sh=(b.e1-b.e0)/2,e=(x,y)=>Math.abs(x-y)>0.5;n++;if(e(g.width*k,b.len+b.e0+b.e1)||e(g.height*k,b.h)||e(g.depth*k,b.w)||e(m.position.x*k,b.cx+b.u[0]*sh)||e(m.position.z*k,b.cy+b.u[1]*sh)||e(m.position.y*k,(b.z0+b.z1)/2)||Math.abs(m.rotation.y+b.ang)>1e-6)bad.push(id+' piece '+i)})});
     const hex=id=>{let c=null;T.scene.traverse(m=>{if(!c&&m.isMesh&&m.userData&&m.userData.id===id)c='#'+m.material.color.getHexString()});return c};
     const ob=o.svcBoxes(o.byId('oldtk'))[0];return{bad,n,cols:ids.map(hex),old:[ob.e0,ob.e1,ob.len,ob.sys]}},[r.a,r.b,'oldtk']);d.cmp=cmp;
   const ok3=!cmp.bad.length&&cmp.n===4&&cmp.old.join()==='75,75,3000,tr'&&!!cmp.cols[0]&&!!cmp.cols[1]&&cmp.cols[0]!==cmp.cols[1]&&cmp.cols[1]!==cmp.cols[2];
   d.errs=pg.errs.slice(0,3);d.ok=[ok0,ok1,ok2,ok3];return{pass:d.ok.every(Boolean)&&!pg.errs.length,detail:d}}catch(e){d.err=String(e).slice(0,300);return{pass:false,detail:d}}}},
{id:'s-svc-schedule',name:'Schedule: a Services part lists one line per system and section with the number of runs and the total length in metres (old trunking counts as cable trunking), and the CSV carries the same lines; no rates',
 open:{sample:false,viewport:{width:1400,height:900}},timeout:120000,
 run:async(pg)=>{const d={};try{await room(pg);
   const r=await ev(pg,()=>{const o=window.__osp,a=o.svcNew([[500,500],[8500,500]],'sa'),b=o.svcNew([[500,1000],[3500,1000],[3500,5000]],'sa'),c=o.svcNew([[500,1500],[2500,1500]],'sa');c.w=500;const e=o.svcNew([[500,2000],[6500,2000]],'spm'),t={id:'oldtk',t:'trunk',pts:[[500,5500],[1500,5500]],w:150,h:100,drop:30,gid:null};
     o.addObjs([a,b,c,e,t],false);if(!o.P().insp)document.querySelector('#t-insp').click();o.showTab('sch');return{L:o.svcSched().map(x=>[x.sys,x.code,x.name,x.w,x.h,x.runs,x.len.toFixed(2)].join(':')),rows:o.svcRows(),csv:o.svcCSV()}});await w(pg,300);
   d.L=r.L;const ok1=r.L.join('|')==='sa:SA:Supply air duct:400:300:2:15.00|sa:SA:Supply air duct:500:300:1:2.00|spm:SPM:Sprinkler main:100:100:1:6.00|tr:TR:Cable trunking:150:100:1:1.00';
   const html=await ev(pg,()=>{const p=document.querySelector('#p-sch');const sec=[...p.querySelectorAll('.sec')].find(s=>s.textContent.trim()==='Services');const t=sec&&sec.nextElementSibling;return t?{rows:[...t.querySelectorAll('tbody tr')].map(tr=>[...tr.children].map(c=>c.textContent.trim()).join('/')),foot:[...t.querySelectorAll('tfoot td')].map(c=>c.textContent.trim()).join('/'),head:[...t.querySelectorAll('th')].map(c=>c.textContent.trim()).join('/')}:null});d.html=html;
   const ok2=!!html&&html.head==='System/Runs/Length m'&&html.rows.length===4&&/^Supply air duct.*SA · 400×300 mm\/2\/15\.00$/.test(html.rows[0])&&/^Sprinkler main.*SPM · ø100 mm\/1\/6\.00$/.test(html.rows[2])&&html.foot==='Total/5/24.00';
   const i=r.rows.findIndex(x=>x[0]==='Services'&&x.length===1),rr=i<0?[]:r.rows.slice(i+1,i+6).map(x=>x.join(','));d.rows=rr;
   const ok3=rr[0]==='System,Code,Width mm,Height mm,Runs,Length m,Of which vertical m'&&rr[1]==='Supply air duct,SA,400,300,2,15.00,0.00'&&rr[2]==='Supply air duct,SA,500,300,1,2.00,0.00'&&rr[3]==='Sprinkler main,SPM,100,100,1,6.00,0.00'&&rr[4]==='Cable trunking,TR,150,100,1,1.00,0.00'&&/Services\r?\nSystem,Code,Width mm,Height mm,Runs,Length m,Of which vertical m\r?\nSupply air duct,SA,400,300,2,15\.00,0\.00/.test(r.csv);
   d.errs=pg.errs.slice(0,3);d.ok=[ok1,ok2,ok3];return{pass:d.ok.every(Boolean)&&!pg.errs.length,detail:d}}catch(e){d.err=String(e).slice(0,300);return{pass:false,detail:d}}}},
{id:'s-svc-old',name:'An old plan with plain trunking loads as cable trunking, is drawn as it always was (grey, round ends, its bare size as the label, half a width past each end in 3D) and saves back with not one field changed; the same file with typed runs keeps their system, level from the floor and label through save and reload',
 open:{sample:false,viewport:{width:1400,height:900}},timeout:120000,
 run:async(pg)=>{const d={};try{await room(pg);
   const OLD=[{id:'tkA',t:'trunk',pts:[[1000,1000],[8000,1000]],w:150,h:100,drop:30,gid:null},{id:'tkB',t:'trunk',pts:[[1000,2000],[4000,2000],[4000,4000]],w:300,h:75,drop:250,gid:null,col:'#1f7a4d'}];
   const NEW=[{id:'svA',t:'trunk',sys:'sa',pts:[[1000,3000],[3000,3000]],w:400,h:300,gid:null,z:2400},{id:'svB',t:'trunk',sys:'chw',pts:[[1000,5000],[8000,5000]],w:100,h:100,gid:null,drop:120,label:'CHW flow'}];
   const r=await ev(pg,async([OLD,NEW])=>{const o=window.__osp,pick=p=>p.objs.filter(x=>x.t==='trunk');o.addObjs(OLD.concat(NEW).map(x=>JSON.parse(JSON.stringify(x))),false);const j0=o.planJSON(),v=JSON.parse(j0).v;
     o.openPlanText(j0,'svc-old');await new Promise(r=>setTimeout(r,300));const j1=o.planJSON();o.openPlanText(j1,'svc-old2');await new Promise(r=>setTimeout(r,300));const p2=JSON.parse(o.planJSON());o.fit();
     return{v,t0:pick(JSON.parse(j0)),t1:pick(JSON.parse(j1)),t2:pick(p2),sys:['tkA','svA','svB'].map(id=>o.svcSysOf(o.byId(id))).join()}},[OLD,NEW]);await w(pg,300);
   const all=JSON.stringify(OLD.concat(NEW));d.v=r.v;d.t2=r.t2;const ok1=r.v===8&&JSON.stringify(r.t0)===all&&JSON.stringify(r.t1)===all&&JSON.stringify(r.t2)===all&&r.sys==='tr,sa,chw';
   await ev(pg,()=>window.__osp.selectIds([]));await w(pg,150);const A=await dom(pg,'tkA'),B=await dom(pg,'tkB'),N=await dom(pg,'svB');d.dom=[A,B&&B.style,N&&N.txt];
   const ok2=!!A&&A.cls==='trunk'&&A.sw==='150'&&A.style===null&&A.stroke===rgb('#9aa1a8')&&A.cap==='round'&&A.txt.includes('150×100')&&!A.txt.some(t=>/^TR /.test(t))&&/#1f7a4d/.test(B.style||'')&&B.cls==='trunk'&&N.txt.includes('CHW flow')&&N.txt.includes('SA 400×300');
   await to3D(pg);await w(pg,600);const M=await solids(pg,'tkA'),ceil=await ev(pg,()=>window.__osp.svcCeil()),S=await solids(pg,'svA');d.M=M;d.S=S;
   const ok3=M.length===1&&near(M[0].len,7150,1)&&near(M[0].w,150,1)&&near(M[0].h,100,1)&&near(M[0].y+50,ceil-30,1)&&S.length===1&&near(S[0].len,2000,1)&&near(S[0].y-150,2400,1);
   d.errs=pg.errs.slice(0,3);d.ok=[ok1,ok2,ok3];return{pass:d.ok.every(Boolean)&&!pg.errs.length,detail:d}}catch(e){d.err=String(e).slice(0,300);return{pass:false,detail:d}}}},
{id:'s-svc-edit',name:'A service run is edited as trunking was: Details changes the system (a pipe takes one diameter), the section, the label and the colour, and System colour takes the colour off again; dragging moves it, Rotate turns it, copy and paste and Delete work, each step undoes and redoes, and the run keeps its system through all of it',
 open:{sample:false,viewport:{width:1400,height:900}},timeout:150000,
 run:async(pg)=>{const d={};try{await room(pg);
   const id=await ev(pg,()=>{const o=window.__osp,r=o.svcNew([[2000,2000],[7000,2000]],'ea');o.addObjs([r],false);return r.id});await w(pg,200);await pick(pg,id);
   d.f=await ev(pg,()=>({f:['sys','w','h','lvlby','sd','label'].map(f=>!!document.querySelector(`#p-sel [data-f="${f}"]`)).join(),big:document.querySelector('#p-sel .big').textContent,len:(document.querySelector('#p-sel dl.kv:not([data-svclv]) dd')||{}).textContent,lv:(document.querySelector('#p-sel [data-svclv]')||{}).textContent}));
   /* the level reads both ways: top and underside, below the soffit and above the floor (worked out from the plan's soffit, 3,600 in a new plan) */
   const sof=await ev(pg,()=>window.__osp.svcSoffit()),th=n=>n.toLocaleString('en-US');d.sof=sof;
   const ok1=d.f.f==='true,true,true,true,true,true'&&d.f.big==='Exhaust air duct'&&/5,000 mm/.test(d.f.len||'')&&(d.f.lv||'').includes(`Top30 below soffit · ${th(sof-30)} above floorUnderside280 below soffit · ${th(sof-280)} above floor`);
   await setF(pg,'w','450');await setF(pg,'h','200');let o=await get(pg,id);const ok2=o.w===450&&o.h===200&&(await dom(pg,id)).sw==='450';
   await ev(pg,()=>{if(document.activeElement)document.activeElement.blur()});await w(pg,150);await pick(pg,id);await setF(pg,'sys','chw');o=await get(pg,id);d.pipe=[o.sys,o.w,o.h,await ev(pg,()=>[!!document.querySelector('#p-sel [data-f="dia"]'),!!document.querySelector('#p-sel [data-f="w"]')].join())];
   const ok3=o.sys==='chw'&&o.w===100&&o.h===100&&d.pipe[3]==='true,false';await setF(pg,'dia','80');o=await get(pg,id);const ok4=o.w===80&&o.h===80;
   await setF(pg,'label','CHW return');await ev(pg,()=>{if(document.activeElement)document.activeElement.blur();window.__osp.selectIds([])});await w(pg,200);let D=await dom(pg,id);o=await get(pg,id);d.lab=[o.label,D.stroke];const ok5=o.label==='CHW return'&&D.txt.includes('CHW return')&&D.stroke===rgb('#7a5fd0');
   await pick(pg,id);await ev(pg,()=>document.querySelector('#p-sel [data-trunkc="#1f7a4d"]').click());await w(pg,200);o=await get(pg,id);const c1=o.col,hasBtn=await ev(pg,()=>!!document.querySelector('#p-sel [data-svc="syscol"]'));await ev(pg,()=>document.querySelector('#p-sel [data-svc="syscol"]').click());await w(pg,200);o=await get(pg,id);d.col=[c1,hasBtn,o.col];const ok6=c1==='#1f7a4d'&&hasBtn&&o.col===undefined;
   /* drag it 1,000 down the plan */
   await ev(pg,()=>window.__osp.selectIds([]));const p0=o.pts.map(p=>p.slice()),a=await scr(pg,4500,2000),b=await scr(pg,4500,3000);await mdrag(pg,a,b,10);await w(pg,250);o=await get(pg,id);d.mv=o.pts;
   const dx=o.pts[0][0]-p0[0][0],dy=o.pts[0][1]-p0[0][1],ok7=near(dy,1000,60)&&near(dx,0,60)&&near(o.pts[1][0]-p0[1][0],dx,0.5)&&near(o.pts[1][1]-p0[1][1],dy,0.5)&&o.sys==='chw';
   await ev(pg,()=>window.__osp.undo());await w(pg,150);const u=await get(pg,id);await ev(pg,()=>window.__osp.redo());await w(pg,150);const ok8=u.pts[0][1]===p0[0][1]&&(await get(pg,id)).pts[0][1]===o.pts[0][1];
   /* a quarter turn about its middle */
   await ev(pg,id=>{const q=window.__osp;q.selectIds([id]);q.rotateSel(90)},id);await w(pg,200);const t=await get(pg,id);d.rot=t.pts;const ok9=near(t.pts[0][0],t.pts[1][0],1)&&near(Math.abs(t.pts[1][1]-t.pts[0][1]),5000,1)&&t.sys==='chw'&&t.label==='CHW return';
   /* copy, paste, delete */
   await ev(pg,id=>{window.__osp.selectIds([id]);if(document.activeElement)document.activeElement.blur()},id);await pg.keyboard.press('Control+c');await w(pg,150);await pg.keyboard.press('Control+v');await w(pg,300);let L=await runs(pg);const cp=L.find(x=>x.id!==id);d.cp=cp;
   const ok10=L.length===2&&!!cp&&cp.sys==='chw'&&cp.w===80&&cp.h===80&&cp.label==='CHW return'&&cp.sd===t.sd&&cp.sd===30;
   await ev(pg,id=>window.__osp.selectIds([id]),cp&&cp.id);await pg.keyboard.press('Delete');await w(pg,200);const nD=(await runs(pg)).length;await ev(pg,()=>window.__osp.undo());await w(pg,150);const nU=(await runs(pg)).length;await ev(pg,()=>window.__osp.redo());await w(pg,150);const nR=(await runs(pg)).length;d.del=[nD,nU,nR];const ok11=nD===1&&nU===2&&nR===1;
   d.errs=pg.errs.slice(0,3);d.ok=[ok1,ok2,ok3,ok4,ok5,ok6,ok7,ok8,ok9,ok10,ok11];return{pass:d.ok.every(Boolean)&&!pg.errs.length,detail:d}}catch(e){d.err=String(e).slice(0,300);return{pass:false,detail:d}}}},
{id:'p-svc-phone',name:'Phone: Services is a tile in the Draw sheet; a strip above the bar picks the system and fits the screen; two taps and Done make the run; its Details (system, diameter, level, label, colour) fit an iPhone 13',
 open:{phone:true,sample:false},timeout:120000,
 run:async(pg)=>{const d={};try{await room(pg);const tap=async(x,y)=>{const p=await scr(pg,x,y);await pg.touchscreen.tap(p[0],p[1]);await w(pg,300)};
   await pg.tap('#mbar [data-m="draw"]');await w(pg,250);const tile=await ev(pg,()=>{const b=document.querySelector('#msheet [data-pt="trunk"]');if(!b)return null;b.scrollIntoView({block:'center'});return b.textContent.trim()});await w(pg,150);await pg.tap('#msheet [data-pt="trunk"]');await w(pg,300);
   d.st=await ev(pg,()=>{const s=document.querySelector('#svcstrip'),r=s&&s.getBoundingClientRect(),bar=document.querySelector('#mbar').getBoundingClientRect();return{tool:window.__osp.tool(),lab:document.querySelector('#mbar [data-m=draw] span').textContent,sheet:!document.querySelector('#msheet').hidden,strip:!!s&&!s.hidden,l:r&&Math.round(r.left),r:r&&Math.round(r.right),b:r&&Math.round(r.bottom),barTop:Math.round(bar.top),vw:innerWidth,opts:s?s.querySelectorAll('option').length:0}});
   const ok1=tile==='Services'&&d.st.tool==='trunk'&&d.st.lab==='Services'&&!d.st.sheet&&d.st.strip&&d.st.l>=0&&d.st.r<=d.st.vw&&d.st.b<=d.st.barTop+1&&d.st.opts===10;
   await ev(pg,()=>{const s=document.querySelector('#svcstrip select');s.value='spm';s.dispatchEvent(new Event('change',{bubbles:true}))});await w(pg,150);
   await tap(1000,3000);await tap(6000,3000);const mid=await ev(pg,()=>({strip:!document.querySelector('#svcstrip').hidden,bar:!document.querySelector('#polybar').hidden}));await pg.tap('#polybar [data-pb="done"]');await w(pg,350);
   const a=(await runs(pg))[0];d.a=a&&[a.sys,a.w,a.h,a.pts];const ok2=!mid.strip&&mid.bar&&!!a&&a.sys==='spm'&&a.w===100&&a.h===100&&near(Math.hypot(a.pts[1][0]-a.pts[0][0],a.pts[1][1]-a.pts[0][1]),5000,120);
   await pick(pg,a.id);await w(pg,300);
   d.f=await ev(pg,()=>{const vw=innerWidth,bad=[];['[data-f="sys"]','[data-f="dia"]','[data-f="lvlby"]','[data-f="sd"]','[data-f="label"]','[data-trunkc]','[data-svclv]'].forEach(s=>{const e=document.querySelector('#p-sel '+s);if(!e){bad.push(s+' missing');return}e.scrollIntoView({block:'center'});const r=e.getBoundingClientRect();if(r.width<30||r.left<0||r.right>vw+0.5)bad.push(s+' '+Math.round(r.left)+'..'+Math.round(r.right))});return{bad,vw,sw:document.querySelector('#p-sel').scrollWidth,cw:document.querySelector('#p-sel').clientWidth}});
   const ok3=!d.f.bad.length&&d.f.sw<=d.f.cw+1&&d.f.vw<=400;await ev(pg,()=>{delete window.__osp.P().svc});
   d.errs=pg.errs.slice(0,3);d.ok=[ok1,ok2,ok3];return{pass:d.ok.every(Boolean)&&!pg.errs.length,detail:d}}catch(e){d.err=String(e).slice(0,300);return{pass:false,detail:d}}}},
{id:'s-svc-pieces',name:'One run per straight piece: a line drawn with two bends gives three runs of two points each, loose, and the tool stays on until Esc; the bends read as one run, closed on the plan and in 3D (each solid carries on half a width past a shared end, none past a free end); one piece is changed in Details without touching the others',
 open:{sample:false,viewport:{width:1400,height:900}},timeout:120000,
 run:async(pg)=>{const d={};try{await room(pg);await libStart(pg);await setT(pg,'sys','sa');
   await clickAt(pg,1000,1000);await clickAt(pg,5000,1000);await clickAt(pg,5000,4000);await clickAt(pg,8000,4000);await pg.keyboard.press('Enter');await w(pg,350);
   let L=await runs(pg);d.L=L.map(x=>x.pts);const t1=await ev(pg,()=>window.__osp.tool());await pg.keyboard.press('Escape');await w(pg,200);const t2=await ev(pg,()=>window.__osp.tool());
   const ok1=L.length===3&&L.every(x=>x.pts.length===2&&x.sys==='sa'&&x.w===400&&x.h===300&&x.sd===30&&x.gid===null)&&new Set(L.map(x=>x.id)).size===3&&JSON.stringify(d.L)==='[[[1000,1000],[5000,1000]],[[5000,1000],[5000,4000]],[[5000,4000],[8000,4000]]]'&&t1==='trunk'&&t2==='select';
   const J=await joints(pg);await ev(pg,()=>window.__osp.selectIds([]));await w(pg,150);
   const pl=await ev(pg,()=>({j:[...document.querySelectorAll('#plan circle.svc-j')].map(c=>[c.getAttribute('cx'),c.getAttribute('cy'),c.getAttribute('r'),c.getAttribute('fill')].join()),bands:[...document.querySelectorAll('#plan path.trunk.svc')].map(p=>getComputedStyle(p).opacity).join()}));d.pl=pl;d.J=[J.bends.length,J.sets.length];
   const ok2=J.bends.length===2&&J.sets.length===0&&pl.j.join('|')==='5000,1000,200,#1b9aaa|5000,4000,200,#1b9aaa'&&pl.bands==='1,1,1';
   const E=await ev(pg,ids=>ids.map(id=>{const b=window.__osp.svcBoxes(window.__osp.byId(id));return[b.length,b[0].e0,b[0].e1,b[0].len].join()}),L.map(x=>x.id));d.E=E;const ok3=E.join('|')==='1,0,200,4000|1,200,200,3000|1,200,0,3000';
   await to3D(pg);await w(pg,600);const M=[];for(const x of L)M.push((await solids(pg,x.id))[0]);d.M=M.map(m=>m&&[m.len,m.w,m.h]);const ok4=M.every(Boolean)&&near(M[0].len,4200,1)&&near(M[1].len,3400,1)&&near(M[2].len,3200,1)&&M.every(m=>near(m.w,400,1)&&near(m.h,300,1));
   await pick(pg,L[1].id);await setF(pg,'w','600');await setF(pg,'sd','30');L=await runs(pg);d.ed=L.map(x=>x.w);const ok5=L[0].w===400&&L[1].w===600&&L[2].w===400;
   d.errs=pg.errs.slice(0,3);d.ok=[ok1,ok2,ok3,ok4,ok5];return{pass:d.ok.every(Boolean)&&!pg.errs.length,detail:d}}catch(e){d.err=String(e).slice(0,300);return{pass:false,detail:d}}}},
{id:'s-svc-convert',name:'A saved typed run with bends becomes its pieces when the plan is opened (system, section, level, colour and label kept on each; lengths and the schedule total unchanged; saving and opening again changes nothing more), while old trunking with no system and three points stays one object and is saved back byte for byte',
 open:{sample:false,viewport:{width:1400,height:900}},timeout:120000,
 run:async(pg)=>{const d={};try{await room(pg);
   const SA={id:'mp1',t:'trunk',sys:'sa',pts:[[1000,1000],[5000,1000],[5000,4000],[8000,4000]],w:400,h:300,gid:null,z:2300,col:'#1f7a4d',label:'Main'},OLD={id:'tkB',t:'trunk',pts:[[1000,5000],[4000,5000],[4000,5600]],w:300,h:75,drop:250,gid:null};
   const r=await ev(pg,async([SA,OLD])=>{const o=window.__osp,tk=()=>o.S().objs.filter(x=>x.t==='trunk').map(x=>JSON.parse(JSON.stringify(x))),line=()=>o.svcSched().map(x=>[x.sys,x.w,x.h,x.runs,x.len.toFixed(2)].join(':')).join('|');
     o.addObjs([SA,OLD].map(x=>JSON.parse(JSON.stringify(x))),false);const s0=line(),j0=o.planJSON();o.openPlanText(j0,'svc-conv');await new Promise(r=>setTimeout(r,300));const t1=tk(),s1=line(),j1=o.planJSON();o.openPlanText(j1,'svc-conv2');await new Promise(r=>setTimeout(r,300));const t2=tk();o.fit();
     return{s0,s1,t1,t2,v:JSON.parse(j1).v,in0:j0.includes(JSON.stringify(OLD)),in1:j1.includes(JSON.stringify(OLD)),multi:j0.includes('[[1000,1000],[5000,1000],[5000,4000],[8000,4000]]')}},[SA,OLD]);
   d.t1=r.t1;d.s=[r.s0,r.s1];const P=r.t1.filter(x=>x.sys==='sa'),O=r.t1.find(x=>x.id==='tkB');
   const ok1=r.multi&&P.length===3&&P.map(x=>x.id).join()==='mp1,mp1-2,mp1-3'&&JSON.stringify(P.map(x=>x.pts))==='[[[1000,1000],[5000,1000]],[[5000,1000],[5000,4000]],[[5000,4000],[8000,4000]]]'&&P.every(x=>x.w===400&&x.h===300&&x.z===2300&&x.drop===undefined&&x.col==='#1f7a4d'&&x.label==='Main'&&x.gid===null);
   const ok2=r.s0==='sa:400:300:1:10.00|tr:300:75:1:3.60'&&r.s1==='sa:400:300:3:10.00|tr:300:75:1:3.60';
   const ok3=JSON.stringify(O)===JSON.stringify(OLD)&&r.in0&&r.in1&&r.v===8&&JSON.stringify(r.t2)===JSON.stringify(r.t1);
   d.errs=pg.errs.slice(0,3);d.ok=[ok1,ok2,ok3];return{pass:d.ok.every(Boolean)&&!pg.errs.length,detail:d}}catch(e){d.err=String(e).slice(0,300);return{pass:false,detail:d}}}},
{id:'s-svc-stack',name:'Starting levels are three bands (air ducts, pipes, cable tray and trunking): systems in one band share a level, the bands do not overlap each other with the starting sizes and all three fit in 630 mm below the ceiling; a duct and a tray drawn across each other with the tool are apart in height; on the plan the lower run is drawn with a break either side of the upper one and the upper one is whole; two runs at one level cross with no break',
 open:{sample:false,viewport:{width:1400,height:900}},timeout:120000,
 run:async(pg)=>{const d={};try{await room(pg);
   const r=await ev(pg,()=>{const o=window.__osp,K=Object.keys(o.svcSys()),B=K.map(k=>{const lv=o.svcLevel(o.svcNew([[0,0],[1000,0]],k));return[k,lv.bot,lv.top]});return{B,ceil:o.svcSoffit()}});d.bands=r.B;
   const band={sa:0,ra:0,ea:0,chw:1,spm:1,spb:1,dw:1,dr:1,ct:2,tr:2},top=[30,380,530],hit=[];for(const a of r.B)for(const b of r.B)if(band[a[0]]!==band[b[0]]&&!(a[2]<=b[1]||b[2]<=a[1]))hit.push(a[0]+'/'+b[0]);
   const ok1=r.B.length===10&&!hit.length&&r.B.every(b=>b[2]===r.ceil-top[band[b[0]]])&&Math.min(...r.B.map(b=>b[1]))===r.ceil-630&&Math.max(...r.B.map(b=>b[2]))===r.ceil-30;
   await libStart(pg);await setT(pg,'sys','sa');await clickAt(pg,1000,3000);await clickAt(pg,8000,3000);await pg.keyboard.press('Enter');await w(pg,300);await setT(pg,'sys','ct');await clickAt(pg,4000,500);await clickAt(pg,4000,5500);await pg.keyboard.press('Enter');await w(pg,300);await pg.keyboard.press('Escape');await w(pg,150);
   const L=await runs(pg),sa=L.find(x=>x.sys==='sa'),ct=L.find(x=>x.sys==='ct');const bx=await ev(pg,([a,b])=>{const o=window.__osp;return[o.svcBoxes(o.byId(a))[0],o.svcBoxes(o.byId(b))[0]]},[sa.id,ct.id]);d.z=[[bx[0].z0,bx[0].z1],[bx[1].z0,bx[1].z1]];
   const ok2=L.length===2&&bx[1].z1<=bx[0].z0&&bx[0].z0===r.ceil-330&&bx[1].z1===r.ceil-530;
   await ev(pg,()=>window.__osp.selectIds([]));await w(pg,150);const A=await dom(pg,sa.id),C=await dom(pg,ct.id),nM=s=>(s.match(/M/g)||[]).length;d.d=[A.d,C.d];
   /* the tray's line stops short of the duct's edge (200) on each side by the same gap and starts again past it */
   const seg=C.d.match(/-?[\d.]+/g).map(Number),g1=3000-200-seg[3],g2=seg[5]-(3000+200);const ok3=nM(A.d)===1&&nM(C.d)===2&&seg.length===8&&g1>=50&&g1<=400&&near(g1,g2,0.01);
   const id2=await ev(pg,()=>{const o=window.__osp,x=o.svcNew([[6000,500],[6000,5500]],'sa');o.addObjs([x],false);o.selectIds([]);return x.id});await w(pg,200);const A2=await dom(pg,sa.id),S2=await dom(pg,id2);const ok4=nM(A2.d)===1&&nM(S2.d)===1;
   d.errs=pg.errs.slice(0,3);d.ok=[ok1,ok2,ok3,ok4];return{pass:d.ok.every(Boolean)&&!pg.errs.length,detail:d}}catch(e){d.err=String(e).slice(0,300);return{pass:false,detail:d}}}},
{id:'s-svc-set',name:'A change of level along a route: two pieces of one system that meet at a point are a bend while their levels match; lowering one makes a vertical piece at that point (a mark on the plan, a solid in 3D that is the box svcSetBoxes gives, both levels in Details, its rise counted in the schedule as vertical length); putting the level back removes it',
 open:{sample:false,viewport:{width:1400,height:900}},timeout:120000,
 run:async(pg)=>{const d={};try{await room(pg);const ceil=await ev(pg,()=>window.__osp.svcSoffit());
   const ids=await ev(pg,()=>{const o=window.__osp,a=o.svcNew([[1000,2000],[4000,2000]],'sa'),b=o.svcNew([[4000,2000],[8000,2000]],'sa');o.addObjs([a,b],false);return[a.id,b.id]});await w(pg,200);
   let J=await joints(pg);const ok1=J.bends.length===1&&J.sets.length===0&&(await ev(pg,()=>document.querySelectorAll('#plan circle.svc-set').length))===0;
   await pick(pg,ids[1]);await setF(pg,'sd','400');J=await joints(pg);const s=J.sets[0]||{};d.set=s;const ok2=J.sets.length===1&&J.bends.length===0&&s.p.join()==='4000,2000'&&s.z0===ceil-700&&s.z1===ceil-30&&s.w===400&&s.d===300;
   await ev(pg,()=>{if(document.activeElement)document.activeElement.blur()});await w(pg,150);await pick(pg,ids[1]);
   const dt=await ev(pg,()=>({note:(document.querySelector('#p-sel [data-svcset]')||{}).textContent||'',lv:(document.querySelector('#p-sel [data-svclv]')||{}).textContent||'',mark:[...document.querySelectorAll('#plan circle.svc-set')].map(c=>c.getAttribute('cx')+','+c.getAttribute('cy')).join('|')}));d.dt=dt;
   const f=v=>v.toLocaleString('en-SG'),ok3=dt.mark==='4000,2000'&&dt.note.includes(f(ceil-330))&&dt.note.includes(f(ceil-700))&&dt.lv.includes('400 below soffit')&&dt.lv.includes(f(ceil-700)+' above floor');
   await ev(pg,()=>{if(document.activeElement)document.activeElement.blur()});const sc=await ev(pg,()=>{const o=window.__osp;return{L:o.svcSched().map(x=>[x.sys,x.runs,x.len.toFixed(2),x.vert.toFixed(2)].join(':')).join('|'),row:o.svcRows().filter(r=>r[0]==='Supply air duct').map(r=>r.join(',')).join('|'),sb:o.svcSetBoxes()}});d.sc=[sc.L,sc.row];
   const ok4=sc.L==='sa:2:7.37:0.37'&&sc.row==='Supply air duct,SA,400,300,2,7.37,0.37';
   await to3D(pg);await w(pg,600);const M=await meshes(pg,'set'),b=sc.sb[0];d.M=M;d.b=b&&[b.vert,b.w,b.d,b.h,b.z0,b.z1,b.shape];
   const ok5=M.length===1&&!!b&&b.vert===true&&b.shape==='rect'&&b.w===400&&b.d===300&&b.z0===ceil-700&&b.z1===ceil-30&&near(M[0].y0,b.z0,1)&&near(M[0].y1,b.z1,1)&&near(M[0].x1-M[0].x0,300,1)&&near(M[0].z1-M[0].z0,400,1);
   await pick(pg,ids[1]);await setF(pg,'sd','30');await w(pg,500);J=await joints(pg);const M2=await meshes(pg,'set');const ok6=J.sets.length===0&&J.bends.length===1&&M2.length===0;
   d.errs=pg.errs.slice(0,3);d.ok=[ok1,ok2,ok3,ok4,ok5,ok6];return{pass:d.ok.every(Boolean)&&!pg.errs.length,detail:d}}catch(e){d.err=String(e).slice(0,300);return{pass:false,detail:d}}}},
{id:'s-svc-pass',name:'Pass under and Pass over: Details names the run a tray crosses; Pass under cuts the tray in three and puts the middle piece wholly below the duct by the gap, joined by two vertical pieces, every tray box clear of the duct box, the length on plan unchanged, and one undo gives the one tray back; Pass over does the same above; with no room it refuses in plain words and changes nothing; the gap is a number the user can change; two runs of one band at one level (a return duct across a supply duct) cross with no break, Pass over is refused there, Pass under works and the lowered piece then shows the break; a pipe passes under and over another pipe',
 open:{sample:false,viewport:{width:1400,height:900}},timeout:150000,
 run:async(pg)=>{const d={};try{await room(pg);const ceil=await ev(pg,()=>window.__osp.svcSoffit());
   const id=await ev(pg,()=>{const o=window.__osp,a=o.svcNew([[1000,3000],[8000,3000]],'sa'),b=o.svcNew([[4000,500],[4000,5500]],'ct');a.id='duct';o.addObjs([a,b],false);return b.id});await w(pg,200);await pick(pg,id);
   const dt=await ev(pg,()=>({x:[...document.querySelectorAll('#p-sel .svc-x p')].map(p=>p.textContent).join('|'),btn:[...document.querySelectorAll('#p-sel [data-svcpass]')].map(b=>b.textContent).join(),gap:(document.querySelector('#p-sel [data-sp="gap"]')||{}).value,side:(document.querySelector('#p-sel [data-sp="side"]')||{}).value,def:window.__osp.svcPassDef()}));d.dt=dt;
   const ok1=/Crosses Supply air duct SA 400×300, now below it/.test(dt.x)&&dt.btn==='Pass under,Pass over'&&dt.gap==='50'&&dt.side==='150'&&dt.def.gap===50&&dt.def.side===150;
   const press=async k=>{await ev(pg,k=>document.querySelector(`#p-sel [data-svcpass="${k}"]`).click(),k);await w(pg,300)};
   const state=()=>ev(pg,()=>{const o=window.__osp,T=o.S().objs.filter(x=>x.t==='trunk'&&x.sys==='ct').sort((a,b)=>a.pts[0][1]-b.pts[0][1]),all=o.svcAllBoxes();return{T:JSON.parse(JSON.stringify(T)),duct:all.find(b=>b.id==='duct'),tray:all.filter(b=>b.sys==='ct'),J:o.svcJoints().sets.map(s=>s.p.join()+':'+s.z0+':'+s.z1),past:o.past(),sel:o.selList?null:null,len:T.reduce((a,x)=>a+Math.hypot(x.pts[1][0]-x.pts[0][0],x.pts[1][1]-x.pts[0][1]),0)}});
   const p0=(await state()).past;await press('under');let s=await state();d.under=[s.T.map(x=>[x.pts[0][1],x.pts[1][1],x.sd]),s.J,s.tray.length];
   /* half the duct (200) + the carry on each side (150) + half the tray's own height (50) either side of the crossing */
   const ok2=s.T.length===3&&JSON.stringify(s.T.map(x=>[x.pts[0][1],x.pts[1][1]]))==='[[500,2600],[2600,3400],[3400,5500]]'&&s.T[0].sd===530&&s.T[2].sd===530&&s.T[1].sd===380&&s.T.every(x=>x.drop===undefined)&&near(s.len,5000,0.01)&&s.past===p0+1;
   const mid=s.tray.find(b=>!b.set&&near(b.len,800,0.1));const ok3=s.J.length===2&&s.J.join('|')===`4000,2600:${ceil-630}:${ceil-380}|4000,3400:${ceil-630}:${ceil-380}`&&s.tray.length===5&&s.tray.filter(b=>b.set).length===2&&!!mid&&near(s.duct.z0-mid.z1,50,0.01)&&s.tray.every(b=>apart(b,s.duct));
   await ev(pg,()=>window.__osp.undo());await w(pg,200);s=await state();d.undo=s.T.map(x=>[x.pts,x.sd]);const ok4=s.T.length===1&&JSON.stringify(s.T[0].pts)==='[[4000,500],[4000,5500]]'&&s.T[0].sd===530&&s.J.length===0;
   /* over: the duct is 30 below the soffit, so there is no room; nothing changes */
   await pick(pg,id);const pA=(await state()).past;await press('over');s=await state();const m1=await toastLast(pg);d.refuse=[m1,s.T.length];const ok5=/^No room to pass over/.test(m1)&&s.T.length===1&&s.past===pA;
   /* with the duct lower there is room above it */
   await ev(pg,()=>{const o=window.__osp;o.byId('duct').sd=600;o.selectIds([])});await pick(pg,id);await press('over');s=await state();const mid2=s.tray.find(b=>!b.set&&near(b.len,800,0.1));d.over=[s.T.map(x=>x.sd),mid2&&mid2.z0,s.duct.z1];
   const ok6=s.T.length===3&&s.T[1].sd===450&&!!mid2&&near(mid2.z0-s.duct.z1,50,0.01)&&s.tray.filter(b=>b.set).length===2&&s.tray.every(b=>apart(b,s.duct))&&near(s.len,5000,0.01);
   await to3D(pg);await w(pg,600);const M=await meshes(pg,'set');const ok7=M.length===2&&M.every(m=>near(m.y0,ceil-630,1)&&near(m.y1,ceil-450,1));
   await ev(pg,()=>window.__osp.undo());await w(pg,300);
   /* under, with the duct almost on the floor: no room */
   await ev(pg,()=>{const o=window.__osp,q=o.byId('duct');delete q.sd;q.z=100;o.selectIds([])});await pick(pg,id);await press('under');s=await state();const m2=await toastLast(pg);d.refuse2=[m2,s.T.length];const ok8=/^No room to pass under/.test(m2)&&s.T.length===1;
   /* the gap is the user's number */
   await ev(pg,()=>{const o=window.__osp,q=o.byId('duct');delete q.z;q.sd=600;o.selectIds([])});await pick(pg,id);await ev(pg,()=>{const e=document.querySelector('#p-sel [data-sp="gap"]');e.value='80';e.dispatchEvent(new Event('input',{bubbles:true}));e.dispatchEvent(new Event('change',{bubbles:true}));e.blur()});await w(pg,200);await pick(pg,id);await press('over');s=await state();const mid3=s.tray.find(b=>!b.set&&near(b.len,800,0.1));
   const ok9=!!mid3&&near(mid3.z0-s.duct.z1,80,0.01);await ev(pg,()=>{delete window.__osp.P().svc});
   /* two runs of one band, at one level (three bands since 18 Dec 2026, so this is the usual case): a return duct across a supply duct. No break on plan before;
      Pass over is refused (both are 30 below the soffit); Pass under puts the middle piece wholly below by the gap, and on plan that piece then shows the break */
   await ev(pg,()=>document.querySelector('#v2d').click());await w(pg,500);
   const sb=await ev(pg,()=>{const o=window.__osp,S=o.S();S.objs=S.objs.filter(x=>x.t!=='trunk');const a=o.svcNew([[1000,3000],[8000,3000]],'sa'),b=o.svcNew([[4000,500],[4000,5500]],'ra'),c=o.svcNew([[5500,1500],[8500,1500]],'chw'),e=o.svcNew([[7000,500],[7000,2500]],'spm'),f=o.svcNew([[7500,500],[7500,2500]],'spm');a.id='sa2';b.id='ra2';c.id='chw2';e.id='spmU';f.id='spmO';o.addObjs([a,b,c,e,f],false);o.selectIds([]);return[o.svcLevel(a).top,o.svcLevel(b).top,o.svcLevel(c).top,o.svcLevel(e).top]});await w(pg,250);
   const nM=x=>((x&&x.d||'').match(/M/g)||[]).length,pre=[nM(await dom(pg,'sa2')),nM(await dom(pg,'ra2'))];await pick(pg,'ra2');const xt=await ev(pg,()=>[...document.querySelectorAll('#p-sel .svc-x p')].map(p=>p.textContent).join('|')+'#'+document.querySelectorAll('#p-sel [data-svcpass]').length);
   const pB=await ev(pg,()=>window.__osp.past());await press('over');const m3=await toastLast(pg),n3=(await runs(pg)).length,pC=await ev(pg,()=>window.__osp.past());
   const ok10=sb[0]===ceil-30&&sb[1]===ceil-30&&sb[2]===ceil-380&&sb[3]===ceil-380&&pre.join()==='1,1'&&/^Crosses Supply air duct SA 400×300, now at its level\.#2$/.test(xt)&&m3==='No room to pass over: the piece would go above the slab soffit.'&&n3===5&&pC===pB;
   await pick(pg,'ra2');await press('under');const sx=await ev(pg,()=>{const o=window.__osp,all=o.svcAllBoxes(),R=o.S().objs.filter(x=>x.sys==='ra').sort((a,b)=>a.pts[0][1]-b.pts[0][1]);return{R:R.map(x=>[x.id,x.pts[0][1],x.pts[1][1],x.sd]),duct:all.find(b=>b.id==='sa2'),ra:all.filter(b=>b.sys==='ra')}});await ev(pg,()=>window.__osp.selectIds([]));await w(pg,200);
   const midR=sx.ra.find(b=>!b.set&&near(b.len,1000,0.1)),brk=[];for(const x of sx.R)brk.push(nM(await dom(pg,x[0])));d.same=[sx.R,brk,xt,m3];
   /* half the duct (200) + the carry (150) + half the return duct's own height (150) either side */
   const ok11=sx.R.length===3&&sx.R[1][1]===2500&&sx.R[1][2]===3500&&sx.R[1][3]===380&&!!midR&&near(sx.duct.z0-midR.z1,50,0.01)&&sx.ra.filter(b=>b.set).length===2&&sx.ra.every(b=>apart(b,sx.duct))&&brk.join()==='1,2,1'&&nM(await dom(pg,'sa2'))===1;
   /* two pipes of one band: a sprinkler main under, and another over, a chilled water pipe (there is room above in the pipe band) */
   const pp=await ev(pg,()=>{const o=window.__osp,u=o.svcPass('spmU','chw2',0,-1),v=o.svcPass('spmO','chw2',0,1),all=o.svcAllBoxes(),c=all.find(b=>b.id==='chw2'),S=all.filter(b=>b.sys==='spm'&&!b.set&&Math.abs(b.len-500)<0.1).sort((a,b)=>a.cx-b.cx);return{u,v,c:[c.z0,c.z1],S:S.map(b=>[b.cx,b.z0,b.z1]),sets:all.filter(b=>b.sys==='spm'&&b.set).length}});d.pp=pp;
   const ok12=pp.u&&pp.v&&pp.S.length===2&&near(pp.c[0]-pp.S[0][2],50,0.01)&&near(pp.S[1][1]-pp.c[1],50,0.01)&&pp.sets===4;
   d.errs=pg.errs.slice(0,3);d.ok=[ok1,ok2,ok3,ok4,ok5,ok6,ok7,ok8,ok9,ok10,ok11,ok12];return{pass:d.ok.every(Boolean)&&!pg.errs.length,detail:d}}catch(e){d.err=String(e).slice(0,300);return{pass:false,detail:d}}}},
{id:'s-svc-round',name:'Round sections: a pipe is a cylinder of its diameter in 3D, with a ball closing its bend, and its box says round with the diameter and stays the bounding box; a duct stays a rectangular solid',
 open:{sample:false,viewport:{width:1400,height:900}},timeout:120000,
 run:async(pg)=>{const d={};try{await room(pg);const ceil=await ev(pg,()=>window.__osp.svcSoffit());
   const r=await ev(pg,()=>{const o=window.__osp,P=o.svcMake([[1000,1000],[5000,1000],[5000,4000]],'chw'),D=o.svcMake([[1000,5000],[8000,5000]],'sa');o.addObjs(P.concat(D),false);return{p:P.map(x=>x.id),dd:D[0].id,bp:o.svcBoxes(P[0])[0],bd:o.svcBoxes(D[0])[0],pure:o.svcBox([0,0],[1000,0],100,100,2000,0,{shape:'round'})}});await w(pg,200);
   d.b=[r.bp.shape,r.bp.dia,r.bp.w,r.bp.h,r.bp.e1,r.bd.shape,r.bd.dia];const ok1=r.bp.shape==='round'&&r.bp.dia===100&&r.bp.w===100&&r.bp.h===100&&r.bp.e1===0&&r.bp.z0===ceil-480&&r.bp.z1===ceil-380&&r.bd.shape==='rect'&&r.bd.dia===0&&r.pure.shape==='round'&&r.pure.dia===100&&r.pure.plan.length===4&&r.pure.z1===2100;
   await to3D(pg);await w(pg,600);const P0=await meshes(pg,'',r.p[0]),P1=await meshes(pg,'',r.p[1]),D=await meshes(pg,'',r.dd),B=await meshes(pg,'ball');d.m=[P0,P1,D.map(m=>m.type),B];
   const ok2=P0.length===1&&P0[0].type==='CylinderGeometry'&&P0[0].r===50&&near(P0[0].x1-P0[0].x0,4000,1)&&near(P0[0].y1-P0[0].y0,100,1)&&near(P0[0].z1-P0[0].z0,100,1)&&near(P0[0].y0,ceil-480,1)&&P1.length===1&&P1[0].type==='CylinderGeometry'&&near(P1[0].z1-P1[0].z0,3000,1)&&near(P1[0].x1-P1[0].x0,100,1);
   const ok3=B.length===1&&B[0].type==='SphereGeometry'&&B[0].r===50&&near((B[0].y0+B[0].y1)/2,ceil-430,1)&&D.length===1&&D[0].type==='BoxGeometry'&&near(D[0].y1-D[0].y0,300,1);
   d.errs=pg.errs.slice(0,3);d.ok=[ok1,ok2,ok3];return{pass:d.ok.every(Boolean)&&!pg.errs.length,detail:d}}catch(e){d.err=String(e).slice(0,300);return{pass:false,detail:d}}}},
{id:'s-svc-riser',name:'A riser in a three-floor building: the Services tool in Riser mode places it with one click and stays on; it is one object for the building, shows on L1, L2 and L3 with its code, and a change of size on L2 is there on L1 and L3; its boxes, one per floor, stack without a gap from L1\'s floor to L3\'s slab soffit and the Building view, which shows the facade only, draws no riser; the schedule has one riser line with that height; To floor shortens it',
 open:{sample:false,viewport:{width:1400,height:900}},timeout:180000,
 run:async(pg)=>{const d={};try{const B=await three(pg);const ok0=B.n===3&&B.act===B.ids[0];
   await libStart(pg);await setT(pg,'kind','riser');await setT(pg,'sys','sa');const th=await ev(pg,()=>({hint:document.querySelector('#hint').textContent,f:['kind','sys','w','h','rfrom','rto'].map(k=>!!document.querySelector(`#p-sel [data-st="${k}"]`)).join(),lvl:!!document.querySelector('#p-sel [data-st="lvlby"]')}));
   await clickAt(pg,7000,1000);let R=await risers(pg);const o=R[0]||{},tl=await ev(pg,()=>window.__osp.tool());d.o=o;await pg.keyboard.press('Escape');await w(pg,200);await ev(pg,()=>{window.__osp.setTool('select');window.__osp.svcKind('run')});
   const ok1=/Supply air duct riser/.test(th.hint)&&th.f==='true,true,true,true,true,true'&&!th.lvl&&R.length===1&&o.t==='item'&&o.shape==='riser'&&o.cat==='Services'&&o.sys==='sa'&&o.w===400&&o.d===300&&o.x===7000&&o.y===1000&&o.from===null&&o.to===null&&tl==='trunk'&&(await runs(pg)).length===0;
   const seen=async()=>ev(pg,id=>{const o=window.__osp,g=document.querySelector(`#plan g[data-id="${id}"]`),q=o.byId(id);return{has:!!q,w:q&&q.w,sym:!!g&&!!g.querySelector('.svc-r')&&!!g.querySelector('path.d'),rect:!!g&&g.querySelector('.svc-r').tagName,txt:[...document.querySelectorAll('#plan text.svc-lbl')].map(t=>t.textContent).join('|')}},o.id);
   await ev(pg,()=>window.__osp.selectIds([]));const f1=await seen();await floorTo(pg,B.ids[1]);const f2=await seen();
   /* on L2: wider */
   await pick(pg,o.id);const big=await ev(pg,()=>({big:document.querySelector('#p-sel .big').textContent,f:['sys','w','d','cfrom','cto','label'].map(f=>!!document.querySelector(`#p-sel [data-f="${f}"]`)).join(),sub:document.querySelector('#p-sel .muted').textContent}));await setF(pg,'w','500');await ev(pg,()=>{if(document.activeElement)document.activeElement.blur()});await w(pg,150);
   await floorTo(pg,B.ids[2]);const f3=await seen();await floorTo(pg,B.ids[0]);const f1b=await seen();d.f=[f1,f2,f3,f1b,big];
   const ok2=[f1,f2,f3,f1b].every(f=>f.has&&f.sym&&f.rect==='rect'&&f.txt==='SA riser')&&f1.w===400&&f2.w===400&&f3.w===500&&f1b.w===500&&big.big==='Supply air duct riser'&&big.f==='true,true,true,true,true,true'&&/L1 to L3/.test(big.sub);
   /* the boxes, one per floor */
   const bx=await ev(pg,id=>{const o=window.__osp,b=o.S().bld,st=o.levelStack?o.levelStack(b):null;return{sof:o.svcSoffit(),slab:b.slab,bx:o.svcRiserBoxes(o.byId(id)),H:o.svcRiserHeight(o.byId(id)),cores:b.cores.filter(c=>c.id===id).length,fits:b.levels.map(l=>(l.fit||[]).filter(c=>c.id===id).length).join()}},o.id);const X=bx.bx;d.bx=X.map(b=>[b.lv,b.wz0,b.wz1,b.w,b.d,b.vert,b.shape]);
   const ok3=X.length===3&&X[0].wz0===0&&X[0].wz1===X[1].wz0&&X[1].wz1===X[2].wz0&&X[2].wz1===X[2].floor+bx.sof&&X.every(b=>b.vert&&b.shape==='rect'&&b.w===500&&b.d===300&&b.riser&&b.cx===7000&&b.cy===1000)&&bx.H===X[2].wz1&&/* a new plan: 2,800 + 800 to the slab soffit + a 250 slab */bx.sof===3600&&bx.slab===250&&X[0].h===3850&&X[2].h===3600;
   const sc=await ev(pg,()=>{const o=window.__osp;return{L:o.svcSched().map(x=>[x.kind,x.name,x.code,x.w,x.h,x.runs,x.len.toFixed(2)].join(':')).join('|'),row:o.svcRows().filter(r=>/riser/.test(r[0]||'')).map(r=>r.join(',')).join('|'),items:o.svcRows().some(r=>r.includes('RISER-SA'))}});d.sc=sc;
   const Hm=(bx.H/1000).toFixed(2),ok4=sc.L===`riser:Supply air duct riser:SA:500:300:1:${Hm}`&&sc.row===`Supply air duct riser,SA,500,300,1,${Hm},${Hm}`&&!sc.items&&Hm==='11.30';
   /* the Building view shows the facade only (owner, 20 Dec 2026): no riser there; the 3D view of a floor keeps it (services-zone.mjs) */
   await ev(pg,()=>document.querySelector('#vbld').click());await w(pg,2500);const M=await meshes(pg,'riser');d.M=M.length;
   const ok5=M.length===0;
   await ev(pg,()=>document.querySelector('#v2d').click());await w(pg,600);
   /* To floor L2: gone from L3, shorter */
   await pick(pg,o.id);await setF(pg,'cto',B.ids[1]);await w(pg,200);const H2=await ev(pg,id=>window.__osp.svcRiserHeight(window.__osp.byId(id)),o.id);await floorTo(pg,B.ids[2]);const on3=(await risers(pg)).length;await floorTo(pg,B.ids[1]);const on2=(await risers(pg)).length;d.to=[H2,on3,on2];
   const ok6=H2===3850+3600&&on3===0&&on2===1&&bx.cores===1&&bx.fits==='0,0,0';
   d.errs=pg.errs.slice(0,3);d.ok=[ok0,ok1,ok2,ok3,ok4,ok5,ok6];return{pass:d.ok.every(Boolean)&&!pg.errs.length,detail:d}}catch(e){d.err=String(e).slice(0,300);return{pass:false,detail:d}}}},
{id:'s-svc-riser-edit',name:'A riser is handled like any other object: a round one (a pipe) is drawn as a circle and is a cylinder in 3D from the floor to the slab soffit, the solid its box gives; dragging moves it on every floor, copy and paste makes a second riser, Delete removes it, each step undoes; saving and opening the file brings it back on every floor, once in the building',
 open:{sample:false,viewport:{width:1400,height:900}},timeout:180000,
 run:async(pg)=>{const d={};try{const B=await three(pg);
   await libStart(pg);await setT(pg,'kind','riser');await setT(pg,'sys','dr');await clickAt(pg,3000,3000);await ev(pg,()=>{window.__osp.setTool('select');window.__osp.svcKind('run');window.__osp.selectIds([])});await w(pg,200);let R=await risers(pg);const id=R[0]&&R[0].id;
   const sym=await ev(pg,id=>{const g=document.querySelector(`#plan g[data-id="${id}"]`);return g?g.querySelector('.svc-r').tagName:null},id);const ok1=R.length===1&&R[0].sys==='dr'&&R[0].w===100&&R[0].d===100&&sym==='ellipse';
   await to3D(pg);await w(pg,600);const M=await meshes(pg,'riser'),b=await ev(pg,id=>window.__osp.svcRiserBoxes(window.__osp.byId(id)),id);d.M=M;const sof=await ev(pg,()=>window.__osp.svcSoffit());d.sof=sof;const ok2=sof===3600&&M.length===1&&M[0].type==='CylinderGeometry'&&M[0].r===50&&near(M[0].y0,0,1)&&near(M[0].y1,sof,1)&&b.length===3&&b[0].shape==='round'&&b[0].dia===100&&b[0].lv===0;
   await ev(pg,()=>document.querySelector('#v2d').click());await w(pg,500);
   const a=await scr(pg,3000,3000),c=await scr(pg,4000,3500);await mdrag(pg,a,c,10);await w(pg,250);R=await risers(pg);d.mv=[R[0].x,R[0].y];const ok3=near(R[0].x,4000,60)&&near(R[0].y,3500,60);const X=R[0].x,Y=R[0].y;
   await floorTo(pg,B.ids[2]);const up=(await risers(pg))[0];const ok4=!!up&&up.id===id&&up.x===X&&up.y===Y;await floorTo(pg,B.ids[0]);
   await ev(pg,()=>window.__osp.undo());await w(pg,200);const u=(await risers(pg))[0];await ev(pg,()=>window.__osp.redo());await w(pg,200);const ok5=u.x===3000&&u.y===3000&&(await risers(pg))[0].x===X;
   await ev(pg,id=>{window.__osp.selectIds([id]);if(document.activeElement)document.activeElement.blur()},id);await pg.keyboard.press('Control+c');await w(pg,150);await pg.keyboard.press('Control+v');await w(pg,300);R=await risers(pg);const cp=R.find(x=>x.id!==id);d.cp=cp&&[cp.sys,cp.w,cp.shape];const ok6=R.length===2&&!!cp&&cp.sys==='dr'&&cp.shape==='riser'&&cp.w===100;
   await ev(pg,i=>window.__osp.selectIds([i]),cp&&cp.id);await pg.keyboard.press('Delete');await w(pg,200);const nD=(await risers(pg)).length;await ev(pg,()=>window.__osp.undo());await w(pg,150);const nU=(await risers(pg)).length;await ev(pg,()=>window.__osp.redo());await w(pg,150);const nR=(await risers(pg)).length;d.del=[nD,nU,nR];const ok7=nD===1&&nU===2&&nR===1;
   const sv=await ev(pg,async id=>{const o=window.__osp,j=o.planJSON(),p=JSON.parse(j);o.openPlanText(j,'svc-riser');await new Promise(r=>setTimeout(r,400));const b=o.S().bld,here=o.S().objs.filter(x=>o.isRiser(x)).map(x=>[x.id,x.sys,x.w,x.x,x.y].join());o.switchFloor(b.levels[2].id);await new Promise(r=>setTimeout(r,300));const top=o.S().objs.filter(x=>o.isRiser(x)).map(x=>[x.id,x.sys,x.w,x.x,x.y].join());return{v:p.v,cores:p.bld.cores.filter(c=>c.shape==='riser').length,here,top}},id);d.sv=sv;
   const ok8=sv.v===8&&sv.cores===1&&sv.here.length===1&&sv.here[0]===[id,'dr',100,X,Y].join()&&sv.top.join()===sv.here.join();
   d.errs=pg.errs.slice(0,3);d.ok=[ok1,ok2,ok3,ok4,ok5,ok6,ok7,ok8];return{pass:d.ok.every(Boolean)&&!pg.errs.length,detail:d}}catch(e){d.err=String(e).slice(0,300);return{pass:false,detail:d}}}},
{id:'p-svc-riser-phone',name:'Phone: the Services strip has a Riser button beside the system and Done, all inside the screen; with it on, one tap on the plan places a riser and the tool stays on; the riser\'s Details (system, width, depth, label) fit an iPhone 13',
 open:{phone:true,sample:false},timeout:120000,
 run:async(pg)=>{const d={};try{await room(pg);const tap=async(x,y)=>{const p=await scr(pg,x,y);await pg.touchscreen.tap(p[0],p[1]);await w(pg,300)};
   await pg.tap('#mbar [data-m="draw"]');await w(pg,250);await ev(pg,()=>document.querySelector('#msheet [data-pt="trunk"]').scrollIntoView({block:'center'}));await w(pg,150);await pg.tap('#msheet [data-pt="trunk"]');await w(pg,300);
   const fit=()=>ev(pg,()=>{const vw=innerWidth,bar=document.querySelector('#mbar').getBoundingClientRect(),s=document.querySelector('#svcstrip');return{vw,strip:!!s&&!s.hidden,parts:[...s.children].map(e=>{const r=e.getBoundingClientRect();return[e.tagName,e.textContent.trim().slice(0,12),Math.round(r.left),Math.round(r.right),Math.round(r.width),Math.round(r.bottom)<=Math.round(bar.top)+1]}),on:s.querySelector('[data-ss="kind"]').getAttribute('aria-pressed')}});
   const s0=await fit();await pg.tap('#svcstrip [data-ss="kind"]');await w(pg,250);const s1=await fit(),k=await ev(pg,()=>window.__osp.svcKind());d.s=[s0,s1];
   const ok1=s0.strip&&s0.vw<=400&&s0.parts.length===3&&s0.parts.every(p=>p[2]>=0&&p[3]<=s0.vw&&p[5])&&s0.parts[0][4]>=120&&s0.parts[1][1]==='Riser'&&s0.parts[1][4]>=40&&s0.parts[2][1]==='Done'&&s0.on==='false'&&s1.on==='true'&&k==='riser';
   await ev(pg,()=>{const s=document.querySelector('#svcstrip select');s.value='sa';s.dispatchEvent(new Event('change',{bubbles:true}))});await w(pg,150);await tap(4500,1500);const R=await risers(pg),tl=await ev(pg,()=>window.__osp.tool());d.R=R.map(x=>[x.sys,x.w,x.d,x.x,x.y]);
   const ok2=R.length===1&&R[0].sys==='sa'&&R[0].w===400&&R[0].d===300&&near(R[0].x,4500,150)&&near(R[0].y,1500,150)&&tl==='trunk';
   await ev(pg,()=>window.__osp.svcKind('run'));await pick(pg,R[0].id);await w(pg,300);
   d.f=await ev(pg,()=>{const vw=innerWidth,bad=[];['[data-f="sys"]','[data-f="w"]','[data-f="d"]','[data-f="label"]'].forEach(s=>{const e=document.querySelector('#p-sel '+s);if(!e){bad.push(s+' missing');return}e.scrollIntoView({block:'center'});const r=e.getBoundingClientRect();if(r.width<30||r.left<0||r.right>vw+0.5)bad.push(s+' '+Math.round(r.left)+'..'+Math.round(r.right))});return{bad,big:document.querySelector('#p-sel .big').textContent,sw:document.querySelector('#p-sel').scrollWidth,cw:document.querySelector('#p-sel').clientWidth}});
   const ok3=!d.f.bad.length&&d.f.sw<=d.f.cw+1&&d.f.big==='Supply air duct riser';await ev(pg,()=>{delete window.__osp.P().svc});
   d.errs=pg.errs.slice(0,3);d.ok=[ok1,ok2,ok3];return{pass:d.ok.every(Boolean)&&!pg.errs.length,detail:d}}catch(e){d.err=String(e).slice(0,300);return{pass:false,detail:d}}}},
];
