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
  (S.pins||[]).forEach(p=>{const q=rotPt(p.x,p.y,cx,cy,deg);p.x=q[0];p.y=q[1]});(S.guides||[]).forEach(g=>{g.a=rotPt(g.a[0],g.a[1],cx,cy,deg);g.b=rotPt(g.b[0],g.b[1],cx,cy,deg)});if(S.section&&S.section.a&&S.section.b){S.section.a=rotPt(S.section.a[0],S.section.a[1],cx,cy,deg);S.section.b=rotPt(S.section.b[0],S.section.b[1],cx,cy,deg);/* and the second cut */const q=S.section.b2;if(q&&q.a&&q.b){q.a=rotPt(q.a[0],q.a[1],cx,cy,deg);q.b=rotPt(q.b[0],q.b[1],cx,cy,deg)}}
  const gridOff=turnGrid(b,cx,cy,deg);
  if(u){const w=u.w*u.mpp,h=u.h*u.mpp,c=rotPt(u.x+w/2,u.y+h/2,cx,cy,deg);u.x=c[0]-w/2;u.y=c[1]-h/2;u.rot=+((((u.rot||0)+deg)%360+360)%360).toFixed(3);if(!u.rot)delete u.rot}
  S.north=+(((num(S.north,0)+deg)%360+360)%360).toFixed(3);
  if(S.site){const r0=(S.site.r||0),r1=r0-deg,R=(a,x,y)=>{const t=a*Math.PI/180,c=Math.cos(t),n=Math.sin(t);return[x*c-y*n,x*n+y*c]},p0=R(r0,cx,cy),p1=R(r1,cx,cy);S.site=Object.assign({},S.site,{r:+(((r1%360)+360)%360).toFixed(3),x:Math.round((S.site.x||0)+p0[0]-p1[0]),y:Math.round((S.site.y||0)+p0[1]-p1[1])})}
  const ax=+(((num(S.axes,0)+deg+180)%360+360)%360-180).toFixed(3);if(ax)S.axes=ax;else delete S.axes;
  sel.clear();clashDirty=true;markDirty();try{syncUnder();drawNorth();if(SUN.on)applySun();campusUI()}catch(e){}fit();if(is3D)build3D();renderInspector();axesUI();
  if(!quiet)toast(`Plan turned ${+Math.abs(deg).toFixed(2)}° ${deg>0?'clockwise':'anticlockwise'}. North and the campus position turned with it, so nothing has moved on site${gridOff?'. The column grid lines stay square to the screen, so they no longer run through the columns: apply the grid again, or remove it':''}`);return true}
