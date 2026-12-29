/* ================= egress / fire check (advisory) =================
   Geodesic travel distance to the nearest marked exit, corridor clear width, and single-route (dead-end) areas.
   Numbers are editable defaults, NOT a compliance sign-off. */
const FIRE_DEF={travel:30000,deadend:15000,corridor:1200};
/* the walk rule ARC-41 allows, mm, from the use, two ways out or one, and sprinklers. A use nobody has named (null) is never given a longer walk than the starting value */
const FIRE_HAZWALK=[10,20,20,35];/* the row of ARC-41 for high hazard, held to when the words say that a factory is one (ARC-82) */
/* said, names: what the building is called and its rooms, for what goes by the words: high hazard, and the 13 m of long-stay serviced apartments with one stair (ARC-81) */
const fireLimit=(use,two,spr,said,names)=>{const k=(two?2:0)+(spr?1:0),t=said===undefined?archSaidNow():said;let m=ARCH_USE[use||'office'].travel[k]*1000;if(fireHaz(use,names,t))m=Math.min(m,FIRE_HAZWALK[k]*1000);if(!two&&use==='hotel'&&ONE_SA2.test(t))m=Math.min(m,ONE.sa2Walk);return use?m:Math.min(m,FIRE_DEF.travel)},
  archSaidNow=()=>occSaid(S&&S.bld&&S.bld.arch&&S.bld.arch.opts&&S.bld.arch.opts.text);
/* where the limit on the open floor comes from, worked out afresh each time: {mm, by:'typed'|'rule'|'start', use, two, spr}. Typed: the figure somebody put in Checks. Rule: a building the floor
   planner made, or one set up with its use, for the ways out marked on this floor and the building's sprinklers as they are now, so that this check and the design review's (arch.travel, 469) say
   one thing. Start: anything else */
function fireFrom(){const t=S.fire&&S.fire.travel;if(t!=null&&t!==''&&num(t,0)>0)return{mm:num(t,FIRE_DEF.travel),by:'typed'};/* the walk in homes has its own rule and its own check (ARC-07, 469-homes-checks.js) */if(homesOn())return{mm:FIRE_DEF.travel,by:'start',homes:true};if(!S.bld||!S.bld.arch&&!ARCH_USE[S.bld.readAs])return{mm:FIRE_DEF.travel,by:'start'};
  try{const use=archUseKnown({}),two=archExits({objs:S.objs}).gr.length>1,spr=archSpr({}),mm=fireLimit(use,two,spr);return{mm,by:use||mm<FIRE_DEF.travel?'rule':'start',use,two,spr,open:!use}}catch(e){return{mm:FIRE_DEF.travel,by:'start'}}}
const fireRule=()=>fireFrom().by==='rule';
/* the limit and its source in one line, the same words in Checks, on the plan's key, in the review and in the assistant's answer */
function fireSay(f){f=f||fireFrom();const m=`${+(f.mm/1000).toFixed(1)} m: `;return m+(f.by==='typed'?'typed':f.by==='rule'?`rule ARC-41, ${f.use?ARCH_USE[f.use].n.toLowerCase():'read as offices, as the use is not known'}, ${f.spr?'sprinklered':'not sprinklered'}, ${f.two?'two ways out':'one way out'}`:`starting value, not a rule${f.homes?'. For homes the walk is measured from the front door by rule ARC-07: see Review':f.open?' (the use of the building is not known)':''}`)}
function fireCfg(){const f=S.fire||{};return{get travel(){return fireFrom().mm},deadend:num(f.deadend,FIRE_DEF.deadend),corridor:num(f.corridor,FIRE_DEF.corridor)}}
let EG={on:false,res:null,img:null,geo:null};
function curLv(){return S.bld?bldLevel(S).id:null}
/* a pin dropped on the roof shows on the roof, and only there */function visPins(){const cl=curLv();return (S.pins||[]).filter(p=>!S.bld||(p.roof?roofMode:!roofMode&&(!p.lv||p.lv===cl)))}
function pinsLayer(){const ps=visPins();if(!ps.length)return'';const r=Math.max(240,fs(11));let s='';
  ps.forEach((p,idx)=>{/* the pin's status by shape as well as colour (581-pin-ask.js): its number while open, three dots while a change for it waits for Accept or Undo, a tick when resolved, "!" beside the number when the assistant could not do it */const st=typeof pinAskState==='function'?pinAskState(p):(p.done?'done':'open'),cls='pin-m'+(st==='done'?' done':st==='open'?'':' '+st)+(pinSel===p.id?' sel':'');
    s+=`<g class="${cls}" data-pin="${esc(p.id)}" transform="translate(${+p.x||0},${+p.y||0})"><circle class="pin-body" r="${r}"/><text class="pin-n" x="0" y="0" font-size="${fs(12)}">${st==='done'?'✓':st==='wait'?'…':Number(pinNo(p))||''}</text>${typeof pinAskMark==='function'?pinAskMark(p,r):''}</g>`});
  return s}
