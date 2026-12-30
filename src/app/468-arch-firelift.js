/* ================= the fire lifts beside a stair (28 Dec 2026) =================
   Rule MEC-11 allows 5 m between the edge of the fire lift's landing door and the edge of the exit stair's door, 10 m on the floor people leave by. The core had its two stairs at its ends and the
   lifts in the middle: 10 to 17 m. Where the law asks for fire lifts the lifts now stand next to the first stair, whose door opens to the same corridor as the lift lobby, with the lobby's door at
   the stair's end of it. The stairs stay at the ends, as far apart as ARC-45 asks.
     fireLiftOrder(mid, xs, gap)   the parts of such a core from the first stair on
     liftFace(n, cd)               may n lifts stand in two rows that face each other in a core cd deep; liftFaceRooms draws them. Six in one row took 14.6 m of an 8 m deep core, a third of it empty shaft
                                   behind the cars, on each of 20 storeys; facing they take 8.2 m, and the lobby between them opens to the corridor beside the stair
     fireLiftWalks()               the plan as it stands: for every floor the way from the nearest fire lift to a stair door, {f, m, lim}. Read from the drawing: the edges of the doors, round the corner
                                   of the lobby's door */
const FLIFT={stair:5000,out:10000,door:550,/* the depth of the lift lobby in such a core, a starting value: with 3,600 the way was 5.3 m */lobby:3000};
/* w: a row of cars, the lobby, a row of cars. The lobby between two rows is 3,000: a starting value */
const LIFT_FACE={w:8200,car:2600,/* where the rows leave no plant room behind them: how deep the AHU room beside them is, so that the unit goes in end on in 2,600 */ahu:4350};
const liftFace=(n,cd)=>n>=4&&Math.ceil(n/2)*2400+200<=cd;
/* is there a plant room behind the two rows */
const liftFaceBack=(n,cd)=>cd-Math.ceil(n/2)*2400-200>=1500;
function liftFaceRooms(K,c,loop,L){const p=Math.ceil(c.n/2),dep=p*2400+200,yb=loop&&liftFaceBack(c.n,K.y1-K.y0)?K.y1-dep:K.y0,xa=c.x0+LIFT_FACE.car,xb=c.x1-LIFT_FACE.car,row=(n,x,r)=>Array.from({length:n},(_,i)=>['LF2425',x,K.y1-1300-2400*i,r,{}]);
  L('Lift lobby','lobby',xa,yb,xb,K.y1,'front',null,{at:'start'});L('Lifts','lift',c.x0,yb,xa,K.y1,null,row(p,c.x0+1300,270));L('Lifts','lift',xb,yb,c.x1,K.y1,null,row(c.n-p,c.x1-1300,90));
  if(yb>K.y0){const one=ahuSvc(K);L(one?'M&E room':'AHU room','svc',c.x0,K.y0,c.x1,yb,'back',one?[]:[yb-K.y0>=2200?['SH2010',c.x0+650,yb-1100,90,{label:'Mechanical riser'}]:['SH2010',c.x0+1150,yb-600,0,{label:'Mechanical riser'}]],{at:'end'})}}
/* mid: [[kind, width]...] with the lifts in it; xs: stairs past the first two; gap: what is kept beside the lifts for rooms, to keep the end stairs apart. A third stair stands past the toilets, a fourth
   between the lifts and the toilets: never between the toilets and the riser behind the accessible one, which has its door there */
