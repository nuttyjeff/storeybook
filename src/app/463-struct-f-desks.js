/* ================= structure: benches moved off the columns ================= */
/* The rooms are planned before the columns are set, against trial lines (468-arch-plan.js), and the lines that are then drawn are not always those: a floor came out with a column
   standing in twelve places (audit, 23 Dec 2026). So once the grid is set, each bench the app itself placed that has a column in it is
     1. moved to the nearest place in its room that is clear, the same size, or
     2. when its room cannot keep its seats that way, the room's benches are set out again round the columns, in rows, benches of six and four, or
     3. shortened, or taken out when nothing fits. Places lost are looked for in the other open rooms of the floor, and what is still short is said.
   Clear means the planner's own spaces, starting values and not rules: 550 off the walls, 225 off a column (the library's 1,000 behind a bench), 1,200 between benches, 1,500 from a door and out of its swing, 900 from other furniture.
   Furniture a person placed is never moved. A floor linked to others is worked out for all of them at once. No AI. */
const DSK={M:550,DOOR:1500,OFF:900,COL:225,STEP:50,B:[['BNS4214',6],['BNS2814',4]]},dskIs=o=>o.t==='item'&&/^BN\d/.test(o.code||'');
const dskN=u=>u.n;
/* the benches of a list: a bench and its chairs are one group, moved as one. pl: the app placed all of it; poly: the ground it takes, chairs drawn back */
function dskUnits(L,B){const by=new Map();L.forEach(o=>{if(o.t==='item'&&o.gid){if(!by.has(o.gid))by.set(o.gid,[]);by.get(o.gid).push(o)}});return L.filter(dskIs).map(o=>{const parts=o.gid?by.get(o.gid):[o],b=B.find(q=>q.l.code.slice(3)===o.code.slice(2)),w=b?b.w:o.w,d=b?b.d:o.d,box=(w,d)=>[[-w/2,-d/2],[w/2,-d/2],[w/2,d/2],[-w/2,d/2]].map(p=>{const q=rotPt(p[0],p[1],0,0,o.r||0);return[o.x+q[0],o.y+q[1]]});
  return{id:o.id,o,parts,code:b?b.l.code:'',n:Math.max(1,Math.round(+o.seats||1)),x:o.x,y:o.y,r:o.r||0,/* with the clear space the library gives it front and back, which a column may not stand in either */zone:box(w,Math.max(d,o.d+(+o.cf||0)+(+o.cb||0))),pl:!!b&&parts.every(q=>q.pl&&!q.locked)&&parts.filter(dskIs).length===1,poly:box(w,d)}})}
/* the lists that hold a floor's furniture: the shared layout, a floor's own, its fit-out, each with every floor it is on */
function dskStores(){const b=S.bld,out=[],lk=b.levels.filter(l=>!l.unique);if(lk.length)out.push({L:b.typical||[],on:lk});b.levels.forEach(l=>{if(l.unique)out.push({L:l.base||[],on:[l]});out.push({L:l.fit||[],on:[l]})});return out.filter(s=>s.L.some(o=>dskIs(o)&&o.pl))}
/* the room in its own frame (turned by -a), in cells of STEP: 1 where nothing may stand. big: things to keep off, as [outline, how far] */
function dskGrid(room,a,big){const c=Math.cos(-a),s=Math.sin(-a),T=p=>[p[0]*c-p[1]*s,p[0]*s+p[1]*c],P=room.map(T),B=bboxPts(P),st=DSK.STEP,nx=Math.ceil((B.x1-B.x0)/st),ny=Math.ceil((B.y1-B.y0)/st),g=new Uint8Array(nx*ny);
  const box=(x0,y0,x1,y1)=>{const i0=Math.max(0,Math.floor((x0-B.x0)/st+0.01)),i1=Math.min(nx,Math.ceil((x1-B.x0)/st-0.01)),j0=Math.max(0,Math.floor((y0-B.y0)/st+0.01)),j1=Math.min(ny,Math.ceil((y1-B.y0)/st-0.01));for(let j=j0;j<j1;j++)g.fill(1,j*nx+i0,Math.max(j*nx+i0,j*nx+i1))};
  for(let j=0;j<ny;j++)for(let i=0;i<nx;i++)if(!pointInPoly(B.x0+(i+.5)*st,B.y0+(j+.5)*st,P))g[j*nx+i]=1;
  P.forEach((p,k)=>{const q=P[(k+1)%P.length],m=DSK.M;if(Math.abs(p[0]-q[0])<2||Math.abs(p[1]-q[1])<2)return box(Math.min(p[0],q[0])-m,Math.min(p[1],q[1])-m,Math.max(p[0],q[0])+m,Math.max(p[1],q[1])+m);
    for(let j=0;j<ny;j++)for(let i=0;i<nx;i++)if(!g[j*nx+i]&&segDist(B.x0+(i+.5)*st,B.y0+(j+.5)*st,p,q)<m)g[j*nx+i]=1});
  big.forEach(([poly,d])=>{const b=bboxPts(poly.map(T));box(b.x0-d,b.y0-d,b.x1+d,b.y1+d)});
  return{g,nx,ny,x0:B.x0,y0:B.y0,box,back:p=>[p[0]*c+p[1]*s,-p[0]*s+p[1]*c],T}}
