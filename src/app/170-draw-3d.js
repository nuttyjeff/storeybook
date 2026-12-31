/* ================= draw directly in 3D (on the ground plane) ================= */
let d3drag=null,lastW3=null,d3down=null,snapGuide3=[];
function d3Active(){return is3D&&!WALK.on&&!bldView&&DRAW3D.includes(tool)}
function projG(wx,wy){const{THREE,camera}=T3,r=$('#v3c').getBoundingClientRect();const v=new THREE.Vector3(wx*0.001,0,wy*0.001).project(camera);return [(v.x*0.5+0.5)*r.width,(-v.y*0.5+0.5)*r.height]}
function d3Next(w){
  if(!polyPts||!polyPts.length)return (P.snap&&!altDown&&!ctrlDown)?[snapV(w[0]),snapV(w[1])]:[Math.round(w[0]),Math.round(w[1])];
  const l=polyPts[polyPts.length-1];let dx=w[0]-l[0],dy=w[1]-l[1];const free=ctrlDown||altDown;
  if(!free&&Math.hypot(dx,dy)>1){if(shiftDown){if(Math.abs(dx)>=Math.abs(dy))dy=0;else dx=0}
    else if(P.ortho){const tol=Math.tan(2*Math.PI/180);if(Math.abs(dy)/Math.max(1,Math.abs(dx))<tol)dy=0;else if(Math.abs(dx)/Math.max(1,Math.abs(dy))<tol)dx=0}}
  let x=l[0]+dx,y=l[1]+dy;if(P.snap&&!free){x=snapV(x);y=snapV(y)}
  /* alignment guides: line up with (and snap to) the x or y of any earlier point, so a box closes cleanly */
  snapGuide3=[];
  if(!free){const tolW=14/Math.max(1e-4,projScale());let gx=null,gy=null,bx=tolW,by=tolW;
    for(let i=0;i<polyPts.length-1;i++){const q=polyPts[i],ax=Math.abs(x-q[0]),ay=Math.abs(y-q[1]);if(ax<bx){bx=ax;gx=q}if(ay<by){by=ay;gy=q}}
    if(gx){x=gx[0];snapGuide3.push(gx)}if(gy){y=gy[1];if(gy!==gx)snapGuide3.push(gy)}
  }
  const ddx=x-l[0],ddy=y-l[1];if(Math.hypot(ddx,ddy)>1){drawAngle=((Math.atan2(-ddy,ddx)*180/Math.PI)%360+360)%360;drawAngleShow=true}else drawAngleShow=false;
  return [Math.round(x),Math.round(y)];
}
function d3Sync(){const ov=$('#d3ov'),bd=$('#d3-badge'),cvp=$('#v3c');if(!ov)return;
  if(!d3Active()){ov.innerHTML='';if(bd)bd.hidden=true;if(cvp&&!WALK.on&&!bldView)cvp.style.cursor='';d3drag=null;if(T3&&T3.controls&&!WALK.on)T3.controls.enabled=true;return}
  if(cvp)cvp.style.cursor='crosshair';
  if(bd){const names={room:'room',poly:'walls',spline:'curved wall',road:'road',fence:'fence',path:'path',paved:'paved area',carp:'carpentry',beam:'beams',measure:'dimension',section:'section',['shape-rect']:'rectangle',['shape-round']:'round shape',['shape-L']:'L-shape',['shape-poly']:'polygon'};
    bd.textContent='Drawing '+(names[tool]||tool)+' in 3D — '+(d3ClickPoly(tool)?TOUCH?'tap points, then tap Done':'click points, Enter/right-click to finish':'drag on the floor')+(TOUCH?'':' · Esc to stop');bd.hidden=false}
  drawD3Overlay();
}
function drawD3Overlay(){const ov=$('#d3ov');if(!ov)return;if(!d3Active()){ov.innerHTML='';return}
  const r=$('#v3c').getBoundingClientRect();ov.setAttribute('viewBox',`0 0 ${Math.max(1,r.width)} ${Math.max(1,r.height)}`);
  let s='';const PP=p=>projG(p[0],p[1]);const mid=(a,b)=>[(a[0]+b[0])/2,(a[1]+b[1])/2];const dist=(a,b)=>Math.hypot(b[0]-a[0],b[1]-a[1]);
  if(d3drag){const a=d3drag.a,b=d3drag.b;
    if(d3drag.mode==='measure'){const A=PP(a),B=PP(b);s+=`<line class="d3-dash" x1="${A[0]}" y1="${A[1]}" x2="${B[0]}" y2="${B[1]}"/>`;const m=mid(A,B);s+=`<text class="d3-lbl" x="${m[0]}" y="${m[1]-8}">${fmt(Math.round(dist(a,b)))} mm</text>`}
    else if(d3drag.mode==='section'){const A=PP(a),B=PP(b);s+=`<line class="d3-dash" x1="${A[0]}" y1="${A[1]}" x2="${B[0]}" y2="${B[1]}"/>`}
    else{const x0=Math.min(a[0],b[0]),x1=Math.max(a[0],b[0]),y0=Math.min(a[1],b[1]),y1=Math.max(a[1],b[1]);
      const c=[PP([x0,y0]),PP([x1,y0]),PP([x1,y1]),PP([x0,y1])];s+=`<path class="d3-wall" d="M${c.map(p=>p[0]+' '+p[1]).join('L')}Z"/>`;
      const mw=mid(c[0],c[1]),mh=mid(c[1],c[2]);s+=`<text class="d3-lbl" x="${mw[0]}" y="${mw[1]-8}">${fmt(Math.round(x1-x0))}</text><text class="d3-lbl" x="${mh[0]+10}" y="${mh[1]}">${fmt(Math.round(y1-y0))}</text>`}}
  if(polyPts&&polyPts.length&&d3ClickPoly(tool)){const nx=lastW3?d3Next(lastW3):polyPts[polyPts.length-1];const all=polyPts.concat([nx]);const pr=all.map(PP);
    snapGuide3.forEach(q=>{const A=PP(q),B=PP(nx);s+=`<line class="d3-guide" x1="${A[0]}" y1="${A[1]}" x2="${B[0]}" y2="${B[1]}"/><circle class="d3-guidep" cx="${A[0]}" cy="${A[1]}" r="4"/>`});
    const wide=tool==='road'?+P.roadW||6000:tool==='path'?+P.pathW||1500:0,cls=wide?'d3-road':(tool==='fence'?'d3-fence':'d3-wall');const sw=wide?Math.max(4,wide*0.001*projScale()):3;
    s+=`<path class="${cls}" ${cls==='d3-wall'?'style="fill:none"':''} stroke-width="${sw}" d="M${pr.map(p=>p[0]+' '+p[1]).join('L')}"/>`;
    pr.forEach((p,i)=>{if(i<polyPts.length)s+=`<circle class="${i===0?'d3-pt0':'d3-pt'}" cx="${p[0]}" cy="${p[1]}" r="${i===0?6:4}"/>`});
    const A=pr[pr.length-2],B=pr[pr.length-1],m=mid(A,B);s+=`<text class="d3-lbl" x="${m[0]}" y="${m[1]-8}">${fmt(Math.round(dist(polyPts[polyPts.length-1],nx)))} mm</text>`;
    if(drawAngleShow&&![0,90,180,270,360].some(x=>Math.abs(drawAngle-x)<0.4))s+=`<text class="d3-ang" x="${m[0]}" y="${m[1]+16}">${drawAngle.toFixed(1)}°</text>`}
  ov.innerHTML=s;
}
function projScale(){const r=$('#v3c').getBoundingClientRect();const a=projG(0,0),b=projG(1000,0);return Math.hypot(b[0]-a[0],b[1]-a[1])/1000}
function d3FinishRect(mode,a,b){const x0=Math.min(a[0],b[0]),x1=Math.max(a[0],b[0]),y0=Math.min(a[1],b[1]),y1=Math.max(a[1],b[1]);
  if((x1-x0)<100||(y1-y0)<100)return;
  if(mode==='room'){const n=S.objs.filter(o=>o.t==='room').length+1;addObjs([wtNew({id:uid(),t:'room',name:'Room '+n,pts:rectP(x0,y0,x1,y1),gid:null})],true)}
  else{const kind=mode.slice(6);const o={id:uid(),t:'item',code:'CUSTOM',name:kind==='round'?'Custom round':(kind==='L'?'Custom L-shape':'Custom rectangle'),cat:'Custom',shape:kind,w:x1-x0,d:y1-y0,h:750,a:Math.round(Math.min(x1-x0,y1-y0)/2),seats:0,cf:0,cb:0,nests:false,rate:null,pts:null,x:(x0+x1)/2,y:(y0+y1)/2,r:0,gid:null,label:''};addObjs([o],true)}
  clashDirty=true;render();build3D();showTab('sel')}