const egressVis=o=>visible(o);
/* a door marked as an exit into the room of a stair that stops short of this floor leads nowhere: it is no way out here. A door from that room to the open air still is, and so is one
   into the room of a stair that does come here. An office with an open stair in it is no stair room: STARTING VALUE, a room of more than 4 times the stair's own area with no stair in its name */
function exitLost(objs){const gone=(S.bld&&S.bld.cores||[]).filter(c=>c.t==='item'&&c.shape==='stair'&&!objs.some(o=>o.id===c.id));if(!gone.length)return()=>false;const R=objs.filter(o=>o.t==='room'&&Array.isArray(o.pts)&&o.pts.length>2),up=R.filter(r=>objs.some(o=>o.t==='item'&&o.shape==='stair'&&pointInPoly(o.x,o.y,r.pts))),W=R.filter(r=>!up.includes(r)&&gone.some(c=>pointInPoly(c.x,c.y,r.pts)&&(/\bstair/i.test(r.name||'')||Math.abs(polyArea(r.pts))<=4*c.w*c.d))),at=(o,r)=>r.pts.some((a,i)=>segDist(o.x,o.y,a,r.pts[(i+1)%r.pts.length])<250);
  return o=>isOpening(o)&&W.some(r=>at(o,r))&&!up.some(r=>at(o,r))&&R.some(r=>!W.includes(r)&&at(o,r))}
function egressExits(){const lost=exitLost(S.objs);return S.objs.filter(o=>o.exit&&(isOpening(o)||isCore(o))&&visible(o)&&!lost(o))}
/* a lift shaft or a service riser: nobody starts a way out in it (audit, 23 Dec 2026: "Lifts has no route to a marked exit" on every floor). By its name, a lift lobby or a lift motor room being places people stand in */
const egressShaft=r=>/\b(?:lifts?|elevators?|risers?|shafts?|ducts?)\b/i.test(r.name||'')&&!/lobby|lobbies|hall|corridor|passage|motor|machine|plant|office|store|\broom\b(?!s)/i.test(String(r.name).replace(/\b(?:riser|shaft|duct)s?\s+room\b/gi,'riser'));
/* the numbers of the floor in S.objs, with what is hidden in Tags left out as on the plan, for the reviews that measure every floor: kept by the shapes they come from, so a floor like the one below, or like
   it was before a change elsewhere, is not walked again. Names and ids are the floor's own */
const EG_KEPT=keepOf(120);
function egressNumbers(){const cfg=fireCfg(),R=S.objs.filter(o=>o.t==='room'&&!o.court&&!o.hole),k=[],/* it looks at the stairs of the other floors too */lost=exitLost(S.objs);S.objs.forEach(o=>{const v=visible(o)?1:0;if(o.t==='room')k.push([v+(o.court?2:0)+(o.nowall?4:0)+(egressShaft(o)?8:0),o.pts]);else if(o.t==='wall'){if(!o.site)k.push([v,o.pts,o.th||0,o.bulge||0,o.closed?1:0,o.spline?1:0])}else if(isCol(o)||isCore(o)||isOpening(o))k.push([v+(o.exit?2:0)+(isWin(o)?4:0)+(isOpening(o)?8:0)+(o.exit&&lost(o)?16:0),o.shape,o.x,o.y,o.w,o.d,o.r||0,o.a||0])});
  const v=EG_KEPT(JSON.stringify([cfg.travel,cfg.deadend,cfg.corridor,P.wall||0,(P.det&&P.det.gap)||0,k]),()=>{const at=new Map(R.map((o,i)=>[o.id,i])),r=egressCompute('seen');return r.err?r:{worst:r.worst,worstXY:r.worstXY,exits:r.exits,unreached:r.unreached,rooms:r.rooms.map(x=>[at.get(x.id),x.mx,x.reach,x.fail])}});
  return v.err?v:{cfg:Object.assign({},cfg,{say:fireSay()}),worst:v.worst,worstXY:v.worstXY,exits:v.exits,unreached:v.unreached,rooms:v.rooms.map(([i,mx,reach,fail])=>({id:R[i].id,name:R[i].name||'Room',mx,reach,fail}))}}
