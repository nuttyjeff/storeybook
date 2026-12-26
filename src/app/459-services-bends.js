/* ================= services: bend styles ================= */
/* Owner, 21 Dec 2026, with a photo of a car-park ceiling: "do what you got to do to make it more realistic". A red pipe steps with angled
   fittings, a white duct crosses under it with a smooth S-shaped offset.

   A run carries a BEND STYLE (o.bend, saved in the plan):
     '90'  a square step: the vertical piece at a change of level, the closed square corner (or the ball of a pipe) on plan. This is what every run
           had before, and what a run with no bend field still has, so a plan saved before this opens unchanged
     '45'  a change of level is a 45° piece, taking as much length along the run as the height it changes; a turn on plan of more than 50° is two
           45° elbows with a short straight between them. A pipe's elbows are rounded, a duct's are mitred
     'c'   Curved: a change of level is an S made of two arcs, a turn on plan is one arc
   The style is set for the run (every piece joined end to end in one system) in Details, and for each system's next run in the Services tool.
   Where pieces with different styles meet, the plainer one is used (90°, then 45°, then Curved), so a new piece joined to an old run stays square.

   DRAWING VALUES, NOT RULES. The default style of each system, the radius and the 45° cut-back below are starting values for drawing chosen for
   this app. They are not fitting sizes from any standard or code, and nothing here checks whether a bend is allowed.

   The fittings are worked out each time the plan is drawn, never stored, as bends and sets always were (svcJoints, 448-services.js). A fitting
   takes its length from the two pieces it joins: their solids are cut back (a negative carry-on in J.ends) and the fitting fills the gap. Where a
   piece is too short for the whole fitting it is made tighter (a steeper slope, a smaller radius); where there is no room at all it stays square.
   Pass under and Pass over size the dipped piece so the fitting sits outside the clearance they keep round the crossing (svcPassDo). */
/* the style each system's new runs start with: pipes 45° (angled fittings, as the photo's red pipe), ducts, cable tray and trunking Curved
   (radiused bends, as its white duct). Drainage keeps 45°: it never dips upward whatever the style (455-services-zone.js) */
const SVC_BEND_DEF={sa:'c',ra:'c',ea:'c',chw:'45',spm:'45',spb:'45',drm:'45',wrm:'45',dw:'45',dr:'45',ct:'c',tr:'c',dt:'c'};
/* the inner radius of a curved bend, as a multiple of the size across the bend (a duct's height for a change of level, its width for a turn on
   plan, a pipe's diameter): 1, so the centre line is at 1.5. The cut-back of a 45° turn on plan: 1 × the size each side of the corner */
const SVC_BEND={r:1,x45:1};
const SVC_BEND_N={'90':'90°','45':'45°','c':'Curved'},SVC_BEND_RANK={'90':0,'45':1,'c':2};
const svcBendOk=v=>v==='90'||v==='45'||v==='c';
/* a run's style: a run with no style (every run from before this) is square */
function svcBendOf(o){return o&&svcHas(o.sys)&&(o.bend==='45'||o.bend==='c')?o.bend:'90'}
const svcBendNew=sys=>{const u=P.svc&&P.svc.def&&P.svc.def[sys];return u&&svcBendOk(u.bend)?u.bend:SVC_BEND_DEF[sys]||'90'};
/* ---- shapes ---- */
/* how much length along the run a change of level of dz takes, by style, for a section dim deep across the bend */
function svcBendT(style,dz,dim){const a=Math.abs(dz);if(a<1||style==='90')return 0;if(style==='45')return a;const R=(SVC_BEND.r+0.5)*dim;return a>=2*R?2*R:2*Math.sqrt(R*a-a*a/4)}
/* the extra length of straight the ends of a fitting need so that a mitred kink sits inside it */
/* (1 mm for a curve: its first ring is then square to the run, where it meets the straight piece) */
const svcBendQ=(style,dim)=>style==='45'?dim/2:1;
/* the centre line of a change of level, as [s, z]: s along the run from -T/2 to T/2, z from z0 to z1. 45°: one straight slope, with level ends q
   long. Curved: an S of two arcs; where the run is too short for it, the arcs are tighter, and where the height is more than the length, two
   quarter arcs with a vertical straight between */
