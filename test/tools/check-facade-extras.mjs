/* Check the facade's recessed ground-floor walkway (walk, wd) and arched window heads (arch), 11 Dec 2026.
   12 Dec 2026: the walkway is a shophouse's five-foot way: broad piers on the building line, a solid shopfront behind, nothing seen through it.
     SB_OUT=$PWD/out node build.js && node test/tools/check-facade-extras.mjs [dev build .html]
   One line per assertion; exit 0 when all pass, 1 otherwise. */
import fs from 'fs';import path from 'path';import {createRequire} from 'module';
const here=path.resolve(path.dirname(new URL(import.meta.url).pathname),'../..'),req=createRequire(path.join(process.env.SB_TOOLS||(fs.existsSync(path.join(here,'node_modules'))?path.join(here,'node_modules'):'/home/user/storeybook/node_modules'),'x.js')),{chromium}=req('playwright');
const outDir=process.env.SB_OUT||path.join(here,'out'),app=process.argv[2]||process.env.SB_APP||path.join(outDir,fs.readdirSync(outDir).find(f=>/^StoreyBook v[\d.]+\.html$/.test(f)));
/* mesh counts of the default scene below on the code before walk and arch were added (measured 11 Dec 2026): any change means a building that does not use them now looks different */
const BEFORE={bld:128,d3:57};
/* the same for a five-unit shophouse row with the walkway off (measured 12 Dec 2026 on the code before the five-foot way's piers and shopfronts) */
const ROW={bld:154,d3:67},rowCmds=walk=>[{do:'plan',name:'Row'},{do:'building',ceiling:3200,void:600,slab:200,parapet:0,facade:'colonial',roof:'tilegable',facade_options:{colonial:{win:1,arch:1,walk,sp:5000,ws:2500}}},{do:'add_floor',total:3},...[0,1,2,3,4].map(i=>({do:'room',name:'Shop '+(i+1),x:i*5000,y:0,w:5000,h:16000})),{do:'door',x:7500,y:16000,width:1200}];
let bad=0;const ok=(c,msg)=>{console.log((c?'PASS ':'FAIL ')+msg);if(!c)bad++};
const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']});
const open=async()=>{const pg=await(await b.newContext({viewport:{width:1400,height:900}})).newPage();const errs=[];pg.on('pageerror',e=>errs.push(e.message));await pg.goto('file://'+app+'#osp-debug');await pg.waitForFunction(()=>window.__osp&&window.__osp.S&&window.__osp.facWinPic);await pg.waitForTimeout(600);pg.errs=errs;return pg};
const meshes=pg=>pg.evaluate(()=>{let n=0;window.__osp.T3().scene.traverse(o=>{if(o.isMesh)n++});return n});
try{
  /* 1. a building with defaults draws exactly what it drew before */
  {const pg=await open();const r=await pg.evaluate(c=>window.__osp.aiRun(c).err,[{do:'plan',name:'B'},{do:'building',ceiling:2800,void:900,slab:250,parapet:1000,facade:'colonial',facade_options:{colonial:{win:1},brick:{win:1}}},{do:'add_floor',total:3},{do:'room',name:'A',x:0,y:0,w:20000,h:12000},{do:'room',name:'B',x:20000,y:0,w:8000,h:12000,facade:'brick'},{do:'door',x:4000,y:12000}]);
    await pg.click('#vbld');await pg.waitForTimeout(2000);const nb=await meshes(pg);await pg.click('#v3d');await pg.waitForTimeout(1500);const n3=await meshes(pg);
    ok(!r.length&&nb===BEFORE.bld&&n3===BEFORE.d3,`a building with default options has the same mesh count as before (Building ${nb}/${BEFORE.bld}, 3D ${n3}/${BEFORE.d3})`);await pg.close()}
  /* 1b. a shophouse row without the walkway draws exactly what it drew before */
  {const pg=await open();const r=await pg.evaluate(c=>window.__osp.aiRun(c).err,rowCmds(0));await pg.click('#vbld');await pg.waitForTimeout(2000);const nb=await meshes(pg);await pg.click('#v3d');await pg.waitForTimeout(1500);const n3=await meshes(pg);
    ok(!r.length&&nb===ROW.bld&&n3===ROW.d3,`a shophouse row without the walkway has the same mesh count as before (Building ${nb}/${ROW.bld}, 3D ${n3}/${ROW.d3})`);await pg.close()}
  /* 2. colonial with walk 1 and arch 1 */
  const pg=await open();const W=20000,D=12000,off=170;
  const err=await pg.evaluate(c=>window.__osp.aiRun(c).err,[{do:'plan',name:'Walk'},{do:'building',ceiling:3000,void:800,slab:250,parapet:900,facade:'colonial',facade_options:{colonial:{win:1,arch:1,walk:1}}},{do:'add_floor',total:3},{do:'room',name:'Hall',x:0,y:0,w:W,h:D},{do:'floor',floor:'L1',unique:true},{do:'go_floor',floor:'L1'},{do:'room',name:'Shop',x:0,y:0,w:W,h:D},{do:'door',x:6000,y:D,width:1800}]);
  ok(!err.length,'the commands ran without errors '+JSON.stringify(err));
  const st=await pg.evaluate(()=>{const o=window.__osp.S().bld.facadeOpt.colonial;return{walk:o.walk,arch:o.arch,wd:window.__osp.facOpt('colonial','wd')}});
  ok(st.walk===1&&st.arch===1&&st.wd===1500,`options stored: walk ${st.walk}, arch ${st.arch}, depth ${st.wd} mm (standard 1500)`);
  await pg.click('#vbld');await pg.waitForTimeout(2200);
  /* distances are measured from the floor's outline (its plate), + outside, - inside */
  const g=await pg.evaluate(()=>{const T=window.__osp.T3(),s=1000,plate=window.__osp.floorPlate()[0];
    const sd=(x,y)=>{let m=1e9,inside=false;plate.forEach((a,i)=>{const c=plate[(i+1)%plate.length],dx=c[0]-a[0],dy=c[1]-a[1],t=Math.max(0,Math.min(1,((x-a[0])*dx+(y-a[1])*dy)/(dx*dx+dy*dy)));m=Math.min(m,Math.hypot(x-a[0]-t*dx,y-a[1]-t*dy));if((a[1]>y)!==(c[1]>y)&&x<a[0]+(y-a[1])*dx/dy)inside=!inside});return Math.round(inside?-m:m)};
    const grp=T.group.children.filter(c=>c.isGroup&&c.children.length>10).sort((a,b)=>Math.abs(a.position.y)-Math.abs(b.position.y)),g0=grp[0],g1=grp.find(x=>x.position.y>1);
    const cols=g0.children.filter(o=>o.isMesh&&o.geometry.type==='CylinderGeometry').map(o=>sd(o.position.x*s,o.position.z*s));
    const piers=g0.children.filter(o=>o.isMesh&&o.userData.pier).map(o=>{const P=o.geometry.parameters;return{w:Math.round(P.width*s),d:Math.round(P.depth*s),h:Math.round(P.height*s),face:sd(o.position.x*s,o.position.z*s)+Math.round(P.depth*s/2)}}),shops=g0.children.filter(o=>o.isMesh&&o.userData.shop&&o.visible).map(o=>{o.geometry.computeBoundingBox();const v=o.geometry.boundingBox.getCenter(new window.THREE.Vector3());o.updateMatrixWorld(true);o.localToWorld(v);g0.worldToLocal(v);return sd(v.x*s,v.z*s)}),arches=g0.children.filter(o=>o.isMesh&&o.userData.walkArch).length;
    /* each skin: how far its middle is from the outline, and the heights it spans */
    const skins=gg=>gg.children.filter(o=>o.isMesh&&o.geometry.type==='ShapeGeometry'&&Math.abs(Math.cos(o.rotation.x))>0.99&&o.material&&!o.material.alphaTest).map(o=>{o.geometry.computeBoundingBox();const bb=o.geometry.boundingBox,v=bb.min.clone().add(bb.max).multiplyScalar(0.5);o.updateMatrixWorld(true);o.localToWorld(v);return{d:sd(v.x*s,v.z*s),y0:Math.round((o.position.y+bb.min.y)*s),y1:Math.round((o.position.y+bb.max.y)*s)}}).filter(k=>Math.abs(k.d)<3000);
    const doors=[];T.group.traverse(o=>{if(o.isGroup&&o.userData.id){const it=window.__osp.byId(o.userData.id);if(it&&it.t==='item'&&Math.abs(it.x-6000)<300&&Math.abs(it.y-12000)<300)doors.push(sd(o.position.x*s,o.position.z*s))}});
    return{cols,piers,shops,arches,s0:skins(g0),s1:g1?skins(g1):[],doors}});
  ok(g.piers.length>=8&&g.piers.every(q=>q.w>=450&&q.d>=450&&Math.abs(q.face-off)<=5),`ground floor: ${g.piers.length} masonry piers, all at least 450 mm wide (${[...new Set(g.piers.map(q=>q.w+'x'+q.d))].join(', ')} mm), their faces flush with the skin above at +${off} (${[...new Set(g.piers.map(q=>q.face))].join(', ')})`);
  ok(!g.cols.length&&g.piers.every(q=>q.h>2500),`ground floor: no thin round posts (${g.cols.length}); the piers run up to the beam under the floor above (${[...new Set(g.piers.map(q=>q.h))].join(', ')} mm)`);
  ok(g.arches>=4,`arched openings: an arched band between the piers on each side (${g.arches})`);
  ok(g.shops.length>=8&&g.shops.every(d=>Math.abs(d-(off-1500+14))<=3),`the shopfront: ${g.shops.length} door and shop window pictures on the set-back wall (${[...new Set(g.shops)].join(', ')} mm from the outline, wanted ${off-1500+14})`);
  ok(!g.cols.some(d=>d>1000)&&!g.piers.some(q=>q.face>off+5),'ground floor: no verandah columns outside the wall line');
  const rec=g.s0.filter(k=>Math.abs(k.d-(off-1500))<=2&&k.y1-k.y0>2500),line=g.s0.filter(k=>Math.abs(k.d-off)<=2),up=g.s1.filter(k=>Math.abs(k.d-off)<=2);
  ok(rec.length>=4&&line.length>=4&&line.every(k=>k.y0>2500)&&!g.s0.some(k=>Math.abs(k.d-off)<=2&&k.y0<2500),`ground floor: the skin on every side sits ${rec.length?off-rec[0].d:'?'} mm behind the building line (wanted 1500), only the floor edge above stays on the line (from ${line.length?line[0].y0:'?'} mm up)`);
  ok(up.length>=4&&up.every(k=>k.y0<0),'upper floor: its skin is on the building line, full height');
  ok(g.doors.length&&g.doors.every(d=>Math.abs(d+1500)<=80),`the door in the front wall is drawn in the set-back wall (${g.doors.join(',')} mm from the outline, wanted about -1500)`);
  /* from the street, nothing is seen through the ground floor: every look in, at any height up to the beam, stops at a pier or at the shopfront wall (not counting the plan's own doorway, nor the side walkways at the corners) */
  {const r=await pg.evaluate(([D,W])=>{const THREE=window.THREE,T=window.__osp.T3(),s=0.001,grp=T.group.children.filter(c=>c.isGroup&&c.children.length>10).sort((a,b)=>Math.abs(a.position.y)-Math.abs(b.position.y))[0],ms=[];
      T.scene.updateMatrixWorld(true);T.group.traverseVisible(o=>{if(o.isMesh&&o.material&&!o.material.alphaTest&&!(o.material.transparent&&o.material.opacity<0.95))ms.push(o)});
      const rc=new THREE.Raycaster(),bad=[];let n=0;/* between the corners: past them a look runs down the walkway along the side, as it should */for(let x=1800;x<=W-1800;x+=400){if(Math.abs(x-6000)<1100)continue;for(const h of [300,1200,2100,2900]){const o=grp.localToWorld(new THREE.Vector3(x*s,h*s,(D+6000)*s)),t=grp.localToWorld(new THREE.Vector3(x*s,h*s,(D-1)*s));rc.set(o,t.sub(o).normalize());const hits=[];ms.forEach(m=>THREE.Mesh.prototype.raycast.call(m,rc,hits));hits.sort((a,b)=>a.distance-b.distance);n++;
        const f=hits[0];if(!f){bad.push([x,h,'nothing']);continue}const p=grp.worldToLocal(f.point.clone()),d=Math.round(p.z/s-D);if(d<-1550)bad.push([x,h,d])}}return{n,bad}},[12000,20000]);
    ok(r.n>100&&!r.bad.length,`from the street nothing is seen through the ground floor: ${r.n-r.bad.length} of ${r.n} looks in stop at a pier or the shopfront wall `+JSON.stringify(r.bad.slice(0,4)))}
  /* 3D view: the doors are added after the skin, and still move back */
  await pg.click('#v3d');await pg.waitForTimeout(1500);
  const d3=await pg.evaluate(D=>{const T=window.__osp.T3(),r=[];let hid=0;T.group.traverse(o=>{if(o.isGroup&&o.userData.id){const it=window.__osp.byId(o.userData.id);if(it&&it.t==='item'&&Math.abs(it.x-6000)<300&&Math.abs(it.y-D)<300)r.push(Math.round(o.position.z*1000))}});T.group.children.forEach(o=>{if(o.isMesh&&!o.visible)hid++});return{r,hid}},D);
  ok(d3.r.some(z=>Math.abs(z-(D-1500))<5)&&d3.hid>=4,`3D view: the door is drawn back (at ${d3.r.join(',')}) and the outside walls on the building line are left out (${d3.hid})`);
  await pg.click('#vbld');await pg.waitForTimeout(1200);
  /* arched windows: a different picture */
  const pics=await pg.evaluate(()=>[window.__osp.facWinPic(0),window.__osp.facWinPic(1),window.__osp.facWinPic(0,1),window.__osp.facWinPic(1,1)]);
  ok(pics[0]!==pics[1]&&pics[2]!==pics[3],'the window picture differs between square and arched heads (with and without shutters)');
  /* the panel */
  await pg.evaluate(()=>window.__osp.showBldPanel());await pg.waitForTimeout(500);
  const vis=sel=>pg.evaluate(sel=>{const e=document.querySelector(sel);if(!e)return null;const l=e.closest('.fo-rg')||e;return getComputedStyle(l).display!=='none'&&l.getBoundingClientRect().height>0},sel);
  ok(await vis('#p-bld button[data-kind="colonial"][data-k="walk"][data-v="1"]')&&await vis('#p-bld button[data-kind="colonial"][data-k="arch"][data-v="1"]'),'panel: Walkway (None, Ground floor) and Window heads (Square, Arched) buttons are shown');
  ok(await vis('#p-bld input[data-fo="colonial.wd"]')===true,'panel: the walkway depth slider shows when the walkway is on');
  const past=()=>pg.evaluate(()=>window.__osp.past());
  let p0=await past();await pg.click('#p-bld button[data-kind="colonial"][data-k="walk"][data-v="0"]');await pg.waitForTimeout(400);
  ok(await pg.evaluate(()=>window.__osp.facOpt('colonial','walk'))===0&&await past()===p0+1,'panel: None turns the walkway off in one undo step');
  ok(await vis('#p-bld input[data-fo="colonial.wd"]')===false,'panel: the walkway depth slider is hidden when the walkway is off');
  await pg.evaluate(()=>window.__osp.undo());await pg.waitForTimeout(400);
  ok(await pg.evaluate(()=>window.__osp.facOpt('colonial','walk'))===1,'undo brings the walkway back');
  p0=await past();await pg.evaluate(()=>{const e=document.querySelector('#p-bld input[data-fo="colonial.wd"]');[1800,2100,2400].forEach(v=>{e.value=v;e.dispatchEvent(new Event('input',{bubbles:true}))});e.dispatchEvent(new Event('change',{bubbles:true}))});await pg.waitForTimeout(400);
  ok(await pg.evaluate(()=>window.__osp.facOpt('colonial','wd'))===2400&&await past()===p0+1,'panel: dragging the depth slider is one undo step');
  await pg.evaluate(()=>window.__osp.undo());await pg.waitForTimeout(300);
  ok(await pg.evaluate(()=>window.__osp.facOpt('colonial','wd'))===1500,'undo puts the depth back to 1500');
  await pg.evaluate(()=>window.__osp.showBldPanel());p0=await past();await pg.click('#p-bld button[data-kind="colonial"][data-k="arch"][data-v="0"]');await pg.waitForTimeout(300);
  ok(await pg.evaluate(()=>window.__osp.facOpt('colonial','arch'))===0&&await past()===p0+1,'panel: Square is one undo step');
  await pg.click('#p-bld button[data-kind="colonial"][data-k="win"][data-v="2"]');await pg.waitForTimeout(300);
  ok(await vis('#p-bld button[data-kind="colonial"][data-k="arch"][data-v="1"]')===false,'panel: window heads are hidden for ribbon windows');
  ok(!pg.errs.length,'no page errors '+JSON.stringify(pg.errs.slice(0,3)));
}catch(e){ok(false,'check crashed: '+e.message)}
await b.close();process.exit(bad?1:0);