/* lite: the numbers only, for the design review (474-design-review.js): no heat map picture, and what is hidden in Tags counts too, unless it is 'seen' */
/* src: points [x, y] to measure from in place of the exits, as for a hose reel (469-fire-a-layout.js) */
function egressCompute(lite,src){
  const visible=lite&&lite!=='seen'?()=>true:egressVis;
  const cfg=Object.assign({},fireCfg(),{say:fireSay()});
  /* a court is outside: nobody starts in it and no way out is measured through it (the floor's outline already leaves it out) */const rooms=S.objs.filter(o=>o.t==='room'&&!o.court&&!o.hole&&visible(o)),courts=S.objs.filter(o=>o.t==='room'&&(o.court||o.hole)&&visible(o));
  const walls=S.objs.filter(o=>o.t==='wall'&&!o.site&&visible(o));
  const obst=S.objs.filter(o=>(isCol(o)||isCore(o))&&visible(o));
  const lost=exitLost(S.objs),exits=src?src.map(p=>({x:p[0],y:p[1],at:1})):S.objs.filter(o=>o.exit&&(isOpening(o)||isCore(o))&&visible(o)&&!lost(o));
  if(!rooms.length&&!walls.length)return{err:'Draw rooms or walls first, then mark an exit.'};
  const plate=floorPlate();
  if(!plate.length)return{err:'Could not trace the floor outline — make sure rooms or walls enclose the space.'};
  if(!exits.length)return{err:'Mark at least one exit: select a door or an exit stair, then tick “Final exit (egress)”.'};
  const pts=[];plate.forEach(poly=>poly.forEach(p=>pts.push(p)));const B=bboxPts(pts);
  const pad=1500;let c=180;const gw=B.x1-B.x0+2*pad,gh=B.y1-B.y0+2*pad,maxCells=300000;
  if(gw*gh/(c*c)>maxCells)c=Math.ceil(Math.sqrt(gw*gh/maxCells));
  const gx0=B.x0-pad,gy0=B.y0-pad,GW=Math.ceil(gw/c)+1,GH=Math.ceil(gh/c)+1,N=GW*GH;
  const CX=i=>gx0+(i+0.5)*c,CY=j=>gy0+(j+0.5)*c;
  const inside=new Uint8Array(N),blocked=new Uint8Array(N),nearDoor=new Uint8Array(N);
  const fill=(poly,arr)=>{for(let j=0;j<GH;j++){const y=CY(j),xs=[];for(let i=0,k=poly.length-1;i<poly.length;k=i++){const a=poly[i],b=poly[k];if((a[1]>y)!==(b[1]>y))xs.push(a[0]+(y-a[1])*(b[0]-a[0])/(b[1]-a[1]))}xs.sort((p,q)=>p-q);for(let t=0;t+1<xs.length;t+=2){const i0=Math.max(0,Math.ceil((xs[t]-gx0)/c-0.5)),i1=Math.min(GW-1,Math.floor((xs[t+1]-gx0)/c-0.5));for(let i=i0;i<=i1;i++)arr[j*GW+i]=1}}};
  const line=(a,b,r)=>{r=Math.max(r,c*0.6);const i0=Math.max(0,Math.floor((Math.min(a[0],b[0])-r-gx0)/c)),i1=Math.min(GW-1,Math.ceil((Math.max(a[0],b[0])+r-gx0)/c)),j0=Math.max(0,Math.floor((Math.min(a[1],b[1])-r-gy0)/c)),j1=Math.min(GH-1,Math.ceil((Math.max(a[1],b[1])+r-gy0)/c));if(a[0]===b[0]||a[1]===b[1]){/* square to the plan, as nearly all walls are: the same distance without the general sum */const x0=Math.min(a[0],b[0]),x1=Math.max(a[0],b[0]),y0=Math.min(a[1],b[1]),y1=Math.max(a[1],b[1]),r2=r*r;for(let j=j0;j<=j1;j++){const y=CY(j),v=y<y0?y0-y:y>y1?y-y1:0;for(let i=i0;i<=i1;i++){const x=CX(i),u=x<x0?x0-x:x>x1?x-x1:0;if(u*u+v*v<=r2)blocked[j*GW+i]=1}}return}for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++)if(segDist(CX(i),CY(j),a,b)<=r)blocked[j*GW+i]=1};
  plate.forEach(poly=>fill(poly,inside));
  /* the opening over a hall two storeys high (469-hall-height.js) is inside the outline and has no floor */courts.forEach(r=>{if(!r.hole)return;const z=new Uint8Array(N);fill(r.pts,z);for(let i=0;i<N;i++)if(z[i])inside[i]=0});
  rooms.forEach(r=>{if(!r.nowall)r.pts.forEach((p,i)=>line(p,r.pts[(i+1)%r.pts.length],(P.wall||100)/2))});
  courts.forEach(r=>r.pts.forEach((p,i)=>line(p,r.pts[(i+1)%r.pts.length],(P.wall||100)/2)));
  walls.forEach(w=>wallSegs(w).forEach(([a,b])=>line(a,b,(w.th||100)/2)));
  obst.forEach(o=>bodyLocal(o).forEach(poly=>fill(toW(o,poly),blocked)));
  const doors=S.objs.filter(o=>isOpening(o)&&!isWin(o)&&visible(o));
  const carve=o=>{const w=(o.w||900),dd=Math.max(o.d||200,(P.wall||150)+300),/* no wider than the opening: a grid step more on each side also opened the walls of a corridor whose door is as wide as it is, and the walk went through them. An opening under three steps wide keeps the step, or it could close */m=w<3*c?c:0,poly=toW(o,rectP(-w/2-m,-dd/2-(P.wall||150),w/2+m,dd/2+(P.wall||150)));
    const bb=bboxPts(poly),i0=Math.max(0,Math.floor((bb.x0-gx0)/c)),i1=Math.min(GW-1,Math.ceil((bb.x1-gx0)/c)),j0=Math.max(0,Math.floor((bb.y0-gy0)/c)),j1=Math.min(GH-1,Math.ceil((bb.y1-gy0)/c));
    for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++)if(pointInPoly(CX(i),CY(j),poly)){blocked[j*GW+i]=0;nearDoor[j*GW+i]=1}};
  doors.forEach(carve);
  const walk=new Uint8Array(N);if(courts.length){const cc=new Uint8Array(N);courts.forEach(r=>fill(r.pts,cc));for(let k=0;k<N;k++)if(cc[k])inside[k]=0}for(let k=0;k<N;k++)walk[k]=(inside[k]&&!blocked[k])?1:0;
  /* Dijkstra from all exit seeds */
  const INF=Infinity,dist=new Float64Array(N);dist.fill(INF);
  /* a step costs one of two lengths, so what each length pushes comes out in the order it went in: two plain queues (straight, diagonal) take the place of a heap, and the distances are the same */
  const Q0=[],Q1=[],K0=[],K1=[];let h0=0,h1=0;const hpushq=(d,k)=>{Q0.push(d);K0.push(k)};
  const seedAt=(wx,wy,R)=>{let any=false;const i0=Math.max(0,Math.floor((wx-R-gx0)/c)),i1=Math.min(GW-1,Math.ceil((wx+R-gx0)/c)),j0=Math.max(0,Math.floor((wy-R-gy0)/c)),j1=Math.min(GH-1,Math.ceil((wy+R-gy0)/c));
    for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){const k=j*GW+i;if(walk[k]&&Math.hypot(CX(i)-wx,CY(j)-wy)<=R){if(dist[k]>0){dist[k]=0;hpushq(0,k)}any=true}}return any};
  exits.forEach(o=>{const R=o.at?c:Math.max(o.w||1200,o.d||1200,1600)/2+2*c;if(!seedAt(o.x,o.y,R)){/* nudge: nearest walkable */let best=-1,bd=1e9;for(let k=0;k<N;k++)if(walk[k]){const d=Math.hypot(CX(k%GW)-o.x,CY((k/GW)|0)-o.y);if(d<bd){bd=d;best=k}}if(best>=0&&bd<8*c){dist[best]=0;hpushq(0,best)}}});
  const D=c,Dd=c*1.4142136;
  while(h0<Q0.length||h1<Q1.length){let d,k;if(h1>=Q1.length||h0<Q0.length&&Q0[h0]<=Q1[h1]){d=Q0[h0];k=K0[h0++]}else{d=Q1[h1];k=K1[h1++]}if(d>dist[k])continue;const i=k%GW,j=(k/GW)|0,L=i>0&&walk[k-1],R=i<GW-1&&walk[k+1],U=j>0&&walk[k-GW],Dn=j<GH-1&&walk[k+GW],a=d+D,b=d+Dd;
    if(L&&a<dist[k-1]){dist[k-1]=a;Q0.push(a);K0.push(k-1)}if(R&&a<dist[k+1]){dist[k+1]=a;Q0.push(a);K0.push(k+1)}if(U&&a<dist[k-GW]){dist[k-GW]=a;Q0.push(a);K0.push(k-GW)}if(Dn&&a<dist[k+GW]){dist[k+GW]=a;Q0.push(a);K0.push(k+GW)}
    if(L&&U&&walk[k-GW-1]&&b<dist[k-GW-1]){dist[k-GW-1]=b;Q1.push(b);K1.push(k-GW-1)}if(R&&U&&walk[k-GW+1]&&b<dist[k-GW+1]){dist[k-GW+1]=b;Q1.push(b);K1.push(k-GW+1)}if(L&&Dn&&walk[k+GW-1]&&b<dist[k+GW-1]){dist[k+GW-1]=b;Q1.push(b);K1.push(k+GW-1)}if(R&&Dn&&walk[k+GW+1]&&b<dist[k+GW+1]){dist[k+GW+1]=b;Q1.push(b);K1.push(k+GW+1)}
  }
  /* per-room worst travel distance */
  let worst=0,worstXY=null,unreached=0;
  const roomRes=rooms.filter(r=>!egressShaft(r)).map(r=>{let mx=-1,mxXY=null,reach=false,cells=0;const bb=bboxPts(r.pts),i0=Math.max(0,Math.floor((bb.x0-gx0)/c)),i1=Math.min(GW-1,Math.ceil((bb.x1-gx0)/c)),j0=Math.max(0,Math.floor((bb.y0-gy0)/c)),j1=Math.min(GH-1,Math.ceil((bb.y1-gy0)/c));
    /* pointInPoly, with the sides that cross a row worked out once for the row */const P0=r.pts;for(let j=j0;j<=j1;j++){const y=CY(j),X=[];for(let a=0,z=P0.length-1;a<P0.length;z=a++)if((P0[a][1]>y)!==(P0[z][1]>y))X.push((P0[z][0]-P0[a][0])*(y-P0[a][1])/(P0[z][1]-P0[a][1])+P0[a][0]);if(X.length)for(let i=i0;i<=i1;i++){const k=j*GW+i;if(!walk[k])continue;const x=CX(i);let c=false;for(let a=0;a<X.length;a++)if(x<X[a])c=!c;if(!c)continue;cells++;if(dist[k]<INF){reach=true;if(dist[k]>mx){mx=dist[k];mxXY=[CX(i),CY(j)]}}}}
    if(!cells)return null;const miss=cells&&!reach;if(reach&&mx>worst){worst=mx;worstXY=mxXY}if(miss)unreached++;
    return{id:r.id,name:r.name||'Room',mx:reach?mx:INF,reach,fail:!reach||mx>cfg.travel};}).filter(Boolean);
  /* lite.at: the walk from these points as well, each from the nearest place somebody can stand (469-homes-checks.js) */const near=lite&&Array.isArray(lite.at)?lite.at.map(([x,y])=>{let m=INF;const n=Math.ceil(900/c),i0=Math.round((x-gx0)/c-0.5),j0=Math.round((y-gy0)/c-0.5);for(let j=Math.max(0,j0-n);j<=Math.min(GH-1,j0+n);j++)for(let i=Math.max(0,i0-n);i<=Math.min(GW-1,i0+n);i++){const k=j*GW+i;if(walk[k]&&dist[k]<INF)m=Math.min(m,dist[k]+Math.hypot(CX(i)-x,CY(j)-y))}return m}):null;
  if(lite){const R={cfg,near,worst:worstXY?worst:0,worstXY,rooms:roomRes,exits:exits.length,unreached};if(lite==='field'){/* the same grid asked again and again (469-fire-c-places.js): the walk from any place, how much of the floor is over a walk, what one more point would mend, and that point added for good. Distances from the exits given; Infinity where there is no way */
      const near=(A,x,y,o)=>{const i0=Math.floor((x-gx0)/c),j0=Math.floor((y-gy0)/c);let b=INF;for(let r=0;r<(o||4)&&b===INF;r++)for(let j=j0-r;j<=j0+r;j++)for(let i=i0-r;i<=i0+r;i++)if(i>=0&&j>=0&&i<GW&&j<GH&&A[j*GW+i]<b)b=A[j*GW+i];return b},
        /* spreads from p over A, no farther than cap; gives the cells it made nearer */run=(A,p,cap)=>{const q0=[],q1=[],k0=[],k1=[],got=[];let a0=0,a1=0;const i0=Math.floor((p[0]-gx0)/c),j0=Math.floor((p[1]-gy0)/c);/* as a person's own place is seeded above: every cell within a step */let any=false;const put=k=>{if(A[k]>0){A[k]=0;q0.push(0);k0.push(k);got.push(k)}any=true};let s=-1,sd=1e9;for(let j=Math.max(0,j0-8);j<=Math.min(GH-1,j0+8);j++)for(let i=Math.max(0,i0-8);i<=Math.min(GW-1,i0+8);i++)if(walk[j*GW+i]){const v=Math.hypot(CX(i)-p[0],CY(j)-p[1]);if(v<=c)put(j*GW+i);if(v<sd){sd=v;s=j*GW+i}}if(!any){if(s<0)return got;put(s)}
          const step=(k,v,d)=>{if(v<=cap&&v<A[k]){A[k]=v;got.push(k);if(d){q1.push(v);k1.push(k)}else{q0.push(v);k0.push(k)}}};while(a0<q0.length||a1<q1.length){let d,k;if(a1>=q1.length||a0<q0.length&&q0[a0]<=q1[a1]){d=q0[a0];k=k0[a0++]}else{d=q1[a1];k=k1[a1++]}if(d>A[k])continue;const i=k%GW,j=(k/GW)|0,L=i>0&&walk[k-1],E=i<GW-1&&walk[k+1],U=j>0&&walk[k-GW],W=j<GH-1&&walk[k+GW],a=d+D,b=d+Dd;if(L)step(k-1,a);if(E)step(k+1,a);if(U)step(k-GW,a);if(W)step(k+GW,a);if(L&&U&&walk[k-GW-1])step(k-GW-1,b,1);if(E&&U&&walk[k-GW+1])step(k-GW+1,b,1);if(L&&W&&walk[k+GW-1])step(k+GW-1,b,1);if(E&&W&&walk[k+GW+1])step(k+GW+1,b,1)}return got},own=new Uint8Array(N);rooms.filter(r=>!egressShaft(r)).forEach(r=>fill(r.pts,own));
      const far=()=>{let w=-1,at=-1;for(let k=0;k<N;k++)if(own[k]===1&&walk[k]&&dist[k]<INF&&dist[k]>w){w=dist[k];at=k}R.worst=Math.max(0,w);R.worstXY=at<0?null:[CX(at%GW),CY((at/GW)|0)]};
      R.at=(x,y)=>near(dist,x,y);R.over=m=>{let n=0;for(let k=0;k<N;k++)if(own[k]&&dist[k]<INF&&dist[k]>m)n++;return n};R.from=(p,cap)=>{const A=new Float64Array(N);A.fill(INF);run(A,p,cap);return(x,y)=>near(A,x,y,/* a place itself, not one through the wall beside it */2)};R.gain=(p,m)=>{const A=new Float64Array(N);A.fill(INF);let n=0;run(A,p,m);for(let k=0;k<N;k++)if(own[k]&&A[k]<INF&&dist[k]>m&&dist[k]<INF)n++;return n};R.add=p=>{run(dist,p,INF);far()};R.reach=(p,m)=>{const A=new Float64Array(N);A.fill(INF);return[...new Set(run(A,p,m))].filter(k=>own[k])};/* a place nothing can serve, and what is near it, is no longer looked at for the farthest point */R.skip=(p,m)=>{const A=new Float64Array(N);A.fill(INF);run(A,p,m).forEach(k=>{if(own[k])own[k]=2});far()}}return R}
  /* heatmap image */
  const cv=document.createElement('canvas');cv.width=GW;cv.height=GH;const ctx=cv.getContext('2d'),img=ctx.createImageData(GW,GH),px=img.data;
  const lim=cfg.travel;
  for(let k=0;k<N;k++){let r=0,g=0,b=0,a=0;if(walk[k]){if(dist[k]===INF){r=150;g=120;b=170;a=150}else{const t=Math.min(1.6,dist[k]/lim);if(t<=1){const u=t;r=Math.round(31+u*(245-31));g=Math.round(157+u*(179-157));b=Math.round(85+u*(1-85))}else{const u=Math.min(1,(t-1)/0.6);r=Math.round(245+u*(197-245));g=Math.round(179+u*(26-179));b=Math.round(1+u*(45-1))}a=150}}px[k*4]=r;px[k*4+1]=g;px[k*4+2]=b;px[k*4+3]=a}
  ctx.putImageData(img,0,0);
  return{cfg,GW,GH,c,gx0,gy0,worst:worstXY?worst:0,worstXY,rooms:roomRes,exits:exits.length,unreached,imgURL:cv.toDataURL(),geo:{x:gx0,y:gy0,w:GW*c,h:GH*c}};
}
function egressRun(silent){EG.on=false;EG.img=null;EG.res=null;EG.at=egressAt();render();const res=egressCompute();/* what to do about it, in the panel's own words */if(res.err&&/^Mark at least/.test(res.err))res.err='No exit is marked on this floor. Press Mark exits, then click each door or stair people leave by.';EG.res=res;EG.on=!res.err;if(res.err){EG.img=null;if(!silent)toast(res.err)}else{EG.img=res.imgURL;EG.geo=res.geo}/* the colours and distances are drawn on the plan only: asked for in 3D or Building, that is where the person is taken */if(!silent&&EG.on&&is3D)egressSee();render();if(!$('#p-fire').hidden)renderFire();return res}
function egressSee(){const was=bldView?'Building':'3D';setView('2d');if(!is3D)toast(`The distances are drawn on the plan, so this is 2D. Press ${was} at the top to go back`)}
/* the limit changed since the plan was coloured (sprinklers, use, ways out, Undo): coloured again to it. True when it was */
/* the walks belong to the floor they were worked out on: on another floor, the roof or another plan they are worked out again, or put away where no exit is marked (they stayed on screen over the wrong floor) */
const egressAt=()=>(curTab?curTab.id:'')+'|'+(roofMode?'roof':S.bld?S.bld.active:'');
function egressFresh(){if(EG.res&&EG.at!==egressAt()){const on=EG.on;EG.at=egressAt();EG.on=false;EG.res=null;EG.img=null;if(on&&!roofMode){const r=egressCompute();if(!r.err){EG.res=r;EG.on=true;EG.img=r.imgURL;EG.geo=r.geo}}return true}
  if(!EG.on||!EG.res||EG.res.err||EG.res.cfg.say===fireSay())return false;const r=egressCompute();EG.res=r;EG.on=!r.err;EG.img=r.err?null:r.imgURL;if(!r.err)EG.geo=r.geo;return true}
