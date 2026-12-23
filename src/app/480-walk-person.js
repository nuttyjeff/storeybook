/* ================= the person in Walk, third person =================
   A 1.75 m adult in office clothes, made here from cross-sections joined into one skin over a skeleton: nothing is fetched, one mesh, one material.
   wfigGet() makes it once (it is kept while the page is open), wfigStep(dt) poses it. Millimetres, y up, facing -z, the soles at 0.
   How it walks: each foot is planted on a point of the floor and stays there, in plan coordinates, while the body passes over it; then it swings to
   where the next step falls. The stride turns with the distance covered, and the knees are worked out from hip and foot, so the feet do not slide.
   It stands quite still: a still view is not redrawn, and nothing moves by itself for someone who asked for less motion. */
/* joints: name, what it hangs from, where it is */
const WFIG_J=[['hip',-1,0,935,0],['spine',0,0,1050,4],['chest',1,0,1215,6],['neck',2,0,1475,12],['head',3,0,1545,2],
  ['arm',2,193,1432,4],['fore',5,197,1122,4],['hand',6,197,868,0],['leg',0,88,920,0],['shin',8,88,498,0],['foot',9,88,78,0],['toe',10,88,18,-132]];
/* cross-sections: [height, middle x, middle z, half width, to the front, to the back]; the shoe's run from the heel: [z, middle x, middle y, half width, up, down] */
const WFIG_P={
  shirt:[[984,0,0,140,86,88],[1000,0,0,155,98,98],[1030,0,0,155,101,95],[1085,0,0,150,99,90],[1145,0,0,153,102,90],[1220,0,2,162,109,98],[1300,0,3,173,115,108],[1360,0,5,179,111,114],[1405,0,8,182,99,112],[1436,0,10,176,84,100],[1456,0,12,152,70,88],[1472,0,13,112,62,76],[1486,0,12,78,56,66],[1495,0,11,56,50,56]],
  hips:[[1012,0,0,140,86,86],[1010,0,0,155,99,97],[980,0,0,160,102,106],[940,0,0,168,104,119],[900,0,0,173,102,122],[862,0,0,168,95,113],[828,0,2,140,82,92],[808,0,4,80,52,58],[800,0,4,4,4,4]],
  belt:[[985,0,0,150,92,94],[987,0,0,161,104,105],[1013,0,0,158,102,101],[1015,0,0,148,92,90]],
  leg:[[965,84,6,58,62,72],[925,87,5,78,84,98],[875,88,3,84,90,101],[820,88,1,82,87,92],[740,88,0,77,82,80],[640,88,-1,69,74,67],[575,88,-3,64,69,59],[535,88,-4,61,66,55],[498,88,-4,59,63,54],[460,88,-1,58,60,58],[425,88,2,57,57,62],[350,88,6,55,53,65],[250,88,7,51,51,57],[150,88,6,49,53,53],[92,88,3,51,61,56],[84,88,3,49,58,54],[89,88,3,30,36,34],[90,88,3,3,3,3]],
  arm:[[1456,156,8,4,4,4],[1453,158,8,17,26,28],[1441,167,7,31,42,46],[1420,178,6,39,50,53],[1390,188,5,44,53,54],[1340,195,4,45,51,51],[1270,197,4,42,48,48],[1200,197,4,40,45,45],[1155,197,4,38,43,43],[1122,197,4,37,42,42],[1088,197,3,37,42,41],[1050,197,2,37,42,41],[960,197,0,33,37,36],[893,197,-1,30,34,33],[889,197,-1,32,36,35],[866,197,-1,31,35,34],[864,197,-1,18,20,20]],
  palm:[[884,197,-1,19,26,26],[858,197,-1,19,27,27],[832,196,0,18,34,32],[800,195,1,16,42,39],[776,194,1,14,42,40],[766,193,1,10,38,36],[762,193,1,2,4,4]],
  neck:[[1440,0,14,64,58,62],[1475,0,11,58,54,59],[1510,0,5,55,51,57],[1545,0,2,54,49,60],[1595,0,8,42,30,52]],
  collar:[[1470,0,13,84,64,74],[1486,0,12,74,62,68],[1508,0,9,65,59,63],[1513,0,8,61,56,61],[1504,0,8,56,51,58]],
  head:[[1512,0,-50,3,3,3],[1514,0,-48,20,25,22],[1522,0,-36,36,47,34],[1540,0,-18,49,70,48],[1565,0,-8,60,84,62],[1595,0,-3,67,93,80],[1625,0,0,71,96,92],[1655,0,0,74,98,98],[1688,0,0,74,95,99],[1712,0,2,66,82,90],[1728,0,3,50,60,69],[1737,0,4,27,33,37],[1739,0,4,2,2,2]],
  nose:[[1654,0,-88,7,6,4],[1636,0,-88,8,14,4],[1616,0,-88,11,24,4],[1602,0,-88,15,31,4],[1594,0,-87,15,28,4],[1588,0,-86,8,12,3],[1587,0,-86,1,1,1]],
  shoe:[[72,88,30,3,3,3],[69,88,30,20,22,24],[58,88,30,30,42,40],[20,88,30,36,58,40],[-30,88,30,36,54,40],[-75,88,28,40,40,40],[-125,88,24,46,30,40],[-165,88,22,44,24,40],[-192,88,20,33,18,40],[-205,88,18,17,12,40],[-209,88,17,3,3,3]],
  sole:[[75,88,0,1,1,1],[74,88,0,3,17,9],[72,88,0,24,17,9],[58,88,0,34,17,9],[20,88,0,37,17,9],[-30,88,0,36,17,9],[-80,88,0,43,17,9],[-130,88,0,50,17,9],[-170,88,0,47,17,9],[-198,88,0,35,17,9],[-211,88,0,18,17,9],[-214,88,0,3,17,9],[-215,88,0,1,1,1]]};
