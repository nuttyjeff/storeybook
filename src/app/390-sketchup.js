/* ================= SketchUp way of working (fork: 5.0.0 sketchup) =================
   Tools that behave like SketchUp's: Move (M) and Rotate (Q) pick up with one click and put down with the next;
   a value typed straight after (or during) any of them goes into the Measurements box and Enter applies it:
   a distance, an angle, "4000,3000" for a rectangle, "x5" or "/5" for copies. Ctrl while moving or rotating makes a copy.
   Eraser (E) deletes what you click or drag across. The axes are coloured as in SketchUp: red along x, green along y. */
var SU={hidden:new Set(),views:[],zw:null,mv:null,rt:null,rect:null,er:null,last:null,typed:'',cur:null,g:'',spaceUsed:false};
function suOn(){return P.suKeys===undefined?(TESTHOOK?location.hash.endsWith('-debug-su'):true):!!P.suKeys}
function suCancelAll(){if(!SU)return;if(SU.arc){SU.arc=null;render()}if(SU.cir||SU.rr){SU.cir=null;SU.rr=null;render()}SU.zw=null;if(SU.sc)suScaleCancel();if(SU.tp){SU.tp=null;render()}if(SU.of){SU.of=null;render()}if(SU.pp)suPPCancel();if(SU.mv)suMoveCancel();if(SU.sw)swCancel(SU.sw);if(SU.rt)suRotCancel();SU.rect=null;SU.er=null;SU.typed='';SU.pre=SU.ctl=false}
/* a measuring tool found nothing under the click, or refused it: a number typed next was meant for that tool, so for a few seconds it does not change the view as 1, 2 and 3 do */
const SU_NONE='Nothing to apply that to. Start a move, a turn or a rectangle first',suMiss=()=>{SU.miss={t:Date.now(),tool}},suMissed=()=>!!SU&&!!SU.miss&&SU.miss.tool===tool&&Date.now()-SU.miss.t<4000;
addEventListener('keydown',e=>{if(SU&&e.key!=='Control')SU.ctl=false},true);addEventListener('wheel',()=>{if(SU)SU.ctl=false},{capture:true,passive:true});
addEventListener('keyup',e=>{if(e.key==='Control'&&SU&&SU.ctl){SU.ctl=false;SU.pre=!SU.pre;updateHint()}},true);
addEventListener('pointerdown',e=>{if(SU&&SU.ctl){SU.ctl=false;if(e.button===0&&e.target.closest&&e.target.closest('#plan,#v3 canvas'))SU.pre=!SU.pre}},true);
function suHint(){if(!SU)return'';const c=SU.mv?SU.mv.copy:SU.rt?SU.rt.copy:false;
  if(SU.typed)return`<b>Measurements</b>${esc(SU.typed)} · Enter to apply · Esc to clear`;
  if(SU.rect&&(tool==='room'||tool==='shape-rect'))return`<b>${tool==='room'?'Room':'Shape'}</b>Click the opposite corner, or type width,depth (e.g. 4000,3000) and press Enter`;
  if(TOUCH&&SU.mv)return`<b>${c?'Copy':'Move'}</b>Tap where it goes · tap the Measurements box to type a distance · <b>Copy</b> in that box ${c?'stops copying':'makes a copy'}`;
  if(TOUCH&&SU.rt)return SU.rt.stage===1?'<b>Rotate</b>Tap to set the starting direction':`<b>${c?'Rotate copy':'Rotate'}</b>Tap where it turns to · snaps every 15° · tap the Measurements box to type an angle · <b>Copy</b> in that box ${c?'stops copying':'makes a copy'}`;
  if(SU.mv)return`<b>${c?'Copy':'Move'}</b>Click to put it down · type a distance and Enter · Ctrl ${c?'stops copying':'makes a copy'} · Shift locks the axis · Esc cancels`;
  if(SU.sw)return TOUCH?'<b>Move the wall</b>Tap where it goes · tap the Measurements box to type a distance':'<b>Move the wall</b>Click to put it down · type a distance and Enter · Esc cancels';
  if(SU.rt)return SU.rt.stage===1?`<b>${SU.pre?'Rotate copy':'Rotate'}</b>Click to set the starting direction · Esc cancels`:`<b>${c?'Rotate copy':'Rotate'}</b>Click to finish · snaps every 15° (Alt turns freely) · type an angle and Enter · Ctrl ${c?'stops copying':'makes a copy'}`;
  if(SU.pre&&(tool==='su-move'||tool==='su-rotate'))return tool==='su-move'?'<b>Copy</b>Click what to copy, then click where the copy goes · Ctrl again to move instead':`<b>Rotate copy</b>${SU.rt?'Click to set the starting direction':'Select, or click the object, at the centre of rotation'} · Ctrl again to turn it instead`;
  if(tool==='su-move'||tool==='su-rotate'){if(suLastOK()){const L=SU.last;return L.copy?`<b>${L.kind==='move'?'Copy':'Rotate copy'}</b>Type x5 for five copies, /5 to spread five over the ${L.kind==='move'?'distance':'angle'}, or a new ${L.kind==='move'?'distance':'angle'}`:`<b>${L.kind==='sw'?'Move the wall':L.kind==='move'?'Move':'Rotate'}</b>Type a new ${L.kind==='rot'?'angle':'distance'} and press Enter to change it`}
    if(is3D)return tool==='su-move'?'<b>Move</b>Press on furniture and drag on the floor, or click, move, click · ↑ locks the blue axis to lift it · Ctrl copies · type a distance':'<b>Rotate</b>Press on what to turn and drag round it · snaps every 15° · type an angle';
    return tool==='su-move'?'<b>Move</b>Click what to move (or select first), then click where it goes · Ctrl copies · Shift locks the axis':'<b>Rotate</b>Select, or click the object, at the centre of rotation; then click a starting direction and turn'}
  if(tool==='su-arc'){if(!SU.arc)return'<b>Arc</b>Click where the arc starts';if(!SU.arc.b)return'<b>Arc</b>Click where it ends';return`<b>Arc</b>Move out to bow it (${fmt(Math.abs(SU.arc.h||0))}) and click, or type the bulge · Esc cancels`}
  if(tool==='su-circle'||tool==='su-polygon'){const nm=tool==='su-circle'?'Circle':'Polygon';if(SU.cir&&SU.cir.c)return`<b>${nm}</b>Radius ${fmt(SU.cir.r)}, ${SU.cir.n} sides · click to finish · type a radius, or 12s for 12 sides · Esc cancels`;if(suLastOK())return`<b>${nm}</b>Type a new radius, or 12s for 12 sides, and Enter to change it`;return`<b>${nm}</b>Click the centre of a round room · type 12s first to change the number of sides`}
  if(tool==='su-rrect'){if(SU.rr)return SU.rr.stage===1?'<b>Rotated rectangle</b>Click the other end of the first side':'<b>Rotated rectangle</b>Move out for the depth and click, or type it · Esc cancels';return'<b>Rotated rectangle</b>Click one corner, then the other end of a side at any angle, then the depth'}
  if(tool==='su-scale'){if(SU.sc)return`<b>Scale</b>${+SU.sc.f.toFixed(3)} · move away or towards the centre, click to finish · type a factor and Enter · Esc cancels`;if(suLastOK()&&SU.last.kind==='sc')return'<b>Scale</b>Type a new factor and Enter to change it';return'<b>Scale</b>Select, then click on it and pull · plan sizes scale about the centre; heights stay'}
  if(tool==='su-tape'){if(SU.tp)return`<b>Tape measure</b>Guide ${fmt(Math.abs(SU.tp.d))} from the edge · click to place · type a distance and Enter · Esc cancels`;if(suLastOK()&&SU.last.kind==='tp')return'<b>Tape measure</b>Type a new distance and Enter to move the guide';return'<b>Tape measure</b>Click an edge and pull out a guide line parallel to it · right-click empty space › Delete guides'}
  if(tool==='su-offset'){if(SU.of)return`<b>Offset</b>${fmt(Math.abs(SU.of.d))} ${SU.of.d<0?'inward':'outward'} · click to finish · type a distance and Enter · Esc cancels`;if(suLastOK()&&SU.last.kind==='off')return'<b>Offset</b>Type a new distance and Enter to change it';return'<b>Offset</b>Click a room or a wall, move in or out, click again · a new outline is made and the original stays'}
  if(tool==='su-push'){if(SU.pp)return`<b>Push/Pull</b>${esc(SU.pp.t.label)} ${fmt(SU.pp.t.get())} · move up or down, click to finish · type a value and Enter · Esc cancels`;if(suLastOK()&&SU.last.kind==='pp')return`<b>Push/Pull</b>${esc(SU.last.t.label)} ${fmt(SU.last.t.get())} · type a new value and Enter to change it`;return is3D?'<b>Push/Pull</b>Press on an item and drag up or down to set its height, or on a wall or floor to set the floor-to-ceiling height · or click, move, click':'<b>Push/Pull</b>Click an item, room or wall, then type its height and press Enter (in 3D you can pull it)'}
  if(tool==='su-zwin')return'<b>Zoom window</b>Drag a box, or click two corners, round what to zoom to · F8 goes back';
  if(SU.gctx&&tool==='select'){const g=/^h:/.test(SU.gctx);return`<b>${g?'Home':'Group'}</b>Editing inside the ${g?'home':'group'}: click its parts to select them · Esc or a click outside leaves`}
  if(SU.hidden.size&&tool==='select')return`<b>Hidden</b>${SU.hidden.size} hidden · right-click › Unhide all · hidden things are left out of the checks, as with a layer turned off`;
  if(tool==='su-erase')return'<b>Eraser</b>Click, or drag across, what to delete · a room goes alone and its contents stay';return''}
const SU_TOOLS=['su-arc','su-move','su-rotate','su-erase','su-zwin','su-push','su-offset','su-scale','su-tape','su-circle','su-polygon','su-rrect'];
function suBusy(){return !!(SU.arc||SU.mv||SU.sw||SU.rt||SU.rect||SU.er||SU.pp||SU.of||SU.sc||SU.tp||SU.cir||SU.rr)}
/* a step taken when an operation starts; if the operation is cancelled the step goes and Redo comes back as it was */
function suCP(){SU.fut=future;checkpoint()}
function suPopPast(){const s=past.pop();if(s)pastBytes-=s.length;if(SU.fut){if(!future.length)future=SU.fut;SU.fut=null}}
function suTargets(ev){let l=selList().filter(o=>!fixed(o));if(l.length)return l;
  const el=ev&&ev.target&&ev.target.closest&&ev.target.closest('[data-id]');let o=el?byId(el.dataset.id):null;if(!o||fixed(o))return null;
  l=groupOf(o).filter(x=>!fixed(x));sel=new Set(l.map(x=>x.id));renderInspector();return l}
/* copies of a set of objects, with new ids and their own group and template links */
function suClones(src){const gmap={};const out=src.map(o=>{const n=clone(o);n.id=uid();if(n.arr)delete n.arr;if(n.gid){gmap[n.gid]=gmap[n.gid]||uid();n.gid=gmap[n.gid]}return n});tpFix(src.map((o,i)=>[o,out[i]]));return homesRenew(out)}
function suRemove(ids){const g=new Set(ids);S.objs=S.objs.filter(o=>!g.has(o.id))}
function suAxis(d){if(!d[0]&&!d[1])return'';if(Math.abs(d[1])<0.5)return'x';if(Math.abs(d[0])<0.5)return'y';return''}
const SU_COL={x:'#d6332e',y:'#2f9a3a','':'var(--accent)'};

/* ---- Move ---- */
/* what a copy takes besides: the rooms of the closed walls in hand, and what is in them. A move leaves them to follow the wall */
function suAlso(list,kit){const R=wallRooms(kit);if(!R.length)return[];const have=new Set(kit.map(o=>o.id));return R.concat(carried(R)).filter(o=>!have.has(o.id)&&have.add(o.id)).map(o=>[o.id,clone(o)])}
/* Ctrl pressed before the first click: a copy from the start */const suPreGo=()=>{if(SU.pre){SU.pre=false;suCopyToggle()}};
function suMoveStart(list,base){const kit=list.concat(carried(list));suCP();
  SU.mv={base,ids:list.map(o=>o.id),orig:kit.map(o=>[o.id,clone(o)]),also:suAlso(list,kit),d:[0,0],copy:false,copies:[],lock:null};SU.typed='';rotLast=null;updateHint();drawOverlay();suPreGo()}
function suMoveApply(d){const m=SU.mv;if(!m)return;m.d=d;
  if(m.copy)m.copies.forEach(([n,o0])=>moveObj(n,o0,d[0],d[1]));else m.orig.forEach(([id,o0])=>{const o=byId(id);if(o)moveObj(o,o0,d[0],d[1])});
  /* items that hang on a wall face (displays, panels, wall FCUs) sit on the wall they are moved to, as they do with a plain drag; an axis lock (arrow keys) moves them freely */
  if((d[0]||d[1])&&!m.akey){const mv=(m.copy?m.copies:m.orig.map(([id,o0])=>[byId(id),o0])).filter(x=>x[0]);if(mv.every(x=>x[0].t==='item'))mv.forEach(([o,o0])=>{if(isFaceMount(o)&&!carpRiding(o0,m.orig))seatWindow(o,[o0.x+d[0],o0.y+d[1]],Math.max(600,fs(24)),wallAt([o0.x,o0.y],o.d/2+400));/* a door or window carried to a wall that runs another way turns into it; along its own wall it goes exactly as far as it is moved */else if(isOpening(o)&&openAcross(o))seatWindow(o,[o0.x+d[0],o0.y+d[1]],250)})}
  clashDirty=true;if(is3D)suB3();else render()}
function suCopyToggle(){const m=SU.mv||SU.rt;if(!m)return;m.copy=!m.copy;
  if(m.copy){/* originals go back; the copies follow the pointer */const all=m.orig.concat(m.also||[]);all.forEach(([id,o0])=>{const o=byId(id);if(o)Object.assign(o,clone(o0))});const src=all.map(x=>x[1]),cl=suClones(src);cl.forEach(n=>S.objs.push(n));m.copies=cl.map((n,i)=>[n,src[i]])}
  else{suRemove(m.copies.map(c=>c[0].id));m.copies=[]}
  if(SU.mv)suMoveApply(m.d);else suRotApply(m.deg||0);toast(m.copy?'Copy: the original stays · type x5 after placing for five copies':'Move: no copy');updateHint()}
/* Move: furniture lines up with furniture. The moving items' outline snaps its edges and centre lines to the edges and centre lines of
   the furniture around it (and to wall faces), within a few pixels, so desks butt up and line up as they do with a plain drag (Jeff, 1 Dec 2026) */
function suBoxSnap(raw,ex){const m=SU.mv;if(!m)return raw;const its=m.orig.map(x=>x[1]).filter(o=>o&&o.t==='item'&&!isOpening(o));if(!its.length)return raw;
  let x0=1e15,y0=1e15,x1=-1e15,y1=-1e15;its.forEach(o=>{const q=objBox(o);x0=Math.min(x0,q.x0);y0=Math.min(y0,q.y0);x1=Math.max(x1,q.x1);y1=Math.max(y1,q.y1)});
  const L=snapLines(ex),tol=10/V.k,best=(vals,mine)=>{let b=null;mine.forEach(v=>vals.forEach(t=>{const d=t-v;if(Math.abs(d)<tol&&(!b||Math.abs(d)<Math.abs(b)))b=d}));return b};
  const dx=best(L.xs.concat(L.cx),[x0+raw[0],x1+raw[0],(x0+x1)/2+raw[0]]),dy=best(L.ys.concat(L.cy),[y0+raw[1],y1+raw[1],(y0+y1)/2+raw[1]]);
  return [raw[0]+(dx||0),raw[1]+(dy||0)]}
function suMoveTo(raw,shift){const m=SU.mv;let d=raw.slice();
  if(m.akey){if(m.akey==='x')d[1]=0;else d[0]=0}
  else if(shift){if(!m.lock)m.lock=Math.abs(d[0])>=Math.abs(d[1])?'x':'y';if(m.lock==='x')d[1]=0;else d[0]=0}else{m.lock=null;if(Math.abs(d[1])*V.k<8)d[1]=0;else if(Math.abs(d[0])*V.k<8)d[0]=0}
  suMoveApply(d)}
/* a copy that has not moved would lie unseen on the first: none is made */const suNoCopy=()=>{if(is3D){build3D();if(T3&&T3.controls)T3.controls.enabled=true}vcbSync();toast('Not moved, so no copy was made')};
function suMoveCommit(){const m=SU.mv;if(!m)return;if(m.copy&&!m.d[0]&&!m.d[1]&&!m.dz){suMoveCancel();suNoCopy();return}SU.mv=null;SU.g='';
  if(!m.d[0]&&!m.d[1]&&!m.dz){suPopPast();if(is3D){build3D();if(T3&&T3.controls)T3.controls.enabled=true}render();updateHint();return}
  const all=m.copy?m.orig.concat(m.also||[]):m.orig;SU.last={kind:'move',copy:m.copy,d:m.d.slice(),n:1,src:all.map(x=>clone(x[1])),ids:all.map(x=>x[0]),copies:m.copies.map(c=>c[0].id),selIds:m.ids};
  if(m.copy)sel=new Set(m.copies.filter(([n,o0])=>m.ids.includes(o0.id)).map(c=>c[0].id));
  SU.last.sig=suSig();SU.last.pl=past.length;markDirty();clashDirty=true;render();renderInspector();updateHint();if(is3D){build3D();if(T3&&T3.controls)T3.controls.enabled=true}}
function suMoveCancel(){const m=SU.mv;if(!m)return;SU.mv=null;SU.g='';if(m.copy)suRemove(m.copies.map(c=>c[0].id));m.orig.forEach(([id,o0])=>{const o=byId(id);if(o){Object.keys(o).forEach(k=>{if(!(k in o0))delete o[k]});Object.assign(o,clone(o0))}});suPopPast();render();updateHint()}

/* ---- Rotate (protractor: centre, then a reference direction, then the turn) ---- */
function suRotStart(list,c){SU.rt={stage:1,c,list,a0:0,deg:0,copy:false,copies:[],orig:null,ids:list.map(o=>o.id)};SU.typed='';rotLast=null;updateHint();drawOverlay()}
function suRotRef(w){const r=SU.rt;if(!r)return;const kit=r.list.concat(carried(r.list));r.a0=Math.hypot(w[0]-r.c[0],w[1]-r.c[1])*V.k<4?0:Math.atan2(w[1]-r.c[1],w[0]-r.c[0]);suCP();r.orig=kit.map(o=>[o.id,clone(o)]);r.also=suAlso(r.list,kit);r.stage=2;updateHint();drawOverlay();suPreGo()}
function suRotApply(deg){const r=SU.rt;if(!r||!r.orig)return;r.deg=deg;
  /* a copy keeps its own id and group: only the shape and place come from the original */const put=(o,o0)=>{const id=o.id,gid=o.gid,tp=o.tp,arr=o.arr,link=o.link;Object.keys(o).forEach(k=>{if(!(k in o0))delete o[k]});Object.assign(o,clone(o0));o.id=id;if(gid!==undefined)o.gid=gid;else delete o.gid;/* and its own room link: a copied item belongs to the copied room */if(tp!==undefined)o.tp=tp;else delete o.tp;/* and the copied room to the copied wall */if(link!==undefined)o.link=link;else delete o.link;if(arr!==undefined)o.arr=arr;else delete o.arr;if(deg)turnObj(o,r.c[0],r.c[1],deg)};
  if(r.copy)r.copies.forEach(([n,o0])=>put(n,o0));else r.orig.forEach(([id,o0])=>{const o=byId(id);if(o)put(o,o0)});clashDirty=true;if(is3D)suB3();else render()}
