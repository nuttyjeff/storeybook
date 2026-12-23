/* ================= structure: secondary beams, slab panels and core walls (night 22 Dec 2026, slice 1) ================= */
/* Three parts of a structural scheme the frame (463-struct-b-frame.js) did not draw:
     secondary beams   a bay whose slab would span more than the "sec" setting gets beams across it, spanning its short way from one grid beam to
                       the other, so that no slab panel spans more than that. A starting value, not a rule: no approved rule in
                       docs/rules/civil-structural.md gives a slab span or a size of member. They take the beam size of the building (decision A4)
     slab panels       the parts of the slab between beams, worked out from the grid and the secondary beams, never saved: marks on the plan (the
                       "Slab panels" tag, off until asked for) and rows in the Schedule. No thickness is given: it waits for the floor loads,
                       which the structural engineer sets (decision A3)
     core walls        the walls of the rooms that hold the stairs and lifts: hatched on the plan with the beams, listed by length in the Schedule,
                       and a check for a stair or lift that stands with no room of its own round it
   Nothing here is a design. Each output says so (STR_ADV). */
function strSecMark(){let n=0;const see=o=>{const m=isBeam(o)&&/^SB(\d+)$/.exec(o.label||'');if(m)n=Math.max(n,+m[1])};S.objs.forEach(see);if(S.bld){(S.bld.cores||[]).forEach(see);(S.bld.typical||[]).forEach(see);S.bld.levels.forEach(l=>(l.base||[]).forEach(see))}return n}
const strIsSec=o=>isBeam(o)&&/^SB\d+$/.test(o.label||'');
/* the bays of the grid: [{i, j, x0, y0, x1, y1}] */
function strBaysOf(g){const out=[];if(!g||!g.X||!g.Y)return out;for(let i=0;i+1<g.X.length;i++)for(let j=0;j+1<g.Y.length;j++)out.push({i,j,x0:g.X[i],x1:g.X[i+1],y0:g.Y[j],y1:g.Y[j+1]});return out}
/* is there slab all over a bay: nine points inside it on the floor's outline or the one above */
function strBaySlab(B,slab){const ins=200;for(let a=0;a<3;a++)for(let c=0;c<3;c++){const x=B.x0+ins+(B.x1-B.x0-2*ins)*a/2,y=B.y0+ins+(B.y1-B.y0-2*ins)*c/2;if(!slab(x,y))return false}return true}
/* the bays a stair, lift or large shaft stands in: they are core, not slab */
const strBayCore=(B,cores)=>{const R=rectP(B.x0+50,B.y0+50,B.x1-50,B.y1-50);return cores.some(c=>strHit(R,c.P,1))};
/* the secondary beams of a frame, added to the primary segments (strFramePlan's map) floor by floor. A secondary beam runs across the bay's long way at
   equal spacing, from the grid beam on one long side to the other, so it spans the short way. It needs a beam on both of those sides on that floor,
   keeps off risers and small shafts (moved up to 600 along the bay, on the 100 mm module of CNS-12, or left out) and off a beam drawn by hand there */
