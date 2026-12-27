/* ================= rooms are the spaces the walls enclose (owner's decision, Dec 2026) =================
   A wall that divides a room (it runs from the room's edge to its edge, or ends within half a wall thickness or 50 mm of it) splits the room into one room per part:
   the largest part keeps the room's id, name and settings, the others are new rooms with its colours, zone and raised floor. The parts remember they came from
   one room (sg, the split group; sgP, the outline before the split); when the walls no longer divide them (the wall erased, shortened or moved away) they merge
   back into one, keeping the larger room. Rooms drawn side by side are never merged: only parts of one split share a group. Moving a dividing wall moves the
   shared edge with it. The work runs once a recorded step is made (pushPast arms it, render and the next snapshot settle it), so the wall and the split, or the
   erase and the merge, are one Undo step; Undo and Redo restore snapshots and never re-run it.
   The same pass runs for a new room (drawn, typed, pasted, placed from a template, made by the AI) over walls that
   are already there, and once for every floor of a plan as it is opened (rsOnLoad), so a saved plan shows the rooms its walls enclose.
   A room that follows a closed wall (link) is split too: its parts stop following the wall themselves but remember it (sgL), so reshaping that
   wall re-forms the parts from its new outline, and when nothing divides them any more the one room follows its wall again. */
const RS_EXT=50,RS_MINA=250000,RS_MINW=200;
function rsWalls(objs){return objs.filter(o=>o.t==='wall'&&!o.site&&Array.isArray(o.pts)&&o.pts.length>=2)}
function rsMap(){const m=new Map();rsWalls(S.objs).forEach(w=>{let bb;try{bb=bboxPts(wallPathPts(w))}catch(e){bb=bboxPts(w.pts)}const e=(w.th||0)+RS_EXT*2+10;
  m.set(w.id,{k:JSON.stringify([w.pts,w.th||0,w.bulge||0,!!w.spline,!!w.closed]),bb:{x0:bb.x0-e,y0:bb.y0-e,x1:bb.x1+e,y1:bb.y1+e}})});
  /* rooms too: a new room is checked against the walls already there. A room that is only moved, turned or reshaped is left whole: turning a room 30° and back
     cut it into slivers along every wall it swept over (found in the tutorial's room-turning step, 1 Dec 2026) */
  S.objs.forEach(r=>{if(r.t!=='room'||!Array.isArray(r.pts)||r.pts.length<3||m.has(r.id))return;m.set(r.id,{k:JSON.stringify(r.pts),bb:bboxPts(r.pts),room:true,sg:r.sg||null})});return m}
function rsArm(){try{RS={S,fl:S.bld?S.bld.active:null,roof:roofMode,map:rsMap()}}catch(e){RS=null}}
/* called from render() and before every snapshot: if walls changed since the last pass, the rooms near them follow */
function rsPending(){if(!RS||RS.S!==S||RS.roof!==roofMode||RS.fl!==(S.bld?S.bld.active:null))return false;
  if(drag||(typeof SU!=='undefined'&&SU&&suBusy()))return false;/* mid-gesture: settled when it is put down */
  try{syncLinkedRooms()}catch(e){}
  /* walls that changed re-form the rooms near them. A new room is only ever split itself, by the walls already there: it never dissolves, re-forms or merges
     the parts of a split it was drawn in, over or beside */
  const cur=rsMap(),boxes=[],fresh=new Set();cur.forEach((v,id)=>{const o=RS.map.get(id);if(v.room){if(!o)fresh.add(id);return}if(!o||o.k!==v.k){boxes.push(v.bb);if(o)boxes.push(o.bb)}});RS.map.forEach((v,id)=>{if(!cur.has(id)&&!v.room)boxes.push(v.bb)});
  if(fresh.size){/* a copy of a part (offset, array, copy) is a room of its own, not one more part of that split; copies of several parts of one split stay a group of their own */
    const old=new Set();RS.map.forEach(v=>{if(v.room&&v.sg)old.add(v.sg)});const cp=new Map();S.objs.forEach(r=>{if(r.t==='room'&&fresh.has(r.id)&&r.sg&&old.has(r.sg)){if(!cp.has(r.sg))cp.set(r.sg,[]);cp.get(r.sg).push(r)}});
    cp.forEach(l=>{const g=l.length>1?uid():null;l.forEach(r=>{delete r.sgP;delete r.sgL;if(g)r.sg=g;else delete r.sg})});/* one part pasted without the others is no split at all */S.objs.forEach(r=>{if(r.t==='room'&&fresh.has(r.id)&&r.sg&&!S.objs.some(q=>q!==r&&q.t==='room'&&q.sg===r.sg)){delete r.sg;delete r.sgP;delete r.sgL;cp.set(r.id,[])}});
    if(cp.size)cur.forEach((v,id)=>{if(v.room){const r=byId(id);v.sg=r&&r.sg||null}})}
  RS.map=cur;return boxes.length||fresh.size?roomsFollowWalls(boxes,fresh):false}
