/* ================= services: labels that keep clear, connections, open ends, and the shared-layout notice ================= */
/* Owner's review of the demo office (20 Dec 2026). DESIGN COMPLETENESS ONLY: nothing here is a code rule. A run end "touches" something when its end
   point is on it on plan. For plant, a fitting or a floor trap the levels are compared too (457-services-drops.js): the end meets the unit at its own
   level or through a drop, or it is connected on plan only.

   Labels. Each label on the plan is a box (world mm, axis-aligned). Room names and areas are boxes the service labels keep clear of; risers in a
   shaft are listed one under another beside the group with a thin leader to each, so their names never run into one string; a run's code and size
   moves along its run to the first place clear of room text, riser labels and the labels of runs already placed, and is left out if there is none
   (Details and the legend still name it).

   Connections. An end of a typed run is connected when it touches:
     another piece of the same system (an end, or along it: a tee), the sprinkler branch and main counting as one system
     a riser of its system           a device of its system (a diffuser at the end of a branch)
     plant that serves its system (SVC_PLANT)    a sanitary fitting (domestic water and drainage)    a floor trap (drainage)
     and, for drainage, a floor trap or fitting on the floor above whose footprint is over the end: the pipe under the slab that drains it.
   Anything else is an open end, listed in Checks under "Open ends · services". */
/* the plant that serves each system, by library code. A copy keeps its code, so it keeps its connections */
/* an air handling unit also takes its condensate drain (rule SVC-D23) */
/* an exhaust fan and a roof exhaust outlet take exhaust air ducts (backlog G3) */
const SVC_PLANT={AHU:['sa','ra','chw','dr'],PUMP:['spm','dw','chw','wrm'],TANK:['spm','dw','wrm'],SWB:['ct','tr'],DB:['ct','tr'],EXF:['ea'],ROUT:['ea']};
/* sanitary fittings: the three in the Library's Sanitary group and the pantry's sink unit */
const isSan=o=>!!o&&o.t==='item'&&/^(wc|basin|urinal|sink|hmsnk|slps|hmvan|hmshw|hmbth|hjvan|hjwc|hjshw|acsh)$/.test(o.shape||'');
/* the systems an item takes runs of: plant by code, fittings water and drainage, a floor trap drainage */
function svcTakes(o){if(!o||o.t!=='item'||isRiser(o))return null;if(SVC_PLANT[o.code])return SVC_PLANT[o.code];if(isSan(o))return['dw','dr'];if(o.shape==='dft')return['dr'];/* an outlet takes tray and trunking (466-electrical.js) */if(isElecPt(o)&&o.shape!=='edc')return o.shape==='esk'?['ct','tr']:['ct','tr','dt'];/* a rack or a data cabinet */if(elecHub(o))return['dt'];return null}
/* a point in an item's footprint (turned with it), with a margin */
function svcInItem(q,p,tol){const g=-(q.r||0)*Math.PI/180,c=Math.cos(g),s=Math.sin(g),dx=p[0]-q.x,dy=p[1]-q.y,lx=dx*c-dy*s,ly=dx*s+dy*c;return Math.abs(lx)<=q.w/2+tol&&Math.abs(ly)<=q.d/2+tol}
/* a straight piece crossing an item's footprint on plan (Liang-Barsky in the item's own axes) */
function svcSegItem(q,a,b,tol){const g=-(q.r||0)*Math.PI/180,c=Math.cos(g),s=Math.sin(g),L=p=>{const dx=p[0]-q.x,dy=p[1]-q.y;return[dx*c-dy*s,dx*s+dy*c]},A=L(a),B=L(b),hx=q.w/2+tol,hy=q.d/2+tol;
  let t0=0,t1=1;const d=[B[0]-A[0],B[1]-A[1]];for(const[p,qq]of[[-d[0],A[0]+hx],[d[0],hx-A[0]],[-d[1],A[1]+hy],[d[1],hy-A[1]]]){if(Math.abs(p)<1e-9){if(qq<0)return false}else{const r=qq/p;if(p<0)t0=Math.max(t0,r);else t1=Math.min(t1,r)}if(t0>t1)return false}return true}
