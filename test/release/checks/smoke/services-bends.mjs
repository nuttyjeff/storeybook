/* smoke checks: bend styles for services (owner, 21 Dec 2026, with a photo of a car-park ceiling: a red pipe that steps with angled fittings, a white
   duct that crosses under it with a smooth S). A run carries a style, 90°, 45° or Curved; a change of level and a turn on plan are drawn with it, in 3D,
   on the plan and in the clash check. Each check gets its own fresh page. Every check fails on the code before this work: there was no style, every
   change of level was a vertical piece at one point and every corner was square (or a ball for a pipe).
   A new plan: ceiling 2,800 and an 800 void, so the slab soffit is at 3,600 above the floor. */
import {ev,to3D,touch} from './_lib.mjs';
const w=(pg,ms)=>pg.waitForTimeout(ms);
const ROOM={id:'r1',t:'room',name:'Office',pts:[[0,0],[12000,0],[12000,9000],[0,9000]],gid:null};
const plan=async pg=>{await ev(pg,R=>{const o=window.__osp;o.newTab(o.blankPlan());o.addObjs(JSON.parse(JSON.stringify(R)),false);o.fit()},[ROOM]);await w(pg,300)};
/* L: [[id, sys, [a], [b], {sd|z|bend}]] made as the Services tool makes them (svcNew: the system's starting size, level and bend style) */
const put=(pg,L)=>ev(pg,L=>{const o=window.__osp,out=[];L.forEach(([id,sys,a,b,x])=>{const r=o.svcNew([a,b],sys);r.id=id;if(x&&x.z!=null){delete r.sd;r.z=x.z}else if(x&&x.sd!=null)r.sd=x.sd;if(x&&x.bend)r.bend=x.bend;out.push(r)});
  o.addObjs(out,false);o.selectIds([]);o.draw();return out.length},L);
const clashes=pg=>ev(pg,()=>window.__osp.svcClashActive().map(c=>({a:c.a,b:c.b||null,kind:c.kind,txt:c.txt})));
const fits=pg=>ev(pg,()=>window.__osp.svcFitsNow());
const runs=pg=>ev(pg,()=>{const o=window.__osp;return o.S().objs.filter(x=>x.t==='trunk').map(x=>{const lv=o.svcLevel(x);return{id:x.id,sys:x.sys,bend:x.bend,pts:x.pts,top:Math.round(lv.top),bot:Math.round(lv.bot)}})});
const pick=async(pg,id)=>{await ev(pg,id=>{const o=window.__osp;o.setTool('select');o.selectIds([id]);if(!o.P().insp)document.querySelector('#t-insp').click();o.showTab('sel')},id);await w(pg,300)};
/* the 3D solids of one kind ('offset' a change of level, 'bend' a turn, 'set' a vertical piece, 'ball'), with their world extents in mm and the
   heights of their corners */
const meshes=(pg,kind)=>ev(pg,kind=>{const T=window.__osp.T3(),out=[];T.scene.traverse(m=>{if(!m.isMesh||!m.userData||m.userData.svc!==kind)return;m.updateWorldMatrix(true,false);const b=new T.THREE.Box3().setFromObject(m),k=1000,P=m.geometry.attributes.position,v=new T.THREE.Vector3(),V=[];
  for(let i=0;i<P.count;i++){v.fromBufferAttribute(P,i).applyMatrix4(m.matrixWorld);V.push([v.x*k,v.y*k,v.z*k])}out.push({id:m.userData.id,x0:b.min.x*k,x1:b.max.x*k,y0:b.min.y*k,y1:b.max.y*k,z0:b.min.z*k,z1:b.max.z*k,V})});return out},kind);
