/* ================= windows: wall segments, façade fill ================= */
/* every wall run on this floor (room edges with walls, drawn walls), deduplicated. h: the height a drawn wall was given, null for one that goes up to the slab */
/* the height of a low wall: one given a height below the ceiling. Anything else goes up as far as the walls round it do. The section, the IFC file and 3D all ask here */
const lowWall=(h,ceil)=>+h>0&&+h<ceil-5?+h:null;
function wallRuns(only,mode){const m=new Map(),key=p=>Math.round(p[0]/5)+','+Math.round(p[1]/5),curves=[];const add=(a,b,t,src,minL,h)=>{const L=Math.hypot(b[0]-a[0],b[1]-a[1]);if(L<(minL||200))return;const k1=key(a)+'|'+key(b),k2=key(b)+'|'+key(a);const was=m.get(k1)||m.get(k2);if(h===undefined)h=null;if(was){/* two walls in one place: as high as the higher */was.h=was.h==null||h==null?null:Math.max(was.h,h);return}m.set(k1,{a,b,t,L,src,h})};
  S.objs.forEach(o=>{if(only&&!only.includes(o))return;if(o.t==='room'&&!o.nowall)o.pts.forEach((p,i)=>add(p,o.pts[(i+1)%o.pts.length],Math.max(P.wall||0,60),o));else if(o.t==='wall'&&!o.site){const t=Math.max(o.th||0,40),h=+o.h>0?+o.h:null;
    /* a curved side is one run for windows (placed along its length) and many short straight pieces for snapping and sight lines */
    const curve=q=>{if(mode==='fill'){const L=polyLen(q);if(L>=300)curves.push({poly:q,a:q[0],b:q.at(-1),t,L,src:o,curve:true,h})}else for(let k=0;k<q.length-1;k++)add(q[k],q[k+1],t,o,20,h)};
    if(o.spline){const q=splinePts(o.pts||[],o.closed);curve(o.closed&&q.length>2?q.concat([q[0]]):q)}
    else rawSegs(o).forEach(([a,b,i])=>{const bu=segBulge(o,i);if(bu)curve(arcPoints(a,b,bu));else add(a,b,t,o,0,h)})}});return[...m.values()].concat(curves)}
function wallAt(p,tol){let best=null;wallRuns().forEach(r=>{const ux=(r.b[0]-r.a[0])/r.L,uy=(r.b[1]-r.a[1])/r.L,dx=p[0]-r.a[0],dy=p[1]-r.a[1],al=dx*ux+dy*uy;if(al<-50||al>r.L+50)return;const pd=Math.abs(-dx*uy+dy*ux);if(pd<tol&&(!best||pd<best.pd))best=Object.assign({},r,{along:al,pd})});return best}
/* a door or window whose wall runs another way: there is a wall under it, and none of the walls under it runs the way it does (audit, 23 Dec 2026) */
function openAcross(o,runs){let near=0;for(const r of runs||wallRuns()){const q=r.curve?r.poly:[r.a,r.b];for(let i=0;i<q.length-1;i++){if(segDist(o.x,o.y,q[i],q[i+1])>250)continue;near++;if(Math.abs(Math.sin((o.r||0)*Math.PI/180-Math.atan2(q[i+1][1]-q[i][1],q[i+1][0]-q[i][0])))<0.25)return false}}return near>0}
/* the same on every floor: [[level, door or window]], a thing on the shared layout once */
function openAcrossAll(){syncFloorOut(S);const keep=S.objs,out=[],seen=new Set();try{S.bld.levels.forEach(l=>{S.objs=floorObjsOf(S,l.id)||[];const L=S.objs.filter(isOpening);if(!L.length)return;const R=wallRuns(),/* only the walls in reach are measured */at=boxesAt(R.map(r=>{const b=bboxPts(r.curve?r.poly:[r.a,r.b]);return[b.x0-255,b.y0-255,b.x1+255,b.y1+255]}));L.forEach(o=>{if(!seen.has(o.id)&&openAcross(o,at(o.x,o.y).map(i=>R[i]))){seen.add(o.id);out.push([l,o])}})})}finally{S.objs=keep}return out}
/* a run faces outside when one side is inside the floor outline and the other is not */
function runIsOutside(r,plates){if(r.curve){const q=r.poly,k=Math.max(0,Math.floor(q.length/2)-1),a=q[k],b=q[k+1]||q[k];const L=Math.hypot(b[0]-a[0],b[1]-a[1]);if(L<1)return false;return runIsOutside({a,b,t:r.t,L},plates)}const ux=(r.b[0]-r.a[0])/r.L,uy=(r.b[1]-r.a[1])/r.L,off=r.t/2+300;const mid=[(r.a[0]+r.b[0])/2,(r.a[1]+r.b[1])/2];
  const inside=q=>plates.some(pl=>pointInPoly(q[0],q[1],pl));let n=0,out=0;[0.25,0.5,0.75].forEach(f=>{const c=[r.a[0]+(r.b[0]-r.a[0])*f,r.a[1]+(r.b[1]-r.a[1])*f];const A=inside([c[0]-uy*off,c[1]+ux*off]),B=inside([c[0]+uy*off,c[1]-ux*off]);if(A!==B)out++;n++});return out>=2}