/* the same outline (same corners, any start or direction) */
function rsSame(a,b){if(!a||!b||a.length!==b.length)return false;if(Math.abs(Math.abs(polyArea(a))-Math.abs(polyArea(b)))>1)return false;return a.every(p=>b.some(q=>Math.abs(p[0]-q[0])<0.01&&Math.abs(p[1]-q[1])<0.01))}
/* the same outline, whether or not a corner is marked where a wall meets a straight side. A room that already has the shape the walls give it is left exactly as it is:
   re-forming it on open put that extra corner in, so a saved plan came back with a room that had changed (found by the random users, 16 Dec 2026) */
const rsAlike=(a,b)=>rsSame(a,b)||(!!a&&!!b&&rsSame(dropCollinear(a.map(p=>p.slice())),dropCollinear(b.map(p=>p.slice()))));
const rsStraight=(a,b,d)=>Math.abs((b[0]-a[0])*(d[1]-b[1])-(b[1]-a[1])*(d[0]-b[0]))/(Math.hypot(d[0]-a[0],d[1]-a[1])||1)<0.5;
/* the parts a room outline is divided into by the walls' centrelines, largest first; [base] when nothing divides it */
function rsSplit(base,walls){
  const bb=bboxPts(base),n=base.length,R=v=>Math.round(v*1000)/1000;
  const segs=[];for(let i=0;i<n;i++)segs.push({a:base[i],b:base[(i+1)%n],w:false});
  const wsegs=walls.map(w=>{try{return wallSegs(w).filter(([a,b])=>Math.hypot(b[0]-a[0],b[1]-a[1])>0.5)}catch(e){return[]}});
  /* a wall end that stops on another wall (on its face, say) reaches that wall's centreline */
  const near=(p,skip)=>{let x=0;walls.forEach((w,j)=>{if(j===skip)return;const h=(w.th||0)/2+5;if(wsegs[j].some(([a,b])=>segDist(p[0],p[1],a,b)<=h))x=Math.max(x,(w.th||0)/2)});return x};
  walls.forEach((w,j)=>{const ss=wsegs[j];if(!ss.length)return;const wb=bboxPts(ss.flat()),m=(w.th||0)+RS_EXT*2+10;
    if(wb.x0-m>bb.x1||wb.x1+m<bb.x0||wb.y0-m>bb.y1||wb.y1+m<bb.y0)return;
    const q=ss.map(([a,b])=>[a.slice(),b.slice()]);
    if(!w.closed){const ext=(p,from,pad)=>{const dx=p[0]-from[0],dy=p[1]-from[1],L=Math.hypot(dx,dy)||1,d=Math.max((w.th||0)/2,RS_EXT)+pad+1;return[p[0]+dx/L*d,p[1]+dy/L*d]};
      const f=q[0],l=q[q.length-1];f[0]=ext(f[0],f[1],near(f[0],j));l[1]=ext(l[1],l[0],near(l[1],j))}
    q.forEach(([a,b])=>segs.push({a,b,w:true}))});
  if(!segs.some(s=>s.w))return[base];
  /* cut every segment where it meets another */
  const ts=segs.map(()=>[0,1]);
  for(let i=0;i<segs.length;i++)for(let j=i+1;j<segs.length;j++){const s=segs[i],t=segs[j];if(!s.w&&!t.w)continue;
    const ax=s.a[0],ay=s.a[1],bx=s.b[0]-ax,by=s.b[1]-ay,cx=t.a[0],cy=t.a[1],dx=t.b[0]-cx,dy=t.b[1]-cy,den=bx*dy-by*dx;
    const Ls=Math.hypot(bx,by)||1,Lt=Math.hypot(dx,dy)||1;
    if(Math.abs(den)<1e-9*Ls*Lt){/* parallel: an end of one lying on the other still joins them */
      [[s,t,j],[t,s,i]].forEach(([u,v,vi])=>[u.a,u.b].forEach(p=>{if(segDist(p[0],p[1],v.a,v.b)<0.5){const ex=v.b[0]-v.a[0],ey=v.b[1]-v.a[1],l2=ex*ex+ey*ey||1;const k=((p[0]-v.a[0])*ex+(p[1]-v.a[1])*ey)/l2;if(k>0&&k<1)ts[vi].push(k)}}));continue}
    const u=((cx-ax)*dy-(cy-ay)*dx)/den,v=((cx-ax)*by-(cy-ay)*bx)/den,eu=0.5/Ls,ev=0.5/Lt;
    if(u<-eu||u>1+eu||v<-ev||v>1+ev)continue;ts[i].push(Math.max(0,Math.min(1,u)));ts[j].push(Math.max(0,Math.min(1,v)))}
  const N=base.map(p=>p.slice());/* the room's own corners come first, exactly */
  const node=p=>{for(let k=0;k<N.length;k++)if(Math.abs(N[k][0]-p[0])<0.5&&Math.abs(N[k][1]-p[1])<0.5)return k;N.push([R(p[0]),R(p[1])]);return N.length-1};
  const toEdge=(x,y)=>{let d=Infinity;for(let i=0;i<n;i++)d=Math.min(d,segDist(x,y,base[i],base[(i+1)%n]));return d};
  const E=new Map();
  segs.forEach((s,i)=>{const l=[...new Set(ts[i])].sort((a,b)=>a-b);let prev=null;l.forEach(t=>{const k=node([s.a[0]+(s.b[0]-s.a[0])*t,s.a[1]+(s.b[1]-s.a[1])*t]);
    if(prev!=null&&prev!==k){let ok=true;if(s.w){const mx=(N[prev][0]+N[k][0])/2,my=(N[prev][1]+N[k][1])/2;ok=pointInPoly(mx,my,base)&&toEdge(mx,my)>=1}
      if(ok){const key=prev<k?prev+'_'+k:k+'_'+prev;if(!E.has(key)||!s.w)E.set(key,{u:prev,v:k,w:s.w})}}
    prev=k})});
  let edges=[...E.values()];
  const faces=()=>{/* drop wall ends that lead nowhere, and wall pieces not joined to the room's edge */
    let ch=true;while(ch){ch=false;const deg=new Map();edges.forEach(e=>{deg.set(e.u,(deg.get(e.u)||0)+1);deg.set(e.v,(deg.get(e.v)||0)+1)});const keep=edges.filter(e=>!e.w||(deg.get(e.u)>1&&deg.get(e.v)>1));if(keep.length!==edges.length){edges=keep;ch=true}}
    const adj=new Map();edges.forEach(e=>{if(!adj.has(e.u))adj.set(e.u,[]);if(!adj.has(e.v))adj.set(e.v,[]);adj.get(e.u).push(e.v);adj.get(e.v).push(e.u)});
    const seen=new Set(),st=[];edges.forEach(e=>{if(!e.w)[e.u,e.v].forEach(k=>{if(!seen.has(k)){seen.add(k);st.push(k)}})});
    while(st.length){const k=st.pop();(adj.get(k)||[]).forEach(m=>{if(!seen.has(m)){seen.add(m);st.push(m)}})}
    edges=edges.filter(e=>seen.has(e.u));if(!edges.some(e=>e.w))return null;
    const A=new Map();edges.forEach(e=>{[[e.u,e.v],[e.v,e.u]].forEach(([a,b])=>{if(!A.has(a))A.set(a,[]);A.get(a).push(b)})});
    A.forEach((l,a)=>l.sort((x,y)=>Math.atan2(N[x][1]-N[a][1],N[x][0]-N[a][0])-Math.atan2(N[y][1]-N[a][1],N[y][0]-N[a][0])));
    const used=new Set(),out=[];
    A.forEach((l,a0)=>l.forEach(b0=>{if(used.has(a0+'>'+b0))return;const cyc=[];let a=a0,b=b0,g=0;
      while(!used.has(a+'>'+b)&&g++<10000){used.add(a+'>'+b);cyc.push(a);const L=A.get(b),i=L.indexOf(a);const c=L[(i-1+L.length)%L.length];a=b;b=c}
      const poly=cyc.map(k=>N[k]);if(polyArea(poly)>0)out.push({cyc,poly})}));
    return out};
  let F=null;
  for(let g=0;g<40;g++){F=faces();if(!F)return[base];
    const bad=F.find(f=>{const A=polyArea(f.poly),P=polyLen(f.poly.concat([f.poly[0]]));return A<RS_MINA||2*A/P<RS_MINW||new Set(f.cyc).size!==f.cyc.length});if(!bad)break;
    /* a sliver is no room (nor is a part pinched around an island): drop the longest wall piece around it and look again */
    let best=null,bl=-1;for(let i=0;i<bad.cyc.length;i++){const a=bad.cyc[i],b=bad.cyc[(i+1)%bad.cyc.length];const e=edges.find(x=>x.w&&((x.u===a&&x.v===b)||(x.u===b&&x.v===a)));if(!e)continue;const l=Math.hypot(N[a][0]-N[b][0],N[a][1]-N[b][1]);if(l>bl){bl=l;best=e}}
    if(!best)return[base];edges=edges.filter(e=>e!==best);F=null}
  if(!F||F.length<2)return[base];
  /* each part keeps the room's direction and starts at its first corner of the room; points the walls left in a straight line go */
  const sgn=Math.sign(polyArea(base))||1;
  return F.map(f=>{let c=f.cyc.filter((k,i,c0)=>k<n||!rsStraight(N[c0[(i-1+c0.length)%c0.length]],N[k],N[c0[(i+1)%c0.length]]));
    if(sgn<0)c.reverse();let i0=0,mn=Infinity;c.forEach((k,i)=>{if(k<mn){mn=k;i0=i}});c=c.slice(i0).concat(c.slice(0,i0));return c.map(k=>N[k].slice())})
    .sort((a,b)=>Math.abs(polyArea(b))-Math.abs(polyArea(a)))}
