/* smoke checks: the Move tool. Each check gets its own fresh page (see the folder runner in ../smoke.mjs) */
export const checks=[
/* Move (SketchUp tool): a desk moved near another snaps its edges to that desk's edges, so desks butt up and line up (Jeff, 1 Dec 2026). Moved here from smoke.mjs (moveSnap) */
{id:'s-move-snap',name:'Move: a desk moved to a few pixels off another desk snaps to it, edges in line and butted (no gap, no overlap)',
  open:{viewport:{width:1300,height:850},sample:false},
  run:async(pg,{ev})=>{let d={};
    try{const errs=pg.pe;
    const ids=await ev(pg,()=>{const o=window.__osp;o.newTab(o.blankPlan());const l=o.LIB().find(x=>x.cat==='Workstation');const mk=(x,y)=>{const it=JSON.parse(JSON.stringify(l));return Object.assign({},{id:'ms'+Math.random().toString(36).slice(2,8),t:'item',code:l.code,name:l.name,cat:l.cat,shape:l.shape,w:l.w,d:l.d,h:l.h,x,y,r:0,gid:null})};const A=mk(2000,2000),B=mk(5000,5000);o.addObjs([A,B],false);o.fit();return [A.id,B.id]});
    await pg.waitForTimeout(300);const box=id=>ev(pg,id=>{const o=window.__osp.S().objs.find(x=>x.id===id);return {x:o.x,y:o.y,w:o.w,d:o.d}},id);const A=await box(ids[0]),B=await box(ids[1]);
    const scr=(x,y)=>ev(pg,([x,y])=>{const v=window.__osp.view(),r=document.querySelector('#plan').getBoundingClientRect();return [r.left+(x-v.x)*v.k,r.top+(y-v.y)*v.k]},[x,y]);
    await ev(pg,()=>window.__osp.setTool('su-move'));const a=await scr(B.x,B.y);await pg.mouse.click(a[0],a[1]);await pg.waitForTimeout(120);
    const k=await ev(pg,()=>window.__osp.view().k);const off=4/k;/* aim a few pixels off: the desk's left edge just right of A's, its back edge just below A's front */
    const t=await scr(A.x+off,A.y+A.d+off);await pg.mouse.move(t[0],t[1],{steps:8});await pg.waitForTimeout(80);await pg.mouse.click(t[0],t[1]);await pg.waitForTimeout(200);
    const B2=await box(ids[1]);d={A,B,B2,errs};d.ok=Math.abs(B2.x-A.x)<1&&Math.abs(B2.y-(A.y+A.d))<1&&!errs.length}catch(e){d.err=String(e).slice(0,200)}
    return {pass:!!d.ok,detail:d}}},
];
