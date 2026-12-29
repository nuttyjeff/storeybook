/* ================= services: which drain stack takes what, slanted junctions, and the checks of both ================= */
/* 22 Dec 2026: the owner approved proposals P-MECH-2, 3 and 4 (PUB Code of Practice on Sewerage and Sanitary Works, 3rd ed., cl. 4.3.3). They are rules
   SVC-D38, SVC-D39 and SVC-D40 in docs/rules/services.md. The drainage step of 465-mech-design.js draws them; the design review checks them, on drains drawn by
   hand as well.
   THE SYSTEM THE LAYOUT ASSUMES: the fully ventilated system (SVC-D17), the code's own example for common toilets in offices, for any height. The single stack
   system is not assumed: it is for up to 6 storeys and allows two connections to a pipe and 2.5 m of it, which the layout does not keep to.
   STACKS. A toilet block has
     main     the storeys above the pair below
     second   the 2nd and 3rd storeys (or, with no drains from those, the lowest storey that has some and the next one up); it carries on to the top as
              the ventilating stack of the storeys above (SVC-D38)
     sink     the sinks and floor traps of pantries and kitchens, apart from anything that takes flow from a toilet (SVC-D40)
     first    toilets of the first storey over a basement (and of a basement): a drain of their own to the inspection chamber. PUB's drawings 3-15d, 3-16d,
              3-17e and 3-18e shade the main and second stacks from just under the 2nd storey's drain all the way to the chamber: nothing joins there (SVC-D41)
   A building with nothing above the pair has no main stack: the one stack drawn is the second one. Kept on the riser as o.stack; a drain riser with no
   such mark (drawn by hand, or before this) is a main one. The room's name tells a kitchen sink's trap from another. */
const DS_STACK={main:{n:'main drain stack',l:''},second:{n:'second drain stack',l:'DR 2 riser'},sink:{n:'sink drain stack',l:'DR sink riser'},first:{n:'first storey drain',l:'DR 1 riser'}};
const dsStackOf=o=>o&&(o.stack==='second'||o.stack==='sink'||o.stack==='first')?o.stack:'main';
function dsStackMark(o,role){if(role==='main')return;o.stack=role;o.name='Drainage riser, '+(role==='second'?'2nd stack':role==='first'?'1st storey':'sinks');o.label=DS_STACK[role].l}
/* what a fitting drains: a kitchen sink (or a trap or basin in a pantry), or toilet flow. R: its own floor's rooms */
const dsIsDrained=o=>{const t=svcTakes(o);return!!t&&t.includes('dr')&&!SVC_PLANT[o.code]};
function dsDrainKind(o,R){const q=R.at(o.x,o.y);if(o.shape==='wc'||o.shape==='hjwc'||o.shape==='urinal'||(q&&q.kind==='wet'))return'toilet';return(q&&q.kind==='pantry')||o.shape==='sink'||o.shape==='hmsnk'?'sink':'toilet'}
/* the storey of each level (1 for the first above ground, 0 and less below it), the two storeys the second stack takes, and how far up each stack goes */
function dsStacks(){const L=S.bld.levels,i1=Math.max(0,L.findIndex(l=>l.kind!=='B')),A=dsEach(objs=>{const R=dsRooms(objs),k=new Set();objs.forEach(o=>{if(dsIsDrained(o))k.add(dsDrainKind(o,R))});return k},true),
  no=i=>i-i1+1,wet=A.map((k,i)=>k.has('toilet')?no(i):0).filter(s=>s>=2),low=wet.includes(2)||wet.includes(3)?2:wet[0]||2,pair=[low,low+1],has=wet.some(s=>s>low+1),top=k=>Math.max(0,...A.map((q,i)=>q.has(k)?i:0));
  return{no,pair,main:has,top:{main:top('toilet'),second:L.length-1,sink:top('sink'),first:Math.max(0,i1-1)}}}
