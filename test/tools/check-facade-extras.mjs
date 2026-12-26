/* Check the facade's recessed ground-floor walkway (walk, wd) and arched window heads (arch), 11 Dec 2026.
   12 Dec 2026: the walkway is a shophouse's five-foot way: broad piers on the building line, a solid shopfront behind, nothing seen through it.
   12 Dec 2026: the walkway on chosen sides (wside): the front-finding rule, front only, a plan saved before sides existed, the panel's toggles, closed corners, the AI's walk_sides.
     SB_OUT=$PWD/out node build.js && node test/tools/check-facade-extras.mjs [dev build .html]      (SB_PHONE=1: on an emulated phone)
   One line per assertion; exit 0 when all pass, 1 otherwise. */
import {fileURLToPath} from 'node:url';import fs from 'fs';import path from 'path';import {createRequire} from 'module';
const here=path.resolve(path.dirname(fileURLToPath(new URL(import.meta.url))),'../..'),req=createRequire(path.join(process.env.SB_TOOLS||(fs.existsSync(path.join(here,'node_modules'))?path.join(here,'node_modules'):'/home/user/storeybook/node_modules'),'x.js')),{chromium}=req('playwright');
const outDir=process.env.SB_OUT||path.join(here,'out'),app=process.argv[2]||process.env.SB_APP||path.join(outDir,fs.readdirSync(outDir).find(f=>/^StoreyBook v[\d.]+\.html$/.test(f)));
/* mesh counts of the default scene below on the code before walk and arch were added (measured 11 Dec 2026): any change means a building that does not use them now looks different */
const BEFORE={bld:128,d3:57};
/* the same for a five-unit shophouse row with the walkway off (measured 12 Dec 2026 on the code before the five-foot way's piers and shopfronts) */
const ROW={bld:154,d3:67},rowCmds=walk=>[{do:'plan',name:'Row'},{do:'building',ceiling:3200,void:600,slab:200,parapet:0,facade:'colonial',roof:'tilegable',facade_options:{colonial:{win:1,arch:1,walk,sp:5000,ws:2500}}},{do:'add_floor',total:3},...[0,1,2,3,4].map(i=>({do:'room',name:'Shop '+(i+1),x:i*5000,y:0,w:5000,h:16000})),{do:'door',x:7500,y:16000,width:1200}];
/* a plan saved before the walkway's sides existed (walk on, no wside): mesh counts measured 12 Dec 2026 on the code just before sides were added. walk2: the plan of part 2 below; row: rowCmds(1) */
const OLD={walk2:{bld:170,d3:117},row:{bld:200,d3:113}};
/* 22 Dec 2026, two changes on purpose, and nothing else (the same plans without their door count 116, 140 and 142 before and after): a door in an outside wall of the shared layout
   is drawn on the ground floor only, 4 pieces less on each of the two upper floors, and a door behind the walkway is drawn shut, 1 piece more */
const UP=2*4,SHUT=1;BEFORE.bld-=UP;ROW.bld-=UP;OLD.walk2.bld+=SHUT;OLD.walk2.d3+=SHUT;OLD.row.bld+=SHUT-UP;OLD.row.d3+=SHUT;
let bad=0;const ok=(c,msg)=>{console.log((c?'PASS ':'FAIL ')+msg);if(!c)bad++};const PHONE=!!process.env.SB_PHONE;
const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']});
const open=async()=>{const pg=await(await b.newContext(PHONE?{viewport:{width:390,height:844},deviceScaleFactor:2,isMobile:true,hasTouch:true}:{viewport:{width:1400,height:900}})).newPage();const errs=[];pg.on('pageerror',e=>errs.push(e.message));await pg.goto('file://'+app+'#osp-debug');await pg.waitForFunction(()=>window.__osp&&window.__osp.S&&window.__osp.facWinPic);await pg.waitForTimeout(600);pg.errs=errs;return pg};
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
  /* drawn as a plan saved before the walkway's sides existed: walk on, no sides stored, so every side has it */
  ok(await pg.evaluate(()=>{const o=window.__osp.S().bld.facadeOpt.colonial,w=o.wside;delete o.wside;return w})===1,'the AI switching the walkway on with no sides given stores the front only (wside 1); removed here to stand for an old plan');
  const st=await pg.evaluate(()=>{const o=window.__osp.S().bld.facadeOpt.colonial;return{walk:o.walk,arch:o.arch,wd:window.__osp.facOpt('colonial','wd')}});
  ok(st.walk===1&&st.arch===1&&st.wd===1500,`options stored: walk ${st.walk}, arch ${st.arch}, depth ${st.wd} mm (standard 1500)`);
  await pg.click('#vbld');await pg.waitForTimeout(2200);const oldB=await meshes(pg);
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
  await pg.click('#v3d');await pg.waitForTimeout(1500);{const n3=await meshes(pg);ok(oldB===OLD.walk2.bld&&n3===OLD.walk2.d3,`an old plan (walk on, no sides stored) has the same mesh count as before sides were added (Building ${oldB}/${OLD.walk2.bld}, 3D ${n3}/${OLD.walk2.d3})`)}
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
  await pg.close();
  await sidesChecks();
}catch(e){ok(false,'check crashed: '+e.message)}
await b.close();process.exit(bad?1:0);