/* the column grid's lines turn with the plan by quarter turns: those across become those down. By any other angle they cannot, as they only run square to the screen: true then */
function turnGrid(b,cx,cy,deg){const g=b&&b.grid;if(!g||!Array.isArray(g.X)||!Array.isArray(g.Y)||!g.X.length||!g.Y.length)return false;if(deg%90)return true;const T=(x,y)=>rotPt(x,y,cx,cy,deg).map(Math.round),up=L=>L.sort((p,q)=>p-q),x0=g.X[0],y0=g.Y[0],swap=deg%180!==0,X=up(swap?g.Y.map(y=>T(x0,y)[0]):g.X.map(x=>T(x,y0)[0])),Y=up(swap?g.X.map(x=>T(x,y0)[1]):g.Y.map(y=>T(x0,y)[1]));
  b.grid=Object.assign({},g,{X,Y});if(b.gridSpec)b.gridSpec=Object.assign({},b.gridSpec,{xs:strBays(X),ys:strBays(Y),ox:X[0],oy:Y[0]});return false}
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
    let own=false;const inp=rotChip.querySelector('input'),go=()=>{rotTyped=String(inp.value).replace(/[°\s]/g,'');if(!rotTyped)return;if(!rotTypedOK()){rotChipHide();return}/* once applied, the keys are the plan's again, as after the turn itself */own=!(Math.abs(parseFloat(rotTyped))<=360);rotApplyTyped();rotChipShow();inp.select()};
    rotChip.querySelector('.primary').addEventListener('click',go);rotChip.querySelector('[data-x]').addEventListener('click',()=>{rotChipHide();svg.focus&&svg.focus()});
    /* until something is typed in the box or it is pressed, Undo, Redo, Delete and the tool keys are still the plan's. Figures and the minus are the box's */inp.addEventListener('focus',()=>{own=false});['input','pointerdown'].forEach(t=>inp.addEventListener(t,()=>{own=true}));
    inp.addEventListener('keydown',e=>{const k=e.key.toLowerCase(),m=e.ctrlKey||e.metaKey;if(!own&&!e.altKey&&!e.isComposing&&(m?'zycxdg'.includes(k)&&k.length===1:/^([a-z ?]|delete|backspace)$/.test(k))){e.preventDefault();e.stopPropagation();inp.blur();rotChipHide();document.body.dispatchEvent(new KeyboardEvent('keydown',{key:e.key,code:e.code,ctrlKey:e.ctrlKey,metaKey:e.metaKey,shiftKey:e.shiftKey,repeat:e.repeat,bubbles:true,cancelable:true}));return}
      if(/^(arrow|home|end)/.test(k))own=true;if(e.key==='Enter'){e.preventDefault();e.stopPropagation();go()}else if(e.key==='Escape'){e.preventDefault();e.stopPropagation();rotChipHide()}})}
  const pb=svg.getBoundingClientRect(),hb=(svg.parentElement||document.body).getBoundingClientRect(),x=pb.left-hb.left+(g.hx-V.x)*V.k,y=pb.top-hb.top+(g.hy-V.y)*V.k;
  rotChip.style.left=Math.max(4,Math.min(hb.width-230,x+18))+'px';rotChip.style.top=Math.max(4,Math.min(hb.height-48,y-18))+'px';rotChip.hidden=false;
  /* no room beside the grip, as on a small phone: the box goes above what was turned, or under it, never over it */const B=x+18>hb.width-230&&unionBox(list);if(B){const X=v=>pb.left-hb.left+(v-V.x)*V.k,Y=v=>pb.top-hb.top+(v-V.y)*V.k,l=rotChip.offsetLeft,h=rotChip.offsetHeight,t=Math.min(Y(B.y0),y)-14,u=Math.max(Y(B.y1),y)+14,c=rotChip.offsetTop;if(X(B.x1)+10>l&&c<u&&c+h>t){const up=t-h,q=up>=4?up:u+20+h<hb.height-80?u+20:null;if(q!=null)rotChip.style.top=q+'px'}}
  const inp=rotChip.querySelector('input');inp.value=+(+rotLast.deg||0).toFixed(1);if(!PHONE())setTimeout(()=>{inp.focus();inp.select()},0)}
function rotStartLast(){const base=rotList();const g=base.length&&rotGrip(base);if(!g)return false;const list=base.concat(carried(base));rotLast={ids:list.map(o=>o.id),sel:[...sel],orig:list.map(o=>[o,clone(o)]),cx:g.cx,cy:g.cy,deg:0,sig:rotSig(list.map(o=>o.id))};return true}
/* the grip is redrawn between the two presses, so a double press is timed here rather than left to the browser's dblclick */
let rotGripDown=0;
function rotGripDouble(t){const d=t-rotGripDown<450;rotGripDown=d?0:t;if(!d)return false;if(!rotTypedOK())rotStartLast();rotChipShow();return true}
/* quarter turns one after another keep the first one's centre: found again and put on the grid each time, four of them did not end where they began */let rotQ=null;
function rotateSel(deg){
  if(tool==='place'){placeRot=(placeRot+deg+360)%360;drawOverlay();if(is3D&&placeLib)ghost3D(ghostAt(lastW).objs);return}
  let list=selList().filter(o=>!fixed(o));if(!list.length)return;const b=unionBox(list);list=list.concat(carried(list));
  checkpoint();const ids=list.map(o=>o.id),q=rotSig(ids);if(!rotQ||!rotQ.at.includes(q))rotQ={c:[snapV((b.x0+b.x1)/2),snapV((b.y0+b.y1)/2)],at:[q]};const[cx,cy]=rotQ.c;
  list.forEach(o=>{turnObj(o,cx,cy,deg);
  });rotQ.at=rotQ.at.slice(-7).concat(rotSig(ids));clashDirty=true;render();renderInspector();
}
/* Delete: the section line, else the selected pin, else the selection */
function deleteAction(){if(secSel&&S.section){secDelete(secSel==='b'?'b':'a');return}
  if(pinSel){checkpoint();S.pins=(S.pins||[]).filter(p=>p.id!==pinSel);pinSel=null;markDirty();render();renderInspector();if(!$('#p-notes').hidden)renderNotes();toast('Pin deleted');return}
  delTold()}