/* the outside pieces of the walls: a wall of a room can be outside for one length and have a stair or a lift behind the next. Four windows went along all of it, one of them into the lift shaft; and the
   wall on the other side, more than half inside, got none. A wall that is outside from end to end is given back as it was */
function runsOutside(runs,pl){const V=S.objs.filter(o=>o.t==='room'&&o.pts).flatMap(o=>o.pts);return runs.flatMap(r=>{if(r.curve)return runIsOutside(r,pl)?[r]:[];const ux=(r.b[0]-r.a[0])/r.L,uy=(r.b[1]-r.a[1])/r.L,K=[...new Set([0,r.L].concat(V.map(p=>{const dx=p[0]-r.a[0],dy=p[1]-r.a[1];return Math.abs(-dx*uy+dy*ux)<200?Math.round(dx*ux+dy*uy):0}).filter(v=>v>200&&v<r.L-200)))].sort((a,b)=>a-b);
  if(K.length<3)return runIsOutside(r,pl)?[r]:[];const at=v=>[r.a[0]+ux*v,r.a[1]+uy*v],out=[];K.slice(1).forEach((v,i)=>{const L=v-K[i];if(!runIsOutside(Object.assign({},r,{a:at(K[i]),b:at(v),L}),pl))return;const e=out[out.length-1];if(e&&e[1]===K[i])e[1]=v;else out.push([K[i],v])});return out.length===1&&out[0][0]===0&&out[0][1]===r.L?[r]:out.map(([a,b])=>Object.assign({},r,{a:at(a),b:at(b),L:b-a}))})}
const WIN_DEF={type:'win',w:1500,gap:600,sill:900,h:1500,margin:300,outside:true};
const winSpec=()=>Object.assign({},WIN_DEF,P.win||{});
function winForm(scope){const W=winSpec();return`<div class="fld winf" data-scope="${scope}"><label class="full">Type<select data-w="type"><option value="win"${W.type==='win'?' selected':''}>Windows with a sill</option><option value="full"${W.type==='full'?' selected':''}>Full-height glazing, floor to ceiling</option></select></label>
  <label>Width each (mm)<input type="number" data-w="w" value="${W.w}"></label><label>Gap between (mm)<input type="number" data-w="gap" value="${W.gap}"></label>
  ${W.type==='full'?'':`<label>Sill height (mm)<input type="number" data-w="sill" value="${W.sill}"></label><label>Glass height (mm)<input type="number" data-w="h" value="${W.h}"></label>`}
  <label>Keep clear of corners (mm)<input type="number" data-w="margin" value="${W.margin}"></label>${scope==='sel'?`<label style="color:var(--ink)"><input type="checkbox" data-w="outside"${W.outside?' checked':''}> Outside walls only</label>`:'<span></span>'}</div>`}
function readWinForm(box){const W=winSpec();box.querySelectorAll('[data-w]').forEach(i=>{const k=i.dataset.w;if(k==='type')W.type=i.value;else if(k==='outside')W.outside=i.checked;else{const v=num(i.value,NaN);if(isFinite(v)&&v>=0)W[k]=v}});W.w=Math.max(300,W.w);P.win=W;savePrefs();return W}
function makeWindow(W,c,ang,t){const full=W.type==='full';const li=LIB.find(l=>l.shape==='window'&&Math.abs(l.w-W.w)<1&&(full?!(l.h>0):l.h>0));
  return{id:uid(),t:'item',code:li?li.code:(full?'FG':'WN')+Math.round(W.w),name:li&&(full?!(li.h>0):(li.h===W.h&&li.a===W.sill))?li.name:(full?'Full-height glazing ':'Window ')+Math.round(W.w),cat:'Window',shape:'window',w:W.w,d:Math.max(60,t),h:full?0:W.h,sill:full?0:W.sill,a:0,seats:0,cf:0,cb:0,nests:false,rate:li?li.rate:null,pts:null,x:Math.round(c[0]),y:Math.round(c[1]),r:Math.round(ang*10)/10,gid:null,label:''}}
