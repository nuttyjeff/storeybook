/* ================= structure: no column in a stair, a lift, a shaft, a doorway or the middle of a room of a home (27 Dec 2026) =================
   In three of four trial buildings a 600 column stood on the landing of an exit stair, on every floor, and no check said so: only the stair itself was looked at, not the room it stands in, and
   the walls of that room are the core walls. Now the room counts. The grid keeps its columns out of it: a column that only reaches in is moved clear, one that would stand in it is left out, as
   the core walls carry the floor there. In a home a column that stands free in a room goes to the nearest wall, further than the usual metre when it has to; where there is no place for one it is
   left out and the reply says so, with the span. STR_FARMOVE: how far such a column may go, a STARTING VALUE.
     strHalls(objs, rooms)   the stairs, lifts and shafts of a floor with the rooms round them: [{P, bb, tol, name, kind, core, room, o}]       strHallAt(f, x, y, c)   the one a column c square reaches into */
const STR_FARMOVE=2500,STR_HOMEROOM=/\b(?:bed ?rooms?|master|living|family|kitchen|study|household shelter|powder|ensuite|en-suite)\b/i,STR_STAIRROOM=/^(?:exit |escape |fire |main )?(?:stair(?:case|well|s)?)\b(?!.*\b(?:lobby|store))/i,STR_SHAFTROOM=/^(?:goods |service |passenger |fire )?(?:lifts?|elevators?)(?: shafts?)?(?: \d+)?$|\bshaft\b/i;
const strConvex=P=>{let s=0;return P.length>2&&P.every((a,i)=>{const b=P[(i+1)%P.length],c=P[(i+2)%P.length],z=(b[0]-a[0])*(c[1]-b[1])-(b[1]-a[1])*(c[0]-b[0]);if(Math.abs(z)<1)return true;if(!s)s=Math.sign(z);return Math.sign(z)===s})};
const strHallKind=o=>o.shape==='stair'?'stair':o.shape==='lift'?'lift':'shaft';
function strHalls(objs){const out=[],seen=new Set(),put=(P,tol,name,kind,core,room,o)=>out.push({P,bb:bboxPts(P),tol,name,kind,core,room,o:room||o}),w=(+P.wall||150)/2+10;
  objs.filter(strBig).forEach(o=>put(svcCcItemPoly(o),20,o.name||o.shape,strHallKind(o),true,null,o));
  strCoreGroups(objs).flatMap(G=>strCoreSplit(objs,G)).forEach(G=>{const r=G.room||strCoreRoom(objs,G);if(r&&!seen.has(r)){seen.add(r);put(r.pts,w,r.name||'the stair',G.o.some(o=>o.shape==='stair')?'stair':'lift',true,r)}});
  objs.forEach(r=>{if(r.t!=='room'||!r.pts||r.pts.length<3||r.nowall||seen.has(r))return;const k=STR_STAIRROOM.test(r.name||'')?'stair':STR_SHAFTROOM.test(r.name||'')?'lift':'';if(k){seen.add(r);put(r.pts,w,r.name,k,false,r)}});return out}
/* how a square of the plan stands to an outline of any shape: does it reach in by more than tol */
function strInto(sq,H){const b=bboxPts(sq);if(b.x0>=H.bb.x1||b.x1<=H.bb.x0||b.y0>=H.bb.y1||b.y1<=H.bb.y0)return false;if(strConvex(H.P))return strHit(sq,H.P,H.tol);
  const c=[(b.x0+b.x1)/2,(b.y0+b.y1)/2],s=(q,t)=>q+(q>t?-H.tol:H.tol);return sq.map(p=>[s(p[0],c[0]),s(p[1],c[1])]).concat([c]).some(p=>pointInPoly(p[0],p[1],H.P))||H.P.some(p=>p[0]>b.x0+H.tol&&p[0]<b.x1-H.tol&&p[1]>b.y0+H.tol&&p[1]<b.y1-H.tol)}
const strHallAt=(f,x,y,c)=>{if(!f.halls||!f.halls.length)return null;const q=strSq(x,y,c);return f.halls.find(H=>strInto(q,H))||null};
/* the rooms round stairs and lifts as core walls, for what a beam ends on and what a column stands on */
const strHallCores=H=>H.filter(q=>q.core&&q.room&&strConvex(q.P)).map(q=>({o:q.room,P:q.P,hall:1}));
/* a place for a column that has none within a metre: the nearest with nothing wrong, up to STR_FARMOVE either way. ok(x,y): the bays beside it keep under the limit. {x, y, d, over} or null */
function strFarMove(F,x,y,C,cor,ok){const on=F.filter(f=>strIn(f.pl,x,y)).length,L=[];for(let a=-STR_FARMOVE;a<=STR_FARMOVE;a+=STR_MOD)for(let b=-STR_FARMOVE;b<=STR_FARMOVE;b+=STR_MOD)L.push([a,b,Math.hypot(a,b)]);L.sort((p,q)=>p[2]-q[2]);let far=null,past=null;/* past: a place that stands out through the outside wall, and is told so (463-struct-c-checks.js): better than a bay left too long, or no column */
  for(const[a,b,d]of L){const u=x+a,v=y+b,near=ok(u,v);if(!near&&far||F.filter(f=>strIn(f.pl,u,v)).length<on)continue;const c=strCost(F,u,v,C.col,cor);if(strHard(c)||c.core||c.wet)continue;if(strOutOn(F,u,v,C.col)){if(!past||near&&past.over)past={x:u,y:v,d,over:!near};continue}if(near)return{x:u,y:v,d,over:false};far={x:u,y:v,d,over:true}}return past&&!past.over?past:far||past}
/* the one a column stands in, for the checks: a stair before a lift or a shaft, and the room before the flight in it */
const strHallOf=(f,p)=>{const L=f.halls.filter(q=>strInto(p,Object.assign({},q,{tol:q.room?q.tol+15:50}))),st=q=>q.kind==='stair';return L.find(q=>st(q)&&q.room)||L.find(st)||L.find(q=>q.room)||L[0]||null};