const wfigSm=(t,a=0,b=1)=>{t=Math.max(0,Math.min(1,(t-a)/(b-a)));return t*t*(3-2*t)};
/* the skin: positions, colours and which joints each point follows */
function wfigSkin(){
  const pos=[],col=[],si=[],sw=[],ix=[],soft=[],C=c=>new T3.THREE.Color(c).convertSRGBToLinear().toArray();
  /* one part. W: joints from the top down, with the height of the joint between two and how far it is shared: [joint, height, reach, joint, ...] */
  const loft=(rows,N,sub,c,W,o={})=>{/* phones: about half the triangles */if(LITE3D){N=Math.max(6,Math.round(N*0.36)*2);sub=Math.min(sub,o.fine?2:1)}soft.push([pos.length/3,o.soft||0]);const c0=C(c),b0=pos.length/3,R=[],m=o.side||1,e=o.e||0.94,dn=(rows[rows.length-1][0]<rows[0][0])!==(m<0);
    rows.forEach((q,i)=>{if(!i)return R.push(q.slice());const a=rows[i-1],p=rows[i-2]||a,n=rows[i+1]||q;
      for(let k=1;k<=sub;k++){const t=k/sub,t2=t*t,t3=t2*t;R.push(q.map((v,j)=>0.5*(2*a[j]+(v-p[j])*t+(2*p[j]-5*a[j]+4*v-n[j])*t2+(3*a[j]-p[j]-3*v+n[j])*t3)))}});
    for(const q of [R[0],R[R.length-1]])if(q[3]<6)q[3]=q[4]=q[5]=0;/* closed ends */
    R.forEach((q,r)=>{for(let i=0;i<N;i++){const an=i/N*Math.PI*2,cs=Math.cos(an),sn=Math.sin(an),u=q[1]+q[3]*Math.sign(cs)*Math.abs(cs)**e,v=Math.sign(sn)*Math.abs(sn)**e;
        let p=o.z?[u,Math.max(o.lo||0,q[2]+(v>0?q[4]:q[5])*v),q[0]]:[u,q[0],q[2]-(v>0?q[4]:q[5])*v];if(o.f)p=o.f(p,an)||p;
        pos.push(p[0]*m,p[1],p[2]);const k=o.c?o.c(p):1;col.push(c0[0]*k,c0[1]*k,c0[2]*k);
        const at=o.z?p[2]:p[1];let A=W[0],B=0,w=0;for(let j=1;j<W.length;j+=3){const t=wfigSm(W[j]+W[j+1]-at,0,2*W[j+1]);if(t<=0)break;B=A;A=W[j+2];w=1-t;if(t<1)break}
        si.push(A,B,0,0);sw.push(1-w,w,0,0);
        if(r){const j=(i+1)%N,a=b0+(r-1)*N+i,b=b0+(r-1)*N+j,d=b0+r*N+i,g=b0+r*N+j;dn?ix.push(a,d,b,b,d,g):ix.push(a,b,d,b,g,d)}}})};
  const ball=(x,y,z,rx,ry,rz,c,f)=>loft([-1,-0.8,-0.3,0.3,0.8,1].map(t=>{const k=Math.sqrt(Math.max(0,1-t*t))+0.01;return[y-t*ry,x,z,rx*k,rz*k,rz*k]}),8,1,c,[4],{f,e:1});
  const SK='#d6a483',HAIR='#35291f',SHIRT='#7d9ab8',CLOTH='#3b4350',LEATHER='#43301f';
  const T=[4,1545,14,3,1470,14,2,1215,60,1,1045,45,0];
  loft(WFIG_P.shirt,28,2,SHIRT,T,{soft:1});loft(WFIG_P.belt,28,1,LEATHER,[0]);loft(WFIG_P.hips,26,1,CLOTH,[0],{soft:2});
  /* the strip the buttons are on */loft(WFIG_P.shirt.slice(1,11).map(q=>[q[0],0,q[2]-q[4]+4,15,7,3]),8,1,'#8ba6c2',T);
  /* the collar is lower in front, with two points */
  loft(WFIG_P.collar,28,1,'#8ba6c2',[3,1500,40,2],{f:(p,a)=>{const d=Math.abs(a-Math.PI/2);return[p[0],p[1]-34*(1-wfigSm(d,0.1,1.25)),p[2]-5*(1-wfigSm(d,0.5,1.1))]}});
  loft(WFIG_P.neck,16,1,SK,[4,1545,24,3]);
  /* the head: eye sockets, brow, cheekbones, mouth */
  const g=(p,x,y,a,b)=>Math.exp(-(((Math.abs(p[0])-x)/a)**2)-(((p[1]-y)/b)**2));
  const face=p=>p[2]<-20?[p[0],p[1],p[2]+7*g(p,30,1635,17,11)-3*g(p,24,1656,24,8)-4*g(p,40,1604,16,14)-3*g(p,0,1566,24,12)-4*g(p,0,1529,18,10)+2.5*g(p,0,1547,20,5)]:p;
  loft(WFIG_P.head,28,2,SK,[4],{f:face,fine:1});loft(WFIG_P.nose,10,2,SK,[4],{e:1});
  /* hair: the head again, a little larger above the hairline and just under the skin below it, so that the line between them is clean */
  const line=a=>{const d=Math.abs(((a-Math.PI/2+Math.PI*3)%(Math.PI*2))-Math.PI);return 1702-8*wfigSm(d,0.2,0.8)-46*wfigSm(d,0.65,1.35)+12*wfigSm(d,1.4,1.65)-112*wfigSm(d,1.75,2.3)};
  loft(WFIG_P.head.slice(3),32,3,HAIR,[4],{fine:1,f:(p,a)=>{const k=wfigSm(p[1]-line(a),-14,26),h=Math.hypot(p[0],p[2])||1,o=-6+(16+4*wfigSm(p[1],1690,1725))*k,up=wfigSm(p[1],1690,1737);return[p[0]*(1+o/h*(1-up*0.6)),p[1]+(o>0?o*up*0.85:0),p[2]*(1+o/h*(1-up*0.6))]}});
  for(const m of [1,-1]){const L=m>0?0:7,o={side:m},b=n=>n+L;/* the right side has joints 5 to 11, the left 12 to 18 */
    ball(m*29,1634,-87,11.5,4.6,5,'#33251d');ball(m*29,1652,-93,17,3.2,5,HAIR,p=>[p[0],p[1]-Math.abs(Math.abs(p[0])-24)*0.22,p[2]+Math.abs(p[0])*0.18-4]);
    ball(m*73,1624,10,7,30,17,'#cc9776',p=>[p[0]+m*(p[2]-10)*0.35,p[1],p[2]+(p[1]-1624)*0.15]);
    loft(WFIG_P.leg,18,1,CLOTH,[0,905,50,b(8),498,48,b(9)],{side:m,soft:2});
    loft([[190,88,6,36,38,42],[110,88,3,35,38,42],[50,88,2,34,40,40]],10,1,'#23262c',[b(9),84,26,b(10)],o);
    loft(WFIG_P.arm,16,1,SHIRT,[2,1440,34,b(5),1122,38,b(6)],{side:m,soft:1});
    loft(WFIG_P.palm,12,1,SK,[b(6),868,10,b(7)],o);
    /* four fingers side by side, a little curled, and a thumb */
    [[-31,70,9.6],[-11,78,10.2],[9,73,9.8],[27.5,57,8.8]].forEach(([z,l,r])=>loft([[784,194,z,r,r+1,r+1],[766,193,z,r,r+1,r+1],[766-l*0.42,187,z*0.93,r-0.4,r,r],[766-l*0.7,175,z*0.88,r-0.8,r-0.8,r-0.8],[766-l*0.84,163,z*0.85,r-2,r-2,r-2],[766-l*0.88,157,z*0.85,0.5,0.5,0.5]],7,1,SK,[b(7)],o));
    loft([[850,195,-18,11,12,12],[830,189,-32,11,13,13],[805,181,-42,10,11,11],[782,174,-45,9,9,9],[768,170,-44,6,6,6],[764,169,-44,0.5,0.5,0.5]],8,1,SK,[b(7)],o);
    loft(WFIG_P.shoe,16,1,LEATHER,[b(10),-132,22,b(11)],{side:m,z:1,lo:4});loft(WFIG_P.sole,16,1,'#1d1a18',[b(10),-132,22,b(11)],{side:m,z:1,e:0.5});
  }
  loft([[1571,0,-85,3,8,4],[1567,0,-84,18,14,4],[1561,0,-84,21,14.5,4],[1555,0,-83,15,13,4],[1552,0,-82,3,8,4]],12,1,'#bd826b',[4],{e:1});
  return{pos,col,si,sw,ix,soft}}