function strSecAdd(F,g,C,segs){if(!(C.sec>0))return;const prim=[...segs.values()].filter(s=>!s.sec),tol=STR_SHIFT+100;
  F.forEach((f,k)=>{const up=F[k+1],slab=(x,y)=>strIn(f.pl,x,y)||(up&&strIn(up.pl,x,y)),mine=prim.filter(s=>s.on.includes(f.i)),
      side=(a,b)=>{for(let t=0;t<=4;t++){const x=a[0]+(b[0]-a[0])*t/4,y=a[1]+(b[1]-a[1])*t/4;if(!mine.some(s=>segDist(x,y,s.a,s.b)<=tol))return false}return true},
      holes=f.things.filter(q=>q.k==='fit'&&(isRiser(q.o)||isCore(q.o))).map(q=>q.P);
    strBaysOf(g).forEach(B=>{const dx=B.x1-B.x0,dy=B.y1-B.y0,s=Math.min(dx,dy);if(s<=C.sec+0.5||!strBaySlab(B,slab)||strBayCore(B,f.cores))return;
      /* long along x: the secondary beams stand across it at x = const, from the side y0 to the side y1 */const lx=dx>=dy,L=lx?dx:dy,n=Math.ceil(L/C.sec-1e-9);
      if(!(lx?side([B.x0,B.y0],[B.x1,B.y0])&&side([B.x0,B.y1],[B.x1,B.y1]):side([B.x0,B.y0],[B.x0,B.y1])&&side([B.x1,B.y0],[B.x1,B.y1])))return;
      for(let t=1;t<n;t++){const v0=Math.round(((lx?B.x0:B.y0)+L*t/n)/STR_MOD)*STR_MOD,at=v=>lx?[[v,B.y0],[v,B.y1]]:[[B.x0,v],[B.x1,v]],hit=v=>{const[a,b]=at(v),h=C.bw/2+100,R=lx?rectP(v-h,B.y0,v+h,B.y1):rectP(B.x0,v-h,B.x1,v+h);return holes.some(P=>strHit(R,P,1))};
        let v=null;for(const d of[0,100,-100,200,-200,300,-300,400,-400,500,-500,600,-600]){if(!hit(v0+d)){v=v0+d;break}}if(v==null)continue;
        /* each end on the grid beam itself, which is off the grid line where a column was moved off its crossing */const meet=e=>{let best=null;mine.forEach(s=>{const A=lx?s.a[0]:s.a[1],Z=lx?s.b[0]:s.b[1];if(Math.min(A,Z)>v+1||Math.max(A,Z)<v-1||Math.abs(A-Z)<1)return;const t=(v-A)/(Z-A),w=lx?s.a[1]+(s.b[1]-s.a[1])*t:s.a[0]+(s.b[0]-s.a[0])*t;if(Math.abs(w-e)<=tol&&(!best||Math.abs(w-e)<Math.abs(best-e)))best=w});return best};
        const e0=meet(lx?B.y0:B.x0),e1=meet(lx?B.y1:B.x1);if(e0==null||e1==null)continue;const a=lx?[v,e0]:[e0,v],b=lx?[v,e1]:[e1,v];
        if(f.beams.some(o=>{const e=beamLine(o);return Math.min(Math.hypot(e[0][0]-a[0],e[0][1]-a[1])+Math.hypot(e[1][0]-b[0],e[1][1]-b[1]),Math.hypot(e[1][0]-a[0],e[1][1]-a[1])+Math.hypot(e[0][0]-b[0],e[0][1]-b[1]))<600}))continue;
        const key=['s',lx?0:1,B.i,B.j,t,Math.round(a[0]),Math.round(a[1]),Math.round(b[0]),Math.round(b[1])].join('|');let q=segs.get(key);if(!q)segs.set(key,q={ax:lx?0:1,li:-1,a,b,on:[],sec:1});q.on.push(f.i)}})})}
/* ---- slab panels, worked out from the grid and the secondary beams on a floor. objs: that floor's objects; pl: the outline of the slab over it ---- */
function strPanelsOf(objs,pl,g){const out=[];if(!g||!g.X||!g.X.length||!g.Y||!g.Y.length||!pl.length)return out;const beams=objs.filter(isBeam);if(!beams.length)return out;
  const sec=beams.filter(strIsSec).map(o=>{const[a,b]=beamLine(o);return{a,b,v:Math.abs(a[0]-b[0])<1?0:Math.abs(a[1]-b[1])<1?1:-1}}),cores=objs.filter(strBig).map(o=>({P:svcCcItemPoly(o)})),slab=(x,y)=>strIn(pl,x,y);
  strBaysOf(g).forEach(B=>{if(!strBaySlab(B,slab)||strBayCore(B,cores))return;const cx=[B.x0,B.x1],cy=[B.y0,B.y1];
    sec.forEach(s=>{if(s.v===0&&s.a[0]>B.x0+300&&s.a[0]<B.x1-300&&Math.min(s.a[1],s.b[1])<B.y0+600&&Math.max(s.a[1],s.b[1])>B.y1-600)cx.push(s.a[0]);if(s.v===1&&s.a[1]>B.y0+300&&s.a[1]<B.y1-300&&Math.min(s.a[0],s.b[0])<B.x0+600&&Math.max(s.a[0],s.b[0])>B.x1-600)cy.push(s.a[1])});
    cx.sort((p,q)=>p-q);cy.sort((p,q)=>p-q);for(let a=0;a+1<cx.length;a++)for(let c=0;c+1<cy.length;c++)out.push({x0:cx[a],x1:cx[a+1],y0:cy[c],y1:cy[c+1]})});
  return out}
/* the size of a panel, short side first, to the nearest 100: "4,200 x 8,400" */
const strPanelKey=q=>{const a=Math.round(Math.abs(q.x1-q.x0)/100)*100,b=Math.round(Math.abs(q.y1-q.y0)/100)*100;return[Math.min(a,b),Math.max(a,b)]};
/* every floor's panels, with a mark for each size: S1 the largest. {types:[{mark, s, l, n, floors}], by: floor index -> [panels]} */
function strPanelsAll(F){const g=S.bld&&S.bld.grid,by=[],T=new Map();F.forEach((f,k)=>{const up=F[k+1],pl=f.pl.concat(up?up.pl:[]),L=strPanelsOf(f.cols.concat(f.beams,f.cores.map(c=>c.o)),pl,g);by[f.i]=L;L.forEach(q=>{const[s,l]=strPanelKey(q),key=s+'|'+l;let t=T.get(key);if(!t)T.set(key,t={s,l,n:0,on:[]});t.n++;if(!t.on.includes(f.i))t.on.push(f.i)})});
  const types=[...T.values()].sort((p,q)=>q.s*q.l-p.s*p.l||q.l-p.l);types.forEach((t,i)=>{t.mark='S'+(i+1);t.floors=strListF(F,t.on.sort((a,b)=>a-b))});return{types,by}}