function sectionBar(){const b=$('#v3-sec');if(!b)return;const on=is3D&&!WALK.on&&!bldView&&S.section&&S.section.a;b.style.display=on?'':'none';$('#v3-secflip').style.display=on&&S.section.on?'':'none';if(on){b.classList.toggle('on',!!S.section.on);b.textContent=S.section.on?'Section on':'Section'}}
/* Roof solar PV against the layout rules of Fire Code Cl. 10.2.1 (roof-mounted). Modules closer than 300 mm count as one array.
   The roof is taken as the rectangle round the top floor, so an L-shaped roof is only approximate at its inner corner. */
let pvMemo=null;
function pvCheck(fresh){ensureBld(S);const b0=S.bld,it0=(roofMode?S.objs:(b0.roofFit||[])).filter(o=>o.t==='item');let sig=(roofMode?'r':'f')+it0.length+'|'+num(b0.parapet,0)+'|'+(b0.levels?b0.levels.length:0)+'|'+(b0.cores||[]).length+'|'+(roofMode?roofRefObjs.length:S.objs.length)+'|',h=0;for(let i=0;i<it0.length;i++){const o=it0[i];h=(h*31+o.x*7+o.y*13+(o.r||0)+o.w+o.d*3)%2147483647}sig+=h;
  if(!fresh&&pvMemo&&pvMemo.tab===curTab&&pvMemo.sig===sig)return pvMemo.r;const r=pvCheck0();pvMemo={tab:curTab,sig,r};return r}
