/* smoke checks: supports and joints in 3D (owner, 21 Dec 2026, with a photo of a car-park ceiling: threaded hanger rods from the slab, band clamps on
   the pipes, flanges at the duct joints). Drawing values only, 3D only: never on the plan, never in the clash or headroom checks; the Tags option
   "Supports and joints (3D)" turns them off. Each check gets its own fresh page. Every check fails on the code before this work: there were no
   supports and no such Tags option. A new plan: the slab soffit is at 3,600 above the floor. */
import {ev,to3D} from './_lib.mjs';
const w=(pg,ms)=>pg.waitForTimeout(ms);
const ROOM={id:'r1',t:'room',name:'Car park',pts:[[0,0],[12000,0],[12000,9000],[0,9000]],gid:null};
const plan=async pg=>{await ev(pg,R=>{const o=window.__osp;o.newTab(o.blankPlan());o.addObjs(JSON.parse(JSON.stringify(R)),false);o.fit()},[ROOM]);await w(pg,300)};
const put=(pg,L)=>ev(pg,L=>{const o=window.__osp,out=[];L.forEach(([id,sys,a,b,x])=>{const r=o.svcNew([a,b],sys);r.id=id;Object.assign(r,x||{});out.push(r)});o.addObjs(out,false);o.selectIds([]);o.draw();return out.length},L);
/* the supports the 3D view drew: the merged meshes, and every vertex of them in mm (x, height, y) */
const sup=pg=>ev(pg,()=>{const T=window.__osp.T3(),M=[],V=[];T.scene.traverse(m=>{if(!m.isMesh||!m.userData||m.userData.svc!=='sup'||!m.visible)return;M.push(m.geometry.attributes.position.count);m.updateWorldMatrix(true,false);
  const P=m.geometry.attributes.position,v=new T.THREE.Vector3();for(let i=0;i<P.count;i++){v.fromBufferAttribute(P,i).applyMatrix4(m.matrixWorld);V.push([v.x*1000,v.y*1000,v.z*1000])}});return{M,V}});