function suRotAngle(w,alt){const r=SU.rt;let a=(Math.atan2(w[1]-r.c[1],w[0]-r.c[0])-r.a0)*180/Math.PI;a=((a+180)%360+360)%360-180;if(alt)return Math.round(a*10)/10;const s=Math.round(a/15)*15;return Math.abs(a-s)<=4?s:Math.round(a*2)/2}
function suRotCommit(){const r=SU.rt;if(!r)return;if(r.stage===2&&r.copy&&!r.deg){suRotCancel();suNoCopy();return}SU.rt=null;if(r.stage<2){render();updateHint();return}
  if(!r.deg){suPopPast();render();updateHint();return}
  const all=r.copy?r.orig.concat(r.also||[]):r.orig;SU.last={kind:'rot',copy:r.copy,deg:r.deg,c:r.c.slice(),n:1,src:all.map(x=>clone(x[1])),ids:all.map(x=>x[0]),copies:r.copies.map(c=>c[0].id),selIds:r.ids};
  if(r.copy)sel=new Set(r.copies.filter(([n,o0])=>r.ids.includes(o0.id)).map(c=>c[0].id));
  SU.last.sig=suSig();SU.last.pl=past.length;markDirty();clashDirty=true;render();renderInspector();updateHint();if(is3D){build3D();if(T3&&T3.controls)T3.controls.enabled=true}}
function suRotCancel(){const r=SU.rt;if(!r)return;SU.rt=null;if(r.stage===2){if(r.copy)suRemove(r.copies.map(c=>c[0].id));else{r.deg=0;r.copy=false;r.orig.forEach(([id,o0])=>{const o=byId(id);if(o){Object.keys(o).forEach(k=>{if(!(k in o0))delete o[k]});Object.assign(o,clone(o0))}})}suPopPast()}render();updateHint()}

/* ---- what was just done can still be changed by typing, as long as nothing else has touched it ---- */
function suSig(){const L=SU.last;if(!L)return'';if(L.kind==='tp')return JSON.stringify(S.guides||[]);if(L.kind==='pp')return JSON.stringify([L.t.get(),L.t.key]);return JSON.stringify(L.ids.concat(L.copies).map(byId))}
function suLastOK(){if(!SU.last)return false;if((SU.last.kind==='shape'?({circle:'su-circle',poly:'su-polygon',rr:'su-rrect'})[SU.last.shape&&SU.last.shape.k]:({move:'su-move',sw:'su-move',rot:'su-rotate',pp:'su-push',off:'su-offset',sc:'su-scale',tp:'su-tape'})[SU.last.kind])!==tool||suSig()!==SU.last.sig){SU.last=null;SU.typed='';return false}return true}
/* redo the last move or turn with new numbers: one Undo step per change */
/* a value typed straight after a move or turn changes that same step, as in SketchUp: one Undo takes back the whole operation */
function suRedoLast(o){const L=SU.last;if(!(past.length===L.pl&&!future.length))checkpoint();
  suRemove(L.copies);L.ids.forEach((id,i)=>{const o0=L.src[i],ob=byId(id);if(ob){Object.keys(ob).forEach(k=>{if(!(k in o0))delete ob[k]});Object.assign(ob,clone(o0))}});
  Object.assign(L,o);L.copies=[];
  const step=(obj,o0,k)=>{if(L.kind==='move')moveObj(obj,o0,L.d[0]*k,L.d[1]*k);else{const id=obj.id,gid=obj.gid,tp=obj.tp,arr=obj.arr,link=obj.link;Object.keys(obj).forEach(q=>{if(!(q in o0))delete obj[q]});Object.assign(obj,clone(o0));obj.id=id;if(gid!==undefined)obj.gid=gid;else delete obj.gid;if(tp!==undefined)obj.tp=tp;else delete obj.tp;if(link!==undefined)obj.link=link;else delete obj.link;if(arr!==undefined)obj.arr=arr;else delete obj.arr;turnObj(obj,L.c[0],L.c[1],L.deg*k)}};
  if(!L.copy)L.ids.forEach((id,i)=>{const ob=byId(id);if(ob)step(ob,L.src[i],1)});
  else{const f=L.div?1/L.n:1;for(let k=1;k<=L.n;k++){const cl=suClones(L.src);cl.forEach((n,i)=>{step(n,L.src[i],k*f);S.objs.push(n);L.copies.push(n.id)})}
    /* the copies are what is picked, as they were before the number was typed: those had gone, and Delete did nothing (26 Dec 2026) */const at=new Set(L.selIds||L.ids);sel=new Set(L.copies.filter((id,j)=>at.has(L.ids[j%L.ids.length])))}
  L.sig=suSig();L.pl=past.length;markDirty();clashDirty=true;render();renderInspector();updateHint()}

/* ---- Measurements box ---- */
/* a length as typed: 3000, 3000mm, 300cm or 3m; the plain number is mm. mmOf gives mm, or 0 for what is not a length; mmSay the words for the hint */
const SU_NUM='(-?\\d*\\.?\\d+)\\s*(mm|cm|m)?',SU_U={mm:1,cm:10,m:1000},suMm=(n,u)=>+(+n*(SU_U[String(u||'').toLowerCase()]||1)).toFixed(3);
const mmOf=t=>{const m=String(t||'').trim().match(new RegExp('^'+SU_NUM+'$','i'));return m?suMm(m[1],m[2]):0},mmSay=t=>/[a-z]\s*$/i.test(t)?esc(t):esc(t)+' mm';
function suParse(t){t=String(t||'').trim();let m;
  if((m=t.match(/^[x*]\s*(\d+)$/i)||t.match(/^(\d+)\s*[x*]$/i)))return{n:Math.max(1,Math.min(500,+m[1])),div:false};
  if((m=t.match(/^(\d+)\s*s$/i)))return{sides:Math.max(3,Math.min(200,+m[1]))};
  if((m=t.match(/^\/\s*(\d+)$/)||t.match(/^(\d+)\s*\/$/)))return{n:Math.max(1,Math.min(500,+m[1])),div:true};
  if((m=t.match(new RegExp('^'+SU_NUM+'\\s*[,;]\\s*'+SU_NUM+'$','i'))))return{w:suMm(m[1],m[2]),d:suMm(m[3],m[4])};
  if((m=t.match(new RegExp('^'+SU_NUM+'$','i'))))return m[2]?{v:suMm(m[1],m[2]),u:m[2]}:{v:+m[1]};return null}
function suApplyTyped(){const t=SU.typed;SU.typed='';const q=suParse(t);
  const bad=msg=>{toast(msg);updateHint();vcbSync()};
  if(!q)return bad('Type a number, a width and depth such as 4000,3000, or x5 or /5 for copies');
  if(q.u&&(SU.rt||SU.sc||(suLastOK()&&/^(rot|sc)$/.test(SU.last.kind))))return bad(SU.sc||(SU.last&&SU.last.kind==='sc')?'Type a scale factor, without a unit':'Type an angle in degrees, without a unit');
  if(SU.rect){if(q.w==null)return bad('Type the width and depth with a comma between, e.g. 4000,3000');const a=SU.rect.a,c=SU.cur||[a[0]+1,a[1]+1];const sx=c[0]<a[0]?-1:1,sy=c[1]<a[1]?-1:1;SU.rect=null;rectFinish(a,[a[0]+sx*Math.abs(q.w),a[1]+sy*Math.abs(q.d)]);updateHint();return}
  if(SU.mv&&SU.mv.akey==='z'){if(q.v==null)return bad('Type a height in mm');const m=SU.mv;m.dz=q.v;m.z0.forEach(([id,z])=>{const o=byId(id);if(o&&o.t==='item')o.z=Math.max(0,z+q.v)||undefined});suMoveCommit();return}
  if(SU.mv){if(q.v==null)return bad('Type a distance in mm');const d=SU.mv.d,L=Math.hypot(d[0],d[1]);if(!L)return bad('Move the pointer the way to go, then type the distance');suMoveApply([d[0]/L*q.v,d[1]/L*q.v]);suMoveCommit();return}
  if(SU.sw||suLastOK()&&SU.last.kind==='sw'){if(q.v==null)return bad('Type a distance in mm');swTyped(q.v);updateHint();return}
  if(SU.arc&&SU.arc.b){if(q.v==null)return bad('Type how far the arc bows, in mm');const A=SU.arc;SU.arc=null;checkpoint();const w=suArcWall(A.a,A.b,suArcSign(A.a,A.b,SU.cur||A.b,Math.abs(q.v)));S.objs.push(w);sel=new Set([w.id]);markDirty();clashDirty=true;render();renderInspector();updateHint();return}
  if(SU.cir){if(q.sides){SU.cir.n=q.sides;P['su'+SU.cir.k+'N']=q.sides;savePrefs();drawOverlay();updateHint();vcbSync();return}if(!SU.cir.c){SU.cir=null;return bad('Click the centre first, then type the radius · 12s sets 12 sides')}if(q.v==null||q.v<=0)return bad('Type a radius in mm, or 12s for 12 sides');SU.cir.r=q.v;suCirFinish();return}
  if(SU.rr&&SU.rr.stage===2){if(q.v==null)return bad('Type the depth in mm');const sg=SU.rr.d<0?-1:1;SU.rr.d=sg*Math.abs(q.v);const r=SU.rr;SU.rr=null;SU.lastShape={k:'rr'};suRoomAdd(suRRPts(r.a,r.b,r.d),'Room');return}
  if(suLastOK()&&SU.last.kind==='shape'){const L=SU.last,sh=L.shape,o=byId(L.ids[0]);if(!o)return bad('Nothing to change');let pts=null;if(sh.k==='circle'||sh.k==='poly'){if(q.sides)sh.n=q.sides;else if(q.v>0)sh.r=q.v;else return bad('Type a radius or 12s');pts=suCirPts(sh.c,sh.r,sh.n,sh.a0)}else return bad('Nothing to change');if(!(past.length===L.pl&&!future.length))checkpoint();o.pts=pts;L.sig=suSig();L.pl=past.length;markDirty();clashDirty=true;render();updateHint();return}
  if(SU.sc){if(q.v==null||q.v<=0)return bad('Type a scale factor, e.g. 1.5 or 0.5');suScaleApply(q.v);suScaleCommit();return}
  if(suLastOK()&&SU.last.kind==='sc'){if(q.v==null||q.v<=0)return bad('Type a scale factor');const L=SU.last;if(!(past.length===L.pl&&!future.length))checkpoint();SU.sc=L.st;suScaleApply(q.v);SU.sc=null;L.f=q.v;L.sig=suSig();L.pl=past.length;markDirty();clashDirty=true;render();renderInspector();updateHint();return}
  if(SU.tp){if(q.v==null)return bad('Type a distance in mm');const sg=SU.tp.d<0?-1:1;SU.tp.d=sg*Math.abs(q.v)*(q.v<0?-1:1);suTapeCommit();return}
  if(suLastOK()&&SU.last.kind==='tp'){if(q.v==null)return bad('Type a distance in mm');const L=SU.last,g=S.guides[S.guides.length-1];if(!g)return bad('Nothing to change');if(!(past.length===L.pl&&!future.length))checkpoint();const sg=L.d<0?-1:1,d=sg*Math.abs(q.v)*(q.v<0?-1:1);const ng=suGuideAt(L.base,d);g.a=ng.a;g.b=ng.b;L.d=d;L.sig=suSig();L.pl=past.length;markDirty();render();updateHint();return}
  if(SU.of){if(q.v==null)return bad('Type a distance in mm');const sg=SU.of.d<0?-1:1;suOffPreview(sg*Math.abs(q.v)*(q.v<0?-1:1));suOffCommit();return}
  if(suLastOK()&&SU.last.kind==='off'){if(q.v==null)return bad('Type a distance in mm');const L=SU.last,sg=L.d<0?-1:1,d=sg*Math.abs(q.v)*(q.v<0?-1:1),pts=suOffsetPts(L.src,d,L.closed);if(!pts)return bad('That distance folds the outline over itself');if(!(past.length===L.pl&&!future.length))checkpoint();const o=byId(L.ids[0]);if(o)o.pts=pts;L.d=d;L.sig=suSig();L.pl=past.length;markDirty();clashDirty=true;render();renderInspector();updateHint();vcbSync();return}
  if(SU.pp){if(q.v==null)return bad('Type a height in mm');suPPSet(q.v);suPPCommit();return}
  if(suLastOK()&&SU.last.kind==='pp'){if(q.v==null)return bad('Type a height in mm');const L=SU.last;if(!(past.length===L.pl&&!future.length))checkpoint();L.t.set(q.v);L.v=L.t.get();L.sig=suSig();L.pl=past.length;suPPAfter();return}
  if(SU.rt&&SU.rt.stage===2){if(q.v==null)return bad('Type an angle in degrees');if(Math.abs(q.v)>360)return bad('Type an angle between -360 and 360');/* the way it is being turned; a minus turns it the other way */suRotApply((SU.rt.deg<0?-1:1)*q.v);suRotCommit();return}
  if(suLastOK()){const L=SU.last;
    if(q.n!=null){if(!L.copy)return bad('Hold Ctrl while moving or rotating to make a copy, then type x5');suRedoLast({n:q.n,div:q.div});toast(`${q.n} ${q.n===1?'copy':'copies'}${q.div?' spread over the distance':''}`);return}
    if(q.v!=null){if(L.copy&&!q.v)return bad('At 0 the copy would lie on the first one');if(L.kind==='move'){const l=Math.hypot(L.d[0],L.d[1])/(L.div?1:1);if(!l)return bad('Nothing to change');suRedoLast({d:[L.d[0]/l*q.v,L.d[1]/l*q.v]})}else{if(Math.abs(q.v)>360)return bad('Type an angle between -360 and 360');suRedoLast({deg:(L.deg<0?-1:1)*q.v})}return}}
  bad(SU_NONE)}
function vcbLabel(){if(SU.arc)return SU.arc.b?'Bulge':'Length';if(SU.cir)return SU.cir.c?'Radius':'Sides';if(SU.rr)return SU.rr.stage===2?'Depth':'Length';if(SU.sc||(SU.last&&SU.last.kind==='sc'&&tool==='su-scale'))return'Scale';if(SU.tp||(SU.last&&SU.last.kind==='tp'&&tool==='su-tape'))return'Distance';if(SU.of||(SU.last&&SU.last.kind==='off'&&tool==='su-offset'))return'Distance';if(SU.pp||(SU.last&&SU.last.kind==='pp'&&tool==='su-push'))return(SU.pp||SU.last).t.label;if(SU.rect)return'Dimensions';if(SU.mv||SU.sw||SU.last&&SU.last.kind==='sw')return'Distance';if(SU.rt)return SU.rt.stage===2?'Angle':'Angle';if(SU.last&&SU.last.copy&&(SU.last.kind==='move'||SU.last.kind==='rot'))return SU.last.kind==='move'?'Distance · copies':'Angle · copies';if(SU.last&&(SU.last.kind==='move'||SU.last.kind==='rot'))return SU.last.kind==='move'?'Distance':'Angle';if(tool==='poly'||tool==='spline'||tool==='path')return'Length';if(tool==='paved')return/[,;]/.test(typed)?'Dimensions':'Length';if(tool==='room'||tool==='shape-rect')return'Dimensions';return'Position'}
function vcbValue(){if(SU.typed)return SU.typed;if(SU.mv&&SU.mv.akey==='z')return'↑ '+fmt(SU.mv.dz||0);if(SU.rt&&SU.rt.stage===2)return(+Math.abs(SU.rt.deg).toFixed(1))+'°';if(SU.cir)return SU.cir.c?fmt(SU.cir.r)+' · '+SU.cir.n+' sides':SU.cir.n+'';if(SU.rr)return SU.rr.stage===2?fmt(Math.abs(SU.rr.d)):SU.rr.b?fmt(Math.hypot(SU.rr.b[0]-SU.rr.a[0],SU.rr.b[1]-SU.rr.a[1])):'';if(SU.sc)return (+SU.sc.f.toFixed(3))+'';if(SU.last&&SU.last.kind==='sc'&&tool==='su-scale')return (+SU.last.f.toFixed(3))+'';if(SU.tp)return fmt(Math.abs(SU.tp.d));if(SU.last&&SU.last.kind==='tp'&&tool==='su-tape')return fmt(Math.abs(SU.last.d));if(SU.of)return fmt(Math.abs(SU.of.d));if(SU.last&&SU.last.kind==='off'&&tool==='su-offset')return fmt(Math.abs(SU.last.d));if(SU.pp)return fmt(SU.pp.t.get());if(SU.last&&SU.last.kind==='pp'&&tool==='su-push')return fmt(SU.last.t.get());if(SU.rect&&SU.cur)return fmt(Math.abs(SU.cur[0]-SU.rect.a[0]))+', '+fmt(Math.abs(SU.cur[1]-SU.rect.a[1]));if(SU.mv)return fmt(Math.hypot(SU.mv.d[0],SU.mv.d[1]));if(SU.sw||SU.last&&SU.last.kind==='sw'&&tool==='su-move')return fmt(Math.abs((SU.sw||SU.last.g).d));if(SU.rt)return SU.rt.stage===2?(+SU.rt.deg.toFixed(1))+'°':'';
  if(SU.last&&(SU.last.kind==='move'||SU.last.kind==='rot')){const L=SU.last,base=L.kind==='move'?fmt(Math.hypot(L.d[0],L.d[1])):(+Math.abs(L.deg).toFixed(1))+'°';return base+(L.copy&&L.n>1?(L.div?' /':' x')+L.n:'')}/* walls: the box is labelled Length, so it shows the length of the segment being drawn, not where the pointer is (audit X5); nothing before the first click */
  if(tool==='poly'||tool==='spline'||tool==='path'||tool==='paved'){if(typed)return typed;if(polyPts&&polyPts.length&&lastW){try{const a=polyPts[polyPts.length-1],p=nextPolyPt(lastW);return fmt(Math.round(Math.hypot(p[0]-a[0],p[1]-a[1])))}catch(e){}}return''}
  if(tool==='room'||tool==='shape-rect')return'';return($('#coords')||{}).textContent||''}
let vcbEl=null,suChip=null;
/* touch: tap the Measurements box to type a value into it (there is no keyboard to type it with otherwise), Done applies it, the same as typing then Enter */
function suTypeLive(){return !!(suBusy()||suLastOK()||(SU.rect&&(tool==='room'||tool==='shape-rect')))}
function vcbTouch(el){if(!TOUCH)return;el.addEventListener('pointerdown',ev=>ev.stopPropagation());
  el.querySelector('.cp').addEventListener('click',ev=>{ev.stopPropagation();suCopyToggle();updateHint();vcbSync()});
  el.addEventListener('click',ev=>{if(ev.target.closest('.cp,input'))return;if(!suTypeLive()){toast('Start a move, a turn or a shape first, then tap here to type its size');return}
    const v=el.querySelector('.v');const i=document.createElement('input');i.type='text';i.setAttribute('inputmode','decimal');i.setAttribute('enterkeyhint','done');i.setAttribute('aria-label','Type a value');i.placeholder='e.g. 1000';i.autocomplete='off';v.replaceWith(i);
    let gone=false;const end=ok=>{if(gone)return;gone=true;const t=i.value.trim();const s=document.createElement('span');s.className='v';i.replaceWith(s);if(ok&&t){SU.typed=t;suApplyTyped()}vcbSync()};
    i.addEventListener('keydown',e=>{e.stopPropagation();if(e.key==='Enter'){e.preventDefault();end(true)}else if(e.key==='Escape'){e.preventDefault();end(false)}});i.addEventListener('blur',()=>end(true));i.focus()})}