const svcItemName=q=>q.label||q.name||q.code||'item';
/* the floors next to a floor: {below, above} objects, or null */
const svcNC={key:'',v:null};
/* all: asked for the whole building, so also while the roof is open (without the floors above, every drain read as wrong then) */
function svcNbrs(lid,all){const b=S.bld;if(!b||(roofMode&&!all))return{};const ck=(roofMode?'r':'')+(typeof PLAN_REV!=='undefined'?PLAN_REV:0)+'|'+lid+'|'+b.active+'|'+(curTab?curTab.id:'');if(svcNC.key===ck)return svcNC.v;svcNC.key=ck;return svcNC.v=svcNbrs2(lid)}
function svcNbrs2(lid){const b=S.bld;const i=b.levels.findIndex(l=>l.id===lid);const get=j=>{const l=b.levels[j];if(!l)return null;return l.id===b.active&&!roofMode?S.objs:floorObjsOf(S,l.id)};
  return{below:i>0?get(i-1):null,above:i>=0&&i<b.levels.length-1?get(i+1):null,nb:i>0?levelNames(b)[b.levels[i-1].id]:'',na:i>=0&&i<b.levels.length-1?levelNames(b)[b.levels[i+1].id]:''}}
/* what one end of a typed piece touches: {k, q, txt} or null (open). objs: that floor's objects; up: the floor above's objects */
function svcEndHit(objs,o,e,up,na){const sys=o.sys,p=o.pts[e?o.pts.length-1:0],tol=Math.max(50,(+o.w||0)/2),fam=svcFam(sys);let pl=null;
  for(const q of objs){if(q===o||!svcRun(q)||!svcHas(q.sys)||!runNear(q,p,Math.max(tol,Math.max(+q.w||0,+o.w||0)/2)+6)||svcFam(q.sys)!==fam)continue;const n=q.pts.length;
    if([q.pts[0],q.pts[n-1]].some(r=>Math.hypot(r[0]-p[0],r[1]-p[1])<=Math.max(5,tol*0.2)))return{k:'run',q,txt:svcRunName(q)};
    for(let i=0;i<n-1;i++)if(segDist(p[0],p[1],q.pts[i],q.pts[i+1])<=Math.max(+q.w||0,+o.w||0)/2+5)return{k:'run',q,txt:svcRunName(q)}}
  for(const q of objs){if(q.t!=='item')continue;
    if(isRiser(q)){if(svcFam(svcSys(q))===fam&&svcInItem(q,p,tol))return{k:'riser',q,txt:SVC_SYS[svcSys(q)].n+' riser'};continue}
    if(isDev(q)){if(devSysOf(q)===sys&&!isDevFloor(q)&&Math.hypot(q.x-p[0],q.y-p[1])<=Math.max(q.w,q.d)/2+tol)return{k:'dev',q,txt:SVC_DEV[q.shape].n};if(!isDevFloor(q))continue}
    const t=svcTakes(q);if(t&&t.includes(sys)&&svcInItem(q,p,tol)){if(!svcPiece(o)){return{k:'item',q,txt:svcItemName(q)}}
      /* heights too: at its own level, or through a drop; a drain over a fitting on its own floor is never joined to it there */const x=svcDropEnd(o,e,objs);
      if(x&&(x.state==='reach'||x.state==='drop'))return{k:'item',q,txt:svcItemName(q),drop:x.state==='drop'};if(!pl&&x)pl={k:'plan',plan:true,nodrop:x.state==='nodrop',q:x.q,txt:x.qn,zc:x.zc,bot:x.v.bot}}}
  if(sys==='dr'&&up)for(const q of up){const t=svcTakes(q);if(t&&t.includes('dr')&&!SVC_PLANT[q.code]&&svcInItem(q,p,tol))return{k:'above',q,txt:svcItemName(q)+(na?' on '+na:' on the floor above')+', through the slab'}}
  return pl}
