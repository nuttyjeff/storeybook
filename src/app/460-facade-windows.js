/* ================= the outside of a building as seen from inside (owner, 25 Dec 2026: "if i have glass and fins on the facade, do i see them from inside too? i should") =================
   The facade is a skin just outside the walls (460-facade-roof.js, 471-skin.js). In the 3D view of a floor and in Walk a person looks at it from inside as well, so there:
     - facLay says where the facade's own windows are on a side of the building. The picture outside, the holes through the skin and the holes through the wall all come from it;
     - each window is seen from inside as clear glass in its frame, with a lining between the wall and the skin;
     - glass walls are clearer from inside than from outside; a perforated screen or a wall of slats lets the light through where its picture shows it open;
     - a strip closes the floor, and in Walk the ceiling, out to the skin.
   What is seen from outside is drawn as it was: the pictures are parted by which side of them you look at. The Building view, seen from outside only, does none of this.
   group.userData.facIn carries what the skin found while one floor is built: {hs, wins, fix}. All in mm, y up from the floor */
/* kinds that stand in place of the outside wall seen from inside: 1 always, 2 where nobody drew a window in that wall and the facade has none */
const facOpenKind=k=>/^(glass|fins|bands)$/.test(k)?1:k==='screen'||(k==='timber'&&!facOpt('timber','win'))?2:0;
/* the facade at a point of the outline: that of the room there where it has one of its own (rs: those rooms), else the floor's. The skin and facGlassWins both ask here */
const facKindAt=(rs,kind0)=>(x,y)=>{for(const r of rs)if(r.pts.some((q,i)=>segDist(x,y,q,r.pts[(i+1)%r.pts.length])<(r.garden||r.outdoor?120:220)))return r.facade+(+r.fcol>0&&FAC_COLS[+r.fcol]?'#'+ +r.fcol:'');return kind0};
/* the plan's own windows on a side whose outside is all glass (Full glass, Glass with fins). The wall they sit in is left out there, so their frames would hang in the glass: they are not drawn
   in 3D, Walk, the Building view or on an elevation. They stay on the plan, in the file and in the counts, and show again under any other facade. Doors are drawn. S.objs is the floor l; pl: its outline.
   Gives the ids */