/* the small box of Push/Pull shows what is typed, and goes once the height is no longer the last thing done (Undo, another tool) */
function suChipSync(){if(!suChip||suChip.hidden)return;const L=SU.last,i=suChip.querySelector('input');if(!L||L.kind!=='pp'||tool!=='su-push'||suSig()!==L.sig)suChip.hidden=true;else if(SU.typed||suChip.typed){i.value=SU.typed||L.t.get();suChip.typed=!!SU.typed}}
function vcbSync(){if(!vcbEl){vcbEl=document.createElement('div');vcbEl.id='vcb';vcbEl.setAttribute('aria-live','polite');vcbEl.innerHTML='<span class="l"></span><span class="v"></span><button type="button" class="cp" hidden>Copy</button>';const m=$('#main');if(!m)return;m.appendChild(vcbEl);vcbTouch(vcbEl)}
  suChipSync();
  document.documentElement.classList.toggle('su-on',suOn());vcbEl.hidden=!(suOn()||(TOUCH&&/^su-/.test(tool)))||(is3D&&!['su-push','su-move','su-rotate'].includes(tool))||WALK.on||bldView;if(vcbEl.hidden)return;vcbEl.querySelector('.l').textContent=vcbLabel();{const v=vcbEl.querySelector('.v');if(v)v.textContent=vcbValue()||' '}vcbEl.classList.toggle('typing',!!SU.typed);{const c=vcbEl.querySelector('.cp');if(c){const m=SU.mv||SU.rt;c.hidden=!TOUCH||!m;c.classList.toggle('on',!!(m&&m.copy))}}if(TOUCH&&!vcbEl.querySelector('input')){const v=vcbEl.querySelector('.v');if(v&&!SU.typed&&suTypeLive())v.textContent=(vcbValue()||'')+'  ✎'}try{dockClear()}catch(e){}}

/* ---- drawing on the plan ---- */
function suSVG(){/* runs as the plan's overlay is drawn, after the objects: fade what is outside an open group, keep the scenes bar current */try{suChipSync();suFade();const sg=(S.scenes||[]).map(c=>c.name).join('|')+suOn()+WALK.on+bldView+is3D;if(sg!==suBarSig){suBarSig=sg;suScenesBar()}}catch(e){}
  if(!suOn()&&!(S.guides&&S.guides.length))return'';let s='';const st=(c,dash)=>`stroke="${c}" stroke-width="1.6" vector-effect="non-scaling-stroke" fill="none"${dash?' stroke-dasharray="6 4"':''}`;
  const tag=(x,y,t)=>`<text class="dimtx" font-size="${fs(12)}" stroke-width="${fs(3)}" x="${x}" y="${y}" text-anchor="middle">${esc(t)}</text>`;
  if(SU.mv){const m=SU.mv,b=m.base,e=[b[0]+m.d[0],b[1]+m.d[1]],ax=suAxis(m.d);s+=`<line x1="${b[0]}" y1="${b[1]}" x2="${e[0]}" y2="${e[1]}" ${st(SU_COL[ax],!ax)}/><circle cx="${b[0]}" cy="${b[1]}" r="${fs(4)}" fill="${SU_COL[ax]}"/><circle cx="${e[0]}" cy="${e[1]}" r="${fs(4)}" fill="none" stroke="${SU_COL[ax]}" stroke-width="1.6" vector-effect="non-scaling-stroke"/>`;
    if(m.d[0]||m.d[1])s+=tag((b[0]+e[0])/2,(b[1]+e[1])/2-fs(10),fmt(Math.hypot(m.d[0],m.d[1]))+(ax?ax==='x'?' · on red axis':' · on green axis':''))}
  if(SU.rt){const r=SU.rt,c=r.c,R=fs(60),cur=SU.cur||c;s+=`<circle cx="${c[0]}" cy="${c[1]}" r="${R}" ${st('#3a6fd8',true)}/><circle cx="${c[0]}" cy="${c[1]}" r="${fs(3.5)}" fill="#3a6fd8"/>`;
    if(r.stage===1){s+=`<line x1="${c[0]}" y1="${c[1]}" x2="${cur[0]}" y2="${cur[1]}" ${st('#3a6fd8',true)}/>`}
    else{const a0=r.a0,a1=a0+r.deg*Math.PI/180,p=a=>[c[0]+Math.cos(a)*R*1.6,c[1]+Math.sin(a)*R*1.6],q0=p(a0),q1=p(a1),A=a=>[c[0]+Math.cos(a)*R,c[1]+Math.sin(a)*R],s0=A(a0),s1=A(a1);
      s+=`<line x1="${c[0]}" y1="${c[1]}" x2="${q0[0]}" y2="${q0[1]}" ${st('#3a6fd8',true)}/><line x1="${c[0]}" y1="${c[1]}" x2="${q1[0]}" y2="${q1[1]}" ${st('#3a6fd8')}/>`;
      if(r.deg)s+=`<path d="M${s0[0]} ${s0[1]}A${R} ${R} 0 ${Math.abs(r.deg)>180?1:0} ${r.deg>0?1:0} ${s1[0]} ${s1[1]}" ${st('#3a6fd8')}/>`;
      const mid=a0+r.deg*Math.PI/360;s+=tag(c[0]+Math.cos(mid)*R*1.35,c[1]+Math.sin(mid)*R*1.35+fs(4),(+Math.abs(r.deg).toFixed(1))+'°')}}
  if(SU.rect&&SU.cur){const a=SU.rect.a,b=SU.cur,x0=Math.min(a[0],b[0]),y0=Math.min(a[1],b[1]),w=Math.abs(b[0]-a[0]),h=Math.abs(b[1]-a[1]);s+=`<rect x="${x0}" y="${y0}" width="${w}" height="${h}" ${st('var(--accent)',true)}/><circle cx="${a[0]}" cy="${a[1]}" r="${fs(4)}" fill="var(--accent)"/>`;if(w&&h)s+=tag(x0+w/2,y0-fs(8),fmt(w)+' × '+fmt(h))}
  if(S.guides&&S.guides.length){const ext=1e7;S.guides.forEach(g=>{const dx=g.b[0]-g.a[0],dy=g.b[1]-g.a[1],L=Math.hypot(dx,dy)||1,ux=dx/L*ext,uy=dy/L*ext;s+=`<line class="suguide" x1="${g.a[0]-ux}" y1="${g.a[1]-uy}" x2="${g.a[0]+ux}" y2="${g.a[1]+uy}"/>`})}
  if(SU.tp&&SU.tp.d){const g=suGuideAt(SU.tp.base,SU.tp.d),dx=g.b[0]-g.a[0],dy=g.b[1]-g.a[1],L=Math.hypot(dx,dy)||1,ext=1e7;s+=`<line class="suguide" style="stroke:var(--accent)" x1="${g.a[0]-dx/L*ext}" y1="${g.a[1]-dy/L*ext}" x2="${g.a[0]+dx/L*ext}" y2="${g.a[1]+dy/L*ext}"/>`+tag(SU.cur?SU.cur[0]:g.a[0],(SU.cur?SU.cur[1]:g.a[1])-fs(12),fmt(Math.abs(SU.tp.d)))}
  if(SU.sc){const c=SU.sc.c;s+=`<circle cx="${c[0]}" cy="${c[1]}" r="${fs(4)}" fill="var(--accent)"/>`;if(SU.cur)s+=`<line x1="${c[0]}" y1="${c[1]}" x2="${SU.cur[0]}" y2="${SU.cur[1]}" ${st('var(--accent)',true)}/>`+tag(SU.cur[0],SU.cur[1]-fs(12),'× '+(+SU.sc.f.toFixed(3)))}
  if(SU.arc){const A=SU.arc;if(!A.b)s+=`<line x1="${A.a[0]}" y1="${A.a[1]}" x2="${A.e[0]}" y2="${A.e[1]}" ${st('var(--accent)',true)}/>`;else{try{const q=wallPathPts(suArcWall(A.a,A.b,A.h));s+=`<path d="M${q.map(p=>p.join(' ')).join('L')}" ${st('var(--accent)',true)}/>`}catch(e){}}}
  if(SU.cir&&SU.cir.c&&SU.cir.r){const q=suCirPts(SU.cir.c,SU.cir.r,SU.cir.n,SU.cir.a0);s+=`<path d="M${q.map(p=>p.join(' ')).join('L')}Z" ${st('var(--accent)',true)}/><circle cx="${SU.cir.c[0]}" cy="${SU.cir.c[1]}" r="${fs(3)}" fill="var(--accent)"/>`+tag(SU.cir.c[0],SU.cir.c[1]-fs(10),'r '+fmt(SU.cir.r))}
  if(SU.rr&&SU.rr.b){const r=SU.rr;if(r.stage===1)s+=`<line x1="${r.a[0]}" y1="${r.a[1]}" x2="${r.b[0]}" y2="${r.b[1]}" ${st('var(--accent)',true)}/>`;else{const q=suRRPts(r.a,r.b,r.d);s+=`<path d="M${q.map(p=>p.join(' ')).join('L')}Z" ${st('var(--accent)',true)}/>`}}
  if(SU.of&&SU.of.pts){const q=SU.of.pts;s+=`<path d="M${q.map(p=>p.join(' ')).join('L')}${SU.of.closed?'Z':''}" ${st('var(--accent)',true)}/>`;const c=SU.cur||q[0];s+=tag(c[0],c[1]-fs(14),fmt(Math.abs(SU.of.d))+(SU.of.d<0?' in':' out'))}
  if(SU.zw){const a=SU.zw.a,b=SU.zw.b;s+=`<rect x="${Math.min(a[0],b[0])}" y="${Math.min(a[1],b[1])}" width="${Math.abs(b[0]-a[0])}" height="${Math.abs(b[1]-a[1])}" ${st('var(--accent)',true)}/>`}
  if(SU.er)SU.er.ids.forEach(id=>{const o=byId(id);if(!o)return;const b=objBox(o);s+=`<rect x="${b.x0}" y="${b.y0}" width="${b.x1-b.x0}" height="${b.y1-b.y0}" ${st('#d6332e')}/>`});
  return s+(SU.g||'')}

/* ---- pointer: these tools run ahead of the plan's own pointer handling ---- */
svg.addEventListener('pointerdown',ev=>{
  const rectTool=(tool==='room'||tool==='shape-rect')&&SU.rect;if((SU_TOOLS.indexOf(tool)<0||tool==='su-push')&&!rectTool)return;
  if(ev.button!==0||spaceDown)return;SU.wait=0;if(ev.pointerType==='touch'){const now=performance.now();pointers.forEach((p,id)=>{if(id!==ev.pointerId&&now-(p[2]||0)>3000)pointers.delete(id)});if(pointers.size>0){/* a second finger is a view gesture (pinch or pan), never a second click */SU.downAt=null;if(SU.er){SU.er=null;drawOverlay()}return}pointers.set(ev.pointerId,[ev.clientX,ev.clientY,now]);/* what an earlier touch had selected is no longer what a pinch puts back: it may be undone by now (found by the random actions on an iPad, 24 Dec 2026) */selBeforeTouch=null}
  ev.stopImmediatePropagation();ev.preventDefault();closePops();
  /* with a finger, what is in hand is put down as the finger lifts: until then a second finger makes it a pinch. The start of a turn may be a drag, so that acts at once */if(ev.pointerType==='touch'&&suBusy()&&!(SU.rt&&SU.rt.stage===1)){SU.cur=pointerWorld(ev);SU.downAt=[ev.clientX,ev.clientY];SU.wait=1;capPtr(svg,ev.pointerId);suPtrMove(ev);return}
  suPress(ev)},true);
function suPress(ev){const rectTool=(tool==='room'||tool==='shape-rect')&&SU.rect,w=pointerWorld(ev);SU.cur=w;SU.downAt=[ev.clientX,ev.clientY];
  if(ev.pointerType!=='mouse'&&suBusy()&&!SU.er)suPtrMove(ev);
  if(rectTool){const b=pointSnap(w,{alt:ev.altKey}).p;const a=SU.rect.a;SU.rect=null;rectFinish(a,b);updateHint();vcbSync();return}
  if(tool==='su-move'){if(SU.mv){suMoveCommit();SU.downAt=null;return}if(SU.sw){swDrop();SU.downAt=null;return}{const h=ev.target.closest('[data-id]'),o=h&&byId(h.dataset.id),g=!SU.pre&&o&&isWallish(o)&&!fixed(o)&&swMoveOK(o)&&swGrab(w,o,ev);if(g){swTake(g,o);return}}const l=suTargets(ev);if(!l){suMiss();if(!lockedHit(ev))toast(tT('Click')+' the object to move, or select first');return}suMoveStart(l,pointSnap(w,{alt:ev.altKey,ids:new Set(l.concat(carried(l)).map(o=>o.id))}).p);return}
  if(tool==='su-rotate'){if(!SU.rt){const l=suTargets(ev);if(!l){suMiss();if(!lockedHit(ev))toast('Select what to rotate first, or '+tT('click')+' it');return}suRotStart(l,pointSnap(w,{alt:ev.altKey}).p);return}
    if(SU.rt.stage===1){suRotRef(pointSnap(w,{alt:ev.altKey}).p);return}suRotCommit();SU.downAt=null;return}
  if(tool==='su-erase'){SU.er={ids:[]};try{capPtr(svg,ev.pointerId)}catch(e){}suEraseAt(ev);return}
  if(tool==='su-zwin'){if(SU.zw){suZoomWinEnd(w);return}SU.zw={a:w,b:w};return}
  if(tool==='su-arc'){const p=pointSnap(w,{alt:ev.altKey}).p;if(!SU.arc){SU.arc={a:p,b:null,h:0,e:p};updateHint();return}if(!SU.arc.b){if(Math.hypot(p[0]-SU.arc.a[0],p[1]-SU.arc.a[1])<100)return;SU.arc.b=p;updateHint();return}const A=SU.arc;SU.arc=null;checkpoint();const wl=suArcWall(A.a,A.b,A.h);S.objs.push(wl);sel=new Set([wl.id]);markDirty();clashDirty=true;render();renderInspector();updateHint();return}
  if(tool==='su-circle'||tool==='su-polygon'){const p=pointSnap(w,{alt:ev.altKey}).p;if(SU.cir&&SU.cir.c){suCirFinish();SU.downAt=null;return}const k=tool==='su-circle'?'circle':'poly';SU.cir={k,c:p,r:0,n:(SU.cir&&SU.cir.n)||+P['su'+k+'N']||(k==='circle'?24:6),a0:0};SU.typed='';updateHint();return}
  if(tool==='su-rrect'){const p=pointSnap(w,{alt:ev.altKey}).p;if(!SU.rr){SU.rr={a:p,b:null,stage:1,d:0};updateHint();return}if(SU.rr.stage===1){if(!SU.rr.b||Math.hypot(SU.rr.b[0]-SU.rr.a[0],SU.rr.b[1]-SU.rr.a[1])<100)return;SU.rr.stage=2;updateHint();return}const r=SU.rr;SU.rr=null;SU.lastShape={k:'rr'};suRoomAdd(suRRPts(r.a,r.b,r.d),'Room');return}
  if(tool==='su-scale'){if(SU.sc){suScaleCommit();SU.downAt=null;return}const l=suTargets(ev);if(!l){suMiss();if(!lockedHit(ev))toast('Select what to scale, or '+tT('click')+' it');return}suScaleStart(l,w);return}
  if(tool==='su-tape'){if(SU.tp){suTapeCommit();SU.downAt=null;return}suTapeStart(w);if(!SU.tp)suMiss();return}
  if(tool==='su-offset'){if(SU.of){suOffCommit();return}const el=ev.target.closest&&ev.target.closest('[data-id]');suOffStart(el?byId(el.dataset.id):null);if(!SU.of)suMiss();return}
}
/* what is in hand as a finger lands, and back to it when a second finger lands (tapBack, 230-tools-pointer.js) */
function suTapNote(){return SU?{busy:suBusy(),ref:!!SU.rt&&SU.rt.stage===1,d:SU.mv&&!SU.mv.akey&&SU.mv.d,deg:SU.rt?SU.rt.deg:0,f:SU.sc?SU.sc.f:0,last:SU.last,pre:SU.pre,g:SU.cedit?null:SU.gctx,chip:!!suChip&&!suChip.hidden}:null}
function suTapBack(t){if(!t||!SU)return;SU.wait=0;SU.downAt=SU.d3down=null;SU.d3wait=0;
  if(!t.busy){if(suBusy()){suCancelAll();if(is3D)suB3()}SU.pre=t.pre}
  else if(t.ref&&SU.rt&&SU.rt.stage===2){const r=SU.rt;if(r.copy)suRemove(r.copies.map(c=>c[0].id));else suRotApply(0);Object.assign(r,{stage:1,deg:0,copy:false,copies:[],orig:null});SU.pre=t.pre;suPopPast()}
  else if(SU.mv&&t.d)suMoveApply(t.d);else if(SU.rt&&SU.rt.stage===2)suRotApply(t.deg);else if(SU.sc)suScaleApply(t.f);
  SU.last=t.last;if(suChip&&!t.chip)suChip.hidden=true;if(t.g&&!SU.gctx)SU.gctx=t.g;updateHint();vcbSync()}