/* the outline of rooms that share edges (the parts of one split); null when they do not make one simple outline */
function rsUnion(polys){
  const sg0=Math.sign(polyArea(polys[0]))||1,Pp=polys.map(p=>polyArea(p)<0?p.slice().reverse():p);
  const K=v=>Math.round(v[0]*100)+','+Math.round(v[1]*100);const V=[],cnt=new Map();Pp.forEach(p=>{p.forEach(v=>V.push(v));new Set(p.map(K)).forEach(k=>cnt.set(k,(cnt.get(k)||0)+1))});
  const ed=[];Pp.forEach(p=>p.forEach((a,i)=>{const b=p[(i+1)%p.length],dx=b[0]-a[0],dy=b[1]-a[1],l2=dx*dx+dy*dy;if(l2<1e-6)return;const on=[],ex0=Math.min(a[0],b[0])-1,ex1=Math.max(a[0],b[0])+1,ey0=Math.min(a[1],b[1])-1,ey1=Math.max(a[1],b[1])+1;
    V.forEach(v=>{if(v[0]<ex0||v[0]>ex1||v[1]<ey0||v[1]>ey1)return;const t=((v[0]-a[0])*dx+(v[1]-a[1])*dy)/l2;if(!(t>1e-9&&t<1-1e-9))return;/* most points are nowhere near the line */const q=(v[0]-a[0])*dy-(v[1]-a[1])*dx;if(q*q>0.36*l2)return;if(segDist(v[0],v[1],a,b)<0.5)on.push([t,v])});on.sort((x,y)=>x[0]-y[0]);
    let pr=a;on.forEach(([,v])=>{if(K(v)!==K(pr)){ed.push([pr,v]);pr=v}});if(K(b)!==K(pr))ed.push([pr,b])}));
  const pool=new Map();ed.forEach(([a,b])=>{const l=pool.get(K(b)+'>'+K(a));if(l&&l.length){l.pop();return}const k=K(a)+'>'+K(b);if(!pool.has(k))pool.set(k,[]);pool.get(k).push([a,b])});
  const from=new Map();let bad=false;pool.forEach(l=>l.forEach(e=>{const k=K(e[0]);if(from.has(k))bad=true;from.set(k,e)}));if(bad||!from.size)return null;
  const loops=[];while(from.size){const k0=from.keys().next().value;const loop=[];let k=k0,g=0;while(from.has(k)&&g++<1e5){const e=from.get(k);from.delete(k);loop.push(e[0]);k=K(e[1])}if(k!==k0)return null;loops.push(loop)}
  if(loops.length!==1)return null;let L=loops[0];
  L=L.filter((b,i,L0)=>(cnt.get(K(b))||0)<2||!rsStraight(L0[(i-1+L0.length)%L0.length],b,L0[(i+1)%L0.length]));
  const sum=polys.reduce((s,p)=>s+Math.abs(polyArea(p)),0);if(L.length<3||Math.abs(Math.abs(polyArea(L))-sum)>Math.max(1000,sum*1e-6))return null;
  if(sg0<0)L.reverse();return L.map(p=>p.slice())}