/* ---- the plan's structure text, drawn like a structural general arrangement (owner's review, 22 Dec 2026: "a field of small repeated text") ----
   A run of like beams along one line (same size, end to end) carries one mark, "B25–B29", beside its middle; its size only where it differs from the
   floor's usual size, which the legend under the floor gives once. A slab panel type is marked once a floor. Text never sits on a wall, on a room's
   name or on other text, and is left out where the run is shorter on screen than its text. Sizes and spans are in the Schedule */
function strBeamRuns(beams){const G=new Map(),out=[];beams.forEach(o=>{const[a,b]=beamLine(o),v=Math.abs(a[0]-b[0])<1?0:Math.abs(a[1]-b[1])<1?1:2,at=v===0?a[0]:v===1?a[1]:0,lo=v===0?Math.min(a[1],b[1]):Math.min(a[0],b[0]),hi=v===0?Math.max(a[1],b[1]):Math.max(a[0],b[0]),k=v===2?'o|'+o.id:[v,Math.round(at/10),Math.round(o.d),Math.round(o.h),strIsSec(o)?1:0].join('|');let g=G.get(k);if(!g)G.set(k,g=[]);g.push({o,a,b,v,at,lo,hi})});
  G.forEach(g=>{g.sort((p,q)=>p.lo-q.lo);let cur=null;g.forEach(q=>{if(cur&&q.v!==2&&q.lo<=cur.hi+50){cur.B.push(q.o);cur.hi=Math.max(cur.hi,q.hi)}else{cur={B:[q.o],v:q.v,at:q.at,lo:q.lo,hi:q.hi,a:q.a,b:q.b,d:Math.round(q.o.d),h:Math.round(q.o.h)};out.push(cur)}})});
  out.forEach(r=>{if(r.v===0){r.a=[r.at,r.lo];r.b=[r.at,r.hi]}else if(r.v===1){r.a=[r.lo,r.at];r.b=[r.hi,r.at]}const m=r.B.map(o=>o.label||'').filter(Boolean);r.mark=m.length?(m.length>1?m[0]+'–'+m[m.length-1]:m[0]):''});return out}
/* the usual size of the beams on a floor: [width, depth] of the most of them */
function strUsual(beams){const m=new Map();beams.forEach(o=>{const k=Math.round(o.d)+'|'+Math.round(o.h);m.set(k,(m.get(k)||0)+1)});let best=null,n=0;m.forEach((v,k)=>{if(v>n){n=v;best=k}});return best?best.split('|').map(Number):null}
/* where the marks go, for the plan on the screen and for the structural sheet (478-sheets-2-plans.js), all in plan mm. q: {objs, beams, f (text height), tw(text) -> its
   width, wt (what to keep off a wall's middle line), names (room names are drawn), keep:[boxes already taken], panels, types}. A mark keeps off walls, columns, names and the
   other marks, and off other beams where there is room for that; one with no clear place is left out. {B:[{x, y, t, a (degrees)}], S:[{x, y, mark, ax, half}]} */
