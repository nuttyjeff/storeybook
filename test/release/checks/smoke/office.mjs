/* smoke checks: the sample office floor (src/app/410-sample-floor.js, docs/demo/sample-office-2026.storeybook) and the items added for it (493-office-models.js).
   Owner, 22 Dec 2026: the sample "lacks doors, and has rooms within rooms, quite unlike what an office actually looks like". The rooms are measured here from the
   plan's own objects, not by the app's checks, and the same measuring is run on the old sample, which has to fail it */
import {ev,fs,sleep} from './_lib.mjs';
import {ROOT} from '../../lib.mjs';
const FILE=ROOT+'/docs/demo/sample-office-2026.storeybook';
/* rooms reached through another room on purpose: none */
const THROUGH=[];
/* in the page: the faults of the plan that is open */
const FAULTS=()=>{const O=window.__osp.S().objs,out={nodoor:[],through:[],cut:[],overlap:[],swing:[],dark:[],hole:0};
  const inP=(x,y,p)=>{let c=false;for(let i=0,k=p.length-1;i<p.length;k=i++)if((p[i][1]>y)!==(p[k][1]>y)&&x<(p[k][0]-p[i][0])*(y-p[i][1])/(p[k][1]-p[i][1])+p[i][0])c=!c;return c};
  const seg=(x,y,a,b)=>{const dx=b[0]-a[0],dy=b[1]-a[1],L=dx*dx+dy*dy,t=L?Math.max(0,Math.min(1,((x-a[0])*dx+(y-a[1])*dy)/L)):0;return Math.hypot(x-a[0]-t*dx,y-a[1]-t*dy)};
  const at=(o,u,v)=>{const a=(o.r||0)*Math.PI/180;return[o.x+u*Math.cos(a)-v*Math.sin(a),o.y+u*Math.sin(a)+v*Math.cos(a)]},edges=p=>p.map((a,i)=>[a,p[(i+1)%p.length]]);
  const R=O.filter(o=>o.t==='room'),shaft=r=>/shaft/i.test(r.name),open=r=>!!r.nowall&&!shaft(r),D=O.filter(o=>o.t==='item'&&/^door/.test(o.shape)),room=(x,y)=>R.find(r=>inP(x,y,r.pts));
  const W=[];R.forEach(r=>{if(!r.nowall)edges(r.pts).forEach(e=>W.push(e))});O.filter(o=>o.t==='wall').forEach(w=>w.pts.slice(1).forEach((b,i)=>W.push([w.pts[i],b])));
  /* what joins what: a door joins the rooms on its two sides; two open rooms are joined where 900 of their shared edge has no wall on it */
  const J=new Map(R.map(r=>[r.id,new Set()])),join=(a,b)=>{if(a&&b&&a!==b){J.get(a.id).add(b);J.get(b.id).add(a)}};
  const doors=new Map(R.map(r=>[r.id,0]));D.forEach(d=>{const a=room(...at(d,0,400)),b=room(...at(d,0,-400));[a,b].forEach(r=>r&&doors.set(r.id,doors.get(r.id)+1));join(a,b)});
  R.filter(open).forEach(r=>edges(r.pts).forEach(([a,b])=>{const L=Math.hypot(b[0]-a[0],b[1]-a[1]),u=[(b[0]-a[0])/L,(b[1]-a[1])/L];let run=0,last=null;for(let s=50;s<L;s+=100){const x=a[0]+u[0]*s,y=a[1]+u[1]*s,q=[1,-1].map(k=>room(x-u[1]*200*k,y+u[0]*200*k)).find(z=>z&&z!==r),free=q&&open(q)&&!W.some(w=>seg(x,y,w[0],w[1])<100);
      if(free&&q===last)run+=100;else run=free?100:0;last=free?q:null;if(run>=900)join(r,q)}}));
  R.forEach(r=>{if(!r.nowall&&!doors.get(r.id))out.nodoor.push(r.name)});
  /* from the lifts (or, with no lift, from the biggest open room, or the biggest room), walking through open rooms only */
  const area=r=>Math.abs(edges(r.pts).reduce((s,[a,b])=>s+a[0]*b[1]-b[0]*a[1],0)/2),start=R.find(r=>/lift lobby/i.test(r.name))||R.slice().sort((a,b)=>open(b)-open(a)||area(b)-area(a))[0];
  const flood=pass=>{const seen=new Set([start]),q=[start];while(q.length){const r=q.shift();if(r!==start&&!pass(r))continue;J.get(r.id).forEach(n=>{if(!seen.has(n)){seen.add(n);q.push(n)}})}return seen},A=flood(open),B=flood(()=>true);
  R.forEach(r=>{if(shaft(r))return;if(!B.has(r))out.cut.push(r.name);else if(!A.has(r))out.through.push(r.name)});
  /* every 250 mm: in no room (a hole) or in more than one (an overlap) */
  const xs=R.flatMap(r=>r.pts.map(p=>p[0])),ys=R.flatMap(r=>r.pts.map(p=>p[1])),ov=new Set();for(let x=Math.min(...xs)+111;x<Math.max(...xs);x+=250)for(let y=Math.min(...ys)+113;y<Math.max(...ys);y+=250){const h=R.filter(r=>inP(x,y,r.pts));if(!h.length)out.hole++;else if(h.length>1)ov.add(h.map(r=>r.name).join(' + '))}out.overlap=[...ov];
  /* what a leaf sweeps, a quarter circle from its hinge, against everything standing on the floor below the door's head */
  const F=O.filter(o=>o.t==='item'&&o.cat!=='Door'&&o.cat!=='Window'&&o.cat!=='Ceiling'&&(+o.z||0)<2050&&!(o.mount&&(+o.z||0)>=2050));
  D.forEach(d=>{const w=d.w,L=d.shape==='door2'?[[-w/2,1,w/2],[w/2,-1,w/2]]:[d.flip?[w/2,-1,w]:[-w/2,1,w]];L.forEach(([h,k,len])=>{for(let a=0;a<=90;a+=5)for(let q=100;q<=len;q+=50){const p=at(d,h+k*q*Math.cos(a*Math.PI/180),d.d/2+q*Math.sin(a*Math.PI/180)),f=F.find(o=>{const g=-(o.r||0)*Math.PI/180,dx=p[0]-o.x,dy=p[1]-o.y;return Math.abs(dx*Math.cos(g)-dy*Math.sin(g))<o.w/2-1&&Math.abs(dx*Math.sin(g)+dy*Math.cos(g))<o.d/2-1});
        if(f){const s=(room(...at(d,0,400))||{}).name+': '+f.name;if(!out.swing.includes(s))out.swing.push(s)}}})});
  /* a room with 2 m or more of the outside wall has a window on it */
  const X=[Math.min(...xs),Math.max(...xs)],Y=[Math.min(...ys),Math.max(...ys)],WN=O.filter(o=>o.shape==='window');
  R.forEach(r=>{const e=edges(r.pts).filter(([a,b])=>Math.hypot(b[0]-a[0],b[1]-a[1])>=2000&&((a[0]===b[0]&&X.includes(a[0]))||(a[1]===b[1]&&Y.includes(a[1]))));if(e.length&&!WN.some(w=>e.some(([a,b])=>seg(w.x,w.y,a,b)<50)))out.dark.push(r.name)});
  const n=re=>O.filter(o=>o.t==='item'&&re.test(o.code)).length;
  return Object.assign(out,{rooms:R.length,area:R.reduce((s,r)=>s+area(r),0)/1e6,doors:D.length,count:{lift:O.filter(o=>o.shape==='lift').length,stair:O.filter(o=>o.shape==='stair').length,exit:O.filter(o=>o.exit).length,win:O.filter(o=>o.shape==='window').length,desk:4*n(/^BN2814/),wc:O.filter(o=>o.shape==='wc').length},names:R.map(r=>r.name)})};