function pvCheck0(){ensureBld(S);const b=S.bld,items=(roofMode?S.objs:(b.roofFit||[])).filter(o=>o.t==='item');
  const isPV=o=>o.cat==='Solar PV'||/\bPV\b|solar/i.test(o.name||''),pv=items.filter(isPV);if(!pv.length)return{n:0,arrays:0,rows:[]};
  let R=null;{const real=S.objs;try{S.objs=roofMode?roofRefObjs:bldObjs(topLevel(),real);const pts=[];floorPlate().forEach(q=>pts.push(...q));if(pts.length)R=bboxPts(pts)}catch(e){}finally{S.objs=real}}
  const bx=pv.map(objBox),gap=(a,c)=>{const dx=Math.max(0,a.x0-c.x1,c.x0-a.x1),dy=Math.max(0,a.y0-c.y1,c.y0-a.y1);return{dx,dy,d:Math.hypot(dx,dy)}};
  const par=pv.map((_,i)=>i),find=i=>par[i]===i?i:(par[i]=find(par[i]));for(let i=0;i<pv.length;i++)for(let j=i+1;j<pv.length;j++){const g=gap(bx[i],bx[j]);if(g.dx<=300&&g.dy<=300)par[find(i)]=find(j)}
  const G=new Map();pv.forEach((o,i)=>{const r=find(i);if(!G.has(r))G.set(r,{ids:[],box:null});const a=G.get(r);a.ids.push(o.id);a.box=a.box?{x0:Math.min(a.box.x0,bx[i].x0),y0:Math.min(a.box.y0,bx[i].y0),x1:Math.max(a.box.x1,bx[i].x1),y1:Math.max(a.box.y1,bx[i].y1)}:Object.assign({},bx[i])});
  const A=[...G.values()],m=v=>(v/1000).toFixed(1)+' m',rows=[],bad=(rule,text,ids)=>rows.push({ok:false,rule,text,ids}),nm=i=>A.length>1?`Array ${i+1}`:'The array';
  /* d(1): 60 m x 40 m */
  {let ok=true;A.forEach((a,i)=>{const w=a.box.x1-a.box.x0,d=a.box.y1-a.box.y0;if(Math.max(w,d)>60001||Math.min(w,d)>40001){ok=false;bad('10.2.1d(1)',`${nm(i)} is ${m(w)} × ${m(d)}; the limit is 60 m × 40 m. Split it with an access aisle.`,a.ids)}});if(ok)rows.push({ok:true,rule:'10.2.1d(1)',text:`Every array is within 60 m × 40 m (${A.length} ${A.length===1?'array':'arrays'}).`})}
  /* d(3): 1.5 m aisles between arrays */
  {let ok=true;for(let i=0;i<A.length;i++)for(let j=i+1;j<A.length;j++){const g=gap(A[i].box,A[j].box);if((g.dx===0||g.dy===0)&&g.d<1500){ok=false;bad('10.2.1d(3)',`The gap between arrays ${i+1} and ${j+1} is ${m(g.d)}; an access aisle needs 1.5 m clear.`,A[i].ids.concat(A[j].ids))}}if(ok&&A.length>1)rows.push({ok:true,rule:'10.2.1d(3)',text:'Gaps between arrays are at least 1.5 m.'})}
  /* d(3): no part more than 20 m from an aisle; 2.5 m at an unguarded roof edge */
  {const guard=num(b.parapet,0)>=1000;let ok=true,edgeOk=true;A.forEach((a,i)=>{const B=a.box,side={L:true,R:true,T:true,B:true};
      if(R){const e={L:B.x0-R.x0,R:R.x1-B.x1,T:B.y0-R.y0,B:R.y1-B.y1};Object.keys(e).forEach(k=>{if(e[k]<1500)side[k]=false;else if(e[k]<2500&&!guard){edgeOk=false;bad('10.2.1d(3)',`${nm(i)} leaves ${m(e[k])} at the roof edge. An aisle along an unguarded edge needs 2.5 m; 1.5 m is enough with a parapet or railing (parapet here is ${m(num(b.parapet,0))}).`,a.ids)}})}
      A.forEach((c,j)=>{if(j===i)return;const g=gap(B,c.box);if(g.d>=1500)return;if(g.dy===0){if(c.box.x1<=B.x0)side.L=false;if(c.box.x0>=B.x1)side.R=false}if(g.dx===0){if(c.box.y1<=B.y0)side.T=false;if(c.box.y0>=B.y1)side.B=false}});
      const far=(x,y)=>Math.min(side.L?x-B.x0:1e12,side.R?B.x1-x:1e12,side.T?y-B.y0:1e12,side.B?B.y1-y:1e12);let worst=0;[0,.5,1].forEach(u=>[0,.5,1].forEach(v=>{worst=Math.max(worst,far(B.x0+(B.x1-B.x0)*u,B.y0+(B.y1-B.y0)*v))}));
      if(worst>=1e12){ok=false;bad('10.2.1d(3)',`${nm(i)} has no access aisle on any side.`,a.ids)}else if(worst>20001){ok=false;bad('10.2.1d(3)',`Part of ${nm(i).toLowerCase()} is ${m(worst)} from the nearest access aisle; the limit is 20 m.`,a.ids)}});
    if(ok)rows.push({ok:true,rule:'10.2.1d(3)',text:'No part of any array is more than 20 m from an access aisle.'});if(edgeOk&&R)rows.push({ok:true,rule:'10.2.1d(3)',text:'Aisles along the roof edge are wide enough.'})}
  /* d(2): 3 m round the roof access */
  {const st=(b.cores||[]).filter(c=>c.shape==='stair'&&c.roof!==false);let ok=true;st.forEach(c=>{const cb=objBox(c),near=pv.filter((o,i)=>gap(bx[i],cb).d<3000);if(near.length){ok=false;bad('10.2.1d(2)',`${near.length} ${near.length===1?'module is':'modules are'} within 3 m of the roof access stair "${c.name||'Stair'}".`,near.map(o=>o.id))}});
    if(st.length){if(ok)rows.push({ok:true,rule:'10.2.1d(2)',text:'3 m is clear round every roof access stair.'})}else rows.push({ok:null,rule:'10.2.1d(2)',text:'No stair reaches the roof in this plan, so the 3 m clearance round the roof access could not be checked.'})}
  /* d(5): 500 mm from roof ventilation and skylights */
  {const vt=items.filter(o=>!isPV(o)&&/vent|skylight|smoke|exhaust|extract|air ?well/i.test(o.name||''));let ok=true;vt.forEach(v=>{const vb=objBox(v),near=pv.filter((o,i)=>gap(bx[i],vb).d<500);if(near.length){ok=false;bad('10.2.1d(5)',`${near.length} ${near.length===1?'module is':'modules are'} within 500 mm of "${v.name}".`,near.map(o=>o.id))}});
    if(vt.length&&ok)rows.push({ok:true,rule:'10.2.1d(5)',text:'Modules are at least 500 mm clear of roof vents and skylights.'})}
  return{n:pv.length,arrays:A.length,area:pv.reduce((a,o)=>a+o.w*o.d,0)/1e6,rows,roof:!!R}}