function suEraseAt(ev){const el=document.elementFromPoint(ev.clientX,ev.clientY);const h=el&&el.closest&&el.closest('[data-id]');const o=h?byId(h.dataset.id):null;if(o&&fixed(o))lockMsg();if(!o||fixed(o)||SU.er.ids.includes(o.id))return;SU.er.ids.push(o.id);drawOverlay()}
/* a named handler: a finger or Pencil does not hover, so a tap is passed through here first to say where it is (audit B5: tap, then tap did nothing on touch) */
function suPtrMove(ev){if(vcbEl&&!vcbEl.hidden&&!suBusy()&&!SU.typed&&!SU.last)requestAnimationFrame(()=>{if(vcbEl&&!suBusy()&&!SU.last&&!SU.typed&&vcbEl.querySelector('.v'))vcbEl.querySelector('.v').textContent=vcbValue()||' '});if(!SU_TOOLS.includes(tool)&&!SU.rect)return;if(ev.pointerType==='touch'&&pointers.size>1)return;const w=toWorld(ev);SU.cur=w;
  if(SU.er){suEraseAt(ev);return}
  if(SU.zw){SU.zw.b=w;drawOverlay();return}
  if(SU.of){suOffPreview(suOffDist(w));vcbSync();return}
  if(SU.arc){const p=pointSnap(w,{alt:ev.altKey}).p;if(!SU.arc.b)SU.arc.e=p;else{const[a,b]=[SU.arc.a,SU.arc.b],dx=b[0]-a[0],dy=b[1]-a[1],L=Math.hypot(dx,dy)||1;const d=Math.abs(((p[0]-a[0])*-dy+(p[1]-a[1])*dx)/L);SU.arc.h=suArcSign(a,b,p,Math.round(Math.min(d,L/2)/10)*10)}drawOverlay();vcbSync();updateHint();return}
  if(SU.cir&&SU.cir.c){const p=pointSnap(w,{alt:ev.altKey}).p;SU.cir.r=Math.round(Math.hypot(p[0]-SU.cir.c[0],p[1]-SU.cir.c[1]));SU.cir.a0=Math.atan2(p[1]-SU.cir.c[1],p[0]-SU.cir.c[0]);drawOverlay();vcbSync();updateHint();return}
  if(SU.rr){const p=pointSnap(w,{alt:ev.altKey}).p;if(SU.rr.stage===1)SU.rr.b=p;else{const[a,b]=[SU.rr.a,SU.rr.b],dx=b[0]-a[0],dy=b[1]-a[1],L=Math.hypot(dx,dy)||1;SU.rr.d=Math.round(((p[0]-a[0])*-dy+(p[1]-a[1])*dx)/L/10)*10}drawOverlay();vcbSync();return}
  if(SU.sc){const c=SU.sc.c,d=Math.hypot(w[0]-c[0],w[1]-c[1]);let f=d/SU.sc.r0;f=ev.altKey?Math.round(f*1000)/1000:Math.max(0.05,Math.round(f*20)/20);suScaleApply(f);vcbSync();return}
  if(SU.tp){SU.tp.d=suTapeDist(w);drawOverlay();vcbSync();updateHint();return}
  if(SU.sw){swMove(SU.sw,w,ev);vcbSync();return}
  if(SU.mv){const ex=new Set(SU.mv.orig.map(x=>x[0]).concat(SU.mv.copies.map(c=>c[0].id)));const sn=pointSnap(w,{alt:ev.altKey,ids:ex});SU.mv.raw=[sn.p[0]-SU.mv.base[0],sn.p[1]-SU.mv.base[1]];SU.g=sn.g;if(!sn.g&&!ev.altKey)SU.mv.raw=suBoxSnap(SU.mv.raw,SU.mv.copy?new Set(SU.mv.copies.map(c=>c[0].id)):ex);suMoveTo(SU.mv.raw,ev.shiftKey);vcbSync();return}
  if(SU.rt){if(SU.rt.stage===2)suRotApply(suRotAngle(w,ev.altKey));else drawOverlay();vcbSync();return}
  if(SU.rect){SU.cur=pointSnap(w,{alt:ev.altKey}).p;vcbSync()}
}
svg.addEventListener('pointermove',suPtrMove,true);
svg.addEventListener('pointercancel',()=>{SU.wait=0},true);
svg.addEventListener('pointerup',ev=>{if(SU.wait){SU.wait=0;suPress(ev);SU.downAt=null;return}if(SU.zw&&SU.downAt&&Math.hypot(ev.clientX-SU.downAt[0],ev.clientY-SU.downAt[1])>8){suZoomWinEnd(toWorld(ev));SU.downAt=null;return}if(SU.er){const ids=SU.er.ids;SU.er=null;if(ids.length){sel=new Set(ids);deleteSel(false);toast((ids.length===1?'Erased':`Erased ${ids.length}`)+delWith)}else render();return}
  /* press, drag, release also works: the release puts it down */
  if(SU.downAt&&Math.hypot(ev.clientX-SU.downAt[0],ev.clientY-SU.downAt[1])>8){if(SU.sc)suScaleCommit();else if(SU.tp)suTapeCommit();else if(SU.mv)suMoveCommit();else if(SU.sw)swDrop();else if(SU.rt&&SU.rt.stage===2)suRotCommit()}SU.downAt=null},true);

/* ---- keys ---- */
function suKey(e,k,mod){
  if(e.key==='Control'&&!e.repeat&&(SU.mv||(SU.rt&&SU.rt.stage===2))){e.preventDefault();suCopyToggle();return true}
  /* before the first click too, as SketchUp takes it: pressed and let go by itself, or held while clicking. With another key after it, it was that key's (Ctrl+Z) */if(e.key==='Control'&&!e.repeat&&!SU.sw&&(tool==='su-move'||tool==='su-rotate'))SU.ctl=true;
  if(mod)return false;
  /* a length typed for the line in hand: its unit too. No letter goes to the tools until it is entered or rubbed out */if(typed&&lineOn()&&/^[a-z ,;*/]$/i.test(e.key)){if(/^[mc ]$/i.test(e.key)||pvComma(e.key)){typed+=k;updateHint();drawOverlay()}if(k===' '&&SU)SU.spaceUsed=true;e.preventDefault();return true}
  if(e.key==='Escape'&&SU.gctx&&!SU.typed&&!suBusy()){e.preventDefault();suGroupLeave();return true}
  if(SU.mv&&/^Arrow/.test(e.key)){e.preventDefault();const m=SU.mv;if(e.key==='ArrowRight')m.akey=m.akey==='x'?null:'x';else if(e.key==='ArrowLeft')m.akey=m.akey==='y'?null:'y';else if(e.key==='ArrowUp'&&!is3D)toast('Blue axis is height: use Move in 3D');else if(e.key==='ArrowUp'&&is3D){m.akey=m.akey==='z'?null:'z';if(m.akey==='z'){m.d=[0,0];suMoveApply([0,0])}else m.z0.forEach(([id,z])=>{const o=byId(id);if(o){if(z)o.z=z;else delete o.z}});toast(m.akey==='z'?'Blue axis: move up or down to lift':'Blue axis off');updateHint();return true}else toast('Parallel lock comes with the full snap hints');if(m.raw)suMoveTo(m.raw,e.shiftKey);updateHint();return true}
  if(e.key==='F8'&&suOn()){e.preventDefault();suPrevView();return true}
  if((tool==='su-circle'||tool==='su-polygon')&&!SU.cir&&/^[0-9]$/.test(e.key)&&!suLastOK())SU.cir={k:tool==='su-circle'?'circle':'poly',c:null,r:0,n:+P['su'+(tool==='su-circle'?'circle':'poly')+'N']||(tool==='su-circle'?24:6),a0:0};
  const live=suBusy()||suLastOK()||(SU.rect&&(tool==='room'||tool==='shape-rect'));
  if(live&&!SU.er){
    if(/^[0-9.,;]$/.test(e.key)||((e.key==='s'||e.key==='S')&&/^\d+$/.test(SU.typed)&&(tool==='su-circle'||tool==='su-polygon'))||(e.key==='-'&&!SU.typed)||((e.key==='x'||e.key==='X'||e.key==='*'||e.key==='/')&&!SU.typed&&!SU.rect)){SU.typed+=e.key;updateHint();vcbSync();e.preventDefault();return true}
    /* the rest of a value: a unit (3m, 4m,3m), copies the other way round (5x, 5/). Any other letter waits: a value is being typed, so it is not a tool */if(SU.typed&&/^[a-z */]$/i.test(e.key)){if(/^[mc ]$/i.test(e.key)&&/[\d,;mc ]$/i.test(SU.typed)||/^[x*/]$/i.test(e.key)&&/^\d+$/.test(SU.typed)&&!SU.rect)SU.typed+=k;if(k===' ')SU.spaceUsed=true;updateHint();vcbSync();e.preventDefault();return true}
    if(SU.typed&&e.key==='Backspace'){SU.typed=SU.typed.slice(0,-1);updateHint();vcbSync();e.preventDefault();return true}
    if(SU.typed&&e.key==='Enter'){e.preventDefault();suApplyTyped();vcbSync();return true}
    if(e.key==='Escape'&&SU.arc&&!SU.typed){e.preventDefault();SU.arc=null;render();updateHint();return true}
  if(e.key==='Escape'&&(SU.cir||SU.rr)&&!SU.typed){/* a circle with no centre yet is only a typed number of sides: Esc drops it and goes on to leave the tool */const ph=!SU.rr&&SU.cir&&!SU.cir.c;SU.cir=null;SU.rr=null;render();updateHint();if(ph)return false;e.preventDefault();return true}
  if(e.key==='Escape'){e.preventDefault();if(SU.typed){SU.typed=''}else if(SU.sc)suScaleCancel();else if(SU.tp){SU.tp=null;render()}else if(SU.of){SU.of=null;render()}else if(SU.pp)suPPCancel();else if(SU.mv)suMoveCancel();else if(SU.sw)swCancel(SU.sw);else if(SU.rt)suRotCancel();else if(SU.rect){SU.rect=null;render()}else{SU.last=null;updateHint();vcbSync();return false}updateHint();vcbSync();return true}}
  if(!suOn()||e.altKey)return false;
  if(tool==='place'&&(k==='r'||k==='x'))return false;
  /* C makes the road, fence or path curved, as its hint says (380-keyboard.js) */if((tool==='road'||tool==='fence'||tool==='path')&&k==='c')return false;
  /* SketchUp's default keys. StoreyBook's own keys that do not clash keep working */
  const map={l:'poly',r:'room',m:'su-move',q:'su-rotate',e:'su-erase',t:'su-tape',b:'paint',h:'pan',f:'su-offset',s:'su-scale',c:'su-circle',a:'su-arc'};
  if(map[k]&&!e.shiftKey){setTool(map[k]);return true}
  if(k==='o'&&!e.shiftKey){if(!is3D)set3D(true);if(!d3Asking())toast('Orbit: drag in the 3D view · Tab goes back to the plan');return true}
  if(k==='p'&&!e.shiftKey){setTool('su-push');return true}
  if(k==='z'&&e.shiftKey){if(is3D)frame3D('persp');else fit();return true}
  if(k==='g'&&!e.shiftKey){suCompMake();return true}
  if(k==='k'&&!e.shiftKey){$('#t-lib').click();return true}
  return false}

/* ---- the welcome card and cheat sheet ---- */
const SU_SHEET=[['Select','Space','Space (tap)','select'],['Line','L','L · walls','poly'],['Rectangle','R','R · room, click two corners or type 4000,3000','room'],['Move','M','M · Ctrl copies, then x5','su-move'],['Rotate','Q','Q · protractor, type an angle','su-rotate'],['Eraser','E','E · click or drag across','su-erase'],['Tape measure','T','T · click an edge and pull out a guide line; type the distance','su-tape'],['Dimension','','Measure button in the toolbar','measure'],['Scale','S','S · click the selection, pull, type a factor such as 1.5','su-scale'],['Search','','Ctrl+K (S is Scale with SketchUp keys)',''],['Paint bucket','B','B · search Materials for named colours','paint'],['Styles','','search Style: shaded, hidden line, sketchy edges',''],['Pan','H','H, or hold Space and drag','pan'],['Orbit','O','O opens 3D','3d'],['Arc','A','A · click both ends, then how far it bows; type the bulge; makes a curved wall','su-arc'],['Circle','C','C · round room: click the centre, then the radius, or type it; type 12s for 12 sides','su-circle'],['Polygon','','Search Polygon · type 6s for six sides','su-polygon'],['Rotated rectangle','','Search Rotated rectangle · two clicks for one side, then the depth','su-rrect'],['Ceiling plan','','search Ceiling (C is Circle with SketchUp keys)',''],['Offset','F','F · room outline or wall in or out, type a distance','su-offset'],['Zoom extents','Shift+Z','Shift+Z','fit'],['Make component','G','G · copies share one definition; double-click a copy to edit them all','comp'],['Make group','','right-click › Make group','group'],['Outliner','','search Outliner · components, groups and rooms; Purge unused',''],['Push/Pull','P','P · item height; wall or floor sets floor to ceiling; type a value','su-push'],['Components','','Library: K, or the Library button','lib']];
/* the StoreyBook key for each tool in the sheet ('' when it has no key: Search, the dock or the right-click menu reach it) */
const SB_SHEET={'Select':['V','V · or tap Select'],'Line':['W','W · Walls'],'Rectangle':['D','D · Room, drag corner to corner'],'Move':['','drag the item, or Search "Move"'],'Rotate':['R','R turns it 90° · Search "Rotate" for any angle'],'Eraser':['Delete','Delete, or the bin button'],'Tape measure':['','Search "Tape measure"'],'Dimension':['M','M · Measure'],'Scale':['','Search "Scale"'],'Search':['S','S or Ctrl+K'],'Paint bucket':['P','P · Paint'],'Styles':['','Search "Style"'],'Pan':['H','H, or hold Space and drag'],'Orbit':['3','3 or Tab opens 3D'],'Arc':['','Search "Arc", or U for a curve'],'Circle':['','Search "Circle"'],'Polygon':['','Search "Polygon"'],'Rotated rectangle':['','Search "Rotated rectangle"'],'Ceiling plan':['C','C'],'Offset':['','Search "Offset"'],'Zoom extents':['F','F · Fit'],'Make component':['','Search "Make component"'],'Make group':['','right-click › Make group'],'Outliner':['','Search "Outliner"'],'Push/Pull':['','the Push/Pull button, or Search'],'Components':['L','L · Library']};
/* the key-set card: two buttons show either set's keys for every tool; Confirm keeps the one on show (Jeff, 27 Nov 2026).
   Audit X7: the choice is how the tools work (click, move, click or press and drag) as much as which keys, so the heading and buttons say that; a touch screen gets
   one sentence for each choice and no keyboard table; a phone, where the tutorial does not run, is offered the user guide; and closing the first-run card with ✕ or Esc
   says which way is on and where to change it */
function suSheetShut(m,said){m.hidden=true;if(m.dataset.then){delete m.dataset.then;setTimeout(startRoom,0)}if(m.dataset.first&&!said){m.dataset.first='';toast((suOn()?'SketchUp-style tools are on':'StoreyBook tools are on')+'. Change this in Settings › Key bindings')}}
function suSheetEl(){let m=$('#su-modal');if(!m){m=document.createElement('div');m.id='su-modal';m.className='keys-modal';m.hidden=true;m.setAttribute('data-keep','');m.setAttribute('role','dialog');m.setAttribute('aria-modal','true');m.setAttribute('aria-labelledby','su-h');document.body.appendChild(m);
    m.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const a=b.dataset.su;if(a==='x'){suSheetShut(m);return}if(a==='tut'||a==='guide'){P.suWelcome=1;savePrefs();suSheetShut(m,true);if(a==='guide')openGuide();else tutOpen();return}
      if(a==='su'||a==='sb'){m.dataset.pick=a;m._draw();return}
      if(a==='ok'){P.suKeys=m.dataset.pick==='su';P.suWelcome=1;savePrefs();suTips();suSheetShut(m,true);toast(P.suKeys?'SketchUp keys on':'StoreyBook keys on');updateHint();vcbSync()}})}
  return m}
function suSheetOpen(first){const m=suSheetEl();
  m.dataset.pick=suOn()?'su':'sb';m.dataset.first=first?'1':'';
  const td='padding:4px;border-top:1px solid var(--line)';
  m._draw=function(){const su=m.dataset.pick==='su';
    const rows=TOUCH?'':SU_SHEET.map(r=>{const k=su?[r[1],r[2]]:(SB_SHEET[r[0]]||['','Search "'+r[0]+'"']);return `<tr><td style="${td}">${esc(r[0])}</td><td style="${td}"><kbd>${esc(k[0]||'–')}</kbd></td><td style="${td}">${esc(k[1])}</td></tr>`}).join('');
    const say=TOUCH?(su?/* the box is left out where the screen is narrow (#vcb, below) */matchMedia('(max-width:820px)').matches?'Tap to pick up, tap to put down. Type exact sizes in Details, and the length of a wall in the bar that shows while you draw it.':'Tap to pick up, tap to put down, then tap the Measurements box to type an exact size.':'Press and drag to draw, move and resize. Sizes are typed in Details.')
      :(su?"The tools work the way SketchUp's do: click to pick up, click to put down, and type a value straight after into the Measurements box at the bottom right. Rooms and walls are still StoreyBook objects, so the MIG, PSM, fire and cost checks keep working.":"StoreyBook's own tools and keys: press and drag to draw, move and resize; one letter per tool; R turns 90°. Every SketchUp tool is still there through Search.");
    m.innerHTML=`<div class="keys-card" style="height:auto;max-width:560px"><div class="keys-head"><h3 id="su-h">${m.dataset.first?'How should the tools work?':'Keys and tools'}</h3><span style="flex:1"></span><button class="btn icon ghost sm" type="button" data-su="x" aria-label="Close">✕</button></div>
      <div style="display:flex;gap:8px;flex-wrap:wrap;padding:12px 16px 0" role="group" aria-label="How the tools work"><button class="btn${su?' primary':''}" type="button" data-su="su" aria-pressed="${su}">Like SketchUp (${TOUCH?'tap, then tap':'click, move, click'})</button><button class="btn${su?'':' primary'}" type="button" data-su="sb" aria-pressed="${!su}">StoreyBook (press and drag)</button></div>
      <div style="padding:10px 16px 14px;max-height:52vh;overflow:auto">
      <p class="muted" style="margin:0 0 8px">${say}</p>
      ${TOUCH?`<p class="muted" style="margin:8px 0 0">You can change this later in Settings › Key bindings.</p>`:`<table class="kv-t" style="width:100%;border-collapse:collapse;font-size:13px"><thead><tr><th style="text-align:left;padding:4px">Tool</th><th style="text-align:left;padding:4px">Key</th><th style="text-align:left;padding:4px">How</th></tr></thead><tbody>${rows}</tbody></table>
      <p class="muted" style="margin:8px 0 0">${su?'Red and green lines show you are on an axis. Shift locks it. Alt turns snapping off. ':''}Search (<kbd>Ctrl K</kbd>${su?'':', or <kbd>S</kbd>'}) finds every command. You can change this later in Settings › Key bindings.</p>`}</div>
      <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center;padding:0 16px 14px">${PHONE()?'<button class="btn ghost" type="button" data-su="guide">Open the user guide</button>':'<button class="btn ghost" type="button" data-su="tut">Take the tutorial</button>'}<span style="flex:1"></span><button class="btn primary" type="button" data-su="ok">Confirm ${su?'SketchUp':'StoreyBook'} ${TOUCH?'tools':'keys and tools'}</button></div></div>`;
    setTimeout(()=>{const b=m.querySelector('[data-su=ok]');if(b)b.focus()},0)};
  m._draw();m.hidden=false;if(first&&!P.suWelcome){P.suWelcome=1;savePrefs()}}
/* every tooltip names only keys that work in the key set in use (audit X2: "Search commands (S)" started Scale, "Text label (T)" the tape measure).
   [StoreyBook keys, SketchUp keys]; the SketchUp word for a thing goes after a dot, so the names on the buttons stay the same for everyone (audit X6) */
const TIPS={select:['Select and move (V)','Select and move (Space, or V)'],
  room:['Rooms by dragging rectangles, one after another (D)','Room: click one corner, then the opposite one, or drag; one after another (R) · SketchUp: Rectangle'],
  poly:['Walls, free-form. Click corners, type lengths, Enter to end (W)','Walls, free-form. Click corners, type lengths, Enter to end (L) · SketchUp: Line'],
  shape:['Custom shape (G)','Custom shape · Search: Shape'],
  measure:['Measure: a dimension that stays on the plan (M)','Measure: a dimension that stays on the plan · Search: Dimension'],
  text:['Text label (T)','Text label · Search: Text'],
  paint:['Paint: click a wall, floor, door or item to colour it (P). Alt-click to pick a colour','Paint: click a wall, floor, door or item to colour it (B). Alt-click to pick a colour · SketchUp: Paint bucket'],
  'su-move':['Move: click what to move, then click where it goes · Search: Move','Move: click what to move, then click where it goes (M)'],
  'su-rotate':['Rotate to any angle: click the centre, a starting direction, then turn · Search: Rotate','Rotate to any angle: click the centre, a starting direction, then turn (Q)'],
  'su-erase':['Eraser: click, or drag across, what to delete · Search: Eraser','Eraser: click, or drag across, what to delete (E)'],
  'su-push':['Push/Pull: the height of an item, a wall or a floor · Search: Push/Pull','Push/Pull: the height of an item, a wall or a floor (P)'],
  '#b-find':['Search commands (S, or Ctrl+K)','Search commands (Ctrl+K)'],
  '#t-lib':['Furniture library (Q to search and add, L to show or hide)','Furniture library (K to show or hide) · SketchUp: Components'],
  '#t-rcp':['Ceiling plan: fade furniture and work on lights, services and cameras (C)','Ceiling plan: fade furniture and work on lights, services and cameras · Search: Ceiling'],
  '#t-layers':['Tags: show or hide each kind of thing','Tags: show or hide each kind of thing'],
  '#t-insp':['Details: the selection, floors, checks, schedule and review (I)','Details: the selection, floors, checks, schedule and review (I) · SketchUp: Entity Info']};
