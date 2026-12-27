/* ================= take-off: quantities measured from the model, by trade, floor by floor ================= */
/* takeoff(opts) returns {rows, byFloor, totals, notes, floors}. No rates here, only what the model holds.
     row     {trade, item, unit, qty, floor, ids}   floor is a level name (B1, L1, Roof) or Site; ids are the objects it was measured from, so a click can
             select them. Also: rates, the library or typed unit rates of the items in the row; el, the element it belongs to in the cost plan (CP_EL, 473-cost-plan.js); room, for finishes; len, metres of wall behind an area;
             alt:1 on a row that measures the same thing a second way (the concrete inside a slab already counted in m²), which is never priced twice
     opts    {floors:['L1',...]} measures only those floors ('Roof' and 'Site' count as floors)
     totals  one line per trade, item and unit over the floors asked for: {trade, item, unit, qty, el, alt, by:{floor:qty}, rows}
     byFloor {floor: rows}
   HOW IT IS MEASURED (written out in notes, and shown under the table):
     slabs     the floor's outline to the outside face of the walls, as the CFA is, less cores that pass through it and rooms named Void
     walls     along the wall's centre line, floor to slab soffit (or the wall's own height), less the doors and windows in it. A length two rooms share is counted once
     facade    the outline's edge times floor to floor, by the kind of facade, less windows and doors placed in the outside walls
     finishes  each room inside its wall faces; a room drawn inside another is taken out of the larger one
     services  the schedule's own lengths (448-services.js), risers floor by floor
   No waste, laps, bulking or standard method of measurement is applied: SISV's method (QS-15a) was not read, so this does not claim to follow it.
   A stream that adds a kind of object can add its rows: TAKEOFF_EXTRA.push(ctx=>rows), ctx {objs, floor, level, row, i, b}; S.objs holds that floor meanwhile. */
var TAKEOFF_EXTRA=TAKEOFF_EXTRA||[];
const TO_TRADES=['Structure','Walls and partitions','Doors and windows','Facade','Roof','Stairs, lifts and shafts','Finishes','Joinery','Furniture and equipment','Sanitary fittings','Air conditioning and ventilation','Plumbing and drainage','Fire protection','Electrical and communications','External works'];
/* a service system's trade and element */
const TO_SYS={sa:'Air conditioning and ventilation',ra:'Air conditioning and ventilation',ea:'Air conditioning and ventilation',chw:'Air conditioning and ventilation',spm:'Fire protection',spb:'Fire protection',drm:'Fire protection',wrm:'Fire protection',dw:'Plumbing and drainage',dr:'Plumbing and drainage',ct:'Electrical and communications',tr:'Electrical and communications',dt:'Electrical and communications'};
const TO_TEL={'Air conditioning and ventilation':'mech','Plumbing and drainage':'plumb','Fire protection':'fire','Electrical and communications':'elec'};
const toR=(v,n)=>{const k=Math.pow(10,n==null?2:n);return Math.round(v*k)/k};
/* the part of outline A that none of the outlines B covers, in m². Exact for right-angled outlines (cells between their own corners); others on a grid of at most 300 cells a side */
function toNotUnder(A,B){if(!A||!A.length)return 0;const area=l=>l.reduce((a,p)=>a+Math.abs(polyArea(p)),0)/1e6;if(!B||!B.length)return area(A);if(JSON.stringify(A)===JSON.stringify(B))return 0;
  const all=A.concat(B),sq=all.every(p=>p.every((a,i)=>{const b=p[(i+1)%p.length];return Math.abs(a[0]-b[0])<0.5||Math.abs(a[1]-b[1])<0.5})),bb=bboxPts(A.flat());let X,Y;
  const cuts=(k,lo,hi)=>[...new Set(all.flat().map(p=>Math.round(p[k])).concat(Math.round(lo),Math.round(hi)))].filter(v=>v>=lo-1&&v<=hi+1).sort((p,q)=>p-q);
  if(sq){X=cuts(0,bb.x0,bb.x1);Y=cuts(1,bb.y0,bb.y1)}if(!sq||X.length*Y.length>90000){const n=300,st=Math.max(100,Math.max(bb.x1-bb.x0,bb.y1-bb.y0)/n),g=(lo,hi)=>{const o=[];for(let v=lo;v<hi;v+=st)o.push(v);o.push(hi);return o};X=g(bb.x0,bb.x1);Y=g(bb.y0,bb.y1)}
  let s=0;for(let j=0;j+1<Y.length;j++)for(let i=0;i+1<X.length;i++){const x=(X[i]+X[i+1])/2,y=(Y[j]+Y[j+1])/2;if(A.some(p=>pointInPoly(x,y,p))&&!B.some(p=>pointInPoly(x,y,p)))s+=(X[i+1]-X[i])*(Y[j+1]-Y[j])}return s/1e6}