function svcBendProfile(style,T,z0,z1,q){const h=T/2,dz=z1-z0,a=Math.abs(dz),sg=dz<0?-1:1;
  if(style==='45')return[[-h-q,z0],[-h,z0],[h,z1],[h+q,z1]];
  const out=[],arc=(R,th,fwd)=>{const n=Math.max(3,Math.ceil(th/(Math.PI/16)));for(let i=0;i<=n;i++){const al=th*i/n;out.push(fwd?[-h+R*Math.sin(al),z0+sg*R*(1-Math.cos(al))]:[h-R*Math.sin(th-al),z1-sg*R*(1-Math.cos(th-al))])}};
  if(T>=a){const R=(T*T+a*a)/(4*a),th=Math.asin(Math.min(1,h/R));arc(R,th,true);out.pop();arc(R,th,false)}
  else{const R=h;arc(R,Math.PI/2,true);arc(R,Math.PI/2,false)}
  if(q>0){out.unshift([-h-q,z0]);out.push([h+q,z1])}return out}
/* round the kinks of a polyline (2D) with arcs of radius r, as far as the lengths either side allow */
function svcFillet(P,r){if(!(r>0)||P.length<3)return P;const out=[P[0]];
  for(let i=1;i<P.length-1;i++){const a=P[i-1],b=P[i],c=P[i+1],l1=Math.hypot(b[0]-a[0],b[1]-a[1]),l2=Math.hypot(c[0]-b[0],c[1]-b[1]);if(l1<1e-6||l2<1e-6){out.push(b);continue}
    const u1=[(b[0]-a[0])/l1,(b[1]-a[1])/l1],u2=[(c[0]-b[0])/l2,(c[1]-b[1])/l2],cr=u1[0]*u2[1]-u1[1]*u2[0],dt=Math.max(-1,Math.min(1,u1[0]*u2[0]+u1[1]*u2[1])),d=Math.acos(dt);if(d<1e-3){out.push(b);continue}
    let t=r*Math.tan(d/2);const lim=Math.min(i===1?l1:l1/2,i===P.length-2?l2:l2/2)*0.98;if(t>lim)t=lim;const R=t/Math.tan(d/2),s=cr>0?1:-1,n1=[-u1[1]*s,u1[0]*s],p0=[b[0]-u1[0]*t,b[1]-u1[1]*t],C=[p0[0]+n1[0]*R,p0[1]+n1[1]*R],
      g0=Math.atan2(p0[1]-C[1],p0[0]-C[0]),m=Math.max(2,Math.ceil(d/(Math.PI/10)));for(let k=0;k<=m;k++){const g=g0+s*d*k/m;out.push([C[0]+R*Math.cos(g),C[1]+R*Math.sin(g)])}}
  out.push(P[P.length-1]);return out}
/* ---- the fittings on this floor (called by svcJoints with the pieces at each point) ----
   C: [{kind:'bend'|'set', J: the bend or set, L: [{o, e, p}]}]. Each that gets a fitting has J.fit = {style, path: [[x, y, z]] the centre line
   (z its height above the floor), w, h, round, trim}, and J.ends gets the cut-back of both pieces */
