/* ================= structure: doors moved off the columns (28 Dec 2026) =================
   The rooms are planned before the columns are set. A column that comes out in a doorway, or in the swing of its door, was named by the review as a must-fix and nothing cured it. Now, once the columns
   stand and before the benches are set round them (463-struct-f-desks.js), each door the app itself placed that has a column in it is
     1. slid along its own wall, the least that clears it, between the same two rooms, or
     2. inside the building, made to open the other way: a way out and an accessible door keep the way they open, or
     3. left, and the review says so.
   Off the columns, the other doors and windows, the ends of the wall, and what stands on the floor. DCL: how far it may go and what is kept clear, STARTING VALUES and not rules. A door a person
   placed or locked is never moved. A layout that is on several floors is worked out for the columns of all of them. No AI. */
const DCL={far:6000,step:50,jamb:100,gap:60};
function* doorClearG(){const R={n:0,left:0,on:[]};ensureBld(S);if(!roofMode)syncFloorOut(S);const b=S.bld,nm=levelNames(b),lk=b.levels.filter(l=>!l.unique),st=(lk.length?[{L:b.typical||[],on:lk}]:[]).concat(b.levels.filter(l=>l.unique).map(l=>({L:l.base||[],on:[l]})));
  for(const s of st){yield;const F=s.on.map(l=>floorObjsOf(S,l.id)||[]),cols=F.flatMap(L=>L.filter(isCol)).map(svcCcItemPoly);if(!cols.length)continue;const mine=o=>isOpening(o)&&!isWin(o)&&o.pl&&!o.locked,inCol=o=>strDoorPts(o).some(z=>cols.some(c=>strHit(c,z,20))),bad=s.L.filter(o=>mine(o)&&inCol(o));if(!bad.length)continue;
    const seen=new Set(),all=F.flat().filter(o=>!seen.has(o.id)&&seen.add(o.id)),rooms=all.filter(o=>o.t==='room'&&o.pts&&o.pts.length>2),at=(x,y)=>rooms.filter(r=>pointInPoly(x,y,r.pts)).sort((p,q)=>Math.abs(polyArea(p.pts))-Math.abs(polyArea(q.pts)))[0]||null,
      fix=all.filter(o=>o.t==='item'&&/* a path or a lawn outside is walked on */!isSite(o)&&(+o.h||0)>50&&!isOpening(o)&&!isCol(o)&&!isBeam(o)&&!isCeil(o)&&!isDev(o)&&!(o.mount&&+o.z>0)).map(o=>({o,P:svcCcItemPoly(o),/* benches and chairs are set out again after this */soft:strThing(o)==='loose'||dskIs(o)||/^CH/.test(o.code||'')||o.cat==='Workstation'}));let n=0;
    for(const o of bad){const a=(o.r||0)*Math.PI/180,u=[Math.cos(a),Math.sin(a)],v=[-Math.sin(a),Math.cos(a)],h=o.w/2,side=(d,k,s)=>at(o.x+u[0]*(d+k)+v[0]*s,o.y+u[1]*(d+k)+v[1]*s),A=side(0,0,300),B=side(0,0,-300),along=q=>(q.x-o.x)*u[0]+(q.y-o.y)*u[1],off=q=>Math.abs((q.x-o.x)*v[0]+(q.y-o.y)*v[1]),
        ops=F.flat().filter(q=>q.id!==o.id&&isOpening(q)),line=ops.filter(q=>off(q)<250&&Math.abs(Math.sin(((q.r||0)-(o.r||0))*Math.PI/180))<0.1),near=ops.filter(q=>!isWin(q)&&Math.hypot(q.x-o.x,q.y-o.y)<DCL.far+4000).flatMap(strDoorPts),wall=d=>[-1,-0.5,0,0.5,1].every(k=>side(d,k*(h+DCL.jamb),300)===A&&side(d,k*(h+DCL.jamb),-300)===B);
      const free=o.exit||rooms.some(r=>/accessible/i.test(r.name||'')&&(r===A||r===B)),turn=[{},...(free?[]:[{r:((o.r||0)+180)%360}])];let best=null;
      const ok=(q,soft)=>{const Z=strDoorPts(q);return!Z.some(z=>cols.some(c=>strHit(c,z,20))||near.some(p=>strHit(p,z,20))||fix.some(f=>!(soft&&f.soft)&&strHit(f.P,z,20)))};
      for(const soft of[false,true]){for(let k=0;k<=DCL.far/DCL.step&&!best;k++)for(const d of k?[k*DCL.step,-k*DCL.step]:[0]){if(best)break;if(k&&(!wall(d)||line.some(q=>Math.abs(along(q)-d)<(q.w+o.w)/2+DCL.gap)))continue;for(const t of turn){const q=Object.assign({},o,t,{x:Math.round(o.x+u[0]*d),y:Math.round(o.y+u[1]*d)});if((k||Object.keys(t).length)&&ok(q,soft)){best=q;break}}}if(best)break}
      if(!best){R.left++;continue}n++;s.L[s.L.indexOf(o)]=best;F.forEach(L=>{const i=L.findIndex(q=>q.id===o.id);if(i>=0)L[i]=best})}
    if(n){R.n+=n;s.on.forEach(l=>R.on.push(nm[l.id]))}}
  if(R.n&&!roofMode)syncFloorIn(S);return R}
const doorClearSay=R=>[R.n?`${R.n} door${R.n===1?' was':'s were'} moved along ${R.n===1?'its wall':'their walls'}, or hung the other way, off the columns on ${finAnd([...new Set(R.on)])}.`:'',R.left?`${R.left} door${R.left===1?' has':'s have'} a column in the way still: no place in the same wall is clear.`:''].filter(Boolean).join(' ');
{const g=dskClearG;dskClearG=function*(){const d=yield* doorClearG(),R=yield* g();R.doors=d;return R};const f=dskSay;dskSay=function(R){return[R.doors?doorClearSay(R.doors):'',f(R)].filter(Boolean).join(' ')}}