/* the floor's walls as pieces that never overlap: [{a, b, t, L, ids, h (own height or null), fac (the facade of the room it bounds), wt (its type's entry or null)}]. Room edges and drawn walls on
   one line are cut where any of them starts or ends, and each stretch counts once, at the thickest */
function toWalls(objs){const segs=[],typed=wtHas(objs),add=(a,b,t,o,h,wt,g)=>{const L=Math.hypot(b[0]-a[0],b[1]-a[1]);if(L<1)return;let ux=(b[0]-a[0])/L,uy=(b[1]-a[1])/L;if(ux<-1e-9||(Math.abs(ux)<1e-9&&uy<0)){ux=-ux;uy=-uy;[a,b]=[b,a]}segs.push({a,b,ux,uy,t,o,h,wt,g,c:-a[0]*uy+a[1]*ux,s0:a[0]*ux+a[1]*uy,s1:b[0]*ux+b[1]*uy})};
  const rooms=objs.filter(o=>o.t==='room'&&o.pts&&o.pts.length>2),wsg=rooms.some(o=>o.sg)?rsWalls(objs).flatMap(w=>wallSegs(w)):[];
  rooms.forEach(o=>{if(o.nowall||o.bridge)return;o.pts.forEach((a,i)=>{const b=o.pts[(i+1)%o.pts.length];/* a side that lies on a drawn wall is that wall: only its type is read (499-wall-types) */const wt=o.wt?wtOf(o,i):null;if(o.sg&&rsEdgeOnWall(a,b,wsg)){if(wt)add(a,b,0,o,null,wt,true);return}add(a,b,Math.max(+P.wall||0,60),o,null,wt)});/* and what a neighbour's choice left on a stretch of a side */if(o.wt)wtX(o).forEach(z=>add(wtAt(o.pts,z.i,z.s),wtAt(o.pts,z.i,z.f),0,o,null,z.e,true))});
  objs.forEach(o=>{if(o.t==='wall'&&!o.site)wallSegs(o).forEach(([a,b])=>add(a,b,Math.max(+o.th||0,40),o,+o.h>0?+o.h:null,o.wt))});
  const g=new Map();segs.forEach(s=>{const k0=Math.round(s.ux*2000)+'|'+Math.round(s.uy*2000);let L=g.get(k0);if(!L){g.set(k0,L=[]);L.at=new Map()}/* the first line within 5 mm, looked for in this 5 mm band and the ones beside it */const q=Math.floor(s.c/5);let e=null;for(let z=q-1;z<=q+1;z++)for(const x of L.at.get(z)||[])if(Math.abs(x.c-s.c)<5&&(!e||x.n<e.n))e=x;if(!e){L.push(e={c:s.c,l:[],n:L.length});L.at.set(q,(L.at.get(q)||[]).concat(e))}e.l.push(s)});
  const out=[];g.forEach(L=>L.forEach(e=>{const cut=[...new Set(e.l.flatMap(s=>[s.s0,s.s1]).map(v=>Math.round(v)))].sort((p,q)=>p-q);let last=null;
    for(let i=0;i+1<cut.length;i++){const p=cut[i],q=cut[i+1],m=(p+q)/2,al=e.l.filter(s=>s.s0<=m&&s.s1>=m),on=typed?al.filter(s=>!s.g):al;if(!on.length){last=null;continue}
      const best=on.reduce((a,s)=>s.t>a.t?s:a),hs=on.map(s=>s.h),h=hs.every(v=>v!=null)?Math.max(...hs):null,fac=(on.find(s=>s.o.t==='room'&&s.o.facade)||{o:{}}).o.facade||'',ids=[...new Set(on.map(s=>s.o.id))],wt=typed?al.reduce((a,s)=>wtMix(a,s.wt),null):null,key=[best.t,h,fac,ids.join()].join('|')+(wt?'|'+[wt.k,wt.n<0?1:0,wt.f,wt.s].join('|'):'');
      const at=v=>[best.a[0]+best.ux*(v-best.s0),best.a[1]+best.uy*(v-best.s0)];
      if(last&&last.key===key&&last.q===p){last.q=q;last.b=at(q);last.L=last.q-last.p}else out.push(last={key,p,q,a:at(p),b:at(q),t:best.t,L:q-p,ids,h,fac,wt})}}));
  return out}