/* the places rods meet the soffit within a band round a line along x at plan y (from x0 to x1), grouped by x */
const rodsAt=(V,y,band,x0,x1,sof)=>{const xs=V.filter(v=>Math.abs(v[1]-sof)<1&&Math.abs(v[2]-y)<=band&&v[0]>=x0&&v[0]<=x1).map(v=>v[0]).sort((a,b)=>a-b),g=[];xs.forEach(x=>{if(!g.length||x-g[g.length-1]>60)g.push(x)});return g};
const fin=(pg,d,ok)=>{d.errs=pg.errs.slice(0,3);d.ok=ok;return{pass:ok.every(Boolean)&&!pg.errs.length,detail:d}};
const DESK={sample:false,viewport:{width:1400,height:900}};
const T=(id,name,fn)=>({id,name,open:DESK,timeout:150000,run:async pg=>{const d={};try{await plan(pg);return fin(pg,d,await fn(pg,d))}catch(e){d.err=String(e).slice(0,300);return{pass:false,detail:d}}}});
export const checks=[
T('s-sup-rods','In 3D, an 8 m chilled water pipe hangs on 5 rods (one near each end, the rest at most 2,000 apart) and an 8 m supply duct on 5 pairs of rods either side of it (at most 2,400 apart), every rod reaching the slab soffit; the pipe has a band clamp at each rod and the duct a bearer under it and a flange every 1,200; all of it is a handful of merged meshes, not one per part',
 async(pg,d)=>{await put(pg,[['p1','chw',[2000,2000],[10000,2000]],['d1','sa',[2000,6000],[10000,6000]]]);const sof=await ev(pg,()=>window.__osp.svcSoffit());await to3D(pg);await w(pg,600);
   const S=await sup(pg);d.M=S.M;const top=Math.max(...S.V.map(v=>v[1]));const P=rodsAt(S.V,2000,20,1500,10500,sof),D=[rodsAt(S.V,6000-260,20,1500,10500,sof),rodsAt(S.V,6000+260,20,1500,10500,sof)];d.P=P.map(Math.round);d.D=D.map(a=>a.map(Math.round));
   /* the pipe's rods come down to its clamp, just over the pipe's top (soffit 380 above it) */const pv=await ev(pg,()=>{const o=window.__osp;return o.svcLevel(o.byId('p1'))});
   const clamp=S.V.some(v=>Math.abs(v[2]-2000)<70&&v[1]<pv.top&&v[1]>pv.bot&&Math.abs(v[0]-2300)<20);
   /* flanges: corners 25 outside the duct's 400 x 300 section */const fl=S.V.filter(v=>Math.abs(Math.abs(v[2]-6000)-225)<1).map(v=>Math.round(v[0]/10)*10);d.fl=[...new Set(fl)].length;
   const dl=await ev(pg,()=>{const o=window.__osp;return o.svcLevel(o.byId('d1'))}),bearer=S.V.some(v=>Math.abs(v[1]-(dl.bot-40))<1&&Math.abs(v[2]-6000)<350);
   return[S.M.length>=3&&S.M.length<=6,near(top,sof),P.length===5&&P.every((x,i)=>!i||x-P[i-1]<=2000+1),D.every(a=>a.length===5&&a.every((x,i)=>!i||x-a[i-1]<=2400+1)),clamp,bearer,d.fl>=12]}),
T('s-sup-switch','Tags › Services has "Supports and joints (3D)": by a real click it hides every rod, clamp and flange in 3D and brings them back; the plan never draws them, and neither the clash check nor the headroom check lists them (a run 2,100 above the floor with rods above it has no headroom row)',
 async(pg,d)=>{await put(pg,[['p1','chw',[2000,2000],[10000,2000]],['d1','sa',[2000,6000],[10000,6000],{z:2100,sd:undefined}]]);await ev(pg,()=>{const o=window.__osp,r=o.byId('d1');delete r.sd;o.draw()});
   const plan0=await ev(pg,()=>document.querySelector('#plan').innerHTML.length);await to3D(pg);await w(pg,600);const n0=(await sup(pg)).M.length;
   await ev(pg,()=>{document.querySelector('#t-layers').click()});await w(pg,300);await ev(pg,()=>{const x=document.querySelector('#ly-list [data-lysx]');if(x&&x.getAttribute('aria-expanded')!=='true')x.click()});await w(pg,300);
   d.row=await ev(pg,()=>{const b=document.querySelector('#ly-list [data-ly="sv_sup"]');return b?b.closest('.ly').textContent.trim():null});
   await pg.click('#ly-list [data-ly="sv_sup"]');await w(pg,900);const n1=(await sup(pg)).M.length,off=await ev(pg,()=>window.__osp.P().layers.sv_sup);
   await pg.click('#ly-list [data-ly="sv_sup"]');await w(pg,900);const n2=(await sup(pg)).M.length;
   await ev(pg,()=>document.querySelector('#v2d').click());await w(pg,400);const p=await ev(pg,()=>({svc:document.querySelectorAll('#plan [data-svc="sup"],#plan .svc-sup').length}));
   const ck=await ev(pg,()=>{const o=window.__osp;return{c:o.svcClashActive().length,h:o.svcCheckText?null:null}});const head=await ev(pg,()=>{const o=window.__osp;return o.svcHeadFloor?o.svcHeadFloor().length:o.aiRun([{do:'check',what:'services'}]).info.join(' ')});d.v={n0,n1,off,n2,p,ck,head};
   return[n0>=3,/Supports and joints \(3D\)/.test(d.row||''),n1===0&&off===false,n2===n0,p.svc===0,ck.c===0,head===0||/none below/.test(String(head))]})];
const near=(a,b,t=1)=>Math.abs(a-b)<=t;