/* the fittings of the floor above, by stack and then by place. Toilet drains from below the 2nd storey keep off the main and second stacks (SVC-D41) */
function dsDrainGroups(L,C){const st=C.st,R=dsRooms(C.up),s=st.no(C.li),B={main:[],second:[],sink:[],first:[]};L.forEach(o=>{const k=dsDrainKind(o,R);B[k==='sink'?'sink':s<2?'first':st.pair.includes(s)||!st.main?'second':'main'].push({x:o.x,y:o.y,o})});
  /* no main stack, but a riser from before that nobody marked: it is taken as the second one, not left standing beside it */
  if(!st.main&&B.second.length){const A=(S.bld.cores||[]).concat(S.objs),F=o=>isRiser(o)&&svcSys(o)==='dr';if(!A.some(o=>F(o)&&o.stack==='second')){const old=A.find(o=>F(o)&&!o.stack&&B.second.some(t=>Math.hypot(t.x-o.x,t.y-o.y)<=15000));if(old)A.forEach(o=>{if(o.id===old.id){const l=o.label;dsStackMark(o,'second');if(l)o.label=l}})}}
  return['main','second','sink','first'].flatMap(role=>dsCluster(B[role],6000).map(G=>({role,G})))}
/* SVC-D18: 100 at least in the fully ventilated system; SVC-D38: 100 at least for the second stack. The main one keeps 150 above 4 storeys, the least for the
   main stack of the ventilated stack system, so that the engineer can still choose that system */
const dsStackSize=(role,w,n)=>Math.max(w,role==='main'&&n>4?150:100);
function dsDrainNote(note,n){const st=dsStacks();
  note(`Drains are at least ${SVC_D18_DIA} mm at 1:${SVC_FALL_NEW} (SVC-D18). The layout assumes the fully ventilated system (SVC-D17): every toilet and floor trap then needs its own vent pipe, and the stacks need cross-vents (SVC-D20); those are not drawn. The plumbing engineer confirms the system.`);
  if(n>1)note(`Rule SVC-D38: the storeys ${st.pair[0]} and ${st.pair[1]} drain to a second stack (DR 2 riser, 100 mm or more), which carries on to the top as the vent of the storeys above.${st.main?` The main stack takes the storeys above them${n>4?' and is drawn at 150 mm':''}.`:' No toilet is higher than that, so there is no main stack.'}`);
  if(S.bld.levels.some((l,i)=>i&&st.no(i)<2&&floorObjsOf(S,l.id).some(dsIsDrained)))note('Rule SVC-D41: no first storey drain joins the main or the second stack. The first storey toilets drain on their own (DR 1 riser) to an inspection chamber; the chamber and the pipe to it are not drawn. PUB does not say whether a first storey pantry sink may join the sink stack: it does here, for the plumbing engineer to settle.');
  note('Rule SVC-D40: sinks in a pantry or kitchen have a stack of their own (DR sink riser), apart from the toilets. The room name tells them apart. Drains join at 45 degrees in the direction of flow (SVC-D39).')}
/* ---- slanted junctions (SVC-D39) ----
   where a drain meets another at more than DS_SLANT.max degrees from the way that one flows, its last DS_SLANT.k mm turn to 45 degrees and join that much
   further down. Where the pipe it meets is about to end at the stack (ri), it goes to the stack by itself, at 45 degrees. k is a starting value for drawing, not a rule. A slant that would clash is tried shorter and longer; one that still does, or has no room, is left square, and the review lists it */