function egressLayer(){let s='';egressFresh();
  if(EG.on&&EG.res&&!EG.res.err){const r=EG.res,g=r.geo;
    if(EG.img)s+=`<image href="${EG.img}" x="${g.x}" y="${g.y}" width="${g.w}" height="${g.h}" opacity="0.55" preserveAspectRatio="none"/>`;
    egressExits().forEach(o=>{s+=`<rect class="eg-exit" x="${o.x-220}" y="${o.y-220}" width="440" height="440" rx="60"/><text class="eg-exit-t" x="${o.x}" y="${o.y+fs(5)}" font-size="${fs(13)}" text-anchor="middle">EXIT</text>`});
/* far out, the walks of a row of small rooms were written over each other: a room with no way out or too long a walk and the longest walk are always there, any other only where there is
       room for it. Checks lists every room. None while the ways out are being marked: the buttons need the space */
    const put=egressExits().map(o=>[o.x,o.y,fs(40),fs(16)]),W=fs(48),H=fs(14);
    if(!EXM.on)r.rooms.slice().sort((a,b)=>(b.reach?b.fail?1:0:2)-(a.reach?a.fail?1:0:2)||b.mx-a.mx).forEach((rm,i)=>{const o=byId(rm.id);if(!o)return;const ct=centroid(o.pts),y=ct[1]+fs(34);if(rm.reach&&!rm.fail&&i&&put.some(q=>Math.abs(q[0]-ct[0])<(W+q[2])/2&&Math.abs(q[1]-y)<(H+q[3])/2))return;put.push([ct[0],y,W,H]);if(!rm.reach)s+=`<text class="eg-fail" x="${ct[0]}" y="${y}" font-size="${fs(12)}" text-anchor="middle">no route to an exit</text>`;else s+=`<text class="${rm.fail?'eg-fail':'eg-ok'}" x="${ct[0]}" y="${y}" font-size="${fs(12)}" text-anchor="middle">${(rm.mx/1000).toFixed(1)} m${rm.fail?' ⚠':''}</text>`});
  }
  if(S.section&&S.section.a&&S.section.b){const a=S.section.a,b=S.section.b,mx=(a[0]+b[0])/2,my=(a[1]+b[1])/2;let nx=b[1]-a[1],ny=-(b[0]-a[0]);const L=Math.hypot(nx,ny)||1;nx/=L;ny/=L;if(S.section.flip){nx=-nx;ny=-ny}const al=fs(60);
    if(secSel===true)s+=`<line class="selo" x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}"/>`;
    s+=`<line class="sec-line" x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}"/><path class="sec-arr" d="M${mx} ${my}L${mx+nx*al-ny*al*0.3} ${my+ny*al+nx*al*0.3}L${mx+nx*al+ny*al*0.3} ${my+ny*al-nx*al*0.3}Z"/>`;
    if(secSel===true){[a,b].forEach((p,i)=>{s+=`<circle class="vh" data-sech="${i}" cx="${p[0]}" cy="${p[1]}" r="${fs(7)}" style="pointer-events:all"/>`})}}
  s+=exmSVG();/* section B: 479-sheets-5-secb.js */s+=secBSvg();
  return s;
}
function sectionApply(){if(!T3||!T3.renderer)return;kick3D();const r=T3.renderer,sec=SHW.sec||S.section;/* SHW.sec: a section shown for a moment, not the plan's (605) */
  if(sec&&sec.on&&sec.a&&sec.b&&is3D&&!WALK.on&&!bldView){const{THREE}=T3,s=0.001,a=sec.a,b=sec.b;let nx=b[1]-a[1],ny=-(b[0]-a[0]);const L=Math.hypot(nx,ny)||1;nx/=L;ny/=L;if(sec.flip){nx=-nx;ny=-ny}
    const n=new THREE.Vector3(nx,0,ny),pt=new THREE.Vector3(a[0]*s,0,a[1]*s),pl=new THREE.Plane();pl.setFromNormalAndCoplanarPoint(n,pt);r.clippingPlanes=[pl]}
  else r.clippingPlanes=[];
  if(is3D&&T3.scene&&!T3.raf)r.render(T3.scene,T3.camera);
}

