/* smoke checks: the person in Walk, third person (src/app/480-walk-person.js). The figure before it was boxes and balls with limbs that swung from hip and
   shoulder only: 14 draw calls, no knees and elbows. Each check gets its own fresh page (see the folder runner in ../smoke.mjs) and fails on that code. */
import {ev,to3D,to2D} from './_lib.mjs';
const ROOM={id:'r1',t:'room',name:'Hall',pts:[[0,0],[30000,0],[30000,30000],[0,30000]],gid:null};
const start=async(pg,cmds)=>{await ev(pg,([R,cmds])=>{const o=window.__osp;o.newTab(o.blankPlan());o.addObjs([R],false);if(cmds)o.aiRun(cmds);o.fit();o.draw()},[ROOM,cmds||null]);await pg.waitForTimeout(300);await to3D(pg);
  await ev(pg,()=>{const o=window.__osp;o.walkStart({pos:[15000,15000],yaw:0})});await pg.waitForTimeout(400);
  /* in the page: every point of the figure as it is posed, in millimetres; and frames of 1/60 s without the clock */
  await ev(pg,()=>{const o=window.__osp;window.P={
    skin(){const A=o.T3().avatar,V=o.T3().THREE.Vector3,out=[];A.updateMatrixWorld(true);A.traverse(m=>{if(!m.isMesh||!m.visible||m.geometry.type==='CircleGeometry')return;const p=m.geometry.attributes.position,v=new V();for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i);if(m.isSkinnedMesh)m.boneTransform(i,v);v.applyMatrix4(m.matrixWorld);out.push([v.x*1000,v.y*1000,v.z*1000])}});return out},
    hold(){const T=o.T3();cancelAnimationFrame(T.raf);T.loop=()=>{}},
    run(n,v,a,f){const W=o.WALK;for(let i=0;i<n;i++){const y=W.yaw+(a||0);W.pos[0]-=Math.sin(y)*v/60;W.pos[1]-=Math.cos(y)*v/60;if(f)f(i);o.wfigStep(1/60);if(f)f(i,1)}},
    bone(n){return o.T3().avatar.getObjectByName(n)},knee(){return['shinR','shinL'].map(n=>-P.bone(n).rotation.x)},elbow(){return['foreR','foreL'].map(n=>P.bone(n).rotation.x)}}})};