function svcFits(C,J,ceil){const len=o=>Math.hypot(o.pts[1][0]-o.pts[0][0],o.pts[1][1]-o.pts[0][1]),dirAway=(o,e)=>{const p=o.pts[e],q=o.pts[1-e],L=Math.hypot(q[0]-p[0],q[1]-p[1])||1;return[(q[0]-p[0])/L,(q[1]-p[1])/L]};
  const want=[],need=new Map();
  C.forEach(c=>{const L=c.L;if(L.length!==2||L[0].o.id===L[1].o.id||!L.every(x=>svcPiece(x.o)))return;const A=L[0],B=L[1],st=[svcBendOf(A.o),svcBendOf(B.o)].sort((x,y)=>SVC_BEND_RANK[x]-SVC_BEND_RANK[y])[0];if(st==='90')return;
    const dA=dirAway(A.o,A.e),dB=dirAway(B.o,B.e),dot=dA[0]*dB[0]+dA[1]*dB[1],round=!!SVC_SYS[A.o.sys].round,w=Math.max(...L.map(x=>Math.max(20,+x.o.w||150))),h=round?w:Math.max(...L.map(x=>Math.max(20,+x.o.h||100)));
    if(c.kind==='set'){if(dot>-0.996)return;const lv=L.map(x=>svcLevel(x.o,ceil).e[x.e]),zA=(lv[0].bot+lv[0].top)/2,zB=(lv[1].bot+lv[1].top)/2,dim=h,Ti=svcBendT(st,zB-zA,dim),q=svcBendQ(st,dim);if(Ti<10)return;
      want.push({c,st,A,B,dA,dB,w,h,round,dim,zA,zB,Ti,q});L.forEach(x=>need.set(x.o.id+':'+x.e,Ti/2+q))}
    else{if(dot<-0.996||dot>0.94)return;const phi=Math.PI-Math.acos(Math.max(-1,Math.min(1,dot))),R=(SVC_BEND.r+0.5)*w,two=st==='45'&&phi>50*Math.PI/180,q=st==='45'?w/2:1,
        x=st==='c'?R*Math.tan(phi/2):two?SVC_BEND.x45*w:(round?(SVC_BEND.r+0.5)*w*Math.tan(phi/2):0);
      want.push({c,st,A,B,dA,dB,w,h,round,phi,R,two,x,q,z:(svcLevel(A.o,ceil).e[A.e].bot+svcLevel(A.o,ceil).e[A.e].top)/2});L.forEach(x2=>need.set(x2.o.id+':'+x2.e,x+q))}});
  /* the length a piece has for the fitting at one end: its length less what its other end takes (the fitting there, or the solid it joins) */
  const reach=new Map(),far=(o,e,near)=>{const k=o.id+':'+(1-e);if(need.has(k))return need.get(k);const l=len(o);if(l>near+3*Math.max(20,+o.w||150)+1000)return 0;
    if(!reach.has(o.id))reach.set(o.id,svcJoinReach(o).reach);return reach.get(o.id)[1-e]},room=(x,near)=>len(x.o)-far(x.o,x.e,near);
  want.forEach(f=>{const ptA=f.A.p,u=[-f.dA[0],-f.dA[1]];let fit=null,trim=0;
    if(f.c.kind==='set'){const nr=f.Ti/2+f.q,T=Math.min(f.Ti,2*(room(f.A,nr)-f.q),2*(room(f.B,nr)-f.q));if(!(T>=10))return;
      let pr=svcBendProfile(f.st,T,f.zA,f.zB,f.q);if(f.st==='45'&&f.round)pr=svcFillet(pr,f.dim);
      fit={style:f.st,kind:'set',w:f.w,h:f.h,round:f.round,T,path:pr.map(([s,z])=>[ptA[0]+u[0]*s,ptA[1]+u[1]*s,z])};trim=T/2+f.q}
    else{const p=ptA,rA=room(f.A,f.x+f.q),rB=room(f.B,f.x+f.q);let x=f.x;const lim=Math.min(rA,rB)-f.q;if(x>lim)x=lim;let pl;
      if(f.st==='c'||(!f.two&&f.round)){const R=x/Math.tan(f.phi/2);if(!(R>=f.w/2+1))return;const bi=[f.dA[0]+f.dB[0],f.dA[1]+f.dB[1]],bl=Math.hypot(bi[0],bi[1])||1,Cc=[p[0]+bi[0]/bl*R/Math.cos(f.phi/2),p[1]+bi[1]/bl*R/Math.cos(f.phi/2)],
          TA=[p[0]+f.dA[0]*x,p[1]+f.dA[1]*x],TB=[p[0]+f.dB[0]*x,p[1]+f.dB[1]*x],g0=Math.atan2(TA[1]-Cc[1],TA[0]-Cc[0]);let dg=Math.atan2(TB[1]-Cc[1],TB[0]-Cc[0])-g0;while(dg>Math.PI)dg-=2*Math.PI;while(dg<-Math.PI)dg+=2*Math.PI;
        const n=Math.max(3,Math.ceil(Math.abs(dg)/(Math.PI/16)));pl=[[p[0]+f.dA[0]*(x+1),p[1]+f.dA[1]*(x+1)]];for(let i=0;i<=n;i++){const g=g0+dg*i/n;pl.push([Cc[0]+R*Math.cos(g),Cc[1]+R*Math.sin(g)])}pl.push([p[0]+f.dB[0]*(x+1),p[1]+f.dB[1]*(x+1)]);trim=x+1}
      else if(f.two){if(!(x>=f.w/2))return;const q=f.q;pl=[[p[0]+f.dA[0]*(x+q),p[1]+f.dA[1]*(x+q)],[p[0]+f.dA[0]*x,p[1]+f.dA[1]*x],[p[0]+f.dB[0]*x,p[1]+f.dB[1]*x],[p[0]+f.dB[0]*(x+q),p[1]+f.dB[1]*(x+q)]];if(f.round)pl=svcFillet(pl,f.w);trim=x+q}
      else return;
      fit={style:f.st,kind:'bend',w:f.w,h:f.h,round:f.round,path:pl.map(q=>[q[0],q[1],f.z])}}
    fit.trim=trim;let pl=0;for(let i=1;i<fit.path.length;i++){const a=fit.path[i-1],b=fit.path[i];pl+=Math.hypot(b[0]-a[0],b[1]-a[1],b[2]-a[2])}fit.len=pl;
    /* what the fitting adds to the run's length on plan (an S or a slope is longer than its plan; an arc is shorter than the two legs it replaces) */const t0=fit.path[0],t1=fit.path[fit.path.length-1];fit.extra=fit.kind==='set'?Math.max(0,pl-Math.hypot(t1[0]-t0[0],t1[1]-t0[1])):pl-2*trim;
    f.c.J.fit=fit;[f.A,f.B].forEach(x=>J.ends.set(x.o.id+':'+x.e,-trim))})}