/* the walkway on chosen sides (12 Dec 2026) */
async function sidesChecks(){
  /* 3a. which side is the front: the side of the widest outside door (then the one nearest the middle), else the longest side facing the bottom of the plan; 0 front, 1 back, 2 left, 3 right as seen from outside looking at the front */
  {const pg=await open();const cases=[
      ['rectangle, no door: the bottom edge (larger y) is the front',[[0,0],[20000,0],[20000,12000],[0,12000]],[],[1,3,0,2]],
      ['the same drawn the other way round',[[0,0],[0,12000],[20000,12000],[20000,0]],[],[2,0,3,1]],
      ['a door on the top edge makes it the front',[[0,0],[20000,0],[20000,12000],[0,12000]],[{x:9000,y:0,w:1200}],[0,2,1,3]],
      ['a door on the right edge',[[0,0],[20000,0],[20000,12000],[0,12000]],[{x:20000,y:6000,w:1000}],[3,0,2,1]],
      ['two doors: the wider wins',[[0,0],[20000,0],[20000,12000],[0,12000]],[{x:5000,y:12000,w:900},{x:0,y:6000,w:1800}],[2,1,3,0]],
      ['two doors the same width: the one nearer the middle of its side wins',[[0,0],[20000,0],[20000,12000],[0,12000]],[{x:2000,y:12000,w:1200},{x:20000,y:6100,w:1200}],[3,0,2,1]],
      ['a window does not count as a door',[[0,0],[20000,0],[20000,12000],[0,12000]],[{x:9000,y:0,w:1200,t:'item',shape:'window'}],[1,3,0,2]],
      ['a door far inside the building does not count',[[0,0],[20000,0],[20000,12000],[0,12000]],[{x:9000,y:5000,w:1800}],[1,3,0,2]],
      ['a tall narrow plan, no door: the short bottom edge is still the front',[[0,0],[6000,0],[6000,30000],[0,30000]],[],[1,3,0,2]],
      ['an L, no door: both edges facing down are front, the inside corner\'s side is right',[[0,0],[20000,0],[20000,8000],[8000,8000],[8000,16000],[0,16000]],[],[1,3,0,3,0,2]],
      ['an L with a door on its inner side edge',[[0,0],[20000,0],[20000,8000],[8000,8000],[8000,16000],[0,16000]],[{x:8000,y:12000,w:1200}],[3,0,2,0,2,1]],
      ['turned 30 degrees, no door: the edge facing most nearly down',(()=>{const c=Math.cos(Math.PI/6),s=Math.sin(Math.PI/6);return[[0,0],[20000,0],[20000,12000],[0,12000]].map(([x,y])=>[x*c-y*s,x*s+y*c])})(),[],[1,3,0,2]],
      ['turned 45 degrees, no door: of the two edges facing down as much, the longer',(()=>{const c=Math.SQRT1_2;return[[0,0],[20000,0],[20000,12000],[0,12000]].map(([x,y])=>[x*c-y*c,x*c+y*c])})(),[],[1,3,0,2]]];
    for(const [name,poly,ops,want] of cases){const got=await pg.evaluate(([p,o])=>window.__osp.walkSideOf(p,o),[poly,ops]);ok(JSON.stringify(got)===JSON.stringify(want),`front rule: ${name} (${got.map(i=>'FBLR'[i]).join('')}, wanted ${want.map(i=>'FBLR'[i]).join('')})`)}
    const ps=await pg.evaluate(()=>['front','front,back','Left, right','all','rear',''].map(v=>window.__osp.walkSidesParse(v)));ok(JSON.stringify(ps)===JSON.stringify([1,3,12,15,2,0]),'walk_sides words read as sides: '+JSON.stringify(ps));
    await pg.close()}
  /* where each pier is: which side of the row's outline (0..25000 by 0..16000) it stands on */
  const pierSides=pg=>pg.evaluate(()=>{const T=window.__osp.T3(),s=1000,g0=T.group.children.filter(c=>c.isGroup&&c.children.length>10).sort((a,b)=>Math.abs(a.position.y)-Math.abs(b.position.y))[0],n={front:0,back:0,left:0,right:0,corner:0};
    g0.children.filter(o=>o.isMesh&&o.userData.pier).forEach(o=>{const x=o.position.x*s,y=o.position.z*s,c=[y>15000,y<1000,x<1000,x>24000];if(c.filter(Boolean).length>1)n.corner++;else if(c[0])n.front++;else if(c[1])n.back++;else if(c[2])n.left++;else if(c[3])n.right++});
    n.beams=g0.children.filter(o=>o.isMesh&&o.userData.walkBeam).map(o=>{const w=o.geometry.parameters.width*s/2,x=o.position.x*s;return[Math.round(x-w),Math.round(x+w),Math.round(o.position.z*s),Math.round(o.rotation.y*100)/100]});n.plate=window.__osp.floorPlate()[0];return n});
  /* looks in at each outline corner from outside, at several heights and angles: none may pass through (the first thing hit is no deeper than the set-back wall) */
  const corners=(pg,hs)=>pg.evaluate(hs=>{const THREE=window.THREE,T=window.__osp.T3(),s=0.001,grp=T.group.children.filter(c=>c.isGroup&&c.children.length>10).sort((a,b)=>Math.abs(a.position.y)-Math.abs(b.position.y))[0],plate=window.__osp.floorPlate()[0],ms=[];
    const sd=(x,y)=>{let m=1e9,inside=false;plate.forEach((a,i)=>{const c=plate[(i+1)%plate.length],dx=c[0]-a[0],dy=c[1]-a[1],t=Math.max(0,Math.min(1,((x-a[0])*dx+(y-a[1])*dy)/(dx*dx+dy*dy)));m=Math.min(m,Math.hypot(x-a[0]-t*dx,y-a[1]-t*dy));if((a[1]>y)!==(c[1]>y)&&x<a[0]+(y-a[1])*dx/dy)inside=!inside});return Math.round(inside?-m:m)};
    T.scene.updateMatrixWorld(true);T.group.traverseVisible(o=>{if(o.isMesh&&o.material&&!o.material.alphaTest&&!(o.material.transparent&&o.material.opacity<0.95))ms.push(o)});
    let A2=0;plate.forEach((a,k)=>{const c=plate[(k+1)%plate.length];A2+=a[0]*c[1]-c[0]*a[1]});const sg=A2>0?1:-1,N=k=>{const a=plate[k],c=plate[(k+1)%plate.length],l=Math.hypot(c[0]-a[0],c[1]-a[1]);return[(c[1]-a[1])/l*sg,-(c[0]-a[0])/l*sg,(c[0]-a[0])/l,(c[1]-a[1])/l]};
    const rc=new THREE.Raycaster(),bad=[];let n=0;plate.forEach((p,k)=>{const e0=N((k+plate.length-1)%plate.length),e1=N(k);
      for(const t of [5,20,35,45,55,70,85]){const r=t*Math.PI/180,dx=e0[0]*Math.cos(r)+e1[0]*Math.sin(r),dy=e0[1]*Math.cos(r)+e1[1]*Math.sin(r),dl=Math.hypot(dx,dy);
        /* aimed at the corner and at points along each side near it */for(const q of [[0,0],[-e0[2]*400,-e0[3]*400],[-e0[2]*1200,-e0[3]*1200],[e1[2]*400,e1[3]*400],[e1[2]*1200,e1[3]*1200]])for(const h of hs){const tx=p[0]+q[0],ty=p[1]+q[1],o=grp.localToWorld(new THREE.Vector3((tx+dx/dl*9000)*s,h*s,(ty+dy/dl*9000)*s)),tg=grp.localToWorld(new THREE.Vector3(tx*s,h*s,ty*s));rc.set(o,tg.sub(o).normalize());const hits=[];ms.forEach(m=>THREE.Mesh.prototype.raycast.call(m,rc,hits));hits.sort((a,b)=>a.distance-b.distance);n++;
          const f=hits[0];if(!f){bad.push([k,t,h,'nothing']);continue}const lp=grp.worldToLocal(f.point.clone()),d=sd(lp.x/s,lp.z/s);if(d<-1600)bad.push([k,t,h,q.map(Math.round).join('/'),d])}}});return{n,bad}},hs);
  /* 3b. a five-unit shophouse row with the walkway on its front only, the AI's way: piers on the front, none on the back or the ends */
  {const pg=await open();const err=await pg.evaluate(c=>window.__osp.aiRun(c).err,rowCmds(1).map(c=>c.do==='building'?Object.assign({},c,{facade_options:{colonial:Object.assign({},c.facade_options.colonial,{walk_sides:'front'})}}):c));
    ok(!err.length&&await pg.evaluate(()=>window.__osp.facOpt('colonial','wside'))===1,'AI: walk_sides "front" stores the front only (wside 1) '+JSON.stringify(err));
    await pg.click('#vbld');await pg.waitForTimeout(2200);const n=await pierSides(pg);
    ok(n.front>=4&&!n.back&&!n.left&&!n.right&&n.corner===2,`front only: piers on the front (${n.front} and ${n.corner} at its two corners), none on the back (${n.back}), the left (${n.left}) or the right (${n.right})`);
    {const x0=Math.min(...n.plate.map(p=>p[0])),x1=Math.max(...n.plate.map(p=>p[0])),bm=n.beams[0]||[];ok(n.beams.length===1&&Math.abs(Math.abs(bm[3])-3.14)<0.01&&bm[2]>15000&&Math.abs(bm[0]-(x0-165))<=2&&Math.abs(bm[1]-(x1+165))<=2,`front only: one beam, along the front, its ends 5 mm behind the end walls' skin (${JSON.stringify(n.beams)}, outline ${x0} to ${x1})`)}
    const c=await corners(pg,[300,1200,2100,2900,3300]);ok(c.n>500&&!c.bad.length,`front only: the corners are closed, ${c.n-c.bad.length} of ${c.n} looks in from outside at the four corners stop at a wall `+JSON.stringify(c.bad.slice(0,4)));
    await pg.click('#v3d');await pg.waitForTimeout(1500);const vis=await pg.evaluate(()=>{const T=window.__osp.T3(),z=[];T.group.children.forEach(o=>{if(o.isMesh&&!o.visible&&o.geometry.type==='BoxGeometry'&&o.geometry.parameters.depth<0.5)z.push(Math.round(o.position.z*1000))});return z});
    ok(vis.length>=5&&vis.every(z=>Math.abs(z-16000)<300),`3D view: only walls on the front are left out of the picture (at ${vis.join(',')})`);
    /* the AI re-sending walk 1 keeps the sides; walk_sides changes them */
    await pg.evaluate(()=>window.__osp.aiRun([{do:'building',facade_options:{colonial:{walk:1}}}]));const k1=await pg.evaluate(()=>window.__osp.facOpt('colonial','wside'));
    await pg.evaluate(()=>window.__osp.aiRun([{do:'building',facade_options:{colonial:{walk_sides:'front,left'}}}]));const k2=await pg.evaluate(()=>window.__osp.facOpt('colonial','wside'));
    ok(k1===1&&k2===5,`AI: walk 1 again keeps the sides (${k1}); walk_sides "front,left" sets front and left (${k2})`);
    ok(!pg.errs.length,'front only: no page errors '+JSON.stringify(pg.errs.slice(0,3)));await pg.close()}
  /* 3c. the same row with front and left; and an L with the walkway on its front only, whose inside corner meets a side without one */
  for(const [name,cmds,hs] of [['front and left',rowCmds(1).map(c=>c.do==='building'?Object.assign({},c,{facade_options:{colonial:Object.assign({},c.facade_options.colonial,{walk_sides:'front,left'})}}):c),[300,1200,2100,2900,3300]],
      ['an L, front only (an inside corner)',[{do:'plan',name:'L'},{do:'building',ceiling:3200,void:600,slab:200,parapet:900,facade:'colonial',facade_options:{colonial:{win:1,arch:1,walk:1,sp:5000,ws:2500}}},{do:'add_floor',total:2},{do:'room',name:'A',x:0,y:0,w:20000,h:8000},{do:'room',name:'B',x:0,y:8000,w:8000,h:8000}],[300,1200,2100,2900,3300]]]){
    const pg=await open();const err=await pg.evaluate(c=>window.__osp.aiRun(c).err,cmds);await pg.click('#vbld');await pg.waitForTimeout(2200);
    if(name==='front and left'){const n=await pierSides(pg);ok(!err.length&&n.front>=4&&n.left>=2&&!n.back&&!n.right&&n.corner===3,`front and left: piers on the front (${n.front}) and the left (${n.left}), at three corners (${n.corner}), none on the back (${n.back}) or the right (${n.right})`)}
    else ok(!err.length&&await pg.evaluate(()=>window.__osp.facOpt('colonial','wside'))===1,'an L: the AI switching the walkway on with no sides gives the front only');
    const c=await corners(pg,hs);ok(c.n>500&&!c.bad.length,`${name}: the corners are closed, ${c.n-c.bad.length} of ${c.n} looks in from outside stop at a wall `+JSON.stringify(c.bad.slice(0,4)));
    ok(!pg.errs.length,`${name}: no page errors `+JSON.stringify(pg.errs.slice(0,3)));await pg.close()}
  /* 3d. a row saved before sides existed: drawn as it was */
  {const pg=await open();await pg.evaluate(c=>{window.__osp.aiRun(c);delete window.__osp.S().bld.facadeOpt.colonial.wside},rowCmds(1));await pg.click('#vbld');await pg.waitForTimeout(2000);const nb=await meshes(pg),n=await pierSides(pg);await pg.click('#v3d');await pg.waitForTimeout(1500);const n3=await meshes(pg);
    ok(nb===OLD.row.bld&&n3===OLD.row.d3&&n.front&&n.back&&n.left&&n.right,`an old shophouse row (walk on, no sides stored) draws as before: piers on every side, Building ${nb}/${OLD.row.bld}, 3D ${n3}/${OLD.row.d3}`);await pg.close()}
  /* 3e. the panel: switching the walkway on gives the front only; four toggles; the last one off turns the walkway off */
  {const pg=await open();await pg.evaluate(c=>window.__osp.aiRun(c),rowCmds(0));await pg.evaluate(()=>window.__osp.showBldPanel());await pg.waitForTimeout(500);
    const tg=()=>pg.evaluate(()=>[...document.querySelectorAll('#p-bld button[data-bb="facside"][data-kind="colonial"]')].filter(e=>e.getBoundingClientRect().height>0).map(e=>e.textContent+':'+e.getAttribute('aria-pressed')).join(' ')),past=()=>pg.evaluate(()=>window.__osp.past()),side=()=>pg.evaluate(()=>[window.__osp.facOpt('colonial','walk'),window.__osp.facOpt('colonial','wside')].join('/'));
    ok(await tg()==='','panel: no side toggles while the walkway is off');
    let p0=await past();await pg.click('#p-bld button[data-kind="colonial"][data-k="walk"][data-v="1"]');await pg.waitForTimeout(400);
    ok(await side()==='1/1'&&await past()===p0+1,`panel: Ground floor switches the walkway on with the front only, in one undo step (${await side()})`);
    ok(await tg()==='Front:true Back:false Left:false Right:false',`panel: four toggles under the walkway, Front pressed (${await tg()})`);
    p0=await past();await pg.click('#p-bld button[data-bb="facside"][data-kind="colonial"][data-v="2"]');await pg.waitForTimeout(400);
    ok(await side()==='1/5'&&await past()===p0+1&&await tg()==='Front:true Back:false Left:true Right:false',`panel: Left adds the left side in one undo step (${await side()}; ${await tg()})`);
    await pg.click('#p-bld button[data-bb="facside"][data-kind="colonial"][data-v="0"]');await pg.waitForTimeout(400);ok(await side()==='1/4','panel: Front off leaves the left only ('+await side()+')');
    p0=await past();await pg.click('#p-bld button[data-bb="facside"][data-kind="colonial"][data-v="2"]');await pg.waitForTimeout(400);
    ok((await side()).startsWith('0/')&&await past()===p0+1&&await tg()==='',`panel: turning the last side off turns the walkway off (${await side()}) and hides the toggles`);
    await pg.evaluate(()=>window.__osp.undo());await pg.waitForTimeout(400);ok(await side()==='1/4','undo brings the left side back ('+await side()+')');
    /* an old plan: every side shown pressed */
    await pg.evaluate(()=>{delete window.__osp.S().bld.facadeOpt.colonial.wside;window.__osp.showBldPanel()});await pg.waitForTimeout(400);
    ok(await tg()==='Front:true Back:true Left:true Right:true','panel: an old plan with the walkway on every side shows all four pressed');
    ok(!pg.errs.length,'panel: no page errors '+JSON.stringify(pg.errs.slice(0,3)));await pg.close()}
}