/* a room to the inside face of its walls: area m² and perimeter m (exact for right-angled rooms) */
function toInner(o){const t=o.nowall?0:Math.max(+P.wall||0,60),A=Math.abs(polyArea(o.pts));let per=0;o.pts.forEach((a,i)=>{const b=o.pts[(i+1)%o.pts.length];per+=Math.hypot(b[0]-a[0],b[1]-a[1])});return{area:Math.max(0,A-per*t/2+t*t)/1e6,per:Math.max(0,per-4*t)/1e3}}
const TO_OUTDOOR=n=>isParking(n)||/\b(roof|terrace|driveway|ramp)\b/i.test(n);
let TOC={key:'',v:null};
function takeoff(opts){opts=opts||{};ensureBld(S);syncFloorOut(S);/* kept until the plan's own objects change (the text itself, not the edit count, which the AI's commands do not move until they are kept) */const k=JSON.stringify([S.objs,S.bld,S.oc,S.svz,P.wall,P.det&&P.det.gap,P.layers,P.hideCats,!!roofMode]);let T=TOC.key===k?TOC.v:null;
  if(!T){T=takeoffAll();TOC={key:k,v:T}}
  const only=Array.isArray(opts.floors)&&opts.floors.length?new Set(opts.floors.map(f=>String(f).toUpperCase())):null,rows=only?T.rows.filter(r=>only.has(r.floor.toUpperCase())):T.rows.slice();
  const byFloor={},m=new Map();rows.forEach(r=>{(byFloor[r.floor]=byFloor[r.floor]||[]).push(r);const q=r.trade+'|'+r.item+'|'+r.unit;let e=m.get(q);if(!e)m.set(q,e={trade:r.trade,item:r.item,unit:r.unit,qty:0,el:r.el,alt:r.alt?1:0,by:{},rows:[]});e.qty+=r.qty;e.by[r.floor]=(e.by[r.floor]||0)+r.qty;e.rows.push(r)});
  const ti=t=>{const i=TO_TRADES.indexOf(t);return i<0?99:i},totals=[...m.values()].sort((a,b)=>ti(a.trade)-ti(b.trade));totals.forEach(e=>{e.qty=toR(e.qty)});
  return{rows,byFloor,totals,notes:T.notes.slice(),floors:T.floors.slice()}}
/* the rows of one floor, kept by all they are measured from: what is on it (o), its heights and facade, the building's settings, what is hidden in Tags, and where each shaft, stair and riser on it starts and ends.
   So the floors of a tower that are the same are measured once, and a change on one floor measures that floor. The roof's own settings are not read here */
const TO_ROOF=new Set(['levels','typical','cores','roofFit','active','arch','parapet','crown']),toFloors=keepOf(200),toSelf='\u0001';
function toFloorKey(b,st,i,gi,l,k,objs){const r=st[i],o={};Object.keys(b).forEach(n=>{if(!TO_ROOF.has(n))o[n]=b[n]});const L=b.levels;
  return k+textKey(JSON.stringify([viewKey(),i===0?1:0,i===gi?1:0,l.kind,r.ceiling,r.void,r.slab,r.ftf,i>0?st[i-1].slab:0,facadeAt(b,l),o,S.oc,S.svz,objs.filter(c=>isCore(c)||isRiser(c)).map(c=>{const[lo,hi]=coreRange(b,c);let h=0;if(lo===i)for(let q=lo;q<=hi;q++)h+=q<hi?st[q].ftf:st[q].ftf-st[q].slab;return[lo<i?1:0,hi>i?1:0,lo===i?[hi-lo,hi===L.length-1?1:0,h]:0]})]))}