function pvHTML(){let r;try{r=pvCheck()}catch(e){return''}
  let h=`<p class="big">Roof solar PV</p><p class="muted">Layout rules of Fire Code Cl. 10.2.1 for roof-mounted modules.</p>`;
  if(!r.n)return h+`<p class="muted">No PV modules on the roof. In Roof mode, place them from Library › Mechanical › Solar PV, then drag one out into an array.</p>`;
  const fails=r.rows.filter(x=>x.ok===false).length;
  h+=`<div class="firebox"><div class="fire-row"><span>${r.n} modules in ${r.arrays} ${r.arrays===1?'array':'arrays'} · ${r.area.toFixed(0)} m²</span><b class="${fails?'bad':'ok'}">${fails?fails+(fails===1?' issue':' issues')+' ⚠':'layout rules met'}</b></div></div>`;
  r.rows.forEach((x,i)=>{h+=`<div class="pv-row ${x.ok===false?'bad':x.ok?'ok':'na'}"><span class="mk">${x.ok===false?'✗':x.ok?'✓':'?'}</span><span>${esc(x.text)} <span class="muted">${esc(x.rule)}</span>${x.ok===false&&x.ids&&roofMode?` <button class="btn sm ghost" type="button" data-pv="sel" data-i="${i}">Select</button>`:''}</span></div>`});
  return h+`<div class="row" style="margin-top:6px"><button class="btn sm" type="button" data-pv="again">Check again</button></div><p class="muted" style="margin-top:6px">Advisory only. Modules closer than 300 mm count as one array, and the roof is taken as the rectangle round the top floor. Not checked: travel distance on the roof, hatch size, what is stored below the arrays, and the emergency shut-off.</p>`}
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-pv]');if(!b)return;if(b.dataset.pv==='again'){pvMemo=null;renderFire();toast('PV layout checked')}else{const r=pvCheck().rows[+b.dataset.i];if(r&&r.ids&&roofMode){sel=new Set(r.ids);render();renderInspector()}}});
/* the Checks tab: every check in one place, each with its state and the way to its detail */
let checksMemo=null;
function checksRun(){syncFloorOut(S);ensureBld(S);const out={};
  /* plan problems, every floor: the same checks the AI is held to */
  try{const r=aiIssues(),k=r.keys||[],n=p=>k.filter(x=>x.startsWith(p)).length;out.plan={ov:n('ov'),out:n('out'),dw:n('dw'),dx:n('dx'),cl:n('cl'),da:roofMode?0:openAcrossAll().length}}catch(e){out.plan=null}
  out.n=S.objs.length;checksMemo={tab:curTab,at:Date.now(),r:out};return out}