function suTipTitles(){const i=suOn()?1:0;Object.keys(TIPS).forEach(k=>{const b=k[0]==='#'?$(k):$(`.dock [data-tool="${k}"]`);if(b)b.setAttribute('title',TIPS[k][i])})}
function suTips(){suNames();try{suScenesBar()}catch(e){}{const sl=$('#s-keys');if(sl)sl.value=suOn()?'su':'sb'}suTipTitles()}
/* the three SketchUp tools that StoreyBook did not have get dock buttons after Select */
(()=>{const d=$('.dock [data-tool="select"]');if(!d)return;const ic={'su-move':'<path d="M12 3v18M3 12h18M12 3l-3 3M12 3l3 3M12 21l-3-3M12 21l3-3M3 12l3-3M3 12l3 3M21 12l-3-3M21 12l-3 3"/>','su-rotate':'<path d="M20 12a8 8 0 1 1-3-6.2"/><path d="M20 4v5h-5"/>','su-erase':'<path d="M4 16l8-8 6 6-6 6H8z"/><path d="M14 20h6"/>'};
  const lab={'su-move':'Move','su-rotate':'Rotate','su-erase':'Eraser'};let at=d;
  ic['su-push']='<path d="M5 20h14"/><path d="M7 16V9h10v7"/><path d="M12 3v8M9 6l3-3 3 3"/>';lab['su-push']='Push/Pull';
  ['su-move','su-rotate','su-erase','su-push'].forEach(t=>{const b=document.createElement('button');b.type='button';b.className=d.className.replace(/\bon\b/,'').trim();b.dataset.tool=t;b.setAttribute('title',TIPS[t][0]);b.innerHTML=`<svg class="ic" viewBox="0 0 24 24">${ic[t]}</svg>${{'su-move':'Move','su-rotate':'Rotate','su-erase':'Eraser','su-push':'Push/Pull'}[t]}`;b.addEventListener('click',()=>setTool(t));at.after(b);at=b})})();
/* straight away, not only at the 600 ms pass below: the page's own tooltips name StoreyBook keys, and the right panel is Details, not Inspector */
try{$('#d-insp').setAttribute('aria-label','Details');suTipTitles()}catch(e){}
(()=>{const st=document.createElement('style');st.textContent=`#vcb{position:absolute;right:max(12px,env(safe-area-inset-right,0px));bottom:calc(14px + env(safe-area-inset-bottom,0px));z-index:9;display:flex;gap:8px;align-items:center;background:var(--panel);border:1px solid var(--hair);border-radius:var(--r-pill);padding:5px 14px;font-size:12px;min-width:170px;max-width:240px;pointer-events:none;box-shadow:0 1px 3px rgba(0,0,0,.12)}.su-on .coords{visibility:hidden}#vcb[hidden]{display:none}#vcb .l{color:var(--muted)}#vcb .v{margin-left:auto;font-variant-numeric:tabular-nums;font-weight:500}#vcb.typing{border-color:var(--accent)}#vcb.typing .v{color:var(--accent)}.coords{pointer-events:none}/* iPad split view and small tablets held upright: the header wraps to a third row there, so sheets are capped lower to leave 45% of the screen for the plan */@media (min-width:481px) and (max-width:820px) and (orientation:portrait){#main .drawer,#main .psheet{max-height:max(130px,calc(55vh - 272px))!important}}@media (max-width:820px){#vcb{display:none}}/* on a touch screen the box is tapped to type a value (no keyboard is there to type into it otherwise), and Copy stands in for tapping Ctrl */html.touch #vcb{pointer-events:auto;cursor:pointer;min-height:40px;max-width:320px;font-size:13px}html.touch #vcb .v{min-width:60px;text-align:right}#vcb input{width:110px;font:inherit;padding:4px 6px 4px 11px;border:1px solid var(--accent);border-radius:var(--r-pill);background:var(--bg);color:var(--fg)}#vcb .cp{pointer-events:auto;font:inherit;padding:5px 12px;border-radius:var(--r-pill);border:1px solid var(--line);background:var(--bg);color:var(--fg)}#vcb .cp.on{background:var(--accent);color:var(--accent-ink);border-color:var(--accent)}#vcb .cp[hidden]{display:none}`;document.head.appendChild(st)})();
setTimeout(()=>{suTips();vcbSync();if(!TESTHOOK&&!P.suWelcome)startOpen(true)},600);

/* ---- test 2: selection rules, flip, zoom window, previous view, hide and isolate, SketchUp names ---- */
/* Ctrl adds, Shift adds or removes, Ctrl+Shift removes (StoreyBook keys: Shift or Ctrl add or remove) */
function suSelMode(ev){if(multiMode||!suOn())return'tog';const c=ev.ctrlKey||ev.metaKey,sh=ev.shiftKey;return c&&sh?'sub':c?'add':'tog'}
function suPushView(){const v={x:V.x,y:V.y,k:V.k},l=SU.views[SU.views.length-1];if(l&&l.x===v.x&&l.y===v.y&&l.k===v.k)return;SU.views.push(v);if(SU.views.length>30)SU.views.shift()}
function suPrevView(){if(is3D)return toast('Previous view works on the plan');const v=SU.views.pop();if(!v)return toast('No earlier view');V.x=v.x;V.y=v.y;V.k=v.k;applyView();render()}
function suZoomWinEnd(w){const a=SU.zw.a;SU.zw=null;const b={x0:Math.min(a[0],w[0]),y0:Math.min(a[1],w[1]),x1:Math.max(a[0],w[0]),y1:Math.max(a[1],w[1])};if((b.x1-b.x0)*V.k<10||(b.y1-b.y0)*V.k<10){toast('Drag a larger box');render();return}fitBox(b);setTool('select')}
function suZoomSel(){const l=selList();if(!l.length)return;const b=unionBox(l);if(!b)return;const p=Math.max(500,(b.x1-b.x0+b.y1-b.y0)*0.08);fitBox({x0:b.x0-p,y0:b.y0-p,x1:b.x1+p,y1:b.y1+p})}
/* mirror the selection about its own centre: red flips x, green flips y. Rooms take their contents */
function suFlip(axis){let l=selList().filter(o=>!fixed(o));if(!l.length)return;const b=unionBox(l);l=l.concat(carried(l));checkpoint();const cx=(b.x0+b.x1)/2,cy=(b.y0+b.y1)/2;
  homesFlipped(l);l.forEach(o=>flipObj(o,axis,cx,cy));
  markDirty();clashDirty=true;render();renderInspector();if(is3D)build3D();toast(axis==='x'?'Flipped along red':'Flipped along green')}
/* one thing mirrored about a point: left and right change places ('x') or top and bottom ('y') */
function flipObj(o,axis,cx,cy){const n=d=>+(((d%360)+360)%360).toFixed(3),F=p=>axis==='x'?[Math.round(2*cx-p[0]),p[1]]:[p[0],Math.round(2*cy-p[1])];
  if(o.t==='item'||o.t==='text'){const q=F([o.x,o.y]);o.x=q[0];o.y=q[1];o.r=n(axis==='x'?-(o.r||0):180-(o.r||0));if(o.t==='item'){if(o.flip)delete o.flip;else o.flip=true}else if(!o.r)delete o.r}
    else if(o.t==='room'||o.t==='wall'||o.t==='trunk'){o.pts=o.pts.map(F);if(Array.isArray(o.bulge))o.bulge=o.bulge.map(v=>v?-v:v)}
    else if(o.t==='dim'){o.a=F(o.a);o.b=F(o.b)}}
function suHide(iso){const keep=selList();if(!keep.length)return;const ids=new Set(keep.concat(carried(keep)).map(o=>o.id));
  if(iso)S.objs.forEach(o=>{if(!ids.has(o.id))SU.hidden.add(o.id)});else ids.forEach(id=>SU.hidden.add(id));if(!iso)sel.clear();clashDirty=true;render();renderInspector();updateHint();if(is3D)build3D();toast(`${iso?'Everything else hidden':'Hidden'} · ${TOUCH?'press and hold the plan':'right-click'} › Unhide all`)}
function suUnhide(){SU.hidden.clear();clashDirty=true;render();renderInspector();updateHint();if(is3D)build3D();toast('Everything shown')}
$('#ctxmenu').addEventListener('click',e=>{const b=e.target.closest('[data-cm]');if(!b||!/^su-/.test(b.dataset.cm))return;const a=b.dataset.cm;$('#ctxmenu').hidden=true;
  if(a==='su-comp')suCompMake();else if(a==='su-cedit'){const o=selList().find(x=>x.cmp);if(o)suGroupEnter(o.gid)}else if(a==='su-cuniq')suCompUnique();else if(a==='su-cexp')suCompExplode();else if(a==='su-scene')suSceneAdd();else if(a==='su-guidesx')suGuidesClear();else if(a==='su-offset'){const o=selList()[0];setTool('su-offset');suOffStart(o)}else if(a==='su-zsel')suZoomSel();else if(a==='su-flipx')suFlip('x');else if(a==='su-flipy')suFlip('y');else if(a==='su-hide')suHide(false);else if(a==='su-iso')suHide(true);else if(a==='su-unhide')suUnhide();else if(a==='su-zwin')setTool('su-zwin');else if(a==='su-prev')suPrevView()});
/* one set of names for everyone: Details, Tags and Design axes (audit X6; the owner's decision; Layers renamed Tags as in SketchUp, owner 19 Dec 2026). The SketchUp words (Entity Info, Tags, Axes tool) are in the
   tooltips and are found by Search. Only the middle mouse button still follows the key set: it orbits in 3D with SketchUp keys */
function suNames(){const on=suOn();if(T3&&T3.controls&&T3.THREE)T3.controls.mouseButtons.MIDDLE=on?T3.THREE.MOUSE.ROTATE:T3.THREE.MOUSE.PAN}
/* 3D: a double click of the middle button centres the orbit on that point */
$('#v3c')&&$('#v3c').addEventListener('auxclick',e=>{if(e.button!==1||e.detail<2||!suOn()||!T3||WALK.on)return;const p=floorAt(e);if(!p)return;const c=T3.controls,nx=p[0]*0.001,nz=p[1]*0.001,dx=nx-c.target.x,dz=nz-c.target.z;c.target.x+=dx;c.target.z+=dz;T3.camera.position.x+=dx;T3.camera.position.z+=dz;c.update();toast('Orbit centred here')});
/* ---- inference: the point hints SketchUp users read without thinking ---- */
const SU_IC={end:['#2f9a3a','Endpoint'],mid:['#0aa5c8','Midpoint'],edge:['#d6332e','On Edge'],par:['#c83ab4','Parallel to edge'],perp:['#c83ab4','Perpendicular to edge'],int:['#1b6fd1','Intersection']};
function suSegs(ids,exV){const out=[];S.objs.forEach(o=>{if(ids&&ids.has(o.id))return;if(!visible(o))return;if(exV&&exV.o===o){still(o,exV).forEach(sg=>out.push(sg));return}if(o.t==='room'&&o.pts)o.pts.forEach((p,i)=>out.push([p,o.pts[(i+1)%o.pts.length]]));else if(o.t==='wall')wallSegs(o).forEach(sg=>out.push(sg))});(S.guides||[]).forEach(g=>{const dx=g.b[0]-g.a[0],dy=g.b[1]-g.a[1],L=Math.hypot(dx,dy)||1,e=1e6;out.push([[g.a[0]-dx/L*e,g.a[1]-dy/L*e],[g.a[0]+dx/L*e,g.a[1]+dy/L*e]])});return out}
function suMark(p,k){const [c,l]=SU_IC[k],r=fs(5);const shape=k==='end'?`<rect x="${p[0]-r}" y="${p[1]-r}" width="${2*r}" height="${2*r}" fill="${c}" fill-opacity=".25" stroke="${c}" stroke-width="1.6" vector-effect="non-scaling-stroke"/>`:k==='mid'?`<path d="M${p[0]} ${p[1]-r*1.3}L${p[0]+r*1.2} ${p[1]+r}L${p[0]-r*1.2} ${p[1]+r}Z" fill="${c}" fill-opacity=".25" stroke="${c}" stroke-width="1.6" vector-effect="non-scaling-stroke"/>`:k==='int'?`<path d="M${p[0]-r} ${p[1]-r}L${p[0]+r} ${p[1]+r}M${p[0]+r} ${p[1]-r}L${p[0]-r} ${p[1]+r}" stroke="${c}" stroke-width="2" vector-effect="non-scaling-stroke"/>`:`<path d="M${p[0]} ${p[1]-r}L${p[0]+r} ${p[1]}L${p[0]} ${p[1]+r}L${p[0]-r} ${p[1]}Z" fill="${c}" fill-opacity=".25" stroke="${c}" stroke-width="1.6" vector-effect="non-scaling-stroke"/>`;
  return shape+`<text class="sulab" x="${p[0]+fs(9)}" y="${p[1]-fs(9)}" font-size="${fs(11)}" fill="${c}" stroke="var(--bg)" stroke-width="${fs(3)}" paint-order="stroke">${l}</text>`}
function suInfer(w,tol,T,opt){const ids=opt.ids||null;let verts=T.verts;if(polyPts&&polyPts.length>1)verts=verts.concat(polyPts.slice(0,-1));
  let b=null;verts.forEach(v=>{const d=Math.hypot(v[0]-w[0],v[1]-w[1]);if(d<tol&&(!b||d<b.d))b={d,v}});if(b)return{p:[b.v[0],b.v[1]],g:suMark(b.v,'end'),k:'end'};
  const segs=suSegs(ids,opt.exV).filter(([a,c])=>w[0]>=Math.min(a[0],c[0])-tol&&w[0]<=Math.max(a[0],c[0])+tol&&w[1]>=Math.min(a[1],c[1])-tol&&w[1]<=Math.max(a[1],c[1])+tol);
  let m=null;segs.forEach(([a,c])=>{const q=[(a[0]+c[0])/2,(a[1]+c[1])/2],d=Math.hypot(q[0]-w[0],q[1]-w[1]);if(d<tol&&(!m||d<m.d))m={d,q}});if(m)return{p:[Math.round(m.q[0]),Math.round(m.q[1])],g:suMark(m.q,'mid'),k:'mid'};
  /* two edges crossing near the pointer */
  const near=segs.map(sg=>{const[a,c]=sg,dx=c[0]-a[0],dy=c[1]-a[1],L2=dx*dx+dy*dy;if(!L2)return null;const t=Math.max(0,Math.min(1,((w[0]-a[0])*dx+(w[1]-a[1])*dy)/L2)),q=[a[0]+dx*t,a[1]+dy*t],d=Math.hypot(q[0]-w[0],q[1]-w[1]);return d<tol?{sg,q,d}:null}).filter(Boolean).sort((x,y)=>x.d-y.d);
  for(let i=0;i<near.length;i++)for(let j=i+1;j<near.length;j++){const X=suCross(near[i].sg,near[j].sg);if(X&&Math.hypot(X[0]-w[0],X[1]-w[1])<tol)return{p:[Math.round(X[0]),Math.round(X[1])],g:suMark(X,'int'),k:'int'}}
  if(near.length){const q=near[0].q;return{p:[Math.round(q[0]),Math.round(q[1])],g:suMark(q,'edge'),k:'edge'}}
  /* while drawing walls: parallel or perpendicular to an edge of the plan */
  if(polyPts&&polyPts.length){const o=polyPts[polyPts.length-1],vx=w[0]-o[0],vy=w[1]-o[1],L=Math.hypot(vx,vy);if(L*V.k>20){const ang=Math.atan2(vy,vx);let best=null;
    suSegs(ids).forEach(([a,c])=>{const sa=Math.atan2(c[1]-a[1],c[0]-a[0]);if(Math.abs(Math.sin(sa))<1e-6||Math.abs(Math.cos(sa))<1e-6)return;[[0,'par'],[Math.PI/2,'perp']].forEach(([off,k])=>{const t=sa+off;let dd=((ang-t)%Math.PI+Math.PI*1.5)%Math.PI-Math.PI/2;if(Math.abs(dd)<0.035&&(!best||Math.abs(dd)<Math.abs(best.dd)))best={dd,t,k}})});
    if(best){const ux=Math.cos(best.t),uy=Math.sin(best.t),pr=vx*ux+vy*uy,q=[Math.round(o[0]+ux*pr),Math.round(o[1]+uy*pr)];return{p:q,g:`<line x1="${o[0]}" y1="${o[1]}" x2="${q[0]}" y2="${q[1]}" stroke="#c83ab4" stroke-dasharray="6 4" stroke-width="1.4" vector-effect="non-scaling-stroke"/>`+suMark(q,best.k),k:best.k}}}}
  return null}
function suCross(s1,s2){const[a,b]=s1,[c,d]=s2,r=[b[0]-a[0],b[1]-a[1]],q=[d[0]-c[0],d[1]-c[1]],den=r[0]*q[1]-r[1]*q[0];if(Math.abs(den)<1e-9)return null;const t=((c[0]-a[0])*q[1]-(c[1]-a[1])*q[0])/den,u=((c[0]-a[0])*r[1]-(c[1]-a[1])*r[0])/den;if(t<-0.001||t>1.001||u<-0.001||u>1.001)return null;return[a[0]+r[0]*t,a[1]+r[1]*t]}

/* ---- Offset (F): a new outline a set distance inside or outside a room, or beside a wall; the original stays ---- */
function suOffsetPts(pts,d,closed){const n=pts.length;if(n<2)return null;let sg=1;if(closed){sg=polyArea(pts)>0?1:-1;if(polyArea(pts)===0)return null}
  /* edge normals pointing out of the room (closed) or to the left (open) */
  const off=[];for(let i=0;i<(closed?n:n-1);i++){const a=pts[i],b=pts[(i+1)%n],dx=b[0]-a[0],dy=b[1]-a[1],L=Math.hypot(dx,dy);if(!L)return null;const nx=dy/L*sg,ny=-dx/L*sg;off.push([[a[0]+nx*d,a[1]+ny*d],[b[0]+nx*d,b[1]+ny*d]])}
  const line=(s1,s2)=>{const[a,b]=s1,[c,e]=s2,r=[b[0]-a[0],b[1]-a[1]],q=[e[0]-c[0],e[1]-c[1]],den=r[0]*q[1]-r[1]*q[0];if(Math.abs(den)<1e-9)return[b[0],b[1]];const t=((c[0]-a[0])*q[1]-(c[1]-a[1])*q[0])/den;return[a[0]+r[0]*t,a[1]+r[1]*t]};
  const out=[];if(closed){for(let i=0;i<n;i++)out.push(line(off[(i-1+n)%n],off[i]))}else{out.push(off[0][0]);for(let i=1;i<off.length;i++)out.push(line(off[i-1],off[i]));out.push(off[off.length-1][1])}
  const r=out.map(p=>[Math.round(p[0]),Math.round(p[1])]);/* an edge that comes out pointing the other way means the outline has turned inside out */if(closed)for(let i=0;i<n;i++){const a=pts[i],b=pts[(i+1)%n],c=r[i],e=r[(i+1)%n];if((b[0]-a[0])*(e[0]-c[0])+(b[1]-a[1])*(e[1]-c[1])<=0)return null}if(closed&&(Math.sign(polyArea(r))!==Math.sign(polyArea(pts))||Math.abs(polyArea(r))<1e4))return null;return r}