/* of the building and not of the view: a hidden tag or a hidden thing is measured like the rest (measured(), 050-state.js) */
function takeoffAll(){syncFloorOut(S);return measured(()=>floorsOnce(takeoffNow))}
function takeoffNow(){const b=S.bld,L=b.levels,st=levelStack(b),nm=levelNames(b),act=bldLevel(S),real=S.objs,cur=roofMode?activeStored():S.objs,rows=[],notes=[],gi=groundI(b),plates=[];
  const put=(trade,item,unit,qty,floor,ids,x)=>{if(!(qty>0.0005))return;sink.push(Object.assign({trade,item,unit,qty:toR(qty,unit==='nr'?0:3),floor,ids:[...new Set(ids||[])]},x||{}))};let sink=rows;
  /* equal things on one floor share a row */const tally=(floor)=>{const g=new Map();return{add(trade,item,unit,q,ids,x){const k=trade+'|'+item+'|'+unit;let e=g.get(k);if(!e)g.set(k,e={trade,item,unit,q:0,ids:[],x:x||{}});e.q+=q;e.ids.push(...ids);if(x&&x.rates&&e.x!==x)e.x.rates.push(...x.rates)},out(){g.forEach(e=>put(e.trade,e.item,e.unit,e.q,floor,e.ids,e.x))}}};
  const facN=k=>(FACADES.find(f=>f[0]===k)||['','Plain render'])[1],opH=(o,sof)=>{const s0=isWin(o)?Math.max(0,+o.sill||0):0,cap=fcCapAt(o.x,o.y,o.r,svcCeil(),sof);return isWin(o)?Math.max(0,(+o.h>0?Math.min(s0+ +o.h,cap):cap)-s0):Math.min(cap,Math.max(600,+o.h||2100))};
  let keepD=svcDatum,pvl='',hasWin=false;
  try{L.forEach((l,i)=>{const r=st[i],name=nm[l.id],sof=r.ceiling+Math.max(0,r.void),objs=l===act?cur:floorObjsOf(S,l.id);S.objs=objs;svcDatum={ceil:r.ceiling,sof};if(l.kind!=='B'&&facOpt('render','win'))hasWin=true;
    const V=toFloors(toFloorKey(b,st,i,gi,l,l===act?textKey(JSON.stringify(cur)):floorKey(l.id),objs),()=>{const F=toSelf,G=tally(F),out={pre:[],post:[]};sink=out.pre;try{
    const /* a court is outside: the outline leaves it out already, and it has no floor finish, ceiling or paint of its own */rooms=objs.filter(o=>o.t==='room'&&!o.court&&o.pts&&o.pts.length>2),pl=out.pl=floorPlate(),gross=pl.reduce((a,p)=>a+Math.abs(polyArea(p)),0)/1e6;
    /* ---- slab under this floor */
    {const thru=i>0?(b.cores||[]).filter(c=>isCore(c)&&coreOn(b,c,i)&&coreOn(b,c,i-1)&&pl.some(p=>pointInPoly(c.x,c.y,p))):[],vd=i>0?rooms.filter(o=>GX.void.test(o.name||'')&&!GX.deck.test(o.name||'')):[],A=Math.max(0,gross-thru.reduce((a,c)=>a+c.w*c.d/1e6,0)-vd.reduce((a,o)=>a+Math.abs(polyArea(o.pts))/1e6,0)),ids=rooms.map(o=>o.id);
      if(i===0)put('Structure','Ground slab or lowest floor slab, thickness not in the plan','m²',A,F,ids,{el:'sub'});else{const th=st[i-1].slab;put('Structure',`Suspended floor slab, ${fmt(th)} mm`,'m²',A,F,ids,{el:'frame'});put('Structure',`Concrete in ${fmt(th)} mm slab`,'m³',A*th/1000,F,ids,{el:'frame',alt:1})}}
    /* ---- walls, doors and windows, facade */
    const W=toWalls(objs),ux=[],uy=[],ax=[],ay=[],ops=objs.filter(isOpening),got=new Map();let tm=0;W.forEach((w,i)=>{tm=Math.max(tm,w.t);ax[i]=w.a[0];ay[i]=w.a[1];ux[i]=(w.b[0]-w.a[0])/w.L;uy[i]=(w.b[1]-w.a[1])/w.L;w.ext=runIsOutside(w,pl);w.cut=0;w.hh=w.h!=null?Math.min(w.h,sof):sof});
    const M=tm/2+ops.reduce((a,o)=>Math.max(a,+o.d||0),0)+40,wAt=ops.length?boxesAt(W.map(w=>[Math.min(w.a[0],w.b[0])-M,Math.min(w.a[1],w.b[1])-M,Math.max(w.a[0],w.b[0])+M,Math.max(w.a[1],w.b[1])+M])):null;
    ops.forEach(o=>{let best=null,bd=Infinity;const an=(+o.r||0)*Math.PI/180,ca=Math.cos(an),sa=Math.sin(an);for(const i of wAt(o.x,o.y)){const dx=o.x-ax[i],dy=o.y-ay[i],pp=Math.abs(-dx*uy[i]+dy*ux[i]);if(!(pp<bd))continue;const w=W[i],al=dx*ux[i]+dy*uy[i];if(Math.abs(ca*ux[i]+sa*uy[i])<0.95||pp>w.t/2+(+o.d||0)+30||al<0||al>w.L)continue;bd=pp;best=w}if(best){const a=Math.min(+o.w,best.L)*Math.min(opH(o,sof),best.hh)/1e6;best.cut+=a;got.set(o.id,{w:best,a})}});
    let extCut=0;const extL={};
    W.forEach(w=>{const fk=w.fac&&FACADES.some(f=>f[0]===w.fac)?w.fac:facadeAt(b,l),A=Math.max(0,w.L*w.hh/1e6-w.cut);if(w.ext&&l.kind!=='B'){extL[fk]=(extL[fk]||0)+w.L;extCut+=w.cut;/* a glass facade stands in place of the wall behind it, as in 3D */if(/^(glass|fins)$/.test(fk))return}
      const it=w.ext?(l.kind==='B'?'Basement outside wall':'Outside wall')+`, ${fmt(w.t)} mm`:`Partition, ${fmt(w.t)} mm`,x={el:w.ext?'ext':'int',wall:{ext:w.ext,bs:l.kind==='B',t:w.t,k:w.wt&&w.wt.k||'',f:w.wt&&w.wt.f||'',s:w.wt&&w.wt.s||'',st:w.wt&&w.wt.k&&w.wt.n<0?1:0}},nm=w.wt?wtItem(x.wall,it):it;/* a wall with a type, or a rating somebody typed, is a line of its own; the others keep the names they had (499-wall-types) */G.add('Walls and partitions',nm,'m²',A,w.ids,x);w.item=nm;w.x=x});
    /* a line is of starting types, of chosen ones, or of both */{const st={};W.forEach(w=>{if(w.item)st[w.item]=(st[w.item]||0)|(w.x.wall.st?1:2)});W.forEach(w=>{if(w.item)w.x.wall.st=st[w.item]})}
    {const g={};W.forEach(w=>{if(!w.item)return;const e=g[w.item]=g[w.item]||{len:0,ids:[],x:w.x};e.len+=w.L/1000;e.ids.push(...w.ids)});Object.entries(g).forEach(([it,e])=>put('Walls and partitions',it+', length','m',e.len,F,e.ids,{el:e.x.el,wall:e.x.wall,alt:1}))}
    if(l.kind!=='B'){let per=0;pl.forEach(p=>p.forEach((a,j)=>{const c=p[(j+1)%p.length];per+=Math.hypot(c[0]-a[0],c[1]-a[1])}));const tot=Object.values(extL).reduce((a,v)=>a+v,0),ids=[...new Set(W.filter(w=>w.ext).flatMap(w=>w.ids))];
      if(per>0)(tot>0?Object.entries(extL):[[facadeAt(b,l),1]]).forEach(([fk,v])=>{const sh=v/(tot||1);put('Facade',facN(fk),'m²',Math.max(0,per*r.ftf/1e6*sh-extCut*sh),F,ids,{el:'ext'})});}
    ops.forEach(o=>{const w=isWin(o),h=Math.round(opH(o,sof));G.add('Doors and windows',`${o.label||o.name}, ${fmt(o.w)} × ${fmt(h)}`,'nr',1,[o.id],{el:w?'ext':(got.get(o.id)&&got.get(o.id).w.ext?'ext':'int')});if(w)G.add('Doors and windows','Window area','m²',o.w*h/1e6,[o.id],{el:'ext',alt:1})});
    /* ---- columns, and beams where the plan has them (a straight item, or a line of points, with a width w and a depth h or d) */
    objs.forEach(o=>{if(isCol(o)){const rd=o.shape==='colr',h=(+o.h>0?Math.min(+o.h,sof):sof)/1000,s=rd?`round ${fmt(o.w)}`:`${fmt(o.w)} × ${fmt(o.d)}`;G.add('Structure',`Column, ${s}, one storey high`,'nr',1,[o.id],{el:'frame'});G.add('Structure',`Concrete in columns, ${s}`,'m³',(rd?Math.PI*o.w*o.w/4:o.w*o.d)/1e6*h,[o.id],{el:'frame',alt:1})}
      else if(o.t==='beam'||o.shape==='beam'){const line=Array.isArray(o.pts)&&o.pts.length>1&&o.t!=='item',ln=line?svcLen(o):+o.w,bw=line?+o.w:+o.d,bd=+o.h||+o.d;if(ln>0&&bw>0&&bd>0){G.add('Structure',`Beam, ${fmt(bw)} × ${fmt(bd)} below the slab`,'m',ln/1000,[o.id],{el:'frame'});G.add('Structure',`Concrete in beams, ${fmt(bw)} × ${fmt(bd)} below the slab`,'m³',ln*bw*bd/1e9,[o.id],{el:'frame',alt:1})}}});
    /* ---- finishes, room by room */
    const /* a first look by their boxes */far=(p,B,m)=>p[0]<B.x0-m||p[0]>B.x1+m||p[1]<B.y0-m||p[1]>B.y1+m,gotQ=[...got].map(([id,v])=>[id,v,byId(id)]);
    rooms.forEach(o=>{const n=String(o.name||'Room');if((GX.void.test(n)&&!GX.deck.test(n))||o.bridge)return;const oB=bboxPts(o.pts),top=roomsIn(o,rooms),I=toInner(o),A=Math.max(0,I.area-top.reduce((a,q)=>a+Math.abs(polyArea(q.pts))/1e6,0)),c=roomCeil(o,r.ceiling,sof),x={el:'fin',room:n};
      put('Finishes','Floor finish','m²',A,F,[o.id],x);put('Finishes',c.kind==='own'?`False ceiling at ${fmt(c.h)} mm`:c.kind==='floor'?`Ceiling at ${fmt(c.h)} mm`:'Open ceiling, soffit left as it is','m²',A,F,[o.id],Object.assign(c.kind==='open'?{alt:1}:{},x));
      if(!o.nowall&&!TO_OUTDOOR(n)){let cut=0;/* a wall that is glass takes no plaster or paint, and nor do its doors come off the rest */const gl=wtGlassLen(o,W);gotQ.forEach(([id,v,q])=>{if(v.w.wt&&v.w.wt.k==='glass')return;if(v.w.ids.includes(o.id))cut+=v.a;else{if(q&&!far([q.x,q.y],oB,v.w.t/2+31)&&o.pts.some((p,j)=>segDist(q.x,q.y,p,o.pts[(j+1)%o.pts.length])<v.w.t/2+30))cut+=v.a}});put('Finishes','Wall finish, room side','m²',Math.max(0,(I.per-gl)*c.h/1000-cut),F,[o.id],x);if(gl>0)put('Finishes','Glass wall, room side, left out of the wall finish','m²',gl*c.h/1000,F,[o.id],Object.assign({alt:1},x))}});
    /* ---- joinery, furniture, sanitary fittings and plant */
    objs.forEach(o=>{if(isCarp(o)){G.add('Joinery',`${o.label||o.name}, ${fmt(o.d)} deep × ${fmt(Math.round(carpH(o,r.ceiling,sof)))} high`,'m',o.w/1000,[o.id],{el:'fit'});return}
      if(o.t!=='item'||isOpening(o)||isCol(o)||isCore(o)||isRiser(o)||isDev(o)||isSite(o)||o.shape==='beam')return;toItem(G,o)});
    /* ---- stairs, lifts and shafts: each counted once, on its lowest floor; a stair by the storeys it climbs */
    (b.cores||[]).forEach(c=>{if(!isCore(c))return;const[lo,hi]=coreRange(b,c);if(lo!==i)return;const n=o=>o.label||o.name;if(c.shape==='stair')G.add('Stairs, lifts and shafts',`${n(c)}, storeys climbed`,'nr',hi-lo+(hi===L.length-1&&coreUp(b,c,hi)?1:0),[c.id],{el:'core'});else{let h=0;for(let q=lo;q<=hi;q++)h+=q<hi?st[q].ftf:st[q].ftf-st[q].slab;if(c.shape==='lift')G.add('Stairs, lifts and shafts',`${n(c)}, serving ${hi-lo+1} floor${hi>lo?'s':''}`,'nr',1,[c.id],{el:'core'});else G.add('Stairs, lifts and shafts',`${n(c)}, height`,'m',h/1000,[c.id],{el:'core'})}});
    /* ---- services: lengths as the schedule has them, risers by the part on this floor, fittings, devices */
    toServices(G,F,objs,i);
    sink=out.post;
    /* ---- outside: once, on the ground floor */
    if(i===gi){const X=tally('Site');pvTake(objs).forEach(q=>X.add('External works',q.name,q.unit,q.qty,q.ids,{el:'site'}));objs.filter(o=>isSite(o)&&!isPaving(o)&&!pvBlock(o)).forEach(o=>{if(o.t==='wall'){const len=polyLen(o.closed?wallPathPts(o).concat([wallPathPts(o)[0]]):wallPathPts(o))/1000;if(o.site==='road')X.add('External works',`Road, ${fmt(o.th||6000)} wide`,'m²',len*(+o.th||6000)/1000,[o.id],{el:'site'});else if(o.site==='fence')X.add('External works',`Fence, ${fmt(+o.h||2400)} high`,'m',len,[o.id],{el:'site'})}else{const q=isBlk(o)?null:siteTake(o);if(q)q.forEach(r=>X.add('External works',r[0],r[1],r[2],[o.id],{el:'site'}));else X.add('External works',isBlk(o)?`Building: ${((S.blocks&&S.blocks.defs[o.block])||o).name}`:o.label||o.name,'nr',1,[o.id],{el:'site'})}});X.out()}/* parking lots on another floor, a basement's */else{objs.filter(isLot).forEach(o=>G.add('External works',o.label||o.name,'nr',1,[o.id],{el:'site'}));pvTake(objs.filter(o=>o.fl)).forEach(q=>G.add('External works',q.name,q.unit,q.qty,q.ids,{el:'site'}))}
    G.out()}finally{sink=rows}return out});plates[i]=V.pl;const tell=q=>rows.push(Object.assign({},q,q.floor===toSelf?{floor:name}:null));
    V.pre.forEach(tell);TAKEOFF_EXTRA.forEach(f=>{try{(f({objs,floor:name,level:l,row:r,i,b})||[]).forEach(q=>{if(q&&q.trade&&q.item&&isFinite(q.qty))put(q.trade,q.item,q.unit||'nr',+q.qty,q.floor||name,q.ids,{el:q.el||'frame',alt:q.alt?1:undefined})})}catch(e){console.error(e)}});V.post.forEach(tell)});
  /* ---- roof: over the top floor, and wherever a floor reaches past the one above it */
  const R=tally('Roof'),rt=roofOf(b),rn=(ROOFS.find(x=>x[0]===rt)||['','Flat'])[1],tp=plates[L.length-1]||[],pt=roofPitched(rt),A=tp.reduce((a,p)=>a+Math.abs(polyArea(p)),0)/1e6,top=st[L.length-1];
  if(A>0){R.add('Structure',`Roof slab, ${fmt(top.slab)} mm`,'m²',A,[],{el:'roof'});R.add('Structure',`Concrete in ${fmt(top.slab)} mm roof slab`,'m³',A*top.slab/1000,[],{el:'roof',alt:1});
    if(pt){const over=rt.startsWith('tile')?600:400,cos=Math.cos(roofPitch(b)*Math.PI/180);R.add('Roof',`${rn}, on the slope at ${toR(roofPitch(b),1)}°`,'m²',tp.reduce((a,p)=>a+Math.abs(polyArea(polyOut(p,over))),0)/1e6/cos,[],{el:'roof'})}else R.add('Roof',`${rn}, roof covering`,'m²',A,[],{el:'roof'});
    if(rt==='flat'||rt==='green')R.add('Roof',`Parapet, ${fmt(+b.parapet)} high`,'m',tp.reduce((a,p)=>a+p.reduce((s,q,j)=>s+Math.hypot(p[(j+1)%p.length][0]-q[0],p[(j+1)%p.length][1]-q[1]),0),0)/1000,[],{el:'roof'})}
  /* the slab over it is that floor's own, and no floor above has counted it. A basement that reaches past the floor above has one too, though it is not a roof */
  let stepped=0;for(let i=0;i<L.length-1;i++){const a=toNotUnder(plates[i],plates[i+1]),th=st[i].slab;if(i>=gi)stepped+=a;if(a>0.5){R.add('Structure',`Roof slab, ${fmt(th)} mm`,'m²',a,[],{el:'roof'});R.add('Structure',`Concrete in ${fmt(th)} mm roof slab`,'m³',a*th/1000,[],{el:'roof',alt:1})}}if(stepped>0.5)R.add('Roof','Terraces and lower roofs, where a floor reaches past the one above','m²',stepped,[],{el:'roof'});
  S.objs=roofMode?real:(b.roofFit||[]);S.objs=S.objs.filter(Boolean);svcDatum=null;S.objs.forEach(o=>{if(o.t==='item'&&!isDev(o)&&!isRiser(o)&&!pvBlock(o))toItem(R,o)});toServices(R,'Roof',S.objs,-1);pvTake(S.objs).forEach(q=>R.add('External works',q.name,q.unit,q.qty,q.ids,{el:'site'}));R.out();
  }finally{S.objs=real;svcDatum=keepD}
  notes.push('Net quantities as drawn: no waste, laps or allowances, and not to a standard method of measurement.');
  if(hasWin)notes.push('Windows that belong to the facade setting are a pattern on the facade, not objects, so they are not counted. Windows placed in walls are.');
  notes.push('Not in the model, so not measured: foundations, reinforcement, formwork, waterproofing, skirtings, ironmongery, cables and controls.');
  return{rows,notes,floors:L.map(l=>nm[l.id]).concat('Roof','Site')}}