/* ---- the fitting as one solid: the section swept along the centre line, mitred at every kink (no gaps, no overlaps) ---- */
function svcFitFrames(path){const V=path.map(p=>[p[0],p[2],p[1]]),n=V.length,T=[],F=[];/* three.js axes: x plan x, y up, z plan y */
  for(let i=0;i<n-1;i++){const a=V[i],b=V[i+1],l=Math.hypot(b[0]-a[0],b[1]-a[1],b[2]-a[2])||1;T.push([(b[0]-a[0])/l,(b[1]-a[1])/l,(b[2]-a[2])/l])}
  const cr=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],nz=v=>{const l=Math.hypot(v[0],v[1],v[2])||1;return[v[0]/l,v[1]/l,v[2]/l]},dt=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
  /* the side vector is level and across the run; carried along (parallel transport) so it stays across it */
  let sd=nz(cr(T[0],[0,1,0]));if(!isFinite(sd[0])||Math.hypot(...sd)<0.5)sd=[1,0,0];
  for(let i=0;i<T.length;i++){if(i){const t=T[i];sd=nz([sd[0]-dt(sd,t)*t[0],sd[1]-dt(sd,t)*t[1],sd[2]-dt(sd,t)*t[2]])}F.push({t:T[i],sd,up:cr(sd,T[i])})}
  return{V,T,F,dt}}
