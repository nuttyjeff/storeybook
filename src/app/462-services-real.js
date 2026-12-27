/* ================= services: real finishes, branch fittings, reducers and open cable trays, in 3D only ================= */
/* Owner, 22 Dec 2026: "build the services like the real thing". Supports and joints (461) hang the runs; this makes the runs themselves look real.

   Tags › Services:
     Real finishes (3D)        ducts in galvanised grey, sprinkler pipes in deep red, and so on; a cable tray is an open channel with cables in it.
                               Off: every run in its system's colour, as on the plan. A run with its own colour keeps it either way.
     Supports and joints (3D)  also draws the fitting where a run joins the side of another (a flared take-off on a duct, a tee on a pipe) and the
                               taper where two sizes meet in line.
   DRAWING VALUES, NOT RULES: the colours and sizes are chosen for the look. They are not a pipe identification code and not fitting sizes from any
   standard. Like the supports, none of it is on the plan, in the clash check or in the headroom check. */
const SVC_FIN={sa:'#c6ccd1',ra:'#b3bac0',ea:'#9fa6ac',chw:'#4b535b',spm:'#9c231d',spb:'#9c231d',drm:'#b3261e',wrm:'#b3261e',dw:'#8f5a41',dr:'#8b9095',ct:'#aab1b7',tr:'#c2c6c9',dt:'#aab1b7'};
const SVC_METAL=['sa','ra','ea','dw','ct','tr','dt'];
const SVC_REAL={flare:110,flareLen:160,taper:300,tray:14,cable:15};
const svcFinOn=()=>LY('sv_fin');
/* the colour a piece is drawn in, before the red of a clash */
const svcPaint=(sys,col,dark)=>col||(svcFinOn()&&SVC_FIN[sys])||(SVC_SYS[sys]||{}).col||(dark?'#8a9097':'#b4b9bd');
/* the material options: metal has a sheen; a piece in a clash glows, so it cannot be taken for a red pipe */
const svcPaintOpt=(sys,clash)=>!svcFinOn()?{}:clash?{emissive:'#e5484d',emissiveIntensity:0.55}:SVC_METAL.includes(sys)?{metalness:0.22,roughness:0.42}:{roughness:0.5};
/* ---- a flat-sided section swept along a path of [x, y, z] (mm; z up): used for the tray. sec: the outline as [across, up], counter-clockwise ---- */
function svcSweepGeo(THREE,path,sec,s){const{V,T,F,dt}=svcFitFrames(path),n=V.length,K=sec.length,R=[],pos=[];
  for(let i=0;i<n;i++){const g=F[Math.max(0,i-1)],f=F[Math.min(i,F.length-1)],ti=g.t,m=[ti[0]+f.t[0],ti[1]+f.t[1],ti[2]+f.t[2]],tm=dt(ti,m);
    R.push(sec.map(([a,b])=>{const v=[g.sd[0]*a+g.up[0]*b,g.sd[1]*a+g.up[1]*b,g.sd[2]*a+g.up[2]*b],k=i>0&&i<n-1&&Math.abs(tm)>1e-6?dt(v,m)/tm:0;return[0,1,2].map(j=>(V[i][j]+v[j]-ti[j]*k)*s)}))}
  const /* the frames' across is to the right of the run, so the outline runs clockwise seen from its start: turned here so faces look outward */tri=(a,b,c)=>pos.push(...a,...c,...b);
  for(let i=0;i<n-1;i++)for(let k=0;k<K;k++){const j=(k+1)%K;tri(R[i][k],R[i+1][j],R[i+1][k]);tri(R[i][k],R[i][j],R[i+1][j])}
  THREE.ShapeUtils.triangulateShape(sec.map(p=>new THREE.Vector2(p[0],p[1])),[]).forEach(([a,b,c])=>{tri(R[0][a],R[0][b],R[0][c]);tri(R[n-1][a],R[n-1][c],R[n-1][b])});
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.computeVertexNormals();g.computeBoundingSphere();return g}
/* an open tray along a path: a floor and two sides, with cables lying in it. The tray is what a click selects; the cables let clicks through */
function svcTray(K,path,w,h,mtl,cab){const{THREE,s}=K,t=Math.min(SVC_REAL.tray,w/6,h/3),a=w/2,b=h/2,sec=[[-a,-b],[a,-b],[a,b],[a-t,b],[a-t,-b+t],[-a+t,-b+t],[-a+t,b],[-a,b]],
    m=new THREE.Mesh(svcSweepGeo(THREE,path,sec,s),mtl);m.castShadow=true;m.userData.tray=true;
  const r=Math.min(SVC_REAL.cable,(h-t)/3,w/10),n=Math.max(1,Math.min(6,Math.floor((w-2*t)*0.75/(2.4*r)))),oct=k=>Array.from({length:6},(_,i)=>[k+Math.cos(i*Math.PI/3)*r,-b+t+r+Math.sin(i*Math.PI/3)*r]);
  for(let i=0;i<n;i++){const c=new THREE.Mesh(svcSweepGeo(THREE,path,oct((i-(n-1)/2)*2.4*r-(w-2*t)*0.08),s),cab);c.raycast=()=>{};c.userData.svc='cable';m.add(c)}
  return m}