function strMarks(q){const f=q.f,taken=(q.keep||[]).slice(),box=(x,y,w,d)=>({x0:x-w/2,y0:y-d/2,x1:x+w/2,y1:y+d/2}),hit=(A,B)=>A.x0<B.x1&&B.x0<A.x1&&A.y0<B.y1&&B.y0<A.y1,W=[],R=strBeamRuns(q.beams),U=strUsual(q.beams),out={B:[],S:[],U};
  const seg=(p,r)=>W.push({x0:Math.min(p[0],r[0])-q.wt,y0:Math.min(p[1],r[1])-q.wt,x1:Math.max(p[0],r[0])+q.wt,y1:Math.max(p[1],r[1])+q.wt,sk:Math.abs(p[0]-r[0])>5&&Math.abs(p[1]-r[1])>5?[p,r]:null});
  q.objs.forEach(o=>{if(o.t==='room'&&o.pts){if(!o.nowall)o.pts.forEach((p,i)=>seg(p,o.pts[(i+1)%o.pts.length]));if(q.names){const c=roomLblC(o);taken.push(box(c[0],c[1]+f*0.4,Math.max(String(o.name||'Room').length*f*0.85,f*6),f*3.4))}}else if(o.t==='wall'&&o.pts)o.pts.forEach((p,i)=>{if(i)seg(o.pts[i-1],p)});else if(isCol(o)||strBig(o))taken.push(bboxPts(svcCcItemPoly(o)))});
  const wall=B=>W.some(w=>hit(w,B)&&(!w.sk||svcCcDepth(rectP(B.x0,B.y0,B.x1,B.y1),[w.sk[0],w.sk[1],w.sk[1],w.sk[0]].map((p,i)=>[p[0]+(i<2?1:-1),p[1]]))>-q.wt)),strip=R.map(r=>({r,b:r.v===2?null:{x0:Math.min(r.a[0],r.b[0])-(r.v===0?r.d/2:0),y0:Math.min(r.a[1],r.b[1])-(r.v===1?r.d/2:0),x1:Math.max(r.a[0],r.b[0])+(r.v===0?r.d/2:0),y1:Math.max(r.a[1],r.b[1])+(r.v===1?r.d/2:0)}})),free=B=>!taken.some(t=>hit(t,B))&&!wall(B),off=(B,r)=>!strip.some(t=>t.r!==r&&t.b&&hit(t.b,B));
  R.slice().sort((p,r)=>(r.hi-r.lo)-(p.hi-p.lo)).forEach(r=>{if(!r.mark)return;const t=r.mark+(U&&(r.d!==U[0]||r.h!==U[1])?` ${r.d}×${r.h}`:''),L=Math.hypot(r.b[0]-r.a[0],r.b[1]-r.a[1]),w=q.tw(t);if(L<w*1.05)return;const u=[(r.b[0]-r.a[0])/L,(r.b[1]-r.a[1])/L],n=[-u[1],u[0]],o=r.d/2+f*0.85;let ang=Math.atan2(u[1],u[0])*180/Math.PI;if(ang>=90-1e-6)ang-=180;if(ang<-90-1e-6)ang+=180;
    for(const pass of[0,1])for(const at of[0.5,0.42,0.58,0.34,0.66,0.26,0.74,0.18,0.82,0.1,0.9]){if(at*L<w/2||(1-at)*L<w/2)continue;for(const sd of[-1,1]){const x=r.a[0]+u[0]*L*at+n[0]*o*sd,y=r.a[1]+u[1]*L*at+n[1]*o*sd,ww=Math.abs(u[0])*w+Math.abs(u[1])*f*1.2,hh=Math.abs(u[1])*w+Math.abs(u[0])*f*1.2,B=box(x,y,ww,hh);if(!free(B)||(!pass&&!off(B,r)))continue;taken.push(B);out.B.push({x,y,t,a:Math.round(ang*100)/100});return}}});
  /* a panel type once: in the first of its panels with a clear middle, or a clear place near it */const done=new Set();(q.panels||[]).forEach(p=>{const[s,l]=strPanelKey(p),t=q.types.find(x=>x.s===s&&x.l===l);if(!t||done.has(t.mark))return;const w=Math.abs(p.x1-p.x0),d=Math.abs(p.y1-p.y0),ax=w<=d?0:1,half=Math.min(w,d)*0.32;if(half<f*1.8)return;
    for(const k of[0.5,0.35,0.65,0.22,0.78]){const x=ax?p.x0+w*k:(p.x0+p.x1)/2,y=ax?(p.y0+p.y1)/2:p.y0+d*k,B=ax?box(x,y,f*2.4,half*2):box(x,y,half*2,f*1.6);if(!free(B))continue;taken.push(B);done.add(t.mark);out.S.push({x,y,mark:t.mark,ax,half});return}});return out}