function suOffStart(o){if(o&&fixed(o)){lockMsg();return}if(!o||fixed(o)||!(o.t==='room'||(o.t==='wall'&&!o.spline&&!(Array.isArray(o.bulge)&&o.bulge.some(Boolean))))){toast('Click a room or a straight wall to offset');return}
  const closed=o.t==='room'||!!o.closed;SU.of={o,closed,src:o.pts.map(p=>p.slice()),d:0,pts:null};SU.typed='';sel=new Set([o.id]);render();updateHint()}
function suOffDist(w){const f=SU.of,P_=f.src,n=P_.length;let best=Infinity,side=1;for(let i=0;i<(f.closed?n:n-1);i++){const a=P_[i],b=P_[(i+1)%n],dx=b[0]-a[0],dy=b[1]-a[1],L2=dx*dx+dy*dy;if(!L2)continue;const t=Math.max(0,Math.min(1,((w[0]-a[0])*dx+(w[1]-a[1])*dy)/L2)),q=[a[0]+dx*t,a[1]+dy*t],d=Math.hypot(w[0]-q[0],w[1]-q[1]);if(d<best){best=d;side=((dx*(w[1]-a[1])-dy*(w[0]-a[0]))<0)?1:-1}}
  let d=f.closed?(pointInPoly(w[0],w[1],P_)?-best:best):best*side*(polyArea(P_)>0?1:1);const st=P.snap?(+P.snapSize||10):10;return Math.round(d/st)*st}
function suOffPreview(d){const f=SU.of;f.d=d;f.pts=d?suOffsetPts(f.src,d,f.closed):null;drawOverlay();updateHint()}
function suOffCommit(){const f=SU.of;if(!f)return;SU.of=null;if(!f.pts||!f.d){toast(f.d?'That distance folds the outline over itself':'Move in or out first, or type a distance');render();updateHint();return}
  checkpoint();const n=clone(f.o);n.id=uid();n.pts=f.pts;if(n.arr)delete n.arr;n.gid=null;if(n.t==='room'){n.name=(f.o.name||'Room')+' (offset)';delete n.zone;delete n.tpl;delete n.tp;/* a room of its own: not one more part of the split its original belongs to, and it does not follow the original's wall */delete n.sg;delete n.sgP;delete n.sgL;delete n.link}S.objs.push(n);sel=new Set([n.id]);
  SU.last={kind:'off',ids:[n.id],copies:[],src:f.src,d:f.d,closed:f.closed};SU.last.sig=suSig();SU.last.pl=past.length;markDirty();clashDirty=true;render();renderInspector();updateHint();vcbSync()}

/* ---- Scale (S): plan sizes scale about the selection's centre; heights stay ---- */
function suScaleStart(list,w){const kit=list.concat(carried(list)),b=unionBox(list);if(!b)return;const c=[(b.x0+b.x1)/2,(b.y0+b.y1)/2];suCP();SU.sc={c,r0:Math.max(1/V.k*8,Math.hypot(w[0]-c[0],w[1]-c[1])),f:1,orig:kit.map(o=>[o.id,clone(o)]),w:b.x1-b.x0};SU.typed='';updateHint()}
function suScaleApply(f){const z=SU.sc;if(!z)return;z.f=f;const c=z.c,S_=p=>[Math.round(c[0]+(p[0]-c[0])*f),Math.round(c[1]+(p[1]-c[1])*f)];
  z.orig.forEach(([id,o0])=>{const o=byId(id);if(!o)return;Object.keys(o).forEach(k=>{if(!(k in o0))delete o[k]});Object.assign(o,clone(o0));
    if(o.t==='item'||o.t==='text'){const q=S_([o.x,o.y]);o.x=q[0];o.y=q[1];if(o.t==='item'){const w=o.w,d=o.d;o.w=Math.max(10,Math.round(w*f));o.d=Math.max(10,Math.round(d*f));/* the outline of a drawn shape goes with its box */if(o.pts)o.pts=o.pts.map(p=>[p[0]*o.w/(w||1),p[1]*o.d/(d||1)])}}
    else if(o.pts){o.pts=o.pts.map(S_);/* a curved wall keeps its shape: the bow scales with the chord */if(Array.isArray(o.bulge))o.bulge=o.bulge.map(v=>v?Math.round(v*f):v)}else if(o.t==='dim'){o.a=S_(o.a);o.b=S_(o.b)}});clashDirty=true;render()}
function suScaleCommit(){const z=SU.sc;if(!z)return;SU.sc=null;if(z.f===1){suPopPast();render();updateHint();return}SU.last={kind:'sc',f:z.f,st:z,ids:z.orig.map(x=>x[0]),copies:[]};SU.last.sig=suSig();SU.last.pl=past.length;markDirty();clashDirty=true;render();renderInspector();updateHint();vcbSync()}
function suScaleCancel(){const z=SU.sc;if(!z)return;suScaleApply(1);SU.sc=null;suPopPast();render();updateHint()}
/* ---- Tape measure (T): a guide line parallel to an edge, a set distance away; guides snap and are saved with the plan ---- */
function suGuideAt(base,d){const[a,b]=base,dx=b[0]-a[0],dy=b[1]-a[1],L=Math.hypot(dx,dy)||1,nx=-dy/L,ny=dx/L;return{a:[Math.round(a[0]+nx*d),Math.round(a[1]+ny*d)],b:[Math.round(b[0]+nx*d),Math.round(b[1]+ny*d)]}}
function suTapeStart(w){const tol=10/V.k;let best=null;suSegs(null).concat((S.guides||[]).map(g=>[g.a,g.b])).forEach(sg=>{const[a,c]=sg,dx=c[0]-a[0],dy=c[1]-a[1],L2=dx*dx+dy*dy;if(!L2)return;const t=((w[0]-a[0])*dx+(w[1]-a[1])*dy)/L2,q=[a[0]+dx*t,a[1]+dy*t],d=Math.hypot(q[0]-w[0],q[1]-w[1]);if(d<tol&&(!best||d<best.d))best={d,sg}});
  if(!best){toast('Click on an edge to pull a guide from it');return}SU.tp={base:best.sg,d:0};SU.typed='';updateHint();drawOverlay()}
function suTapeDist(w){const[a,b]=SU.tp.base,dx=b[0]-a[0],dy=b[1]-a[1],L=Math.hypot(dx,dy)||1,d=((w[0]-a[0])*-dy+(w[1]-a[1])*dx)/L;const st=P.snap?(+P.snapSize||10):10;return Math.round(d/st)*st}
function suTapeCommit(){const t=SU.tp;if(!t)return;SU.tp=null;if(!t.d){toast('Pull away from the edge, or type a distance');render();updateHint();return}checkpoint();S.guides=(S.guides||[]).concat([suGuideAt(t.base,t.d)]);SU.last={kind:'tp',base:t.base,d:t.d,ids:[],copies:[]};SU.last.sig=suSig();SU.last.pl=past.length;markDirty();render();updateHint();vcbSync()}
function suGuidesClear(){if(!S.guides||!S.guides.length)return toast('No guides to delete');checkpoint();delete S.guides;markDirty();render();toast('Guides deleted')}
/* ---- 3D: standard views, parallel projection, X-ray ---- */
function suView(k){if(!is3D){if(!d3Ok('floor',()=>suView(k)))return;set3D(true);setTimeout(()=>suView(k),400);return}if(!T3)return;const{camera,controls}=T3;const[cx,cz]=T3.center,sp=T3.span,cy=T3.cy||0,d=sp*(SU.par?40:1.4);controls.target.set(cx,cy,cz);
  const P_={top:[cx,cy+d,cz+0.0001],front:[cx,cy+sp*0.15,cz+d],back:[cx,cy+sp*0.15,cz-d],right:[cx+d,cy+sp*0.15,cz],left:[cx-d,cy+sp*0.15,cz],iso:[cx+d*0.62,cy+d*0.62,cz+d*0.62]}[k];if(!P_)return;camera.position.set(P_[0],P_[1],P_[2]);
  camera.near=Math.max(0.01,sp/2000)*(SU.par?20:1);camera.far=Math.max(sp*30,d*4);camera.updateProjectionMatrix();controls.update();T3.need=true;toast({top:'Top',front:'Front',back:'Back',right:'Right',left:'Left',iso:'Iso'}[k]+' view')}
function suParallel(on){/* from the plan it opens 3D first, as the View commands do (it used to do nothing there) */if(!is3D){if(!d3Ok('floor',()=>suParallel(on)))return;set3D(true);setTimeout(()=>suParallel(on),400);return}if(!T3){if(on!==undefined)SU.par=on;return}const{camera,controls}=T3;if(T3.fov0==null)T3.fov0=camera.fov;on=on===undefined?!SU.par:on;if(on===!!SU.par)return;
  const t=controls.target,dir=camera.position.clone().sub(t),d=dir.length(),h=2*d*Math.tan(camera.fov*Math.PI/360),f2=on?2:T3.fov0,d2=h/(2*Math.tan(f2*Math.PI/360));
  SU.par=on;camera.fov=f2;camera.position.copy(t.clone().add(dir.normalize().multiplyScalar(d2)));camera.near=Math.max(0.01,d2/400);camera.far=Math.max(T3.span*30,d2*4);camera.updateProjectionMatrix();controls.update();T3.need=true;toast(on?'Parallel projection (camera far away with a narrow lens)':'Perspective')}
const suXmats=new Map();
function suXrayApply(on){if(!T3)return;if(!on){suXmats.forEach((v,m)=>{m.transparent=v[0];m.opacity=v[1];m.depthWrite=v[2];m.needsUpdate=true});suXmats.clear();T3.need=true;return}
  T3.group.traverse(o=>{if(!o.isMesh)return;(Array.isArray(o.material)?o.material:[o.material]).forEach(m=>{if(!m||suXmats.has(m))return;suXmats.set(m,[m.transparent,m.opacity,m.depthWrite]);m.transparent=true;m.opacity=Math.min(m.opacity,0.45);m.depthWrite=false;m.needsUpdate=true})});T3.need=true}
function suXray(on){/* each view keeps its own: the Building view's is 498-xray-a-scene.js */if(is3D&&bldView){bxSet(on);toast(BV.xray?'X-ray on':'X-ray off');return}SU.xray=on===undefined?!SU.xray:on;if(is3D)suXrayApply(SU.xray);toast(SU.xray?'X-ray on':'X-ray off')}


/* ---- Scenes: saved views as tabs across the top of the plan, saved with the plan ---- */
/* a scene keeps what was on show, as SketchUp's do: the floor (or the roof) that was open, and whether it was the Building view. One kept before 1 January 2027 says neither, and opens on the floor that is open, as it did */
function suSceneGrab(){const sc={v:{x:V.x,y:V.y,k:V.k},d3:!!is3D};if(is3D&&bldView)sc.bld=true;if(S.bld)sc.lv=roofMode?'roof':S.bld.active;if(is3D&&T3){const c=T3.camera,t=T3.controls.target;sc.cam={p:[c.position.x,c.position.y,c.position.z],t:[t.x,t.y,t.z],fov:c.fov};sc.par=!!SU.par}if(SU.xray)sc.xray=true;if(SU.hidden.size)sc.hidden=[...SU.hidden];return sc}
/* the first number no scene has */const suSceneName=()=>{const h=new Set((S.scenes||[]).map(s=>s.name));let n=1;while(h.has('Scene '+n))n++;return'Scene '+n};
function suSceneAdd(){checkpoint();S.scenes=(S.scenes||[]).concat([Object.assign({name:suSceneName()},suSceneGrab())]);markDirty();suScenesBar();/* on a narrow screen the bar of the 3D view is swiped sideways: the new tab is brought into sight */{const g=suBar.hidden?null:suBar.querySelector('.sc:nth-last-child(2)');if(g&&g.scrollIntoView)g.scrollIntoView({inline:'nearest',block:'nearest'})}toast('Scene added · click its tab to come back to this view')}
function suSceneGo(i){const sc=(S.scenes||[])[i];if(!sc)return;const B=!!sc.bld||!!sc.d3&&(sc.lv?sc.lv==='roof':roofMode||is3D&&bldView);if(sc.d3&&!is3D&&!d3Ok(B?'bld':'floor',()=>suSceneGo(i)))return;
  /* its floor first. A walk goes with its floor, so it ends */if(sc.lv&&S.bld&&sc.lv!==(roofMode?'roof':S.bld.active)){const on=S.bld.levels.some(l=>l.id===sc.lv);if(sc.lv==='roof'||on){if(WALK.on)walkStop(true);if(sc.lv==='roof')enterRoof(true);else switchFloor(sc.lv)}else toast(`The floor this scene was made on is no longer in the plan, so it shows ${roofMode?'the roof':levelNames(S.bld)[S.bld.active]}`)}
  if(sc.d3&&is3D&&bldView!==B)setView(B?'bld':'3d');else if(sc.d3&&!is3D)bldView=B;SU.hidden=new Set(sc.hidden||[]);const fin=()=>{if(sc.d3&&T3&&sc.cam){const c=T3.camera,K=T3.controls;/* what is left of a glide would carry the view past the scene */K.enableDamping=false;K.update();K.enableDamping=true;if(T3.fov0==null)T3.fov0=c.fov;SU.par=!!sc.par;c.fov=sc.cam.fov||c.fov;c.position.set(...sc.cam.p);T3.controls.target.set(...sc.cam.t);c.updateProjectionMatrix();T3.controls.update();T3.need=true}SU.xray=!!sc.xray;if(is3D){build3D();suXrayApply(SU.xray)}render();suScenesBar(i)};
  if(sc.d3&&!is3D){set3D(true);let n=0;const wt=()=>{if(T3&&is3D)fin();else if(n++<40)setTimeout(wt,100)};setTimeout(wt,100)}else{if(!sc.d3&&is3D)set3D(false);if(!sc.d3){V.x=sc.v.x;V.y=sc.v.y;V.k=sc.v.k;applyView()}fin()}}
function suSceneUpdate(i){const sc=(S.scenes||[])[i];if(!sc)return;checkpoint();Object.assign(sc,suSceneGrab());if(!SU.hidden.size)delete sc.hidden;if(!SU.xray)delete sc.xray;if(!(is3D&&bldView))delete sc.bld;markDirty();toast('Scene updated')}
function suSceneDel(i){if(!(S.scenes||[])[i])return;checkpoint();S.scenes.splice(i,1);if(!S.scenes.length)delete S.scenes;markDirty();suScenesBar()}
function suSceneRename(i){const sc=(S.scenes||[])[i];if(!sc)return;const n=prompt('Scene name',sc.name);if(n==null||!String(n).trim())return;checkpoint();sc.name=String(n).trim().slice(0,60);markDirty();suScenesBar()}
let suBar=null,suBarSig='';
function suScenesBar(on){if(!suBar){suBar=document.createElement('div');suBar.id='su-scenes';suBar.setAttribute('role','tablist');suBar.setAttribute('aria-label','Scenes');$('#main').appendChild(suBar);
    suBar.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const i=+b.dataset.i;if(b.dataset.a==='add')suSceneAdd();else if(b.dataset.a==='x')suSceneDel(i);else suSceneGo(i)});
    suBar.addEventListener('dblclick',e=>{const b=e.target.closest('button[data-a=go]');if(b)suSceneRename(+b.dataset.i)});
    suBar.addEventListener('contextmenu',e=>{const b=e.target.closest('button[data-a=go]');if(!b)return;e.preventDefault();suSceneUpdate(+b.dataset.i)})}
  /* over the plan it floats at the top; in 3D that is where the bar of the view is, so there it stands in that bar */{const b=is3D&&$('#v3 .v3bar')||$('#main');if(suBar.parentNode!==b)b.appendChild(suBar)}
  const L=S.scenes||[];suBar.hidden=!suOn()||!L.length||WALK.on;if(suBar.hidden)return;
  suBar.innerHTML=L.map((sc,i)=>`<span class="sc${on===i?' on':''}"><button type="button" data-a="go" data-i="${i}" role="tab" title="Go to this scene · double-click to rename · right-click to update it to the current view">${esc(sc.name)}</button><button type="button" class="x" data-a="x" data-i="${i}" aria-label="Delete scene ${esc(sc.name)}">×</button></span>`).join('')+'<button type="button" class="add" data-a="add" aria-label="Add scene" title="Add a scene from the current view">+</button>'}
/* ---- editing inside a group: double-click a group to work on its parts; the rest fades; Esc or a click outside leaves ---- */
function suGroupEnter(gid){SU.gctx=gid;SU.cedit=suEditOpen(gid);sel=new Set();render();renderInspector();updateHint();toast(`Editing inside the ${/^h:/.test(gid)?'home':'group'} · Esc or a click outside leaves`)}
function suGroupLeave(){if(!SU.gctx)return;const ce=SU.cedit;SU.cedit=null;SU.gctx=null;if(ce){const R=suEditShut(ce);if(R.did){markDirty();clashDirty=true;if(R.n)toast(`Component updated: ${R.n} other ${R.n===1?'copy':'copies'} changed`)}}render();updateHint()}
function suFade(){const g=SU&&SU.gctx,H=g&&homeSet(g);$$('#L-rooms [data-id],#L-items [data-id],#L-anno [data-id]').forEach(el=>{const o=g?byId(el.dataset.id):null;el.classList.toggle('su-fade',!!g&&!!o&&(H?!H.has(o.id):o.gid!==g))})}

/* a finger or pen on the plan leaves any text box, as a mouse click does: Safari on iPad can keep the box focused, and the keyboard up, when the plan is tapped */
svg.addEventListener('pointerdown',ev=>{if(ev.pointerType==='mouse')return;const a=document.activeElement;if(a&&a!==document.body&&a.matches&&a.matches('input,textarea,select,[contenteditable]')&&a!==ev.target&&!a.contains(ev.target))a.blur()},true);
svg.addEventListener('pointerdown',ev=>{if(!SU.gctx||ev.button!==0)return;const el=ev.target.closest&&ev.target.closest('[data-id]');const o=el?byId(el.dataset.id):null;const H=homeSet(SU.gctx);if(!o||(H?!H.has(o.id):o.gid!==SU.gctx))suGroupLeave()},true);

/* ---- Circle (C), Polygon and Rotated rectangle: they draw rooms, so the checks see them ---- */
function suCirPts(c,r,n,a0){const out=[];for(let i=0;i<n;i++){const a=a0+i*2*Math.PI/n;out.push([Math.round(c[0]+Math.cos(a)*r),Math.round(c[1]+Math.sin(a)*r)])}return out}
function suRoomAdd(pts,name){if(!pts||pts.length<3||Math.abs(polyArea(pts))<2e5){toast('Too small to make a room');render();return}checkpoint();const o=wtNew({id:uid(),t:'room',name,pts,gid:null});S.objs.push(o);sel=new Set([o.id]);markDirty();clashDirty=true;render();renderInspector();SU.last={kind:'shape',ids:[o.id],copies:[],shape:SU.lastShape};SU.last.sig=suSig();SU.last.pl=past.length;updateHint();vcbSync()}
function suCirFinish(){const c=SU.cir;if(!c)return;SU.cir=null;if(!c.r){render();updateHint();return}SU.lastShape={k:c.k,c:c.c,r:c.r,n:c.n,a0:c.a0};suRoomAdd(suCirPts(c.c,c.r,c.n,c.a0),c.k==='circle'?'Round room':`${c.n}-sided room`)}
function suRRPts(a,b,d){const dx=b[0]-a[0],dy=b[1]-a[1],L=Math.hypot(dx,dy)||1,nx=-dy/L*d,ny=dx/L*d;return[a,b,[Math.round(b[0]+nx),Math.round(b[1]+ny)],[Math.round(a[0]+nx),Math.round(a[1]+ny)]]}