/* the rooms of one floor (objs) take the shape its walls give them: those near the boxes, or every room when boxes is null. Nothing but the rooms in objs
   is touched. Returns null when no room changed, else {objs: the new list, gone: removed room id -> id of the room that took its place, split: how many
   rooms were divided, lost: [name, name of the room it merged into]}. ids gives the ids of new rooms and groups (random while editing, fixed on load) */
function rsApply(objs,boxes,ids,only){
  try{syncLinkedRooms(objs)}catch(e){}
  ids=ids||{id:()=>uid(),sg:()=>uid()};
  const walls=rsWalls(objs);const rooms=objs.filter(o=>o.t==='room'&&Array.isArray(o.pts)&&o.pts.length>=3);
  const hit=pts=>{if(!boxes)return true;const b=bboxPts(pts);return boxes.some(q=>q.x0<=b.x1&&q.x1>=b.x0&&q.y0<=b.y1&&q.y1>=b.y0)};
  const loop=id=>{const w=id&&objs.find(o=>o.id===id);return w&&w.t==='wall'&&w.closed?w:null};
  const groups=new Map(),units=[];let changed=false,split=0;
  rooms.forEach(r=>{if(r.sg){if(!groups.has(r.sg))groups.set(r.sg,[]);groups.get(r.sg).push(r)}else if((only&&only.has(r.id))||hit(r.pts))units.push({m:[r],base:r.pts,L:r.link&&loop(r.link)?r.link:null})});
  groups.forEach((m,g)=>{if(!m.some(r=>hit(r.pts)))return;
    const U=m.length>1?rsUnion(m.map(r=>r.pts)):null;
    if(!U){/* the parts were reshaped or removed on their own: they are separate rooms from now on */m.forEach(r=>{delete r.sg;delete r.sgP;delete r.sgL;units.push({m:[r],base:r.pts})});changed=true;return}
    /* the parts of a room that followed a closed wall: while they still make up its outline, they are re-formed from the wall as it is now */
    let base=U,L=m.map(r=>r.sgL).find(Boolean)||null;
    if(L){const w=loop(L),kp=m.map(r=>r.sgP).find(Boolean);let lp=null;if(w&&kp&&rsSame(kp,U)){try{lp=linkPts(w)}catch(e){}}
      if(!lp){m.forEach(r=>delete r.sgL);L=null;changed=true}
      else if(!rsSame(lp,U)){base=lp;m.forEach(r=>{if(r.sgP)r.sgP=lp.map(q=>q.slice())});changed=true}}
    units.push({m,base,g,L})});
  const COPY=['home','floorCol','fin','wallCol','zone','raise','nowall','det','fc','garden','outdoor'];
  const gone=new Map(),added=[],lost=[];let nRoom=rooms.length;const names=new Set(rooms.map(r=>r.name));
  units.forEach(u=>{const parts=rsSplit(u.base,walls),m=u.m,wt=wtHold(m);
    if(m.length===1&&parts.length===1)return;
    if(parts.length===m.length&&parts.every(p=>m.some(r=>rsAlike(r.pts,p))))return;/* the walls that changed leave these parts as they were */
    /* which part each room overlaps most: sample the outline on a grid */
    const bb=bboxPts(u.base),A=Math.abs(polyArea(u.base))||1,st=Math.max(10,Math.sqrt(A/3000));const ov=m.map(()=>parts.map(()=>0));
    for(let y=bb.y0+st/2;y<bb.y1;y+=st)for(let x=bb.x0+st/2;x<bb.x1;x+=st){const pi=parts.findIndex(p=>pointInPoly(x,y,p));if(pi<0)continue;const mi=m.findIndex(r=>pointInPoly(x,y,r.pts));if(mi>=0)ov[mi][pi]++}
    const pairs=[];m.forEach((r,mi)=>parts.forEach((p,pi)=>{if(ov[mi][pi]>0)pairs.push([ov[mi][pi],mi,pi])}));
    pairs.sort((a,b)=>b[0]-a[0]||Math.abs(polyArea(m[b[1]].pts))-Math.abs(polyArea(m[a[1]].pts)));
    const mOf=parts.map(()=>-1),pOf=m.map(()=>-1);pairs.forEach(([,mi,pi])=>{if(mOf[pi]<0&&pOf[mi]<0){mOf[pi]=mi;pOf[mi]=pi}});
    const g=parts.length>1?(u.g||ids.sg(m[0])):null;const keepP=m.map(r=>r.sgP).find(Boolean);const into=[],owner=parts.map((p,pi)=>mOf[pi]>=0?m[mOf[pi]]:null);
    m.forEach((r,mi)=>{if(pOf[mi]<0){let bp=0,bv=-1;parts.forEach((p,pi)=>{if(ov[mi][pi]>bv){bv=ov[mi][pi];bp=pi}});into.push([r,bp]);return}const p=parts[pOf[mi]];
      if(parts.length===1){r.pts=keepP&&rsSame(keepP,p)?keepP.map(q=>q.slice()):p;delete r.sg;delete r.sgP;delete r.sgL;if(u.L){/* one room again: it follows its wall as before */r.link=u.L;if('_lk' in r)r._lk=null}}
      else{if(!rsAlike(r.pts,p))r.pts=p;r.sg=g;if(!u.g&&!r.sgP)r.sgP=u.base.map(q=>q.slice());if(u.L){delete r.link;r.sgL=u.L}}});
    /* the outline before the split stays with the group when the room that held it merges away */
    if(parts.length>1&&keepP&&!m.some(r=>pOf[m.indexOf(r)]>=0&&r.sgP)){const k=m.find((r,mi)=>pOf[mi]>=0);if(k)k.sgP=keepP}
    parts.forEach((p,pi)=>{if(mOf[pi]>=0)return;let src=0,bv=-1;m.forEach((r,mi)=>{if(ov[mi][pi]>bv){bv=ov[mi][pi];src=mi}});const from=m[src];
      let nm;do{nm='Room '+(++nRoom)}while(names.has(nm));names.add(nm);
      const o={id:ids.id(from),t:'room',name:nm,pts:p,gid:null};COPY.forEach(k=>{if(from[k]!=null)o[k]=from[k]});o.sg=g;if(u.L)o.sgL=u.L;added.push({o,after:from});owner[pi]=o});
    into.forEach(([r,bp])=>{const to=owner[bp]||owner.find(Boolean);gone.set(r.id,to?to.id:null);if(to)lost.push([r.name,to.name])});
    wtGive(owner,wt);/* the walls keep their types */if(parts.length>m.length)split++;
    changed=true});
  if(!changed)return null;
  const out=gone.size?objs.filter(o=>!gone.has(o.id)):objs.slice();
  added.forEach(({o,after})=>{const i=out.indexOf(after);if(i>=0)out.splice(i+1,0,o);else out.push(o)});
  /* furniture a template put in a room that merged away belongs to the room that took its place */
  if(gone.size)out.forEach(o=>{if(o.tp&&gone.has(o.tp)){const to=gone.get(o.tp);if(to)o.tp=to;else delete o.tp}});
  try{syncLinkedRooms(out)}catch(e){}
  return{objs:out,gone,split,lost}}