/* how many blocked cells lie in any box: a running sum */
function dskSum(G){const{g,nx,ny}=G,t=new Int32Array((nx+1)*(ny+1));for(let j=0;j<ny;j++){let r=0;for(let i=0;i<nx;i++){r+=g[j*nx+i];t[(j+1)*(nx+1)+i+1]=t[j*(nx+1)+i+1]+r}}return(i,j,w,h)=>i>=0&&j>=0&&i+w<=nx&&j+h<=ny&&t[(j+h)*(nx+1)+i+w]-t[j*(nx+1)+i+w]-t[(j+h)*(nx+1)+i]+t[j*(nx+1)+i]===0}
const dskCell=v=>Math.ceil(v/DSK.STEP-1e-6);
/* the nearest clear place to p (in the room's frame) for a w by h box, or null */
function dskNear(G,ok,p,w,h){const iw=dskCell(w),ih=dskCell(h),st=DSK.STEP;let best=null;for(let j=0;j+ih<=G.ny;j++)for(let i=0;i+iw<=G.nx;i++){const x=G.x0+i*st+w/2,y=G.y0+j*st+h/2,d=(x-p[0])**2+(y-p[1])**2;if((!best||d<best.d)&&ok(i,j,iw,ih))best={d,x,y}}return best}
/* the most seats in rows along one axis: rows of benches of six and four, each row filled round what stands in it, the rows as near as the space between them allows */
function dskRows(G,ok,turn,B,win){const[i0,j0,i1,j1]=win||[0,0,G.nx,G.ny],st=DSK.STEP,gap=dskCell(WS_ROW_GAP),D=dskCell(B[0].d),nu=Math.max(0,turn?j1-j0:i1-i0),nv=Math.max(0,turn?i1-i0:j1-j0),at=(u,v,w)=>turn?ok(v+i0,u+j0,D,w):ok(u+i0,v+j0,w,D),W=B.map(b=>dskCell(b.w)),row=v=>{const f=new Int16Array(nu+1),pick=new Int8Array(nu+1).fill(-1);
      for(let u=1;u<=nu;u++){f[u]=f[u-1];B.forEach((b,k)=>{const s=u-W[k];if(s<0||!at(s,v,W[k]))return;const n=b.n+(s-gap>0?f[s-gap]:0);if(n>f[u]){f[u]=n;pick[u]=k}})}return{f,pick}};
  const F=new Int32Array(nv+1),from=new Int32Array(nv+1).fill(-1),R=[];for(let e=1;e<=nv;e++){F[e]=F[e-1];const v=e-D;if(v<0)continue;const r=R[v]=row(v),n=r.f[nu]+(r.f[nu]&&v-gap>0?F[v-gap]:0);if(n>F[e]){F[e]=n;from[e]=v}}
  const out=[];for(let e=nv;e>0;){if(from[e]<0){e--;continue}const v=from[e],r=R[v];for(let u=nu;u>0;){const k=r.pick[u];if(k<0){u--;continue}const s=u-W[k],b=B[k],x=s*st+b.w/2,y=v*st+b.d/2;out.push({b,turn,x:G.x0+i0*st+(turn?y:x),y:G.y0+j0*st+(turn?x:y)});u=s-gap}e=v-gap}
  return{n:F[nv],L:out}}