/* where a sleeve meets the shirt, or a leg the hips, the light runs on across the join: each point's normal is shared with its neighbours of the other part */
function wfigSoft(K,n){const P=K.pos,R=52,N=P.length/3,g=new Uint8Array(N),out=n.slice();K.soft.forEach(([a,k])=>g.fill(k,a));
  const L=[];for(let i=0;i<N;i++)if(g[i]&&(g[i]===1?P[i*3+1]>1290:P[i*3+1]>700))L.push(i);
  for(const i of L){const e=i*3;let x=0,y=0,z=0;for(const j of L){if(g[i]!==g[j])continue;const q=j*3,d=Math.hypot(P[e]-P[q],P[e+1]-P[q+1],P[e+2]-P[q+2]);if(d>R||n[e]*n[q]+n[e+1]*n[q+1]+n[e+2]*n[q+2]<0)continue;const w=(1-d/R)**2;x+=n[q]*w;y+=n[q+1]*w;z+=n[q+2]*w}
    const l=Math.hypot(x,y,z)||1;out[e]=x/l;out[e+1]=y/l;out[e+2]=z/l}
  n.set(out)}
/* the figure: a group that stands on the floor, its skeleton, and the skin bound to it */
function wfigGet(){
  if(T3.avatar)return T3.avatar;const T=T3.THREE,s=0.001,A=new T.Group(),K=wfigSkin(),G=new T.BufferGeometry(),F=(a,n,U)=>new T.BufferAttribute(new (U||Float32Array)(a),n);
  G.setAttribute('position',F(K.pos.map(v=>v*s),3));G.setAttribute('color',F(K.col,3));G.setAttribute('skinIndex',F(K.si,4,Uint8Array));G.setAttribute('skinWeight',F(K.sw,4));G.setIndex(F(K.ix,1,Uint16Array));G.computeVertexNormals();wfigSoft(K,G.attributes.normal.array);
  const at=[],B=[],add=(n,p,x,y,z)=>{const b=new T.Bone(),q=at[p]||[0,0,0];b.name=n;b.position.set((x-q[0])*s,(y-q[1])*s,(z-q[2])*s);at.push([x,y,z]);if(p>=0)B[p].add(b);B.push(b)};
  WFIG_J.forEach(([n,p,x,y,z],i)=>add(n+(i>4?'R':''),p,x,y,z));WFIG_J.slice(5).forEach(([n,p,x,y,z])=>add(n+'L',p>4?p+7:p,-x,y,z));
  const m=new T.SkinnedMesh(G,stdMat({vertexColors:true,roughness:0.82}));m.add(B[0]);A.add(m);m.updateMatrixWorld(true);m.bind(new T.Skeleton(B));
  m.castShadow=m.receiveShadow=true;m.frustumCulled=false;m.raycast=()=>{};/* where the view keeps its shadows as they are to save time (T3.slow), a soft spot under the feet stands in for the shadow */
  const spot=new T.Mesh(new T.CircleGeometry(0.36,24).rotateX(-Math.PI/2),new T.MeshBasicMaterial({vertexColors:true,transparent:true,depthWrite:false}));spot.geometry.setAttribute('color',F([0,0,0,0.4].concat(...Array.from({length:25},()=>[0,0,0,0])),4));spot.visible=false;spot.raycast=()=>{};spot.renderOrder=2;A.add(spot);
  A.userData={noExport:true,person:true,B,mesh:m,spot};A.visible=false;
  T3.scene.add(A);T3.avatar=A;return A}
