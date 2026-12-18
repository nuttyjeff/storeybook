/* ================= conference room: resizing a fitted-out room ================= */
/* Owner, 17 Dec 2026: "i want to be able to pick a corner of the conference room and adjust the size, while keeping the items inside centred ...
   almost like it's a box containing the furniture and i just tightening the walkways/white space". So when a square-on room that carries a
   conference fit-out changes size (a corner dragged, or Width or Depth typed in Details), the fit-out is NOT laid out again:
     free-standing kit   tables, chairs, what lies on the tables and what hangs over them move as one block and keep their offset from the room's
                         centre in both directions, so the white space each side is tightened or widened equally. No piece changes size or count.
     ceiling projectors  keep their distance from the screen wall (the throw to the screen) and stay in line with their screen.
     pieces on a wall    screens, displays, soundbar, camera, wall panels, whiteboard, control panel, and floor pieces standing against a wall (the low
                         cabinet): stay on their wall, move with it, and keep their place along it measured from the wall's middle. Any of these but a
                         screen or display slides along its wall as far as it must to stay between the room corner and the bench, so a whiteboard
                         or a control panel near a corner does not stop the room being made smaller.
     back bench          the one piece whose size changes: each end keeps its distance from the room corner nearer to it, so its length follows the wall.
     booking panel, and a control panel within nearDoor of a door: move with that door.
   Doors and windows are not touched here: they follow as they did before (a dragged corner carries them along their wall when the mouse is let go;
   a typed Width or Depth leaves them where they are). The room cannot be made smaller than its kit: the size stops where a piece would newly touch
   a wall, the bench or a door's swing space, or where a wall piece would run past the end of its wall. Growing is always allowed.
   Nothing here checks a design. CONF_RS holds the two numbers used. */
const CONF_RS={against:60,   /* a floor piece whose edge is this close to a wall face stands against that wall */
  nearDoor:1500};            /* a control panel this close to a door, along the same wall, moves with the door */
/* the room's clear inside rectangle from its corner points */
const confRsIn=(pts,t)=>{const b=bboxPts(pts);return{x0:b.x0+t/2,y0:b.y0+t/2,x1:b.x1-t/2,y1:b.y1-t/2}};
const confRsSquare=pts=>{if(!pts||pts.length!==4)return false;const b=bboxPts(pts);return pts.every(a=>(Math.abs(a[0]-b.x0)<1||Math.abs(a[0]-b.x1)<1)&&(Math.abs(a[1]-b.y0)<1||Math.abs(a[1]-b.y1)<1))};
/* where things stand before the size changes. Null when the room has no conference fit-out or is not a square-on rectangle */
function confRsStart(room,follow){if(!room||room.t!=='room'||!confHas(room)||!confRsSquare(room.pts))return null;const env=confEnv(room);if(!env.ok)return null;
  const t=env.t,R0=confRsIn(room.pts,t),front=confQ(room,{},env).front||null,K=CONF_RS,/* the wall face a floor piece is nearest to; one that touches several (a bench the whole length of a wall) belongs to the wall it runs along */
    near=b=>{const l=[['n',b.y0-R0.y0],['s',R0.y1-b.y1],['w',b.x0-R0.x0],['e',R0.x1-b.x1]].sort((a,c)=>Math.abs(a[1])-Math.abs(c[1])),c=l.filter(a=>Math.abs(a[1])<=K.against),wide=b.x1-b.x0>=b.y1-b.y0;return c.find(a=>wide===(a[0]==='n'||a[0]==='s'))||l[0]};
  /* doors and windows on this room's walls, with the wall each is on */
  const O0=bboxPts(room.pts),tol=t/2+100,ops=S.objs.filter(o=>isOpening(o)&&visible(o)).map(o=>{const hl=(+o.w||900)/2,inX=o.x>O0.x0-hl&&o.x<O0.x1+hl,inY=o.y>O0.y0-hl&&o.y<O0.y1+hl;
    const s=inX&&Math.abs(o.y-O0.y0)<tol?'n':inX&&Math.abs(o.y-O0.y1)<tol?'s':inY&&Math.abs(o.x-O0.x0)<tol?'w':inY&&Math.abs(o.x-O0.x1)<tol?'e':'';return s?{o,s,x:o.x,y:o.y,hl,door:o.shape!=='window'}:null}).filter(Boolean);
  const items=S.objs.filter(o=>o.t==='item'&&o.tp===room.id).map(o=>{const b=objBox(o),it={o,x:o.x,y:o.y,w:o.w,b,kind:'free',hit:!isCeil(o)&&!/^(tmic|tbox)$/.test(o.shape||'')};
    const inside=o.x>R0.x0&&o.x<R0.x1&&o.y>R0.y0&&o.y<R0.y1,n=near(b);
    if(isCeil(o)){if(o.shape==='proj'&&front){it.kind='proj';it.s=front}return it}
    if(!inside){it.kind='wall';it.out=true;it.hit=false;it.s=[['n',Math.abs(o.y-R0.y0)],['s',Math.abs(o.y-R0.y1)],['w',Math.abs(o.x-R0.x0)],['e',Math.abs(o.x-R0.x1)]].sort((a,c)=>a[1]-c[1])[0][0]}
    else if(o.mount==='wall'||isWallMount(o)||(it.hit&&Math.abs(n[1])<=K.against)){it.kind=o.carp==='bench'?'bench':'wall';it.s=o.mount==='wall'?[['n',o.y-R0.y0],['s',R0.y1-o.y],['w',o.x-R0.x0],['e',R0.x1-o.x]].sort((a,c)=>a[1]-c[1])[0][0]:n[0]}
    /* by a door: the booking panel outside, and a control panel close to the door, go where the door goes */
    if(it.kind==='wall'&&(it.out||(o.shape==='tv'&&o.w<CONF.dispMinW))){const hz=it.s==='n'||it.s==='s',d=ops.filter(p=>p.door&&p.s===it.s).map(p=>[p,Math.abs(hz?p.x-o.x:p.y-o.y)]).sort((a,c)=>a[1]-c[1])[0];if(d&&(it.out||d[1]<=K.nearDoor))it.door=d[0]}
    it.slide=it.kind==='wall'&&!it.out&&!it.door&&!(o.shape==='screen'||(o.shape==='tv'&&o.w>=CONF.dispMinW));return it});
  const B={room,t,R0,front,items,ops,/* not snapped to while the corner is dragged: the kit, and the room's own moving edges */ids:new Set(items.map(it=>it.o.id).concat(room.id)),follow:!!follow,pts0:clone(room.pts),last:R0,told:false};B.pairs0=confRsPairs(confRsBoxes(B,R0));return B}