/* the best of: one way round, the other, or the room in two parts with the space between benches kept, each part its own way round; then rows in what is left. It stops looking once there are as many as needed */
function dskPack(G,t0,B,need){const ok=dskSum(G),gap=dskCell(WS_ROW_GAP),two=win=>{const p=dskRows(G,ok,t0,B,win),q=dskRows(G,ok,1-t0,B,win);return q.n>p.n?q:p};let best=two();
  [0,1].forEach(ax=>{const n=ax?G.ny:G.nx,step=Math.max(10,Math.ceil(n/16));for(let c=step;c<n-step&&best.n<need;c+=step){const p=two(ax?[0,0,G.nx,c]:[0,0,c,G.ny]),q=two(ax?[0,c+gap,G.nx,G.ny]:[c+gap,0,G.nx,G.ny]);if(p.n+q.n>best.n)best={n:p.n+q.n,L:p.L.concat(q.L)}}});
  const H=Object.assign({},G,{g:G.g.slice()}),L=best.L.slice();let more=best.L,n=best.n;while(more.length&&n<need){dskKeep(H,more);const q=(ok2=>{const a=dskRows(H,ok2,t0,B),b=dskRows(H,ok2,1-t0,B);return b.n>a.n?b:a})(dskSum(H));more=q.L;L.push(...more);n+=q.n}return{n,L}}