const DS_SLANT={k:300,min:60,max:50};
const dsLoE=o=>o.low===0?0:1,dsHiP=o=>o.pts[1-dsLoE(o)],dsLoP=o=>o.pts[dsLoE(o)],dsLen=o=>Math.hypot(o.pts[1][0]-o.pts[0][0],o.pts[1][1]-o.pts[0][1]);
const dsFlow=o=>{const a=dsHiP(o),b=dsLoP(o),l=dsLen(o)||1;return[(b[0]-a[0])/l,(b[1]-a[1])/l]},dsAt=(p,q)=>Math.abs(p[0]-q[0])<2&&Math.abs(p[1]-q[1])<2;
const dsSquare=(a,b)=>a[0]*b[0]+a[1]*b[1]<Math.cos(DS_SLANT.max*Math.PI/180);
function dsSlant(rr,w,ri){if(rr.length<3)return rr;const had=new Set(rr.map(o=>o.id)),src=JSON.stringify(rr),others=S.objs.filter(o=>!had.has(o.id)),skip=new Map()/* a junction whose slant clashed: how many lengths were tried */,v0=(S.objs=others.concat(JSON.parse(src)),svcClashDirty=true,svcClashFresh().length);let out=null;
  for(let pass=0;pass<9;pass++){const P=JSON.parse(src),mark=new Map(),cut=(o,hi,lo,sd,fall)=>{const q=Object.assign({},o,{id:uid(),pts:[hi.map(r1),lo.map(r1)],sd:r1(sd),fall});delete q.low;P.push(q);return q};
    /* a pipe that another meets part way along is two pipes, so every meeting is at an end */for(let g=0;g<200;g++){const hit=P.map(c=>[c,P.find(o=>o!==c&&dsOnSeg(dsLoP(o),c)<=2&&!c.pts.some(p=>dsAt(p,dsLoP(o))))]).find(x=>x[1]);if(!hit)break;const[c,o]=hit,h=dsHiP(c),m=dsLoP(o).slice(),d=Math.hypot(m[0]-h[0],m[1]-h[1]);P.splice(P.indexOf(c),1);cut(c,h.slice(),m,c.sd,c.fall);cut(c,m,dsLoP(c).slice(),c.sd+d/c.fall,c.fall)}
    /* one node at a time, from the pipes as they are now */const seen=new Set();for(let g=0;g<400;g++){let N=null;for(const c of P){const h=dsHiP(c),key=Math.round(h[0])+','+Math.round(h[1]);if(seen.has(key))continue;const ins=P.filter(o=>o!==c&&dsAt(dsLoP(o),h));if(ins.length<2||P.some(o=>o!==c&&dsAt(dsHiP(o),h)))continue;const f=dsFlow(c),bad=ins.filter(o=>dsSquare(dsFlow(o),f));if(!bad.length)continue;N={c,h,ins,f,bad,key};break}
      if(!N)break;seen.add(N.key);const K=DS_SLANT.k*[1,0.6,1.5,0.35,0][Math.min(4,skip.get(N.key)||0)];if(!K)continue;const{c,h,ins,f,bad}=N,end=ri&&dsLen(c)<DS_SLANT.k&&svcInItem(ri,dsLoP(c),0),k=end?dsLen(c):Math.min(K,dsLen(c)*0.6,...bad.map(dsLen));if(end&&bad.some(o=>dsLen(o)<k))continue;if(k<DS_SLANT.min||bad.some(o=>{const d=dsFlow(o);return d[0]*f[0]+d[1]*f[1]<-0.05}))continue;
      const j=[h[0]+f[0]*k,h[1]+f[1]*k],dj=c.sd+k/c.fall,lo=dsLoP(c).slice(),hi=h.slice(),all=bad.length===ins.length,tag=o=>mark.set(o.id,N.key);
      /* the pipe it joins goes on from the new place. What came straight on now reaches to there, so that all meet at one point; with nothing straight on, that part goes */
      const on=ins.filter(o=>!bad.includes(o)),s1=on.length===1&&dsFlow(on[0])[0]*f[0]+dsFlow(on[0])[1]*f[1]>0.9999?on[0]:null;P.splice(P.indexOf(c),1);
      if(s1){P.splice(P.indexOf(s1),1);const a=dsHiP(s1).slice();tag(cut(s1,a,j,s1.sd,Math.min(+s1.fall,Math.round(Math.hypot(j[0]-a[0],j[1]-a[1])/Math.max(1,dj-s1.sd)*10)/10)))}else if(!all)tag(cut(c,hi,j,c.sd,c.fall));
      if(!end)cut(c,j,lo,dj,c.fall);
      bad.forEach(o=>{const L0=dsLen(o),d=dsFlow(o),a=dsHiP(o).slice(),m=L0-k,p=[a[0]+d[0]*m,a[1]+d[1]*m],dm=o.sd+m/o.fall;P.splice(P.indexOf(o),1);if(m>1)cut(o,a,p,o.sd,o.fall);const s=m>1?p:a,l=Math.hypot(j[0]-s[0],j[1]-s[1]);tag(cut(o,s,j,m>1?dm:o.sd,Math.round(l/Math.max(1,dj-(m>1?dm:o.sd))*10)/10))})}
    /* two lengths in one line with nothing else at their meeting are one pipe */for(let g=0;g<200;g++){let hit=null;for(const c of P){const h=dsHiP(c),I=P.filter(o=>o!==c&&(dsAt(dsLoP(o),h)||dsAt(dsHiP(o),h)));if(I.length!==1||!dsAt(dsLoP(I[0]),h))continue;const a=dsFlow(I[0]),b=dsFlow(c);if(a[0]*b[0]+a[1]*b[1]>0.9999){hit=[I[0],c];break}}
      if(!hit)break;const[o,c]=hit,a=dsHiP(o).slice(),b=dsLoP(c).slice(),e=c.sd+dsLen(c)/c.fall,m=mark.get(o.id)||mark.get(c.id);P.splice(P.indexOf(o),1);P.splice(P.indexOf(c),1);const q=cut(o,a,b,o.sd,Math.min(Math.max(+o.fall,+c.fall),Math.round(Math.hypot(b[0]-a[0],b[1]-a[1])/Math.max(1,e-o.sd)*10)/10));if(m)mark.set(q.id,m)}
    out=P;S.objs=others.concat(P);svcClashDirty=true;if(!mark.size)break;const L=svcClashFresh();if(L.length<=v0)break;const hit=new Set(L.flatMap(c=>[c.a,c.b]).filter(i=>mark.has(i)).map(i=>mark.get(i)));if(!hit.size)break;hit.forEach(k=>skip.set(k,(skip.get(k)||0)+1))}
  if(svcClashFresh().length>v0){out=JSON.parse(src);S.objs=others.concat(out);svcClashDirty=true}return out}