/* the span arrow of a panel mark: [[from, to, ...]] as lines, broken round the mark. ax 0: across (x), 1: down (y) */
function strSpanArrow(q,f){const g=f*(q.ax?0.8:1.3),k=f*0.45,P0=(u,v)=>q.ax?[q.x+v,q.y+u]:[q.x+u,q.y+v],h=q.half;return[[P0(-h,0),P0(-g,0)],[P0(g,0),P0(h,0)],[P0(-h+k,-k),P0(-h,0),P0(-h+k,k)],[P0(h-k,-k),P0(h,0),P0(h-k,k)]]}
const strPlMemo={key:'',val:''};
function strPlanLabels(){if(roofMode||P.lbl==='none')return'';const showB=LY('beams'),showS=LY('slabs')&&S.bld&&S.bld.grid;if(!showB&&!showS)return'';const key=[typeof PLAN_REV!=='undefined'?PLAN_REV:0,S.bld?S.bld.active:'',V.k.toFixed(5),S.objs.length,showB?1:0,showS?1:0,LY('labels')?1:0,LY('areas')?1:0,LY('walls')?1:0,DISC_VIEW].join('|');if(strPlMemo.key===key&&strPlMemo.o===S.objs)return strPlMemo.val;let h='';
  try{const f=fs(9.5),beams=showB?S.objs.filter(o=>isBeam(o)&&visible(o)):[],q={objs:S.objs.filter(visible),beams,f,tw:t=>t.length*f*0.6,wt:(+P.wall||150)/2+fs(1.5),names:LY('labels')||LY('areas')};if(!beams.length&&!showS){strPlMemo.key='';return''}
    if(showS){const F=strFloors(),R=strPanelsAll(F),fl=F.find(x=>x.lid===S.bld.active);if(fl){q.panels=R.by[fl.i]||[];q.types=R.types}}
    const M=strMarks(q);M.B.forEach(m=>{h+=`<text class="beam-lbl" x="${m.x}" y="${m.y}" font-size="${f}" text-anchor="middle" dominant-baseline="central"${m.a?` transform="rotate(${m.a} ${m.x} ${m.y})"`:''}>${esc(m.t)}</text>`});
    M.S.forEach(m=>{h+=`<g class="slab-pan"><path d="${strSpanArrow(m,f*1.15).map(L=>'M'+L.map(p=>p[0]+' '+p[1]).join('L')).join('')}"/><text x="${m.x}" y="${m.y}" font-size="${f*1.15}" text-anchor="middle" dominant-baseline="central">${m.mark}</text></g>`});
    /* the legend, once, under the floor, wrapped to the floor's width */const pl=floorPlate();if(pl.length){const bb=bboxPts(pl.flat()),lg=[];if(M.U&&beams.length)lg.push(`Beams ${M.U[0]} × ${M.U[1]} below the slab unless noted.${beams.some(strIsSec)?' SB: secondary beam.':''}`+(M.B.some(m=>/–/.test(m.t))?' A mark names a run of like beams.':'')+' Spans: Schedule.');if(showB&&LY('walls')&&strCoreWalls(S.objs).W.length)lg.push('Dark walls: core walls round stairs and lifts.');if(M.S.length)lg.push(`${M.S.map(m=>{const t=q.types.find(x=>x.mark===m.mark);return`${t.mark}: slab panel ${fmt(t.s)} × ${fmt(t.l)}`}).join(', ')}. The arrow is the way it spans.`);
      const n=Math.max(24,Math.floor((bb.x1-bb.x0)/(f*0.56))),L=[];lg.forEach(t=>{let c='';t.split(' ').forEach(w=>{if(c&&c.length+w.length+1>n){L.push(c);c=w}else c=c?c+' '+w:w});if(c)L.push(c)});L.forEach((t,i)=>{h+=`<text class="beam-lbl str-legend" x="${bb.x0}" y="${bb.y1+fs(30)+i*f*1.5}" font-size="${f}" dominant-baseline="central">${esc(t)}</text>`})}}catch(e){console.error(e)}
  strPlMemo.key=key;strPlMemo.o=S.objs;strPlMemo.val=h;return h}
/* ---- core walls ---- */
const STR_COREROOM=/stair|lift|elevator|core|shaft|riser/i;
/* the stairs and lifts of a floor that stand together (300 apart or less), each group as one outline: [{o:[items], bb}] */
function strCoreGroups(objs){const L=objs.filter(o=>strBig(o)&&(o.shape==='stair'||o.shape==='lift')).map(o=>({o,bb:bboxPts(svcCcItemPoly(o))})),p=L.map((_,i)=>i),f=i=>{while(p[i]!==i)i=p[i]=p[p[i]];return i};
  for(let i=0;i<L.length;i++)for(let j=i+1;j<L.length;j++){const a=L[i].bb,b=L[j].bb;if(a.x0-300<=b.x1&&b.x0-300<=a.x1&&a.y0-300<=b.y1&&b.y0-300<=a.y1)p[f(i)]=f(j)}
  const m=new Map();L.forEach((q,i)=>{const r=f(i);if(!m.has(r))m.set(r,[]);m.get(r).push(q)});return[...m.values()].map(G=>({o:G.map(q=>q.o),bb:bboxPts(G.flatMap(q=>[[q.bb.x0,q.bb.y0],[q.bb.x1,q.bb.y1]]))}))}
/* the room with walls that holds a group as its core: the smallest walled room round its middle that is named for a stair, a lift or a core, or is no
   more than three times the group's area. null where there is none: the stair or lift stands in a room it shares, with no wall of its own */
function strCoreRoom(objs,G){const c=[(G.bb.x0+G.bb.x1)/2,(G.bb.y0+G.bb.y1)/2],a=(G.bb.x1-G.bb.x0)*(G.bb.y1-G.bb.y0),R=objs.filter(r=>r.t==='room'&&r.pts&&r.pts.length>2&&!r.nowall&&pointInPoly(c[0],c[1],r.pts)).sort((p,q)=>Math.abs(polyArea(p.pts))-Math.abs(polyArea(q.pts)));
  return R.find(r=>STR_COREROOM.test(r.name||'')||Math.abs(polyArea(r.pts))<=3*a)||null}