const facAllGlass=k=>/^(glass|fins)(#|$)/.test(String(k));
function facGlassWins(b,l,pl,is){is=is||facAllGlass;const out=new Set();if(!b||!l)return out;const fk=facadeAt(b,l),rs=S.objs.filter(r=>r.t==='room'&&r.pts&&FACADES.some(f=>f[0]===r.facade));if(!is(fk)&&!rs.some(r=>is(r.facade)))return out;
  const W=S.objs.filter(isWin);if(!W.length)return out;const E=(pl||skinPlate()).flatMap(cvLoops),at=facKindAt(rs,fk);
  W.forEach(o=>{let bd=450,p=null;const an=(+o.r||0)*Math.PI/180,cx=Math.cos(an),cy=Math.sin(an);E.forEach(q=>q.forEach((a,k)=>{const c=q[(k+1)%q.length],L=Math.hypot(c[0]-a[0],c[1]-a[1]);if(L<1)return;const ux=(c[0]-a[0])/L,uy=(c[1]-a[1])/L,px=o.x-a[0],py=o.y-a[1],al=px*ux+py*uy,pd=Math.abs(px*uy-py*ux);if(pd<bd&&al>=0&&al<=L&&Math.abs(cx*ux+cy*uy)>0.95){bd=pd;p=[a[0]+ux*al,a[1]+uy*al]}}));if(p&&is(at(p[0],p[1])))out.add(o.id)});return out}
/* a window's arched head in the bay's picture (256 px to a bay): how high it rises, its radius, and the angles its curve runs between */
const facArch=(W,hh)=>{const rise=Math.min(W/2,hh*0.4),R=(W*W/4+rise*rise)/(2*rise);let a0=Math.atan2(rise-R,-W/2);if(a0>0)a0-=2*Math.PI;return{rise,R,a0,a1:Math.atan2(rise-R,W/2)}};
/* the sizes of a facade's windows: hs = the storey they are set out in, or null when it has none or they do not fit */
function facWinSize(kind,hs){const win=facOpt(kind,'win');if(!win)return null;const ws=facOpt(kind,'ws'),ww=Math.min(facOpt(kind,'ww'),ws-200),wh=Math.min(facOpt(kind,'wh'),hs-300);if(!(hs>900&&wh>300))return null;return{win,ws,ww,wh,hs,sill:wh<=hs-1200?900:(hs-wh)/2,arch:win===1&&facOpt(kind,'arch')?1:0,sh:kind==='colonial'?1+(facOpt('colonial','shc')||0):0}}
const facWinPic=(z,cache,clear)=>facWinMat(z.sh,z.win,z.ww/z.ws,z.wh/z.hs,z.sill/z.hs,cache,z.arch,clear);
/* where the windows are along one straight side len long: runs = [{p0,p1,b0,b1}], from p0 to p1 mm along, the bays b0 to b1 of the picture. here: the plan's own doors and windows there, kept clear of.
   e0, e1: kept clear at the ends; base: where the building's own lines put the start; own: a unit of a shophouse row, whose windows are set evenly about its middle */
function facLay(kind,len,hs,o){const z=facWinSize(kind,hs);if(!z||len<=1200)return null;const{win,ws,ww}=z,{here,e0,e1,base}=o,runs=[];let iv=[[(win===2?300:0)+e0,(win===2?len-300:len)-e1]];here.forEach(q=>{iv=iv.flatMap(([p0,p1])=>q.a1+150<=p0||q.a0-150>=p1?[[p0,p1]]:[[p0,q.a0-150],[q.a1+150,p1]])});
  iv.forEach(([p0,p1])=>{const own=win===1&&o.own&&p1-p0>=ws+100,no=own?Math.floor((p1-p0-100)/ws):0;if(own){const m=(p0+p1)/2;p0=m-no*ws/2;p1=m+no*ws/2}
    else if(win===1){const q0=Math.ceil((base+p0+150)/ws)*ws-base,q1=Math.floor((base+p1-150)/ws)*ws-base;if(q1-q0>=ws-1){p0=q0;p1=q1}else{/* one window, centred on a short wall, only where all of it fits (its frame, and its shutters on the colonial facade): the bay's picture is cut to the wall, so no part of a window shows past the wall's end or over a door (12 Dec 2026) */const W=ww/ws*256,sw=Math.min(W/2,(256-W)/2-10),vh=ws*(W/2+(kind==='colonial'&&sw>8?8+sw:5))/256,m=(p0+p1)/2;if(p1-p0<Math.max(ww+500,2*vh+300))return;const b0=m-ws/2;p0=Math.max(p0,b0);p1=Math.min(p1,m+ws/2);runs.push({p0,p1,b0:(p0-b0)/ws,b1:(p1-b0)/ws,one:1});return}}
    if(p1-p0<400)return;runs.push(own?{p0,p1,b0:0,b1:no}:{p0,p1,b0:(base+p0)/ws,b1:(base+p1)/ws})});
  return Object.assign(z,{runs})}
/* the openings of a layout, frame and all but 10 mm: [{a0,a1,y0,y1,top}], top = the head's points [mm along, height] from a0 to a1. fl: the floor's height in the caller's measure */
function facHoles(lay,fl){const out=[];if(!lay)return out;const{win,ws,ww,wh,hs,sill,arch}=lay,py=hs/256,y0=fl+sill-5*py+10,y1=fl+sill+wh+5*py-10;lay.runs.forEach(r=>{if(win===2){out.push({a0:r.p0+10,a1:r.p1-10,y0,y1,top:[[r.p0+10,y1],[r.p1-10,y1]]});return}
    const k=(r.p1-r.p0)/(r.b1-r.b0),px=k/256,h=ww/ws*k/2+5*px-10;for(let i=Math.floor(r.b0+1e-6);i<r.b1-1e-6;i++){const c=r.p0+(i+0.5-r.b0)*k,a0=c-h,a1=c+h;if(a0<r.p0-1||a1>r.p1+1)continue;let top=[[a0,y1],[a1,y1]];
      if(arch){const W=ww/ws*256,A=facArch(W,wh/hs*256),R=A.R+5-10/Math.max(px,py),yc=fl+sill+wh-A.R*py,n=14;top=[];for(let q=0;q<=n;q++){const an=A.a0+(A.a1-A.a0)*q/n;top.push([Math.max(a0,Math.min(a1,c+R*Math.cos(an)*px)),yc-R*Math.sin(an)*py])}top[0][0]=a0;top[n][0]=a1}
      out.push({a0,a1,y0,y1,top})}});return out}
/* a shopfront behind a walkway, W wide: its doors and its shop windows, each [from the left, width] mm. The picture (facShopMat) and the holes seen from inside both come from it */
function facShopLay(W,mode){if(mode==='full'){const dw=Math.max(1000,Math.min(1600,W*0.28)),dx=(W-dw)/2,m=Math.max(200,W*0.06),gp=Math.max(250,W*0.07),ww=(W-dw)/2-m-gp;return{doors:[[dx,dw]],shops:ww>=600?[[m,ww],[W-m-ww,ww]]:[]}}
  if(mode==='door'){const dw=Math.max(900,Math.min(1600,W-500));return{doors:[[(W-dw)/2,dw]],shops:[]}}const ww=Math.max(600,Math.min(2600,W-500));return{doors:[],shops:[[(W-ww)/2,ww]]}}
function facShopHoles(W,hh,mode){const q=facShopLay(W,mode),dh=Math.min(2600,hh-900),R=(a,b,c,d)=>[[a,c],[b,c],[b,d],[a,d]];return q.doors.map(([X,w])=>R(X-60,X+w+60,5,dh+(hh-dh>1100?530:60))).concat(q.shops.map(([X,w])=>R(X-60,X+w+60,740,dh+60)))}
/* the outline of an opening as points [along, height], counter-clockwise from its lower left corner */
const facRing=h=>[[h.a0,h.y0],[h.a1,h.y0]].concat(h.top.slice().reverse());
/* the same material seen from one side only. shadow: it still casts one from both */
function facSide(m,side,cache){const k='Y'+m.uuid+side;let c=cache[k];if(!c){c=cache[k]=m.clone();c.side=side;c.shadowSide=window.THREE.DoubleSide}return c}
/* a mesh's outside and inside: the mesh keeps the picture it had, seen from outside only, and a second one on the same shape carries mat, seen from inside only. out: true when the shape's front faces outwards */
function facTwo(g,m,mat,cache,out){const T=window.THREE,F=out?T.FrontSide:T.BackSide,B=out?T.BackSide:T.FrontSide,q=new T.Mesh(m.geometry.clone(),facSide(mat,B,cache));m.material=facSide(m.material,F,cache);q.position.copy(m.position);q.rotation.copy(m.rotation);q.receiveShadow=true;q.castShadow=false;q.raycast=()=>{};q.userData.facIn=1;q.renderOrder=m.renderOrder;g.add(q);return q}
/* the picture of a facade as seen from inside, for the kinds that stand in place of the wall */
function facMatIn(kind,cache,fh){const key='I'+kind+'|'+(fh||'')+'|'+facOptKey(kind);if(cache[key])return cache[key];const THREE=window.THREE,T=facTex(kind,cache,true),t=T.t.clone();t.needsUpdate=true;const tl=facTile(kind,T);t.repeat.set(1/tl[0],1/(/^(glass|fins|bands)$/.test(kind)?(fh||3.6):tl[1]));
  return cache[key]=stdMat({map:t,color:new THREE.Color('#ffffff'),roughness:0.5,metalness:0,transparent:true,depthWrite:false})}
/* how much of the glass's tint is left seen from inside: a quarter of what it has outside. STARTING VALUE */
const FAC_IN_TINT=0.25,facGlassIn=kind=>facGlassA(kind)*FAC_IN_TINT*(kind==='fins'?0.6:1);
const facTrim=cache=>cache.XFtrim||(cache.XFtrim=stdMat({color:new window.THREE.Color('#eceeed').convertSRGBToLinear(),roughness:0.85,metalness:0,side:window.THREE.DoubleSide}));
/* the lining of openings from the wall (o0 mm outwards from the outline) to the skin (o1). at(along, out) = the point on the plan; cuts: corners of a curved wall */
function facLining(g,holes,at,o0,o1,H,cache,cuts){if(!holes.length)return;const B=cvBuf(),M=(q,y)=>[q[0]*0.001,y*0.001,q[1]*0.001];holes.forEach(h=>{const R=facRing(h),n=R.length;for(let i=0;i<n;i++){const p=R[i],q=R[(i+1)%n];if(h.door&&!i)continue;if(Math.min(p[1],q[1])>=H-2)continue;const lo=Math.min(p[0],q[0]),hi=Math.max(p[0],q[0]),mid=(cuts||[]).filter(c=>c>lo+1&&c<hi-1),S=[p,...(q[0]>p[0]?mid:mid.reverse()).map(c=>[c,p[1]+(q[1]-p[1])*(c-p[0])/(q[0]-p[0])]),q];
      for(let k=0;k+1<S.length;k++){const a=S[k],b=S[k+1],A=at(a[0],o0),C=at(b[0],o0),D=at(b[0],o1),E=at(a[0],o1),ya=Math.min(a[1],H),yb=Math.min(b[1],H),l=Math.hypot(b[0]-a[0],yb-ya);if(l<1)continue;const nu=-(yb-ya)/l,ny=(b[0]-a[0])/l,d=at(a[0]+1,o0),u=[d[0]-A[0],d[1]-A[1]],N=[u[0]*nu,ny,u[1]*nu];B.quad(M(A,ya),M(C,yb),M(D,yb),M(E,ya),N,N,N,N)}}});
  const m=B.mesh(g,facTrim(cache),{fac:1,lining:holes.length});if(m)m.castShadow=false}
/* remember openings for the wall: each as a straight piece on the outline, {a, b, y0, y1, top:[[mm from a, height]]} */
const facTopAt=(top,x)=>{for(let i=0;i+1<top.length;i++){const p=top[i],q=top[i+1];if(x<=q[0]+1e-6)return q[0]-p[0]<1e-6?q[1]:p[1]+(q[1]-p[1])*Math.max(0,Math.min(1,(x-p[0])/(q[0]-p[0])))}return top[top.length-1][1]},
  facTopCut=(top,x0,x1)=>[[x0,facTopAt(top,x0)],...top.filter(p=>p[0]>x0+0.5&&p[0]<x1-0.5),[x1,facTopAt(top,x1)]];
function facKeep(I,holes,at,cuts){holes.forEach(h=>{const C=[h.a0,...(cuts||[]).filter(c=>c>h.a0+1&&c<h.a1-1),h.a1];for(let i=0;i+1<C.length;i++){const a=at(C[i],0),b=at(C[i+1],0);I.wins.push({a,b,y0:h.y0,y1:h.y1,top:facTopCut(h.top,C[i],C[i+1]).map(p=>[p[0]-C[i],p[1]])})}})}
/* the openings that fall on a wall from a, along (ux,uy), L long and t thick: [{u0,u1,y0,y1,top}] in mm along it */
function facOnWall(I,a,ux,uy,L,t){const out=[];I.wins.forEach(w=>{const P=p=>{const dx=p[0]-a[0],dy=p[1]-a[1];return[dx*ux+dy*uy,Math.abs(-dx*uy+dy*ux)]},[u0,d0]=P(w.a),[u1,d1]=P(w.b);if(d0>t/2+130||d1>t/2+130||Math.max(u0,u1)<=-t/2||Math.min(u0,u1)>=L+t/2||Math.abs(u1-u0)<0.9*Math.hypot(w.b[0]-w.a[0],w.b[1]-w.a[1]))return;const f=u1>u0;
    out.push({u0:Math.min(u0,u1),u1:Math.max(u0,u1),y0:w.y0,y1:w.y1,top:(f?w.top.map(p=>[u0+p[0],p[1]]):w.top.map(p=>[u0-p[0],p[1]]).reverse())})});return out.sort((p,q)=>p.u0-q.u0)}
/* one piece of wall, p0 to p1 along and h0 to h1 up, tt thick, with openings through it: the shape about its own middle, or null when none falls on it. An opening that runs past an end of the piece carries on in the next one */
function facWallGeo(p0,p1,h0,h1,tt,ops){const T=window.THREE,s=0.001,mx=(p0+p1)/2,my=(h0+h1)/2,V=(x,y)=>new T.Vector2((x-mx)*s,(y-my)*s),shapes=[],poly=P=>{if(P.length>2)shapes.push(new T.Shape(P.map(p=>V(p[0],p[1]))))};
  const W=ops.map(o=>{const u0=Math.max(p0,o.u0),u1=Math.min(p1,o.u1);return u1-u0<20||o.y0>=h1-1||o.y1<=h0+1?null:{u0,u1,y0:Math.max(h0,o.y0),top:facTopCut(o.top,u0,u1),y1:o.y1}}).filter(Boolean);if(!W.length)return null;
  const rect=(a,b,c,d)=>{if(b-a>1&&d-c>1)poly([[a,c],[b,c],[b,d],[a,d]])},
    /* a stretch with every opening below its top: holes inside it, notches at its ends */run=(a,b,L)=>{if(b-a<=1)return;const l=L.find(w=>w.u0<=a+1),r=L.find(w=>w.u1>=b-1);if(l&&l===r){rect(a,b,h0,l.y0);poly([[b,h1],[a,h1],...l.top]);return}
      const P=[];if(l&&l.y0<=h0+1)P.push([l.u1,h0]);else P.push([a,h0]);if(r&&r.y0<=h0+1)P.push([r.u0,h0]);else P.push([b,h0]);if(r){if(r.y0>h0+1)P.push([b,r.y0],[r.u0,r.y0]);P.push(...r.top)}P.push([b,h1],[a,h1]);if(l){P.push(...l.top);if(l.y0>h0+1)P.push([l.u1,l.y0],[a,l.y0])}
      const sh=new T.Shape(P.map(p=>V(p[0],p[1])));L.forEach(w=>{if(w===l||w===r)return;const H=new T.Path();H.setFromPoints([[w.u0,w.y0],[w.u1,w.y0],...w.top.slice().reverse()].map(p=>V(p[0],p[1])));sh.holes.push(H)});shapes.push(sh)};
  let cur=p0,L=[];W.forEach(w=>{if(w.y1>=h1-1){/* open to the top of the wall */run(cur,w.u0,L);rect(w.u0,w.u1,h0,w.y0);cur=w.u1;L=[]}else if(w.u0>=cur-1)L.push(w)});run(cur,p1,L);
  const ge=new T.ExtrudeGeometry(shapes,{depth:tt*s,bevelEnabled:false});ge.translate(0,0,-tt/2*s);ge.clearGroups();return ge}
/* a flat strip round an outline from its line out to the skin, at height y (mm) */
function facStrip(g,poly,y,off,mat){const B=cvBuf(),n=poly.length,Q=polyOut(poly,poly.hole?-off:off),N=[0,1,0];poly.forEach((a,k)=>{const j=(k+1)%n;B.quad([a[0]*0.001,y*0.001,a[1]*0.001],[poly[j][0]*0.001,y*0.001,poly[j][1]*0.001],[Q[j][0]*0.001,y*0.001,Q[j][1]*0.001],[Q[k][0]*0.001,y*0.001,Q[k][1]*0.001],N,N,N,N)});const m=B.mesh(g,mat,{fac:1,strip:y});if(m)m.castShadow=false;return m}
/* walking on an upper floor: what lies below, out of the windows. The ground's own things (trees, roads, fences, the entrance), and any lower floor that reaches past this one, with its roof and its facade. drop: how far down the ground is */
function facBelow(group,drop,b,at,mat){const T=window.THREE,s=0.001,keep=S.objs,st=levelStack(b),gi=groundI(b),cache=T3.facCache=T3.facCache||{};try{const here=floorPlate().flatMap(cvLoops).filter(q=>!q.hole),site=(b.cores||[]).filter(isSite);
    if(site.length){const g=new T.Group();g.position.y=-drop*s;g.userData.below='ground';group.add(g);/* a tree of the ground under this very floor grew up through it into a finished room */S.objs=fxOn()?site.filter(o=>!(o.code==='OUTTREE'&&here.some(h=>pointInPoly(o.x,o.y,h)))):site;build3D(g,{wallH:0,ceil:st[gi].ceiling,lvI:gi,ftf:st[gi].ftf});g.traverse(m=>{m.raycast=()=>{};delete m.userData.id})}
    const seen=new Map();for(let i=gi;i<at;i++){const l=b.levels[i],r=st[i],k=l.unique?l:b.typical;let P=seen.get(k);S.objs=bldObjs(l);if(!P)seen.set(k,P=floorPlate());const out=P.filter(p=>cvLoops(p)[0].some(q=>!here.some(h=>pointInPoly(q[0],q[1],h)||h.some((a,n)=>segDist(q[0],q[1],a,h[(n+1)%h.length])<250))));if(!out.length)continue;
      const g=new T.Group();/* its top ends a little under the floor of a finished home, or a line of its glass lay on that floor */g.position.y=(r.ffl-drop-(fxOn()?60:0))*s;g.userData.below=l.id;group.add(g);const h=r.ceiling+r.void,fk=facadeAt(b,l)+(+l.fcol>0&&FAC_COLS[+l.fcol]?'#'+ +l.fcol:''),ops=doorOps(S.objs.filter(isOpening),r.ceiling);out.forEach(p=>{const sh=new T.Shape(p.map(q=>new T.Vector2(q[0]*s,-q[1]*s)));coreHoles(sh,[],p);const ge=new T.ExtrudeGeometry(sh,{depth:r.slab*s,bevelEnabled:false});ge.rotateX(-Math.PI/2);const m=new T.Mesh(ge,mat(isDark()?'#7d848b':'#b9bcbe'));m.position.y=h*s;m.receiveShadow=true;m.raycast=()=>{};g.add(m);
        cvLoops(p).forEach((q,n)=>facSkin(g,q,ops,0,h+r.slab,fk,cache,i===gi&&!n,S.objs,h))})}
  }finally{S.objs=keep}}