/* every typed piece of a floor with what each end touches: [{o, ends:[hit|null, hit|null]}] */
function svcEndsOf(objs,up,na){const out=[];objs.forEach(o=>{if(!svcRun(o)||!svcHas(o.sys)||!visibleOk(o))return;out.push({o,ends:[svcEndHit(objs,o,0,up,na),svcEndHit(objs,o,1,up,na)]})});return out}
/* hidden by SketchUp's Hide is still a run; only a broken object is left out */
const visibleOk=o=>!!o&&Array.isArray(o.pts)&&o.pts.length>=2;
/* the open ends of every floor, bottom floor first: [{lid, name, list:[{id, e, x, y, txt}]}]. Kept until the plan changes */
const svcEC={key:'',v:null},svcEndsKept=keepOf(200);/* the open ends of one floor, kept by that floor, the one above it and their heights */
function svcEndsAll(){return floorsOnce(svcEndsAll2)}
function svcEndsAll2(){ensureBld(S);const k=(typeof PLAN_REV!=='undefined'?PLAN_REV:0)+'|'+S.bld.active+'|'+(roofMode?1:0)+'|'+(curTab?curTab.id:'');if(svcEC.key===k&&svcEC.v)return svcEC.v;
  const b=S.bld,nm=levelNames(b),out=[];if(!roofMode)syncFloorOut(S);
  b.levels.forEach((l,li)=>{const here=!roofMode&&l.id===b.active,objs=here?S.objs:floorObjsOf(S,l.id);if(!objs){out.push({lid:l.id,name:nm[l.id],list:[],plan:[]});return}const up=b.levels[li+1],c0=lvVal(b,l,'ceiling'),V=svcEndsKept([svcFloorKey(l,c0,c0+Math.max(0,lvVal(b,l,'void'))),up?floorKey(up.id)+nm[up.id]:'',roofMode?1:0].join('~'),()=>{const N=svcNbrs(l.id,true),list=[],plan=[];
    /* each floor's own ceiling and soffit, so a run's level is that floor's (heights are compared with the units') */const keep=svcDatum;if(!here){const c=lvVal(b,l,'ceiling');svcDatum={ceil:c,sof:c+Math.max(0,lvVal(b,l,'void'))}}
    let drops=0;try{svcEndsOf(objs,N.above,N.na).forEach(r=>r.ends.forEach((h,e)=>{const p=r.o.pts[e?r.o.pts.length-1:0];if(h&&h.drop)drops++;if(h&&h.plan){plan.push({id:r.o.id,e,x:p[0],y:p[1],nodrop:h.nodrop,q:h.q.id,txt:h.nodrop?`${svcRunName(r.o)}, ${e?'end':'start'} over ${h.txt} on this floor: a fitting drains through the slab, so draw its drain on the floor below`:`${svcRunName(r.o)}, ${e?'end':'start'} over ${h.txt} with no drop: underside ${fmt(Math.round(h.bot))} above the floor, the ${h.txt} met at ${fmt(Math.round(h.zc))}`});return}if(h)return;list.push({id:r.o.id,e,x:p[0],y:p[1],txt:`${svcRunName(r.o)}, ${e?'end':'start'} touches nothing`})}))}finally{svcDatum=keep}
    return{list,plan,drops}});out.push({lid:l.id,name:nm[l.id],list:V.list.slice(),plan:V.plan.slice(),drops:V.drops})});
  svcEC.key=k;svcEC.v=out;return out}
/* ---- Details ---- */
/* a run: what each end connects to, and for drainage the fittings on the floor above it passes under */
function svcConnRunHTML(o){if(!svcPiece(o))return'';const lid=S.bld&&!roofMode?S.bld.active:null,N=lid?svcNbrs(lid):{},hit=[0,1].map(e=>svcEndHit(S.objs,o,e,N.above,N.na));
  const names=[...new Set(hit.filter(h=>h&&!h.plan).map(h=>h.txt))],open=hit.map((h,e)=>h?null:e?'end':'start').filter(Boolean);
  let under=[];if(o.sys==='dr'&&N.above)under=N.above.filter(q=>{const t=svcTakes(q);return t&&t.includes('dr')&&!SVC_PLANT[q.code]&&svcSegItem(q,o.pts[0],o.pts[1],Math.max(0,(+o.w||0)/2))}).map(q=>svcItemName(q));
  return`<div class="sec">Connections</div><p class="muted" data-svcconn>${names.length?'Connects: '+esc(names.join(', '))+'.':'Connects to nothing yet.'}${open.length?` Open ${open.length>1?'ends: the start and the end touch':'end: the '+open[0]+' touches'} nothing.`:''}</p>${under.length?`<p class="muted" data-svcunder>Under ${esc([...new Set(under)].join(', '))} on ${esc(N.na)}: drains ${under.length>1?'them':'it'} through the slab.</p>`:''}${svcDropRunHTML(o)}`}