/* where an opening will be for inside rectangle R: a dragged corner carries it along its wall in proportion (followWall); a typed size leaves it */
function confRsOp(B,p,R){if(!B.follow)return{x:p.x,y:p.y};const t=B.t,a=B.R0,L0x=a.x1-a.x0+t,L0y=a.y1-a.y0+t,L1x=R.x1-R.x0+t,L1y=R.y1-R.y0+t,X0=a.x0-t/2,Y0=a.y0-t/2,X1=R.x0-t/2,Y1=R.y0-t/2;
  return p.s==='n'||p.s==='s'?{x:X1+(p.x-X0)/L0x*L1x,y:p.s==='n'?Y1:Y1+L1y}:{x:p.s==='w'?X1:X1+L1x,y:Y1+(p.y-Y0)/L0y*L1y}}
/* where one piece goes for inside rectangle R: {x,y,w} */
function confRsAt(B,it,R){const a=B.R0,cx=(R.x0+R.x1-a.x0-a.x1)/2,cy=(R.y0+R.y1-a.y0-a.y1)/2,wall={n:R.y0-a.y0,s:R.y1-a.y1,w:R.x0-a.x0,e:R.x1-a.x1},hz=it.s==='n'||it.s==='s';
  if(it.kind==='free')return{x:it.x+cx,y:it.y+cy,w:it.w};
  if(it.kind==='proj')return hz?{x:it.x+cx,y:it.y+wall[it.s],w:it.w}:{x:it.x+wall[it.s],y:it.y+cy,w:it.w};
  if(it.door){const q=confRsOp(B,it.door,R);return hz?{x:it.x+q.x-it.door.x,y:it.y+wall[it.s],w:it.w}:{x:it.x+wall[it.s],y:it.y+q.y-it.door.y,w:it.w}}
  if(it.kind==='bench'){/* each end keeps its distance from the corner nearer to it */const lo=hz?['x0','x1']:['y0','y1'],e0=it.b[lo[0]],e1=it.b[lo[1]],end=e=>e-a[lo[0]]<=a[lo[1]]-e?R[lo[0]]+(e-a[lo[0]]):R[lo[1]]-(a[lo[1]]-e),n0=end(e0),n1=end(e1),w=Math.max(1,n1-n0),c=(n0+n1)/2;
    return hz?{x:c,y:it.y+wall[it.s],w}:{x:it.x+wall[it.s],y:c,w}}
  let x=hz?it.x+cx:it.x+wall[it.s],y=hz?it.y+wall[it.s]:it.y+cy;
  if(it.slide){const sp=confRsSpan(B,it,R),k=hz?'x':'y',h=(hz?it.b.x1-it.b.x0:it.b.y1-it.b.y0)/2,off=(hz?(it.b.x0+it.b.x1)/2-it.x:(it.b.y0+it.b.y1)/2-it.y),c=Math.max(sp[0]+h,Math.min(sp[1]-h,(hz?x:y)+off))-off;if(sp[1]-sp[0]>=2*h){if(k==='x')x=c;else y=c}}
  return{x,y,w:it.w}}