/* the Delete key, and Delete on a right-click */function delTold(){if(!sel.size)return;const held=selList().some(fixed);/* the padlock's message stays up when it held something back */if(deleteSel()&&!held)toast('Deleted'+delWith)}
/* the doors and windows of the drawn walls that go, and of the walls a room that goes draws itself: they go too, or they stood in the air and were still counted. One that also sits in a wall or on a room's edge that stays, stays. delWith says so in the message */
let delWith='';
function wallsOwn(l,gone){const W=l.filter(o=>o.t==='wall'&&!o.site||o.t==='room'&&!o.nowall&&o.pts);if(!W.length)return[];const R=S.objs.filter(o=>o.t==='room'&&!o.nowall&&o.pts&&!gone.has(o.id));
  return openingsOf(W,gone).filter(o=>isOpening(o)&&!fixed(o)&&!R.some(r=>r.pts.some((p,i)=>segDist(o.x,o.y,p,r.pts[(i+1)%r.pts.length])<=Math.max(150,(P.wall||0)/2+(o.d||0)/2))))}
function delSay(l){const d=l.filter(isDoorish).length,w=l.length-d,n=(c,t)=>c?[c+' '+t+(c>1?'s':'')]:[];return l.length?', with '+n(d,'door').concat(n(w,'window')).join(' and '):''}
/* how many went. The padlock holds rooms and walls picked with other things as well (a group, Select all) */
function deleteSel(kit){const all=selList(),l=all.filter(o=>!fixed(o));if(l.length<all.length)lockMsg();if(!l.length)return 0;checkpoint();const gone=new Set(l.map(o=>o.id));if(kit){const K=l.concat(wallRooms(l).filter(o=>!fixed(o)));K.concat(roomKit(K)).forEach(o=>gone.add(o.id))}const own=wallsOwn(l,gone);own.forEach(o=>gone.add(o.id));delWith=delSay(own);const rooms=new Set(l.filter(o=>o.t==='room').map(o=>o.id));/* deleting a room deletes the room and the openings in its walls: what stood in it stays, as free items no longer tied to a template */S.objs=S.objs.filter(o=>!gone.has(o.id));S.objs.forEach(o=>{if(o.tp&&rooms.has(o.tp))delete o.tp});sel.clear();clashDirty=true;render();renderInspector();return gone.size}
let clip=null,pasteN=0;
function copySel(){let l=selList();if(!l.length)return false;l=l.concat(wallRooms(l));l=l.concat(roomKit(l));clip=homesPack(clone(l));pasteN=0;store.set('osk-clip',JSON.stringify(clip));toast(`Copied ${l.length} ${l.length===1?'object':'objects'}`);return true}
/* a room copied with the closed wall it follows: 500 mm off, that wall lay across the first one, and both rooms were cut up along it before the copy could be moved. It stands beside it instead */
function pasteClear(c,dx,dy){const W=c.filter(o=>o.t==='wall'&&o.closed&&!o.site&&c.some(r=>r.t==='room'&&r.link===o.id));if(!W.length)return[dx,dy];const b=unionBox(W),old=S.objs.filter(o=>(o.t==='room'||o.t==='wall'&&!o.site)&&o.pts).map(objBox),
  /* free: no room or wall lies across it. One that has the copy wholly inside is not across */free=(x,y)=>!old.some(q=>q.x0<b.x1+x&&q.x1>b.x0+x&&q.y0<b.y1+y&&q.y1>b.y0+y&&!(q.x0<b.x0+x&&q.x1>b.x1+x&&q.y0<b.y0+y&&q.y1>b.y1+y));if(free(dx,dy))return[dx,dy];
  const step=Math.ceil((b.x1-b.x0+500)/500)*500;for(let k=1;k<=80;k++)if(free(step*k,0))return[step*k,0];return[dx,dy]}