/* ---- the drains as they join up, floor by floor: what each line takes and which stacks it ends at ----
   [{f, i, P: pipes, risers, fits: [{o, kind, s: storey}]}] */
/* a condensate drain starts at the air handling unit; a drain that only passes over one does not */
const dsCond=(o,objs)=>svcIsCond(o,objs)&&(/condensate/i.test(o.label||'')||!svcFall(o)||(objs.some(q=>q.code==='AHU'&&svcInItem(q,dsHiP(o),50))&&!objs.some(q=>q!==o&&svcPiece(q)&&q.sys==='dr'&&dsAt(dsLoP(q),dsHiP(o)))));
function dsDrainNet(){const A=dsEach((objs,f,i)=>({objs,f,i})),st=dsStacks(),out=[];
  A.forEach(({objs,f,i})=>{const P=objs.filter(o=>svcPiece(o)&&o.sys==='dr'&&!dsCond(o,objs));if(!P.length)return;const up=P.map((_,k)=>k),fd=k=>{while(up[k]!==k)k=up[k]=up[up[k]];return k},on=(p,o)=>dsOnSeg(p,o)<=10;
    P.forEach((o,a)=>P.forEach((q,b)=>{if(a!==b&&fd(a)!==fd(b)&&o.pts.some(p=>on(p,q)))up[fd(a)]=fd(b)}));const G=new Map(),get=k=>{const r=fd(k);if(!G.has(r))G.set(r,{f,i,P:[],risers:[],fits:[]});return G.get(r)};P.forEach((o,k)=>get(k).P.push(o));
    objs.filter(o=>isRiser(o)&&svcSys(o)==='dr').forEach(r=>P.forEach((o,k)=>{const g=get(k);if(!g.risers.includes(r)&&o.pts.some(p=>svcInItem(r,p,Math.max(50,(+o.w||0)/2))))g.risers.push(r)}));
    const U=A[i+1];if(U){const R=dsRooms(U.objs);const two=[];/* the line a pipe of which starts under it, else the only one that passes under it */
      U.objs.forEach(o=>{if(!dsIsDrained(o))return;const C=[];P.forEach((q,k)=>{if(svcSegItem(o,q.pts[0],q.pts[1],q.w/2))C.push({g:get(k),d:dsOnSeg([o.x,o.y],q),hi:svcInItem(o,dsHiP(q),q.w/2)&&!P.some(p=>p!==q&&dsAt(dsLoP(p),dsHiP(q)))})});if(!C.length)return;const H=C.some(c=>c.hi)?C.filter(c=>c.hi):C,x={o,kind:dsDrainKind(o,R),s:st.no(i+1)};H.sort((a,b)=>a.d-b.d);if(H.every(c=>c.g===H[0].g))H[0].g.fits.push(x);else two.push([x,H])});
      /* two lines pass under it: the one that takes fittings of its kind, else the nearer */two.forEach(([x,H])=>{(H.find(c=>c.g.fits.some(y=>y.kind===x.kind))||H[0]).g.fits.push(x)})}
    out.push(...G.values())});return{L:out,st}}