const SOF=pg=>ev(pg,()=>window.__osp.svcSoffit());
const fin=(pg,d,ok)=>{d.errs=pg.errs.slice(0,3);d.ok=ok;return{pass:ok.every(Boolean)&&!pg.errs.length,detail:d}};
const DESK={sample:false,viewport:{width:1400,height:900}},PHONE={phone:true,sample:false};
const near=(a,b,t=1)=>Math.abs(a-b)<=t;
/* Pass under by a real click on the button in Details */
const passUnder=async(pg,id,oid)=>{await pick(pg,id);await pg.click(`#p-sel [data-svcpass="under"][data-oid="${oid}"]`);await w(pg,400)};
const T=(id,name,fn,open)=>({id,name,open:open||DESK,timeout:150000,run:async pg=>{const d={};try{await plan(pg);return fin(pg,d,await fn(pg,d))}catch(e){d.err=String(e).slice(0,300);return{pass:false,detail:d}}}});
export const checks=[
T('s-bend-dip45','A chilled water pipe (45° bends, the starting style for pipes) passes under a supply duct by Pass under: each change of level is one 45° piece that takes as much length along the pipe as the height it drops (350), with no vertical piece; its 3D solid slopes (its corners rise 350 over 350 of length); the dipped piece is still clear of the duct, and no clash is left',
 async(pg,d)=>{await put(pg,[['sa1','sa',[500,4000],[11500,4000]],['chw1','chw',[6000,500],[6000,8500],{sd:30}]]);d.L0=await clashes(pg);await passUnder(pg,'chw1','sa1');
   d.F=(await fits(pg)).map(f=>({kind:f.kind,style:f.style,T:f.T,trim:f.trim,z:[Math.round(f.path[0][2]),Math.round(f.path[f.path.length-1][2])],y:[Math.round(f.path[0][1]),Math.round(f.path[f.path.length-1][1])]}));
   d.L1=await clashes(pg);const R=await runs(pg),sof=await SOF(pg),low=R.find(r=>r.bot<sof-200&&r.sys==='chw');d.low=low;d.sets=await ev(pg,()=>window.__osp.svcSetBoxes().length);
   await to3D(pg);await w(pg,600);const M=await meshes(pg,'offset'),V=await meshes(pg,'set');d.M=M.map(m=>({y:[Math.round(m.y0),Math.round(m.y1)],z:[Math.round(m.z0),Math.round(m.z1)]}));
   /* the slope: along the pipe (plan y, the scene's z) the top of the solid falls as fast as the length goes */
   const slope=M.length===2&&M.every(m=>{const L=m.z1-m.z0,mean=a=>a.reduce((s,v)=>s+v[1],0)/Math.max(1,a.length),A=m.V.filter(v=>v[2]<m.z0+L/4),B=m.V.filter(v=>v[2]>m.z1-L/4);return A.length&&B.length&&Math.abs(mean(A)-mean(B))>250});
   return[d.L0.length===1,d.F.length===2&&d.F.every(f=>f.kind==='set'&&f.style==='45'&&near(f.T,350,0.5)&&near(Math.abs(f.z[0]-f.z[1]),350,0.5)),d.sets===0&&V.length===0,
     M.length===2&&M.every(m=>near(m.y1-m.y0,450,6)&&m.z1-m.z0>=450-6),slope,!!low&&low.top===sof-330-50,d.L1.length===0]}),
T('s-bend-dipcurve','A supply duct (Curved bends, the starting style for ducts) passes under a chilled water pipe by Pass under: each change of level is an S of two arcs (inner radius 1 × the duct height, 300), its 3D solid curves (its centre line is not a straight slope), the flat piece under the pipe keeps the clearance of a square step, and no clash is left: the curve is not reported as a clash',
 async(pg,d)=>{await put(pg,[['chw1','chw',[6000,500],[6000,8500],{sd:30}],['sa1','sa',[500,4000],[11500,4000],{sd:30}]]);d.L0=await clashes(pg);await passUnder(pg,'sa1','chw1');
   const F=await fits(pg);d.F=F.map(f=>({kind:f.kind,style:f.style,T:Math.round(f.T),n:f.path.length}));d.L1=await clashes(pg);const R=await runs(pg),mid=R.find(r=>r.sys==='sa'&&r.pts[0][0]<6000&&r.pts[1][0]>6000);d.mid=mid;
   /* the S: halfway between its ends and a quarter of the way along, the centre line is off the straight line between its ends (an arc, not a slope) */
   const curve=F.length===2&&F.every(f=>{const P=f.path,a=P[0],b=P[P.length-1],q=P[Math.round((P.length-1)/4)],t=(q[0]-a[0])/(b[0]-a[0]),lin=a[2]+(b[2]-a[2])*t;return Math.abs(q[2]-lin)>10});
   /* the dip: 100 (the pipe) and the gap (50) under the pipe: z from 150 below the soffit to 300 lower; the S at that height and R 450 takes 2√(450·150 − 150²/4) = 498 */
   await to3D(pg);await w(pg,600);const M=await meshes(pg,'offset');d.M=M.map(m=>({x:[Math.round(m.x0),Math.round(m.x1)],y:[Math.round(m.y0),Math.round(m.y1)]}));
   const smooth=M.length===2&&M.every(m=>m.V.length>=6*4*8);
   return[d.L0.length===1,F.length===2&&F.every(f=>f.kind==='set'&&f.style==='c'&&near(f.T,497.5,1)),curve,!!mid&&mid.pts[1][0]-mid.pts[0][0]>=100+2*(150+150)+498-1,smooth,d.L1.length===0]}),
T('s-bend-clash','The clash check sees the sloped part: a domestic water pipe crossing a 45° change of level a quarter of the way along it, just under the upper level, clashes with it (it would pass clear of a square step there), and one crossing 200 further out is clear',
 async(pg,d)=>{await put(pg,[['sa1','sa',[500,4000],[11500,4000]],['chw1','chw',[6000,500],[6000,8500],{sd:30}]]);await passUnder(pg,'chw1','sa1');
   const F=(await fits(pg)).sort((a,b)=>a.path[0][1]-b.path[0][1]),f=F[0];d.f={T:f.T,y:[f.path[0][1],f.path[f.path.length-1][1]],z:[f.path[0][2],f.path[f.path.length-1][2]]};
   /* the change of level runs along y from its upper end; a quarter of the way along the slope its centre line is 87.5 below the upper level */
   const P=f.path,up=P[0][2]>P[P.length-1][2]?0:P.length-1,yUp=P[up][1],yLo=P[P.length-1-up][1],cy=(yUp+yLo)/2,dir=Math.sign(yLo-yUp),yq=cy-dir*f.T/4,sof=await SOF(pg);
   /* a 50 pipe with its top 60 under the underside of the level chilled water pipe (top 30 below the soffit, 100 deep) */
   const zTop=sof-30-100-60;await put(pg,[['dw1','dw',[5000,yq],[7000,yq],{z:zTop-50}],['dw2','dw',[5000,yq-dir*(f.T/2+200)],[7000,yq-dir*(f.T/2+200)],{z:zTop-50}]]);d.at=[yq,zTop];
   const L=await clashes(pg);d.L=L;return[F.length===2,L.some(c=>(c.a==='dw1'||c.b==='dw1')&&/change of level/.test(c.txt)),!L.some(c=>c.a==='dw2'||c.b==='dw2')]}),
T('s-bend-corner','A supply duct drawn with the Services tool round a corner (Curved, the starting style for ducts) turns on an arc with an inner radius of 1 × its width (400): on the plan the corner is drawn as an arc and the two pieces stop where it starts; in 3D one curved solid joins them, every corner of it between the inner and outer radius; a chilled water pipe round a corner (45°) turns with a short 45° piece',
 async(pg,d)=>{await ev(pg,()=>{const o=window.__osp;if(o.tool()!=='trunk')document.querySelector('#lib-list [data-ltool="trunk"]').click();if(!o.P().insp)document.querySelector('#t-insp').click();o.showTab('sel')});await w(pg,300);
   await pg.selectOption('#p-sel [data-st="sys"]','sa');await w(pg,300);
   const scr=(x,y)=>ev(pg,([x,y])=>{const v=window.__osp.view(),r=document.querySelector('#plan').getBoundingClientRect();return [r.left+(x-v.x)*v.k,r.top+(y-v.y)*v.k]},[x,y]);
   const clickAt=async(x,y)=>{await ev(pg,()=>window.__osp.toastOff());const p=await scr(x,y);await pg.mouse.move(p[0],p[1]);await pg.mouse.click(p[0],p[1]);await w(pg,200)};
   await clickAt(2000,3000);await clickAt(7000,3000);await clickAt(7000,7000);await pg.keyboard.press('Enter');await w(pg,400);
   const R=await runs(pg);d.R=R.map(r=>[r.sys,r.bend]);const F=await fits(pg),f=F.find(x=>x.kind==='bend');d.f=f&&{style:f.style,trim:f.trim,w:f.w};
   d.plan=await ev(pg,()=>{const P=[...document.querySelectorAll('#plan path.svc-fit')].length,t=[...document.querySelectorAll('#plan path.trunk.svc')].map(p=>p.getAttribute('d'));return{P,t}});
   /* the arc: its centre 600 in from both pieces, at (7000-600, 3000+600) */const C=[6400,3600];
   await to3D(pg);await w(pg,600);const M=await meshes(pg,'bend');d.M=M.length;const rr=M.length?M[0].V.map(v=>Math.hypot(v[0]-C[0],v[2]-C[1])):[];d.r=rr.length?[Math.round(Math.min(...rr)),Math.round(Math.max(...rr))]:null;
   await ev(pg,()=>document.querySelector('#v2d').click());await w(pg,300);
   await put(pg,[['p1','chw',[1000,8000],[4000,8000]],['p2','chw',[4000,8000],[4000,5000]]]);const G=(await fits(pg)).find(x=>x.ids.includes('p1'));d.g=G&&{style:G.style,n:G.path.length,trim:G.trim};
   /* the 45° piece: between its two elbows the centre line runs at 45° */const diag=!!G&&G.path.some((p,i)=>{const q=G.path[i+1];if(!q)return false;const dx=q[0]-p[0],dy=q[1]-p[1];return Math.hypot(dx,dy)>20&&near(Math.abs(Math.atan2(dy,dx)*180/Math.PI),45,1)});
   return[R.length===2&&R.every(r=>r.bend==='c'),!!f&&f.style==='c'&&near(f.trim,601,0.5),d.plan.P===1&&d.plan.t.some(t=>/6399/.test(t)||/L6399/.test(t)),M.length===1&&d.r[0]>=400-2&&d.r[1]<=800+6,!!G&&G.style==='45'&&diag]}),
T('s-bend-old','A plan saved before bend styles opens with square steps and corners everywhere, and is written back unchanged: a duct corner closes with the half-width carry-on, a pipe corner with its ball, a change of level is a vertical piece, and no run gains a bend field',
 async(pg,d)=>{const objs=[ROOM,{id:'a1',t:'trunk',sys:'sa',pts:[[1000,1000],[5000,1000]],w:400,h:300,sd:30,gid:null},{id:'a2',t:'trunk',sys:'sa',pts:[[5000,1000],[5000,5000]],w:400,h:300,sd:30,gid:null},
     {id:'p1',t:'trunk',sys:'chw',pts:[[1000,7000],[5000,7000]],w:100,h:100,sd:380,gid:null},{id:'p2',t:'trunk',sys:'chw',pts:[[5000,7000],[5000,4000]],w:100,h:100,sd:380,gid:null},
     {id:'b1',t:'trunk',sys:'ra',pts:[[7000,1000],[9000,1000]],w:400,h:300,sd:30,gid:null},{id:'b2',t:'trunk',sys:'ra',pts:[[9000,1000],[11000,1000]],w:400,h:300,sd:400,gid:null}];
   const r=await ev(pg,async objs=>{const o=window.__osp,tk=objs.filter(x=>x.t==='trunk');o.addObjs(JSON.parse(JSON.stringify(tk)),false);const j0=o.planJSON();o.openPlanText(j0,'old');await new Promise(r=>setTimeout(r,300));o.draw();
     const J=o.svcJoints(),pick=p=>{const f=p.bld&&p.bld.floors?Object.values(p.bld.floors).flat():[];return(p.objs||[]).concat(f).filter(x=>x&&x.t==='trunk')},back=pick(JSON.parse(o.planJSON()));
     return{fits:o.svcFitsNow().length,ends:J.ends,balls:J.bends.filter(b=>b.round).length,sets:o.svcSetBoxes().length,bend:o.S().objs.filter(x=>x.t==='trunk').map(x=>o.svcBendOf(x)),same:JSON.stringify(back)===JSON.stringify(objs.filter(x=>x.t==='trunk')),back:back.length}},objs);d.r=r;
   await to3D(pg);await w(pg,600);d.m=[(await meshes(pg,'ball')).length,(await meshes(pg,'set')).length,(await meshes(pg,'bend')).length,(await meshes(pg,'offset')).length];
   const e=new Map(r.ends);return[r.fits===0,r.bend.every(b=>b==='90'),e.get('a1:1')===200&&e.get('a2:0')===200,r.balls===1&&r.sets===1,r.same,d.m.join()==='1,1,0,0']}),
T('s-bend-details','Details, by real clicks: a duct run of three pieces round two corners is selected on the plan, its Bends box reads Curved, and choosing 90° sets the whole run (every piece joined to it) to square corners; Undo puts the curves back and Redo the square corners again; the Services tool\'s Bends box sets the style of the next run of that system',
 async(pg,d)=>{await put(pg,[['a1','sa',[1000,2000],[5000,2000]],['a2','sa',[5000,2000],[5000,6000]],['a3','sa',[5000,6000],[9000,6000]]]);
   const scr=await ev(pg,()=>{const v=window.__osp.view(),r=document.querySelector('#plan').getBoundingClientRect();return [r.left+(3000-v.x)*v.k,r.top+(2000-v.y)*v.k]});
   await ev(pg,()=>{const o=window.__osp;o.setTool('select');if(!o.P().insp)document.querySelector('#t-insp').click();o.showTab('sel');o.toastOff()});await w(pg,200);await pg.mouse.click(scr[0],scr[1]);await w(pg,400);
   d.sel=await ev(pg,()=>window.__osp.sel());d.v0=await ev(pg,()=>{const e=document.querySelector('#p-sel [data-f="bend"]');return e?e.value+'|'+e.selectedOptions[0].textContent:null});
   const n0=(await fits(pg)).length;await pg.selectOption('#p-sel [data-f="bend"]','90');await w(pg,400);const B1=(await runs(pg)).map(r=>r.bend).join(),n1=(await fits(pg)).length;
   await ev(pg,()=>{document.activeElement&&document.activeElement.blur&&document.activeElement.blur()});await w(pg,200);
   await pg.keyboard.press('Control+z');await w(pg,400);const B2=(await runs(pg)).map(r=>r.bend).join(),n2=(await fits(pg)).length;
   await pg.keyboard.press('Control+Shift+z');await w(pg,400);const B3=(await runs(pg)).map(r=>r.bend).join(),n3=(await fits(pg)).length;d.b=[n0,B1,n1,B2,n2,B3,n3];
   await ev(pg,()=>{const o=window.__osp;if(o.tool()!=='trunk')document.querySelector('#lib-list [data-ltool="trunk"]').click();o.showTab('sel')});await w(pg,300);
   await pg.selectOption('#p-sel [data-st="sys"]','chw');await w(pg,300);const t0=await ev(pg,()=>document.querySelector('#p-sel [data-st="bend"]').value);await pg.selectOption('#p-sel [data-st="bend"]','c');await w(pg,300);
   const t1=await ev(pg,()=>{const o=window.__osp;return[o.svcSpec('chw').bend,o.svcSpec('sa').bend,o.svcNew([[0,0],[1000,0]],'chw').bend]});d.t=[t0,t1];
   return[d.sel.join()==='a1',d.v0==='c|Curved',n0===2&&B1==='90,90,90'&&n1===0,B2==='c,c,c'&&n2===2,B3==='90,90,90'&&n3===0,t0==='45'&&t1.join()==='c,c,c']}),
T('s-bend-ai','AI commands: "service" takes "bend" ("90", "45" or "curved") and refuses any other; without it a run gets its system\'s starting style; "offset_crossings" with "bend":"curved" makes the dips it adds curved, and they clear the crossing',
 async(pg,d)=>{const run=c=>ev(pg,c=>{const o=window.__osp,b=new Set(o.S().objs.map(x=>x.id)),r=o.aiRun(c);return{err:r.err,made:o.S().objs.filter(x=>!b.has(x.id)).map(x=>({id:x.id,sys:x.sys,bend:x.bend}))}},c);
   d.a=await run([{do:'service',system:'sa',pts:[[1000,1000],[6000,1000]],bend:'90'}]);d.b=await run([{do:'service',system:'chw',pts:[[1000,2000],[6000,2000]],bend:'curved'}]);d.c=await run([{do:'service',system:'dw',pts:[[1000,3000],[6000,3000]]}]);
   d.x=await run([{do:'service',system:'dw',pts:[[1000,5000],[6000,5000]],bend:'round'}]);
   d.o=await run([{do:'service',system:'sa',pts:[[500,7000],[11500,7000]]},{do:'service',system:'chw',pts:[[8000,6000],[8000,8500]],level:{below_soffit:30},bend:'90'},{do:'offset_crossings',bend:'curved'}]);
   const F=await fits(pg);d.F=F.map(f=>f.style);d.L=await clashes(pg);
   return[!d.a.err.length&&d.a.made[0].bend==='90',!d.b.err.length&&d.b.made[0].bend==='c',d.c.made[0].bend==='45',d.x.made.length===0&&/bend must be/.test(d.x.err.join(' ')),F.filter(f=>f.kind==='set').length===2&&F.filter(f=>f.kind==='set').every(f=>f.style==='c'),d.L.length===0]}),
T('p-bend-phone','Phone (iPhone 13): with a run selected, the Bends box in Details fits the screen, is at least 32 px high, and choosing 45° by touch changes the run',
 async(pg,d)=>{await put(pg,[['a1','sa',[1000,2000],[5000,2000]],['a2','sa',[5000,2000],[5000,6000]]]);await ev(pg,()=>{const o=window.__osp;o.setTool('select');o.selectIds(['a1'])});await w(pg,300);
   await pg.tap('#mbar [data-m="insp"]');await w(pg,400);await ev(pg,()=>window.__osp.showTab('sel'));await w(pg,300);
   const b=await ev(pg,()=>{const e=document.querySelector('#p-sel [data-f="bend"]');if(!e)return null;e.scrollIntoView({block:'center'});const r=e.getBoundingClientRect(),l=e.closest('label').getBoundingClientRect();return{l:Math.min(r.left,l.left),r:Math.max(r.right,l.right),t:r.top,b:r.bottom,h:r.height,vw:innerWidth,vh:innerHeight}});d.b=b;
   await pg.tap('#p-sel [data-f="bend"]');await pg.selectOption('#p-sel [data-f="bend"]','45');await w(pg,400);const R=await runs(pg);d.R=R.map(r=>r.bend);
   return[!!b&&b.l>=0&&b.r<=b.vw+0.5&&b.h>=32&&b.t>=0&&b.b<=b.vh,R.every(r=>r.bend==='45')]},PHONE)];