function checksHTML(){const rooms=S.objs.filter(o=>o.t==='room'),row=(name,st,txt,btn)=>`<div class="pv-row ${st}"><span class="mk">${st==='ok'?'✓':st==='bad'?'✗':'?'}</span><span style="flex:1"><b>${name}</b><br><span class="muted">${txt}</span></span>${btn||''}</div>`,B=(a,t)=>`<button class="btn sm ghost" type="button" data-chk="${a}">${t}</button>`;
  let h=`<p class="big">Checks</p><p class="muted">Every check on this plan in one place. All of them are advisory.</p>`;
  /* 1 travel distance */
  {const res=EG.res&&!EG.res.err?EG.res:null,lim=fireCfg().travel;h+=row('Travel distance to exits',!res?'na':(res.worst>lim||res.unreached?'bad':'ok'),!res?(egressExits().length?'Not run on this floor yet.':'No exits marked yet.'):`Longest ${(res.worst/1000).toFixed(1)} m against ${fireSay()}${res.unreached?` · ${res.unreached} room${res.unreached>1?'s':''} cannot reach an exit`:''} · this floor`,!res&&!egressExits().length?B('exm','Mark exits'):B('fire','Run'))}
  /* 2 roof PV */
  {let r=null;try{r=pvCheck()}catch(e){}const f=r&&r.n?r.rows.filter(x=>x.ok===false).length:0;h+=row('Roof solar PV · Fire Code Cl. 10.2.1',!r||!r.n?'na':f?'bad':'ok',!r||!r.n?'No PV modules on the roof.':`${r.n} modules in ${r.arrays} ${r.arrays===1?'array':'arrays'} · ${f?f+(f===1?' issue':' issues'):'layout rules met'}`,r&&r.n?B('pv','Details'):'')}
  /* 3 space entitlement */
  {const on=migCfg().on,rs=on?rooms.map(o=>migRoom(o)).filter(Boolean):[],over=rs.filter(x=>x.st==='over').length,under=rs.filter(x=>x.st==='under').length;h+=row('Space entitlement (MIG)',!on||!rs.length?'na':over||under?'bad':'ok',!on?'Switched off.':!rs.length?'No room on this floor has a rank to check.':`${rs.length} room${rs.length>1?'s':''} checked · ${over} over · ${under} under · this floor`,B('mig','Settings'))}
  /* 4 programme */
  {let c=null;try{c=briefCheck()}catch(e){}h+=row('Programme: brief items',!c||!c.n?'na':c.met<c.n?'bad':'ok',!c||!c.n?'No programme or brief on this plan.':`${c.met} of ${c.n} met${c.fails&&c.fails.length?' · short: '+esc(c.fails.slice(0,3).map(f=>f.name||f).join(', '))+(c.fails.length>3?'…':''):''}`,B('prog','Open'))}
  /* 5 plan problems */
  {const m=checksMemo&&checksMemo.tab===curTab&&checksMemo.r.n===S.objs.length?checksMemo.r:null,p=m&&m.plan,tot=p?p.ov+p.out+p.dw+p.dx+p.cl+(p.da||0):0,parts=p?[[p.ov,'overlapping rooms'],[p.out,'items outside every room'],[p.dw,'doors not on a wall'],[p.dx,'outside doors above ground'],[p.da,`door${p.da===1?'':'s'} or window${p.da===1?'':'s'} lying across ${p.da===1?'its wall':'their wall'}`],[p.cl,'furniture clashes']].filter(x=>x[0]).map(x=>x[0]+' '+x[1]):[];
    h+=row('Plan problems · all floors',!p?'na':tot?'bad':'ok',!p?'Not run yet. Checks overlaps, stray furniture, doors and clashes.':tot?parts.join(' · '):'None found.',B('plan',p?'Run again':'Run'))}
  /* 6 security zones */
  {const z=rooms.filter(o=>o.zone).length;h+=row('Security zones (PSM)',!rooms.length||!z?'na':z<rooms.length?'bad':'ok',!rooms.length?'No rooms on this floor.':`${z} of ${rooms.length} rooms have a zone · this floor`,B('secz','Open'))}
  /* 7 service clashes, every floor (453-services-clash.js) */
  h+=`<div id="chk-svc">${svcClashHTML()}</div>`;
  /* 8 headroom under services, rule ARC-51 (455-services-zone.js) */
  h+=`<div id="chk-head">${svcHeadHTML()}</div>`;
  /* structure, every floor (463-struct-c-checks.js); only where there is any */
  h+=`<div id="chk-str">${strCheckHTML()}</div>`;
  /* 9 open ends of service runs, every floor (454-services-ends.js) */
  h+=`<div id="chk-ends">${svcEndsHTML()}</div>`;
  /* 10 drainage falls, rules SVC-D18 and SVC-D23 (456-services-fall.js) */
  h+=`<div id="chk-fall">${svcFallHTML()}</div>`;
  /* 11 electrical, lighting and security, every floor (467-electrical-checks.js) */
  h+=`<div id="chk-elec">${elecChecksHTML()}</div>`;
  return h+`<div id="chk-pv"></div>`}
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-chk]');if(!b)return;const a=b.dataset.chk;
  if(a==='fire'){const r=egressRun();renderFire();const t=document.querySelector('#p-fire [data-sec=travel]');if(t)t.scrollIntoView({block:'start'})}
  else if(a==='exm')exmStart();
  else if(a==='pv'){const t=document.querySelector('#p-fire [data-sec=pv]');if(t)t.scrollIntoView({block:'start'})}
  else if(a==='mig'){const m=$('#m-mig');if(m)m.click();else openMig()}
  else if(a==='prog')progOpen();
  else if(a==='plan'){checksRun();renderFire();toast('Plan checked on every floor')}
  else if(a==='secz')showTab('secz',true)});
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-back]');if(b)showTab(b.dataset.back,true)});
/* under the limit box: the limit and where it comes from, and the way back from a typed one */
const fireSrc=()=>{const f=fireFrom();return fireSay(f)+(f.by==='typed'?'. Clear the box to go back to the app\'s own limit.':'. Type a figure to use your own.')};
function renderFire(){const el=$('#p-fire');if(!el)return;if(el.contains(document.activeElement)&&document.activeElement.tagName==='INPUT')return;
  const cfg=fireCfg(),exN=egressExits().length,sel1=selList();const canMark=sel1.length===1&&(isOpening(sel1[0])||isCore(sel1[0]));
  if(egressFresh())render();
  let res=EG.res&&!EG.res.err?EG.res:null;
  let h=checksHTML()+homesPanelHTML()+`<p class="big" data-sec="travel" style="margin-top:18px">Travel distance to exits</p>
  <div class="fire-banner"><b>Advisory only.</b> Shows the walking distance from every point to the nearest marked exit (routed through doors, not through walls). The limit below only colours the plan — it is <b>not</b> an SCDF compliance sign-off. Confirm figures with your QP / fire consultant.</div>
  <div class="sec">Exits</div><p class="muted">${exN?`${exN} exit${exN>1?'s':''} marked.`:'No exits marked yet.'} ${EXM.on?'Click each door or stair people leave by. Click one again to take it off.':'Mark exits puts a button on every door and stair of the open floor: click the ones people leave by.'}</p>
  <div class="row"><button class="btn sm${exN&&!EXM.on?'':' primary'}" type="button" data-fire="exm" aria-pressed="${EXM.on}">${EXM.on?'Done marking':'Mark exits'}</button></div>
  ${canMark?`<div class="row"><button class="btn sm" type="button" data-fire="markexit">${sel1[0].exit?'Unmark':'Mark'} “${esc(sel1[0].name||'selected')}” as exit</button></div>`:''}
  <div class="sec">Highlight over (mm)</div>
  <div class="fld"><label>Max travel distance<input type="number" data-fire-lim="travel" value="${cfg.travel}" step="1000" min="1000"></label><span></span></div><p class="muted" data-fire-src>${esc(fireSrc())}</p>
  <div class="row"><button class="btn sm primary" type="button" data-fire="run">Show distances</button>${res?`<button class="btn sm" type="button" data-fire="toggle">${EG.on?'Hide overlay':'Show overlay'}</button>`:''}</div>`;
  if(EG.res&&EG.res.err)h+=`<p class="muted" style="color:var(--danger);margin-top:8px">${esc(EG.res.err)}</p>`;
  if(res){const okTravel=res.worst<=cfg.travel&&!res.unreached;
    h+=`<div class="firebox"><div class="fire-row"><span>Longest travel distance</span><b class="${okTravel?'ok':'bad'}">${(res.worst/1000).toFixed(1)} m${res.worst>cfg.travel?' ⚠':''}</b></div>${res.unreached?`<div class="fire-row"><span>Rooms with no route</span><b class="bad">${res.unreached} ⚠</b></div>`:''}</div>`;
    const sorted=res.rooms.slice().sort((a,b)=>(b.reach?b.mx:1e18)-(a.reach?a.mx:1e18));
    h+=`<div class="sec">Distance to nearest exit, by room</div>`;
    sorted.forEach(r=>{h+=`<div class="fire-row"><span>${esc(r.name)}</span><b class="${r.reach?(r.fail?'bad':'ok'):'bad'}">${r.reach?(r.mx/1000).toFixed(1)+' m'+(r.fail?' ⚠':''):'no route'}</b></div>`});
    h+=`<div class="eg-legend"><span><i style="background:#1f9d55"></i>near exit</span><span><i style="background:#f5b301"></i>at limit, ${esc(fireSay())}</span><span><i style="background:#e5484d"></i>over limit</span><span><i style="background:#9678aa"></i>no route</span></div>
    <p class="muted" style="margin-top:8px">The overlay colours each point by its walking distance to the nearest exit. Each room label on the plan shows its longest distance.</p>`;}
  h+=`<div data-sec="pv" style="margin-top:18px">${pvHTML()}</div>`;
  el.innerHTML=h;
}
$('#p-fire').addEventListener('input',e=>{const lm=e.target.dataset.fireLim;if(lm){/* only the figure typed is kept: the others go on following the building. An empty box gives the limit back to the app */const v=e.target.value.trim(),f=Object.assign({},S.fire);if(v===''||!(num(v,0)>0))delete f[lm];else f[lm]=Math.max(1,num(v,FIRE_DEF[lm]));S.fire=Object.keys(f).length?f:undefined;markDirty();const src=$('#p-fire [data-fire-src]');if(src)src.textContent=fireSrc();if(EG.on)egressRun(true)}});
$('#p-fire').addEventListener('focusout',e=>{if(e.target.dataset&&e.target.dataset.fireLim&&!e.target.value)setTimeout(renderFire,0)});
/* each visit to a limit box is one undo step, as with the cost boxes (audit F11: the limits changed with no step of their own, so Undo skipped them) */
let firePre=null;
$('#p-fire').addEventListener('focusin',e=>{if(e.target.dataset&&e.target.dataset.fireLim)firePre=snapState()});
['change','focusout'].forEach(evn=>$('#p-fire').addEventListener(evn,e=>{if(e.target.dataset&&e.target.dataset.fireLim&&firePre!=null){if(snapState()!==firePre){pushPast(firePre);future=[]}firePre=snapState()}}));
$('#p-fire').addEventListener('click',e=>{const b=e.target.closest('[data-fire]');if(!b)return;const a=b.dataset.fire;
  if(a==='exm'){if(EXM.on)exmStop();else exmStart()}
  else if(a==='run'){const r=egressRun();if(!r.err)showTab('fire');renderFire()}
  else if(a==='toggle'){EG.on=!EG.on;if(EG.on&&is3D)egressSee();render();renderFire()}
  else if(a==='markexit'){const o=selList()[0];if(o){checkpoint();o.exit=!o.exit;markDirty();render();renderInspector();if(EG.on)egressRun(true);renderFire()}}});

