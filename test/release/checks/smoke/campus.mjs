/* smoke checks: campus: paths, buildings, moving a building. Each check gets its own fresh page (see the folder runner in ../smoke.mjs).
   Moved here from the desktop group of smoke.mjs (12 Dec 2026) with their code unchanged: each opens the sample plan,
   as the group did first; from: names the group, whose "left no console errors" check also counts the errors on these pages.
   A check that records several ids lists the others in also: and records each with add(R,id,name,pass,detail) */
import {ev,C,fs} from './_lib.mjs';
export const checks=[
  /* 10 Dec 2026: the site between the buildings. In the Campus dialog a road, a sheltered linkway and a link bridge are drawn on the site map by clicks (points snap to
     building edges; Finish, a second click on the last point, or Enter ends a path); they are listed with their width and the bridge's floor, kept in the plan, and drawn in the campus 3D view */
{id:'s-campus-paths',from:'desktop',open:{sample:true},
 run:async(pg,{b,add})=>{const R=[],e0=()=>pg.errs.length;
  {const onD=d=>d.accept().catch(()=>{});pg.on('dialog',onD);
   await ev(pg,async()=>{const o=window.__osp,w=t=>new Promise(r=>setTimeout(r,t));/* opening the Campus dialog gives every open plan a place on the site, the first plan included: its own is put back afterwards */window.__site0={v:o.S().site};o.newTab(o.blankPlan());await w(250);o.S().name='Site A';o.aiRun([{do:'room',name:'Hall',x:0,y:0,w:30000,h:18000},{do:'add_floor',count:1}]);o.newTab(o.blankPlan());await w(250);o.S().name='Site B';o.aiRun([{do:'room',name:'Labs',x:0,y:0,w:24000,h:16000},{do:'add_floor',count:1}]);o.S().site={x:60000,y:4000,r:0,links:[]};o.campusOpen();await w(400)});
   const pt=(x,y)=>ev(pg,([x,y])=>{const s=document.querySelector('#campus-map'),p=new DOMPoint(x,y).matrixTransform(s.getScreenCTM());return[p.x,p.y]},[x,y]);
   const draw=async(kind,pts,end)=>{await pg.click(`[data-cg=draw][data-kind=${kind}]`);await pg.waitForTimeout(120);for(const q of pts){const p=await pt(q[0],q[1]);await pg.mouse.click(p[0],p[1]);await pg.waitForTimeout(120)}
     if(end==='btn')await pg.click('[data-cg=drawdone]');else if(end==='again'){const q=pts[pts.length-1],p=await pt(q[0],q[1]);await pg.mouse.click(p[0],p[1])}else await pg.keyboard.press('Enter');await pg.waitForTimeout(250)};
   await draw('road',[[-8000,26000],[95000,26000]],'btn');await draw('linkway',[[29800,9000],[60200,12000]],'again');await draw('bridge',[[30000,3000],[60000,6000]],'enter');
   const r=await ev(pg,async()=>{const o=window.__osp,w=t=>new Promise(r=>setTimeout(r,t)),q=s=>document.querySelector(s),P=o.S().site.paths||[];const map=q('#campus-map').querySelectorAll('polyline.pth').length,rows=[...document.querySelectorAll('[data-cp][data-cf=kind]')].map(e=>e.value).join();
     const wi=q('[data-cp="0"][data-cf=w]');wi.value='8';wi.dispatchEvent(new Event('change',{bubbles:true}));await w(150);const w8=(o.S().site.paths[0]||{}).w;
     q('[data-cg=view]').click();await w(1800);let n=0;o.T3().group.traverse(m=>{if(m.isMesh)n++});const shown=q('#campus-modal').hidden;
     return {kinds:P.map(k=>k.kind).join(),snap:P[1]&&P[1].pts.map(p=>p[0]).join(),level:P[2]&&P[2].level,cover:P[1]&&P[1].cover,map,rows,w8,n,shown,saved:JSON.parse(o.planJSON()).site.paths.length}});
   pg.off('dialog',onD);
   add(R,'s-campus-paths','Campus site layer: a road, a sheltered linkway and a link bridge drawn on the site map by clicks (ended by Finish, a second click on the last point, and Enter); linkway ends snap onto the two buildings\' edges; the three are listed, a width typed in the list is kept, the bridge sits at L2, the plan file holds them, and the campus 3D view draws them',
     r.kinds==='road,linkway,bridge'&&r.snap==='30000,60000'&&r.level==='L2'&&r.cover==='flat'&&r.map===3&&r.rows==='road,linkway,bridge'&&r.w8===8000&&r.saved===3&&r.shown&&r.n>40,r)}
  /* tidy: the campus view is switched off again, as the checks that follow expect to find it */await ev(pg,async()=>{const o=window.__osp,c0=window.confirm;document.querySelector('#campus-modal').hidden=true;o.BV().campus=false;{const c=document.querySelector('#v3-campus');if(c)c.checked=false}document.querySelector('#v2d').click();window.confirm=()=>true;try{for(const t of o.tabsRaw().slice(1))o.closeTab(t)}finally{window.confirm=c0}await new Promise(r=>setTimeout(r,200));if(window.__site0){if(window.__site0.v===undefined)delete o.S().site;else o.S().site=window.__site0.v;delete window.__site0}});
  return R}},
   /* 5.0.0 test 17: campus. Each open plan tab is a building with a place on the site; the Building view can draw them all with links; one campus file holds every plan and opens back into tabs; a floor with a smaller floor above it gets a roof */
{id:'s-campus',from:'desktop',open:{sample:true},
 run:async(pg,{b,add})=>{const R=[],e0=()=>pg.errs.length;
   {const errs0=pg.errs.length;const onDlg=d=>d.accept();pg.on('dialog',onDlg);
    const r=await ev(pg,async()=>{const o=window.__osp,tabs0=o.tabsRaw().length,home=o.curTab(),site0=home.S.site;const w=ms=>new Promise(r=>setTimeout(r,ms));
      o.newTab(o.blankPlan());o.aiRun([{do:'plan',name:'Campus block B'},{do:'room',name:'Hall',x:0,y:0,w:20000,h:12000},{do:'add_floor',count:1}]);const B=o.curTab();
      const R=o.campusRows(),rb=R.find(x=>x.t===B),ra=R.find(x=>x.t===home);
      o.campusSet(B,q=>{q.x=150000;q.y=5000;q.links=[{to:ra.name,from:'L1',w:3000}]});const undoable=o.past()>0;
      o.campusOpen();const txt=document.querySelector('#campus-body').textContent,rowsN=document.querySelectorAll('#campus-body [data-cf=x]').length,linkLen=/\d m/.test((document.querySelector('#campus-body [data-cf=w]')||{closest:()=>({textContent:''})}).closest('tr').textContent);
      document.querySelector('#campus-body [data-cg=view]').click();await w(2500);
      const T=o.T3(),meshes=[];T.group.traverse(m=>{if(m.isMesh)meshes.push(m)});const far=meshes.filter(m=>{const p=new T.THREE.Vector3();m.getWorldPosition(p);return p.x<-100}).length;
      const file=JSON.parse(o.campusFile());
      const out={tabs:o.tabsRaw().length-tabs0,undoable,rowsN,total:/Site total/.test(txt),linkLen,campus:o.BV().campus&&o.bldView(),far,plans:file.plans.length,campusFlag:file.campus===1,siteSaved:file.plans.some(p=>p.site&&p.site.x===150000&&p.site.links.length===1),closedByX:null};
      o.BV().campus=false;document.querySelector('#v3-campus').checked=false;document.querySelector('#v2d').click();home.S.site=site0;return out});
    await pg.locator('#ptabs .ptab.on .x').click();await pg.waitForTimeout(400);pg.off('dialog',onDlg);const back=await ev(pg,()=>({tabs:window.__osp.tabsRaw().length,name:window.__osp.S().name}));
    add(R,'s-campus','Campus: a second plan tab is a second building; its place on the site and a link are set (through Undo on the open plan), the Campus dialog lists every building with a site total and the link length, the Building view draws the other building at its position, and the campus file carries every plan with its site position and links',
      r.tabs===1&&r.undoable&&r.rowsN>=2&&r.total&&r.linkLen&&r.campus&&r.far>20&&r.plans>=2&&r.campusFlag&&r.siteSaved&&pg.errs.length===errs0,{r,back})}
  return R}},
   /* 5.0.0 test 18: the Campus site map. A building is dragged with the pointer (one Undo step on the open plan), its edge snaps onto a neighbour's, a click alone moves nothing, arrow keys nudge, Turn keeps it in place, and Add building from file opens the plan as a new building set clear of the others with the dialog still open */
{id:'s-campus-move',from:'desktop',open:{sample:true},
 run:async(pg,{b,add})=>{const R=[],e0=()=>pg.errs.length;
   {const errs0=pg.errs.length;const onDlg=d=>d.accept();pg.on('dialog',onDlg);
    await ev(pg,()=>{const o=window.__osp;window.__cm0={tabs:o.tabsRaw().length,home:o.curTab(),site:o.curTab().S.site};
      o.newTab(o.blankPlan());o.aiRun([{do:'plan',name:'Map block A'},{do:'room',name:'Hall',x:0,y:0,w:60000,h:30000}]);window.__cmA=o.curTab();
      o.newTab(o.blankPlan());o.aiRun([{do:'plan',name:'Map block B'},{do:'room',name:'Hall',x:0,y:0,w:30000,h:20000}]);
      const R=o.campusRows();R.forEach((r,k)=>{if(r.t!==window.__cmA&&r.t!==o.curTab())o.campusSet(r.t,q=>{q.x=-900000-k*200000;q.y=-900000})});
      o.campusSet(window.__cmA,q=>{q.x=0;q.y=0;q.r=0});o.campusSet(o.curTab(),q=>{q.x=100000;q.y=40000;q.r=0});o.campusOpen()});
    const site=()=>ev(pg,()=>{const o=window.__osp,s=o.S().site||{};return{x:s.x,y:s.y,r:s.r,past:o.past(),n:o.campusRows().length,open:!document.querySelector('#campus-modal').hidden,name:o.S().name}});
    const poly=async nm=>{const i=await ev(pg,nm=>window.__osp.campusRows().findIndex(r=>r.name===nm),nm);const bb=await pg.locator(`#campus-map g[data-cb="${i}"] polygon`).boundingBox();return bb};
    const s0=await site();let b=await poly('Map block B');const cx=b.x+b.width/2,cy=b.y+b.height/2;
    await pg.mouse.click(cx,cy);await pg.waitForTimeout(150);const sClick=await site();
    await pg.mouse.move(cx,cy);await pg.mouse.down();await pg.mouse.move(cx+20,cy-12,{steps:5});const read=await pg.textContent('#campus-read');await pg.mouse.up();await pg.waitForTimeout(200);const sDrag=await site();
    /* drag B until its left edge is a few pixels from A's right edge: it should land exactly on it */
    const a=await poly('Map block A');b=await poly('Map block B');const bx=b.x+b.width/2,by=b.y+b.height/2;
    await pg.mouse.move(bx,by);await pg.mouse.down();await pg.mouse.move(bx-(b.x-(a.x+a.width))+4,by,{steps:8});await pg.mouse.up();await pg.waitForTimeout(200);const sSnap=await site();
    await pg.keyboard.press('ArrowRight');await pg.keyboard.press('Shift+ArrowDown');await pg.waitForTimeout(100);const sKey=await site();
    const c0=await poly('Map block B');await pg.click('#campus-body [data-cg=turnr]');await pg.waitForTimeout(150);const c1=await poly('Map block B'),sTurn=await site();
    const fs=await import('fs'),os=await import('os'),path=await import('path');const fp=path.join(os.tmpdir(),'sb-campus-add.json');
    fs.writeFileSync(fp,await ev(pg,()=>{const j=JSON.parse(window.__osp.campusFile()).plans.find(p=>p.name==='Map block A');delete j.site;j.name='Map block C';return JSON.stringify(j)}));
    const [fc]=await Promise.all([pg.waitForEvent('filechooser'),pg.click('#campus-body [data-cg=add]')]);await fc.setFiles(fp);await pg.waitForTimeout(700);const sAdd=await site();
    const clear=await ev(pg,()=>{const o=window.__osp,R=o.campusRows().filter(r=>/^Map block/.test(r.name)),me=R.find(r=>r.name==='Map block C');return R.filter(r=>r!==me).every(r=>me.site.x>=r.site.x+ (r.site.r?20000:r.box.x1))});
    await ev(pg,()=>{document.querySelector('#campus-modal [data-cg=close]').click()});
    for(let k=0;k<3;k++){await pg.locator('#ptabs .ptab.on .x').click();await pg.waitForTimeout(350)}
    const back=await ev(pg,()=>{const o=window.__osp,m=window.__cm0;m.home.S.site=m.site;return{tabs:o.tabsRaw().length-m.tabs}});pg.off('dialog',onDlg);
    add(R,'s-campus-move','Campus site map: a click selects without moving; a drag moves the building in one Undo step and shows its position while dragging; an edge dragged near a neighbour lands exactly on it; arrow keys nudge 1 m and 10 m; Turn keeps the building where it stands; Add building from file opens the plan as a new building clear of the others with the dialog still open',
      sClick.x===s0.x&&sClick.y===s0.y&&sClick.past===s0.past&&sDrag.x>s0.x&&sDrag.y<s0.y&&sDrag.past===s0.past+1&&/East/.test(read)&&sSnap.x===60000&&sKey.x===61000&&sKey.y===sSnap.y+10000&&sTurn.r===90&&Math.abs((c0.x+c0.width/2)-(c1.x+c1.width/2))<3&&Math.abs(c0.width-c1.height)<3&&sAdd.n===s0.n+1&&sAdd.open&&sAdd.name==='Map block C'&&clear&&back.tabs===0&&pg.errs.length===errs0,{s0,sClick,sDrag,read,sSnap,sKey,sTurn,sAdd,clear,back})}
  return R}},
];