function fireLiftOrder(mid,xs,gap){const L=[mid.find(c=>c[0]==='lift')].concat(mid.filter(c=>c[0]!=='lift')),n=L.length;[3,1,n,2].slice(0,xs).sort((a,b)=>b-a).forEach(i=>L.splice(Math.min(i,n),0,['stair',ARCH_ST.w]));if(gap>0)L.splice(1,0,['gap',gap]);return L}
/* from a to b round the doors of the lobby. Straight where they are in one room; else through the opening between, else measured over the floor. In mm, between the nearest edges */
function fireLiftWay(objs,R,o){const g=(o.r||0)*Math.PI/180,u=[Math.cos(g),Math.sin(g)],p=liftDoor(o),A=fireRoomAt(R,p[0],p[1]),h=Math.min(FLIFT.door,Math.max(60,(o.w-600)/2)),e=[-h,0,h].map(t=>[p[0]+u[0]*t+Math.sin(g)*150,p[1]+u[1]*t-Math.cos(g)*150]),D=objs.filter(q=>isOpening(q)&&!isWin(q)).map(q=>{const s=elecDoorSides(q,R),a=(q.r||0)*Math.PI/180;return{q,a:s.a&&s.a.room,b:s.b&&s.b.room,c:[Math.cos(a),Math.sin(a)]}}),edge=(d,k)=>[d.q.x+d.c[0]*d.q.w/2*k,d.q.y+d.c[1]*d.q.w/2*k],hyp=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
  const st=D.map(d=>[d,[d.a,d.b].find(r=>r&&fireRoomK(r)==='stair'),[d.a,d.b].find(r=>r&&fireRoomK(r)!=='stair')]).filter(z=>z[1]&&z[2]);let best=null;const see=(m,d)=>{if(!best||m<best.m)best={m,o,d:d.q}};let F=null;
  st.forEach(([d,,B])=>{const E=[-1,0,1].map(k=>edge(d,k));if(B===A){e.forEach(a=>E.forEach(b=>see(hyp(a,b),d)));return}const via=D.filter(z=>z.a===A&&z.b===B||z.a===B&&z.b===A);if(via.length){via.forEach(z=>{for(let i=0;i<=10;i++){const t=edge(z,-1+i/5);e.forEach(a=>E.forEach(b=>see(hyp(a,t)+hyp(t,b),d)))}});return}
    if(hyp(p,[d.q.x,d.q.y])>FLIFT.out+4000)return;if(F===null)F=fireField(objs,[p])||false;const v=F?F.at(d.q.x,d.q.y):Infinity;if(v<Infinity)see(Math.max(0,v-h-d.q.w/2),d)});return best}
function fireLiftWalks(Q){Q=Q||liftsNow();if(!Q||!Q.law.fire||!Q.lifts.length)return[];const own=Q.lifts.filter(o=>/^fire lift\b/i.test(o.label||'')),L=own.length?own:Q.lifts,g=groundI(S.bld),seen=new Map();
  return Q.floors.map(f=>{const i=S.bld.levels.indexOf(f.l),out=i===g,k=(f.l.unique?f.l.id:'typ')+(out?'g':'');if(!seen.has(k)){const R=elecRooms(f.O),W=L.map(o=>breathPart('fire lift '+k+o.id,()=>fireLiftWay(f.O,R,o))).filter(Boolean).sort((a,b)=>a.m-b.m)[0]||null;seen.set(k,W)}const w=seen.get(k);return w&&{f,m:w.m,lift:w.o,door:w.d,lim:out?FLIFT.out:FLIFT.stair}}).filter(Boolean)}
/* the line of the review. A plan drawn before the core knew of the 5 m is told what to do about it, as something to settle: its rooms stay as they are until somebody asks */
function fireLiftFar(Q,put){const W=fireLiftWalks(Q).filter(w=>w.m>w.lim+0.5);if(!W.length)return;const w=W.slice().sort((a,b)=>b.m-b.lim-a.m+a.lim)[0],K=S.bld.arch&&S.bld.arch.core,own=!!(K&&K.fl),n=[...new Set(W.map(q=>q.f.n))],m=v=>(v/1000).toFixed(1);
  put('lift.stair',own?'must':'should','MEC-11',w.f.n,`the way from the landing door of the nearest fire lift to a stair door is ${m(w.m)} m${n.length>1?` (the same fault on ${n.length} floors)`:''}; rule MEC-11 allows ${w.lim/1000} m${w.lim===FLIFT.out?' on the floor people leave by':''}.${K&&!own?' This core was drawn before StoreyBook placed the fire lifts beside a stair: plan the core again, or move the stair or the lift.':' Move the stair or the lift, or the door of the lift lobby.'}`,{at:[w.lift.x,w.lift.y].map(Math.round),ids:[w.lift.id,w.door.id]})}