/* the services of S.objs (a floor's, i its place in the building; the roof's, i -1): lengths as the schedule has them, risers by the part on this floor, fittings, devices */
function toServices(G,F,objs,i){
  svcSched().forEach(c=>{const tr=TO_SYS[c.sys]||'Electrical and communications',x={el:TO_TEL[tr]};if(c.kind==='riser')return;G.add(tr,`${c.name}, ${c.size} mm`,'m',c.len,objs.filter(o=>svcRun(o)&&svcSys(o)===c.sys&&r1(o.w)===c.w&&r1(o.h)===c.h).map(o=>o.id),x)});
  if(i>=0)objs.filter(isRiser).forEach(o=>{const q=svcRiserBoxes(o).find(z=>z.lv===i),tr=TO_SYS[svcSys(o)]||'Electrical and communications';if(q)G.add(tr,`${SVC_SYS[svcSys(o)].n} riser, ${svcSize(svcSys(o),r1(o.w),r1(o.d))} mm`,'m',q.h/1000,[o.id],{el:TO_TEL[tr]})});
  try{const J=svcJoints(),fx=(sys,t,ids)=>{const tr=TO_SYS[sys]||'Electrical and communications',o=byId(ids[0]);if(o)G.add(tr,`${SVC_SYS[sys].n} ${t}, ${svcSize(sys,r1(o.w),r1(o.h))} mm`,'nr',1,ids,{el:TO_TEL[tr]})};const teeAt=new Set();svcTees(svcCeil()).forEach(t=>{teeAt.add(t.o.id+':'+t.e);fx(t.o.sys,'branch',[t.o.id,t.q.id])});
    J.bends.forEach(j=>{if(j.ids.length===2){/* two pieces in one line are a joint in a straight run, not a bend */const[p,q]=j.ids.map((id,n)=>{const o=byId(id),e=j.es[n],a=o.pts[e?o.pts.length-1:0],z=o.pts[e?o.pts.length-2:1],d=Math.hypot(z[0]-a[0],z[1]-a[1])||1;return[(z[0]-a[0])/d,(z[1]-a[1])/d]});if(p[0]*q[0]+p[1]*q[1]<-0.996)return}else if(j.ids.some((id,n)=>teeAt.has(id+':'+j.es[n])))return;fx(j.sys,j.ids.length>2?'branch':'bend',j.ids)});
    J.sets.forEach(j=>fx(j.sys,'change of level',j.ids))}catch(e){console.error(e)}
  objs.filter(isDev).forEach(o=>{const s=devSys(o),tr=TO_SYS[s];G.add(tr,o.label||o.name,'nr',1,[o.id],{el:TO_TEL[tr]})});}