/* the stretch of its wall a sliding wall piece may take for inside rectangle R: corner to corner, less a bench standing across either end. It keeps the gap it had to the bench, up to CONF.gap */
function confRsSpan(B,it,R){const hz=it.s==='n'||it.s==='s',lo=hz?['x0','x1']:['y0','y1'];let a=R[lo[0]],b=R[lo[1]];
  B.items.forEach(bn=>{if(bn.kind!=='bench'||(bn.s==='n'||bn.s==='s')===hz)return;const q=confRsAt(B,bn,R),d=(hz?bn.b.x1-bn.b.x0:bn.b.y1-bn.b.y0),c=hz?q.x:q.y,g0=bn.s==='n'||bn.s==='w'?it.b[lo[0]]-bn.b[lo[1]]:bn.b[lo[0]]-it.b[lo[1]],g=Math.max(0,Math.min(CONF.gap,g0));
    if(bn.s==='n'||bn.s==='w')a=Math.max(a,c+d/2+g);else b=Math.min(b,c-d/2-g)});return[a,b]}
/* the plan boxes that must not newly overlap: the kit on the floor and on the walls, and the space kept clear inside each door and window */
function confRsBoxes(B,R){const out=[];B.items.forEach(it=>{if(!it.hit)return;const q=confRsAt(B,it,R),dx=q.x-it.x,dy=q.y-it.y,hz=it.s==='n'||it.s==='s',dw=(q.w-it.w)/2;
    out.push({it,x0:it.b.x0+dx-(it.kind==='bench'&&hz?dw:0),x1:it.b.x1+dx+(it.kind==='bench'&&hz?dw:0),y0:it.b.y0+dy-(it.kind==='bench'&&!hz?dw:0),y1:it.b.y1+dy+(it.kind==='bench'&&!hz?dw:0),w:q.w})});
  B.ops.forEach(p=>{const q=confRsOp(B,p,R),hz=p.s==='n'||p.s==='s',dep=p.door?Math.max(CONF.doorClear,p.hl*2):250;if(hz?(q.x<R.x0||q.x>R.x1):(q.y<R.y0||q.y>R.y1)){out.push({op:p,x0:1e12,x1:1e12,y0:1e12,y1:1e12});return}
    out.push(hz?{op:p,x0:q.x-p.hl,x1:q.x+p.hl,y0:p.s==='n'?R.y0:R.y1-dep,y1:p.s==='n'?R.y0+dep:R.y1}:{op:p,y0:q.y-p.hl,y1:q.y+p.hl,x0:p.s==='w'?R.x0:R.x1-dep,x1:p.s==='w'?R.x0+dep:R.x1})});return out}
function confRsPairs(bx,stop){const set=new Set();for(let i=0;i<bx.length;i++)for(let j=i+1;j<bx.length;j++){const a=bx[i],b=bx[j];if((a.op&&b.op)||(a.it&&b.it&&a.it.kind==='free'&&b.it.kind==='free'))continue;
    if(a.x0<b.x1-1&&a.x1>b.x0+1&&a.y0<b.y1-1&&a.y1>b.y0+1){if(stop){if(!stop.has(i+':'+j))return[a,b]}else set.add(i+':'+j)}}return stop?null:set}
/* why the room cannot take inside rectangle R, in plain words; '' when it can */
function confRsWhy(B,R){const bx=confRsBoxes(B,R);
  for(const b of bx){const it=b.it;if(!it)continue;
    if(it.kind==='free'&&(b.x0<R.x0-.5||b.y0<R.y0-.5||b.x1>R.x1+.5||b.y1>R.y1+.5))return'the furniture would touch a wall';
    if(it.kind==='wall'&&!it.door){const hz=it.s==='n'||it.s==='s',sp=it.slide?confRsSpan(B,it,R):hz?[R.x0,R.x1]:[R.y0,R.y1];if(hz?(b.x0<sp[0]-.5||b.x1>sp[1]+.5):(b.y0<sp[0]-.5||b.y1>sp[1]+.5))return/^(screen|tv)$/.test(it.o.shape||'')?'the screens would no longer fit on their wall':`the ${String(it.o.name||'piece').toLowerCase()} would no longer fit on its wall`}
    if(it.kind==='bench'&&b.w<Math.min(it.w,CONF.benchMin))return`the back bench would be shorter than ${fmt(CONF.benchMin)} mm`}
  const hit=confRsPairs(bx,B.pairs0);if(!hit)return'';const[a,b]=hit;if(a.op||b.op)return(a.op||b.op).door?'a piece would stand in a door\'s swing space':'a piece would stand across a window';
  if((a.it.kind==='bench')!==(b.it.kind==='bench'))return'the furniture would touch the back bench';const wl=a.it.kind==='wall'?a.it:b.it.kind==='wall'?b.it:null;return wl&&(a.it.kind==='free'||b.it.kind==='free')?`the furniture would touch the ${String(wl.o.name||'piece').toLowerCase()} on the wall`:'two pieces would overlap'}
