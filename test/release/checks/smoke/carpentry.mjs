/* smoke checks: the Carpentry tool for built-in joinery (stage 2 of the conference room work, 16 Dec 2026).
   Each check gets its own fresh page (see the folder runner in ../smoke.mjs). Every check fails on the code before this work: there was no Carpentry
   button in the dock, no 'carp' shape and no carpentry part of the schedule. */
import {ev,to3D} from './_lib.mjs';
const w=(pg,ms)=>pg.waitForTimeout(ms);
/* these checks measure full-height carpentry against a ceiling at 2,800, so their plan is one with ceilings (no oc mark); full height in an open room is in slab-3000.mjs */
const room=async pg=>{await ev(pg,()=>{const o=window.__osp,p=o.blankPlan();delete p.oc;o.newTab(p);o.addObjs([{id:'cr1',t:'room',name:'Conference',pts:[[0,0],[9000,0],[9000,6000],[0,6000]]}],false);o.fit()});await w(pg,350)};
const scr=(pg,x,y)=>ev(pg,([x,y])=>{const v=window.__osp.view(),r=document.querySelector('#plan').getBoundingClientRect();return [r.left+(x-v.x)*v.k,r.top+(y-v.y)*v.k]},[x,y]);
const clickAt=async(pg,x,y)=>{const p=await scr(pg,x,y);await pg.mouse.move(p[0],p[1]);await pg.mouse.click(p[0],p[1]);await w(pg,200)};
const moveTo=async(pg,x,y)=>{const p=await scr(pg,x,y);await pg.mouse.move(p[0],p[1]);await w(pg,120)};
const carps=pg=>ev(pg,()=>window.__osp.S().objs.filter(x=>x.shape==='carp').map(x=>JSON.parse(JSON.stringify(x))));
const get=(pg,id)=>ev(pg,id=>{const o=window.__osp.byId(id);return o?JSON.parse(JSON.stringify(o)):null},id);
const wallT=pg=>ev(pg,()=>+window.__osp.P().wall||150);
const near=(a,b,t=3)=>Math.abs(a-b)<=t;
/* where the back edge of a run is: its centre less half its depth, against the way it faces */
const back=o=>{const t=(o.r||0)*Math.PI/180;return[o.x+Math.sin(t)*o.d/2,o.y-Math.cos(t)*o.d/2]};
const setF=async(pg,f,v,chk)=>{await ev(pg,([f,v,chk])=>{const e=document.querySelector(`#p-sel [data-f="${f}"]`);if(!e)throw new Error('no Details field '+f);if(chk!=null)e.checked=chk;else e.value=v;e.dispatchEvent(new Event('input',{bubbles:true}));e.dispatchEvent(new Event('change',{bubbles:true}))},[f,v,chk]);await w(pg,200)};
const pick=async(pg,id)=>{await ev(pg,id=>{const o=window.__osp;o.setTool('select');o.selectIds([id]);if(!o.P().insp)document.querySelector('#t-insp').click();o.showTab('sel')},id);await w(pg,250)};
const span3=(pg,id)=>ev(pg,id=>{const T=window.__osp.T3();let g=null;T.scene.traverse(x=>{if(!g&&x.userData&&x.userData.id===id&&x.children&&x.children.length)g=x});if(!g)return null;g.updateWorldMatrix(true,true);const b=new T.THREE.Box3().setFromObject(g);let n=0;g.traverse(x=>{if(x.isMesh)n++});return{lo:Math.round(b.min.y*1000),hi:Math.round(b.max.y*1000),meshes:n}},id);
export const checks=[
{id:'s-carp-draw',name:'Carpentry tool: the dock button starts it; clicking two points along a wall and Enter makes a bench seat that sits in the room with its back on the wall face; a typed length, a double-click end, Esc, X for the other side and a corner all work as they do for Walls; undo and redo',
 open:{sample:false},timeout:120000,
 run:async(pg)=>{const d={};try{await room(pg);const t=await wallT(pg);
   await pg.click('.dock [data-tool="carp"]');await w(pg,200);d.tool=await ev(pg,()=>({tool:window.__osp.tool(),on:!!document.querySelector('.dock .btn.on[data-tool="carp"]'),hint:(document.querySelector('#hint')||{}).textContent||''}));
   const ok1=d.tool.tool==='carp'&&d.tool.on&&/Carpentry/.test(d.tool.hint)&&/Bench seat/.test(d.tool.hint);
   /* along the back wall, clicked on the wall's centre line (where a room corner snaps): the run moves out to the face */
   await clickAt(pg,1000,6000);await clickAt(pg,8000,6000);await pg.keyboard.press('Enter');await w(pg,250);
   let L=await carps(pg);const a=L[0];d.a=a&&[a.cat,a.carp,a.w,a.d,a.h,a.x,a.y,a.r,a.back,a.t];
   const ok2=L.length===1&&a.t==='item'&&a.cat==='Carpentry'&&a.carp==='bench'&&near(a.w,7000,2)&&a.d===500&&a.h===450&&near(a.x,4500,2)&&near(a.y,6000-t/2-250,2)&&near(back(a)[1],6000-t/2,2)&&a.back===true&&(await ev(pg,()=>window.__osp.tool()))==='carp';
   /* a typed length, in the room: 1,500 along the way the pointer went */
   await clickAt(pg,2000,3000);await moveTo(pg,4000,3000);await pg.keyboard.type('1500');await pg.keyboard.press('Enter');await w(pg,150);await pg.keyboard.press('Enter');await w(pg,250);
   L=await carps(pg);const b=L[1];d.b=b&&[b.w,b.x,b.y,b.back];const ok3=L.length===2&&near(b.w,1500,2)&&near(b.x,2750,2)&&near(b.y,3250,2)&&!b.back;
   /* Esc half-way leaves nothing; the other side with X; a double-click ends */
   await clickAt(pg,2000,2000);await moveTo(pg,3000,2000);await pg.keyboard.press('Escape');await w(pg,200);const nEsc=(await carps(pg)).length;
   await pg.click('.dock [data-tool="carp"]');await w(pg,150);await pg.keyboard.press('x');await w(pg,100);await clickAt(pg,2000,2000);await clickAt(pg,5000,2000);await clickAt(pg,5000,2000);await w(pg,250);
   L=await carps(pg);const c=L[2];d.c=c&&[c.w,c.x,c.y,nEsc];const ok4=nEsc===2&&L.length===3&&near(c.w,3000,2)&&near(c.y,1750,2);
   /* round a corner, clicked on the room's corners: two pieces, each on its wall face, one butting into the other */
   await pg.click('.dock [data-tool="carp"]');await w(pg,150);await clickAt(pg,0,4500);await clickAt(pg,0,0);await clickAt(pg,3000,0);await pg.keyboard.press('Enter');await w(pg,250);
   L=await carps(pg);const p=L[3],q=L[4];d.pq=p&&q&&[[p.w,p.x,p.y],[q.w,q.x,q.y]];
   const ok5=L.length===5&&near(p.w,4500-t/2,2)&&near(p.x,t/2+250,2)&&near(q.w,3000-t/2-500,2)&&near(q.y,t/2+250,2)&&near(q.x-q.w/2,t/2+500,2);
   const past=await ev(pg,()=>window.__osp.past());await ev(pg,()=>window.__osp.undo());await w(pg,150);const nU=(await carps(pg)).length;await ev(pg,()=>window.__osp.redo());await w(pg,150);const nR=(await carps(pg)).length;d.undo=[nU,nR,past];const ok6=nU===3&&nR===5;
   d.errs=pg.errs.slice(0,3);d.ok=[ok1,ok2,ok3,ok4,ok5,ok6];return{pass:d.ok.every(Boolean)&&!pg.errs.length,detail:d}}catch(e){d.err=String(e).slice(0,300);return{pass:false,detail:d}}}},
{id:'s-carp-types',name:'Carpentry types: the seven types take their own depth and height, the full-height ones follow the ceiling, each draws its symbol on the plan; Details changes type, length, depth (the back stays on the wall), height, height above the floor, side and finish; the sizes for the next run can be changed and reset',
 open:{sample:false},timeout:120000,
 run:async(pg)=>{const d={};try{await room(pg);const t=await wallT(pg);
   const r=await ev(pg,()=>{const o=window.__osp,T=Object.keys(o.carpTypes()),its=[];T.forEach((k,i)=>its.push(...o.carpMake([[400+i*1200,0],[1400+i*1200,0]],k)));o.addObjs(its,false);
     return{types:T.join(),its:its.map(x=>[x.carp,x.d,x.h,!!x.fullh,x.name].join(':')),ids:its.map(x=>x.id)}});await w(pg,250);Object.assign(r,await ev(pg,ids=>({dom:ids.map(id=>{const g=document.querySelector(`#plan g[data-id="${id}"]`);return !!g&&/\bcat-carp\b/.test(g.getAttribute('class'))&&!!g.querySelector('rect.b')&&!!g.querySelector('path.d')}),fill:(e=>e?getComputedStyle(e).fill:'none')(document.querySelector('#plan g.cat-carp .b'))}),r.ids));
   d.r=r;const ok1=r.types==='bench,low,tall,table,shelf,panel,niche'&&r.its.join('|')==='bench:500:450:false:Bench seat|low:600:900:false:Low cabinet|tall:600:2800:true:Full-height cabinet|table:600:750:false:Built-in table|shelf:350:2100:false:Shelving|panel:50:2800:true:Wall panelling|niche:150:2800:true:TV niche'&&r.dom.every(Boolean)&&!/^rgba?\(0, 0, 0/.test(r.fill);
   const id=r.ids[0];await pick(pg,id);const o0=await get(pg,id),b0=back(o0);
   d.f=await ev(pg,()=>['carp','w','d','h','z','fullh','back','label'].map(f=>!!document.querySelector(`#p-sel [data-f="${f}"]`)).join());const ok2=d.f==='true,true,true,true,true,true,true,true';
   const past0=await ev(pg,()=>window.__osp.past());
   await setF(pg,'carp','low');let o=await get(pg,id);d.low=[o.carp,o.d,o.h,o.name,o.back];const ok3=o.carp==='low'&&o.d===600&&o.h===900&&o.name==='Low cabinet'&&o.back===undefined&&near(back(o)[1],b0[1],1)&&near(back(o)[1],t/2,1);
   await setF(pg,'d','800');await setF(pg,'w','2000');await setF(pg,'h','1100');await setF(pg,'z','300');o=await get(pg,id);d.ed=[o.d,o.w,o.h,o.z,o.x,o.y];
   const ok4=o.d===800&&o.w===2000&&o.h===1100&&o.z===300&&near(back(o)[1],t/2,1)&&near(o.y,t/2+400,1);
   await setF(pg,'fullh',null,true);o=await get(pg,id);d.full=[o.fullh,o.h];const ok5=o.fullh===true&&o.h===2500;await setF(pg,'h','900');o=await get(pg,id);const ok6=o.fullh===undefined&&o.h===900;
   await ev(pg,()=>document.querySelector('#p-sel [data-carp="flip"]').click());await w(pg,200);o=await get(pg,id);d.flip=[o.x,o.y,o.r];const ok7=near(back(o)[1],t/2,1)&&near(o.y,t/2-400,1);
   await ev(pg,()=>window.__osp.undo());await w(pg,150);o=await get(pg,id);const ok8=near(o.y,t/2+400,1)&&(await ev(pg,()=>window.__osp.past()))>past0;
   await pick(pg,id);await ev(pg,()=>document.querySelector('#p-sel [data-carpc="#6b4a32"]').click());await w(pg,200);o=await get(pg,id);d.col=[o.col,await ev(pg,id=>document.querySelector(`#plan g[data-id="${id}"]`).getAttribute('style'),id)];const ok9=o.col==='#6b4a32'&&/#6b4a32/.test(d.col[1]||'');
   /* the tool's own Details: sizes for the next run, kept per type */
   await pg.click('.dock [data-tool="carp"]');await w(pg,250);const setT=async(k,v)=>{await ev(pg,([k,v])=>{const e=document.querySelector(`#p-sel [data-ct="${k}"]`);if(!e)throw new Error('no tool field '+k);e.value=v;e.dispatchEvent(new Event('input',{bubbles:true}));e.dispatchEvent(new Event('change',{bubbles:true}))},[k,v]);await w(pg,200)};
   await setT('type','shelf');await setT('d','400');await setT('z','900');const sp=await ev(pg,()=>window.__osp.carpSpec());await clickAt(pg,1000,6000);await clickAt(pg,3000,6000);await pg.keyboard.press('Enter');await w(pg,250);
   const sh=(await carps(pg)).pop();d.sh=[sp,sh.carp,sh.d,sh.h,sh.z];const ok10=sp.d===400&&sp.z===900&&sh.carp==='shelf'&&sh.d===400&&sh.h===2100&&sh.z===900&&near(back(sh)[1],6000-t/2,2);
   await ev(pg,()=>document.querySelector('#p-sel [data-carp="reset"]').click());await w(pg,150);const sp2=await ev(pg,()=>window.__osp.carpSpec());const ok11=sp2.type==='shelf'&&sp2.d===350&&sp2.z===0;
   await ev(pg,()=>{const P=window.__osp.P();delete P.carp});
   d.errs=pg.errs.slice(0,3);d.ok=[ok1,ok2,ok3,ok4,ok5,ok6,ok7,ok8,ok9,ok10,ok11];return{pass:d.ok.every(Boolean)&&!pg.errs.length,detail:d}}catch(e){d.err=String(e).slice(0,300);return{pass:false,detail:d}}}},
{id:'s-carp-pushpull',name:'Tools on a run: Push/Pull sets its height in 3D and its depth on the plan (the back stays put), Move carries it, Rotate turns it, Duplicate and copy and paste keep its type and sizes, Delete removes it',
 open:{sample:false},timeout:120000,
 run:async(pg)=>{const d={};try{await room(pg);const t=await wallT(pg);
   const id=await ev(pg,()=>{const o=window.__osp,its=o.carpMake([[1000,0],[4000,0]],'tall');o.addObjs(its,false);return its[0].id});await w(pg,200);const o0=await get(pg,id);
   const r=await ev(pg,async id=>{const o=window.__osp,w=ms=>new Promise(r=>setTimeout(r,ms)),g=()=>JSON.parse(JSON.stringify(o.byId(id))),out={};
     o.setTool('su-push');o.suPPStart(id);out.lab2=o.SU().pp.t.label;o.suPPSet(750);o.suPPCommit();await w(150);out.dep=g();
     o.setTool('su-move');o.suMoveStart([id],[o.byId(id).x,o.byId(id).y]);o.suMoveApply([500,1000]);o.suMoveCommit();await w(150);out.mv=g();
     o.setTool('select');o.selectIds([id]);o.rotateSel(90);await w(100);out.rot=g().r;o.undo();await w(100);return out},id);
   d.r=[r.lab2,r.dep.d,r.dep.y,r.mv.x,r.mv.y,r.rot];
   const ok1=r.lab2==='Depth'&&r.dep.d===750&&near(r.dep.y,t/2+375,1)&&near(r.mv.x,o0.x+500,1)&&near(r.mv.y,t/2+375+1000,1)&&near(((r.rot-o0.r)%360+360)%360,90);
   await to3D(pg);const s0=await span3(pg,id);
   const h=await ev(pg,async id=>{const o=window.__osp,w=ms=>new Promise(r=>setTimeout(r,ms));o.setTool('su-push');o.suPPStart(id);const lab=o.SU().pp.t.label,v0=o.SU().pp.t.get();o.suPPSet(1800);o.suPPCommit();await w(400);const q=o.byId(id);return{lab,v0,h:q.h,fullh:q.fullh}},id);await w(pg,300);const s1=await span3(pg,id);
   d.h=[h,s0,s1];const ok2=h.lab==='Height'&&h.v0===2800&&h.h===1800&&h.fullh===undefined&&!!s0&&near(s0.hi,2800,10)&&!!s1&&near(s1.hi,1800,10);
   await ev(pg,()=>window.__osp.set3D(false));await w(pg,300);await pick(pg,id);await ev(pg,()=>document.querySelector('#p-sel [data-act="dup"]').click());await w(pg,200);
   await ev(pg,id=>{window.__osp.setTool('select');window.__osp.selectIds([id]);if(document.activeElement&&document.activeElement.blur)document.activeElement.blur()},id);await pg.mouse.move(700,450);const mod=process.platform==='darwin'?'Meta':'Control';await pg.keyboard.press(mod+'+c');await w(pg,150);await pg.keyboard.press(mod+'+v');await w(pg,300);
   d.cp=(await carps(pg)).map(x=>[x.carp,x.w,x.d,x.h].join(':'));const ok3=d.cp.length===3&&d.cp.every(x=>x==='tall:3000:750:1800');
   await ev(pg,id=>{window.__osp.selectIds([id]);if(document.activeElement&&document.activeElement.blur)document.activeElement.blur()},id);await pg.keyboard.press('Delete');await w(pg,200);const ok4=(await carps(pg)).length===2&&!(await get(pg,id));
   d.errs=pg.errs.slice(0,3);d.ok=[ok1,ok2,ok3,ok4];return{pass:d.ok.every(Boolean)&&!pg.errs.length,detail:d}}catch(e){d.err=String(e).slice(0,300);return{pass:false,detail:d}}}},
{id:'s-carp-save',name:'Carpentry is kept: saving and opening a plan keeps every run with its type and sizes and the plan format is still 8; the Carpentry layer hides and shows the runs on its own',
 open:{sample:false},timeout:120000,
 run:async(pg)=>{const d={};try{await room(pg);
   const sv=await ev(pg,async()=>{const o=window.__osp,its=[...o.carpMake([[1000,6000],[8000,6000]],'bench'),...o.carpMake([[0,4000],[0,0],[3000,0]],'tall'),...o.carpMake([[9000,1500],[9000,4500]],'niche')];its[0].z=0;its[1].col='#6b4a32';o.addObjs(its,false);
     const desk=o.itemFromLib(o.LIB().find(l=>l.code==='WS1260'),4500,3000);o.addObjs([desk],false);
     const sig=l=>l.filter(x=>x.shape==='carp').map(x=>[x.carp,x.w,x.d,x.h,x.z||0,!!x.fullh,!!x.back,x.col||'',x.nw||'',x.x,x.y,x.r].join(':')).sort().join('|');const before=sig(o.S().objs),j=o.planJSON(),p=JSON.parse(j);
     o.openPlanText(j,null,'t.json');await new Promise(r=>setTimeout(r,300));const after=sig(o.S().objs);const m=o.migratePlan(JSON.parse(j));
     return{v:p.v,PLAN_V:o.PLAN_V,n:p.objs.filter(x=>x.shape==='carp').length,same:before===after,mig:sig(m.plan.objs)===before,mv:m.plan.v,before}});d.sv=sv;
   const ok1=sv.v===8&&sv.PLAN_V===8&&sv.mv===8&&sv.n===4&&sv.same&&sv.mig&&/niche:3000:150:2800:0:true:false::1800/.test(sv.before)&&/bench:7000:500:450:0:false:true/.test(sv.before);
   /* the layer: Carpentry off hides the runs and leaves the desk; on brings them back */
   const vis=()=>ev(pg,()=>({carp:document.querySelectorAll('#plan g.cat-carp').length,desk:document.querySelectorAll('#plan g.cat-ws').length}));const v0=await vis();
   await ev(pg,()=>document.querySelector('#t-layers').click());await w(pg,200);const row=await ev(pg,()=>{const b=document.querySelector('#ly-list [data-ly="carp"]');return b?b.closest('.ly').textContent.trim():null});await ev(pg,()=>document.querySelector('#ly-list [data-ly="carp"]').click());await w(pg,250);const v1=await vis();
   await ev(pg,()=>document.querySelector('#ly-list [data-ly="carp"]').click());await w(pg,250);const v2=await vis();await pg.keyboard.press('Escape');d.ly=[row,v0,v1,v2];
   const ok2=row==='Carpentry'&&v0.carp===4&&v0.desk===1&&v1.carp===0&&v1.desk===1&&v2.carp===4;
   d.errs=pg.errs.slice(0,3);d.ok=[ok1,ok2];return{pass:d.ok.every(Boolean)&&!pg.errs.length,detail:d}}catch(e){d.err=String(e).slice(0,300);return{pass:false,detail:d}}}},
{id:'s-carp-schedule',name:'Schedule: carpentry has its own section, one line per type and size with the number of runs, the length in m and the front area in m2, and the CSV carries it; it is not counted as furniture and has no rate',
 open:{sample:false},timeout:120000,
 run:async(pg)=>{const d={};try{await room(pg);
   const r=await ev(pg,()=>{const o=window.__osp,its=[...o.carpMake([[1000,6000],[4000,6000]],'bench'),...o.carpMake([[5000,6000],[7000,6000]],'bench'),...o.carpMake([[1000,0],[3400,0]],'tall')];o.addObjs(its,false);o.addObjs([o.itemFromLib(o.LIB().find(l=>l.code==='WS1260'),4500,3000)],false);
     const S=o.schedData(),rows=o.schedRows(),hi=rows.findIndex(x=>x[0]==='Carpentry');o.showTab('sch');const txt=document.querySelector('#p-sch').textContent;o.showTab('sel');
     return{carp:S.carp.map(c=>[c.type,c.name,c.d,c.h,c.qty,c.len.toFixed(2),c.area.toFixed(2)].join(':')),lines:S.lines.map(l=>l.code).join(),count:S.count,furn:S.furn,head:hi<0?null:rows[hi+1].join('|'),rows:hi<0?[]:[rows[hi+2].join('|'),rows[hi+3].join('|')],txt:/Carpentry/.test(txt)&&/Bench seat/.test(txt)&&/5\.00/.test(txt)&&/6\.72/.test(txt),rate:rows.slice(hi,hi+4).some(x=>x.some(c=>/rate|amount|cost|\$/i.test(String(c))))}});d.r=r;
   const ok1=r.carp.join('|')==='bench:Bench seat:500:450:2:5.00:2.25|tall:Full-height cabinet:600:2800:1:2.40:6.72';
   const ok2=r.lines==='WS1260'&&r.count===1&&r.furn===1;
   const ok3=r.head==='Type|Depth mm|Height mm|Above floor mm|Runs|Length m|Front area m2'&&r.rows[0]==='Bench seat|500|450|0|2|5.00|2.25'&&r.rows[1]==='Full-height cabinet|600|2800|0|1|2.40|6.72'&&r.txt&&!r.rate;
   d.errs=pg.errs.slice(0,3);d.ok=[ok1,ok2,ok3];return{pass:d.ok.every(Boolean)&&!pg.errs.length,detail:d}}catch(e){d.err=String(e).slice(0,300);return{pass:false,detail:d}}}},
{id:'s-carp-3d',name:'Carpentry in 3D and Walk: each type has a model of its own height (a bench with its back, a full-height cabinet to the ceiling, a shelf lifted off the floor); a run blocks the walker unless it is above head height; a wall display sits on wall panelling and inside a TV niche, and is not an overlap there',
 open:{sample:false},timeout:150000,
 run:async(pg)=>{const d={};try{await room(pg);const t=await wallT(pg);
   const r=await ev(pg,async()=>{const o=window.__osp,w=ms=>new Promise(r=>setTimeout(r,ms)),mk=(p,k)=>o.carpMake(p,k)[0];
     const bench=mk([[1000,6000],[4000,6000]],'bench'),tall=mk([[0,1000],[0,3000]],'tall'),hi=mk([[5000,6000],[7000,6000]],'shelf'),niche=mk([[9000,1500],[9000,4500]],'niche'),panel=mk([[3000,0],[7000,0]],'panel'),low=mk([[7500,0],[8500,0]],'low'),tab=mk([[0,4000],[0,5500]],'table');
     hi.z=2100;hi.h=300;o.addObjs([bench,tall,hi,niche,panel,low,tab],false);
     /* a display moved to the niche wall and one to the panelled wall */
     const L=o.LIB().find(l=>l.code==='DSP65'),a=o.itemFromLib(L,4500,3000),b=o.itemFromLib(L,4500,3000);o.addObjs([a,b],false);o.setTool('su-move');
     o.suMoveStart([a.id],[a.x,a.y]);o.suMoveApply([8700-a.x,0]);o.suMoveCommit();await w(120);o.suMoveStart([b.id],[b.x,b.y]);o.suMoveApply([500,400-b.y]);o.suMoveCommit();await w(120);o.setTool('select');
     o.P().clash=true;o.computeClash();const bad=o.clashCache().bad;const g=x=>JSON.parse(JSON.stringify(o.byId(x.id)));
     return{ids:{bench:bench.id,tall:tall.id,hi:hi.id,niche:niche.id,panel:panel.id,low:low.id,tab:tab.id,a:a.id,b:b.id},a:g(a),b:g(b),clash:[bad.has(a.id),bad.has(b.id),bad.has(niche.id),bad.has(panel.id)]}});
   d.ab=[[r.a.x,r.a.y,r.a.r],[r.b.x,r.b.y,r.b.r],r.clash];
   /* niche: 150 deep with a 100 recess, so the recess back is 50 off the wall face; panelling is 50 deep */
   const ok1=near(r.a.x,9000-t/2-50-r.a.d/2-5,1.5)&&near(r.a.y,3000,60)&&near(r.b.y,t/2+50+r.b.d/2+5,1.5)&&near(r.b.x,5000,60)&&r.clash.every(x=>!x);
   await to3D(pg);const S={};for(const k of Object.keys(r.ids))S[k]=await span3(pg,r.ids[k]);d.S=S;
   const ok2=Object.values(S).every(s=>s&&s.meshes>=1&&s.hi>s.lo)&&near(S.bench.lo,0,6)&&near(S.bench.hi,850,10)&&S.bench.meshes>=3&&near(S.tall.hi,2800,10)&&S.tall.meshes>=3&&near(S.hi.lo,2100,6)&&near(S.hi.hi,2400,10)&&near(S.niche.hi,2800,10)&&S.niche.meshes>=2&&near(S.panel.hi,2800,10)&&near(S.low.hi,900,10)&&near(S.tab.hi,750,10)&&S.tab.meshes>=2;
   /* what blocks the walker: every run on the floor, not the shelf above head height */
   const cols=await ev(pg,ids=>{const o=window.__osp,T=o.T3(),hit=id=>{const q=o.byId(id);return(T.cols||[]).some(c=>c.poly&&c.poly.length>=3&&(()=>{let x0=1e9,x1=-1e9,y0=1e9,y1=-1e9;c.poly.forEach(p=>{x0=Math.min(x0,p[0]);x1=Math.max(x1,p[0]);y0=Math.min(y0,p[1]);y1=Math.max(y1,p[1])});return q.x>x0&&q.x<x1&&q.y>y0&&q.y<y1&&(x1-x0)*(y1-y0)<q.w*q.d*1.3})())};return{bench:hit(ids.bench),tall:hit(ids.tall),low:hit(ids.low),niche:hit(ids.niche),hi:hit(ids.hi)}},r.ids);d.cols=cols;
   const ok3=cols.bench&&cols.tall&&cols.low&&cols.niche&&!cols.hi;
   d.errs=pg.errs.slice(0,3);d.ok=[ok1,ok2,ok3];return{pass:d.ok.every(Boolean)&&!pg.errs.length,detail:d}}catch(e){d.err=String(e).slice(0,300);return{pass:false,detail:d}}}},
{id:'p-carp-phone',name:'Phone: Carpentry is a tile in the Draw sheet; a strip above the bar picks the type; two taps along a wall and Done make the run; its Details (type, length, depth, height, above floor, side, finish) fit the screen',
 open:{phone:true,sample:false},timeout:120000,
 run:async(pg)=>{const d={};try{await room(pg);const t=await wallT(pg);const tap=async(x,y)=>{const p=await scr(pg,x,y);await pg.touchscreen.tap(p[0],p[1]);await w(pg,300)};
   await pg.tap('#mbar [data-m="draw"]');await w(pg,250);const tile=await ev(pg,()=>{const b=document.querySelector('#msheet [data-pt="carp"]');return b?b.textContent.trim():null});await pg.tap('#msheet [data-pt="carp"]');await w(pg,300);
   d.st=await ev(pg,()=>{const s=document.querySelector('#carpstrip'),r=s&&s.getBoundingClientRect(),bar=document.querySelector('#mbar').getBoundingClientRect();return{tool:window.__osp.tool(),lab:document.querySelector('#mbar [data-m=draw] span').textContent,strip:!!s&&!s.hidden,l:r&&Math.round(r.left),r:r&&Math.round(r.right),b:r&&Math.round(r.bottom),barTop:Math.round(bar.top),vw:innerWidth,opts:s?s.querySelectorAll('option').length:0}});
   const ok1=tile==='Carpentry'&&d.st.tool==='carp'&&d.st.lab==='Carpentry'&&d.st.strip&&d.st.l>=0&&d.st.r<=d.st.vw&&d.st.b<=d.st.barTop+1&&d.st.opts===7;
   await ev(pg,()=>{const s=document.querySelector('#carpstrip select');s.value='low';s.dispatchEvent(new Event('change',{bubbles:true}))});await w(pg,150);
   await tap(1000,0);await tap(6000,0);const mid=await ev(pg,()=>({strip:!document.querySelector('#carpstrip').hidden,bar:!document.querySelector('#polybar').hidden}));await pg.tap('#polybar [data-pb="done"]');await w(pg,350);
   const a=(await carps(pg))[0];d.a=a&&[a.carp,a.w,a.d,a.h,a.y];const ok2=!mid.strip&&mid.bar&&!!a&&a.carp==='low'&&near(a.w,5000,2)&&near(a.y,t/2+300,2);
   await pick(pg,a.id);await w(pg,300);
   d.f=await ev(pg,()=>{const vw=innerWidth,bad=[];['[data-f="carp"]','[data-f="w"]','[data-f="d"]','[data-f="h"]','[data-f="z"]','[data-carp="flip"]','[data-carpc]'].forEach(s=>{const e=document.querySelector('#p-sel '+s);if(!e){bad.push(s+' missing');return}e.scrollIntoView({block:'center'});const r=e.getBoundingClientRect();if(r.width<30||r.left<0||r.right>vw+0.5)bad.push(s+' '+Math.round(r.left)+'..'+Math.round(r.right))});return{bad,vw,sw:document.querySelector('#p-sel').scrollWidth,cw:document.querySelector('#p-sel').clientWidth}});
   const ok3=!d.f.bad.length&&d.f.sw<=d.f.cw+1;await ev(pg,()=>{delete window.__osp.P().carp});
   d.errs=pg.errs.slice(0,3);d.ok=[ok1,ok2,ok3];return{pass:d.ok.every(Boolean)&&!pg.errs.length,detail:d}}catch(e){d.err=String(e).slice(0,300);return{pass:false,detail:d}}}},
];
