/* ================= edit commands ================= */
/* turn one object about a point; used to rotate a selection and to turn the whole plan */
function turnObj(o,cx,cy,deg){const n=d=>((d%360)+360)%360;
  if(o.t==='item'){const p=rotPt(o.x,o.y,cx,cy,deg);o.x=Math.round(p[0]);o.y=Math.round(p[1]);o.r=+n((o.r||0)+deg).toFixed(3)}
  else if(o.t==='text'){const p=rotPt(o.x,o.y,cx,cy,deg);o.x=p[0];o.y=p[1];o.r=+n((o.r||0)+deg).toFixed(3);if(!o.r)delete o.r}
  else if(o.t==='room'||o.t==='wall')o.pts=o.pts.map(p=>rotPt(p[0],p[1],cx,cy,deg).map(Math.round));
  else if(o.t==='dim'){o.a=rotPt(o.a[0],o.a[1],cx,cy,deg);o.b=rotPt(o.b[0],o.b[1],cx,cy,deg)}
  else if(o.t==='trunk')o.pts=o.pts.map(p=>rotPt(p[0],p[1],cx,cy,deg))}
/* Design axes: turn the whole plan (every floor, the roof, pins, the section line and the drawing underneath) so that a building which sits at an angle on its site is drawn square to the screen. North turns with it, and the building's angle on the campus turns back by the same amount, so true north and the site layout are unchanged: only the working axes move */
function turnPlan(deg,quiet){deg=((deg+180)%360+360)%360-180;if(!deg||!isFinite(deg))return false;leaveRoof();checkpoint();syncFloorOut(S);const b=S.bld;
  /* only finite corners count: one damaged object must not send every other one to NaN */const pts=[];S.objs.forEach(o=>{const q=objBox(o);if([q.x0,q.y0,q.x1,q.y1].every(isFinite))pts.push([q.x0,q.y0],[q.x1,q.y1])});const u=S.underlay;if(!pts.length&&u&&u.src)pts.push([u.x,u.y],[u.x+u.w*u.mpp,u.y+u.h*u.mpp]);const bb=pts.length?bboxPts(pts):{x0:0,y0:0,x1:0,y1:0},cx=Math.round((bb.x0+bb.x1)/2),cy=Math.round((bb.y0+bb.y1)/2);
  [b.typical,b.cores,b.roofFit].concat(b.levels.map(l=>l.base),b.levels.map(l=>l.fit),Object.values(b.fits||{})).forEach(a=>{if(Array.isArray(a))a.forEach(o=>turnObj(o,cx,cy,deg))});syncFloorIn(S);
  (S.pins||[]).forEach(p=>{const q=rotPt(p.x,p.y,cx,cy,deg);p.x=q[0];p.y=q[1]});(S.guides||[]).forEach(g=>{g.a=rotPt(g.a[0],g.a[1],cx,cy,deg);g.b=rotPt(g.b[0],g.b[1],cx,cy,deg)});if(S.section&&S.section.a&&S.section.b){S.section.a=rotPt(S.section.a[0],S.section.a[1],cx,cy,deg);S.section.b=rotPt(S.section.b[0],S.section.b[1],cx,cy,deg)}
  if(u){const w=u.w*u.mpp,h=u.h*u.mpp,c=rotPt(u.x+w/2,u.y+h/2,cx,cy,deg);u.x=c[0]-w/2;u.y=c[1]-h/2;u.rot=+((((u.rot||0)+deg)%360+360)%360).toFixed(3);if(!u.rot)delete u.rot}
  S.north=+(((num(S.north,0)+deg)%360+360)%360).toFixed(3);
  if(S.site){const r0=(S.site.r||0),r1=r0-deg,R=(a,x,y)=>{const t=a*Math.PI/180,c=Math.cos(t),n=Math.sin(t);return[x*c-y*n,x*n+y*c]},p0=R(r0,cx,cy),p1=R(r1,cx,cy);S.site=Object.assign({},S.site,{r:+(((r1%360)+360)%360).toFixed(3),x:Math.round((S.site.x||0)+p0[0]-p1[0]),y:Math.round((S.site.y||0)+p0[1]-p1[1])})}
  const ax=+(((num(S.axes,0)+deg+180)%360+360)%360-180).toFixed(3);if(ax)S.axes=ax;else delete S.axes;
  sel.clear();clashDirty=true;markDirty();try{syncUnder();drawNorth();if(SUN.on)applySun();campusUI()}catch(e){}fit();if(is3D)build3D();renderInspector();axesUI();
  if(!quiet)toast(`Plan turned ${+Math.abs(deg).toFixed(2)}° ${deg>0?'clockwise':'anticlockwise'}. North and the campus position turned with it, so nothing has moved on site`);return true}