/* rooms near the walls and rooms that changed take the shape the walls now give them; true when any room changed */
function roomsFollowWalls(boxes,only){
  const r=rsApply(S.objs,boxes,null,only);if(!r)return false;
  S.objs=r.objs;r.gone.forEach((to,id)=>sel.delete(id));
  /* the typical floors share their rooms: the furniture of the other typical floors follows the same merge */
  if(r.gone.size&&S.bld&&!roofMode){try{const cur=bldLevel(S);if(!cur.unique)S.bld.levels.forEach(l=>{if(l!==cur&&!l.unique)(l.fit||[]).forEach(o=>{if(o&&o.tp&&r.gone.get(o.tp))o.tp=r.gone.get(o.tp)})})}catch(e){}}
  /* a name the user gave is not dropped without a word (the parts a split made are called Room N, and those go quietly) */
  {const l=r.lost.filter(([a,b])=>a&&a!==b&&!/^Room \d+$/.test(a));if(l.length)setTimeout(()=>{try{toast(l.length===1?`${l[0][0]} is now part of ${l[0][1]} · Undo brings it back`:`${l.length} rooms merged into their neighbours (${l.map(x=>x[0]).join(', ')}) · Undo brings them back`)}catch(e){}},0)}
  if(RS){try{RS.map=rsMap()}catch(e){}}/* what was just settled is not looked at again */
  clashDirty=true;render();setTimeout(()=>{try{renderInspector()}catch(e){}},0);return true}