const dsOnSeg=(p,o)=>{const[a,b]=[o.pts[0],o.pts[o.pts.length-1]],dx=b[0]-a[0],dy=b[1]-a[1],L=dx*dx+dy*dy,t=L?Math.max(0,Math.min(1,((p[0]-a[0])*dx+(p[1]-a[1])*dy)/L)):0;return Math.hypot(a[0]+dx*t-p[0],a[1]+dy*t-p[1])};
/* what each stack takes, over all floors: riser id -> {r, sink, toilet, storeys} */
function dsStackLoad(net){const M=new Map();net.L.forEach(g=>g.risers.forEach(r=>{const m=M.get(r.id)||{r,sink:0,toilet:0,storeys:new Set(),low:new Set(),f:g.f,at:g};g.fits.forEach(x=>{m[x.kind]++;if(x.s<2)m.low.add(x.s);if(x.kind==='toilet')m.storeys.add(x.s)});M.set(r.id,m)}));return M}
REVIEW_CHECKS.push(
  {id:'plumb.stack2',disc:'plumb',run:()=>{const net=dsDrainNet(),st=net.st,M=dsStackLoad(net),tall=dsStoreys()>6;if(!st.main)return[...M.values()].filter(m=>[...m.storeys].some(s=>s>=2)&&Math.min(m.r.w,m.r.d)<100).map(m=>dsStkIss('small',m,'should',`the drain stack is ${fmt(Math.min(m.r.w,m.r.d))} mm; rule SVC-D38 asks for at least 100 mm.`));
    return[...M.values()].flatMap(m=>{const s=[...m.storeys].filter(x=>x>=2).sort((a,b)=>a-b),lo=s.filter(x=>st.pair.includes(x)),hi=s.filter(x=>x>st.pair[1]);
      if(lo.length&&hi.length)return[dsStkIss('mix',m,tall?'must':'should',`one drain stack takes storeys ${s.join(', ')}. Rule SVC-D38: storeys ${st.pair[0]} and ${st.pair[1]} go to a second stack of at least 100 mm, which carries on up as the vent. Draw the drains again with Replace on (Services, Lay out from the plan).${tall?'':' A single stack system, allowed up to 6 storeys (SVC-D17), has no second stack: if that is the system chosen, the plumbing engineer can close this.'}`)];
      if(lo.length&&Math.min(m.r.w,m.r.d)<100)return[dsStkIss('small',m,tall?'must':'should',`the second drain stack is ${fmt(Math.min(m.r.w,m.r.d))} mm; rule SVC-D38 asks for at least 100 mm.`)];
      if(lo.length&&coreRange(S.bld,m.r)[1]<st.top.main)return[dsStkIss('short',m,tall?'must':'should','the second drain stack stops below the highest toilets. Rule SVC-D38: it carries on up as the vent of the storeys above.')];return[]})}},
  {id:'plumb.first',disc:'plumb',run:()=>[...dsStackLoad(dsDrainNet()).values()].filter(m=>m.low.size&&[...m.storeys].some(s=>s>=2)).map(m=>dsStkIss('low',m,'must','a drain from below the 2nd storey joins a stack that takes the toilets above. Rule SVC-D41: nothing joins the main or second stack from under the 2nd storey drain down to the inspection chamber. Give the lower drains their own pipe to a chamber.','SVC-D41','plumb.first'))},
  {id:'plumb.sinks',disc:'plumb',run:()=>{const net=dsDrainNet(),out=[],seen=new Set();net.L.forEach(g=>{const a=g.fits.filter(x=>x.kind==='sink'),b=g.fits.filter(x=>x.kind==='toilet');if(!a.length||!b.length)return;g.risers.forEach(r=>seen.add(r.id));
      out.push({id:`plumb.sinks:${g.f}:${a[0].o.id}`,disc:'plumb',sev:'must',rule:'SVC-D40',floor:g.f,ids:g.P.map(o=>o.id),at:[Math.round(a[0].o.x),Math.round(a[0].o.y)],text:`${g.f}: a kitchen sink or its floor trap drains into a pipe that takes toilet flow. Rule SVC-D40 keeps them apart: give the sink its own pipe and stack.`,fix:null})});
    dsStackLoad(net).forEach(m=>{if(m.sink&&m.toilet&&!seen.has(m.r.id))out.push(dsStkIss('sink',m,'must','a drain stack takes both kitchen sinks and toilets. Rule SVC-D40 keeps them apart: give the sinks their own stack.','SVC-D40','plumb.sinks'))});return out}},
  {id:'plumb.shrink',disc:'plumb',run:()=>dsDrainNet().L.flatMap(g=>g.P.flatMap(o=>{if(!svcFall(o))return[];const e=dsLoP(o),n=g.P.filter(q=>q!==o&&dsOnSeg(e,q)<=10&&!dsAt(dsLoP(q),e)).sort((a,b)=>a.w-b.w)[0],r=g.risers.find(q=>svcInItem(q,e,Math.max(50,o.w/2))),to=n?n.w:r?Math.min(r.w,r.d):null;if(to==null||to>=o.w-0.5)return[];
      return[{id:`plumb.shrink:${g.f}:${o.id}`,disc:'plumb',sev:'must',rule:'SVC-D39',floor:g.f,ids:[o.id,(n||r).id],at:e.map(Math.round),text:`${g.f}: a ${fmt(o.w)} mm drain runs into a ${fmt(to)} mm ${n?'drain':'stack'}. Rule SVC-D39: a drain never gets smaller in the direction of flow.`,fix:null}]}))},
  {id:'plumb.junction',disc:'plumb',run:()=>dsDrainNet().L.flatMap(g=>{const bad=g.P.filter(o=>{if(!svcFall(o))return false;const e=dsLoP(o);if(g.risers.some(r=>svcInItem(r,e,0)))return false;/* the pipe it goes on in, and whether something else flows into that one here (else it is a bend) */
        const on=g.P.find(q=>q!==o&&svcFall(q)&&dsOnSeg(e,q)<=10&&!dsAt(dsLoP(q),e));if(!on)return false;return(!dsAt(dsHiP(on),e)||g.P.some(q=>q!==o&&q!==on&&svcFall(q)&&dsAt(dsLoP(q),e)))&&dsSquare(dsFlow(o),dsFlow(on))});
      return bad.length?[{id:`plumb.junction:${g.f}:${bad[0].id}`,disc:'plumb',sev:'should',rule:'SVC-D39',floor:g.f,ids:bad.map(o=>o.id),at:dsLoP(bad[0]).map(Math.round),text:`${g.f}: ${bad.length} ${bad.length>1?'drains join':'drain joins'} another square on. Rule SVC-D39: every junction is 45 degrees or a sweep, in the direction of flow. Turn the last part of the pipe to 45 degrees.`,fix:null}]:[]})});
const dsStoreys=()=>S.bld.levels.filter(l=>l.kind!=='B').length;
const dsStkIss=(k,m,sev,text,rule,id)=>({id:`${id||'plumb.stack2'}:${k}:${m.r.id}`,disc:'plumb',sev,rule:rule||'SVC-D38',floor:m.f,ids:[m.r.id],at:[Math.round(m.r.x),Math.round(m.r.y)],text:text.replace(/^./,c=>c.toUpperCase()),fix:null});
