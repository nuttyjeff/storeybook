/* smoke checks: drops to plant and fittings (backlog items "Drops to plant and fittings" and "Connections compare heights too", 20 Dec 2026).
   A run end over plant or a fitting it serves comes down to it through a vertical piece, made at once, drawn in 3D, counted in the schedule, part of the
   clash check and left out of the headroom check; an end over a unit with no drop is listed as connected on plan only, with Drop to it.
   Every check fails on the code before this work: runs stayed at their own level and connected on plan only, and nothing made or listed a drop. */
import {ev,to3D} from './_lib.mjs';
const w=(pg,ms)=>pg.waitForTimeout(ms);
const ROOM={id:'r1',t:'room',name:'Plant room',pts:[[0,0],[9000,0],[9000,6000],[0,6000]],gid:null};
/* a new plan; objs already in it when it opens count as an old plan's (no drops are added to them) */
const plan=async(pg,objs)=>{await ev(pg,R=>{const o=window.__osp,p=o.blankPlan();o.newTab(p);o.addObjs(R,false);o.fit()},[ROOM]);await w(pg,300);if(objs)await put(pg,objs)};
const mk=L=>{const o=window.__osp,out=[];L.forEach(q=>{if(q.run){const[id,sys,a,b,lv]=q.run,r=o.svcNew([a,b],sys);r.id=id;if(lv)Object.assign(r,lv);if(lv&&lv.z!=null)delete r.sd;out.push(r)}
  else{const[id,code,x,y,ex]=q.lib,d=o.devFromLib(code,x,y);if(!d)throw new Error('no library item '+code);d.id=id;if(ex)Object.assign(d,ex);out.push(d)}});return out};