/* the floor as it is drawn under a point: the walker's own ground, but on a stair the tread and not the slope through the steps */
function wfigFloor(x,y,F){const p=[x,y];let h=walkGround(p),t=null;
  if(h>0&&F&&!WALK.roof)F.stairs.forEach(c=>{if(!coreUp(F.b,c,F.i))return;const q=stairLocal(c,p),v=stairH(c,q,F.ftf),G=stairGeo(c,F.ftf);if(v<=0||v<h-1||q[1]<=G.Ld-G.hd)return;h=Math.ceil(v/G.ri-0.02)*G.ri;t={q:q[1]-(G.Ld-G.hd),g:q[0]<0?G.R/G.n1:G.R/G.n2,r:(c.r||0)*Math.PI/180}});
  return{h,t}}
const WFIG={vx:0,vy:0,idle:1,k:1,ph:0,rel:0,dx:0,dy:-1,run:0,st:0,up:0,air:0,dip:0,py:920,lean:0,arm:0,elb:0.2,pitch:0,go:false,last:null,feet:[1,-1].map(m=>({m,x:0,y:0,h:0,yaw:0,p:0,on:true,t:0,sl:0,from:null,tuck:0}))};
const wfigTurn=a=>Math.atan2(Math.sin(a),Math.cos(a));
/* poses the figure for this frame; true while it is still moving, so that the view is drawn again */
function wfigStep(dt){
  const A=wfigGet(),B=A.userData.B,W=WFIG,T=T3.THREE,s=0.001,px=WALK.pos[0],py=WALK.pos[1],gz=WALK.gz||0,z=WALK.z||0,yaw=WALK.yaw,F=walkFloorInfo(),ease=k=>1-Math.exp(-k*dt),was=W.last||[px,py,gz];
  const mx=px-was[0],my=py-was[1];let d=Math.hypot(mx,my);const lift=gz-was[2],fresh=!W.last||d>900||!A.visible;A.visible=true;W.last=[px,py,gz];
  const home=(f,a,w)=>[px+f.m*w*Math.cos(a),py-f.m*w*Math.sin(a)];
  if(fresh){d=0;Object.assign(W,{vx:0,vy:0,idle:1,rel:0,run:0,st:0,up:0,air:0,dip:0,py:920,lean:0,arm:0,elb:0.2,go:false});W.feet.forEach(f=>{[f.x,f.y]=home(f,yaw,88);f.h=wfigFloor(f.x,f.y,F).h;f.yaw=yaw;f.p=0;f.on=true;f.tuck=0})}
  else if(Math.abs(lift)>600)W.feet.forEach(f=>{f.h+=lift;if(f.from)f.from.h+=lift});/* another floor, the same step */
  /* speed and heading from the smoothed movement, not from one frame's: pushed about in a corner between two desks a person stands, and does not run */
  const kv=ease(14);W.vx+=((dt>0?mx/dt:0)-W.vx)*kv;W.vy+=((dt>0?my/dt:0)-W.vy)*kv;const v=Math.min(3300,Math.hypot(W.vx,W.vy)),air=z>0;W.idle=d>0.2&&v>60?0:W.idle+dt;const go=W.idle<0.05&&!fresh;let flip=false;
  if(v>60&&d>0.2){const l=Math.hypot(W.vx,W.vy),x=W.vx/l,y=W.vy/l;flip=x*W.dx+y*W.dy<-0.3;W.dx=x;W.dy=y;d=Math.max(0,mx*x+my*y)}else d=0;
  /* the body turns the way it walks, and backwards it keeps facing the view; the head goes on looking where you look */
  let rel=0,back=1;if(go){rel=wfigTurn(Math.atan2(-W.dx,-W.dy)-yaw);if(Math.abs(rel)>1.75){rel=wfigTurn(rel+Math.PI);back=-1}}
  const r0=W.rel;W.rel+=(rel-W.rel)*ease(9);const by=yaw+W.rel;
  const here=wfigFloor(px,py,F);W.run+=(Math.max(0,Math.min(1,(v-1800)/900))-W.run)*ease(9);W.st+=((here.t?1:0)-W.st)*ease(8);W.up+=((here.t&&lift>0?1:0)-W.up)*ease(8);
  /* one full stride (two steps), millimetres; on a stair whole treads */
  let C=1400*Math.max(0.55,Math.min(1.55,Math.sqrt(v/1400)));W.k=go&&W.go?Math.min(1,W.k+dt*1.1):0.6;C*=W.k*(back>0?1:0.78);/* the first step is a short one, and so are steps backwards */if(here.t)C=2*here.t.g*Math.max(1,Math.round(C/2/here.t.g));
  const st=0.62-0.25*W.run-0.1*W.st*(1-W.run),lead=((back>0?0.42:0.53)+0.15*W.up)*st*C,w=88-42*Math.min(1,v/1400)-16*W.run;
  if(go&&!W.go){/* the foot that is further back goes first */const q=W.feet.map(f=>(f.x-px)*W.dx+(f.y-py)*W.dy);W.ph=st+(q[0]<=q[1]?0:0.5)}
  /* turned straight back: what was behind is now in front, so the step runs the other way */if(flip&&go&&W.go){W.ph=(st-W.ph+1)%1;W.feet.forEach(f=>{f.go=f.on})}
  if(go)W.ph=(W.ph+d/C)%1;
  const lands=(f,x,y)=>{const g=wfigFloor(x,y,F);if(g.t){/* the middle of the shoe over the middle of the tread */const n=-Math.sin(g.t.r),m=Math.cos(g.t.r),fw=-Math.sin(by)*n-Math.cos(by)*m,o=65*Math.sign(fw)*(Math.abs(fw)>0.5?1:0),q=g.t.q+o,c=(Math.floor(q/g.t.g)+0.5)*g.t.g-q;x+=n*c;y+=m*c;return[x,y,wfigFloor(x,y,F).h,1]}return[x,y,g.h,0]};
  let busy=go||air;
  W.feet.forEach((f,i)=>{
    if(air){const[x,y]=home(f,by,80),k=ease(12);f.x+=mx;f.y+=my;f.x+=(x-f.x)*k;f.y+=(y-f.y)*k;f.on=false;f.from=null;f.tuck+=(Math.min(f.m>0?170:120,z*0.45)-f.tuck)*ease(20);f.h=gz+z+f.tuck;f.p+=(-0.45*Math.min(1,z/250)-f.p)*k;f.yaw+=wfigTurn(by-f.yaw)*k;return}
    if(f.tuck){f.tuck=0;f.on=true;f.h=wfigFloor(f.x,f.y,F).h;f.p=0;W.dip=1}
    const u=(W.ph+i*0.5)%1,far=Math.hypot(f.x-px,f.y-py);
    const swing=(t,x,y,h,o)=>{const a=f.from,up=h-a.h,e=wfigSm(t,o.step?0.1:0,1);f.x=a.x+(x-a.x)*e;f.y=a.y+(y-a.y)*e;f.yaw=a.yaw+wfigTurn(by-a.yaw)*e;
      f.h=a.h+up*(up>0?wfigSm(t*2.8):wfigSm(t*2-1))+Math.sin(Math.PI*Math.min(1,t))*o.lift;f.p+=(o.p-f.p)*ease(45)};
    const leave=u=>{f.on=false;f.u=u;f.from={x:f.x,y:f.y,h:f.h,yaw:f.yaw,p:f.p};f.t=0};
    if(go){
      if(u<st&&(f.on?far<640||!W.feet[1-i].on:f.go&&u<f.u)){if(!f.on){f.on=true;f.h=wfigFloor(f.x,f.y,F).h}f.go=true;const q=u/st;/* heel down first, then flat, then up on the ball of the foot; the other way round when walking backwards */
          const up=(0.62+0.3*W.run)*(1-0.4*W.st),toe=(0.3-0.24*W.run)*(1-W.st);const pp=(back>0?toe*(1-wfigSm(q,0,0.2))-up*wfigSm(q,0.55,1.05):-0.3*(1-wfigSm(q,0,0.25))+0.2*wfigSm(q,0.7,1))*Math.min(1,v/900);f.p+=(pp-f.p)*ease(45);return}
      if(f.on||!f.go){leave(u);f.go=true}
      const t=Math.max(0,Math.min(1,(u-f.u)/(1-f.u)));f.t=t;const ah=(1-u)*C+lead,L=lands(f,px+W.dx*ah+f.m*w*Math.cos(by),py+W.dy*ah-f.m*w*Math.sin(by));
      const p1=back>0?(0.3-0.24*W.run)*(1-W.st):-0.3,mid=back>0?-0.25-1.0*W.run:0.05;swing(t,L[0],L[1],L[2],{step:L[3],lift:(back>0?42:55)+W.run*120*(1-0.4*t)+(L[2]>f.from.h?0:14)*W.st,p:t<0.35?f.from.p+(mid-f.from.p)*wfigSm(t,0,0.35):mid+(p1-mid)*wfigSm(t,0.35,0.95)})}
    else{f.go=false;const H=home(f,by,88),o=W.feet[1-i];let e=Math.hypot(H[0]-f.x,H[1]-f.y);const ty=Math.abs(wfigTurn(by-f.yaw));
      if(f.on){f.p*=1-ease(12);if(Math.abs(f.p)>0.004)busy=true;const O=home(o,by,88),eo=Math.hypot(O[0]-o.x,O[1]-o.y);if((e>45||ty>0.35)&&o.on&&(e+ty*150>=eo+Math.abs(wfigTurn(by-o.yaw))*150||eo<=45)){leave(0);busy=true}else if(e>45||ty>0.35)busy=true}
      if(!f.on){busy=true;if(!f.from)leave(0);if(f.u)leave(0);f.t+=dt/0.27;const t=Math.min(1,f.t),L=lands(f,H[0],H[1]);swing(t,L[0],L[1],L[2],{step:0,lift:22+0.05*Math.hypot(H[0]-f.from.x,H[1]-f.from.y),p:f.from.p*(1-wfigSm(t,0,0.7))});if(t>=1){f.on=true;f.h=L[2];f.p=0}}}
  });
  W.go=go;
  /* the body over the feet */
  const base=gz+z,cb=Math.cos(by),sb=Math.sin(by),mv=Math.min(1,v/1200),near=(k,v1,r)=>{const o=W[k];W[k]+=(v1-o)*ease(r);if(Math.abs(W[k]-o)>1e-4*(Math.abs(o)>5?1000:1))busy=true};
  const roll=f=>f.on?1:air?0.4:1-0.6*wfigSm(f.t,0,0.3);/* how far the toes stay flat while the heel is up */
  const loc=W.feet.map(f=>{const x=f.x-px,y=f.y-py;/* the ankle: 78 over the sole, which rolls on the heel or on the ball of the foot */const pz=f.p>0?62:-132,c=Math.cos(f.p),n=Math.sin(f.p),a=f.yaw-by,az=pz+78*n-pz*c,ay=78*c+pz*n;
    return{x:x*cb-y*sb+az*Math.sin(a),z:x*sb+y*cb+az*Math.cos(a),y:f.h-base+ay+(1-roll(f))*77*Math.max(0,-n),yaw:a}});
  const sg=(loc[1].z-loc[0].z)/1400;/* the right foot in front: more than 0 */
  near('arm',Math.max(-0.5,Math.min(0.5,sg)),16);near('air',air?1:0,14);near('dip',0,7);near('lean',(0.03*mv+0.13*W.run+0.1*W.st)*back,8);near('elb',0.2+0.16*mv+1.0*W.run+0.5*W.air,9);near('pitch',Math.max(-0.45,Math.min(0.4,WALK.pitch*0.5)),12);
  const hp=B[0],tw=0.24*W.arm*back,ph=W.ph-st/2;let y=936-12*mv-26*W.run-55*W.dip*(1-W.air)+55*W.st-30*W.air-mv*W.run*24*Math.cos(4*Math.PI*ph)-(go?mv*(1-W.run)*(1-W.st)*27*(1+Math.cos(4*Math.PI*(W.ph-(st-0.5)/2))):0);
  const L1=424.2,L2=420.1,hipAt=(f,Y)=>[f.m*88*Math.cos(tw)+hp.position.x*1000,Y-15,-f.m*88*Math.sin(tw)];
  hp.position.x=(go?9*Math.cos(2*Math.PI*ph)*mv*(1-W.run*0.5):0)*s;near('py',y,16);y=W.py;
  W.feet.forEach((f,i)=>{const h=hipAt(f,0),l=loc[i],r=(L1+L2-1)**2-(l.x-h[0])**2-(l.z-h[2])**2,m=dt*1600,slack=f.sl=f.on?0:air?400:f.sl+Math.max(-m,Math.min(m,Math.min(f.t/0.2,(1-f.t)/0.45,1)*220-f.sl));y=Math.min(y,l.y+15+Math.sqrt(Math.max(300**2,r))+slack)});
  W.py=y=Math.max(790-110*W.st,y);A.position.set(px*s,base*s,py*s);A.rotation.y=by;hp.position.y=y*s;hp.rotation.set(-W.lean*0.35,tw,0,'YXZ');
  B[1].rotation.set(-W.lean*0.35,-tw*0.6,0);B[2].rotation.set(-W.lean*0.4,-tw*1.1-W.rel*0.18,0);B[3].rotation.set(W.lean*0.4+W.pitch*0.3,-W.rel*0.3+tw*0.3,0);B[4].rotation.set(W.lean*0.5+W.pitch*0.7,-W.rel*0.42+tw*0.4,0);
  const q=new T.Quaternion(),q2=new T.Quaternion(),E=new T.Euler();
  W.feet.forEach((f,i)=>{const o=i?12:5,l=loc[i],h=hipAt(f,y);
    /* hip and knee from where the ankle must be, in the frame of the hips */
    const D=new T.Vector3(l.x-h[0],l.y-h[1],l.z-h[2]).applyQuaternion(q.setFromEuler(hp.rotation).invert()),len=Math.max(260,Math.min(L1+L2-0.6,D.length())),side=Math.atan2(D.x,-D.y),fw=Math.atan2(-D.z,Math.hypot(D.x,D.y));
    const th=Math.acos(Math.max(-1,Math.min(1,(L1*L1+len*len-L2*L2)/(2*L1*len)))),kn=Math.PI-Math.acos(Math.max(-1,Math.min(1,(L1*L1+L2*L2-len*len)/(2*L1*L2))));
    const leg=B[o+3],shin=B[o+4],foot=B[o+5];leg.rotation.set(fw+th,0,side,'ZXY');shin.rotation.set(-kn,0,0);
    q.setFromEuler(hp.rotation).multiply(leg.quaternion).multiply(shin.quaternion).invert();foot.quaternion.copy(q.multiply(q2.setFromEuler(E.set(f.p,l.yaw-f.m*0.09,0,'YXZ'))));
    B[o+6].rotation.x=Math.max(0,-f.p)*roll(f);
    /* the arm swings against the leg of its side */
    const sw=-f.m*W.arm*(0.62+0.4*W.run)*back,am=B[o];am.rotation.set(sw+0.03+W.air*0.25-0.12*W.run,0,f.m*(0.075+0.13*W.run+0.3*W.air));B[o+1].rotation.set(W.elb+Math.max(0,sw)*(0.7-0.3*W.run),0,-f.m*0.16*W.run);B[o+2].rotation.set(0.08,0,-f.m*0.05)});
  const u=A.userData,soft=!!T3.slow;u.spot.visible=soft&&!here.t;u.spot.position.y=(here.h-base)*s+0.008;if(u.mesh.castShadow===soft){u.mesh.castShadow=!soft;T3.shSig='';busy=true}
  return busy||Math.abs(W.rel-r0)>1e-3}