const third=pg=>ev(pg,()=>{if(!window.__osp.WALK.third)document.querySelector('#v3-pov').click()});
const done=(pg,d)=>{d.errs=pg.errs.slice(0,3);return{pass:d.ok.every(Boolean)&&!pg.errs.length,detail:d}};
export const checks=[
{id:'s-person-look',name:'The person in Walk is 1,750 mm tall to within 20 mm with its soles on the floor, is one smooth skin of under 12,000 triangles, and adds at most one draw call to the picture and one to the shadows',open:{sample:false},timeout:150000,
 run:async pg=>{const d={};await start(pg);await third(pg);await pg.waitForTimeout(900);
   Object.assign(d,await ev(pg,()=>{const o=window.__osp,T=o.T3(),A=T.avatar,ys=P.skin().map(p=>p[1]),lo=Math.min(...ys),hi=Math.max(...ys);let tris=0,box=0,meshes=0;A.traverse(m=>{if(!m.isMesh)return;meshes++;tris+=(m.geometry.index||m.geometry.attributes.position).count/3;if(/Box|Sphere/.test(m.geometry.type))box++});
     const calls=v=>{A.visible=v;T.renderer.shadowMap.needsUpdate=true;T.renderer.render(T.scene,T.camera);return T.renderer.info.render.calls};const off=calls(false),on=calls(true);return{shown:A.visible,lo,hi,tris,box,meshes,calls:on-off}}));
   d.ok=[d.hi-d.lo>1730&&d.hi-d.lo<1770,Math.abs(d.lo)<6,d.tris>3000&&d.tris<12000,d.box===0,d.calls>=1&&d.calls<=2];return done(pg,d)}},
{id:'s-person-walk',name:'Walking with the W key bends the knees and the elbows, and they settle when the key is let go; a planted foot slides less than 30 mm in a whole step, walking, running and backwards; no part of the figure goes more than 10 mm through the floor; the head never jumps',open:{sample:false},timeout:180000,
 run:async pg=>{const d={};await start(pg);await third(pg);await pg.waitForTimeout(600);
   await ev(pg,()=>{window.M=[0,0,0];const A=window.__osp.T3().avatar;const f=()=>{if(window.M&&P.bone('shinR')){M[0]=Math.max(M[0],...P.knee());M[1]=Math.max(M[1],...P.elbow());M[2]=Math.max(M[2],Math.abs(P.bone('armR').rotation.x-P.bone('armL').rotation.x))}requestAnimationFrame(f)};f()});
   await pg.keyboard.down('w');await pg.waitForFunction(()=>M[0]>0.7&&M[2]>0.3,{timeout:20000}).catch(()=>{});d.walk=await ev(pg,()=>M.slice());await pg.keyboard.up('w');
   await pg.waitForFunction(()=>P.bone('shinR')&&Math.max(...P.knee())<0.2,{timeout:15000}).catch(()=>{});await pg.waitForTimeout(400);
   Object.assign(d,await ev(pg,()=>{if(!P.bone('shinR'))return{rest:[9],go:[]};const o=window.__osp,rest=[...P.knee(),...P.elbow()];P.hold();const g=o.T3().avatar.userData.mesh.geometry,si=g.attributes.skinIndex.array,B=o.T3().avatar.userData.B.map(b=>b.name),feet=['R','L'].map(s=>{const l=[];for(let i=0;i<si.length/4;i++)if(B[si[i*4]]==='foot'+s||B[si[i*4]]==='toe'+s)l.push(i);return l});
     const go=(n,v,a)=>{let pv=null,worst=0,sum=[0,0],low=9,ph=null,hj=0;const fs=o.wfig().feet;P.run(n,v,a,(i,after)=>{if(!after)return;const V=P.skin();for(const p of V)low=Math.min(low,p[1]);
         feet.forEach((L,f)=>{if(!fs[f].on){sum[f]=0;return}if(!pv||!pv.on[f])return;let m=1e9;for(const k of L)if(V[k][1]<12&&pv.V[k][1]<12)m=Math.min(m,Math.hypot(V[k][0]-pv.V[k][0],V[k][2]-pv.V[k][2]));if(m<1e9){sum[f]+=m;worst=Math.max(worst,sum[f])}});
         const h=P.bone('head').getWorldPosition(new (o.T3().THREE.Vector3)()).y*1000;if(ph!=null)hj=Math.max(hj,Math.abs(h-ph));ph=h;pv={V,on:fs.map(f=>f.on)}});return[worst,low,hj].map(x=>Math.round(x*10)/10)};
     return{rest,go:[go(100,1400,0),go(90,3200,0),go(40,0,0),go(90,1400,Math.PI),go(40,0,0),go(80,1400,Math.PI/2)]}}));
   d.ok=[d.walk[0]>0.7,d.walk[1]>0.3,d.walk[2]>0.3,Math.max(...d.rest)<0.4,d.go.length===6&&d.go.every(g=>g[0]<30&&g[1]>-10&&g[2]<60)];return done(pg,d)}},
{id:'s-person-stairs',name:'On a stair the person puts each foot on a tread, not on the slope through the steps, and lifts the knees; a jump tucks them',open:{sample:false},timeout:180000,
 run:async pg=>{const d={};await start(pg,[{do:'place',code:'ST2654',x:20000,y:15000},{do:'add_floor',count:2}]);await third(pg);await pg.waitForTimeout(500);
   Object.assign(d,await ev(pg,()=>{const o=window.__osp,W=o.WALK;if(!o.wfigStep)return{no:1};P.hold();const F=o.walkFloor(),c=F.stairs[0],G=o.stairGeo(c,F.ftf);W.collide=false;W.pos=[c.x-G.hw/2,c.y+G.hd+900];W.yaw=0;W.gz=0;P.run(40,0,0);let planted=0,bad=0,knee=0,top=0;const was=[null,null];
     P.run(200,1400,0,(i,after)=>{if(!after){W.gz=o.walkGround(W.pos);return}if(W.pos[1]<c.y-G.hd+G.Ld)return;knee=Math.max(knee,...P.knee());top=Math.max(top,W.gz);o.wfig().feet.forEach((f,k)=>{if(f.on&&was[k]===false&&f.h>1){planted++;const r=f.h/G.ri;if(Math.abs(r-Math.round(r))>0.02)bad++}was[k]=f.on})});
     W.pos=[8000,8000];W.gz=0;P.run(40,0,0);let tuck=0;W.vz=3300;P.run(45,0,0,(i,after)=>{if(!after&&(W.z>0||W.vz>0)){W.vz-=9810/60;W.z+=W.vz/60;if(W.z<=0){W.z=0;W.vz=0}}tuck=Math.max(tuck,...P.knee())});return{planted,bad,knee,top,tuck}}));
   d.ok=[d.planted>=5,d.bad===0,d.knee>1.1,d.top>1500,d.tuck>0.6];return done(pg,d)}},
{id:'s-person-only-view',name:'The person is hidden in first person and after leaving Walk, cannot be picked, is not part of the plan, its file or its 3D model, and is made once and used again after 3D is rebuilt, after another walk and after the graphics are lost',open:{sample:false},timeout:180000,
 run:async pg=>{const d={};await start(pg);const say=()=>ev(pg,()=>{const A=window.__osp.T3().avatar;return!!A&&A.visible});const before=await ev(pg,()=>[window.__osp.S().objs.length,window.__osp.planJSON().replace(/"(saved|at|time)":[^,}]*/g,'')]);
   d.first=await say();await third(pg);await pg.waitForTimeout(500);d.third=await say();
   d.a=await ev(pg,()=>{const o=window.__osp,T=o.T3(),A=T.avatar;let inGroup=false;T.group.traverse(m=>{if(m===A)inGroup=true});const R=new T.THREE.Raycaster(),c=new T.THREE.Vector3(o.WALK.pos[0]/1000,1.2,o.WALK.pos[1]/1000);R.set(c.clone().add(new T.THREE.Vector3(0,0,3)),new T.THREE.Vector3(0,0,-1));const m=A.userData.mesh;window.G0=m&&m.geometry;return{inGroup,hits:R.intersectObject(A,true).length,skin:!!m}});
   const after=await ev(pg,()=>[window.__osp.S().objs.length,window.__osp.planJSON().replace(/"(saved|at|time)":[^,}]*/g,'')]);d.same=before[0]===after[0]&&before[1]===after[1];
   await ev(pg,()=>document.querySelector('#v3-pov').click());await pg.waitForTimeout(400);d.back=await say();await third(pg);await pg.waitForTimeout(300);
   await ev(pg,()=>window.__osp.walkStop());await pg.waitForTimeout(400);d.left=await say();
   await ev(pg,()=>window.__osp.walkStart({pos:[9000,9000],yaw:1}));await pg.waitForTimeout(500);d.again=await say();
   d.lost=await ev(pg,async()=>{const T=window.__osp.T3(),x=T.renderer.getContext().getExtension('WEBGL_lose_context'),w=t=>new Promise(r=>setTimeout(r,t));if(!x)return'none';x.loseContext();await w(300);x.restoreContext();await w(1200);T.renderer.render(T.scene,T.camera);const on=T.renderer.info.render.triangles;T.avatar.visible=false;T.renderer.render(T.scene,T.camera);const off=T.renderer.info.render.triangles;T.avatar.visible=true;return on-off});
   d.reused=await ev(pg,()=>{const m=window.__osp.T3().avatar.userData.mesh;let n=0;window.__osp.T3().scene.children.forEach(c=>{if(c.userData.person)n++});return!!m&&m.geometry===window.G0&&n===1});await ev(pg,()=>window.__osp.walkStop());await to2D(pg);d.off=await say();
   d.ok=[!d.first,d.third,!d.a.inGroup&&d.a.hits===0&&d.a.skin,d.same,!d.back,!d.left,d.again,d.lost==='none'||(d.lost>3000&&d.lost<12000),d.reused,!d.off];return done(pg,d)}},
{id:'p-person',name:'On a phone the person shows in third person with the simpler material, turns the way it walks when the stick is pushed sideways, and stands still when it is let go',open:{sample:false,phone:true},timeout:180000,
 run:async pg=>{const d={};await start(pg);await third(pg);await pg.waitForTimeout(500);await ev(pg,()=>{window.__osp.WALK.joy={f:0,r:1}});await pg.waitForFunction(()=>window.__osp.wfig&&Math.abs(window.__osp.wfig().rel)>1.2,{timeout:20000}).catch(()=>{});
   d.a=await ev(pg,()=>{const o=window.__osp,m=o.T3().avatar.userData.mesh;return{rel:o.wfig?o.wfig().rel:0,mat:m&&m.material.type}});await ev(pg,()=>{window.__osp.WALK.joy=null});
   await pg.waitForFunction(()=>window.__osp.wfig&&Math.abs(window.__osp.wfig().rel)<0.003&&window.__osp.wfig().feet.every(f=>f.on),{timeout:20000}).catch(()=>{});await pg.waitForTimeout(500);d.b=await ev(pg,()=>{const W=window.__osp.wfig&&window.__osp.wfig();return W?{rel:W.rel,on:W.feet.map(f=>f.on),busy:window.__osp.wfigStep(1/60)}:null});
   d.ok=[Math.abs(d.a.rel)>1.2,d.a.mat==='MeshLambertMaterial',!!d.b&&Math.abs(d.b.rel)<0.05&&d.b.on.every(Boolean)&&!d.b.busy];return done(pg,d)}}];