/* the runs that touch an item (plant, a fitting, a floor trap, a riser), and for a fitting or trap the drainage under it on the floor below */
function svcConnItem(o){const t=isRiser(o)?[svcSys(o)]:svcTakes(o);if(!t)return null;const lid=S.bld&&!roofMode?S.bld.active:null,N=lid?svcNbrs(lid):{},here=[],below=[];
  const plan=[];S.objs.forEach(q=>{if(!svcPiece(q)||!t.includes(q.sys))return;const tol=Math.max(50,(+q.w||0)/2),E=[0,1].filter(e=>svcInItem(o,q.pts[e],tol));if(!E.length)return;
    /* plant, a fitting or a trap: the end meets it at its level or through a drop (457-services-drops.js); a riser is floor to slab */if(isRiser(o)){here.push(q);return}
    const x=E.map(e=>svcDropEnd(q,e)).filter(v=>v&&v.q===o);if(!x.length||x.some(v=>v.state==='reach'||v.state==='drop'))here.push(q);else if(x.some(v=>v.state==='plan'))plan.push(q)});
  if(t.includes('dr')&&!SVC_PLANT[o.code]&&!isRiser(o)&&N.below)N.below.forEach(q=>{if(svcPiece(q)&&q.sys==='dr'&&svcSegItem(o,q.pts[0],q.pts[1],Math.max(0,(+q.w||0)/2)))below.push(q)});return{here,below,plan,nb:N.nb}}
function svcConnItemHTML(o){const c=svcConnItem(o);if(!c)return'';const n=c.here.length+c.below.length;
  return`<div class="sec">Connections · ${n}</div><p class="muted" data-svcconn>${c.here.length?'Runs connected: '+esc(c.here.map(svcRunName).join(', '))+'.':'No run touches it on this floor.'}</p>${c.plan.length?`<p class="muted" data-svcplan style="color:var(--bad,#c0392b)">Over it on plan only, with no drop: ${esc(c.plan.map(svcRunName).join(', '))}. Select the run for Drop to it.</p>`:''}${c.below.length?`<p class="muted" data-svcunder>Drains to ${esc([...new Set(c.below.map(svcRunName))].join(', '))} on ${esc(c.nb)}, under the slab.</p>`:''}`}
/* ---- Schedule: each plant item and fitting with the runs connected to it ---- */
function svcConnSched(){return S.objs.filter(o=>o.t==='item'&&(SVC_PLANT[o.code]||isSan(o))).map(o=>{const c=svcConnItem(o);return{name:svcItemName(o),code:o.code,n:c?c.here.length+c.below.length:0,say:svcConnSay(o,c)}})}
/* plant: how many runs join it. A fitting: whether it has water and a drain, which is what the count was read for */
function svcConnSay(o,c){if(!c)return'0';if(SVC_PLANT[o.code])return String(c.here.length+c.below.length);const on=(L,s)=>L.some(q=>q.sys===s);return(on(c.here,'dw')?'Water':on(c.plan,'dw')?'Water pipe over it, no drop':'No water')+', '+(on(c.here,'dr')||c.below.length?'drain':c.nb?'no drain':'drain under the lowest floor not drawn')}
function svcConnSchedHTML(L){if(!L||!L.length)return'';return`<div class="sec">Plant and fittings</div><table class="sch" data-connsch><thead><tr><th>Item</th><th style="text-align:right">Connections</th></tr></thead><tbody>${L.map(c=>`<tr><td>${esc(c.name)}<br><span class="muted" style="font-size:11px">${esc(c.code||'')}</span></td><td class="n">${esc(c.say)}</td></tr>`).join('')}</tbody></table>`}
function svcConnSchedCSV(L,rows){if(!L||!L.length)return;rows.push([],['Plant and fittings'],['Item','Connections','Code']);L.forEach(c=>rows.push([c.name,c.say,c.code]))}
/* ---- Checks: the open ends ---- */
function svcEndsHTML(){let F;try{F=svcEndsAll()}catch(e){console.error(e);return''}return svcEndsHTML2(F)+svcPlanOnlyHTML(F)}
function svcEndsHTML2(F){const tot=F.reduce((a,f)=>a+f.list.length,0),has=S.objs.some(o=>svcPiece(o))||tot>0;/* shown like the clash and headroom rows, also with no services yet */if(!has)return'<div class="pv-row na"><span class="mk">?</span><span style="flex:1"><b>Open ends · services</b><br><span class="muted">No services on this floor.</span></span></div>';
  let h=`<div class="pv-row ${tot?'bad':'ok'}"><span class="mk">${tot?'✗':'✓'}</span><span style="flex:1"><b>Open ends · services</b><br><span class="muted">${tot?`${tot} run end${tot>1?'s':''} touching nothing: ${F.filter(f=>f.list.length).map(f=>f.name+' '+f.list.length).join(' · ')}`:'Every run end is connected.'}</span></span></div>`;
  if(!tot)return h;h+='<div class="svce-list">';
  F.forEach(f=>{if(!f.list.length)return;h+=`<div class="sec" data-svce-floor="${f.lid}">${esc(f.name)} · ${f.list.length} open end${f.list.length>1?'s':''}</div>`;
    f.list.forEach((c,i)=>{h+=`<button type="button" class="svcc-row" data-svce-row="${i}" data-svce-lid="${f.lid}" style="display:block;width:100%;min-height:44px;text-align:left;padding:8px 10px;margin:4px 0 0;border:1px solid var(--line,#ccc);border-left:4px solid #d08a12;border-radius:var(--r-m);background:transparent;color:inherit;font:inherit;cursor:pointer">${esc(c.txt)}, ${esc(f.name)}</button>`})});
  return h+`</div><p class="muted" style="margin-top:6px">An end is connected when it touches another piece of its system, its riser, a device on it, plant that serves it, a sanitary fitting or a floor trap; a drain also when it is under a fitting or floor trap on the floor above. Design completeness only, not a code check. Click a row to select the run and zoom to the end.</p>`}