/* L: [{run:[id,sys,[a],[b],{level}]}, {lib:[id,code,x,y,extra]}], added as one edit, the way a person places them */
const put=(pg,L)=>ev(pg,([L,mk])=>{const o=window.__osp,out=(new Function('return '+mk))()(L);o.addObjs(out,false);o.selectIds([]);o.draw();return out.length},[L,mk.toString()]).then(()=>w(pg,300));
/* an old plan: opened with the run and the unit already in it, as a plan saved before drops */
const oldPlan=(pg,L)=>ev(pg,([L,R,mk])=>{const o=window.__osp,p=o.blankPlan();p.objs=[R].concat((new Function('return '+mk))()(L));o.newTab(p);o.fit();o.draw()},[L,ROOM,mk.toString()]).then(()=>w(pg,400));
const drops=pg=>ev(pg,()=>window.__osp.svcDrops());
const fin=(pg,d,ok)=>{d.errs=pg.errs.slice(0,3);d.ok=ok;return{pass:ok.every(Boolean)&&!pg.errs.length,detail:d}};
const checksTab=async pg=>{await ev(pg,()=>window.__osp.showTab('fire'));await w(pg,400)};
/* the 3D solids drawn as drops: world extents in mm */
const dropMeshes=pg=>ev(pg,()=>{const T=window.__osp.T3(),out=[];T.scene.traverse(m=>{if(!m.isMesh||!m.userData||m.userData.svc!=='drop')return;m.updateWorldMatrix(true,false);const b=new T.THREE.Box3().setFromObject(m),k=1000;out.push({id:m.userData.id,y0:Math.round(b.min.y*k),y1:Math.round(b.max.y*k),x:Math.round((b.min.x+b.max.x)/2*k),z:Math.round((b.min.z+b.max.z)/2*k)})});return out});
const DESK={sample:false,viewport:{width:1400,height:900}},PHONE={phone:true,sample:false};
/* an air handling unit (2400 x 1200, 1800 tall) with a supply duct ending over it */
const AHU={lib:['ahu','AHU',5000,3000]},SA={run:['sa1','sa',[1000,3000],[4500,3000]]};
export const checks=[
{id:'s-drop-ahu',name:'A supply duct drawn to end over an air handling unit gets a drop by itself: one vertical piece from the duct down to the unit\'s top (1,800), drawn in 3D, a mark on the plan ("drops to Air handling unit"), counted in the schedule as vertical length; one Undo takes the drop away and leaves the duct',
 open:DESK,timeout:150000,
 run:async(pg)=>{const d={};try{await plan(pg,[AHU]);const p0=await ev(pg,()=>window.__osp.past());await put(pg,[SA]);
   d.dr=await drops(pg);d.past=(await ev(pg,()=>window.__osp.past()))-p0;d.sof=await ev(pg,()=>window.__osp.svcSoffit());
   d.mark=await ev(pg,()=>{const g=document.querySelector('#plan g.svc-drop');return g?g.querySelector('title').textContent:null});
   d.sch=await ev(pg,()=>window.__osp.svcSched().filter(c=>c.sys==='sa').map(c=>({len:+c.len.toFixed(3),vert:+c.vert.toFixed(3)})));
   d.det=await ev(pg,()=>{const o=window.__osp;o.selectIds(['sa1']);o.showTab('sel');o.draw();return document.querySelector('#p-sel').innerText});
   await to3D(pg);d.m=await dropMeshes(pg);
   await ev(pg,()=>window.__osp.undo());await w(pg,400);d.after=await drops(pg);d.run=await ev(pg,()=>!!window.__osp.byId('sa1'));d.m2=await dropMeshes(pg);
   const x=d.dr[0]||{},m=d.m[0]||{},top=d.sof-30-300,ok3=d.m.length===1&&Math.abs(m.y0-1800)<=2&&Math.abs(m.y1-(d.sof-30))<=2&&Math.abs(m.x-4500)<=210;
   return fin(pg,d,[d.dr.length===1,x.id==='sa1'&&x.e===1&&x.q==='ahu',Math.abs(x.z0-1800)<0.5,Math.abs(x.len-(top-1800))<0.5,d.past===2,d.mark==='drops to Air handling unit',
     d.sch.length===1&&Math.abs(d.sch[0].vert-(top-1800)/1000)<0.002,/drops [\d,]+ to Air handling unit/.test(d.det)&&/Remove drop/.test(d.det),ok3,d.after.length===0,d.run,d.m2.length===0])}catch(e){d.err=String(e).slice(0,300);return{pass:false,detail:d}}}},
{id:'s-drop-place',name:'An air handling unit placed under the end of a duct already drawn gets the drop too; Remove drop in the duct\'s Details takes it away and it is not made again',
 open:DESK,timeout:120000,
 run:async(pg)=>{const d={};try{await plan(pg,[SA]);d.d0=(await drops(pg)).length;await put(pg,[AHU]);d.d1=(await drops(pg)).length;
   await ev(pg,()=>{const o=window.__osp;o.selectIds(['sa1']);o.showTab('sel');o.draw()});await w(pg,200);await ev(pg,()=>document.querySelector('#p-sel [data-svcdrop="rm"]').click());await w(pg,400);
   d.d2=(await drops(pg)).length;d.end=await ev(pg,()=>window.__osp.svcDropEnd('sa1',1));
   return fin(pg,d,[d.d0===0,d.d1===1,d.d2===0,!!d.end&&d.end.state==='plan'])}catch(e){d.err=String(e).slice(0,300);return{pass:false,detail:d}}}},
{id:'s-drop-wc',name:'A domestic water pipe ending over a WC drops to 400 above the floor; one ending over a wall-hung wash basin (underside 650, 200 tall) drops to its middle, 750; both ends are connected and the WC\'s Details list the pipe',
 open:DESK,timeout:120000,
 run:async(pg)=>{const d={};try{await plan(pg,[{lib:['wc','WC4070',3000,3000]},{lib:['wb','WB6045',6000,3000]}]);await put(pg,[{run:['dw1','dw',[3000,500],[3000,3100]]},{run:['dw2','dw',[6000,500],[6000,3000]]}]);
   d.dr=await drops(pg);d.at=await ev(pg,()=>[window.__osp.svcDropAt('wc'),window.__osp.svcDropAt('wb')]);d.hit=await ev(pg,()=>[window.__osp.svcEndHit('dw1',1),window.__osp.svcEndHit('dw2',1)]);
   d.wc=await ev(pg,()=>{const o=window.__osp;o.selectIds(['wc']);o.showTab('sel');o.draw();return document.querySelector('#p-sel').innerText});
   const g=id=>d.dr.find(x=>x.id===id)||{};
   return fin(pg,d,[d.dr.length===2,g('dw1').q==='wc'&&Math.abs(g('dw1').z0-400)<0.5,g('dw2').q==='wb'&&Math.abs(g('dw2').z0-750)<0.5,d.at[0]===400&&d.at[1]===750,
     d.hit.every(h=>h&&h.k==='item'),/Runs connected: Domestic water pipe/.test(d.wc)])}catch(e){d.err=String(e).slice(0,300);return{pass:false,detail:d}}}},
{id:'s-drop-old',name:'An old plan with a duct ending over an air handling unit opens with no drop; Checks lists the end under "Connected on plan only · services" (not under Open ends), and its Drop to it button makes the drop (one Undo takes it back)',
 open:DESK,timeout:120000,
 run:async(pg)=>{const d={};try{await oldPlan(pg,[AHU,SA]);d.d0=(await drops(pg)).length;d.plan=await ev(pg,()=>window.__osp.svcEndsAll()[0].plan.map(c=>c.id+':'+c.e));d.open=await ev(pg,()=>window.__osp.svcEndsAll()[0].list.map(c=>c.id+':'+c.e));
   await checksTab(pg);d.row=await ev(pg,()=>{const r=document.querySelector('#chk-ends [data-svcp]');return r?r.innerText:null});d.rows=await ev(pg,()=>[...document.querySelectorAll('#chk-ends [data-svcp-row]')].map(b=>b.textContent));
   d.det=await ev(pg,()=>{const o=window.__osp;o.selectIds(['sa1']);o.showTab('sel');o.draw();return document.querySelector('#p-sel').innerText});
   await checksTab(pg);await ev(pg,()=>document.querySelector('#chk-ends [data-svcp-fix]').click());await w(pg,400);d.d1=await drops(pg);d.row2=await ev(pg,()=>{const r=document.querySelector('#chk-ends [data-svcp]');return r?r.innerText:null});
   await ev(pg,()=>window.__osp.undo());await w(pg,300);d.d2=(await drops(pg)).length;
   return fin(pg,d,[d.d0===0,JSON.stringify(d.plan)==='["sa1:1"]',!d.open.includes('sa1:1'),!!d.row&&/Connected on plan only/.test(d.row)&&/1 run end/.test(d.row),d.rows.length===1&&/over Air handling unit with no drop/.test(d.rows[0]),
     /on plan only/.test(d.det)&&/Drop to Air handling unit/.test(d.det),d.d1.length===1&&d.d1[0].q==='ahu',!!d.row2&&/Every run end over plant or a fitting meets it/.test(d.row2),d.d2===0])}catch(e){d.err=String(e).slice(0,300);return{pass:false,detail:d}}}},
{id:'s-drop-head',name:'Headroom under services does not list a drop over plant (it comes down to 1,800, under 2,000) and its note says drops are left out; the duct itself, at the ceiling, is not listed either',
 open:DESK,timeout:120000,
 run:async(pg)=>{const d={};try{await plan(pg,[AHU]);await put(pg,[SA]);d.dr=(await drops(pg)).length;await checksTab(pg);
   d.head=await ev(pg,()=>{const e=document.querySelector('#chk-head');return e?e.innerText:null});d.rows=await ev(pg,()=>document.querySelectorAll('#chk-head [data-svch-row]').length);
   return fin(pg,d,[d.dr===1,d.rows===0,!!d.head&&/so is a drop/.test(d.head)&&/Every run and device is 2,000 or more/.test(d.head)])}catch(e){d.err=String(e).slice(0,300);return{pass:false,detail:d}}}},
{id:'s-drop-clash',name:'The clash check finds a chilled water pipe that runs through a drop (2,500 above the floor, across the drop\'s line): "… drop to Air handling unit" is listed; the drop and its own duct are not a clash',
 open:DESK,timeout:120000,
 run:async(pg)=>{const d={};try{await plan(pg,[AHU]);await put(pg,[SA]);await put(pg,[{run:['cw','chw',[4500,500],[4500,2000]],},{run:['cw2','chw',[4500,2000],[4500,5500],{z:2500}]}]);
   d.dr=(await drops(pg)).length;d.cl=await ev(pg,()=>window.__osp.svcClashAll?window.__osp.svcClashAll()[0].list.map(c=>c.txt):null);
   if(!d.cl)d.cl=await ev(pg,()=>{window.__osp.showTab('fire');return[...document.querySelectorAll('#chk-svc [data-svcc-row]')].map(b=>b.textContent)});
   return fin(pg,d,[d.dr===1,d.cl.some(t=>/drop to Air handling unit/.test(t)&&/Chilled water/.test(t)),!d.cl.some(t=>/Supply air duct.*through Supply air duct/.test(t))])}catch(e){d.err=String(e).slice(0,300);return{pass:false,detail:d}}}},
{id:'s-drop-drain',name:'Connections compare heights: a drainage pipe under the slab that ends over a WC on its own floor is not connected to it and gets no drop (a fitting drains down through the slab); Checks lists it under Connected on plan only with no Drop to it button',
 open:DESK,timeout:120000,
 run:async(pg)=>{const d={};try{await plan(pg,[{lib:['wc','WC4070',3000,3000]}]);await put(pg,[{run:['dr1','dr',[3000,500],[3000,3100]]}]);
   d.dr=(await drops(pg)).length;d.hit=await ev(pg,()=>window.__osp.svcEndHit('dr1',1));d.plan=await ev(pg,()=>window.__osp.svcEndsAll()[0].plan);await checksTab(pg);
   d.fix=await ev(pg,()=>document.querySelectorAll('#chk-ends [data-svcp-fix]').length);d.rows=await ev(pg,()=>[...document.querySelectorAll('#chk-ends [data-svcp-row]')].map(b=>b.textContent));
   return fin(pg,d,[d.dr===0,!!d.hit&&d.hit.k==='plan',d.plan.length===1&&d.plan[0].nodrop===true,d.fix===0,d.rows.length===1&&/drains through the slab/.test(d.rows[0])])}catch(e){d.err=String(e).slice(0,300);return{pass:false,detail:d}}}},
{id:'p-drop-phone',name:'Phone (iPhone 13): an old plan\'s duct over an air handling unit is listed under Connected on plan only in Checks; tapping Drop to it makes the drop',
 open:PHONE,timeout:150000,
 run:async(pg)=>{const d={};try{await oldPlan(pg,[AHU,SA]);d.d0=(await drops(pg)).length;await checksTab(pg);
   await ev(pg,()=>{const o=window.__osp;if(!o.P().insp)document.querySelector('#t-insp').click()});await w(pg,400);await ev(pg,()=>window.__osp.showTab('fire'));await w(pg,400);
   const b=await pg.$('#chk-ends [data-svcp-fix]');d.btn=!!b;if(b){await b.scrollIntoViewIfNeeded();const r=await b.boundingBox();d.box=r;await pg.touchscreen.tap(r.x+r.width/2,r.y+r.height/2);await w(pg,500)}
   d.d1=(await drops(pg)).length;
   return fin(pg,d,[d.d0===0,d.btn,!!d.box&&d.box.height>=36,d.d1===1])}catch(e){d.err=String(e).slice(0,300);return{pass:false,detail:d}}}}
];