/* the centre line of a straight piece as it is drawn, with what it carries on past its ends */
function svcBoxPath(b){const L=b.len||1,k=(b.rise||0)/L,z=b.za==null?b.z0:b.za,at=d=>[b.a[0]+b.u[0]*d,b.a[1]+b.u[1]*d,z+b.h/2+k*d];return[at(-(b.e0||0)),at(L+(b.e1||0))]}
/* ---- one solid between two sections, for a flare or a taper. A section: {p: [x, y, z] its centre, u: along (plan), w, h, round} ---- */
function svcLoft(THREE,A,B){const N=A.round||B.round?16:4,ring=q=>Array.from({length:N},(_,i)=>{const g=i/N*2*Math.PI,[a,b]=q.round?[Math.cos(g)*q.w/2,Math.sin(g)*q.w/2]:N===4?[[1,1],[-1,1],[-1,-1],[1,-1]][i].map((k,j)=>k*(j?q.h:q.w)/2):(()=>{const c=Math.cos(g),d=Math.sin(g),m=Math.max(Math.abs(c),Math.abs(d));return[c/m*q.w/2,d/m*q.h/2]})();
    return[q.p[0]-q.u[1]*a,q.p[2]+b,q.p[1]+q.u[0]*a]}),R=ring(A),Q=ring(B),pos=[];
  const mid=[0,1,2].map(j=>(R.concat(Q)).reduce((x,p)=>x+p[j],0)/(2*N)),tri=(a,b,c)=>{const e=[0,1,2].map(j=>b[j]-a[j]),f=[0,1,2].map(j=>c[j]-a[j]),n=[e[1]*f[2]-e[2]*f[1],e[2]*f[0]-e[0]*f[2],e[0]*f[1]-e[1]*f[0]];
    const out=n[0]*(a[0]-mid[0])+n[1]*(a[1]-mid[1])+n[2]*(a[2]-mid[2])>=0;pos.push(...a,...(out?b:c),...(out?c:b))};
  for(let i=0;i<N;i++){const j=(i+1)%N;tri(R[i],Q[i],Q[j]);tri(R[i],Q[j],R[j]);if(i>0&&i<N-1){tri(R[0],R[i],R[i+1]);tri(Q[0],Q[i],Q[i+1])}}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.computeVertexNormals();return g}
/* two sizes in line whose centres are at different levels (tops or undersides lined up) are a change of level to the app, so they get an S or a 45°
   fitting. Drawn as one size it would not meet the other: the solid between the two real sections, or null where the sizes are the same */
function svcSetTaper(K,x,ceil,mtl){const E=x.ids.slice(0,2).map((id,i)=>{const o=byId(id),e=x.es[i];if(!o||!svcPiece(o))return null;const p=o.pts[e],q=o.pts[1-e],L=Math.hypot(q[0]-p[0],q[1]-p[1])||1,lv=svcLvAt(o,e,ceil),u=[(q[0]-p[0])/L,(q[1]-p[1])/L];return{u,w:Math.max(20,+o.w||150),h:lv.top-lv.bot,round:x.round,p:[p[0]+u[0]*x.fit.trim,p[1]+u[1]*x.fit.trim,(lv.top+lv.bot)/2]}});
  if(E.length<2||!E[0]||!E[1]||(Math.abs(E[0].w-E[1].w)<2&&Math.abs(E[0].h-E[1].h)<2))return null;const u=E[0].u,g=svcLoft(K.THREE,E[0],Object.assign({},E[1],{u}));g.scale(K.s,K.s,K.s);const m=new K.THREE.Mesh(g,mtl);m.castShadow=true;m.userData.fit='taper';return m}
/* ---- where a run joins the side of another of its kind: [{o, e, p, u (from the main out along the branch), q (the main), d (from the end to the main's
   face, along the branch), al (along the main), uq}]. Its end may stand on the main's side or anywhere up to its far side ---- */