/* the angle that makes the wall or room edge nearest a point level or upright, by the smaller turn */
function axesFromPoint(w,tol){let best=null;S.objs.forEach(o=>{if((o.t!=='wall'&&o.t!=='room')||!o.pts||!visible(o))return;const P=o.pts,n=o.t==='room'?P.length:P.length-1;for(let i=0;i<n;i++){const a=P[i],c=P[(i+1)%P.length],vx=c[0]-a[0],vy=c[1]-a[1],L=vx*vx+vy*vy;if(L<250000)continue;const t=Math.max(0,Math.min(1,((w[0]-a[0])*vx+(w[1]-a[1])*vy)/L)),d=Math.hypot(w[0]-(a[0]+vx*t),w[1]-(a[1]+vy*t));if(d<=tol&&(!best||d<best.d))best={d,ang:Math.atan2(vy,vx)*180/Math.PI,a,b:c}}});
  if(!best)return null;let t=((best.ang%90)+90)%90;if(t>45)t-=90;return{turn:+(-t).toFixed(3),a:best.a,b:best.b}}
let axesPick=false;
function axesUI(){const m=$('#axes-modal');if(!m||m.hidden)return;const ax=num(S.axes,0);$('#axes-now').textContent=ax?`This plan is turned ${+Math.abs(ax).toFixed(2)}° ${ax>0?'clockwise':'anticlockwise'} from how it was first drawn.`:'This plan has not been turned.';$('#axes-reset').disabled=!ax}
function axesOpen(){const m=$('#axes-modal');m.hidden=false;axesUI();const f=$('#axes-deg');if(f){f.value='';f.focus()}}
function axesPickStart(){$('#axes-modal').hidden=true;if(is3D)set3D(false);setTool('select');axesPick=true;toast('Click a wall or the edge of a room. The plan turns so that edge is level or upright. Esc cancels')}
/* on-canvas rotate handle: a round grip just past the top of the selection. Dragging it turns the selection about its centre in 15° steps (Alt turns freely); right after, typing an angle and pressing Enter sets the exact turn, as in SketchUp */
let rotLast=null,rotTyped='';
function rotList(){return selList().filter(o=>!fixed(o))}
function rotGrip(list){if(drag&&drag.m==='rot'){const p=rotPt(drag.h0[0],drag.h0[1],drag.cx,drag.cy,drag.deg);return{cx:drag.cx,cy:drag.cy,hx:p[0],hy:p[1],ex:drag.e0[0],ey:drag.e0[1],deg:drag.deg}}
  const g=fs(30);if(list.length===1&&list[0].t==='item'){const o=list[0],a=(o.r||0)*Math.PI/180,L=o.d/2+g,e=o.d/2;return{cx:o.x,cy:o.y,hx:o.x+Math.sin(a)*L,hy:o.y-Math.cos(a)*L,ex:o.x+Math.sin(a)*e,ey:o.y-Math.cos(a)*e}}
  const b=unionBox(list);if(!b||![b.x0,b.y0,b.x1,b.y1].every(isFinite))return null;const cx=(b.x0+b.x1)/2,cy=(b.y0+b.y1)/2;return{cx,cy,hx:cx,hy:b.y0-g,ex:cx,ey:b.y0}}
/* stretch handles (Jeff, 8 Dec 2026): one selected item (a window, a door, a table, a custom shape) gets eight handles on its outline, as a rectangle does in
   PowerPoint and a face does under SketchUp's Scale tool. A side handle stretches the width or the depth; a corner stretches both. The opposite side stays put.
   Sizes follow the snap step; Alt stretches freely. */