/* the section's corners (or ring) at each point of the centre line, mitred: [[x, y, z], ...] per point, with the outward normals */
function svcFitRings(fit){const{V,T,F,dt}=svcFitFrames(fit.path),n=V.length,hw=fit.w/2,hh=fit.h/2,K=fit.round?10:4,
    off=k=>fit.round?[Math.cos(k/K*2*Math.PI)*hw,Math.sin(k/K*2*Math.PI)*hw]:[[hw,hh],[-hw,hh],[-hw,-hh],[hw,-hh]][k],rings=[],nors=[];
  for(let i=0;i<n;i++){const f=F[Math.min(i,F.length-1)],g=F[Math.max(0,i-1)],tin=g.t,tout=f.t,mi=[tin[0]+tout[0],tin[1]+tout[1],tin[2]+tout[2]],ml=Math.hypot(...mi)||1,m=[mi[0]/ml,mi[1]/ml,mi[2]/ml],R=[],N=[];
    for(let k=0;k<K;k++){const[a,b]=off(k),v=[g.sd[0]*a+g.up[0]*b,g.sd[1]*a+g.up[1]*b,g.sd[2]*a+g.up[2]*b];let s=0;if(i>0&&i<n-1){const tm=dt(tin,m);s=Math.abs(tm)>1e-6?dt(v,m)/tm:0}
      R.push([V[i][0]+v[0]-tin[0]*s,V[i][1]+v[1]-tin[1]*s,V[i][2]+v[2]-tin[2]*s]);
      const w=[f.sd[0]*a+f.up[0]*b,f.sd[1]*a+f.up[1]*b,f.sd[2]*a+f.up[2]*b],nn=[v[0]+w[0],v[1]+w[1],v[2]+w[2]],nl=Math.hypot(...nn)||1;N.push([nn[0]/nl,nn[1]/nl,nn[2]/nl])}
    rings.push(R);nors.push(N)}
  /* a fitting ends square at both ends: a tight curve's inner corners, drawn as chords, would reach back past them, so they are held to the end faces */
  const T0=T[0],T1=T[T.length-1],A=V[0],B=V[n-1];rings.forEach(R=>R.forEach(c=>{let d=(c[0]-A[0])*T0[0]+(c[1]-A[1])*T0[1]+(c[2]-A[2])*T0[2];if(d<0){c[0]-=T0[0]*d;c[1]-=T0[1]*d;c[2]-=T0[2]*d}
    d=(c[0]-B[0])*T1[0]+(c[1]-B[1])*T1[1]+(c[2]-B[2])*T1[2];if(d>0){c[0]-=T1[0]*d;c[1]-=T1[1]*d;c[2]-=T1[2]*d}}));
  return{rings,nors,K}}
function svcFitGeo(THREE,fit,s){const{rings,nors,K}=svcFitRings(fit),pos=[],nor=[],push=(p,n)=>{pos.push(p[0]*s,p[1]*s,p[2]*s);nor.push(n[0],n[1],n[2])};
  for(let i=0;i<rings.length-1;i++)for(let k=0;k<K;k++){const k2=(k+1)%K,a=rings[i][k],b=rings[i+1][k],c=rings[i+1][k2],d=rings[i][k2];
    let na=nors[i][k],nb=nors[i+1][k],nc=nors[i+1][k2],nd=nors[i][k2];
    if(!fit.round){/* a flat side: one normal, the average of its corners' */const f=[na[0]+nb[0]+nc[0]+nd[0],na[1]+nb[1]+nc[1]+nd[1],na[2]+nb[2]+nc[2]+nd[2]],l=Math.hypot(...f)||1;na=nb=nc=nd=[f[0]/l,f[1]/l,f[2]/l]}
    /* wound so that the face looks outward */const e1=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],e2=[c[0]-a[0],c[1]-a[1],c[2]-a[2]],cx=[e1[1]*e2[2]-e1[2]*e2[1],e1[2]*e2[0]-e1[0]*e2[2],e1[0]*e2[1]-e1[1]*e2[0]],out=cx[0]*na[0]+cx[1]*na[1]+cx[2]*na[2]>=0;
    if(out){push(a,na);push(b,nb);push(c,nc);push(a,na);push(c,nc);push(d,nd)}else{push(a,na);push(c,nc);push(b,nb);push(a,na);push(d,nd);push(c,nc)}}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(nor,3));g.computeBoundingSphere();return g}