/* where an item from the library goes: sanitary fittings, plant and ceiling items by trade, everything else is furniture and equipment */
function toItem(G,o){const n=(o.label||o.name)+'',c=o.code||'';let tr='Furniture and equipment',el='fit';
  if(isSan(o)){tr='Sanitary fittings';el='plumb'}
  else if(/^(AHU|EXF|ROUT|FCU|PAC|FAN)/.test(c)||/^(fcu|fcuw|fan|grille|grillr)$/.test(o.shape||'')){tr='Air conditioning and ventilation';el='mech'}
  else if(/^(PUMP|TANK)/.test(c)&&(/sprinkler|fire|hose|hydrant/i.test(n)||S.objs.some(q=>svcRun(q)&&svcHas(q.sys)&&svcFam(q.sys)==='sp'&&[q.pts[0],q.pts[q.pts.length-1]].some(p=>svcInItem(o,p,Math.max(50,(+q.w||0)/2)))))){tr='Fire protection';el='fire'}
  else if(/^(PUMP|TANK)/.test(c)){tr='Plumbing and drainage';el='plumb'}
  else if(/^(spr|det)$/.test(o.shape||'')||fireItem(o)){tr='Fire protection';el='fire'}
  else if(/^(SWB|DB$|PV)/.test(c)||isElecPt(o)||/^(panel|linear|dl|pend|cctv|cctvb|wap|pir|spk)$/.test(o.shape||'')){tr='Electrical and communications';el='elec'}
  else if(o.cat==='Ceiling'){tr='Finishes';el='fin'}else if(o.cat==='Partition'&&!/^apan$/.test(o.shape||'')){el='int'}
  G.add(tr,`${n}${o.w>0&&o.d>0?`, ${fmt(r1(o.w))} × ${fmt(r1(o.d))}`:''}`,'nr',1,[o.id],{el,rates:[o.rate!=null&&isFinite(+o.rate)?+o.rate:null]})}