const SIZE_H=[['w',-1,0],['e',1,0],['n',0,-1],['s',0,1],['nw',-1,-1],['ne',1,-1],['sw',-1,1],['se',1,1]];
/* an item's name (and its own label) follows a stretch: "Workstation 1400 × 700" becomes "Workstation 2000 × 700", "Window 1500" becomes "Window 1800" */
function sizeName(t,w0,d0,w,d){if(!t)return t;const a=Math.round(w0),b=Math.round(d0),W=Math.round(w),D=Math.round(d),num=n=>`${n.toLocaleString('en-SG').replace(/,/g,',?')}`;
  const both=new RegExp(`(^|[^\\d])${num(a)}(\\s*[×x]\\s*)${num(b)}(?!\\d)`);if(both.test(t))return t.replace(both,(m,p,x)=>`${p}${W}${x}${D}`);
  const one=new RegExp(`(^|[^\\d])${num(a)}(?!\\d)`);return W!==a&&one.test(t)?t.replace(one,(m,p)=>`${p}${W}`):t}
function sizable(o){return !!o&&o.t==='item'&&!o.gid&&!fixed(o)&&!isCCTV(o)&&o.w>0&&o.d>0}
function sizeGripSVG(list){if(S.locked||tool!=='select'||list.length!==1||!sizable(list[0]))return'';if(drag&&drag.m!=='size')return'';const o=list[0],q=fs(4.5),hit=fs(TOUCH?15:9),/* a handle's touch area reaches outward freely but inward only a quarter of the item, so the middle of a small item still drags it */hx=Math.min(hit,o.w/4),hy=Math.min(hit,o.d/4);let s='';
  SIZE_H.forEach(([k,ix,iy])=>{const p=rotPt(o.x+ix*o.w/2,o.y+iy*o.d/2,o.x,o.y,o.r||0);s+=`<g class="szh" data-sh="${k}" transform="rotate(${o.r||0} ${p[0]} ${p[1]})"><rect class="hit" x="${p[0]-(ix<0?hit:hx)}" y="${p[1]-(iy<0?hit:hy)}" width="${(ix<0?hit:hx)+(ix>0?hit:hx)}" height="${(iy<0?hit:hy)+(iy>0?hit:hy)}"/><rect x="${p[0]-q}" y="${p[1]-q}" width="${2*q}" height="${2*q}"/><title>Drag to stretch · Alt for any size</title></g>`});
  return s}
function rotGripSVG(list){if(S.locked||tool!=='select'||!list.length)return'';if(list.length===1&&isCCTV(list[0]))return'';const g=rotGrip(list);if(!g)return'';const r=fs(9),q=fs(5),hx=g.hx,hy=g.hy;
  let s=`<line class="rotl" x1="${g.ex}" y1="${g.ey}" x2="${hx}" y2="${hy}"/><g class="roth" data-roth="1"><circle class="hit" cx="${hx}" cy="${hy}" r="${fs(18)}"/><circle cx="${hx}" cy="${hy}" r="${r}"/><path d="M${hx+q} ${hy}A${q} ${q} 0 1 1 ${hx} ${hy-q}" fill="none"/><path d="M${hx-fs(2.2)} ${hy-q-fs(2.2)}L${hx+fs(.6)} ${hy-q}L${hx-fs(2.2)} ${hy-q+fs(2.2)}" fill="none"/><title>Drag to rotate · 15° steps, hold Alt to turn freely · double-click for an exact angle</title></g>`;
  if(drag&&drag.m==='rot'){s+=`<circle class="rotc" cx="${g.cx}" cy="${g.cy}" r="${fs(3)}"/><text class="dimtx" font-size="${fs(12)}" stroke-width="${fs(3)}" x="${hx}" y="${hy-fs(16)}" text-anchor="middle">${+g.deg.toFixed(1)}°</text>`}
  return s}