function svcEndsPanel(){const el=document.getElementById('chk-ends');if(!el||$('#p-fire').hidden)return;const h=svcEndsHTML();if(el.dataset.h!==h){el.innerHTML=h;el.dataset.h=h}}
function svcEndsGo(lid,i){ensureBld(S);if(roofMode||lid!==S.bld.active)switchFloor(lid);const F=svcEndsAll().find(f=>f.lid===lid),c=F&&F.list[i];if(!c||!byId(c.id))return;sel=new Set([c.id]);
  const R=2000;if(PHONE()&&P.insp){P.insp=false;applyDrawers()}if(is3D)render();else fitBox({x0:c.x-R,y0:c.y-R,x1:c.x+R,y1:c.y+R});renderInspector();toast(c.txt)}
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-svce-row]');if(!b)return;svcEndsGo(b.dataset.svceLid,+b.dataset.svceRow)});
/* ---- labels that keep clear of each other ---- */
const svcHitBox=(a,b)=>a.x0<b.x1&&b.x0<a.x1&&a.y0<b.y1&&b.y0<a.y1;
/* how wide a label is and how far apart lines of labels stand, in the letters this computer has: Windows' letters stand taller than those the sizes here were first set
   with, and the names of risers listed under one another ran into each other there (26 Dec 2026). Never less than the 0.62 of the font size a character reckoned before */
const svcTxtW=(txt,size)=>{txt=String(txt);return Math.max(txt.length*size*0.62,roomTxtPx(txt)*size/13)};
var svcTxtHs=0;
function svcLineH(px){if(!svcTxtHs){roomTxtPx('Hg');const m=roomTxtCv.measureText('Hg'),h=(m.fontBoundingBoxAscent+m.fontBoundingBoxDescent)/13;svcTxtHs=h>0.5&&h<3?h:1.3}return Math.max(px*1.3,Math.ceil(px*svcTxtHs))}
/* the box of a line of text centred at (cx, cy), turned by g degrees */
function svcTxtBox(cx,cy,txt,size,g){const hl=svcTxtW(txt,size)/2+size*0.3,hh=size*0.62,r=(g||0)*Math.PI/180,ex=Math.abs(Math.cos(r))*hl+Math.abs(Math.sin(r))*hh,ey=Math.abs(Math.sin(r))*hl+Math.abs(Math.cos(r))*hh;return{x0:cx-ex,y0:cy-ey,x1:cx+ex,y1:cy+ey}}
/* room names, areas and the ceiling line under them, where the plan writes them (130-rendering.js) */
function svcRoomLblBoxes(){if(!LY('labels')&&!LY('areas'))return[];const out=[];
  S.objs.forEach(o=>{if(o.t!=='room'||!o.pts||o.pts.length<3)return;const B=svcRoomLblBox(o,roomLblC(o));if(B)out.push(B)});return out}