/* the size nearest to the one asked for that the kit allows, working from the last size that was allowed: the width first, then the depth */
function confRsClamp(B,R){const L=B.last,grow=R.x0<=L.x0&&R.x1>=L.x1&&R.y0<=L.y0&&R.y1>=L.y1;if(grow)return{R,why:''};const why=confRsWhy(B,R);if(!why)return{R,why:''};
  const mix=(k,f)=>Math.round(L[k]+(R[k]-L[k])*f),step=(cur,ks)=>{const full=Object.assign({},cur);ks.forEach(k=>full[k]=R[k]);if(!confRsWhy(B,full))return full;let lo=0,hi=1;for(let i=0;i<16;i++){const m=(lo+hi)/2,c=Object.assign({},cur);ks.forEach(k=>c[k]=mix(k,m));if(confRsWhy(B,c))hi=m;else lo=m}
    const c=Object.assign({},cur);ks.forEach(k=>c[k]=mix(k,lo));return confRsWhy(B,c)?cur:c};
  return{R:step(step(L,['x0','x1']),['y0','y1']),why}}
/* put the room and its kit at the size asked for, or the nearest the kit allows. Returns the reason it stopped short, or '' */
function confRsApply(B,pts){const t=B.t,c=confRsClamp(B,confRsIn(pts,t)),R=c.R;B.last=R;{/* the corners keep their order, so a drag in progress still holds the same corner */const bb=bboxPts(B.room.pts),X=[Math.round(R.x0-t/2),Math.round(R.x1+t/2)],Y=[Math.round(R.y0-t/2),Math.round(R.y1+t/2)];B.room.pts=B.room.pts.map(p=>[X[Math.abs(p[0]-bb.x0)<=Math.abs(p[0]-bb.x1)?0:1],Y[Math.abs(p[1]-bb.y0)<=Math.abs(p[1]-bb.y1)?0:1]])}
  B.items.forEach(it=>{const q=confRsAt(B,it,R);it.o.x=q.x;it.o.y=q.y;if(it.kind==='bench')it.o.w=Math.round(q.w)});clashDirty=true;
  if(c.why&&!B.told){B.told=true;toast(`The room stops here: ${c.why}. The fit-out keeps its size. Move or delete pieces to make the room smaller.`)}return c.why}
/* a corner being dragged: called on every move with the room's points as the drag has just set them */
function confRsDrag(B){if(!confRsSquare(B.room.pts))return;confRsApply(B,B.room.pts)}
/* Width or Depth typed in the room's Details: applied when the box is left or Enter is pressed, as one undo step */
function confRsField(room,f,n){const B=confRsStart(room,false);if(!B||!(n>0))return false;const b=bboxPts(room.pts);checkpoint();confRsApply(B,rectP(b.x0,b.y0,f==='rw'?b.x0+n:b.x1,f==='rd'?b.y0+n:b.y1));return true}
/* the smallest clear size a fitted-out room can be pulled to: the width alone, the depth alone, and both together (width first) */
function confRsMin(room){const B=confRsStart(room,true);if(!B)return null;const a=B.R0,go=R=>{B.last=a;return confRsClamp(B,R).R},cx=(a.x0+a.x1)/2,cy=(a.y0+a.y1)/2,w=go({x0:cx-500,x1:cx+500,y0:a.y0,y1:a.y1}),d=go({x0:a.x0,x1:a.x1,y0:cy-500,y1:cy+500}),both=go({x0:cx-500,x1:cx+500,y0:cy-500,y1:cy+500});
  return{w:w.x1-w.x0,d:d.y1-d.y0,both:[both.x1-both.x0,both.y1-both.y0],whyW:confRsWhy(B,{x0:w.x0+10,x1:w.x1-10,y0:a.y0,y1:a.y1}),whyD:confRsWhy(B,{x0:a.x0,x1:a.x1,y0:d.y0+10,y1:d.y1-10})}}