function svcTees(ceil){const R=S.objs.filter(o=>svcPiece(o)&&visible(o)&&!svcOpenTray(o.sys)&&o.sys!=='tr'),G=R.map(o=>{const a=o.pts[0],b=o.pts[1],L=Math.hypot(b[0]-a[0],b[1]-a[1]);return{o,a,L,u:L?[(b[0]-a[0])/L,(b[1]-a[1])/L]:[1,0],w:Math.max(20,+o.w||150)}}),out=[];
  G.forEach(g=>{if(g.L<1)return;[0,1].forEach(e=>{const p=g.o.pts[e],u=e?[-g.u[0],-g.u[1]]:g.u;let best=null;
    G.forEach(q=>{if(q===g||q.L<1||svcFam(q.o.sys)!==svcFam(g.o.sys)||q.w<g.w*0.6)return;const x=p[0]-q.a[0],y=p[1]-q.a[1],al=x*q.u[0]+y*q.u[1],ac=-x*q.u[1]+y*q.u[0],r=-u[0]*q.u[1]+u[1]*q.u[0];
      if(Math.abs(r)<0.5||Math.abs(ac)>q.w/2+2||al<-2||al>q.L+2)return;
      /* at the main's end it is a tee only if the main carries on past it as another piece; otherwise it is a corner */
      if((al<g.w/2||al>q.L-g.w/2)&&!G.some(m=>m!==q&&m!==g&&m.o.sys===q.o.sys&&Math.abs(m.u[0]*q.u[0]+m.u[1]*q.u[1])>0.99&&m.o.pts.some(v=>q.o.pts.some(z=>Math.hypot(v[0]-z[0],v[1]-z[1])<2&&Math.hypot(v[0]-p[0],v[1]-p[1])<=q.w+g.w))))return;
      const lq=svcLvAt(q.o,al/q.L,ceil),lg=svcLvAt(g.o,e,ceil);if(lg.bot>=lq.top-1||lg.top<=lq.bot+1)return;const d=(q.w/2-ac*Math.sign(r))/Math.abs(r);if(!best||d>best.d)best={o:g.o,e,p,u,q:q.o,d,al,uq:q.u,L:g.L,lq,w:g.w,qw:q.w}});
    if(best&&best.L>best.d+40)out.push(best)})});return out}
/* ---- the fittings at branches and at changes of size, added to the merged supports ---- */
function svcRealJoints(K,ceil,J,mg,T,at,ALONG){const{THREE,s}=K,one=new THREE.Matrix4(),S3=new THREE.Matrix4().makeScale(s,s,s),col=o=>svcClr(o,K.dark),opt=o=>svcPaintOpt(o.sys,svc3DIds.has(o.id)),loft=(o,A,B)=>{one.copy(S3);mg.put('j|'+o.sys+'|'+col(o),col(o),svcLoft(THREE,A,B),one,opt(o))};let tees=0,tapers=0;
  svcTees(ceil).forEach(t=>{const o=t.o,round=!!SVC_SYS[o.sys].round,h=Math.max(20,+o.h||100),ang=Math.atan2(t.u[1],t.u[0]),k=d=>{const tt=(t.e?t.L-d:d)/t.L,lv=svcLvAt(o,tt,ceil);return[t.p[0]+t.u[0]*d,t.p[1]+t.u[1]*d,(lv.bot+lv.top)/2]};tees++;
    if(round){/* a tee: a sleeve on the main and one on the branch */const c=[t.q.pts[0][0]+t.uq[0]*t.al,t.q.pts[0][1]+t.uq[1]*t.al],r=t.qw/2+7,e=k(t.d+t.w*0.45);
      mg.put('j|'+t.q.sys+'|'+col(t.q),col(t.q),T.cyl,at(c[0],c[1],(t.lq.bot+t.lq.top)/2,Math.atan2(t.uq[1],t.uq[0]),r,t.w*2+40,r,ALONG),opt(t.q));mg.put('j|'+o.sys+'|'+col(o),col(o),T.cyl,at(e[0],e[1],e[2],ang,t.w/2+7,t.w*0.9+30,t.w/2+7,ALONG),opt(o))}
    else{/* a take-off flared toward the main, no longer than the branch allows, with a flange where the branch duct starts */const n=Math.min(SVC_REAL.flareLen,(t.L-t.d)*0.6),f=Math.min(SVC_REAL.flare,t.w*0.35),a=k(t.d-4),b=k(t.d+n),c=k(t.d+n);
      loft(o,{p:a,u:t.u,w:t.w+2*f,h},{p:b,u:t.u,w:t.w+2,h:h+2});mg.put('j|'+o.sys+'|'+col(o),col(o),T.box,at(c[0],c[1],c[2],ang,30,h+50,t.w+50),opt(o))}});
  /* two sizes in line: a taper on the smaller piece, from the larger one's section */
  J.bends.forEach(b=>{if(b.fit||b.ids.length!==2||!svcShown(b.sys)||svcOpenTray(b.sys)||b.sys==='tr')return;const E=b.ids.map((id,i)=>{const o=byId(id),e=b.es[i],n=o.pts.length,p=o.pts[e?n-1:0],q=o.pts[e?n-2:1],L=Math.hypot(q[0]-p[0],q[1]-p[1])||1,lv=svcLvAt(o,e,ceil);return{o,e,L,u:[(q[0]-p[0])/L,(q[1]-p[1])/L],w:Math.max(20,+o.w||150),h:lv.top-lv.bot,z:(lv.top+lv.bot)/2}});
    if(E[0].u[0]*E[1].u[0]+E[0].u[1]*E[1].u[1]>-0.99||(Math.abs(E[0].w-E[1].w)<2&&Math.abs(E[0].h-E[1].h)<2)||!E.every(x=>svcPiece(x.o)&&visible(x.o)))return;
    const[B,A]=E[0].w*E[0].h>=E[1].w*E[1].h?E:[E[1],E[0]],d0=b.round?0:Math.max(0,J.ends.get(B.o.id+':'+B.e)||0),n=Math.min(SVC_REAL.taper,(A.L-d0)*0.6);if(n<20)return;const P=d=>[b.p[0]+A.u[0]*d,b.p[1]+A.u[1]*d];
    tapers++;loft(A.o,{p:[...P(d0),B.z],u:A.u,w:B.w,h:B.h,round:b.round},{p:[...P(d0+n),A.z],u:A.u,w:A.w+2,h:A.h+2,round:b.round})});
  return{tees,tapers}}