/* a stair, lift, riser or column pasted on a floor outside the floors it runs through: its nearer end comes to this floor. It was drawn here, and at the next change of floor it was gone from it (31 Dec 2026). What to say, or '' */
function pasteReach(l){const b=S.bld;if(!b||roofMode)return'';const i=b.levels.indexOf(bldLevel(S)),L=b.levels,nm=levelNames(b),W=l.filter(o=>isBldObj(o)&&!isSite(o)&&!coreOn(b,o,i));if(!W.length)return'';
  W.forEach(o=>{const[lo,hi]=coreRange(b,o);if(o.from)o.from=L[Math.min(lo,i)].id;if(o.to)o.to=L[Math.max(hi,i)].id});const[lo,hi]=coreRange(b,W[0]);
  return W.length>1?`${W.length} of the things pasted did not reach ${nm[L[i].id]}. They run on to it now: see From and To in Details`:`${W[0].label||W[0].name||'It'} did not reach ${nm[L[i].id]}. It runs from ${nm[L[lo].id]} to ${nm[L[hi].id]} now: see From and To in Details`}
function pasteClip(atCursor){
  let c=clip;if(!c){try{c=JSON.parse(store.get('osk-clip')||'null')}catch(e){}}
  if(Array.isArray(c)){const seen=new Set();c=c.map(o=>normObj(o,seen)).filter(o=>o&&o!=='unknown')}
  if(!c||!c.length)return toast('Nothing to paste');
  const b=unionBox(c);let dx,dy;
  const inView=lastW[0]>V.x&&lastW[0]<V.x+W/V.k&&lastW[1]>V.y&&lastW[1]<V.y+H/V.k;
  if(atCursor&&inView){dx=snapV(lastW[0]-(b.x0+b.x1)/2);dy=snapV(lastW[1]-(b.y0+b.y1)/2)}else{pasteN++;dx=dy=500*pasteN;const c2=pasteClear(c,dx,dy);dx=c2[0];dy=c2[1]}
  const gmap={},smap={};const out=c.map(o=>{const n=clone(o);n.id=uid();if(n.arr)delete n.arr;if(n.gid){gmap[n.gid]=gmap[n.gid]||uid();n.gid=gmap[n.gid]}if(n.sg){/* the parts of one split pasted together are a split of their own */smap[n.sg]=smap[n.sg]||uid();n.sg=smap[n.sg]}moveObj(n,o,dx,dy);return n});tpFix(c.map((o,i)=>[o,out[i]]));
  /* a pasted or duplicated wall item sits on the wall it lands near, as a placed one does */if(out.every(o=>o.t==='item'))out.forEach(o=>{if(isFaceMount(o))seatWindow(o,[o.x,o.y],Math.max(600,fs(24)))});
  const say=pasteReach(out);addObjs(out,true,homesRenew);if(say)toast(say);
}
function duplicateSel(){let l=selList();if(!l.length)return;l=l.concat(wallRooms(l));l=l.concat(roomKit(l));const keep=clip;clip=homesPack(clone(l));pasteN=0;pasteClip(false);clip=keep}
function groupSel(){const l=selList();if(l.length<2)return toast('Select two or more objects to group');checkpoint();suGroupIds(l,uid());render();renderInspector();toast('Grouped')}
function ungroupSel(){const l=selList();if(!l.some(o=>o.gid))return;checkpoint();suUngroupIds(l);render();renderInspector();toast('Ungrouped')}
/* the doors and windows (and what hangs on the face of a wall that moves by itself) in the walls of a list: found on the walls' own lines. A drawn wall that is not in the list keeps what sits in it */
function openingsOf(list,have,copy){const W=list.filter(o=>(o.t==='room'&&!o.nowall||o.t==='wall'&&!o.site)&&o.pts);if(!W.length)return[];const runs=o=>o.t==='wall'?(q=>o.closed?q.concat([q[0]]):q)(wallPathPts(o)):o.pts.concat([o.pts[0]]),
  /* an opening is at least this far from a run: its distance to the box round it. On a floor of eighty homes that settles nearly all of them */boxes=new Map(),least=(o,q)=>{let b=boxes.get(q);if(!b){b=[Infinity,Infinity,-Infinity,-Infinity];q.forEach(p=>{b[0]=Math.min(b[0],p[0]);b[1]=Math.min(b[1],p[1]);b[2]=Math.max(b[2],p[0]);b[3]=Math.max(b[3],p[1])});boxes.set(q,b)}return Math.max(b[0]-o.x,o.x-b[2],b[1]-o.y,o.y-b[3],0)},
  near=(o,q,reach)=>{if(least(o,q)>reach)return false;for(let i=0;i<q.length-1;i++)if(segDist(o.x,o.y,q[i],q[i+1])<=reach)return true;return false},
  /* how far an opening is from a run, one that lies across it counting as further off */off=(o,q)=>{let m=Infinity;for(let i=0;i<q.length-1;i++){const t=Math.atan2(q[i+1][1]-q[i][1],q[i+1][0]-q[i][0])-(o.r||0)*Math.PI/180;m=Math.min(m,segDist(o.x,o.y,q[i],q[i+1])+(Math.abs(Math.sin(t))>0.1?150:0))}return m},th=o=>o.t==='wall'?o.th||0:P.wall||0,mine=W.map(o=>[runs(o),th(o)/2,o.t]),ids=new Set(list.map(o=>o.id)),others=S.objs.filter(o=>o.t==='wall'&&!o.site&&!ids.has(o.id)&&o.pts).map(o=>[runs(o),th(o)/2]),
  /* a room that stays behind keeps an opening that is nearer its own edge (a copy laid half over the first) */rooms=S.objs.filter(o=>o.t==='room'&&!o.nowall&&!ids.has(o.id)&&o.pts).map(runs),own=o=>{const m=Math.min(...mine.map(([q])=>off(o,q)));return!rooms.some(q=>least(o,q)<m-30&&off(o,q)<m-30)};
  return S.objs.filter(o=>o.t==='item'&&!have.has(o.id)&&visible(o)&&(isOpening(o)?mine.some(([q,t])=>near(o,q,Math.max(250,t+100,(o.d||0)/2+150)))&&own(o)&&(copy||!others.some(([q,t])=>near(o,q,t+30))):isWallMount(o)&&mine.some(([q,t,k])=>k==='wall'&&near(o,q,t+(o.d||0)/2+40))))}