/* a plan being opened: on every floor, rooms that walls already divide are split as they would be had the walls just been drawn. Part of loading:
   no Undo step. New rooms get ids made from the room they came from, so two windows opening the same saved plan end up with the same rooms */
/* Only for a plan without the mark rs (migratePlan): one saved since rooms began to follow walls opens exactly as it was saved */
function rsOnLoad(plan,notes){let n=0;
  try{const b=plan.bld;if(!b)return 0;const used=new Set();const all=l=>{if(Array.isArray(l))l.forEach(o=>{if(o&&o.id)used.add(o.id)})};all(b.typical);all(b.cores);all(b.roofFit);Object.values(b.fits||{}).forEach(all);b.levels.forEach(l=>{all(l.base);all(l.fit)});
    const ids={id:from=>{let k=1,id;do{id=from.id+'-'+(++k)}while(used.has(id));used.add(id);return id},sg:r=>'sg-'+r.id};
    const run=list=>{if(!Array.isArray(list)||!list.some(o=>o.t==='room')||!list.some(o=>o.t==='wall'))return list;const r=rsApply(list,null,ids);if(!r)return list;n+=r.split;return r.objs};
    b.typical=run(b.typical);b.levels.forEach(l=>{if(l.unique)l.base=run(l.base)});
  }catch(e){console.error(e)}
  if(n&&notes)notes.push(`${n} ${n===1?'room was':'rooms were'} split along ${n===1?'its':'their'} walls`);return n}
/* a room edge that lies along a wall (a split's shared edge): the wall object stands there, so the room does not build a second one in 3D */
function rsEdgeOnWall(a,b,wsegs){return wsegs.some(([p,q])=>segDist(a[0],a[1],p,q)<1&&segDist(b[0],b[1],p,q)<1)}