/* one room's text box when its text stands at c, or null when the room is too small on screen to carry any */
function svcRoomLblBox(o,c){const f=roomTxtFit(o,c);if(!f)return null;const y1=f.top+f.h+(LY('labels')&&o.fc!=null?13:0),w=LY('labels')&&o.fc!=null?Math.max(f.w,50):f.w;return{x0:c[0]-fs(w+3),y0:c[1]+fs(f.top-1),x1:c[0]+fs(w+3),y1:c[1]+fs(y1+1),room:o.id}}
/* the risers' labels: each beside its riser; risers whose labels would run into each other or into a neighbour are listed one under another to the
   right of the group, each name with a thin leader to its riser. Gives the SVG and the boxes it takes */
function svcRiserLay(){const R=S.objs.filter(o=>isRiser(o)&&visible(o));if(!R.length)return{an:'',boxes:[]};const f=fs(10),lh=fs(svcLineH(10)),gap=fs(4);
  const it=R.map(o=>{const g=(o.r||0)*Math.PI/180,ex=Math.abs(Math.cos(g))*o.w/2+Math.abs(Math.sin(g))*o.d/2,ey=Math.abs(Math.sin(g))*o.w/2+Math.abs(Math.cos(g))*o.d/2,txt=o.label||SVC_SYS[svcSys(o)].code+' riser',tw=svcTxtW(txt,f);
    return{o,ex,ey,txt,tw,body:{x0:o.x-ex-gap,y0:o.y-ey-gap,x1:o.x+ex+gap,y1:o.y+ey+gap},lbl:{x0:o.x+ex+gap,y0:o.y-lh/2,x1:o.x+ex+gap+tw,y1:o.y+lh/2}}});
  /* groups: a label that would touch another riser or another riser's label */
  const grp=it.map((_,i)=>i),find=i=>grp[i]===i?i:(grp[i]=find(grp[i]));
  for(let i=0;i<it.length;i++)for(let j=i+1;j<it.length;j++){const A=it[i],B=it[j];if(svcHitBox(A.lbl,B.lbl)||svcHitBox(A.lbl,B.body)||svcHitBox(B.lbl,A.body))grp[find(i)]=find(j)}
  const T=(x,y,t)=>`<text class="it-lbl svc-lbl" x="${x}" y="${y}" font-size="${f}" stroke-width="${fs(3)}" text-anchor="start" dominant-baseline="central">${esc(t)}</text>`;
  /* lay each group out; where one group's labels land on another group's labels or risers, the two become one list and it is laid out again */
  let an='',boxes=[];for(let pass=0;pass<=it.length;pass++){const G=new Map();it.forEach((x,i)=>{const r=find(i);if(!G.has(r))G.set(r,[]);G.get(r).push(x)});an='';boxes=[];
  G.forEach((L,gk)=>{if(L.length===1){const x=L[0];an+=T(x.lbl.x0,x.o.y,x.txt);boxes.push(Object.assign({g:gk},x.lbl));return}
    L.sort((a,b)=>a.o.y-b.o.y||a.o.x-b.o.x);const cy=L.reduce((a,x)=>a+x.o.y,0)/L.length,cx=L.reduce((a,x)=>a+x.o.x,0)/L.length;let lx=Math.max(...L.map(x=>x.o.x+x.ex))+fs(14);
    /* risers standing in a services shaft: the list goes outside the shaft, clear of the shaft's own name */S.objs.forEach(q=>{if(q.t==='item'&&q.shape==='shaft'&&svcInItem(q,[cx,cy],0)){const g=(q.r||0)*Math.PI/180;lx=Math.max(lx,q.x+Math.abs(Math.cos(g))*q.w/2+Math.abs(Math.sin(g))*q.d/2+fs(10))}});
    const y0=cy-(L.length-1)*lh/2;
    L.forEach((x,i)=>{const y=y0+i*lh,sx=x.o.x+x.ex;an+=`<path class="svc-ldr" d="M${sx} ${x.o.y}L${lx-fs(8)} ${y}H${lx-fs(2)}" fill="none" stroke-opacity=".55" stroke-width="${fs(0.9)}" style="stroke:var(--ink)"/>`+T(lx,y,x.txt);boxes.push({g:gk,x0:lx,y0:y-lh/2,x1:lx+x.tw,y1:y+lh/2})})});
  let merged=false;for(let a=0;a<boxes.length&&!merged;a++){const A=boxes[a];for(let b=a+1;b<boxes.length;b++){const B=boxes[b];if(A.g!==B.g&&svcHitBox(A,B)){grp[find(A.g)]=find(B.g);merged=true;break}}
    if(!merged)for(let k=0;k<it.length;k++){if(find(k)!==find(A.g)&&svcHitBox(A,it[k].body)){grp[find(k)]=find(A.g);merged=true;break}}}
  if(!merged)break}
  return{an,boxes}}