/* the ground benches take, and the space round them, blocked */
function dskKeep(G,L){const{nx,ny,g}=G,st=DSK.STEP,m=WS_ROW_GAP;L.forEach(q=>{const w=(q.turn?q.b.d:q.b.w)/2+m,h=(q.turn?q.b.w:q.b.d)/2+m,i0=Math.max(0,Math.floor((q.x-w-G.x0)/st+.01)),i1=Math.min(nx,Math.ceil((q.x+w-G.x0)/st-.01)),j0=Math.max(0,Math.floor((q.y-h-G.y0)/st+.01)),j1=Math.min(ny,Math.ceil((q.y+h-G.y0)/st-.01));for(let j=j0;j<j1;j++)g.fill(1,j*nx+i0,Math.max(j*nx+i0,j*nx+i1))})}
/* all of it. Returns {n, was, now, by:[{floors, lost}]}: benches changed (moved, shortened, taken out or added), and the places on the floors that had one in a column, before and after */
function dskClear(){ensureBld(S);if(!roofMode)syncFloorOut(S);const b=S.bld,nm=levelNames(b),R={n:0,was:0,now:0,by:[]},B=DSK.B.map(([c,n])=>{const l=aiLib(c);return l&&{l,n,w:l.w,d:l.d}}).filter(Boolean);if(!B.length)return R;
  dskStores().forEach(st=>{const F=st.on.map(l=>floorObjsOf(S,l.id)||[]),cols=F.flatMap(L=>L.filter(isCol)).map(o=>svcCcItemPoly(o));if(!cols.length)return;
    const seen=new Set(),U=()=>dskUnits(st.L,B),mine=new Set(U().filter(u=>u.pl).map(u=>u.id)),others=[],inSet=new Set();F.forEach(L=>dskUnits(L,B).forEach(u=>{u.parts.forEach(q=>inSet.add(q.id));if(!mine.has(u.id)&&!others.some(v=>v.id===u.id))others.push(u)}));const rest=F.flat().filter(o=>o.t==='item'&&!seen.has(o.id)&&seen.add(o.id)&&!inSet.has(o.id)&&!isCol(o)&&!isBeam(o)&&!isCeil(o)&&!isDev(o)&&!isWin(o)&&!(o.mount&&+o.z>0)),doors=F.flat().filter(o=>isOpening(o)&&o.cat!=='Window'&&!isWin(o)),
      hit=u=>cols.some(c=>strHit(c,u.zone,20)),benches=()=>U().filter(u=>u.pl),bad=benches().filter(hit);if(!bad.length)return;
    const rooms=(F[0]||[]).filter(o=>o.t==='room'&&o.pts&&o.pts.length>2),area=r=>Math.abs(polyArea(r.pts)),roomOf=o=>rooms.filter(r=>pointInPoly(o.x,o.y,r.pts)).sort((p,q)=>area(p)-area(q))[0],count=()=>benches().reduce((a,u)=>a+dskN(u),0),was=count(),old=new Map(benches().map(u=>[u.id,u.code+Math.round(u.x)+','+Math.round(u.y)]));
    /* what stands in the way in a room, besides benches: columns, doors, other things, rooms drawn inside it */const inWay=r=>cols.map(c=>[c,DSK.COL]).concat(doors.map(d=>[[[d.x,d.y]],DSK.DOOR]),doors.flatMap(d=>strDoorPts(d).map(p=>[p,50])),rest.filter(o=>!isOpening(o)).map(o=>[svcCcItemPoly(o),strThing(o)==='loose'?DSK.OFF:DSK.M]),
        rooms.filter(q=>q!==r&&area(q)<area(r)&&pointInPoly(...centroid(q.pts),r.pts)).map(q=>[q.pts,DSK.M]),/* benches that are not this list's to move */others.map(u=>[u.poly,WS_ROW_GAP]));
    const turnOf=(o,a)=>Math.round(((o.r||0)*Math.PI/180-a)/(Math.PI/2))&1,put=(o,q,G,a)=>{const p=G.back([q.x,q.y]).map(Math.round),r=Math.round((a*180/Math.PI+(q.turn?90:0))*10)/10%360,t=q.o||o;
        if(t&&t.code===q.b.l.code){const dr=turnOf(t,a)===q.turn?0:r-t.r;return t.parts.map(m=>{const v=rotPt(m.x-t.x,m.y-t.y,0,0,dr);return Object.assign({},m,{x:Math.round(p[0]+v[0]),y:Math.round(p[1]+v[1]),r:(((m.r||0)+dr)%360+360)%360})})}
        const L=placeObjs(q.b.l,p[0],p[1],r);L.forEach(m=>{m.pl=1;if(t){if(t.o.gid)m.gid=t.o.gid;if(dskIs(m))m.id=t.id}});return L};
    const swap=(old,now)=>{const ids=new Set(old.flatMap(u=>u.parts.map(q=>q.id))),keep=st.L.filter(o=>!ids.has(o.id));st.L.splice(0,st.L.length,...keep,...now.flat())};
    const byRoom=new Map();bad.forEach(o=>{const r=roomOf(o);if(!byRoom.has(r))byRoom.set(r,[]);byRoom.get(r).push(o)});
    byRoom.forEach((H,r)=>{if(!r){/* in no room: nowhere to look for a place, so it is taken out */swap(H,[]);return}
      const a=((H[0].r||0)%90)*Math.PI/180,all=benches().filter(o=>roomOf(o)===r),good=all.filter(o=>!H.includes(o)),seats=all.reduce((n,o)=>n+dskN(o),0),way=inWay(r);
      /* 1. each to the nearest clear place, the others left where they are */const G=dskGrid(r.pts,a,way.concat(good.map(o=>[o.poly,WS_ROW_GAP]))),moved=[];H.slice().sort((p,q)=>dskN(q)-dskN(p)).forEach(o=>{const ok=dskSum(G),p=G.T([o.x,o.y]),t0=turnOf(o,a);let q=null;for(const b of B.filter(z=>z.n<=Math.max(dskN(o),4))){for(const t of[t0,1-t0]){const n=dskNear(G,ok,p,t?b.d:b.w,t?b.w:b.d);if(n&&(!q||n.d<q.d))q={x:n.x,y:n.y,d:n.d,b,turn:t,o}}if(q)break}
        if(!q)return;const w=q.turn?q.b.d:q.b.w,h=q.turn?q.b.w:q.b.d,g=WS_ROW_GAP;moved.push(q);G.box(q.x-w/2-g,q.y-h/2-g,q.x+w/2+g,q.y+h/2+g)});
      const n1=good.reduce((n,o)=>n+dskN(o),0)+moved.reduce((n,q)=>n+q.b.n,0);
      /* 2. the room set out again, when that keeps more */let re=null,G2=null;if(n1<seats){G2=dskGrid(r.pts,a,way);re=dskPack(G2,all.filter(o=>turnOf(o,a)).length*2>all.length?1:0,B,seats);if(re.n<=n1)re=null}
      if(re){let over=re.n-seats;const L=re.L.slice(),far=q=>{const p=G2.back([q.x,q.y]);return doors.reduce((m,d)=>Math.min(m,Math.hypot(d.x-p[0],d.y-p[1])),1e9)};/* no more than there were: the ones by a door go first */L.slice().sort((p,q)=>far(p)-far(q)).forEach(q=>{if(q.b.n<=over){L.splice(L.indexOf(q),1);over-=q.b.n}});
        /* each new place takes the nearest old bench of its size, so a bench keeps who it is */const pool=all.slice();const now=L.map(q=>{const p=G2.back([q.x,q.y]);let k=-1,bd=1e18;pool.forEach((o,i)=>{const d=(o.x-p[0])**2+(o.y-p[1])**2+(o.code===q.b.l.code?0:1e12);if(d<bd){bd=d;k=i}});const o=k>=0&&bd<1e12?pool.splice(k,1)[0]:null;return put(o,q,G2,a)});
        swap(all,now)}
      else{swap(H,moved.map(q=>put(q.o,q,G,a)));}});
    /* 3. places lost: in the other open rooms of the floor */let short=was-count();if(short>0)[...new Set(benches().map(roomOf).concat(rooms.filter(r=>archKind(r.name)==='open')))].filter(Boolean).sort((p,q)=>area(q)-area(p)).forEach(r=>{if(short<=0)return;const one=benches().find(o=>roomOf(o)===r),a=((one&&one.r||0)%90)*Math.PI/180,G=dskGrid(r.pts,a,inWay(r).concat(benches().map(o=>[o.poly,WS_ROW_GAP]))),t0=one?turnOf(one,a):0,near=one?G.T([one.x,one.y]):G.T(centroid(r.pts));
      /* benches nearest those already there first, no more than are short; one bench of four may give two over */[B,B.filter(z=>z.n<=4)].forEach(K=>{if(short<=0||!K.length)return;const put1=[];dskPack(G,t0,K,short).L.sort((u,v)=>Math.hypot(u.x-near[0],u.y-near[1])-Math.hypot(v.x-near[0],v.y-near[1])).forEach(z=>{if(z.b.n<=Math.max(short,4)&&short>0){st.L.push(...put(null,z,G,a));put1.push(z);short-=z.b.n}});dskKeep(G,put1)})});
    const lost=was-count(),now=new Map(benches().map(u=>[u.id,u.code+Math.round(u.x)+','+Math.round(u.y)])),n=[...new Set([...old.keys(),...now.keys()])].filter(k=>old.get(k)!==now.get(k)).length;R.n+=n*st.on.length;R.was+=was*st.on.length;R.now+=count()*st.on.length;R.by.push({floors:st.on.map(l=>nm[l.id]),lost})});
  if(!roofMode)syncFloorIn(S);return R}
/* in words, for the run's reply */
function dskSay(R){if(!R.n)return'';const lost=R.was-R.now,fl=q=>q.floors.length>3?`${q.floors[0]} to ${q.floors[q.floors.length-1]}`:q.floors.join(', '),L=R.by.filter(q=>q.lost),each=q=>`on ${q.floors.length>1?'each of ':''}${fl(q)}`;
  return`Benches clear of the columns: ${R.n} bench${R.n===1?' was':'es were'} moved, changed or taken out on ${R.by.map(fl).join(', ')}. ${lost>0?`${lost} place${lost===1?' is':'s are'} lost (${L.map(q=>q.lost>0?`${q.lost} fewer ${each(q)}`:`${-q.lost} more ${each(q)}`).join(', ')}), as no clear space is left for ${lost===1?'it':'them'}.`:'No place was lost.'}`}
/* {"do":"desks_clear"}: the whole building's run calls it; one Undo */
const dskCmd=info=>{if(roofMode)throw new Error('benches are on a floor, not on the roof');const R=dskClear(),t=dskSay(R);if(t){clashDirty=svcClashDirty=true;info.push(t)}return{R,t}};