/* a room takes what stands in it: moving or turning a room moves the furniture inside its outline (and anything a template put there), and a room or a wall takes the doors and windows in it, as a SketchUp face takes what is glued to it. One that also sits in a drawn wall that stays behind stays with that wall. Hold nothing extra: select the furniture itself to move it alone */
function carried(list,any){/* what stands in a smaller room inside this one is that room's */const inner=(o,r)=>S.objs.some(k=>k!==r&&k.t==='room'&&k.pts&&!k.hidden&&k.pts.every(p=>pointInPoly(p[0],p[1],r.pts))&&pointInPoly(o.x,o.y,k.pts));const have=new Set(list.map(o=>o.id)),out=[];/* a room that follows a closed wall takes that wall with it, or it would jump back to it at the next Undo or start (26 Dec 2026) */const walls=[];list.forEach(r=>{if(r.t!=='room'||!r.link||!any&&fixed(r)||have.has(r.link))return;const w=byId(r.link);if(w&&w.t==='wall'&&w.closed){have.add(w.id);walls.push(w);out.push(w)}});list.forEach(r=>{if(r.t!=='room'||(!any&&fixed(r))||!r.pts)return;S.objs.forEach(o=>{if(o.t!=='item'||have.has(o.id)||isOpening(o))return;/* hidden or not: with the Furniture layer off, a moved room left its furniture behind without a word (31 Dec 2026) */if(o.tp===r.id||pointInPoly(o.x,o.y,r.pts)&&!inner(o,r)){have.add(o.id);out.push(o)}})});openingsOf(list.filter(o=>any||!fixed(o)).concat(walls),have,any).forEach(o=>{have.add(o.id);out.push(o)});/* and a niche or panel takes the display on it (491-ease-carry.js) */return out.concat(carpRiders(list,have))}
/* everything that belongs to the rooms in a list: the furniture inside them, what a template put there, and the doors and windows on their outline. Used by copy, cut and duplicate, so a room always arrives with its contents */
function roomKit(list){return carried(list,true)}
/* the rooms drawn by the closed walls in a list. A move brings them by their link; a copy has to be given them, or it was an empty wall */
function wallRooms(list){const W=new Set(list.filter(o=>o.t==='wall'&&o.closed).map(o=>o.id)),have=new Set(list.map(o=>o.id));return W.size?S.objs.filter(r=>r.t==='room'&&W.has(r.link)&&!have.has(r.id)):[]}
function nudge(dx,dy){let l=selList().filter(o=>!fixed(o));if(!l.length)return;l=l.concat(carried(l));checkpoint();const orig=l.map(o=>[o.id,clone(o)]);l.forEach(o=>moveObj(o,clone(o),dx,dy));seatWindows(orig,dx,dy);clashDirty=true;render();renderInspector()}
function alignSel(how){
  /* a group or a set lines up as one thing, by the box round it (26 Dec 2026: its parts were pulled apart), unless it is open for editing. The padlock holds rooms and walls here too */
  const all=selList(),l=all.filter(o=>!fixed(o));if(all.length<2)return;if(l.length<all.length)lockMsg();const G=new Map(),open=typeof SU!=='undefined'&&SU&&SU.gctx;l.forEach(q=>{/* a room picked with the closed wall it follows is one thing with it */const o=q.t==='room'&&q.link&&l.find(w=>w.id===q.link)||q,k=o.gid&&o.gid!==open?'g'+o.gid:'o'+o.id;if(!G.has(k))G.set(k,[]);G.get(k).push(q)});const U=[...G.values()];if(!U.length)return;if(U.length<2&&l.length===all.length)return toast('That is one group. Pick something else with it to line them up');
  checkpoint();const B=unionBox(all),on=new Set(all.map(o=>o.id)),went=new Set(),/* each room or wall with what is in it, as every other move */mv=(u,dx,dy)=>{if(dx||dy)u.concat(carried(u).filter(x=>!on.has(x.id)&&!went.has(x.id))).forEach(x=>{went.add(x.id);moveObj(x,clone(x),dx,dy)})};
  if(how==='dh'||how==='dv'){const ax=how==='dh';const s=U.map(o=>({o,b:unionBox(o)})).sort((p,q)=>ax?p.b.x0-q.b.x0:p.b.y0-q.b.y0);const tot=s.reduce((a,p)=>a+(ax?p.b.x1-p.b.x0:p.b.y1-p.b.y0),0);const gap=((ax?B.x1-B.x0:B.y1-B.y0)-tot)/Math.max(1,s.length-1);let pos=ax?B.x0:B.y0;s.forEach(p=>{const d=pos-(ax?p.b.x0:p.b.y0);mv(p.o,ax?d:0,ax?0:d);pos+=(ax?p.b.x1-p.b.x0:p.b.y1-p.b.y0)+gap})}
  else U.forEach(o=>{const b=unionBox(o);let dx=0,dy=0;if(how==='l')dx=B.x0-b.x0;if(how==='r')dx=B.x1-b.x1;if(how==='c')dx=(B.x0+B.x1)/2-(b.x0+b.x1)/2;if(how==='t')dy=B.y0-b.y0;if(how==='b')dy=B.y1-b.y1;if(how==='m')dy=(B.y0+B.y1)/2-(b.y0+b.y1)/2;mv(o,dx,dy)});
  clashDirty=true;render();renderInspector();
}
/* the angle an array lies at. Each single member knows how it was turned when the array was made (arr.r); two members of a set tell it by the way their cells run. It counts only if the members
   do stand on such a grid: a chair turned where it stands leaves the array as it was */