/* the core walls of a floor: [{room, L (mm of wall), group}] and the groups with no room of their own */
function strCoreWalls(objs){const W=[],bare=[];strCoreGroups(objs).forEach(G=>{const r=strCoreRoom(objs,G);if(!r){bare.push(G);return}if(W.some(w=>w.room===r))return;let L=0;r.pts.forEach((p,i)=>{const q=r.pts[(i+1)%r.pts.length];L+=Math.hypot(q[0]-p[0],q[1]-p[1])});W.push({room:r,L,group:G})});return{W,bare}}
/* on the plan, with the beams: the core rooms' walls hatched as structure */
function strCoreSVG(){if(!LY('beams')||!LY('walls')||roofMode)return'';let h='';try{const t=(+P.wall||150),{W}=strCoreWalls(S.objs);W.forEach(w=>{const P0=w.room.pts;P0.forEach((p,i)=>{const q=P0[(i+1)%P0.length],L=Math.hypot(q[0]-p[0],q[1]-p[1]);if(L<1)return;const a=Math.atan2(q[1]-p[1],q[0]-p[0])*180/Math.PI;
    h+=`<rect class="core-wall" x="0" y="${-t/2}" width="${L}" height="${t}" transform="translate(${p[0]} ${p[1]}) rotate(${a})"/>`})})}catch(e){console.error(e)}return h?`<g class="core-walls">${h}</g>`:''}
/* Show set to Structure: the Building view shows the frame, floor by floor, in place of the outside walls and the facade */
const strFrameView=()=>DISC_VIEW==='struct'&&LY('beams');
/* in 3D, with Show set to Structure: the core walls as concrete, a little thicker than the room walls they stand in, from the floor to H */
function strCore3D(group,K,H){const{THREE,mat,s,dark}=K,t=(+P.wall||150)+40,m=mat(dark?'#7f8890':'#b3bac0',{__hl:0.4});let W=[];try{W=strCoreWalls(S.objs).W}catch(e){console.error(e);return}
  W.forEach(w=>{const P0=w.room.pts;P0.forEach((p,i)=>{const q=P0[(i+1)%P0.length],L=Math.hypot(q[0]-p[0],q[1]-p[1]);if(L<1)return;const me=new THREE.Mesh(new THREE.BoxGeometry((L+t)*s,H*s,t*s),m);me.position.set((p[0]+q[0])/2*s,H/2*s,(p[1]+q[1])/2*s);me.rotation.y=-Math.atan2(q[1]-p[1],q[0]-p[0]);me.castShadow=true;me.receiveShadow=true;me.userData.coreWall=1;group.add(me)})})}
/* the check, read by strFindings (463-struct-c-checks.js): a stair or lift with no room of its own round it has no core wall drawn. f: a floor as strFloors
   reads it. Fix: a room on its outline, when no other room's corner is inside it. [{ids, at, text, fix}] */