/* ---- hangers keep clear of the other services: the solids of the floor, and whether a rod at x, y from z0 up to the soffit meets one ---- */
function svcRodClear(ceil,J){const B=[],add=(id,P,z0,z1)=>{const xs=P.map(p=>p[0]),ys=P.map(p=>p[1]);B.push({id,P,z0,z1,x0:Math.min(...xs)-15,x1:Math.max(...xs)+15,y0:Math.min(...ys)-15,y1:Math.max(...ys)+15})};
  S.objs.forEach(o=>{if(svcRun(o)&&visible(o))svcBoxes(o,ceil,0,J).forEach(b=>add(o.id,b.plan,b.z0,b.z1))});
  svcFitSolids(J).forEach(f=>{if(svcShown(f.sys))f.parts.forEach(x=>add(null,x.P,x.z0,x.z1))});
  /* within 15 mm of the outline counts as in it */
  const inP=(x,y,P)=>{let A=0;P.forEach((a,i)=>{const b=P[(i+1)%P.length];A+=a[0]*b[1]-b[0]*a[1]});const g=A<0?-1:1;return P.every((a,i)=>{const b=P[(i+1)%P.length],l=Math.hypot(b[0]-a[0],b[1]-a[1]);return l<1e-6||g*((b[0]-a[0])*(y-a[1])-(b[1]-a[1])*(x-a[0]))/l>-15})};
  return(x,y,z0,own)=>!B.some(b=>b.id!==own&&b.z1>z0+1&&x>b.x0&&x<b.x1&&y>b.y0&&y<b.y1&&inP(x,y,b.P))}
/* the place nearest d (within reach, between s0 and s1) where ok(d) holds, or null */
function svcNear(d,s0,s1,reach,ok){if(ok(d))return d;for(let k=60;k<=reach;k+=60)for(const v of[d-k,d+k])if(v>=s0+40&&v<=s1-40&&ok(v))return v;return null}
/* ---- the underside of the slab above, seen only from below: what the rods hang from in Walk. From above it is not there, so the view stays open ---- */
function svcSlab(group,K,sof){if(!WALK.on||WALK.roof)return;const{THREE,s}=K,li=S.bld?S.bld.levels.indexOf(bldLevel(S)):0,ups=S.bld?S.objs.filter(o=>isCore(o)&&coreUp(S.bld,o,li)):[],m0=stdMat({color:new THREE.Color(K.dark?'#4a5058':'#c9c8c4').convertSRGBToLinear(),roughness:1});
  floorPlate().forEach(poly=>{const sh=new THREE.Shape(poly.map(p=>new THREE.Vector2(p[0]*s,-p[1]*s)));coreHoles(sh,ups,poly);const g=new THREE.ShapeGeometry(sh);g.rotateX(-Math.PI/2);
    /* turned like the other plates it faces up: turn each triangle over and point its light normal down, so only its underside is drawn */
    const N=g.attributes.normal;for(let i=0;i<N.count;i++)N.setXYZ(i,0,-1,0);const ix=g.index.array;for(let i=0;i<ix.length;i+=3){const t=ix[i];ix[i]=ix[i+1];ix[i+1]=t}const m=new THREE.Mesh(g,m0);m.position.y=sof*s;m.userData.noExport=true;m.userData.svc='slab';m.raycast=()=>{};group.add(m)})}