function rotRestore(orig){orig.forEach(([o,c])=>{Object.keys(o).forEach(k=>{if(!(k in c))delete o[k]});Object.assign(o,clone(c))})}
function rotSig(ids){return JSON.stringify(ids.map(byId))}
function rotTypedOK(){if(!rotLast)return false;if(tool!=='select'||sel.size!==rotLast.sel.length||rotLast.sel.some(id=>!sel.has(id))||rotSig(rotLast.ids)!==rotLast.sig){rotLast=null;rotTyped='';return false}return true}
function rotApplyTyped(){const v=parseFloat(rotTyped);rotTyped='';if(!isFinite(v)||Math.abs(v)>360){toast('Type an angle between -360 and 360. A minus sign turns anticlockwise');updateHint();return}
  checkpoint();rotRestore(rotLast.orig);if(v)rotLast.orig.forEach(([o])=>turnObj(o,rotLast.cx,rotLast.cy,v));rotLast.deg=v;rotLast.sig=rotSig(rotLast.ids);clashDirty=true;markDirty();render();renderInspector();updateHint();toast(`Turned ${Math.abs(v)}° ${v>=0?'clockwise':'anticlockwise'}`)}
/* angle box beside the grip: shown after a turn, or on a double-click (double-tap) of the grip; works without a keyboard */
let rotChip=null;
function rotChipHide(){if(rotChip)rotChip.hidden=true}
function rotChipShow(){if(!rotLast)return;const list=rotList();const g=rotGrip(list);if(!g)return rotChipHide();
  if(!rotChip){rotChip=document.createElement('div');rotChip.id='rot-chip';rotChip.innerHTML='<label>Angle <input type="text" inputmode="decimal" aria-label="Exact angle in degrees, minus for anticlockwise" autocomplete="off"></label>°<button class="btn sm primary" type="button">Turn</button><button class="btn sm ghost icon" type="button" data-x aria-label="Close">✕</button>';(svg.parentElement||document.body).appendChild(rotChip);
    const inp=rotChip.querySelector('input'),go=()=>{rotTyped=String(inp.value).replace(/[°\s]/g,'');if(!rotTyped)return;if(!rotTypedOK()){rotChipHide();return}rotApplyTyped();rotChipShow();inp.select()};
    rotChip.querySelector('.primary').addEventListener('click',go);rotChip.querySelector('[data-x]').addEventListener('click',()=>{rotChipHide();svg.focus&&svg.focus()});
    inp.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();e.stopPropagation();go()}else if(e.key==='Escape'){e.preventDefault();e.stopPropagation();rotChipHide()}})}
  const pb=svg.getBoundingClientRect(),hb=(svg.parentElement||document.body).getBoundingClientRect(),x=pb.left-hb.left+(g.hx-V.x)*V.k,y=pb.top-hb.top+(g.hy-V.y)*V.k;
  rotChip.style.left=Math.max(4,Math.min(hb.width-230,x+18))+'px';rotChip.style.top=Math.max(4,Math.min(hb.height-48,y-18))+'px';rotChip.hidden=false;const inp=rotChip.querySelector('input');inp.value=+(+rotLast.deg||0).toFixed(1);if(!PHONE())setTimeout(()=>{inp.focus();inp.select()},0)}
function rotStartLast(){const base=rotList();const g=base.length&&rotGrip(base);if(!g)return false;const list=base.concat(carried(base));rotLast={ids:list.map(o=>o.id),sel:[...sel],orig:list.map(o=>[o,clone(o)]),cx:g.cx,cy:g.cy,deg:0,sig:rotSig(list.map(o=>o.id))};return true}
/* the grip is redrawn between the two presses, so a double press is timed here rather than left to the browser's dblclick */
let rotGripDown=0;
function rotGripDouble(t){const d=t-rotGripDown<450;rotGripDown=d?0:t;if(!d)return false;if(!rotTypedOK())rotStartLast();rotChipShow();return true}
function rotateSel(deg){
  if(tool==='place'){placeRot=(placeRot+deg+360)%360;drawOverlay();if(is3D&&placeLib)ghost3D(ghostAt(lastW).objs);return}
  let list=selList().filter(o=>!fixed(o));if(!list.length)return;const b=unionBox(list);list=list.concat(carried(list));
  checkpoint();const cx=snapV((b.x0+b.x1)/2),cy=snapV((b.y0+b.y1)/2);
  list.forEach(o=>{turnObj(o,cx,cy,deg);
  });clashDirty=true;render();renderInspector();
}
/* Delete: the section line, else the selected pin, else the selection */
function deleteAction(){if(secSel&&S.section){secDelete(secSel==='b'?'b':'a');return}
  if(pinSel){checkpoint();S.pins=(S.pins||[]).filter(p=>p.id!==pinSel);pinSel=null;markDirty();render();renderInspector();if(!$('#p-notes').hidden)renderNotes();toast('Pin deleted');return}
  if(!sel.size)return;deleteSel();toast('Deleted')}
