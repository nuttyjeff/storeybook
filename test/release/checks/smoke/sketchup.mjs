/* smoke checks: the SketchUp tools and keys (su-1 to su-13). Each check gets its own fresh page (see the folder runner in ../smoke.mjs).
   Moved here from the desktop group of smoke.mjs (12 Dec 2026) with their code unchanged: each opens the sample plan,
   as the group did first; from: names the group, whose "left no console errors" check also counts the errors on these pages.
   A check that records several ids lists the others in also: and records each with add(R,id,name,pass,detail) */
import {ev} from './_lib.mjs';
export const checks=[
   /* SketchUp fork, test 1: Move (M) picks up with a click and puts down with the next, a typed distance sets it exactly; Ctrl copies and x3 makes three; Rotate (Q) is a protractor with a typed angle; Rectangle (R) takes two clicks or typed width,depth; Eraser (E) deletes what it clicks; a tap of Space goes back to Select; the Measurements box shows the value */
{id:'s-su-1',from:'desktop',open:{sample:true},
 run:async(pg,{b,add})=>{const R=[],e0=()=>pg.errs.length;
   {const errs0=pg.errs.length;const onD=d=>d.accept().catch(()=>{});pg.on('dialog',onD);
    const sc=(x,y)=>ev(pg,([x,y])=>{const o=window.__osp,V=o.view(),pb=document.querySelector('#plan').getBoundingClientRect();return[pb.left+(x-V.x)*V.k,pb.top+(y-V.y)*V.k]},[x,y]);
    await ev(pg,async()=>{const o=window.__osp,w=ms=>new Promise(r=>setTimeout(r,ms));o.newTab(o.blankPlan());await w(250);o.suKeys(true);if(document.activeElement&&document.activeElement!==document.body)document.activeElement.blur();
      o.addObjs([{id:'sd',t:'item',name:'Desk',code:'D',cat:'Custom',shape:'rect',w:1600,d:800,h:750,a:0,seats:0,cf:0,cb:0,x:4000,y:3000,r:0,gid:null},{id:'sr',t:'room',name:'Hall',pts:[[0,0],[8000,0],[8000,6000],[0,6000]],gid:null}]);o.fit();o.setSel([]);await w(200)});
    const st=()=>ev(pg,()=>{const o=window.__osp,d=o.byId('sd');return{x:d&&d.x,y:d&&d.y,r:d&&d.r,n:o.S().objs.length,desks:o.S().objs.filter(x=>x.name==='Desk').length,past:o.past(),vcb:(document.querySelector('#vcb')||{}).textContent||'',tool:(document.querySelector('.dock [data-tool].on')||{dataset:{}}).dataset.tool}});
    const p0=await st();
    let a=await sc(4000,3000);await pg.keyboard.press('m');await pg.mouse.click(a[0],a[1]);for(let i=1;i<=6;i++){await pg.mouse.move(a[0]+i*15,a[1]+1);await pg.waitForTimeout(20)}const mid=await st();await pg.keyboard.type('2500');await pg.keyboard.press('Enter');await pg.waitForTimeout(150);const m1=await st();
    a=await sc(6500,3000);await pg.mouse.click(a[0],a[1]);await pg.keyboard.press('Control');for(let i=1;i<=5;i++){await pg.mouse.move(a[0],a[1]+i*12);await pg.waitForTimeout(20)}await pg.keyboard.type('1000');await pg.keyboard.press('Enter');await pg.waitForTimeout(100);await pg.keyboard.type('x3');await pg.keyboard.press('Enter');await pg.waitForTimeout(150);
    const cp=await ev(pg,()=>window.__osp.S().objs.filter(x=>x.name==='Desk').map(x=>[x.x,x.y]));
    await pg.keyboard.press('Escape');await ev(pg,()=>window.__osp.setSel(['sd']));await pg.keyboard.press('q');a=await sc(6500,3000);await pg.mouse.click(a[0],a[1]);await pg.mouse.click(a[0]+100,a[1]);for(let i=1;i<=6;i++){const t=i/6*Math.PI/4;await pg.mouse.move(a[0]+100*Math.cos(t),a[1]+100*Math.sin(t));await pg.waitForTimeout(20)}await pg.keyboard.type('30');await pg.keyboard.press('Enter');await pg.waitForTimeout(150);const r1=await st();
    await pg.keyboard.press('r');a=await sc(2000,1000);await pg.mouse.click(a[0],a[1]);await pg.mouse.move(a[0]+40,a[1]+30);await pg.keyboard.type('3000,2000');await pg.keyboard.press('Enter');await pg.waitForTimeout(150);
    const rm=await ev(pg,()=>{const r=window.__osp.S().objs.filter(x=>x.t==='room').pop();return r.pts});
    await pg.keyboard.press('e');a=await sc(6500,6000);const before=await st();await pg.mouse.click(a[0],a[1]);await pg.waitForTimeout(150);const er=await st();
    await pg.keyboard.press('Space');await pg.waitForTimeout(80);const sp=await st();
    await ev(pg,()=>window.__osp.suKeys(false));
    await pg.locator('#ptabs .ptab.on .x').click().catch(()=>{});await pg.waitForTimeout(300);pg.off('dialog',onD);
    const near=(a,b)=>Math.abs(a-b)<=1;
    add(R,'s-su-1','SketchUp fork: Move picks up with a click, follows on the red axis and a typed 2500 puts the desk 2,500 mm away (one Undo step); Ctrl copies, a typed 1000 then x3 gives three copies 1,000 mm apart; Rotate with a typed 30 turns it 30°; Rectangle takes a click and typed 3000,2000; Eraser deletes what it clicks; a tap of Space goes back to Select; the Measurements box shows Distance while moving',
      mid.tool==='su-move'&&/Distance/.test(mid.vcb)&&m1.x===6500&&m1.y===3000&&m1.past===p0.past+1&&cp.length===4&&cp.filter(c=>c[0]===6500).map(c=>c[1]).sort((x,y)=>x-y).join()==='3000,4000,5000,6000'&&near(r1.r,30)&&JSON.stringify(rm)==='[[2000,1000],[5000,1000],[5000,3000],[2000,3000]]'&&er.desks===before.desks-1&&sp.tool==='select'&&pg.errs.length===errs0,{mid,m1,cp,r1,rm,before,er,sp,errs:pg.errs.slice(errs0,errs0+3)})}
  return R}},
   /* SketchUp fork, test 2: Ctrl adds and Ctrl+Shift removes; Flip along red mirrors about the selection's centre; Hide everything else and Unhide all; the right arrow locks a move to the red axis; Zoom window then F8 (Previous); panels named Details and Tags with either key set */
{id:'s-su-2',from:'desktop',open:{sample:true},
 run:async(pg,{b,add})=>{const R=[],e0=()=>pg.errs.length;
   {const errs0=pg.errs.length;const onD=d=>d.accept().catch(()=>{});pg.on('dialog',onD);
    const sc=(x,y)=>ev(pg,([x,y])=>{const o=window.__osp,V=o.view(),pb=document.querySelector('#plan').getBoundingClientRect();return[pb.left+(x-V.x)*V.k,pb.top+(y-V.y)*V.k]},[x,y]);
    await ev(pg,async()=>{const o=window.__osp,w=ms=>new Promise(r=>setTimeout(r,ms));o.newTab(o.blankPlan());await w(250);o.suKeys(true);if(document.activeElement&&document.activeElement!==document.body)document.activeElement.blur();
      const it=(id,x,r)=>({id,t:'item',name:id,code:'D',cat:'Custom',shape:'rect',w:1600,d:800,h:750,a:0,seats:0,cf:0,cb:0,x,y:2000,r,gid:null});o.addObjs([it('ia',2000,10),it('ib',6000,0),{id:'ir',t:'room',name:'Hall',pts:[[0,0],[8000,0],[8000,4000],[0,4000]],gid:null}]);o.fit();o.setSel([]);await w(200)});
    const selN=()=>ev(pg,()=>[...window.__osp.S().objs].filter(o=>document.querySelector(`#L-over`)).length&&window.__osp.selIds?window.__osp.selIds():null);
    const sel=()=>ev(pg,()=>{const o=window.__osp;return o.S().objs.filter(x=>o.isSel?o.isSel(x.id):false).map(x=>x.id)});
    let a=await sc(2000,2000),b=await sc(6000,2000);
    await pg.mouse.click(a[0],a[1]);await pg.waitForTimeout(600);await pg.keyboard.down('Control');await pg.mouse.click(b[0],b[1]);await pg.keyboard.up('Control');await pg.waitForTimeout(600);
    const s1=await ev(pg,()=>document.querySelectorAll('#L-over .selo').length);
    await pg.keyboard.down('Control');await pg.mouse.click(b[0],b[1]);await pg.keyboard.up('Control');await pg.waitForTimeout(600);const s2=await ev(pg,()=>document.querySelectorAll('#L-over .selo').length);
    await pg.keyboard.down('Control');await pg.keyboard.down('Shift');await pg.mouse.click(b[0],b[1]);await pg.keyboard.up('Shift');await pg.keyboard.up('Control');await pg.waitForTimeout(600);const s3=await ev(pg,()=>document.querySelectorAll('#L-over .selo').length);
    const fl=await ev(pg,async()=>{const o=window.__osp,w=ms=>new Promise(r=>setTimeout(r,ms));o.setSel(['ia','ib']);const p0=o.past();o.suFlip('x');await w(100);const r={a:[o.byId('ia').x,o.byId('ia').r,!!o.byId('ia').flip],b:o.byId('ib').x,steps:o.past()-p0};o.undo();await w(100);r.undone=o.byId('ia').x;
      o.setSel(['ia']);o.suHide(true);await w(100);r.hid=o.SU().hidden.size;r.menu=o.ctxItems().map(x=>x[0]).join();o.suUnhide();r.after=o.SU().hidden.size;o.setSel([]);return r});
    a=await sc(2000,2000);await pg.keyboard.press('m');await pg.mouse.click(a[0],a[1]);await pg.mouse.move(a[0]+60,a[1]+50,{steps:4});await pg.keyboard.press('ArrowRight');await pg.mouse.move(a[0]+80,a[1]+70,{steps:3});await pg.mouse.click(a[0]+80,a[1]+70);await pg.waitForTimeout(150);
    const mv=await ev(pg,()=>{const x=window.__osp.byId('ia');return[x.x,x.y]});
    await pg.keyboard.press('Escape');await ev(pg,()=>{window.__osp.setSel([]);window.__osp.setTool('su-zwin')});const v0=await ev(pg,()=>window.__osp.view());const c1=await sc(500,500),c2=await sc(2500,2500);
    await pg.mouse.move(c1[0],c1[1]);await pg.mouse.down();await pg.mouse.move(c2[0],c2[1],{steps:5});await pg.mouse.up();await pg.waitForTimeout(150);const v1=await ev(pg,()=>window.__osp.view());await pg.keyboard.press('F8');await pg.waitForTimeout(100);const v2=await ev(pg,()=>window.__osp.view());
    const lab=await ev(pg,()=>[document.querySelector('#t-insp').textContent,document.querySelector('#t-layers').textContent]);
    const kset=await ev(pg,async()=>{const w=ms=>new Promise(r=>setTimeout(r,ms)),q=s=>document.querySelector(s);const sl=q('#s-keys');if(!sl)return{sl:false};const r={sl:true,v0:sl.value};sl.value='sb';sl.dispatchEvent(new Event('change'));await w(100);r.off=window.__osp.suOn();r.lab=q('#t-insp').textContent;sl.value='su';sl.dispatchEvent(new Event('change'));await w(100);r.on=window.__osp.suOn();return r});
    await ev(pg,()=>window.__osp.suKeys(false));const lab2=await ev(pg,()=>[document.querySelector('#t-insp').textContent,document.querySelector('#t-layers').textContent]);
    await pg.locator('#ptabs .ptab.on .x').click().catch(()=>{});await pg.waitForTimeout(300);pg.off('dialog',onD);
    add(R,'s-su-2','SketchUp fork test 2: Ctrl adds to the selection (twice stays added), Ctrl+Shift removes; Flip along red mirrors two desks about their centre (6000 and 2000 swap sides, angle 10° becomes 350° and mirrored) in one Undo step; Hide everything else hides the rest and the menu offers Unhide all; the right arrow locks a move to the red axis; Zoom window zooms in and F8 goes back; panels read Details and Tags with either key set (one set of names since the 5.0.0 audit, X6; they read Entity Info and Tags with SketchUp keys before); Settings › Key bindings switches between SketchUp and StoreyBook (test 4)',
      s1===2&&s2===2&&s3===1&&fl.a[0]===6000-57&&fl.a[1]===350&&fl.a[2]&&fl.b===1943&&fl.steps===1&&fl.undone===2000&&fl.hid===2&&/su-unhide/.test(fl.menu)&&fl.after===0&&mv[1]===2000&&mv[0]>2000&&v1.k>v0.k*2&&Math.abs(v2.k-v0.k)<1e-9&&lab[0]==='Details'&&lab[1]==='Tags'&&lab2[0]==='Details'&&lab2[1]==='Tags'&&kset.sl&&kset.v0==='su'&&kset.off===false&&kset.lab==='Details'&&kset.on===true&&pg.errs.length===errs0,{kset,s1,s2,s3,fl,mv,v0,v1,v2,lab,lab2,errs:pg.errs.slice(errs0,errs0+3)})}
  return R}},
   /* SketchUp fork test 5: Push/Pull (P). On the plan: click an item and type its height; a second value changes the same Undo step. In 3D: press on a wall and pull up and the floor-to-ceiling height rises; an item pulled gets a new height */
{id:'s-su-5',from:'desktop',open:{sample:true},
 run:async(pg,{b,add})=>{const R=[],e0=()=>pg.errs.length;
   {const errs0=pg.errs.length;const onD=d=>d.accept().catch(()=>{});pg.on('dialog',onD);
    await ev(pg,async()=>{const o=window.__osp,w=ms=>new Promise(r=>setTimeout(r,ms));/* this check pulls a room's floor to ceiling height, so its plan is one with ceilings (no oc mark); an open room's Push/Pull is in slab-3000.mjs */{const p=o.blankPlan();delete p.oc;o.newTab(p)}await w(250);o.suKeys(true);if(document.activeElement&&document.activeElement!==document.body)document.activeElement.blur();
      o.addObjs([{id:'pd',t:'item',name:'Desk',code:'D',cat:'Custom',shape:'rect',w:1600,d:800,h:750,a:0,seats:0,cf:0,cb:0,x:4000,y:3000,r:0,gid:null},{id:'pr',t:'room',name:'Hall',pts:[[0,0],[8000,0],[8000,6000],[0,6000]],gid:null}]);o.fit();o.setSel([]);await w(200)});
    const st=()=>ev(pg,()=>{const o=window.__osp,S=o.S(),l=S.bld?(S.bld.levels.find(l=>l.id===S.bld.active)||S.bld.levels[0]):null;return{h:o.byId('pd').h,ceil:l?(l.ceiling!=null&&l.ceiling!==''?+l.ceiling:+S.bld.ceiling):null,past:o.past(),chip:!!document.querySelector('#su-chip')&&!document.querySelector('#su-chip').hidden}});
    const p0=await st();const a=await ev(pg,()=>{const o=window.__osp,V=o.view(),pb=document.querySelector('#plan').getBoundingClientRect();return[pb.left+(4000-V.x)*V.k,pb.top+(3000-V.y)*V.k]});
    await pg.keyboard.press('p');await pg.mouse.click(a[0],a[1]);await pg.waitForTimeout(150);const c0=await st();
    await pg.keyboard.type('900');await pg.keyboard.press('Enter');await pg.waitForTimeout(120);const c1=await st();
    await pg.keyboard.press('Control+a');await pg.keyboard.type('1200');await pg.keyboard.press('Enter');await pg.waitForTimeout(120);const c2=await st();
    await pg.keyboard.press('Escape');await ev(pg,async()=>{const o=window.__osp;o.set3D(true);await new Promise(r=>setTimeout(r,2500));o.setTool('su-push')});
    const pw=await ev(pg,()=>{const T=window.__osp.T3(),cv=document.querySelector('#v3c'),r=cv.getBoundingClientRect();const v=new T.THREE.Vector3(4,1.5,0).project(T.camera);return[r.left+(v.x+1)/2*r.width,r.top+(1-v.y)/2*r.height]});
    await pg.mouse.move(pw[0],pw[1]);await pg.mouse.down();for(let i=1;i<=8;i++){await pg.mouse.move(pw[0],pw[1]-i*8);await pg.waitForTimeout(50)}await pg.mouse.up();await pg.waitForTimeout(400);const c3=await st();const hint=await ev(pg,()=>document.querySelector('#hint').textContent);
    const c4=await ev(pg,async()=>{const o=window.__osp;o.suPPStart('pd');o.suPPSet(1500);o.suPPCommit();await new Promise(r=>setTimeout(r,200));const h=o.byId('pd').h;o.set3D(false);o.suKeys(false);return h});
    await pg.locator('#ptabs .ptab.on .x').click().catch(()=>{});await pg.waitForTimeout(300);pg.off('dialog',onD);
    add(R,'s-su-5','SketchUp fork test 5: Push/Pull. On the plan, P then a click on a desk opens its height (750); 900 and Enter sets it in one Undo step; 1200 straight after changes the same step; in 3D a press on a wall and a pull upward raises the floor-to-ceiling height in one step; an item pulled to 1500 takes it',
      c0.chip&&c1.h===900&&c1.past===p0.past+1&&c2.h===1200&&c2.past===p0.past+1&&c3.ceil>p0.ceil&&c3.past===c2.past+1&&/Push\/Pull/.test(hint)&&c4===1500&&pg.errs.length===errs0,{p0,c0,c1,c2,c3,c4,hint,errs:pg.errs.slice(errs0,errs0+3)})}
  return R}},
   /* SketchUp fork test 6: snap hints and Offset. Hovering with Walls shows Endpoint at a corner, Midpoint at the middle of an edge and On Edge along it; F then a click on a room, a move inward and a click makes an inner outline and keeps the original; 600 and Enter straight after sets the exact distance in the same Undo step */
{id:'s-su-6',from:'desktop',open:{sample:true},
 run:async(pg,{b,add})=>{const R=[],e0=()=>pg.errs.length;
   {const errs0=pg.errs.length;const onD=d=>d.accept().catch(()=>{});pg.on('dialog',onD);
    await ev(pg,async()=>{const o=window.__osp,w=ms=>new Promise(r=>setTimeout(r,ms));o.newTab(o.blankPlan());await w(250);o.suKeys(true);if(document.activeElement&&document.activeElement!==document.body)document.activeElement.blur();
      o.addObjs([{id:'fr',t:'room',name:'Hall',pts:[[0,0],[8000,0],[8000,6000],[0,6000]],gid:null}]);o.fit();o.setSel([]);await w(200)});
    const sc=(x,y)=>ev(pg,([x,y])=>{const o=window.__osp,V=o.view(),pb=document.querySelector('#plan').getBoundingClientRect();return[pb.left+(x-V.x)*V.k,pb.top+(y-V.y)*V.k]},[x,y]);
    const lab=()=>ev(pg,()=>[...document.querySelectorAll('#L-over .sulab')].map(t=>t.textContent).join());
    await pg.keyboard.press('l');let a=await sc(8000,0);await pg.mouse.move(a[0]+3,a[1]+2);await pg.waitForTimeout(120);const h1=await lab();
    a=await sc(4000,0);await pg.mouse.move(a[0]+3,a[1]+2);await pg.waitForTimeout(120);const h2=await lab();
    a=await sc(2000,6000);await pg.mouse.move(a[0],a[1]+2);await pg.waitForTimeout(120);const h3=await lab();
    await pg.keyboard.press('Escape');await pg.keyboard.press('f');a=await sc(1000,3000);await pg.mouse.click(a[0],a[1]);const b=await sc(1600,3000);await pg.mouse.move(b[0],b[1],{steps:4});await pg.waitForTimeout(80);await pg.mouse.click(b[0],b[1]);await pg.waitForTimeout(150);
    const o1=await ev(pg,()=>{const o=window.__osp,S=o.S();return{n:S.objs.filter(x=>x.t==='room').length,last:S.objs[S.objs.length-1].pts,orig:o.byId('fr').pts,past:o.past()}});
    await pg.keyboard.type('600');await pg.keyboard.press('Enter');await pg.waitForTimeout(120);
    const o2=await ev(pg,()=>{const o=window.__osp,S=o.S();return{last:S.objs[S.objs.length-1].pts,past:o.past()}});
    await ev(pg,()=>window.__osp.suKeys(false));await pg.locator('#ptabs .ptab.on .x').click().catch(()=>{});await pg.waitForTimeout(300);pg.off('dialog',onD);
    const inner=o1.last&&o1.last[0][0]>0&&o1.last[0][1]>0&&o1.last[2][0]<8000;
    add(R,'s-su-6','SketchUp fork test 6: with Walls, hovering shows Endpoint at a room corner, Midpoint at the middle of an edge and On Edge along it; Offset (F) makes an inner outline of a room and keeps the original; 600 and Enter straight after makes it exactly 600 mm in, in the same Undo step',
      /Endpoint/.test(h1)&&/Midpoint/.test(h2)&&/On Edge/.test(h3)&&o1.n===2&&inner&&JSON.stringify(o1.orig)==='[[0,0],[8000,0],[8000,6000],[0,6000]]'&&JSON.stringify(o2.last)==='[[600,600],[7400,600],[7400,5400],[600,5400]]'&&o2.past===o1.past&&pg.errs.length===errs0,{h1,h2,h3,o1,o2,errs:pg.errs.slice(errs0,errs0+3)})}
  return R}},
   /* SketchUp fork test 7: Scale (S) doubles a desk's plan size by pulling and 1.5 typed straight after replaces it in the same Undo step; Tape measure (T) pulls a guide 1,000 mm off a room edge, 1500 typed moves it, it snaps, Undo removes it; 3D standard views, parallel projection and X-ray switch */
{id:'s-su-7',from:'desktop',open:{sample:true},
 run:async(pg,{b,add})=>{const R=[],e0=()=>pg.errs.length;
   {const errs0=pg.errs.length;const onD=d=>d.accept().catch(()=>{});pg.on('dialog',onD);
    await ev(pg,async()=>{const o=window.__osp,w=ms=>new Promise(r=>setTimeout(r,ms));o.newTab(o.blankPlan());await w(250);o.suKeys(true);if(document.activeElement&&document.activeElement!==document.body)document.activeElement.blur();
      o.addObjs([{id:'kd',t:'item',name:'Desk',code:'D',cat:'Custom',shape:'rect',w:1600,d:800,h:750,a:0,seats:0,cf:0,cb:0,x:4000,y:3000,r:0,gid:null},{id:'kr',t:'room',name:'Hall',pts:[[0,0],[8000,0],[8000,6000],[0,6000]],gid:null}]);o.fit();o.setSel(['kd']);await w(200)});
    const sc=(x,y)=>ev(pg,([x,y])=>{const o=window.__osp,V=o.view(),pb=document.querySelector('#plan').getBoundingClientRect();return[pb.left+(x-V.x)*V.k,pb.top+(y-V.y)*V.k]},[x,y]);
    const p0=await ev(pg,()=>window.__osp.past());
    await pg.keyboard.press('s');let a=await sc(4500,3000);await pg.mouse.click(a[0],a[1]);let b=await sc(5000,3000);await pg.mouse.move(b[0],b[1],{steps:5});await pg.waitForTimeout(80);await pg.mouse.click(b[0],b[1]);await pg.waitForTimeout(120);
    const s1=await ev(pg,()=>{const d=window.__osp.byId('kd');return{w:d.w,d:d.d,x:d.x,past:window.__osp.past()}});await pg.keyboard.type('1.5');await pg.keyboard.press('Enter');await pg.waitForTimeout(120);
    const s2=await ev(pg,()=>{const d=window.__osp.byId('kd');return{w:d.w,d:d.d,past:window.__osp.past()}});
    await pg.keyboard.press('Escape');await ev(pg,()=>window.__osp.setSel([]));await pg.keyboard.press('t');a=await sc(6000,0);await pg.mouse.click(a[0],a[1]+1);b=await sc(6000,1000);await pg.mouse.move(b[0],b[1],{steps:5});await pg.waitForTimeout(80);await pg.mouse.click(b[0],b[1]);await pg.waitForTimeout(120);
    const g1=await ev(pg,()=>JSON.stringify(window.__osp.S().guides||null));await pg.keyboard.type('1500');await pg.keyboard.press('Enter');await pg.waitForTimeout(120);
    const g2=await ev(pg,()=>{const o=window.__osp;const g=o.S().guides;const sn=o.suInferAt(3000,1503);const r={g:JSON.stringify(g),snap:sn.k,sy:sn.p[1],past:o.past()};o.undo();r.undone=!(o.S().guides&&o.S().guides.length);o.redo();return r});
    const v3=await ev(pg,async()=>{const o=window.__osp,w=ms=>new Promise(r=>setTimeout(r,ms));o.set3D(true);await w(2500);o.suView('top');await w(100);const T=o.T3();const top=T.camera.position.y>T.controls.target.y+1&&Math.abs(T.camera.position.x-T.controls.target.x)<0.01;o.suParallel(true);const fov=T.camera.fov;o.suParallel(false);const fov2=T.camera.fov;o.suXray(true);const xn=o.suXmatN();o.suXray(false);const xn2=o.suXmatN();o.set3D(false);o.suKeys(false);return{top,fov,fov2,xn,xn2}});
    await pg.locator('#ptabs .ptab.on .x').click().catch(()=>{});await pg.waitForTimeout(300);pg.off('dialog',onD);
    add(R,'s-su-7','SketchUp fork test 7: Scale doubles a desk (1600 × 800 to 3200 × 1600) about its centre in one Undo step and 1.5 typed straight after makes it 2400 × 1200 in the same step; Tape measure pulls a guide 1,000 mm off a room edge, 1500 typed moves it to 1,500, pointers snap onto it, and Undo takes it away; 3D Top view looks straight down, parallel projection narrows the lens and back, X-ray makes the model see-through and back',
      s1.w===3200&&s1.d===1600&&s1.x===4000&&s1.past===p0+1&&s2.w===2400&&s2.d===1200&&s2.past===p0+1&&g1&&/1000/.test(g1)&&/1500/.test(g2.g)&&(g2.snap==='edge'||g2.snap==='int')&&g2.sy===1500&&g2.undone&&v3.top&&v3.fov===2&&v3.fov2>2&&v3.xn>0&&v3.xn2===0&&pg.errs.length===errs0,{p0,s1,s2,g1,g2,v3,errs:pg.errs.slice(errs0,errs0+3)})}
  return R}},
   /* SketchUp fork test 8: Scenes and editing inside a group. A scene keeps a zoomed view and its tab brings it back, and it is saved in the plan; a double-click on a grouped desk enters the group, a click then selects that desk alone and the rest fades; Esc leaves */
{id:'s-su-8',from:'desktop',open:{sample:true},
 run:async(pg,{b,add})=>{const R=[],e0=()=>pg.errs.length;
   {const errs0=pg.errs.length;const onD=d=>d.accept().catch(()=>{});pg.on('dialog',onD);
    await ev(pg,async()=>{const o=window.__osp,w=ms=>new Promise(r=>setTimeout(r,ms));o.newTab(o.blankPlan());await w(250);o.suKeys(true);if(document.activeElement&&document.activeElement!==document.body)document.activeElement.blur();
      const it=(id,x,g)=>({id,t:'item',name:id,code:'D',cat:'Custom',shape:'rect',w:1600,d:800,h:750,a:0,seats:0,cf:0,cb:0,x,y:3000,r:0,gid:g});o.addObjs([it('g1',2000,'GG'),it('g2',4000,'GG'),it('g3',6500,null),{id:'gr',t:'room',name:'Hall',pts:[[0,0],[8000,0],[8000,6000],[0,6000]],gid:null}]);o.fit();o.setSel([]);await w(200)});
    const sc=(x,y)=>ev(pg,([x,y])=>{const o=window.__osp,V=o.view(),pb=document.querySelector('#plan').getBoundingClientRect();return[pb.left+(x-V.x)*V.k,pb.top+(y-V.y)*V.k]},[x,y]);
    const sn=await ev(pg,async()=>{const o=window.__osp,w=ms=>new Promise(r=>setTimeout(r,ms));o.zoomAt(700,400,3);await w(80);const v0=o.view();o.suSceneAdd();await w(80);const bar=document.querySelector('#su-scenes');const tabs=bar&&!bar.hidden?bar.querySelectorAll('[data-a=go]').length:0;o.fit();await w(80);const v1=o.view();bar.querySelector('[data-a=go]').click();await w(150);const v2=o.view();const saved=(o.S().scenes||[]).length;return{tabs,back:Math.abs(v2.k-v0.k)<1e-9&&Math.abs(v2.x-v0.x)<1e-6,moved:Math.abs(v1.k-v0.k)>1e-6,saved}});
    /* each state is read once it has changed or after 1.5 s (fixed waits of 80 to 150 ms were too short beside other checks) */const settle=(f,arg)=>pg.waitForFunction(f,arg,{timeout:1500,polling:20}).catch(()=>{});
    await ev(pg,()=>window.__osp.fit());await pg.waitForTimeout(100);let a=await sc(2000,3000);await pg.mouse.dblclick(a[0],a[1]);await settle(()=>window.__osp.SU().gctx&&document.querySelectorAll('#L-items .su-fade').length);
    const in1=await ev(pg,()=>({ctx:window.__osp.SU().gctx,fade:document.querySelectorAll('#L-items .su-fade').length}));
    a=await sc(4000,3000);await pg.mouse.click(a[0],a[1]);await settle(()=>document.querySelectorAll('#L-over .selo').length);const selN=await ev(pg,()=>document.querySelectorAll('#L-over .selo').length);
    await pg.keyboard.press('Escape');await settle(()=>!window.__osp.SU().gctx&&!document.querySelectorAll('.su-fade').length);const out1=await ev(pg,()=>({ctx:window.__osp.SU().gctx,fade:document.querySelectorAll('.su-fade').length}));
    await ev(pg,()=>window.__osp.suKeys(false));await pg.locator('#ptabs .ptab.on .x').click().catch(()=>{});await pg.waitForTimeout(300);pg.off('dialog',onD);
    add(R,'s-su-8','SketchUp fork test 8: a scene keeps a zoomed plan view, its tab brings the view back, and it is saved in the plan; a double-click on a grouped desk enters the group (the other desk outside it fades), a click selects one desk of the group on its own, Esc leaves the group',
      sn.tabs===1&&sn.moved&&sn.back&&sn.saved===1&&in1.ctx==='GG'&&in1.fade>=1&&selN===1&&!out1.ctx&&out1.fade===0&&pg.errs.length===errs0,{sn,in1,selN,out1,errs:pg.errs.slice(errs0,errs0+3)})}
  return R}},
   /* SketchUp fork test 9: Circle (C) makes a round room from a centre and a typed radius, 12s straight after gives it 12 sides in the same Undo step; Polygon with 6s typed first gives six sides; Rotated rectangle takes a side at 45° and a typed depth */
{id:'s-su-9',from:'desktop',open:{sample:true},
 run:async(pg,{b,add})=>{const R=[],e0=()=>pg.errs.length;
   {const errs0=pg.errs.length;const onD=d=>d.accept().catch(()=>{});pg.on('dialog',onD);
    await ev(pg,async()=>{const o=window.__osp,w=ms=>new Promise(r=>setTimeout(r,ms));o.newTab(o.blankPlan());await w(250);o.suKeys(true);if(document.activeElement&&document.activeElement!==document.body)document.activeElement.blur();
      o.addObjs([{id:'cz',t:'room',name:'Site',pts:[[-2000,-2000],[20000,-2000],[20000,12000],[-2000,12000]],gid:null}]);o.fit();o.setSel([]);await w(200)});
    const sc=(x,y)=>ev(pg,([x,y])=>{const o=window.__osp,V=o.view(),pb=document.querySelector('#plan').getBoundingClientRect();return[pb.left+(x-V.x)*V.k,pb.top+(y-V.y)*V.k]},[x,y]);
    const last=()=>ev(pg,()=>{const o=window.__osp,S=o.S(),r=S.objs[S.objs.length-1];return{n:r.pts.length,pts:r.pts,past:o.past(),rooms:S.objs.filter(x=>x.t==='room').length}});
    await pg.keyboard.press('c');let a=await sc(4000,4000);await pg.mouse.click(a[0],a[1]);let b=await sc(5500,4000);await pg.mouse.move(b[0],b[1],{steps:4});await pg.keyboard.type('3000');await pg.keyboard.press('Enter');await pg.waitForTimeout(120);const c1=await last();
    await pg.keyboard.type('12s');await pg.keyboard.press('Enter');await pg.waitForTimeout(120);const c2=await last();
    await ev(pg,()=>window.__osp.setTool('su-polygon'));await pg.keyboard.type('6s');await pg.keyboard.press('Enter');a=await sc(12000,4000);await pg.mouse.click(a[0],a[1]);b=await sc(14000,4000);await pg.mouse.move(b[0],b[1],{steps:4});await pg.waitForTimeout(80);await pg.mouse.click(b[0],b[1]);await pg.waitForTimeout(120);const p1=await last();
    await ev(pg,()=>window.__osp.setTool('su-rrect'));a=await sc(2000,8000);await pg.mouse.click(a[0],a[1]);b=await sc(5000,11000);await pg.mouse.move(b[0],b[1],{steps:4});await pg.mouse.click(b[0],b[1]);await pg.mouse.move(b[0]+20,b[1]-20,{steps:3});await pg.keyboard.type('2000');await pg.keyboard.press('Enter');await pg.waitForTimeout(120);const r1=await last();
    await ev(pg,()=>window.__osp.suKeys(false));await pg.locator('#ptabs .ptab.on .x').click().catch(()=>{});await pg.waitForTimeout(300);pg.off('dialog',onD);
    const rad=c1.pts?Math.hypot(c1.pts[0][0]-4000,c1.pts[0][1]-4000):0,side=r1.pts?Math.hypot(r1.pts[1][0]-r1.pts[0][0],r1.pts[1][1]-r1.pts[0][1]):0,dep=r1.pts?Math.hypot(r1.pts[2][0]-r1.pts[1][0],r1.pts[2][1]-r1.pts[1][1]):0;
    add(R,'s-su-9','SketchUp fork test 9: Circle makes a 24-sided round room of radius 3,000 from a click and a typed radius; 12s straight after makes it 12-sided in the same Undo step; Polygon with 6s typed first makes a six-sided room; Rotated rectangle takes a side at 45° (4,243 mm) and a typed depth of 2,000',
      c1.n===24&&Math.abs(rad-3000)<=2&&c2.n===12&&c2.past===c1.past&&p1.n===6&&r1.n===4&&Math.abs(side-4243)<=2&&Math.abs(dep-2000)<=2&&pg.errs.length===errs0,{c1:{n:c1.n,rad,past:c1.past},c2:{n:c2.n,past:c2.past},p1:p1.n,r1:{n:r1.n,side,dep},errs:pg.errs.slice(errs0,errs0+3)})}
  return R}},
   /* SketchUp fork test 10: Arc (A) makes a curved wall from two ends and a typed bulge; in 3D, Move drags a desk across the floor and Rotate turns it; the up arrow during a 3D move lifts it on the blue axis by a typed height; colour by tag tints items */
{id:'s-su-10',from:'desktop',open:{sample:true},
 run:async(pg,{b,add})=>{const R=[],e0=()=>pg.errs.length;
   {const errs0=pg.errs.length;const onD=d=>d.accept().catch(()=>{});pg.on('dialog',onD);
    await ev(pg,async()=>{const o=window.__osp,w=ms=>new Promise(r=>setTimeout(r,ms));o.newTab(o.blankPlan());await w(250);o.suKeys(true);if(document.activeElement&&document.activeElement!==document.body)document.activeElement.blur();
      o.addObjs([{id:'ad',t:'item',name:'Desk',code:'D',cat:'Custom',shape:'rect',w:1600,d:800,h:750,a:0,seats:0,cf:0,cb:0,x:4000,y:3000,r:0,gid:null},{id:'ar',t:'room',name:'Hall',pts:[[0,0],[8000,0],[8000,6000],[0,6000]],gid:null}]);o.fit();o.setSel([]);await w(200)});
    const sc=(x,y)=>ev(pg,([x,y])=>{const o=window.__osp,V=o.view(),pb=document.querySelector('#plan').getBoundingClientRect();return[pb.left+(x-V.x)*V.k,pb.top+(y-V.y)*V.k]},[x,y]);
    await pg.keyboard.press('a');let a=await sc(1000,5000),b=await sc(7000,5000);await pg.mouse.click(a[0],a[1]);await pg.mouse.move(b[0],b[1],{steps:3});await pg.mouse.click(b[0],b[1]);await pg.mouse.move(b[0]-100,b[1]+40,{steps:3});await pg.keyboard.type('800');await pg.keyboard.press('Enter');await pg.waitForTimeout(120);
    const arc=await ev(pg,()=>{const S=window.__osp.S(),w=S.objs[S.objs.length-1];return{t:w.t,b:w.bulge?w.bulge[0]:0,pts:w.pts}});
    await pg.keyboard.press('Escape');
    const d3=await ev(pg,async()=>{const o=window.__osp,w=ms=>new Promise(r=>setTimeout(r,ms));o.setSel([]);o.set3D(true);await w(2500);o.suView('top');await w(300);o.setTool('su-move');await w(100);const T=o.T3(),cv=document.querySelector('#v3c'),r=cv.getBoundingClientRect();const pr=(x,y,z)=>{const v=new T.THREE.Vector3(x,y,z).project(T.camera);return[r.left+(v.x+1)/2*r.width,r.top+(1-v.y)/2*r.height]};return{p:pr(4,0.75,3),q:pr(5,0.75,3)}});
    await pg.mouse.move(d3.p[0],d3.p[1]);await pg.mouse.down();await pg.mouse.move(d3.q[0],d3.q[1],{steps:6});await pg.mouse.up();await pg.waitForTimeout(400);
    const m3=await ev(pg,()=>{const d=window.__osp.byId('ad');return{x:d.x,y:d.y,past:window.__osp.past()}});
    const r3=await ev(pg,async()=>{const o=window.__osp,w=ms=>new Promise(r=>setTimeout(r,ms));o.setTool('su-rotate');await w(100);const T=o.T3(),cv=document.querySelector('#v3c'),r=cv.getBoundingClientRect(),d=o.byId('ad');const pr=(x,y,z)=>{const v=new T.THREE.Vector3(x,y,z).project(T.camera);return[r.left+(v.x+1)/2*r.width,r.top+(1-v.y)/2*r.height]};return{c:pr(d.x/1000,0.75,d.y/1000),s:pr(d.x/1000+0.7,0.75,d.y/1000),e:pr(d.x/1000,0.75,d.y/1000+0.7)}});
    await pg.mouse.move(r3.s[0],r3.s[1]);await pg.mouse.down();for(let i=1;i<=8;i++){const t=i/8*Math.PI/2,c=r3.c,dx=r3.s[0]-c[0],dy=r3.s[1]-c[1];await pg.mouse.move(c[0]+dx*Math.cos(t)-dy*Math.sin(t),c[1]+dx*Math.sin(t)+dy*Math.cos(t));await pg.waitForTimeout(30)}await pg.mouse.up();await pg.waitForTimeout(400);
    const rr=await ev(pg,()=>window.__osp.byId('ad').r);
    const z=await ev(pg,async()=>{const o=window.__osp,w=ms=>new Promise(r=>setTimeout(r,ms));o.setTool('su-move');o.suMoveStart(['ad'],[o.byId('ad').x,o.byId('ad').y]);const m=o.SU().mv;m.akey='z';m.z0=[['ad',0]];o.suType('500');await w(300);const z=o.byId('ad').z;o.suTagColours(true);await w(50);const tc=(document.querySelector('#su-tagcol')||{}).textContent||'';o.suTagColours(false);o.set3D(false);o.suKeys(false);return{z,tc:tc.length>0}});
    await pg.locator('#ptabs .ptab.on .x').click().catch(()=>{});await pg.waitForTimeout(300);pg.off('dialog',onD);
    add(R,'s-su-10','SketchUp fork test 10: Arc makes a wall from two clicks that bows 800 mm (typed); in 3D, Move drags a desk about 1 m along the floor in one Undo step and Rotate turns it about 90°; the up arrow during a 3D move lifts it by a typed 500 mm; colour by tag tints items',
      arc.t==='wall'&&Math.abs(arc.b)===800&&m3.x>4600&&m3.x<5400&&Math.abs(m3.y-3000)<200&&rr&&Math.abs(((rr%360)+360)%360-90)<=16&&z.z===500&&z.tc&&pg.errs.length===errs0,{arc,m3,rr,z,errs:pg.errs.slice(errs0,errs0+3)})}
  return R}},
   /* SketchUp fork test 11: components. A desk and chair made into a component, copied by Move with Ctrl and by Rotate with Ctrl (each copy keeps ids of its own); editing inside one copy and leaving updates the others, turned copies turned; one Undo step; the Outliner lists the component and its copies; Make unique splits a copy off */
{id:'s-su-11',from:'desktop',open:{sample:true},
 run:async(pg,{b,add})=>{const R=[],e0=()=>pg.errs.length;
   {const errs0=pg.errs.length;const onD=d=>d.accept().catch(()=>{});pg.on('dialog',onD);
    const r=await ev(pg,async()=>{const o=window.__osp,w=ms=>new Promise(r=>setTimeout(r,ms));o.newTab(o.blankPlan());await w(250);o.suKeys(true);
      const it=(id,x,y,ww,dd)=>({id,t:'item',name:id,code:'D',cat:'Custom',shape:'rect',w:ww,d:dd,h:750,a:0,seats:0,cf:0,cb:0,x,y,r:0,gid:null});o.addObjs([it('cd',2000,2000,1600,800),it('cc',2000,2800,500,500)]);o.setSel(['cd','cc']);
      const pm=o.past();const pr=o.suCompMake();await w(150);const d=o.byId('cd').cmp,g1=o.byId('cd').gid;const made=!!d&&o.past()===pm+1;
      o.setTool('su-move');o.suMoveStart(['cd','cc'],[2000,2000]);o.suCopyToggle();o.suMoveApply([5000,0]);o.suMoveCommit();
      o.setTool('su-rotate');o.suRotStart(['cd','cc'],[2000,2000]);o.suRotRef([3000,2000]);o.suCopyToggle();o.suRotApply(90);o.suRotCommit();o.setTool('select');
      const ids=o.S().objs.map(x=>x.id),uniq=new Set(ids).size===ids.length;
      const inst=()=>{const by={};o.S().objs.forEach(x=>{if(x.cmp===d)(by[x.gid]=by[x.gid]||{})[x.name]=[x.x,x.y]});return by};
      const p0=o.past();o.suGroupEnter(g1);o.byId('cc').x+=500;o.suGroupLeave();const after=inst(),p1=o.past();
      const gs=Object.keys(after).filter(g=>g!==g1);const moved=gs.find(g=>after[g].cd[0]===7000),turned=gs.find(g=>after[g].cd[0]===2000);
      o.suOutlinerOpen();await w(60);const ol=document.querySelector('#su-ol-list').textContent;document.querySelector('#su-outliner [data-ol=x]').click();
      o.undo();const und=inst();o.redo();
      const tg=turned;o.setSel(o.S().objs.filter(x=>x.gid===tg).map(x=>x.id));o.suCompUnique();const nd=new Set(o.S().objs.filter(x=>x.cmp).map(x=>x.cmp)).size;o.suKeys(false);
      return{made,uniq,n:Object.keys(after).length,mv:moved&&after[moved].cc,tr:turned&&after[turned].cc,steps:p1-p0,ol,undone:moved&&und[moved]&&und[moved].cc,nd}});
    await pg.locator('#ptabs .ptab.on .x').click().catch(()=>{});await pg.waitForTimeout(300);pg.off('dialog',onD);
    const near=(a,b)=>a&&Math.abs(a[0]-b[0])<=1&&Math.abs(a[1]-b[1])<=1;
    add(R,'s-su-11','SketchUp fork test 11: a desk and chair made into a component (one Undo step); a Move copy and a Rotate copy each keep ids of their own; moving the chair 500 mm inside the first copy moves it in the moved copy (7,500, 2,800) and, turned 90°, in the turned copy (1,200, 2,500); the change is one Undo step and Undo restores the copies; the Outliner lists Component 1 with 3 copies; Make unique gives a second definition',
      r.made&&r.uniq&&r.n===3&&near(r.mv,[7500,2800])&&near(r.tr,[1200,2500])&&r.steps===1&&/Component 1\s*3 copies/.test(r.ol)&&near(r.undone,[7000,2800])&&r.nd===2&&pg.errs.length===errs0,{r,errs:pg.errs.slice(errs0,errs0+3)})}
  return R}},
   /* SketchUp fork test 12: hidden-line and sketchy styles draw edges and whiten faces, shaded removes them; section fill caps the cut walls; Materials sets the paint colour and opens Paint */
{id:'s-su-12',from:'desktop',open:{sample:true},
 run:async(pg,{b,add})=>{const R=[],e0=()=>pg.errs.length;
   {const errs0=pg.errs.length;const onD=d=>d.accept().catch(()=>{});pg.on('dialog',onD);
    const r=await ev(pg,async()=>{const o=window.__osp,w=ms=>new Promise(r=>setTimeout(r,ms));o.newTab(o.blankPlan());await w(250);o.suKeys(true);
      o.addObjs([{id:'yd',t:'item',name:'Desk',code:'D',cat:'Custom',shape:'rect',w:1600,d:800,h:750,a:0,seats:0,cf:0,cb:0,x:4000,y:3000,r:0,gid:null},{id:'yr',t:'room',name:'Hall',pts:[[0,0],[8000,0],[8000,6000],[0,6000]],gid:null}]);o.set3D(true);await w(2500);
      const T=o.T3(),edges=()=>T.group.children.filter(c=>c.userData.suEdge).length,caps=()=>T.group.children.filter(c=>c.userData.suCap).length;
      o.suStyle('hidden');await w(400);const e1=edges();let white=false;T.group.traverse(x=>{if(x.isMesh&&x.material&&x.material.color&&x.material.color.getHex()===0xffffff)white=true});
      o.suStyle('sketchy');await w(400);const e2=edges();o.suStyle('shaded');await w(400);const e3=edges();
      o.S().section={a:[-2000,3000],b:[10000,3000],on:true};o.set3D(false);await w(200);o.set3D(true);await w(2000);const c1=caps();o.S().section=null;o.set3D(false);await w(200);
      o.suMatsOpen();await w(60);const sw=document.querySelector('#su-mats [data-m="#a0522d"]');sw.click();await w(80);const hint=document.querySelector('#hint').textContent;const shut=document.querySelector('#su-mats').hidden;o.suKeys(false);return{e1,white,e2,e3,c1,hint:hint.slice(0,40),shut}});
    await pg.locator('#ptabs .ptab.on .x').click().catch(()=>{});await pg.waitForTimeout(300);pg.off('dialog',onD);
    add(R,'s-su-12','SketchUp fork test 12: hidden line draws edges and whitens faces, sketchy edges draws edges, shaded removes them; a section line across a room caps the two walls it cuts; picking Brick in Materials opens Paint',
      r.e1>0&&r.white&&r.e2>0&&r.e3===0&&r.c1===2&&/Paint/i.test(r.hint)&&r.shut&&pg.errs.length===errs0,{r,errs:pg.errs.slice(errs0,errs0+3)})}
  return R}},
   /* SketchUp fork test 13: the tools leave history and the other tabs alone. Esc on a Move gives Redo back; Ctrl+Z during a Move only puts it down; a radius typed before the centre is refused and Esc still leaves Circle; Scale keeps a curved wall's shape; an Offset deeper than the room is refused; the Outliner shows the true area; what is hidden in one tab is not hidden in the next */
{id:'s-su-13',from:'desktop',open:{sample:true},
 run:async(pg,{b,add})=>{const R=[],e0=()=>pg.errs.length;
   {const errs0=pg.errs.length;const onD=d=>d.accept().catch(()=>{});pg.on('dialog',onD);
    await ev(pg,async()=>{const o=window.__osp,w=ms=>new Promise(r=>setTimeout(r,ms));o.newTab(o.blankPlan());await w(250);o.suKeys(true);if(document.activeElement&&document.activeElement!==document.body)document.activeElement.blur();
      const it=(id,x)=>({id,t:'item',name:id,code:'D',cat:'Custom',shape:'rect',w:1600,d:800,h:750,a:0,seats:0,cf:0,cb:0,x,y:1500,r:0,gid:null});
      o.addObjs([{id:'hr',t:'room',name:'Hall',pts:[[0,0],[4000,0],[4000,3000],[0,3000]],gid:null},it('h1',2000),{id:'ha',t:'wall',pts:[[6000,0],[10000,0]],th:100,closed:false,gid:null,bulge:[800]}]);o.addObjs([it('h2',3000)]);o.undo();o.fit();o.setSel([]);await w(200);
      o.setTool('su-move');o.suMoveStart(['h1'],[2000,1500]);o.suMoveApply([500,0])});
    await pg.keyboard.press('Escape');await pg.waitForTimeout(80);
    const a1=await ev(pg,()=>{const o=window.__osp;const r={fut:o.future(),x:o.byId('h1').x,past:o.past()};o.setTool('su-move');o.suMoveStart(['h1'],[2000,1500]);o.suMoveApply([500,0]);return r});
    await pg.keyboard.press('Control+z');await pg.waitForTimeout(80);
    const a2=await ev(pg,()=>{const o=window.__osp;const R=q=>{const e=document.querySelector(q),b=e&&e.getBoundingClientRect();return b&&b.width?b:null},hits=(a,b)=>!!a&&!!b&&a.left<b.right&&a.right>b.left&&a.top<b.bottom&&a.bottom>b.top,dk=R('.dock');const r={mv:!!o.SU().mv,fut:o.future(),x:o.byId('h1').x,past:o.past(),under:['#vcb','#north','#b-view'].filter(q=>hits(R(q),dk)).join()};o.setTool('su-circle');return r});
    for(const k of '5000')await pg.keyboard.press(k);await pg.keyboard.press('Enter');await pg.waitForTimeout(60);const n1=await ev(pg,()=>window.__osp.S().objs.length);
    await pg.keyboard.press('Escape');await pg.waitForTimeout(80);const h1=await ev(pg,()=>document.querySelector('#hint').textContent);
    const a3=await ev(pg,async()=>{const o=window.__osp,w=ms=>new Promise(r=>setTimeout(r,ms));o.setTool('su-scale');o.suScaleStart(['ha'],[9000,500]);o.suScaleApply(2);o.suScaleCommit();const bulge=o.byId('ha').bulge[0];
      o.setTool('su-offset');o.suOffStart('hr');o.suOffPreview(-2500);const deep=o.SU().of.pts;o.suOffPreview(-500);const ok=o.SU().of.pts;o.setTool('select');
      o.suOutlinerOpen();const area=document.querySelector('#su-ol-list [data-ol=room]').textContent;document.querySelector('#su-outliner').hidden=true;
      o.setSel(['h1']);o.suHide(false);const hid=o.SU().hidden.size;o.newTab(o.blankPlan());await w(250);const hid2=o.SU().hidden.size;return{bulge,deep,ok:ok&&ok.length,area,hid,hid2}});
    await pg.locator('#ptabs .ptab.on .x').click().catch(()=>{});await pg.waitForTimeout(300);const hid3=await ev(pg,()=>window.__osp.SU().hidden.size);
    await ev(pg,()=>{window.__osp.suUnhide();window.__osp.suKeys(false)});await pg.locator('#ptabs .ptab.on .x').click().catch(()=>{});await pg.waitForTimeout(300);pg.off('dialog',onD);
    add(R,'s-su-13','SketchUp fork test 13: Esc on a Move puts the desk back and leaves Redo as it was; Ctrl+Z during a Move puts it down without taking an earlier step; a radius typed before the centre makes nothing and raises no error, and Esc then leaves Circle; Scale x2 doubles a curved wall\'s bow (800 to 1600); an Offset of 2,500 into a 4 × 3 m room is refused and 500 works; the Outliner shows 12.0 m²; the Measurements box, the north arrow and the 3D button are not under the dock; one hidden desk is not hidden in a new tab and is hidden again on coming back',
      a1.fut===1&&a1.x===2000&&!a2.mv&&a2.fut===1&&a2.x===2000&&a2.past===a1.past&&a2.under===''&&n1===3&&!/^Circle/.test(h1)&&a3.bulge===1600&&a3.deep===null&&a3.ok===4&&/12\.0 m²/.test(a3.area)&&a3.hid===1&&a3.hid2===0&&hid3===1&&pg.errs.length===errs0,{a1,a2,n1,h1:h1.slice(0,40),a3,hid3,errs:pg.errs.slice(errs0,errs0+3)})}
  return R}},
   /* found by the random actions on an iPad (24 Dec 2026): a pinch with Move, Rotate or Push/Pull put back what some earlier touch had selected, also when that was undone since */
{id:'s-su-pinch',run:async(pg,{add})=>{const R=[];const d=await ev(pg,async()=>{const o=window.__osp,w=ms=>new Promise(r=>setTimeout(r,ms)),svg=document.querySelector('#plan');o.newTab(o.blankPlan());await w(250);o.suKeys(true);
    const r=svg.getBoundingClientRect(),cx=r.left+r.width/2,cy=r.top+r.height/2,P=(t,id,x,y)=>svg.dispatchEvent(new PointerEvent(t,{pointerId:id,pointerType:'touch',isPrimary:id===11,button:t==='pointermove'?-1:0,buttons:t==='pointerup'?0:1,clientX:x,clientY:y,bubbles:true,cancelable:true}));
    const out={};for(const gone of [true,false])for(const tool of ['su-move','su-rotate','su-push']){o.S().objs=[{id:'rm1',t:'room',name:'Store',pts:[[0,0],[4000,0],[4000,3000],[0,3000]],gid:null}];o.setSel(['rm1']);o.setTool('select');P('pointerdown',11,cx+200,cy+150);P('pointerup',11,cx+200,cy+150);await w(30);
      if(gone)o.S().objs=[];o.setSel([]);o.setTool(tool);P('pointerdown',11,cx+200,cy+150);P('pointerdown',12,cx+260,cy+150);await w(30);out[tool+(gone?' gone':' there')]=[...o.sel()];P('pointerup',12,cx+260,cy+150);P('pointerup',11,cx+200,cy+150);await w(30)}return out});
   add(R,'s-su-pinch','A pinch with Move, Rotate or Push/Pull selects nothing: not an object an earlier touch had selected, and never one that is gone',Object.keys(d).length===6&&Object.values(d).every(x=>!x.length)&&!pg.errs.length,{...d,errs:pg.errs.slice(0,3)});return R}},
];