function arrAngle(member,mem){const a=member.arr,N=v=>((v%360)+360)%360;if(a.set){for(const p of mem)for(const q of mem){if(p===q||!p.arr.cell||!q.arr.cell||String(p.arr.off)!==String(q.arr.off)||p.code!==q.code)continue;const dx=(q.arr.cell[1]-p.arr.cell[1])*(a.w+a.gx),dy=(q.arr.cell[0]-p.arr.cell[0])*(a.d+a.gy);if(Math.hypot(dx,dy)<1)continue;
      const t=(Math.atan2(q.y-p.y,q.x-p.x)-Math.atan2(dy,dx))*180/Math.PI;return Math.abs(Math.hypot(q.x-p.x,q.y-p.y)-Math.hypot(dx,dy))>5?0:Math.abs(t)<0.05?0:+N(t).toFixed(2)}return 0}
  const px=a.w+a.gx,py=a.d+a.gy,fits=t=>{const Q=mem.map(o=>rotPt(o.x,o.y,0,0,-t)),x0=Math.min(...Q.map(p=>p[0])),y0=Math.min(...Q.map(p=>p[1]));return Q.every(p=>{const c=(p[0]-x0)/px,r=(p[1]-y0)/py;return Math.abs(c-Math.round(c))*px<5&&Math.abs(r-Math.round(r))*py<5&&Math.round(c)<a.cols&&Math.round(r)<a.rows})};
  const t=+N((member.r||0)-(a.r||0)).toFixed(3);return!t||fits(0)||!fits(t)?0:t}