function strCoreBare(f){const objs=f.rooms.map(x=>x.r).concat(f.cores.map(c=>c.o));return strCoreWalls(objs).bare.map(G=>{const nm=G.o.map(o=>(o.name||o.shape).replace(/\s*\(.*$/,'').replace(/\s+\d+\s*x\s*\d+$/,'')),B=G.bb,w=B.x1-B.x0,d=B.y1-B.y0,lift=G.o.every(o=>o.shape==='lift');
    const free=!f.rooms.some(({r})=>r.pts.some(p=>p[0]>B.x0+1&&p[0]<B.x1-1&&p[1]>B.y0+1&&p[1]<B.y1-1));
    return{ids:G.o.map(o=>o.id),at:[(B.x0+B.x1)/2,(B.y0+B.y1)/2],text:`${nm[0]}${nm.length>1?` and ${nm.length-1} more beside it`:''} ha${nm.length>1?'ve':'s'} no walls of ${nm.length>1?'their':'its'} own: ${lift?'a lift':'a stair or lift'} is drawn in a core with walls round it, and those walls also carry the floors. Draw a room round it${free?', or let the app draw one on its outline':''}.`,
      fix:free?{cmds:[{do:'go_floor',floor:f.name},{do:'room',name:lift?'Lifts':'Stair',x:Math.round(B.x0),y:Math.round(B.y0),w:Math.round(w),h:Math.round(d)}]}:null}})}
/* ---- the civil and structural score: what the app measures of a structure, out of 100, and what it does not ----
   Made of (weights chosen for this app, not a standard): columns that carry on down 20, floor near a support 20, spans within the limit 15, columns not
   standing free in a room 10, columns clear of doors, corridors, stairs and fittings 10, beams held at both ends 10, stairs and lifts with core walls 15.
   Not measured: loads, member and slab sizes, foundations, lateral stability. A building with no column scores 0; nothing is padded */
const STR_SCORE_W={continuous:20,support:20,spans:15,free:10,clear:10,ends:10,cores:15};
const STR_NOT='loads, member and slab sizes, foundations and the ground, lateral stability (wind and bracing)';
function strScore(){const R=strFindings(),F=R.F,L=R.list,cols=new Map(),beams=new Map();let free=0,area=0,groups=0,bare=0;const w2=(+P.wall||150)/2;
  F.forEach((f,k)=>{const up=F[k+1];f.cols.forEach(c=>{cols.set(c.id,c);const rm=f.rooms.find(q=>pointInPoly(c.x,c.y,q.r.pts));if(rm&&!f.rooms.some(q=>q.r.pts.some((p,i)=>segDist(c.x,c.y,p,q.r.pts[(i+1)%q.r.pts.length])<=Math.max(c.w,c.d)/2+w2)))free++});f.beams.forEach(m=>beams.set(m.id,m));
    f.pl.forEach(p=>{area+=Math.abs(polyArea(p))/1e6});const objs=f.rooms.map(x=>x.r).concat(f.cores.map(c=>c.o)),G=strCoreWalls(objs);groups+=G.W.length+G.bare.length;bare+=G.bare.length});
  const nc=F.reduce((a,f)=>a+f.cols.length,0);if(!nc)return{score:0,parts:[{k:'none',what:'any column',score:0,got:'no columns',weight:100}],not:STR_NOT};
  const of=(...k)=>L.filter(q=>k.includes(q.kind)),cnt=(q)=>q.on?q.on.length:1,tr=of('transfer'),P0=[],put=(k,what,s,got)=>P0.push({k,what,score:Math.max(0,Math.min(1,s)),got,weight:STR_SCORE_W[k]});
  const hard=tr.filter(q=>q.sev==='must').reduce((a,q)=>a+cnt(q),0),soft=tr.length?tr.filter(q=>q.sev!=='must').reduce((a,q)=>a+cnt(q),0):0;
  put('continuous','columns that carry on down',1-(hard+soft*0.5)/nc,`${hard+soft} of ${nc} do not`);
  put('support','floor within reach of a column or core wall',area?1-R.m2/area:0,`${Math.round(R.m2)} of ${Math.round(area)} m² is not`);
  const nb=F.reduce((a,f)=>a+f.beams.length,0),over=of('span').reduce((a,q)=>a+cnt(q),0),loose=of('beamend').reduce((a,q)=>a+cnt(q),0);
  put('spans','beams within the span limit',nb?1-over/nb:0,nb?`${over} of ${nb} over`:'no beams');put('ends','beams held at both ends',nb?1-loose/nb:0,nb?`${loose} of ${nb} not`:'no beams');
  put('free','columns not standing free in a room',1-free/nc,`${free} of ${nc} stand free`);const way=of('door','corridor','core','fitting','sub').reduce((a,q)=>a+cnt(q),0);put('clear','columns clear of doors, corridors, stairs and fittings',1-way/nc,`${way} of ${nc} in the way`);
  put('cores','stairs and lifts with core walls',groups?1-bare/groups:1,groups?`${bare} of ${groups} without`:'no stair or lift');
  const tw=P0.reduce((a,p)=>a+p.weight,0);return{score:Math.round(100*P0.reduce((a,p)=>a+p.score*p.weight,0)/tw),parts:P0.map(p=>Object.assign(p,{score:Math.round(p.score*100)/100})),not:STR_NOT}}
let strScOpen=false;document.addEventListener('toggle',e=>{const t=e.target;if(t.matches&&t.matches('[data-strscd]'))strScOpen=t.open},true);
function strScoreLine(){let r;try{r=strScore()}catch(e){console.error(e);return''}return`<span data-strscore>Civil and structural score <b>${r.score} / 100</b><br><span class="muted">Not measured: ${esc(r.not)}.</span></span><details class="str-more" data-strscd${strScOpen?' open':''}><summary>What the score is made of</summary><table class="sch"><tbody>${r.parts.map(p=>`<tr><td>${esc(p.what.charAt(0).toUpperCase()+p.what.slice(1))}<br><span class="muted" style="font-size:11px">${esc(p.got)}</span></td><td class="n">${Math.round(p.score*p.weight*10)/10} of ${p.weight}</td></tr>`).join('')}</tbody></table></details>`}
/* ---- the Schedule's rows: slab panels and core walls ---- */
function strScheme(){const F=strFloors(),P1=strPanelsAll(F),cw=new Map();strEach(f=>{strCoreWalls(f.objs).W.forEach(w=>{const k=w.room.name+'|'+Math.round(w.L);let q=cw.get(k);if(!q)cw.set(k,q={name:w.room.name||'Core',L:w.L,on:[]});q.on.push(f.i)})});
  return{F,panels:P1.types,walls:[...cw.values()].map(q=>Object.assign(q,{floors:strListF(F,q.on.sort((a,b)=>a-b))}))}}
function strSchemeHTML(){let D;try{D=strScheme()}catch(e){console.error(e);return''}const th=(v,n)=>`<th${n?' style="text-align:right"':''}>${v}</th>`,td=(v,n)=>`<td${n?' class="n"':''}>${v}</td>`;let h='';
  if(D.panels.length)h+=`<table class="sch" data-strs="slabs"><thead><tr>${th('Slab panels')}${th('Floors')}${th('Qty',1)}${th('Span',1)}</tr></thead><tbody>${D.panels.map(t=>`<tr><td>${t.mark} · ${fmt(t.s)} x ${fmt(t.l)}</td>${td(t.floors)}${td(t.n,1)}${td(fmt(t.s),1)}</tr>`).join('')}</tbody></table><p class="muted">A panel spans its short way, between beams. Panels over ${fmt(structCfg().sec)} are split by secondary beams (SB), a starting value, not a rule. No slab thickness is given: it depends on the floor loads, which the structural engineer sets.</p>`;
  if(D.walls.length)h+=`<table class="sch" data-strs="corewalls"><thead><tr>${th('Core walls')}${th('Floors')}${th('Length m a floor',1)}</tr></thead><tbody>${D.walls.map(w=>`<tr>${td(esc(w.name))}${td(w.floors)}${td((w.L/1000).toFixed(1),1)}</tr>`).join('')}</tbody></table><p class="muted">The walls of the rooms round the stairs and lifts, measured on their middle line. Their thickness is the plan's wall thickness; the engineer sizes them.</p>`;
  return h}
function strSchemeCSV(rows){let D;try{D=strScheme()}catch(e){console.error(e);return}if(D.panels.length){rows.push(['Slab panels'],['Mark','Short side mm','Long side mm','Floors','Qty']);D.panels.forEach(t=>rows.push([t.mark,t.s,t.l,t.floors,t.n]));rows.push(['Secondary beams split panels over (mm, a starting value, not a rule)',structCfg().sec],['Slab thickness','set by the structural engineer from the floor loads'])}
  if(D.walls.length){rows.push(['Core walls'],['Room','Floors','Length m a floor']);D.walls.forEach(w=>rows.push([w.name,w.floors,(w.L/1000).toFixed(2)]))}}
/* ---- one switch in the 3D bar: the frame (beams and core walls) shown or hidden, the same as the tag ---- */
(()=>{const bar=document.querySelector('.v3bar #v3-walls');if(!bar)return;const lab=document.createElement('label');lab.className='v3wall';lab.title='Show or hide the beams (the Beams and core walls tag)';lab.innerHTML='<input type="checkbox" id="v3-frame"> Frame';bar.closest('label').after(lab);
  const box=lab.querySelector('input');const sync=()=>{box.checked=LY('beams')};document.addEventListener('click',e=>{if(e.target.closest&&e.target.closest('#t-layers,#v3-frame,[data-ly]'))setTimeout(sync,0)},true);
  box.addEventListener('change',()=>{lySet('beams',box.checked);savePrefs();clashDirty=true;render();if(is3D)build3D();toast(box.checked?'Frame shown: beams under the slabs':'Frame hidden. The Frame box, or the Beams and core walls tag, brings it back')});
  addEventListener('load',sync);setTimeout(sync,0)})();
{const st=document.createElement('style');st.textContent='.slab-pan path{fill:none;stroke:#6a7781;stroke-width:1px;vector-effect:non-scaling-stroke}.slab-pan text{fill:#46525b;font-weight:600}.slab-pan{fill:#46525b}.core-wall{fill:#5b6770;fill-opacity:.55;stroke:#3e4a53;stroke-width:1px;vector-effect:non-scaling-stroke;pointer-events:none}.slab-pan{pointer-events:none}.str-u{display:flex;align-items:center;gap:6px}.str-u input{flex:1;min-width:0}.str-u span{color:var(--muted);font-size:12px}.str-more summary{cursor:pointer;padding:8px 0;color:var(--muted)}html.touch .str-more summary{min-height:44px;display:flex;align-items:center}html.touch .v3bar label:has(#v3-frame){min-height:44px;display:inline-flex;align-items:center}#main .v3bar label:has(#v3-frame){font-size:12.5px;gap:4px}html.touch #v3-frame{width:22px;height:22px}:root[data-theme="dark"] .slab-pan text{fill:#c9d2d9}:root[data-theme="dark"] .slab-pan path{stroke:#aab5be}@media (prefers-color-scheme:dark){:root:not([data-theme="light"]) .slab-pan text{fill:#c9d2d9}:root:not([data-theme="light"]) .slab-pan path{stroke:#aab5be}}';document.head.appendChild(st)}