/* what a run's label keeps clear of: room text and the riser labels. The run labels add themselves as they are placed */
function svcLblAvoid(){try{return svcRoomLblBoxes().concat(svcRiserLay().boxes)}catch(e){console.error(e);return[]}}
/* ---- runs drawn see-through on the plan: the outline solid, the fill at SVC_SEE so the furniture under a duct shows ---- */
const SVC_SEE=0.5;
/* the two long sides of a piece (and its ends where they are not cut), in the run's colour */
function svcOutline(o,cuts,col){if(o.pts.length!==2)return'';const a=o.pts[0],b=o.pts[1],L=Math.hypot(b[0]-a[0],b[1]-a[1]);if(!L)return'';const w=Math.max(20,+o.w||150);if(w*V.k<4)return'';
  const u=[(b[0]-a[0])/L,(b[1]-a[1])/L],n=[-u[1]*w/2,u[0]*w/2],P=t=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t];let spans=[[0,1]];
  if(cuts&&cuts.length){spans=[];let t=0;cuts.slice().sort((x,y)=>x[0]-y[0]).forEach(c=>{if(c[0]>t+1e-6)spans.push([t,c[0]]);t=Math.max(t,c[1])});if(t<1-1e-6)spans.push([t,1])}
  let d='';spans.forEach(([t0,t1])=>{const p=P(t0),q=P(t1);d+=`M${p[0]+n[0]} ${p[1]+n[1]}L${q[0]+n[0]} ${q[1]+n[1]}M${p[0]-n[0]} ${p[1]-n[1]}L${q[0]-n[0]} ${q[1]-n[1]}`;if(t0<1e-6)d+=`M${p[0]+n[0]} ${p[1]+n[1]}L${p[0]-n[0]} ${p[1]-n[1]}`;if(t1>1-1e-6)d+=`M${q[0]+n[0]} ${q[1]+n[1]}L${q[0]-n[0]} ${q[1]-n[1]}`});
  return d?`<path class="svc-ol" d="${d}" fill="none" stroke-width="${fs(1.3)}" style="stroke:${col||'#7d858c'}"/>`:''}
/* ---- a floor whose layout is shared: a notice the first time its walls, doors or rooms change (owner's review, 20 Dec 2026) ----
   Typical floors share one layout of walls, doors, windows, rooms and columns; furniture and services are each floor's own. Drawing on one changes
   every floor that shares it, which is what typical floors are for, so nothing about that changes here: the first time a person changes the shared
   layout on a floor in a session, a one-line notice names the other floors that change too and offers to make this floor unique, which keeps the
   change on this floor only (the other floors go back to the layout they had before it). Once per floor per session. */
const TYP={key:'',sig:'',old:null,rev:-1,pend:false,at:0},typSeen=new Set();let typT=null;
const typSig=L=>JSON.stringify(L.map(o=>o.t==='room'?Object.assign({},o,{name:0}):o));
const typBase=()=>S.objs.filter(isBaseObj);
/* the question belongs to the floor it was asked of: on another floor it goes, and it is asked again when a change is made there */function typAway(){const n=$('#typ-note');if(!n||n.hidden||!roofMode&&S.bld&&n.dataset.of===(curTab?curTab.id:'')+'|'+S.bld.active)return;n.hidden=true;typSeen.delete(n.dataset.of)}
function typWatch(){try{typAway();if(roofMode||!S.bld||S.bld.levels.length<2){TYP.key='';return}const b=S.bld,l=bldLevel(S),fk=(curTab?curTab.id:'')+'|'+l.id;
    if(l.unique||typSeen.has(fk)||!b.levels.some(x=>x!==l&&!x.unique)){TYP.key='';return}
    const snap=()=>{const B=typBase();TYP.sig=typSig(B);TYP.old=clone(B)};
    if(TYP.key!==fk){TYP.key=fk;TYP.rev=PLAN_REV;TYP.pend=false;snap();return}
    /* a change to the plan: a new edit, or Undo and Redo (which leave steps to redo, and are not a person drawing: the layout they bring back is the new starting point) */
    if(PLAN_REV!==TYP.rev){TYP.rev=PLAN_REV;if(future.length){TYP.pend=false;snap();return}TYP.pend=true}
    if(!TYP.pend)return;const now=Date.now();if(now-TYP.at<250){clearTimeout(typT);typT=setTimeout(typWatch,300);return}TYP.at=now;
    const B=typBase(),sg=typSig(B);if(sg===TYP.sig)return;typSeen.add(fk);TYP.pend=false;/* not while the tutorial leads: it says what typical floors do itself */if(typeof TUT!=='undefined'&&TUT.on){TYP.sig=sg;TYP.old=clone(B);return}typShow(l)}catch(e){console.error(e)}}