/* ---- Move and Rotate inside 3D. Move slides on the floor; the up arrow locks the blue (height) axis and lifts items off the floor ---- */
let suB3raf=0;function suB3(){if(!suB3raf)suB3raf=requestAnimationFrame(()=>{suB3raf=0;build3D()})}
function su3pick(e){if(!T3)return null;const cv=$('#v3c'),{THREE,camera,group}=T3,r=cv.getBoundingClientRect(),rc=new THREE.Raycaster();rc.setFromCamera(new THREE.Vector2(((e.clientX-r.left)/r.width)*2-1,-((e.clientY-r.top)/r.height)*2+1),camera);let lk1=null;SU.lk3=false;
  for(const h of rc.intersectObjects(group.children,true)){let m=h.object;while(m&&!m.userData.id)m=m.parent;if(!m)continue;const o=byId(m.userData.id);if(!o)continue;if(fixed(o)){if(lk1==null)lk1=true;continue}if(lk1==null)lk1=false;return{o,p:h.point,wall:m.userData.paint==='wall'}}SU.lk3=!!lk1;return null}
function su3ppm(p){const cv=$('#v3c'),r=cv.getBoundingClientRect(),a=p.clone().project(T3.camera),b=p.clone();b.y+=1;b.project(T3.camera);return Math.max(0.005,Math.abs(a.y-b.y)*r.height/2/1000)}
(()=>{const cv=$('#v3c'),host=$('#v3');if(!cv||!host)return;/* on the 3D view's container, in the capture phase, so these tools act before anything listening on the canvas */
  host.addEventListener('pointerdown',e=>{if(e.target!==cv)return;if(!is3D||WALK.on||e.button!==0||(tool!=='su-move'&&tool!=='su-rotate'))return;e.stopImmediatePropagation();e.preventDefault();SU.d3wait=0;if(many(e)){if(suFar()){/* dragged there: it is put down there, as when the finger lifts */tapWas=SU.d3down=null;if(SU.mv)suMoveCommit();else if(SU.rt&&SU.rt.stage===2)suRotCommit();if(T3.controls)T3.controls.enabled=true}else tapBack();return}SU.d3down=[e.clientX,e.clientY];
    /* as on the plan: with a finger, what is in hand is put down as it lifts */if(e.pointerType==='touch'&&(SU.mv||SU.rt&&SU.rt.stage===2)){SU.d3wait=1;su3PtrMove(e);try{capPtr(cv,e.pointerId)}catch(_){}return}
    if(e.pointerType!=='mouse'&&(SU.mv||(SU.rt&&SU.rt.stage===2)))su3PtrMove(e);
    if(tool==='su-move'){if(SU.mv){suMoveCommit();SU.d3down=null;if(T3.controls)T3.controls.enabled=true;return}const h=su3pick(e);let l=selList().filter(o=>!fixed(o));if(!l.length&&h){l=groupOf(h.o).filter(o=>!fixed(o));sel=new Set(l.map(o=>o.id))}if(!l.length){if(SU.lk3)lockMsg();else toast('Press on what to move');return}
      const fp=floorAt(e)||[h?h.p.x*1000:0,h?h.p.z*1000:0];if(T3.controls)T3.controls.enabled=false;suMoveStart(l,[Math.round(fp[0]),Math.round(fp[1])]);SU.mv.y0=e.clientY;SU.mv.ppm=h?su3ppm(h.p):1;SU.mv.z0=l.map(o=>[o.id,+o.z||0]);try{capPtr(cv,e.pointerId)}catch(_){};return}
    if(tool==='su-rotate'){if(SU.rt&&SU.rt.stage===2){suRotCommit();SU.d3down=null;if(T3.controls)T3.controls.enabled=true;return}const h=su3pick(e);let l=selList().filter(o=>!fixed(o));if(!l.length&&h){l=groupOf(h.o).filter(o=>!fixed(o));sel=new Set(l.map(o=>o.id))}if(!l.length){if(SU.lk3)lockMsg();else toast('Press on what to rotate');return}
      const b=unionBox(l),c=[(b.x0+b.x1)/2,(b.y0+b.y1)/2],fp=floorAt(e)||[c[0]+1000,c[1]];if(T3.controls)T3.controls.enabled=false;suRotStart(l,c);suRotRef([fp[0]+(Math.hypot(fp[0]-c[0],fp[1]-c[1])<100?1000:0),fp[1]]);try{capPtr(cv,e.pointerId)}catch(_){}}},true);
  /* a named handler, as on the plan: a finger or Pencil does not hover, so the second tap is passed through here first to say where it is */
  function su3PtrMove(e){if(!is3D||(tool!=='su-move'&&tool!=='su-rotate')||many(e))return;
    if(SU.mv){e.stopImmediatePropagation();const m=SU.mv;if(m.akey==='z'){let dz=(m.y0-e.clientY)/m.ppm;dz=Math.round(dz/(e.altKey?10:50))*(e.altKey?10:50);m.dz=dz;m.z0.forEach(([id,z])=>{const o=byId(id);if(o&&o.t==='item')o.z=Math.max(0,z+dz)||undefined});m.d=[0,0];suB3();vcbSync();return}
      const fp=floorAt(e);if(!fp)return;m.raw=[fp[0]-m.base[0],fp[1]-m.base[1]];suMoveTo(m.raw,e.shiftKey);vcbSync();return}
    if(SU.rt&&SU.rt.stage===2){e.stopImmediatePropagation();const fp=floorAt(e);if(fp)suRotApply(suRotAngle(fp,e.altKey));vcbSync()}}
  host.addEventListener('pointermove',su3PtrMove,true);
  host.addEventListener('pointerup',e=>{if(!is3D||!SU.d3down)return;const far=SU.d3wait||Math.hypot(e.clientX-SU.d3down[0],e.clientY-SU.d3down[1])>8;SU.d3wait=0;SU.d3down=null;if(!far)return;e.stopImmediatePropagation();if(SU.mv)suMoveCommit();else if(SU.rt&&SU.rt.stage===2)suRotCommit();if(T3&&T3.controls)T3.controls.enabled=true},true);
})();
/* ---- Arc (A): two clicks for the ends, a third for how far it bows; makes a curved wall ---- */
function suArcWall(a,b,h){const w={id:uid(),t:'wall',pts:[a,b],th:typeof newWallTh==='function'?newWallTh():100,closed:false,gid:null};if(h)w.bulge=[h];return wtNew(w)}
function suArcSign(a,b,cur,h){/* bow towards the pointer whatever the sign convention of the wall drawing */const w=suArcWall(a,b,h);try{const q=wallPathPts(w),m=q[Math.floor(q.length/2)],side=p=>Math.sign((b[0]-a[0])*(p[1]-a[1])-(b[1]-a[1])*(p[0]-a[0]));return side(m)===side(cur)?h:-h}catch(e){return h}}
/* ---- colour by tag: plan objects tinted by their library group ---- */
function suTagColours(on){SU.tagcol=on===undefined?!SU.tagcol:on;let st=$('#su-tagcol');if(!st){st=document.createElement('style');st.id='su-tagcol';document.head.appendChild(st)}
  if(!SU.tagcol){st.textContent='';toast('Colour by library group off');return}/* the class each item is drawn with (catCls), so every library group is tinted */const cats=[...new Set(S.objs.filter(o=>o.t==='item'&&o.cat).map(o=>catCls(o.cat)))];const cls=c=>c;
  st.textContent=cats.map((c,i)=>`#L-items .${cls(c)} :is(rect,path,circle,ellipse,polygon){fill:hsl(${Math.round(i*137.5)%360},62%,72%)!important}`).join('');toast(`Colour by library group: ${cats.length} ${cats.length===1?'group':'groups'}`)}

/* ---- Components: copies that share one definition. Edit inside any copy (double-click it); when you leave, every other copy takes the change ---- */
function suPose(o){if(o.t==='item'||o.t==='text')return{p:[o.x,o.y],a:+o.r||0};if(o.pts&&o.pts.length>1)return{p:o.pts[0],a:Math.atan2(o.pts[1][1]-o.pts[0][1],o.pts[1][0]-o.pts[0][0])*180/Math.PI};if(o.pts)return{p:o.pts[0],a:0};if(o.t==='dim')return{p:o.a,a:Math.atan2(o.b[1]-o.a[1],o.b[0]-o.a[0])*180/Math.PI};return{p:[0,0],a:0}}
function suCompMake(){let l=selList().filter(o=>!fixed(o));if(!l.length)return toast('Select what to make into a component');l=l.concat(carried(l));const ids=new Set(l.map(o=>o.id));l=S.objs.filter(o=>ids.has(o.id));
  if(l.some(o=>o.cmp))return toast('Part of that is already a component. Explode it first, or Make unique');
  const n=Object.keys(S.comps||{}).length+1,name=prompt('Component name','Component '+n);if(name==null)return;checkpoint();const d=uid(),g=uid();S.comps=S.comps||{};
  l.forEach((o,i)=>{o.gid=g;o.cmp=d;o.cmk=i});S.comps[d]={name:String(name).trim().slice(0,60)||'Component '+n,objs:l.map(o=>{const c=clone(o);delete c.id;delete c.gid;return c})};
  markDirty();render();renderInspector();toast(`Component made: ${S.comps[d].name} · copy it to place more; edit any copy and the others follow`)}
function suCompUnique(){const q=suPicked();if(!q)return;const def=S.comps&&S.comps[q.d];if(!def)return;checkpoint();const d=uid(),mem=q.m;
  const T0=suInstT(mem,def);mem.forEach(o=>{o.cmp=d});S.comps[d]={name:def.name+' (unique)',objs:mem.map(o=>{const c=clone(o);delete c.id;delete c.gid;delete c.cmi;return suXf(c,T0,true)})};markDirty();render();toast('This copy is now its own component')}
function suCompExplode(){const q=suPicked();if(!q)return;checkpoint();q.m.forEach(o=>{delete o.cmp;delete o.cmk;delete o.cmi});markDirty();render();renderInspector();toast('Exploded: now a plain group')}
function suCompPurge(){const dead=Object.keys(S.comps||{}).filter(d=>!suCount(d).all);if(!dead.length)return toast('Nothing to purge');checkpoint();dead.forEach(d=>delete S.comps[d]);if(!Object.keys(S.comps).length)delete S.comps;markDirty();toast(`Purged ${dead.length} unused ${dead.length===1?'component':'components'}`);suOutlinerUI()}
/* ---- Outliner: components, groups and rooms in one list; click to select, double-click a component to rename ---- */
function suOutlinerOpen(){let m=$('#su-outliner');if(!m){m=document.createElement('div');m.id='su-outliner';m.className='keys-modal';m.hidden=true;m.setAttribute('data-keep','');m.setAttribute('role','dialog');m.setAttribute('aria-modal','true');m.setAttribute('aria-labelledby','su-ol-h');document.body.appendChild(m);
    m.addEventListener('click',e=>{const b=e.target.closest('[data-ol]');if(!b)return;const a=b.dataset.ol,v=b.dataset.v;if(a==='x'){m.hidden=true;return}if(a==='purge')return suCompPurge();
      if(a==='comp'){const ids=S.objs.filter(o=>o.cmp===v).map(o=>o.id);setSel(ids);suZoomSel()}else if(a==='grp'){setSel(S.objs.filter(o=>o.gid===v).map(o=>o.id));suZoomSel()}else if(a==='room'){setSel([v]);suZoomSel()}});
    m.addEventListener('dblclick',e=>{const b=e.target.closest('[data-ol=comp]');if(!b)return;const def=S.comps[b.dataset.v];const n=prompt('Component name',def.name);if(n==null||!n.trim())return;checkpoint();def.name=n.trim().slice(0,60);markDirty();suOutlinerUI()});
    m.addEventListener('input',e=>{if(e.target.id==='su-ol-f')suOutlinerUI(true)})}
  m.innerHTML='<div class="keys-card" style="height:auto;max-width:440px"><div class="keys-head"><h3 id="su-ol-h">Outliner</h3><span style="flex:1"></span><button class="btn sm" type="button" data-ol="purge" title="Delete component definitions that have no copies left">Purge unused</button><button class="btn icon ghost sm" type="button" data-ol="x" aria-label="Close">✕</button></div><div style="padding:10px 14px"><input id="su-ol-f" type="search" placeholder="Filter" aria-label="Filter the outliner" style="width:100%;margin-bottom:8px"><div id="su-ol-list" style="max-height:55vh;overflow:auto;font-size:13px"></div></div></div>';m.hidden=false;suOutlinerUI()}
function suOutlinerUI(keep){const box=$('#su-ol-list');if(!box)return;const f=(($('#su-ol-f')||{}).value||'').toLowerCase(),ok=t=>!f||String(t).toLowerCase().includes(f);let h='';
  const comps=Object.entries(S.comps||{}).filter(([d,c])=>ok(c.name));if(comps.length)h+='<div class="grp">Components</div>'+comps.map(([d,c])=>{const c0=suCount(d),n=c0.all;return`<button type="button" class="ol-row" data-ol="comp" data-v="${d}" title="Select every copy${c0.here<n?' on this floor':''} · double-click to rename">◈ ${esc(c.name)} <span class="muted">${n} ${n===1?'copy':'copies'}${c0.here<n?`, ${c0.here} on this floor`:''}</span></button>`}).join('');
  const gs={};S.objs.forEach(o=>{if(o.gid&&!o.cmp)(gs[o.gid]=gs[o.gid]||[]).push(o)});const gl=Object.entries(gs).filter(([g,l])=>ok('group '+l.map(o=>o.name||'').join(' ')));if(gl.length)h+='<div class="grp">Groups</div>'+gl.map(([g,l])=>`<button type="button" class="ol-row" data-ol="grp" data-v="${g}">▣ Group of ${l.length} <span class="muted">${esc(l.slice(0,3).map(o=>o.name||o.t).join(', '))}</span></button>`).join('');
  const rs=S.objs.filter(o=>o.t==='room'&&ok(o.name||'Room'));if(rs.length)h+='<div class="grp">Rooms</div>'+rs.map(o=>`<button type="button" class="ol-row" data-ol="room" data-v="${o.id}">▢ ${esc(o.name||'Room')} <span class="muted">${roomNetHere(o).toFixed(1)} m²</span></button>`).join('');
  box.innerHTML=h||'<p class="muted">Nothing here yet.</p>'}

/* ---- 3D styles: hidden line (white faces, black edges) and sketchy edges; section fill on cut walls ---- */
const suStyleMats=new Map();
/* the materials as they were: before a scene is built again too, or a picture taken off a front would never be let go */function suStyleOff(){suStyleMats.forEach((v,m)=>{m.color&&m.color.copy(v);if(m.userData.suMap){m.map=m.userData.suMap;delete m.userData.suMap}m.needsUpdate=true});suStyleMats.clear()}
function suStyleApply(){if(!T3||!is3D)return;const{THREE,group}=T3;group.children.filter(c=>c.userData.suEdge).forEach(c=>{group.remove(c);c.geometry&&c.geometry.dispose()});suStyleOff();
  const st=SU.style||'shaded';if(st==='shaded')return;const meshes=[];group.traverse(o=>{if(o.isMesh&&!o.userData.noExport&&!o.userData.suCap&&!o.userData.garden&&o.visible&&!o.userData.level)meshes.push(o)});const cap=6000;if(meshes.length>cap)toast(`Edges drawn on the first ${cap} of ${meshes.length} parts`);
  const lm=new THREE.LineBasicMaterial({color:0x222222});const sk=st==='sketchy';let seed=7;const rnd=()=>{seed=(seed*16807)%2147483647;return seed/2147483647-0.5};
  meshes.slice(0,cap).forEach(o=>{(Array.isArray(o.material)?o.material:[o.material]).forEach(m=>{if(m&&m.color&&!suStyleMats.has(m)){suStyleMats.set(m,m.color.clone());if(st==='hidden'){m.color.set(0xffffff);/* no brick or stone in a hidden-line picture; windows and curtain walls are pictures too, and stay */if(m.map&&bldView&&!m.transparent&&!m.alphaTest){m.userData.suMap=m.map;m.map=null}}m.needsUpdate=true}});
    if(o.userData.suCap)return;let eg;try{eg=new THREE.EdgesGeometry(o.geometry,25)}catch(e){return}if(sk){const p=eg.attributes.position,a=p.array,j=0.012;for(let i=0;i<a.length;i+=6){const dx=a[i+3]-a[i],dy=a[i+4]-a[i+1],dz=a[i+5]-a[i+2],ext=0.06;a[i]-=dx*ext;a[i+1]-=dy*ext;a[i+2]-=dz*ext;a[i+3]+=dx*ext;a[i+4]+=dy*ext;a[i+5]+=dz*ext;for(let k=0;k<6;k++)a[i+k]+=rnd()*j}p.needsUpdate=true}
    const L=new THREE.LineSegments(eg,lm);o.updateWorldMatrix(true,false);L.applyMatrix4(o.matrixWorld);const inv=new THREE.Matrix4().copy(group.matrixWorld).invert();L.applyMatrix4(inv);L.userData.suEdge=true;L.userData.noExport=true;L.raycast=()=>{};group.add(L)});T3.need=true}
function suStyle(k){SU.style=k;if(is3D){build3D()}toast({shaded:'Shaded',hidden:'Hidden line',sketchy:'Sketchy edges'}[k])}
function suSecFill(){if(T3&&T3.group)T3.group.children.filter(c=>c.userData.suCap).forEach(c=>{T3.group.remove(c);c.geometry&&c.geometry.dispose()});const sec=T3&&SHW.sec||S.section;if(!T3||!is3D||!sec||!sec.on||WALK.on||bldView||SU.secfill===false)return;const{THREE,group}=T3,s=0.001,a=sec.a,b=sec.b;let nx=b[1]-a[1],ny=-(b[0]-a[0]);const L=Math.hypot(nx,ny)||1;nx/=L;ny/=L;if(sec.flip){nx=-nx;ny=-ny}
  const wh=S.bld?lvVal(S.bld,bldLevel(S),'ceiling'):2800,dx=b[0]-a[0],dy=b[1]-a[1],mat=new THREE.MeshBasicMaterial({color:0x2b2b2b,side:THREE.DoubleSide});let n=0;
  (T3.cols||[]).forEach(c=>{if(!c||!Array.isArray(c.a)||!Array.isArray(c.b)||!(c.t>0))return;const X=suCross([a,b],[c.a,c.b]);if(!X)return;const ux=c.b[0]-c.a[0],uy=c.b[1]-c.a[1],ul=Math.hypot(ux,uy)||1,sin=Math.abs((ux*dy-uy*dx)/(ul*(Math.hypot(dx,dy)||1)));if(sin<0.05)return;const w=c.t/sin;
    const g=new THREE.PlaneGeometry(w*s,wh*s),m=new THREE.Mesh(g,mat);m.position.set((X[0]+nx*2)*s,wh/2*s,(X[1]+ny*2)*s);m.rotation.y=-Math.atan2(dy,dx);m.userData.noExport=true;m.userData.suCap=true;m.raycast=()=>{};group.add(m);n++});T3.need=true;return n}
