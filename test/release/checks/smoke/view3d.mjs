/* smoke checks: 3D: walker, sun, facades and roofs, floor faces, north. Each check gets its own fresh page (see the folder runner in ../smoke.mjs).
   Moved here from the desktop group of smoke.mjs (12 Dec 2026) with their code unchanged: each opens the sample plan,
   as the group did first; from: names the group, whose "left no console errors" check also counts the errors on these pages.
   A check that records several ids lists the others in also: and records each with add(R,id,name,pass,detail) */
import {ev,to3D,to2D,fs} from './_lib.mjs';
export const checks=[
  /* 25 Dec 2026: a floor, the plate under it and the slab under that lie half a millimetre apart, and from close by a row of windows showed grey concrete for one picture. The camera goes round a plain
     eight-storey office in steps of 0.2 degrees, near and far; a filled patch that differs from the picture before and the one after, while those two agree, is a flicker */
{id:'s-no-flicker',from:'desktop',open:{sample:true},
 run:async(pg,{add})=>{const R=[];
  const r=await ev(pg,async()=>{const o=window.__osp,w=t=>new Promise(r=>setTimeout(r,t)),q=s=>document.querySelector(s),W=800,H=450,out={};
     o.newTab(o.blankPlan(),true);const win=[];for(let x=2000;x<30000;x+=2500)win.push({do:'window',x,y:0,w:1500},{do:'window',x,y:18000,w:1500});for(let y=2000;y<18000;y+=2500)win.push({do:'window',x:0,y,w:1500},{do:'window',x:30000,y,w:1500});
     o.aiRun([{do:'room',name:'Office',x:0,y:0,w:30000,h:18000},...win,{do:'add_floor',total:8},{do:'paint',room:'Office',color:'#5b6d87',part:'floor'}]);out.floors=o.S().bld.levels.length;
     const look=async(name,n,near,go)=>{const T=o.T3(),c=T.camera,X=T.THREE,m=new X.Vector3(15,name==='floor'?0:14,9),pr=T.renderer.getPixelRatio(),sz=T.renderer.getSize(new X.Vector2()),cv=document.createElement('canvas');cv.width=W;cv.height=H;const x=cv.getContext('2d',{willReadFrequently:true});
       T.renderer.setPixelRatio(1);T.renderer.setSize(W,H,false);const N0=c.near,A0=c.aspect;c.aspect=W/H;c.near=near;c.updateProjectionMatrix();const pics=[];
       for(let i=0;i<n;i++){if(go)go(c,i);else{const a=.72+i*.0035,e=name==='floor'?.7:.36,d=name==='far'?110:name==='floor'?26:36;c.position.set(m.x+Math.cos(a)*Math.cos(e)*d,m.y+Math.sin(e)*d,m.z+Math.sin(a)*Math.cos(e)*d);c.lookAt(m)}c.updateMatrixWorld();T.renderer.render(T.scene,c);x.drawImage(T.renderer.domElement,0,0);const p=x.getImageData(0,0,W,H).data,g=new Int16Array(W*H);for(let k=0;k<g.length;k++)g[k]=(p[k*4]*3+p[k*4+1]*6+p[k*4+2])/10;pics.push(g)}
       c.near=N0;c.aspect=A0;c.updateProjectionMatrix();T.renderer.setPixelRatio(pr);T.renderer.setSize(sz.x,sz.y,false);let worst=0;
       for(let i=1;i<n-1;i++){const[A,B,C]=[pics[i-1],pics[i],pics[i+1]],I=new Int32Array((W+1)*(H+1));let c1=0;for(let y=0;y<H;y++){let row=0;for(let u=0;u<W;u++){const k=y*W+u,p=B[k]-A[k],s2=B[k]-C[k];row+=Math.abs(A[k]-C[k])<=5&&p*s2>0&&Math.min(Math.abs(p),Math.abs(s2))>=9?1:0;I[(y+1)*(W+1)+u+1]=I[y*(W+1)+u+1]+row}}
         for(let y=7;y<=H;y++)for(let u=7;u<=W;u++)if(I[y*(W+1)+u]-I[(y-7)*(W+1)+u]-I[y*(W+1)+u-7]+I[(y-7)*(W+1)+u-7]>30)c1++;worst=Math.max(worst,c1)}
       out[name]=worst;return pics};
     q('#vbld').click();await w(2500);out.appNear=+o.T3().camera.near.toFixed(3);await look('near',14,.15);await look('far',8,.15);const xr=[...document.querySelectorAll('input[type=checkbox]')].find(e=>/x-?ray/i.test((e.closest('label')||e.parentNode).textContent));out.xr=!!xr;if(xr){xr.click();await w(2000);await look('xray',8,.15);xr.click();await w(1200)}
     /* Play, stopped while the floors and the slabs stand there solid */{const raf=window.requestAnimationFrame;q('#v3-play').click();await w(2300);window.requestAnimationFrame=()=>0;await w(60);out.playing=!!o.bxPlaying&&!!(typeof o.bxPlaying==='function'?o.bxPlaying():o.bxPlaying);await look('play',10,.15);window.requestAnimationFrame=raf;q('#v3-play').click();await w(1200)}
     q('#v3d').click();await w(1800);await look('floor',8,.15);
     /* Walk: a person on the floor turns the head */o.walkStart({pos:[4000,4000],yaw:0});for(let i=0;i<60&&!(o.WALK.on);i++)await w(100);await w(1500);{const raf=window.requestAnimationFrame;window.requestAnimationFrame=()=>0;await w(60);const c=o.T3().camera;out.eye=+c.position.y.toFixed(2);await look('walk',10,.05,(c,i)=>{c.position.set(4,1.6,4);c.up.set(0,1,0);c.lookAt(4+10*Math.cos(.6+i*.0035),.4,4+10*Math.sin(.6+i*.0035))});window.requestAnimationFrame=raf}o.walkStop&&o.walkStop(true);await w(400);
     /* from far off and along the floors, with the near plane the app itself sets there: glass all round, the ground floor on a map, and Play (25 Dec 2026: a plate or a slab came through the floor on it, and the map through the slab) */
     const at=(d,e,k=.35)=>(c,i)=>{const T=o.T3(),X=T.THREE,t=new X.Vector3(T.center[0],T.cy||1,T.center[1]),a=.72+i*.0035*k;c.position.set(t.x+Math.cos(a)*Math.cos(e)*d,t.y+Math.sin(e)*d,t.z+Math.sin(a)*Math.cos(e)*d);c.up.set(0,1,0);c.lookAt(t)},nr=d=>{const T=o.T3();return Math.max(d/300,(d-1.6*T.span)/2)};
     o.aiRun([{do:'building',facade:'glass'}]);{const cv=document.createElement('canvas');cv.width=cv.height=64;const x=cv.getContext('2d');x.fillStyle='#e9d9d2';x.fillRect(0,0,64,64);x.fillStyle='#b7d59b';x.fillRect(0,0,32,64);o.S().underlay={src:cv.toDataURL(),w:512,h:512,mpp:200,x:-36000,y:-42000,op:1,visible:true,uid:'u1',map:{s:'osm',z:18,x:0,y:0,lat:0,lon:0}}}
     q('#vbld').click();await w(2500);out.map=0;o.T3().group.traverse(m=>{if(m.userData.map)out.map++});await look('glassFar',8,nr(110),at(110,.12));await look('mapNear',8,nr(40),at(40,.6,1));
     {const raf=window.requestAnimationFrame;q('#v3-play').click();await w(2300);window.requestAnimationFrame=()=>0;await w(60);await look('playFar',8,nr(110),at(110,.12));await look('playMid',8,nr(40),at(40,.36,1));window.requestAnimationFrame=raf;q('#v3-play').click();await w(1200)}
     /* a courtyard: the paving that lies on its grass is seen from 80 m too (the grass was drawn over it) */
     o.newTab(o.blankPlan(),true);o.aiRun([{do:'room',name:'Office',x:0,y:0,w:12000,h:18000},{do:'room',name:'Court',x:12000,y:0,w:18000,h:18000}]);{const c=o.S().objs.find(r=>r.t==='room'&&r.name==='Court');c.court=true;c.floorCol='#6f9a3c';const l=o.LIB().find(l=>l.shape==='xpatio');o.addObjs([{t:'item',id:'cpat',code:l.code,name:l.name,cat:l.cat,shape:l.shape,w:8000,d:8000,h:30,x:21000,y:9000,r:0}],false)}
     q('#v3d').click();await w(1800);await look('court',8,nr(80),at(80,.6,.5));{const T=o.T3(),g=T.renderer.getContext(),P=[];T.group.traverse(m=>{if(!m.isMesh)return;let p=m;while(p&&p.userData.id!=='cpat')p=p.parent;if(p)P.push(m)});const c=T.camera,N=c.near;at(80,.6)(c,0);c.near=nr(80);c.updateProjectionMatrix();c.updateMatrixWorld();const shot=()=>{T.renderer.render(T.scene,c);const cv=document.createElement('canvas');cv.width=W;cv.height=H;const x=cv.getContext('2d');x.drawImage(T.renderer.domElement,0,0,W,H);return x.getImageData(0,0,W,H).data},A=shot();P.forEach(m=>m.visible=false);const B=shot();P.forEach(m=>m.visible=true);let n=0;for(let k=0;k<A.length;k+=4)if(Math.abs(A[k]-B[k])+Math.abs(A[k+1]-B[k+1])+Math.abs(A[k+2]-B[k+2])>30)n++;out.paving=n;c.near=N;c.updateProjectionMatrix()}
     return out});
  add(R,'s-no-flicker','no floor, window or slab flickers while the camera turns round an eight-storey office (Building near and far, X-ray, Play, 3D and Walk; glass, a map under it and Play from far off), and the paving in a courtyard shows from 80 m',r.floors===8&&r.xr&&r.playing&&r.map===1&&r.paving>400&&['near','far','xray','play','floor','walk','glassFar','mapNear','playFar','playMid','court'].every(k=>r[k]<=150),r);
  return R}},
  /* 26 Dec 2026: the ground lies 16 mm under the ground floor, and the edge of the floor and its slab looked out under the walls as a dotted grey and white line along the foot of every building. In each column of the
     picture the first point of the building above the grass is compared with the wall just over it, from three distances. A few columns meet the upright corner of the building where a floor band crosses it; the line itself gave a third of them and more */
{id:'s-foot-line',from:'desktop',open:{sample:true},
 run:async(pg,{add})=>{const R=[];
  const r=await ev(pg,async()=>{const o=window.__osp,w=t=>new Promise(r=>setTimeout(r,t)),W=1000,H=600,out={};o.newTab(o.blankPlan(),true);o.aiRun([{do:'room',name:'Office',x:0,y:0,w:30000,h:18000},{do:'add_floor',total:4}]);document.querySelector('#vbld').click();await w(2500);
     const T=o.T3(),c=T.camera,X=T.THREE,t=new X.Vector3(T.center[0],T.cy||1,T.center[1]),pr=T.renderer.getPixelRatio(),sz=T.renderer.getSize(new X.Vector2()),N=c.near,A=c.aspect,cv=document.createElement('canvas');cv.width=W;cv.height=H;const x=cv.getContext('2d',{willReadFrequently:true});T.renderer.setPixelRatio(1);T.renderer.setSize(W,H,false);c.aspect=W/H;
     for(const d of[40,70,110]){const e=.5,a=.72;c.near=d/300;c.position.set(t.x+Math.cos(a)*Math.cos(e)*d,t.y+Math.sin(e)*d,t.z+Math.sin(a)*Math.cos(e)*d);c.up.set(0,1,0);c.lookAt(t);c.updateProjectionMatrix();c.updateMatrixWorld();T.renderer.render(T.scene,c);x.drawImage(T.renderer.domElement,0,0);const p=x.getImageData(0,0,W,H).data,at=(u,y)=>{const k=(y*W+u)*4;return[p[k],p[k+1],p[k+2]]},green=q=>q[1]>q[2]+15,sum=q=>q[0]+q[1]+q[2];let cols=0,bad=0;
       for(let u=0;u<W;u++){let y=H-1;while(y>8&&!green(at(u,y)))y--;while(y>8&&green(at(u,y)))y--;if(y<=8)continue;const wall=at(u,y-6);/* a wall, not the sky beside the building */if(wall[2]-wall[0]>14||sum(wall)>705||green(wall))continue;cols++;if(Math.abs(sum(at(u,y-1))-sum(wall))>24||Math.abs(sum(at(u,y))-sum(wall))>24&&!(at(u,y)[1]>at(u,y)[2]))bad++}
       out[d]=[cols,bad]}
     c.near=N;c.aspect=A;c.updateProjectionMatrix();T.renderer.setPixelRatio(pr);T.renderer.setSize(sz.x,sz.y,false);return out});
  add(R,'s-foot-line','a building stands on its ground without a dotted line at the foot of its walls (from 40, 70 and 110 m)',[40,70,110].every(d=>r[d][0]>150&&r[d][1]<=r[d][0]*.08),r);
  return R}},
  /* 3D: walker collisions, sun */
{id:'s-walk-tree',also:['s-walk-desk','s-sun'],from:'desktop',open:{sample:true},
 run:async(pg,{b,add})=>{const R=[],e0=()=>pg.errs.length;
  {await ev(pg,()=>{const o=window.__osp,S=o.S();const l=o.LIB().find(x=>x.shape==='tree'&&x.h>=1500);const ly=S.objs.find(q=>q.t==='item')?.layer;S.objs.push({t:'item',id:'rtree',code:l.code,name:l.name,cat:l.cat,shape:l.shape,w:l.w,d:l.d,h:l.h,x:50000,y:50000,r:0,layer:ly,site:true});
     const d=o.LIB().find(x=>x.code==='WS1470')||o.LIB().find(x=>/^WS/.test(x.code));S.objs.push({t:'item',id:'rdesk',code:d.code,name:d.name,cat:d.cat,shape:d.shape,w:d.w,d:d.d,h:d.h||730,x:60000,y:50000,r:0,layer:ly})});
   await to3D(pg);const r=await ev(pg,()=>{const o=window.__osp;o.WALK.collide=true;const t=p=>o.walkResolve(p.slice()).map(Math.round);return {canopy:t([51000,50000]),trunk:t([50050,50000]),desk:t([60000,50000])}});
   add(R,'s-walk-tree','walker passes under a tree canopy, stops at the trunk',r.canopy[0]===51000&&r.canopy[1]===50000&&r.trunk[0]!==50050,r);add(R,'s-walk-desk','walker is pushed out of a desk',r.desk[0]!==60000||r.desk[1]!==50000,r);
   const s=await ev(pg,()=>{const o=window.__osp;const p=o.sunPos(1.35,o.dayOfYear(5,21),12);const SUN=o.SUN();SUN.on=true;o.applySun();SUN.on=false;o.applySun();return {el:p&&(p.el??p[1]??p.elevation)}});
   add(R,'s-sun','sun study: noon elevation positive and apply runs clean',s.el>0&&e0()===0,s);await to2D(pg)}
  return R}},
  /* 10 Dec 2026: a facade and a roof for the whole building. Chosen by the AI's building command or in the Floors panel; the Building view then has
     the facade's textured skin and the pitched roof; the default (plain render, flat roof) adds neither */
{id:'s-facade-roof',from:'desktop',open:{sample:true},
 run:async(pg,{b,add})=>{const R=[],e0=()=>pg.errs.length;
  {const r=await ev(pg,async()=>{const o=window.__osp,w=t=>new Promise(r=>setTimeout(r,t)),q=s=>document.querySelector(s);
     const count=()=>{let tex=0,roof=0;o.T3().group.traverse(m=>{if(!m.isMesh)return;if(m.material&&m.material.map)tex++;if(m.geometry&&m.geometry.type==='BufferGeometry'&&m.geometry.attributes.uv&&m.material&&m.material.map)roof++});return {tex,roof}};
     const b0=JSON.stringify([o.S().bld&&o.S().bld.facade,o.S().bld&&o.S().bld.roof]);q('#vbld').click();await w(1200);const plain=count();q('#v2d').click();await w(200);
     o.aiRun([{do:'building',facade:'brick',roof:'tile',pitch:25}]);const set=[o.S().bld.facade,o.S().bld.roof,o.S().bld.pitch].join();q('#vbld').click();await w(1500);let brick=count();/* on a busy machine it takes longer to be drawn */for(let i=0;i<30&&!brick.tex;i++){await w(500);brick=count()}
     /* the panel's own controls */q('#tab-bld').click();await w(150);const fs=q('[data-bs=facade]'),rs=q('[data-bs=roof]'),panel=!!fs&&!!rs&&fs.value==='brick'&&rs.value==='tile'&&!!q('[data-bk=pitch]')&&fs.options.length===18&&rs.options.length===8;
     /* the facade's own sliders (12 Dec 2026): brick has one, and moving it is kept in the plan as one undo step */const sl=q('[data-fo="brick.sc"]'),p0=o.past();if(sl){sl.value=150;sl.dispatchEvent(new Event('input',{bubbles:true}));sl.dispatchEvent(new Event('change',{bubbles:true}))}await w(300);const slid={has:!!sl,v:((o.S().bld.facadeOpt||{}).brick||{}).sc,steps:o.past()-p0,shown:(q('[data-fo="brick.sc"]')||{parentNode:{querySelector:()=>({textContent:''})}}).parentNode.querySelector('output').textContent};
     /* the slider redrew the panel: the lists are looked up afresh */{const f2=q('[data-bs=facade]');if(f2){f2.value='glass';f2.dispatchEvent(new Event('change',{bubbles:true}))}}await w(100);if(q('[data-bs=roof]')){const r2=q('[data-bs=roof]');r2.value='flat0';r2.dispatchEvent(new Event('change',{bubbles:true}))}await w(1500);const glass=count(),set2=[o.S().bld.facade,o.S().bld.roof,o.S().bld.pitch].join();
     /* windows and colour on a solid facade (11 Dec 2026): by the AI's command a brick wall gets punched windows (see-through pictures of a bay, just proud of the skin) and a colour; the panel then has Windows buttons, colour swatches and the window sliders, and a swatch is one undo step */
     const wins=()=>{let n=0;o.T3().group.traverse(m=>{if(m.isMesh&&m.material&&m.material.alphaTest>0&&m.material.map)n++});return n};
     o.aiRun([{do:'building',facade:'brick',roof:'flat',facade_options:{brick:{win:1,ww:1200,wh:1500,ws:3000,col:4}}}]);/* the command by itself does not redraw an open Building view: leave it and come back, as the earlier steps do */q('#v2d').click();await w(200);q('#vbld').click();await w(1500);const fo=JSON.stringify(o.S().bld.facadeOpt.brick),nw=wins();q('#tab-bld').click();await w(200);
     const ui={seg:document.querySelectorAll('#p-bld [data-bb=facset][data-k=win]').length,sw:document.querySelectorAll('#p-bld [data-bb=facset][data-k=col]').length,ww:!!q('[data-fo="brick.ww"]')},p1=o.past();q('#p-bld [data-bb=facset][data-k=col][data-v="7"]').click();await w(300);const sw={v:o.S().bld.facadeOpt.brick.col,steps:o.past()-p1};
     q('#p-bld [data-bb=facset][data-k=win][data-v="0"]').click();await w(1200);const off={n:wins(),ww:!!q('[data-fo="brick.ww"]')};const win={fo,nw,ui,sw,off};
     /* back to how it was */delete o.S().bld.facade;delete o.S().bld.roof;delete o.S().bld.pitch;q('#v2d').click();await w(200);delete o.S().bld.facadeOpt;return {b0,plain,set,brick,panel,glass,set2,slid,win}});
   add(R,'s-facade-roof','Facade and roof: the default building has no facade skin; brick with a tiled roof at 25° (by the AI command) puts a textured skin and a pitched roof on the Building view; the Floors panel lists eighteen facades and eight roofs, and changing them there redraws the building; a facade has sliders of its own (brick size), kept in the plan as one undo step; a solid facade takes punched windows and a colour (by the AI command, or by the Windows buttons and colour swatches in the panel), and turning windows off removes them',
     r.plain.tex===0&&r.set==='brick,tile,25'&&r.slid.has&&r.slid.v===150&&r.slid.steps===1&&/150/.test(r.slid.shown)&&r.brick.tex>=4&&r.brick.roof>=1&&r.panel&&r.set2==='glass,flat0,'&&r.glass.tex>=4&&r.glass.roof===0&&/"win":1/.test(r.win.fo)&&/"col":4/.test(r.win.fo)&&r.win.nw>=4&&r.win.ui.seg===3&&r.win.ui.sw===22&&r.win.ui.ww&&r.win.sw.v===7&&r.win.sw.steps===1&&r.win.off.n===0&&!r.win.off.ww,r)}
  return R}},
  /* 10 Dec 2026: floors of different sizes. In the Building view Push/Pull on a storey's side moves that side of the floor: the floor becomes its own layout and grows; a typed
     distance sets it exactly; Undo takes it back. A floor can have its own facade, the stepped-back roof gets a terrace edge, and each floor's card shows its GFA */
{id:'s-floor-faces',from:'desktop',open:{sample:true},
 run:async(pg,{b,add})=>{const R=[],e0=()=>pg.errs.length;
  {await ev(pg,async()=>{const o=window.__osp;o.newTab(o.blankPlan());o.aiRun([{do:'room',name:'Hall',x:0,y:0,w:30000,h:18000},{do:'add_floor',count:2}]);document.querySelector('#vbld').click();await new Promise(r=>setTimeout(r,1500))});
   await pg.click('.dock [data-tool="su-push"]');await pg.waitForTimeout(150);
   const f=await ev(pg,()=>{const o=window.__osp,T=o.T3(),THREE=T.THREE,pk=T.bldPick[1],B=pk.B,s=0.001,r=document.querySelector('#v3c').getBoundingClientRect();
     for(const [x,z,nx,nz] of [[B.x0-200,(B.y0+B.y1)/2,-1,0],[B.x1+200,(B.y0+B.y1)/2,1,0],[(B.x0+B.x1)/2,B.y0-200,0,-1],[(B.x0+B.x1)/2,B.y1+200,0,1]]){const p=new THREE.Vector3(x*s,pk.y*s,z*s),q=p.clone().project(T.camera),rc=new THREE.Raycaster();rc.setFromCamera(new THREE.Vector2(q.x,q.y),T.camera);const h=rc.intersectObjects(T.bldPick.map(b=>b.mesh),false)[0];
       if(!(h&&h.object===pk.mesh&&Math.abs(h.face.normal.x-nx)<0.1&&Math.abs(h.face.normal.z-nz)<0.1))continue;const el=document.elementFromPoint(r.left+(q.x+1)/2*r.width,r.top+(1-q.y)/2*r.height);if(!el||el.id!=='v3c')continue;const q2=p.clone().add(new THREE.Vector3(nx,0,nz)).project(T.camera);return {sx:r.left+(q.x+1)/2*r.width,sy:r.top+(1-q.y)/2*r.height,dx:(q2.x-q.x)*r.width/2,dy:-(q2.y-q.y)*r.height/2,n:[nx,nz]}}return null});
   const size=()=>ev(pg,()=>{const o=window.__osp,b=o.S().bld,r=o.S().objs.find(x=>x.t==='room'),xs=r.pts.map(p=>p[0]),ys=r.pts.map(p=>p[1]);return {active:b.levels.findIndex(l=>l.id===b.active),uniq:b.levels.map(l=>!!l.unique).join(),w:Math.max(...xs)-Math.min(...xs),d:Math.max(...ys)-Math.min(...ys)}});
   const r={face:!!f};if(f){const L=Math.hypot(f.dx,f.dy),ux=f.dx/L,uy=f.dy/L;await pg.mouse.move(f.sx,f.sy);await pg.mouse.down();for(let i=1;i<=8;i++){await pg.mouse.move(f.sx+ux*L*3*i/8,f.sy+uy*L*3*i/8);await pg.waitForTimeout(30)}await pg.mouse.up();await pg.waitForTimeout(600);r.pulled=await size();
     await pg.keyboard.type('5000');await pg.keyboard.press('Enter');await pg.waitForTimeout(500);r.typed=await size();
     r.more=await ev(pg,async()=>{const o=window.__osp,q=s=>document.querySelector(s),w=t=>new Promise(r=>setTimeout(r,t));o.aiRun([{do:'floor',floor:'L2',facade:'timber'},{do:'building',terrace:'rail'}]);q('#v2d').click();await w(200);q('#vbld').click();await w(1400);let tex=0;o.T3().group.traverse(m=>{if(m.isMesh&&m.material&&m.material.map)tex++});q('#tab-bld').click();await w(150);
       return {tex,gfa:[...document.querySelectorAll('.lvl-h .muted')].map(e=>(e.textContent.match(/GFA ([\d,]+)/)||[])[1]).join('|'),lf:document.querySelectorAll('[data-lf]').length,terr:!!q('[data-bs=terrace]')&&q('[data-bs=terrace]').value}});
     await pg.click('#b-undo');await pg.waitForTimeout(300)}
   const long=f&&f.n[0]?'w':'d',base=long==='w'?30000:18000;
   add(R,'s-floor-faces','Floors of different sizes: Push/Pull on a storey\'s side in the Building view opens that floor, makes it its own layout and moves that side out; a typed 5000 sets it exactly 5 m out; a floor takes its own facade; the roof left showing gets its terrace edge; each floor\'s card shows its GFA',
     r.face&&r.pulled.active===1&&r.pulled.uniq==='false,true,false'&&r.pulled[long]>base+1000&&r.typed[long]===base+5000&&r.more.tex>=4&&r.more.lf===3&&r.more.terr==='rail'&&/^5\d\d\|6\d\d\|5\d\d$/.test(r.more.gfa),{f,...r})}
  /* tidy: the value chip the pull left on screen goes too, or it sits over the plan for the checks that follow */await ev(pg,async()=>{const o=window.__osp,c0=window.confirm;{const c=document.querySelector('#su-chip');if(c)c.hidden=true;if(document.activeElement&&document.activeElement!==document.body)document.activeElement.blur()}document.querySelector('#v2d').click();document.querySelector('.dock [data-tool="select"]')&&document.querySelector('.dock [data-tool="select"]').click();window.confirm=()=>true;try{for(const t of o.tabsRaw().slice(1))o.closeTab(t)}finally{window.confirm=c0}await new Promise(r=>setTimeout(r,200))});
  return R}},
  /* north setting: widget, Building field, Sun bar, sun vector, save/load */
{id:'s-north',from:'desktop',open:{sample:true},
 run:async(pg,{b,add})=>{const R=[],e0=()=>pg.errs.length;
  {await to2D(pg);const r=await ev(pg,async()=>{const o=window.__osp;o.setNorth(90);const w=document.querySelector('#north');const widget=w.style.getPropertyValue('--n');document.querySelector('[data-tab=bld]').click();await new Promise(r=>setTimeout(r,80));const bld=document.querySelector('#bld-north').value;const sun=document.querySelector('#sun-north').value;
     const v90=o.sunVec(180,45).map(x=>+x.toFixed(2));o.setNorth(0);const v0=o.sunVec(180,45).map(x=>+x.toFixed(2));o.setNorth(90);
     const j=o.planJSON();const saved=JSON.parse(j).north;o.openPlanText(j,'north-rt');await new Promise(r=>setTimeout(r,200));const reloaded=o.S().north;const png=o.northSVG(0,0,500,90);o.setNorth(0);
     return {widget,bld,sun,sunMoves:JSON.stringify(v90)!==JSON.stringify(v0),saved,reloaded,png:/rotate\(90\)/.test(png)&&/>N</.test(png),visible:getComputedStyle(w).display!=='none'}});
   add(R,'s-north','north: widget, Building field and Sun bar agree, sun vector follows, saved and reloaded, PNG arrow drawn',r.widget==='90deg'&&r.bld==='90'&&r.sun==='90'&&r.sunMoves&&r.saved===90&&r.reloaded===90&&r.png&&r.visible,r)}
  return R}},
  /* north in 3D: the widget stays visible and turns with the camera; DXF carries a NORTH layer */
{id:'s-north-3d',also:['s-north-3d-set'],from:'desktop',open:{sample:true},
 run:async(pg,{b,add})=>{const R=[],e0=()=>pg.errs.length;
  {await to3D(pg);await pg.waitForTimeout(400);const r=await ev(pg,async()=>{const o=window.__osp;o.setNorth(30);await new Promise(r=>setTimeout(r,250));const w=document.querySelector('#north');const vis=getComputedStyle(w).display!=='none';const n1=w.style.getPropertyValue('--n');
     const T=o.T3();T.controls.target.set(0,0,0);T.camera.position.set(8000,6000,-9000);T.camera.lookAt(0,0,0);T.controls.update();T.controls.dispatchEvent({type:'change'});await new Promise(r=>setTimeout(r,250));const n2=w.style.getPropertyValue('--n');
     const dxf=o.exportDXF()||'';o.setNorth(0);
     return {vis,n1,n2,turned:n1!==n2,layer:(dxf.match(/\nNORTH\n/g)||[]).length>=3}});
   add(R,'s-north-3d','north: 3D widget visible, turns with the camera, DXF has a NORTH layer',r.vis&&r.turned&&r.layer,r);
   /* north set in 3D: a quarter-turn mouse drag round the arrow turns north ~90°, one undo puts it back */
   {const T3o=await ev(pg,()=>{const T=window.__osp.T3();T.camera.position.set(6000,9000,7000);T.controls.update();T.controls.dispatchEvent({type:'change'});return 1});await pg.waitForTimeout(200);
    const c=await ev(pg,()=>{const w=document.querySelector('#north'),r=w.getBoundingClientRect();return [r.left+r.width/2,r.top+r.height/2,r.width/2,w.contains(document.elementFromPoint(r.left+r.width/2,r.top+6))]});
    const p0=await ev(pg,()=>window.__osp.past());await pg.mouse.move(c[0],c[1]-c[2]+5);await pg.mouse.down();for(let i=1;i<=12;i++){const a=(Math.PI/2)*i/12;await pg.mouse.move(c[0]+Math.sin(a)*(c[2]-5),c[1]-Math.cos(a)*(c[2]-5))}await pg.mouse.up();await pg.waitForTimeout(150);
    const r2=await ev(pg,async()=>{const o=window.__osp,n=o.S().north,p=o.past();o.undo();await new Promise(r=>setTimeout(r,100));return {n,steps:p,back:o.S().north}});
    add(R,'s-north-3d-set','north: in 3D the arrow can be dragged to set north, and undo puts it back',c[3]&&r2.n>=75&&r2.n<=105&&r2.back===0&&r2.steps===p0+1,{reachable:c[3],...r2,p0})}
   await to2D(pg)}
  return R}},
];