/* go to what a line was measured from: its floor opens, the objects are selected and in view. No floor named: the open floor if the line has one there, otherwise its first */
function takeoffGo(trade,item,unit,floor){const T=takeoff(),e=T.totals.find(x=>x.trade===trade&&x.item===item&&x.unit===unit);if(!e)return false;const nm=levelNames(S.bld),here=roofMode?'Roof':nm[S.bld.active],fl=floor&&e.by[floor]!=null?floor:e.by[here]!=null?here:Object.keys(e.by)[0],rs=e.rows.filter(r=>r.floor===fl);
  if(fl==='Roof'){if(!roofMode)switchFloor('roof')}else{const id=fl==='Site'?S.bld.levels[groundI(S.bld)].id:S.bld.levels.find(l=>nm[l.id]===fl).id;if(roofMode||id!==S.bld.active)switchFloor(id)}
  const ids=[...new Set(rs.flatMap(r=>r.ids))].filter(byId);sel=new Set(ids);if(PHONE()&&P.insp){P.insp=false;applyDrawers()}if(ids.length&&!is3D){const B=ids.map(id=>byId(id)).map(objBox);fitBox({x0:Math.min(...B.map(q=>q.x0))-600,y0:Math.min(...B.map(q=>q.y0))-600,x1:Math.max(...B.map(q=>q.x1))+600,y1:Math.max(...B.map(q=>q.y1))+600})}
  render();if(ids.length)renderInspector();toast(ids.length?`${item}: ${ids.length} selected on ${fl}`:`${item} is measured from the building itself, so there is nothing to select on ${fl}`);return ids}