/* fill wall runs with evenly spaced windows; replaces windows already on those runs and keeps clear of doors */
function fillWindows(runs,W){/* a gap below zero as wide as the window would never come to the end of the wall */W=Object.assign({},W,{w:Math.max(300,num(W.w,WIN_DEF.w)),gap:Math.max(0,num(W.gap,WIN_DEF.gap))});const added=[],removed=new Set();const opens=S.objs.filter(isOpening);
  runs.forEach(r=>{if(r.curve){/* along a curve: same spacing, measured along the wall, each window turned to the curve */
      const q=r.poly,blocked=[];opens.forEach(o=>{const pr=polyProj(q,[o.x,o.y]);if(pr.d>r.t/2+(o.d||100)+60)return;if(isWin(o)){removed.add(o.id);return}blocked.push([pr.s-o.w/2-150,pr.s+o.w/2+150])});
      blocked.push([-1e9,W.margin],[r.L-W.margin,1e9]);blocked.sort((p,q2)=>p[0]-q2[0]);let cur=-1e9;const free=[];blocked.forEach(([b0,b1])=>{if(b0>cur)free.push([cur,b0]);cur=Math.max(cur,b1)});
      free.forEach(([f0,f1])=>{f0=Math.max(f0,0);f1=Math.min(f1,r.L);const len=f1-f0;const n=Math.floor((len+W.gap)/(W.w+W.gap));if(n<1)return;const tot=n*W.w+(n-1)*W.gap;let x=f0+(len-tot)/2+W.w/2;
        for(let k=0;k<n;k++){const at=polyAt(q,x);added.push(makeWindow(W,at.p,at.ang*180/Math.PI,r.t));x+=W.w+W.gap}});return}const ux=(r.b[0]-r.a[0])/r.L,uy=(r.b[1]-r.a[1])/r.L;const loc=o=>{const dx=o.x-r.a[0],dy=o.y-r.a[1];return{al:dx*ux+dy*uy,pd:Math.abs(-dx*uy+dy*ux)}};
    const blocked=[];opens.forEach(o=>{const q=loc(o);if(q.pd>r.t/2+(o.d||100)+60||q.al<-o.w/2||q.al>r.L+o.w/2)return;if(isWin(o)){removed.add(o.id);return}blocked.push([q.al-o.w/2-150,q.al+o.w/2+150])});
    blocked.push([-1e9,W.margin],[r.L-W.margin,1e9]);blocked.sort((p,q)=>p[0]-q[0]);
    /* free stretches between doors and the corners */
    let cur=-1e9;const free=[];blocked.forEach(([b0,b1])=>{if(b0>cur)free.push([cur,b0]);cur=Math.max(cur,b1)});
    free.forEach(([f0,f1])=>{f0=Math.max(f0,0);f1=Math.min(f1,r.L);const len=f1-f0;const n=Math.floor((len+W.gap)/(W.w+W.gap));if(n<1)return;const tot=n*W.w+(n-1)*W.gap;let x=f0+(len-tot)/2+W.w/2;
      for(let k=0;k<n;k++){added.push(makeWindow(W,[r.a[0]+ux*x,r.a[1]+uy*x],Math.atan2(uy,ux)*180/Math.PI,r.t));x+=W.w+W.gap}})});
  return{added,removed}}
function runWindowFill(scope,box){const W=readWinForm(box);let runs;
  if(scope==='sel'){const l=selList().filter(o=>(o.t==='wall'&&!o.site)||o.t==='room');if(!l.length)return toast('Select a wall or a room first');runs=wallRuns(l,'fill')}else runs=wallRuns(null,'fill');
  if((scope!=='sel'||W.outside)){const pl=floorPlate();runs=runsOutside(runs,pl)}
  if(!runs.length)return toast(scope==='sel'?'No outside walls in the selection. Untick Outside walls only to use every wall.':'No outside walls found on this floor');
  const{added,removed}=fillWindows(runs,W);if(!added.length&&!removed.size)return toast('The walls are too short for windows this wide');
  checkpoint();S.objs=S.objs.filter(o=>!removed.has(o.id)).concat(added);clashDirty=true;render();renderInspector();renderBldPanel();schedule3D();
  const b=S.bld,shared=b&&!bldLevel(S).unique?b.levels.filter(l=>!l.unique).length:1;
  toast(`${added.length} ${W.type==='full'?'glazing panels':'windows'} added on ${runs.length} wall${runs.length>1?'s':''}${removed.size?`, ${removed.size} old ones replaced`:''}${shared>1?` · on all ${shared} typical floors`:''}`)}
function removeAllWindows(){const n=S.objs.filter(isWin).length;if(!n)return toast('No windows on this floor');checkpoint();S.objs=S.objs.filter(o=>!isWin(o));clashDirty=true;render();renderInspector();renderBldPanel();schedule3D();toast(`${n} windows removed`)}
document.addEventListener('change',e=>{const t=e.target;if(t.dataset&&t.dataset.w==='type'){const box=t.closest('.winf');readWinForm(box);const host=box.parentElement;box.outerHTML=winForm(box.dataset.scope)}});