const arrLie=(x,y,th)=>{const p=rotPt(x,y,0,0,th);return{x:Math.round(p[0]),y:Math.round(p[1])}};
/* build or rebuild a parametric array from a template; members carry o.arr so the array can be edited later. th: the angle it lies at; ox, oy are then the first cell as it is turned back by that */
function buildArray(template,def,arrId,th){
  arrId=arrId||uid();th=th||0;
  const w=Math.max(1,def.w),d=Math.max(1,def.d),rows=Math.max(1,def.rows|0),cols=Math.max(1,def.cols|0);
  const px=w+def.gx,py=d+def.gy,out=[];
  if(def.set&&Array.isArray(template)){/* a set array: template is the members of one cell, each with its offset from the cell corner */
    for(let r=0;r<rows;r++)for(let c=0;c<cols;c++){const gm={};template.forEach(t=>{const n=clone(t);n.id=uid();if(t.gid){gm[t.gid]=gm[t.gid]||uid();n.gid=gm[t.gid]}const off=(t.arr&&t.arr.off)||[0,0];
      n.x=Math.round(def.ox+off[0]+c*px);n.y=Math.round(def.oy+off[1]+r*py);if(th)Object.assign(n,arrLie(def.ox+off[0]+c*px,def.oy+off[1]+r*py,th));n.arr={id:arrId,rows,cols,gx:def.gx,gy:def.gy,w,d,ox:def.ox,oy:def.oy,r:0,set:template.length,cell:[r,c],off:off.slice()};out.push(n)})}
    return out}
  for(let r=0;r<rows;r++)for(let c=0;c<cols;c++){const n=clone(template);n.id=uid();n.w=w;n.d=d;n.x=Math.round(def.ox+c*px);n.y=Math.round(def.oy+r*py);if(th)Object.assign(n,arrLie(def.ox+c*px,def.oy+r*py,th));n.gid=null;
    n.arr={id:arrId,rows,cols,gx:def.gx,gy:def.gy,w,d,ox:def.ox,oy:def.oy,r:+(((template.r||0)-th+360)%360).toFixed(3)};out.push(n)}
  return out;
}
function makeColArray(base,rows,cols,gx,gy){
  /* a turned item is spaced by the room it takes as it stands, as a row dragged out of the Library is */if(base.t==='item'&&base.r){const b=objBox(base);gx+=b.x1-b.x0-base.w;gy+=b.y1-b.y0-base.d}
  checkpoint();const tmpl=clone(base);const def={rows,cols,gx,gy,w:base.w,d:base.d,ox:base.x,oy:base.y};
  S.objs=S.objs.filter(o=>o.id!==base.id);const out=buildArray(tmpl,def);out.forEach(o=>S.objs.push(o));
  clashDirty=true;sel=new Set(out.map(o=>o.id));render();renderInspector();toast(`Array of ${out.length} created — edit it any time in Details`);
}
function editArray(member,changes){
  const arrId=member.arr.id;const mem=S.objs.filter(o=>o.arr&&o.arr.id===arrId);
  /* anchor at the current top-left cell centre so a moved array stays put */
  let ox=Infinity,oy=Infinity;const isSet=!!member.arr.set,th=arrAngle(member,mem),at=o=>th?rotPt(o.x,o.y,0,0,-th):[o.x,o.y];
  mem.forEach(o=>{const off=isSet&&o.arr.off?o.arr.off:[0,0],p=at(o);if(p[0]-off[0]<ox)ox=p[0]-off[0];if(p[1]-off[1]<oy)oy=p[1]-off[1]});if(!isFinite(ox)){ox=member.arr.ox;oy=member.arr.oy}
  const def=Object.assign({},member.arr,{ox,oy},changes);if(isSet){def.w=member.arr.w;def.d=member.arr.d}
  /* a set array rebuilds every cell from the members of the member's own cell, so edits made to that cell carry over */
  let tmpl;if(isSet){const cell=member.arr.cell||[0,0];tmpl=mem.filter(o=>o.arr.cell&&o.arr.cell[0]===cell[0]&&o.arr.cell[1]===cell[1]).map(clone);if(!tmpl.length)tmpl=[clone(member)]}else tmpl=clone(member);
  checkpoint();const out=buildArray(tmpl,def,arrId,th),me=at(member);
  S.objs=S.objs.filter(o=>!(o.arr&&o.arr.id===arrId));out.forEach(o=>S.objs.push(o));
  /* keep the edited cell selected so the array editor stays open; the whole array is still one unit */
  const px=def.w+def.gx,py=def.d+def.gy;const off=isSet&&member.arr.off?member.arr.off:[0,0];const cr=Math.max(0,Math.min(def.rows-1,Math.round((me[1]-off[1]-oy)/py))),cc=Math.max(0,Math.min(def.cols-1,Math.round((me[0]-off[0]-ox)/px)));
  const keep=out.find(o=>isSet?(o.arr.cell[0]===cr&&o.arr.cell[1]===cc&&o.code===member.code):(p=>Math.round((p[1]-oy)/py)===cr&&Math.round((p[0]-ox)/px)===cc)(at(o)))||out[0];
  clashDirty=true;sel=new Set([keep.id]);markDirty();render();if(is3D)build3D();renderInspector();
}
function arrEditRow(o){const a=o.arr;const set=!!a.set;return `<div class="sec">${set?'Set array':'Array'} (${a.rows}×${a.cols})</div><p class="muted">${set?`Edit the whole array. Each cell is a set of ${a.set} items, ${r1(a.w)} × ${r1(a.d)} mm.`:`Edit the whole array. Each cell is ${r1(a.w)} × ${r1(a.d)} mm.`}</p><div class="fld"><label>Rows<input type="number" min="1" max="200" data-arrf="rows" value="${a.rows}"></label><label>Columns<input type="number" min="1" max="200" data-arrf="cols" value="${a.cols}"></label><label>Gap down (mm)<input type="number" data-arrf="gy" value="${r1(a.gy)}"></label><label>Gap across (mm)<input type="number" data-arrf="gx" value="${r1(a.gx)}"></label>${set?'':`<label>Cell width (mm)<input type="number" data-arrf="w" value="${r1(a.w)}"></label><label>Cell depth (mm)<input type="number" data-arrf="d" value="${r1(a.d)}"></label>`}</div><p class="muted">${set?'Changes rebuild every cell from this one, so edit one set first and the rest follow.':'Changes rebuild the whole array from its top-left corner.'}</p>`}
function arraySel(rows,cols,gx,gy,group){
  const l=selList();if(!l.length)return;rows=Math.max(1,rows|0);cols=Math.max(1,cols|0);if(rows*cols<2)return toast('Set more than one row or column');if(rows*cols>2000)return toast('That is more than 2,000 copies');
  if(l.length===1&&!l[0].arr){makeColArray(l[0],rows,cols,gx,gy);return;}
  const b=unionBox(l),px=b.x1-b.x0+gx,py=b.y1-b.y0+gy;const out=[];const g=group?uid():null;
  /* after the step for Undo is taken, or the group stayed on the first ones */addObjs(out,false,()=>{if(group)suGroupIds(l,g,true);
  for(let r=0;r<rows;r++)for(let c=0;c<cols;c++){if(!r&&!c)continue;const gmap={},pr=[];l.forEach(o=>{const n=clone(o);n.id=uid();if(group){n.gid=g;if(n.cmi)n.cmi=gmap[n.cmi]=gmap[n.cmi]||uid()}else if(n.gid){gmap[n.gid]=gmap[n.gid]||uid();n.gid=gmap[n.gid]}moveObj(n,o,c*px,r*py);out.push(n);pr.push([o,n])});tpFix(pr)}});
  sel=new Set(l.map(o=>o.id).concat(out.map(o=>o.id)));render();renderInspector();toast(`Added ${out.length} copies`);
}