const openNew=async pg=>{await ev(pg,()=>{delete window.__sbSample;document.querySelector('#m-sample').click()});await pg.waitForFunction(()=>window.__osp.S().objs.length>500,null,{timeout:8000})};
const wrap=run=>async(pg,H)=>{const d={};try{const ok=await run(pg,d,H);return{pass:ok.every(Boolean)&&!pg.errs.length,detail:JSON.stringify([ok,d,pg.errs.slice(0,3)])}}catch(e){return{pass:false,detail:JSON.stringify([String(e.stack||e).slice(0,500),d])}}};
export const checks=[
{id:'s-office-rooms',name:'Sample office: every room has a door, every room is reached from the lifts without going through another room, no room overlaps another or leaves a hole, every room on the outside wall has a window, and no door swings into furniture; the old sample fails the same measuring',timeout:120000,
 run:wrap(async(pg,d)=>{await openNew(pg);d.n=await ev(pg,FAULTS);
   await ev(pg,async t=>{window.__osp.openPlanText(t,'sample-office-2026.storeybook')},fs.readFileSync(FILE,'utf8'));await sleep(400);d.f=await ev(pg,FAULTS);
   await ev(pg,l=>{window.__sbSample=l;document.querySelector('#m-sample').click()},JSON.parse(fs.readFileSync(ROOT+'/test/release/fixtures/sample-plan-2025.json','utf8')));await sleep(400);d.o=await ev(pg,FAULTS);
   const good=q=>!q.nodoor.length&&!q.cut.length&&q.through.every(n=>THROUGH.includes(n))&&!q.overlap.length&&!q.dark.length&&!q.hole&&!q.swing.length;
   return[good(d.n),good(d.f),/* the saved file is the sample the app has now: run docs/demo/sample-office-2026.cjs after a change */JSON.stringify(d.n)===JSON.stringify(d.f),!good(d.o),d.o.cut.length>=3&&d.o.through.includes('Private office 1'),
     d.n.area>=1200&&d.n.area<=1800,d.n.count.lift>=2&&d.n.count.stair===2&&d.n.count.exit===2&&d.n.count.win>=30&&d.n.count.desk>=100&&d.n.count.wc>=6,
     ['Reception','Lift lobby','Corridor','Boardroom','Meeting room','Private office','Phone booths','Collaboration','Pantry','Server room','Store','Print','Male toilet','Female toilet','Accessible washroom','Electrical room','Comms room'].every(n=>d.n.names.some(q=>q.startsWith(n)))]})},
{id:'s-office-review',name:'Sample office: the design review has no must-fix finding and no furniture on top of other furniture',timeout:120000,
 run:wrap(async(pg,d)=>{await openNew(pg);d.r=await ev(pg,()=>{const r=window.__osp.designReview();return{n:r.counts.bySev,ran:(r.ran||[]).length,must:r.issues.filter(i=>i.sev==='must').map(i=>i.text),arch:r.issues.filter(i=>i.disc==='arch').map(i=>i.text)}});return[!d.r.must.length,!d.r.arch.length,d.r.ran>10]})},
{id:'s-office-items',name:'Glass doors, desk monitor and toilet cubicle: in the library, drawn in 2D and 3D within their size, glass that is see-through, counted in the schedule, kept by save, reopen, undo and redo, and offered to a library saved before them',timeout:120000,
 run:wrap(async(pg,d)=>{const C=['DG900','DG1000','DG1800','MN27','WCC0915'];
   d.lib=await ev(pg,C=>{const o=window.__osp,L=o.LIB(),old=L.filter(l=>!C.includes(l.code)).map(l=>Object.assign({},l)),notes=o.libStep(19,old);return[C.every(c=>L.filter(l=>l.code===c).length===1),old.length===L.length,notes.length,o.libStep(19,old).length]},C);
   d.put=await ev(pg,C=>{const o=window.__osp;o.newTab(o.blankPlan());o.addObjs([{id:'r1',t:'room',name:'Room',pts:[[0,0],[12000,0],[12000,6000],[0,6000]],gid:null}].concat(C.map((c,i)=>Object.assign(o.devFromLib(c,1500+i*2200,i<3?0:3000),{id:'q-'+c}))),false);o.draw();
     const n=()=>o.S().objs.filter(x=>C.includes(x.code)).length,a=n();o.undo();const b=n();o.redo();const c=n();o.openPlanText(o.planJSON(),'x.storeybook');o.draw();return[a,b,c,n(),(o.S().objs.find(x=>x.code==='MN27')||{}).z,!!document.querySelector('#plan [data-id="q-WCC0915"]'),o.schedData().lines.filter(l=>/glass|monitor|cubicle/i.test(JSON.stringify(l))).length]},C);
   await ev(pg,()=>window.__osp.set3D(true));await pg.waitForFunction(()=>window.__osp.T3()&&window.__osp.T3().group.children.length>5,null,{timeout:30000});await sleep(500);
   d.v=await ev(pg,C=>{const o=window.__osp,T=o.T3(),TH=T.THREE;return C.map(c=>{const it=o.S().objs.find(x=>x.code===c),g=T.group.children.find(x=>x.userData.id===it.id),b=new TH.Box3().setFromObject(g),z=b.getSize(new TH.Vector3());let glass=0;g.traverse(m=>{if(m.isMesh&&m.material.transparent&&m.material.opacity<0.6)glass++});return[c,Math.round(z.x*1000),Math.round(z.y*1000),Math.round(z.z*1000),glass]})},C);
   const v=Object.fromEntries(d.v.map(q=>[q[0],q.slice(1)]));
   return[d.lib[0]&&d.lib[1]&&d.lib[2]===1&&d.lib[3]===0,d.put.slice(0,4).join()==='5,0,5,5',d.put[4]===730,d.put[5],d.put[6]>=5,v.DG900[3]===1&&v.DG1000[3]===1&&v.DG1800[3]===2&&v.DG900[1]===2100,v.MN27[0]<=621&&v.MN27[1]<=481&&v.MN27[2]<=181,v.WCC0915[0]<=901&&v.WCC0915[2]<=1501&&v.WCC0915[1]>1800]})},
];