function typOthers(l){const b=S.bld,nm=levelNames(b);return b.levels.filter(x=>x!==l&&!x.unique).map(x=>nm[x.id])}
function typShow(l){let el=document.getElementById('typ-note');const m=$('#main');if(!m)return;
  if(!el){el=document.createElement('div');el.id='typ-note';el.className='typ-note';el.setAttribute('role','status');m.appendChild(el);
    el.addEventListener('click',e=>{const t=e.target.closest('[data-typ]');if(!t)return;e.stopPropagation();if(t.dataset.typ==='uniq')typUnique();el.hidden=true});
    ['pointerdown','mousedown','touchstart','wheel'].forEach(t=>el.addEventListener(t,e=>e.stopPropagation(),{passive:true}))}
  const nm=levelNames(S.bld)[l.id],o=typOthers(l);el.dataset.lid=l.id;el.dataset.of=(curTab?curTab.id:'')+'|'+l.id;
  el.innerHTML=`<span>${esc(nm)} shares its layout: walls, doors and rooms you change here change on ${esc(o.join(', '))} too.</span><button type="button" class="btn sm primary" data-typ="uniq">Make this floor unique</button><button type="button" class="btn sm" data-typ="keep">Keep shared</button>`;el.hidden=false;typPlace()}
/* at the top of the plan, under the tool's hint when that is there, so it never covers the Measurements box or the bar at the bottom */
function typPlace(){const el=document.getElementById('typ-note'),m=$('#main');if(!el||el.hidden||!m)return;el.style.top='';const r=el.getBoundingClientRect(),mr=m.getBoundingClientRect();let top=r.top;
  const h=$('#hint');if(h&&!h.hidden&&h.getClientRects().length){const b=h.getBoundingClientRect();if(b.width&&b.right>r.left&&b.left<r.right&&b.bottom>top-4&&b.top<top+r.height)top=b.bottom+8}if(top!==r.top)el.style.top=Math.round(top-mr.top)+'px'}
/* this floor takes its own copy of the layout with the change in it; the shared layout goes back to what it was before the change */
function typUnique(){const b=S.bld,el=document.getElementById('typ-note'),l=b&&b.levels.find(x=>x.id===(el&&el.dataset.lid));if(!l||l.unique||l.id!==b.active||roofMode)return;checkpoint();
  const prev=new Map((b.typical||[]).map(o=>[o.id,o])),old=TYP.old;l.unique=true;l.names={};syncFloorOut(S);
  if(old)b.typical=old.map(o=>o.t==='room'&&prev.has(o.id)?Object.assign({},o,{name:prev.get(o.id).name}):o);
  clashDirty=true;render();renderInspector();bldChanged();toast(`${levelNames(b)[l.id]} now has its own walls, doors and rooms; the other floors keep theirs`)}
{const st=document.createElement('style');st.textContent=`.svc-ldr{fill:none;stroke:var(--ink);stroke-opacity:.55;pointer-events:none}.svc-ol{fill:none;pointer-events:none;stroke-linecap:butt}
.typ-note{position:absolute;left:calc(50% + (var(--dl,0px) - var(--dr,0px)) / 2);transform:translateX(-50%);top:10px;width:max-content;z-index:9;display:flex;align-items:center;flex-wrap:wrap;gap:8px;max-width:calc(100% - var(--dl,0px) - var(--dr,0px) - 32px);box-sizing:border-box;background:var(--panel);color:var(--ink);box-shadow:inset 0 0 0 1.5px #d08a12,var(--shadow);border-radius:var(--r-l);padding:9px 16px;font-size:13px}
.typ-note[hidden],#main.mode3d .typ-note,#main.walking .typ-note{display:none}/* only its buttons take a press: a tap or drag on the plan under its text still reaches the plan */.typ-note{pointer-events:none}.typ-note>span{flex:1 1 220px}.typ-note .btn{min-height:36px;pointer-events:auto}`;document.head.appendChild(st)}