function deleteSel(kit){if(!sel.size)return;checkpoint();const l=selList(),gone=new Set(sel);if(kit)roomKit(l).forEach(o=>gone.add(o.id));const rooms=new Set(l.filter(o=>o.t==='room').map(o=>o.id));/* deleting a room deletes only the room: what stood in it stays, as free items no longer tied to a template */S.objs=S.objs.filter(o=>!gone.has(o.id));S.objs.forEach(o=>{if(o.tp&&rooms.has(o.tp))delete o.tp});sel.clear();clashDirty=true;render();renderInspector()}
let clip=null,pasteN=0;
function copySel(){let l=selList();if(!l.length)return false;l=l.concat(roomKit(l));clip=homesPack(clone(l));pasteN=0;store.set('osk-clip',JSON.stringify(clip));toast(`Copied ${l.length} ${l.length===1?'object':'objects'}`);return true}
function pasteClip(atCursor){
  let c=clip;if(!c){try{c=JSON.parse(store.get('osk-clip')||'null')}catch(e){}}
  if(Array.isArray(c)){const seen=new Set();c=c.map(o=>normObj(o,seen)).filter(o=>o&&o!=='unknown')}
  if(!c||!c.length)return toast('Nothing to paste');
  const b=unionBox(c);let dx,dy;
  const inView=lastW[0]>V.x&&lastW[0]<V.x+W/V.k&&lastW[1]>V.y&&lastW[1]<V.y+H/V.k;
  if(atCursor&&inView){dx=snapV(lastW[0]-(b.x0+b.x1)/2);dy=snapV(lastW[1]-(b.y0+b.y1)/2)}else{pasteN++;dx=dy=500*pasteN}
  const gmap={},smap={};const out=c.map(o=>{const n=clone(o);n.id=uid();if(n.arr)delete n.arr;if(n.gid){gmap[n.gid]=gmap[n.gid]||uid();n.gid=gmap[n.gid]}if(n.sg){/* the parts of one split pasted together are a split of their own */smap[n.sg]=smap[n.sg]||uid();n.sg=smap[n.sg]}moveObj(n,o,dx,dy);return n});tpFix(c.map((o,i)=>[o,out[i]]));
  /* a pasted or duplicated wall item sits on the wall it lands near, as a placed one does */if(out.every(o=>o.t==='item'))out.forEach(o=>{if(isFaceMount(o))seatWindow(o,[o.x,o.y],Math.max(600,fs(24)))});
  addObjs(out,true,homesRenew);
}
function duplicateSel(){let l=selList();if(!l.length)return;l=l.concat(roomKit(l));const keep=clip;clip=homesPack(clone(l));pasteN=0;pasteClip(false);clip=keep}
function groupSel(){const l=selList();if(l.length<2)return toast('Select two or more objects to group');checkpoint();const g=uid();l.forEach(o=>o.gid=g);render();renderInspector();toast('Grouped')}
function ungroupSel(){const l=selList();if(!l.some(o=>o.gid))return;checkpoint();l.forEach(o=>o.gid=null);render();renderInspector();toast('Ungrouped')}
/* the doors and windows (and what hangs on the face of a wall that moves by itself) in the walls of a list: found on the walls' own lines. A drawn wall that is not in the list keeps what sits in it */
function openingsOf(list,have,copy){const W=list.filter(o=>(o.t==='room'&&!o.nowall||o.t==='wall'&&!o.site)&&o.pts);if(!W.length)return[];const runs=o=>o.t==='wall'?(q=>o.closed?q.concat([q[0]]):q)(wallPathPts(o)):o.pts.concat([o.pts[0]]),
  /* an opening is at least this far from a run: its distance to the box round it. On a floor of eighty homes that settles nearly all of them */boxes=new Map(),least=(o,q)=>{let b=boxes.get(q);if(!b){b=[Infinity,Infinity,-Infinity,-Infinity];q.forEach(p=>{b[0]=Math.min(b[0],p[0]);b[1]=Math.min(b[1],p[1]);b[2]=Math.max(b[2],p[0]);b[3]=Math.max(b[3],p[1])});boxes.set(q,b)}return Math.max(b[0]-o.x,o.x-b[2],b[1]-o.y,o.y-b[3],0)},
  near=(o,q,reach)=>{if(least(o,q)>reach)return false;for(let i=0;i<q.length-1;i++)if(segDist(o.x,o.y,q[i],q[i+1])<=reach)return true;return false},
  /* how far an opening is from a run, one that lies across it counting as further off */off=(o,q)=>{let m=Infinity;for(let i=0;i<q.length-1;i++){const t=Math.atan2(q[i+1][1]-q[i][1],q[i+1][0]-q[i][0])-(o.r||0)*Math.PI/180;m=Math.min(m,segDist(o.x,o.y,q[i],q[i+1])+(Math.abs(Math.sin(t))>0.1?150:0))}return m},th=o=>o.t==='wall'?o.th||0:P.wall||0,mine=W.map(o=>[runs(o),th(o)/2,o.t]),ids=new Set(list.map(o=>o.id)),others=S.objs.filter(o=>o.t==='wall'&&!o.site&&!ids.has(o.id)&&o.pts).map(o=>[runs(o),th(o)/2]),
  /* a room that stays behind keeps an opening that is nearer its own edge (a copy laid half over the first) */rooms=S.objs.filter(o=>o.t==='room'&&!o.nowall&&!ids.has(o.id)&&o.pts).map(runs),own=o=>{const m=Math.min(...mine.map(([q])=>off(o,q)));return!rooms.some(q=>least(o,q)<m-30&&off(o,q)<m-30)};
  return S.objs.filter(o=>o.t==='item'&&!have.has(o.id)&&visible(o)&&(isOpening(o)?mine.some(([q,t])=>near(o,q,Math.max(250,t+100,(o.d||0)/2+150)))&&own(o)&&(copy||!others.some(([q,t])=>near(o,q,t+30))):isWallMount(o)&&mine.some(([q,t,k])=>k==='wall'&&near(o,q,t+(o.d||0)/2+40))))}