function suAfter3D(){suXmats.clear();if(SU.xray)suXrayApply(true);suSecFill();suStyleApply()}
/* ---- Materials: named colours for the paint bucket ---- */
const SU_MATS=[['Brick','#a0522d'],['Concrete','#b8b8b0'],['Fair-face concrete','#cfcfc8'],['Plaster white','#f4f2ec'],['Timber, light','#d9b98c'],['Timber, dark','#7a5230'],['Carpet, grey','#8c8f94'],['Carpet, blue','#49648c'],['Vinyl, beige','#d8cdb4'],['Tile, white','#eeeeea'],['Marble','#e8e4dc'],['Granite','#6e6a66'],['Glass','#9ec9de'],['Steel','#8a9299'],['Aluminium','#c4c8cc'],['Grass','#6b9a43'],['Water','#5b9bc4'],['Asphalt','#4a4a4a'],['Paint, sage','#a9b8a0'],['Paint, terracotta','#c96f4a']];
function suMatsOpen(){let m=$('#su-mats');if(!m){m=document.createElement('div');m.id='su-mats';m.className='keys-modal';m.hidden=true;m.setAttribute('data-keep','');m.setAttribute('role','dialog');m.setAttribute('aria-modal','true');m.setAttribute('aria-labelledby','su-mats-h');document.body.appendChild(m);
    m.addEventListener('click',e=>{const b=e.target.closest('[data-m]');if(!b)return;if(b.dataset.m==='x'){m.hidden=true;return}P.paintCol=b.dataset.m;savePrefs();m.hidden=true;setTool('paint');toast(`${b.title}: click a wall, floor or item to paint it`)})}
  m.innerHTML=`<div class="keys-card" style="height:auto;max-width:460px"><div class="keys-head"><h3 id="su-mats-h">Materials</h3><span style="flex:1"></span><button class="btn icon ghost sm" type="button" data-m="x" aria-label="Close">✕</button></div><div style="padding:12px 14px"><p class="muted" style="margin:0 0 8px">Pick one to paint with. Colours only: no textures yet.</p><div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(96px,1fr));gap:8px">${SU_MATS.map(([n,c])=>`<button type="button" class="mat" data-m="${c}" title="${esc(n)}" style="border:1px solid var(--line);border-radius:var(--r-m);background:var(--panel);padding:10px;cursor:pointer;font:inherit;font-size:12px;color:var(--fg);text-align:left"><span style="display:block;height:34px;border-radius:var(--r-s);background:${c};margin-bottom:4px"></span>${esc(n)}</button>`).join('')}</div></div></div>`;m.hidden=false}

/* ---- Push/Pull (SketchUp's extrude). StoreyBook objects keep their type, so pulling sets a value:
   an item's height; a wall or floor's floor-to-ceiling height (the building's walls share it per floor) ---- */
function suPPTarget(o,wallHit){if(!o)return null;
  /* looked up afresh each time: Undo replaces the plan's objects, and a kept reference would write to one that is gone */
  if(isCarp(o))return carpPP(o);
  /* on the plan, a room that has its own false ceiling: that ceiling's height (in 3D the ceiling itself is pressed) */if(o.t==='room'&&!wallHit&&!is3D&&o.fc>0)return fcPP(o);
  if(isCore(o)){toast('A lift, stair or shaft runs from floor to floor');return null}
  if(o.t==='item'&&!isSite(o)){const id=o.id;return{key:'h:'+id,label:'Height',get:()=>{const q=byId(id);return q?+q.h||0:0},set:v=>{const q=byId(id);if(q)q.h=Math.round(Math.max(10,Math.min(30000,v)))},ids:[id]}}
  /* a room that is open to the slab has no ceiling to pull (owner, 19 Dec 2026). A plan made before open ceilings never gets here: its rooms have the floor's ceiling */if(o.t==='room'&&roomCeil(o).kind==='open'){toast('This room has an open ceiling. Add a false ceiling first');return null}
  if((o.t==='room'||o.t==='wall'||wallHit)&&S.bld)return suPPLevel(bldLevel(S).id);
  if(o.t==='room'||o.t==='wall'||wallHit){toast('Walls take their height from the floor. Set up the building in Details › Floors to pull it');return null}
  return null}
/* a floor's height: pulling a room, a wall or (in the Building view) the storey itself sets that floor's floor-to-ceiling height, and the storey
   grows or shrinks with it (floor to floor = ceiling + ceiling void + slab) */
function suPPLevel(lid){if(!S.bld)return null;const L=()=>(S.bld&&S.bld.levels.find(x=>x.id===lid))||bldLevel(S);let nm='';try{nm=levelNames(S.bld)[lid]||''}catch(e){}
  return{key:'c:'+lid,label:(S.oc===1?'False ceiling height':'Floor to ceiling')+(nm?' · '+nm:''),get:()=>lvVal(S.bld,L(),'ceiling'),set:v=>{L().ceiling=Math.round(Math.max(1000,Math.min(30000,v)))},ids:[]}}
/* a floor's side, in the Building view (Jeff, 10 Dec 2026: floors of different sizes, shaped as in SketchUp): pulling a face of one storey moves that
   side of the floor out or in. The floor becomes its own layout, and the walls, rooms, doors and windows on that side move with it; the walls that meet it stretch.
   h: the pick. Returns the side of the floor's outline that faces the way the pressed face does and is nearest the press, with how it lies on the screen */
function suFaceAt(h,ev){const pk=h.pk,n=h.n;if(!pk||!n||!pk.plates||Math.abs(n.y)>0.5)return null;const s=0.001,P=[h.p.x/s,h.p.z/s],n2=[n.x,n.z];let best=null;
  pk.plates.forEach(poly=>{let A2=0;poly.forEach((a,k)=>{const c=poly[(k+1)%poly.length];A2+=a[0]*c[1]-c[0]*a[1]});const sg=A2>0?1:-1;poly.forEach((a,k)=>{const c=poly[(k+1)%poly.length],len=Math.hypot(c[0]-a[0],c[1]-a[1]);if(len<300)return;const nx=(c[1]-a[1])/len*sg,ny=-(c[0]-a[0])/len*sg;if(nx*n2[0]+ny*n2[1]<0.7)return;const d=segDist(P[0],P[1],a,c);if(!best||d<best.d)best={d,a:a.slice(),c:c.slice(),n:[nx,ny]}})});
  /* a side that is square to the axes moves exactly along one of them */if(best){const n=best.n;if(Math.abs(n[0])<0.03)best.n=[0,Math.sign(n[1])];else if(Math.abs(n[1])<0.03)best.n=[Math.sign(n[0]),0]}
  if(!best)return null;const{THREE,camera}=T3,r=$('#v3c').getBoundingClientRect(),A=h.p.clone().project(camera),B=h.p.clone().add(new THREE.Vector3(best.n[0],0,best.n[1])).project(camera),vx=(B.x-A.x)*r.width/2,vy=-(B.y-A.y)*r.height/2,L=Math.hypot(vx,vy);
  return{lid:h.lvl,a:best.a,c:best.c,n:best.n,x0:ev.clientX,y0:ev.clientY,nd:L>0?[vx/L,vy/L]:[1,0],px:L/1000}}
function suPPFace(F){let cur=0,a=F.a.slice(),c=F.c.slice();const n=F.n;let nm='';try{nm=levelNames(S.bld)[F.lid]||''}catch(e){}
  return{key:'f:'+F.lid+':'+a.join()+c.join(),label:'Face'+(nm?' · '+nm:''),get:()=>cur,ids:[],set:v=>{v=Math.round(Math.max(-60000,Math.min(60000,v)));const d=v-cur;if(!d)return;const b=S.bld,l=bldLevel(S);
    /* a typical floor becomes its own layout first, so the other floors keep theirs */if(l&&!l.unique){syncFloorOut(S);flrOwn(b,l);if(!roofMode)syncFloorIn(S);renderFloorUI()}
    const len=Math.hypot(c[0]-a[0],c[1]-a[1])||1,ux=(c[0]-a[0])/len,uy=(c[1]-a[1])/len,on=(x,y,tol)=>{const px=x-a[0],py=y-a[1],al=px*ux+py*uy;return Math.abs(-px*uy+py*ux)<=tol&&al>=-tol&&al<=len+tol};
    S.objs.forEach(o=>{if(o.site)return;if((o.t==='room'||o.t==='wall')&&Array.isArray(o.pts))o.pts.forEach(q=>{if(on(q[0],q[1],200)){q[0]=Math.round(q[0]+n[0]*d);q[1]=Math.round(q[1]+n[1]*d)}});else if(isOpening(o)&&on(o.x,o.y,420)){o.x=Math.round(o.x+n[0]*d);o.y=Math.round(o.y+n[1]*d)}});
    a=[a[0]+n[0]*d,a[1]+n[1]*d];c=[c[0]+n[0]*d,c[1]+n[1]*d];cur=v}}}
function suPPStart(t,ev,ppm){SU.pp={t,v0:t.get(),y0:ev?ev.clientY:0,ppm:ppm||0,moved:false,cp:false,armed:false};SU.typed='';updateHint();vcbSync()}
let suPPraf=0;
function suPPSet(v){const p=SU.pp;if(!p)return;if(!p.cp){suCP();p.cp=true}p.t.set(v);markDirty();clashDirty=true;if(is3D){if(!suPPraf)suPPraf=requestAnimationFrame(()=>{suPPraf=0;build3D()})}else render();vcbSync();updateHint()}
function suPPCommit(){const p=SU.pp;if(!p)return;SU.pp=null;if(!p.cp||p.t.get()===p.v0){if(p.cp)suPopPast();suPPAfter();return}SU.last={kind:'pp',t:p.t,ids:p.t.ids,copies:[],v:p.t.get()};SU.last.sig=suSig();SU.last.pl=past.length;suPPAfter();suChipFor()}
function suPPCancel(){const p=SU.pp;if(!p)return;SU.pp=null;if(p.cp){p.t.set(p.v0);suPopPast()}suPPAfter()}
function suPPAfter(){if(T3&&T3.controls)T3.controls.enabled=true;markDirty();renderInspector();updateHint();vcbSync();if(is3D)build3D();else render()}
/* a small value box for touch screens and for anyone who would rather type into a box */
function suChipFor(){const L=SU.last;if(!L||L.kind!=='pp')return;if(!suChip){suChip=document.createElement('div');suChip.id='su-chip';suChip.innerHTML='<label><span></span> <input type="text" inputmode="decimal" autocomplete="off"></label> mm<button class="btn sm primary" type="button">Set</button><button class="btn sm ghost icon" type="button" data-x aria-label="Close">✕</button>';$('#main').appendChild(suChip);
    const inp=suChip.querySelector('input'),go=()=>{SU.typed=String(inp.value).replace(/[^0-9.\-mc ]/gi,'').trim();if(!SU.typed)return;if(!suLastOK()){suChip.hidden=true;return}suApplyTyped();suChipFor()};
    suChip.querySelector('.primary').addEventListener('click',go);suChip.querySelector('[data-x]').addEventListener('click',()=>{suChip.hidden=true});inp.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();e.stopPropagation();go()}else if(e.key==='Escape'){e.preventDefault();e.stopPropagation();suChip.hidden=true}})}
  suChip.querySelector('span').textContent=L.t.label;const inp=suChip.querySelector('input');inp.value=L.t.get();suChip.hidden=false;/* it does not take the cursor: Ctrl+Z and the tool keys then went into it. Typed values reach it by the measurements box */}
/* 3D: press on an item, wall or floor and pull; or click, move, click */
(()=>{const cv=$('#v3c'),host=$('#v3');if(!cv||!host)return;
  const pick=e=>{if(!T3)return null;const{THREE,camera,group}=T3;const r=cv.getBoundingClientRect();const rc=new THREE.Raycaster();rc.setFromCamera(new THREE.Vector2(((e.clientX-r.left)/r.width)*2-1,-((e.clientY-r.top)/r.height)*2+1),camera);
    /* the Building view: the storey under the pointer */if(bldView&&T3.bldPick&&T3.bldPick.length){const hit=rc.intersectObjects(T3.bldPick.map(b=>b.mesh),false)[0];if(hit){const b=T3.bldPick.find(x=>x.mesh===hit.object);return b?{lvl:b.id,p:hit.point,n:hit.face?hit.face.normal:null,pk:b}:null}return null}
    for(const h of rc.intersectObjects(group.children,true)){let m=h.object;/* a room's false ceiling */if(m.userData.fcRoom){const r=byId(m.userData.fcRoom);if(r)return{o:r,fc:true,p:h.point}}while(m&&!m.userData.id)m=m.parent;if(!m)continue;const o=byId(m.userData.id);if(!o||fixed(o))continue;return{o,wall:m.userData.paint==='wall',p:h.point}}return null};
  const ppm=(p)=>{const{camera}=T3,r=cv.getBoundingClientRect();const a=p.clone().project(camera),b=p.clone();b.y+=1;b.project(camera);return Math.max(0.005,Math.abs(a.y-b.y)*r.height/2/1000)};
  host.addEventListener('pointerdown',e=>{if(e.target!==cv)return;if(tool!=='su-push'||!is3D||WALK.on||e.button!==0)return;e.stopImmediatePropagation();e.preventDefault();if(many(e)){if(suFar()){tapWas=null;suPPCommit()}else tapBack();return}
    if(SU.pp){suPPCommit();return}const h=pick(e);if(!h){suMiss();toast(bldView?'Press on a floor of the building: drag a side out or in to resize that floor, or up or down for its height':'Press on an item, a wall or a floor');return}const t=h.lvl?suPPLevel(h.lvl):h.fc?fcPP(h.o):suPPTarget(h.o,h.wall);if(!t){suMiss();return}if(suChip)suChip.hidden=true;
    if(T3.controls)T3.controls.enabled=false;suPPStart(t,e,ppm(h.p));SU.pp.down=[e.clientX,e.clientY];/* pressed on a storey's side: the drag decides. Along the way the face looks, that side of the floor moves; straight up or down, the storey's height changes as before */if(h.lvl&&h.n)SU.pp.face=suFaceAt(h,e);try{capPtr(cv,e.pointerId)}catch(_){}},true);
  host.addEventListener('pointermove',e=>{const p=SU.pp;if(!p||!is3D||tool!=='su-push')return;e.stopImmediatePropagation();
    if(p.face&&!p.faceDone){const F=p.face,mx=e.clientX-F.x0,my=e.clientY-F.y0,dd=Math.hypot(mx,my);if(dd<6)return;p.faceDone=true;const cN=Math.abs((mx*F.nd[0]+my*F.nd[1])/dd),cV=Math.abs(my/dd);
      if(F.px>0.004&&(cN>=cV||cV<0.8)){/* the pulled floor becomes the open one, without putting the tool down as opening a floor by hand does *//* leaving the roof puts down what is in hand: not this pull */if(roofMode){SU.pp=null;exitRoof();SU.pp=p}if(S.bld.active!==F.lid){syncFloorOut(S);S.bld.active=F.lid;syncFloorIn(S);sel.clear();clashDirty=true;renderFloorUI()}p.t=suPPFace(F);p.v0=0;p.dir=F.nd;p.ppm=F.px;p.x0=F.x0;p.y0=F.y0;updateHint();vcbSync()}}
    let v=p.dir?p.v0+((e.clientX-p.x0)*p.dir[0]+(e.clientY-p.y0)*p.dir[1])/p.ppm:p.v0+(p.y0-e.clientY)/p.ppm;const st=e.altKey?10:50;v=Math.round(v/st)*st;if(Math.abs(e.clientY-p.y0)>3)p.moved=true;if(v!==p.t.get())suPPSet(v)},true);
  host.addEventListener('pointerup',e=>{const p=SU.pp;if(!p||tool!=='su-push')return;e.stopImmediatePropagation();if(p.down&&Math.hypot(e.clientX-p.down[0],e.clientY-p.down[1])>6){suPPCommit()}else{p.armed=true;p.down=null;updateHint()}},true);
})();
/* 2D: click what to set, then type the height */
svg.addEventListener('pointerdown',ev=>{if(tool!=='su-push'||ev.button!==0||spaceDown)return;if(ev.pointerType==='touch'){if(pointers.size>0)return;pointers.set(ev.pointerId,[ev.clientX,ev.clientY,performance.now()]);selBeforeTouch=null}ev.stopImmediatePropagation();ev.preventDefault();const el=ev.target.closest&&ev.target.closest('[data-id]');const o=el?byId(el.dataset.id):null;const t=suPPTarget(o,false);if(!t){suMiss();if(!o)toast('Click an item, a room or a wall');return}
  sel=new Set([o.id]);SU.last={kind:'pp',t,ids:t.ids,copies:[],v:t.get()};SU.last.sig=suSig();SU.last.pl=-1;render();renderInspector();updateHint();vcbSync();suChipFor()},true);
/* Settings › Keys and tools: switch between StoreyBook's keys and SketchUp's */
(()=>{const pop=$('#pop-set');if(!pop)return;const h=pop.querySelector('h3');const box=document.createElement('div');
  box.innerHTML='<div class="grp">Keys and tools</div><div class="set"><span>Key bindings</span><select id="s-keys" aria-label="Key bindings"><option value="su">SketchUp</option><option value="sb">StoreyBook</option></select></div><div class="set"><span>SketchUp keys and tools</span><button class="btn sm" type="button" id="s-keys-sheet">Show…</button></div>';
  box.innerHTML+='<div class="grp">3D view</div><div class="set"><span>Smooth edges in 3D</span><label class="sw"><input type="checkbox" id="s-aa" aria-label="Smooth edges in 3D"><span></span></label></div><div class="grp">Help</div><div class="set"><span>Offer the tutorial on an empty plan</span><label class="sw"><input type="checkbox" id="s-tut" aria-label="Offer the tutorial on an empty plan"><span></span></label></div>';
  h.after(...box.childNodes);{const aa=$('#s-aa');aa.checked=!!P.aa3d;aa.title='Smoother edges, slower 3D. Off by default';
    /* the browser fixes edge smoothing when the 3D view is first made, so a change after that needs the page loaded again (every plan is autosaved) */
    aa.addEventListener('change',()=>{P.aa3d=aa.checked;savePrefs();if(!T3){toast(P.aa3d?'Smooth edges on':'Smooth edges off: 3D draws faster');return}if(confirm('Smooth edges '+(P.aa3d?'on':'off')+'.\n\nThe 3D view picks this up when the page loads. Reload now? Your plans are autosaved.'))location.reload();else toast('It takes effect the next time the page loads')})}
  {const tt=$('#s-tut');tt.checked=P.tutCta!==false;tt.addEventListener('change',()=>{if(tt.checked)delete P.tutCta;else P.tutCta=false;savePrefs();tutCta();toast(tt.checked?'An empty plan offers the tutorial again':tutWhere())})}
  const sl=$('#s-keys');const sync=()=>{sl.value=suOn()?'su':'sb';$('#s-tut').checked=P.tutCta!==false};sync();
  sl.addEventListener('change',()=>{P.suKeys=sl.value==='su';P.suWelcome=1;savePrefs();suCancelAll();suTips();updateHint();vcbSync();toast(P.suKeys?'SketchUp keys and tools: L walls, R rectangle, M move, Q rotate, E eraser, Space select':'StoreyBook keys: W walls, D room, M measure, R turns 90°, V select')});
  $('#s-keys-sheet').addEventListener('click',()=>suSheetOpen(false));
  new MutationObserver(()=>{if(!pop.hidden)sync()}).observe(pop,{attributes:true,attributeFilter:['hidden']})})();
/*@su-end*/