function svcFitMesh(K,fit,mtl){const m=new K.THREE.Mesh(svcFitGeo(K.THREE,fit,K.s),mtl);m.castShadow=true;m.userData.fit=fit.kind;return m}
/* ---- the fitting for the clash check: short slices along the centre line, each its corners' outline on plan and its height range ---- */
function svcHull(P){const p=P.slice().sort((a,b)=>a[0]-b[0]||a[1]-b[1]),cr=(o,a,b)=>(a[0]-o[0])*(b[1]-o[1])-(a[1]-o[1])*(b[0]-o[0]),lo=[],up=[];
  for(const q of p){while(lo.length>=2&&cr(lo[lo.length-2],lo[lo.length-1],q)<=0)lo.pop();lo.push(q)}for(let i=p.length-1;i>=0;i--){const q=p[i];while(up.length>=2&&cr(up[up.length-2],up[up.length-1],q)<=0)up.pop();up.push(q)}
  lo.pop();up.pop();return lo.concat(up)}
/* (the corners are the mitred ones the 3D view draws, so a slice never reaches past the solid: at a kink, or where an arc meets the straight) */
/* (kept by shape: the same fitting is sliced once, however often the check runs; a round section is sliced as its square, the round test is on its centre line) */
const svcSliceCache=new Map();
function svcFitSlices(fit){const key=fit.w+'|'+fit.h+'|'+(fit.round?1:0)+'|'+fit.path.map(p=>Math.round(p[0])+','+Math.round(p[1])+','+Math.round(p[2])).join(';');let hit=svcSliceCache.get(key);if(hit)return hit;
  if(svcSliceCache.size>4000)svcSliceCache.clear();const r=fit.round?fit.w/2:0,parts=svcFitSlices1(fit.round?Object.assign({},fit,{round:false}):fit).map(x=>({P:x.P,bb:bboxPts(x.P),z0:x.z0,z1:x.z1,r,C:r?{t:'seg',a:x.a,b:x.b,z0:x.c0,z1:x.c1}:{t:'poly',P:x.P,z0:x.z0,z1:x.z1}}));
  hit={parts,r,P:parts.length?svcHull([].concat(...parts.map(x=>x.P))):[],z0:Math.min(...parts.map(x=>x.z0)),z1:Math.max(...parts.map(x=>x.z1))};svcSliceCache.set(key,hit);return hit}
function svcFitSlices1(fit){const{rings}=svcFitRings(fit),V=fit.path,out=[];let tot=0;for(let i=0;i<V.length-1;i++)tot+=Math.hypot(V[i+1][0]-V[i][0],V[i+1][1]-V[i][1],V[i+1][2]-V[i][2]);
  /* a level stretch is exact in one slice (its corners at both ends); a sloped one is cut so that each slice rises no more than 10 mm */
  const lerp=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t];
  for(let i=0;i<V.length-1;i++){const a=V[i],b=V[i+1],n=Math.max(1,Math.min(80,Math.ceil(Math.abs(b[2]-a[2])/10))),Ra=rings[i],Rb=rings[i+1];
    for(let j=0;j<n;j++){const t0=j/n,t1=(j+1)/n,C=[];Ra.forEach((c,k)=>{C.push(lerp(c,Rb[k],t0));C.push(lerp(c,Rb[k],t1))});const p0=lerp(a,b,t0),p1=lerp(a,b,t1),z=C.map(c=>c[1]);
      out.push({P:svcHull(C.map(c=>[c[0],c[2]])),z0:Math.min(...z),z1:Math.max(...z),a:[p0[0],p0[1]],b:[p1[0],p1[1]],c0:Math.min(p0[2],p1[2]),c1:Math.max(p0[2],p1[2])})}}
  return out}
/* the clash solids of every fitting on the floor (453-services-clash.js): one solid each, a short piece of the run (so a joint with both pieces it
   joins), whose outline is the hull of its slices and whose parts are the slices: the check tests the parts only where the whole is near */
function svcFitSolids(J){const out=[];J.bends.concat(J.sets).forEach(b=>{if(!b.fit)return;const S1=svcFitSlices(b.fit);if(!S1.parts.length)return;
  out.push({k:'set',fit:b.fit.kind,id:b.ids[0],ids:b.ids,sys:b.sys,P:S1.P,z0:S1.z0,z1:S1.z1,r:S1.r,C:{t:'poly',P:S1.P,z0:S1.z0,z1:S1.z1},parts:S1.parts,area:b.fit.w*b.fit.h})});return out}