/* a room takes what stands in it: moving or turning a room moves the furniture inside its outline (and anything a template put there), and a room or a wall takes the doors and windows in it, as a SketchUp face takes what is glued to it. One that also sits in a drawn wall that stays behind stays with that wall. Hold nothing extra: select the furniture itself to move it alone */
function carried(list,any){const have=new Set(list.map(o=>o.id)),out=[];list.forEach(r=>{if(r.t!=='room'||(!any&&fixed(r))||!r.pts)return;S.objs.forEach(o=>{if(o.t!=='item'||have.has(o.id)||isOpening(o)||!visible(o))return;if(o.tp===r.id||pointInPoly(o.x,o.y,r.pts)){have.add(o.id);out.push(o)}})});openingsOf(list.filter(o=>any||!fixed(o)),have,any).forEach(o=>{have.add(o.id);out.push(o)});/* and a niche or panel takes the display on it (491-ease-carry.js) */return out.concat(carpRiders(list,have))}
/* everything that belongs to the rooms in a list: the furniture inside them, what a template put there, and the doors and windows on their outline. Used by copy, cut and duplicate, so a room always arrives with its contents */
function roomKit(list){return carried(list,true)}
function nudge(dx,dy){let l=selList().filter(o=>!fixed(o));if(!l.length)return;l=l.concat(carried(l));checkpoint();const orig=l.map(o=>[o.id,clone(o)]);l.forEach(o=>moveObj(o,clone(o),dx,dy));seatWindows(orig,dx,dy);clashDirty=true;render();renderInspector()}
function alignSel(how){
  const l=selList();if(l.length<2)return;checkpoint();const B=unionBox(l),on=new Set(l.map(o=>o.id)),/* each room or wall with what is in it, as every other move */mv=(o,dx,dy)=>{if(dx||dy)[o].concat(carried([o]).filter(x=>!on.has(x.id))).forEach(x=>moveObj(x,clone(x),dx,dy))};
  if(how==='dh'||how==='dv'){const ax=how==='dh';const s=l.map(o=>({o,b:objBox(o)})).sort((p,q)=>ax?p.b.x0-q.b.x0:p.b.y0-q.b.y0);const tot=s.reduce((a,p)=>a+(ax?p.b.x1-p.b.x0:p.b.y1-p.b.y0),0);const gap=((ax?B.x1-B.x0:B.y1-B.y0)-tot)/(s.length-1);let pos=ax?B.x0:B.y0;s.forEach(p=>{const d=pos-(ax?p.b.x0:p.b.y0);mv(p.o,ax?d:0,ax?0:d);pos+=(ax?p.b.x1-p.b.x0:p.b.y1-p.b.y0)+gap})}
  else l.forEach(o=>{const b=objBox(o);let dx=0,dy=0;if(how==='l')dx=B.x0-b.x0;if(how==='r')dx=B.x1-b.x1;if(how==='c')dx=(B.x0+B.x1)/2-(b.x0+b.x1)/2;if(how==='t')dy=B.y0-b.y0;if(how==='b')dy=B.y1-b.y1;if(how==='m')dy=(B.y0+B.y1)/2-(b.y0+b.y1)/2;mv(o,dx,dy)});
  clashDirty=true;render();renderInspector();
}
/* build or rebuild a parametric array from a template; members carry o.arr so the array can be edited later */
function buildArray(template,def,arrId){
  arrId=arrId||uid();
  const w=Math.max(1,def.w),d=Math.max(1,def.d),rows=Math.max(1,def.rows|0),cols=Math.max(1,def.cols|0);
  const px=w+def.gx,py=d+def.gy,out=[];
  if(def.set&&Array.isArray(template)){/* a set array: template is the members of one cell, each with its offset from the cell corner */
    for(let r=0;r<rows;r++)for(let c=0;c<cols;c++){const gm={};template.forEach(t=>{const n=clone(t);n.id=uid();if(t.gid){gm[t.gid]=gm[t.gid]||uid();n.gid=gm[t.gid]}const off=(t.arr&&t.arr.off)||[0,0];
      n.x=Math.round(def.ox+off[0]+c*px);n.y=Math.round(def.oy+off[1]+r*py);n.arr={id:arrId,rows,cols,gx:def.gx,gy:def.gy,w,d,ox:def.ox,oy:def.oy,r:0,set:template.length,cell:[r,c],off:off.slice()};out.push(n)})}
    return out}
  for(let r=0;r<rows;r++)for(let c=0;c<cols;c++){const n=clone(template);n.id=uid();n.w=w;n.d=d;n.x=Math.round(def.ox+c*px);n.y=Math.round(def.oy+r*py);n.gid=null;
    n.arr={id:arrId,rows,cols,gx:def.gx,gy:def.gy,w,d,ox:def.ox,oy:def.oy,r:template.r||0};out.push(n)}
  return out;
}
function makeColArray(base,rows,cols,gx,gy){
  checkpoint();const tmpl=clone(base);const def={rows,cols,gx,gy,w:base.w,d:base.d,ox:base.x,oy:base.y};
  S.objs=S.objs.filter(o=>o.id!==base.id);const out=buildArray(tmpl,def);out.forEach(o=>S.objs.push(o));
  clashDirty=true;sel=new Set(out.map(o=>o.id));render();renderInspector();toast(`Array of ${out.length} created — edit it any time in Details`);
}
function editArray(member,changes){
  const arrId=member.arr.id;const mem=S.objs.filter(o=>o.arr&&o.arr.id===arrId);
  /* anchor at the current top-left cell centre so a moved array stays put */
  let ox=Infinity,oy=Infinity;const isSet=!!member.arr.set;
  mem.forEach(o=>{const off=isSet&&o.arr.off?o.arr.off:[0,0];if(o.x-off[0]<ox)ox=o.x-off[0];if(o.y-off[1]<oy)oy=o.y-off[1]});if(!isFinite(ox)){ox=member.arr.ox;oy=member.arr.oy}
  const def=Object.assign({},member.arr,{ox,oy},changes);if(isSet){def.w=member.arr.w;def.d=member.arr.d}
  /* a set array rebuilds every cell from the members of the member's own cell, so edits made to that cell carry over */
  let tmpl;if(isSet){const cell=member.arr.cell||[0,0];tmpl=mem.filter(o=>o.arr.cell&&o.arr.cell[0]===cell[0]&&o.arr.cell[1]===cell[1]).map(clone);if(!tmpl.length)tmpl=[clone(member)]}else tmpl=clone(member);
  checkpoint();const out=buildArray(tmpl,def,arrId);
  S.objs=S.objs.filter(o=>!(o.arr&&o.arr.id===arrId));out.forEach(o=>S.objs.push(o));
  /* keep the edited cell selected so the array editor stays open; the whole array is still one unit */
  const px=def.w+def.gx,py=def.d+def.gy;const off=isSet&&member.arr.off?member.arr.off:[0,0];const cr=Math.max(0,Math.min(def.rows-1,Math.round((member.y-off[1]-oy)/py))),cc=Math.max(0,Math.min(def.cols-1,Math.round((member.x-off[0]-ox)/px)));
  const keep=out.find(o=>isSet?(o.arr.cell[0]===cr&&o.arr.cell[1]===cc&&o.code===member.code):(Math.round((o.y-oy)/py)===cr&&Math.round((o.x-ox)/px)===cc))||out[0];
  clashDirty=true;sel=new Set([keep.id]);markDirty();render();if(is3D)build3D();renderInspector();
}
function arrEditRow(o){const a=o.arr;const set=!!a.set;return `<div class="sec">${set?'Set array':'Array'} (${a.rows}×${a.cols})</div><p class="muted">${set?`Edit the whole array. Each cell is a set of ${a.set} items, ${r1(a.w)} × ${r1(a.d)} mm.`:`Edit the whole array. Each cell is ${r1(a.w)} × ${r1(a.d)} mm.`}</p><div class="fld"><label>Rows<input type="number" min="1" data-arrf="rows" value="${a.rows}"></label><label>Columns<input type="number" min="1" data-arrf="cols" value="${a.cols}"></label><label>Gap down (mm)<input type="number" data-arrf="gy" value="${r1(a.gy)}"></label><label>Gap across (mm)<input type="number" data-arrf="gx" value="${r1(a.gx)}"></label>${set?'':`<label>Cell width (mm)<input type="number" data-arrf="w" value="${r1(a.w)}"></label><label>Cell depth (mm)<input type="number" data-arrf="d" value="${r1(a.d)}"></label>`}</div><p class="muted">${set?'Changes rebuild every cell from this one, so edit one set first and the rest follow.':'Changes rebuild the whole array from its top-left corner.'}</p>`}
function arraySel(rows,cols,gx,gy,group){
  const l=selList();if(!l.length)return;rows=Math.max(1,rows|0);cols=Math.max(1,cols|0);if(rows*cols<2)return toast('Set more than one row or column');if(rows*cols>2000)return toast('That is more than 2,000 copies');
  if(l.length===1&&!l[0].arr){makeColArray(l[0],rows,cols,gx,gy);return;}
  const b=unionBox(l),px=b.x1-b.x0+gx,py=b.y1-b.y0+gy;const out=[];const g=group?uid():null;
  if(group)l.forEach(o=>o.gid=g);
  for(let r=0;r<rows;r++)for(let c=0;c<cols;c++){if(!r&&!c)continue;const gmap={},pr=[];l.forEach(o=>{const n=clone(o);n.id=uid();if(group)n.gid=g;else if(n.gid){gmap[n.gid]=gmap[n.gid]||uid();n.gid=gmap[n.gid]}moveObj(n,o,c*px,r*py);out.push(n);pr.push([o,n])});tpFix(pr)}
  addObjs(out,false);sel=new Set(l.map(o=>o.id).concat(out.map(o=>o.id)));render();renderInspector();toast(`Added ${out.length} copies`);
}