/* ---- the plan: a fitting at a turn is drawn as it is, its fill with the runs' and its two sides as outlines; a change of level keeps the ring mark ---- */
function svcFitPlan(b,col,thin){const P=b.fit.path,hw=b.fit.w/2,L=[],R=[];
  for(let i=0;i<P.length;i++){const a=P[Math.max(0,i-1)],c=P[Math.min(P.length-1,i+1)],d=[c[0]-a[0],c[1]-a[1]],l=Math.hypot(d[0],d[1])||1,n=[-d[1]/l,d[0]/l];
    /* a kink's offset is lengthened so the sides stay parallel (a mitre) */let k=1;if(i>0&&i<P.length-1){const u1=[P[i][0]-a[0],P[i][1]-a[1]],l1=Math.hypot(...u1)||1,cs=Math.abs((u1[0]*d[0]+u1[1]*d[1])/(l1*l));k=1/Math.max(0.3,cs)}
    L.push([P[i][0]+n[0]*hw*k,P[i][1]+n[1]*hw*k]);R.push([P[i][0]-n[0]*hw*k,P[i][1]-n[1]*hw*k])}
  const f=v=>Math.round(v*10)/10,ln=Q=>'M'+Q.map(q=>f(q[0])+' '+f(q[1])).join('L'),fill=`<path class="svc-j svc-fit" d="${ln(L.concat(R.slice().reverse()))}Z" fill="${col}"/>`;
  return{fill,ol:thin?'':`<path class="svc-ol" d="${ln(L)}${ln(R)}" fill="none" stroke-width="${fs(1.3)}" style="stroke:${col}"/>`}}
/* the cut-backs on plan as cuts along each piece (0 to 1), for svcPlanSVG and svcOutline: only a fitting at a turn changes the plan */
function svcFitCuts(J,br){J.bends.forEach(b=>{if(!b.fit)return;b.ids.forEach((id,i)=>{const o=S.objs.find(x=>x.id===id);if(!o||!svcPiece(o))return;const L=Math.hypot(o.pts[1][0]-o.pts[0][0],o.pts[1][1]-o.pts[0][1]);if(!L)return;
  const e=b.es[i],t=Math.min(1,b.fit.trim/L);let a=br.get(id);if(!a)br.set(id,a=[]);a.push(e?[1-t,1]:[0,t])})});return br}
/* ---- Details: the style of the run, and of the system's next run ---- */
function svcBendField(attr,v,full){return`<label${full?' class="full"':''}>Bends<select ${attr}="bend">${['90','45','c'].map(k=>`<option value="${k}"${k===v?' selected':''}>${SVC_BEND_N[k]}</option>`).join('')}</select></label>`}
const svcBendNote=()=>'Bends: 90° steps and corners square, 45° uses angled fittings, Curved uses radiused bends (inner radius 1 × the size). Drawing values, not fitting sizes.';
/* every piece joined end to end to this one in its system: the run the style is set for */
function svcChain(o){const key=p=>o.sys+'|'+Math.round(p[0])+'|'+Math.round(p[1]),at=new Map();S.objs.forEach(q=>{if(!svcPiece(q)||q.sys!==o.sys)return;q.pts.forEach(p=>{const k=key(p);let L=at.get(k);if(!L)at.set(k,L=[]);L.push(q)})});
  const seen=new Set([o]),todo=[o];while(todo.length){const q=todo.pop();q.pts.forEach(p=>(at.get(key(p))||[]).forEach(r=>{if(!seen.has(r)){seen.add(r);todo.push(r)}}))}return[...seen]}
function svcBendSet(o,v){if(!svcBendOk(v)||!svcPiece(o))return 0;const L=svcChain(o);if(L.every(q=>svcBendOf(q)===v&&q.bend===v))return 0;L.forEach(q=>{q.bend=v});return 2}
