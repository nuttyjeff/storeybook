/* ================= 3D furniture models =================
   Local frame: x across the width, z across the depth with the front (user side, clearance side) at +z, y up. Millimetres. */
const PAL={wood:'#7a4a2c',woodD:'#8a5a3a',blk:'#1c2126',fab:'#2b2f34',mesh:'#33383e',steel:'#aeb5bc',grey:'#8b939c',white:'#eef0ef',lam:'#e1e3e4',stone:'#cbc6bd',felt:'#5f6b78',sofa:'#6b7480',glass:'#9fc4d8',red:'#b83a2e',screen:'#0e1114'};
/* the roof's plant and M&E (condensers, AHUs, etc.), sitting on the roof slab at baseY (mm) */
function roofItems(){return(S.bld&&Array.isArray(S.bld.roofFit))?S.bld.roofFit:[]}
function buildRoofFit(group,baseY,K){const{THREE,mat,s,dark}=K,accent=cssColor('--accent');
  /* walls and rooms drawn on the roof (a plant room, a screen) stand on it as plain walls, as high as they say or as a floor's ceiling; doors in them are not cut out */
  roofItems().forEach(o=>{const room=o.t==='room';if(!(room&&!o.nowall||o.t==='wall'&&!o.site)||!o.pts||o.pts.length<2||!visible(o))return;const q=room?o.pts:wallPathPts(o),P0=room||o.closed?q.concat([q[0]]):q,H=(room?0:+o.h)||(+S.bld.ceiling||2800),t=(room?0:+o.th)||P.wall||150,g=new THREE.Group(),m=mat(o.t==='wall'&&o.col||(dark?'#56626f':'#e9ecef'));if(!K.sub)g.userData.id=o.id;group.add(g);
    for(let i=0;i<P0.length-1;i++){const a=P0[i],c=P0[i+1],L=Math.hypot(c[0]-a[0],c[1]-a[1]);if(L<1)continue;const w=new THREE.Mesh(new THREE.BoxGeometry((L+t)*s,H*s,t*s),m);w.position.set((a[0]+c[0])/2*s,(baseY+H/2)*s,(a[1]+c[1])/2*s);w.rotation.y=-Math.atan2(c[1]-a[1],c[0]-a[0]);w.castShadow=true;w.receiveShadow=true;g.add(w)}});
  if(LY('site'))pvModel(group,roofItems().filter(visible),K,{id:!K.sub,sub:K.sub,up:1,y:baseY,ways:roofItems()});
  roofItems().forEach(o=>{if(o.t!=='item'||!visible(o))return;const g=new THREE.Group();g.position.set(o.x*s,baseY*s,o.y*s);g.rotation.y=-(o.r||0)*Math.PI/180;if(!K.sub)g.userData.id=o.id;group.add(g);
    try{furnitureModel(o,g,{THREE,mat,s,dark,accent});mergeItemGroup(g,THREE)}catch(e){}})}
/* the ground-level site (fence, road, gates, trees) drawn at depth gY, so the perimeter is visible from a roof several storeys up */
function buildRoofSite(group,gY,K){const{THREE,mat,s,dark}=K,b=S.bld;if(!b||!LY('site'))return;const accent=cssColor('--accent');
  const site=(b.cores||[]).filter(isSite),gates=site.filter(g=>g.t==='item'&&g.shape==='gate'&&visible(g));
  pvModel(group,site.filter(visible),K,{y:gY,ways:site});
  site.forEach(o=>{if(!visible(o)||isPaving(o))return;
    if(o.t==='item'){const g=new THREE.Group();g.position.set(o.x*s,gY*s,o.y*s);g.rotation.y=-(o.r||0)*Math.PI/180;group.add(g);try{furnitureModel(o,g,{THREE,mat,s,dark,accent});mergeItemGroup(g,THREE)}catch(e){}return}
    if(!o.pts||o.pts.length<2)return;const Pp=wallPathPts(o).slice();if(o.closed)Pp.push(Pp[0]);
    const put=(geo,m,x,y,z,ry)=>{const me=new THREE.Mesh(geo,m);me.position.set(x*s,(y+gY)*s,z*s);if(ry)me.rotation.y=ry;me.receiveShadow=true;me.castShadow=o.site==='fence';group.add(me)};
    if(o.site==='road'&&grndRoad(group,o,site,K,gY)||o.site==='fence'&&grndFence(group,o,site,K,gY))return;if(o.site==='boundary'){const bm=mat(o.col||'#2e8b57');spBnd3D(o,(L,w,x,z,ry)=>put(new THREE.BoxGeometry(L*s,30*s,w*s),bm,x,16,z,ry));return}
    if(o.site==='road'){const wd=o.th||6000,asp=mat(o.col||(dark?'#3a3f45':'#5b6168'));
      for(let i=0;i<Pp.length-1;i++){const a=Pp[i],bp=Pp[i+1],L=Math.hypot(bp[0]-a[0],bp[1]-a[1]);if(L<1)continue;const ry=-Math.atan2(bp[1]-a[1],bp[0]-a[0]);put(new THREE.BoxGeometry(L*s,25*s,wd*s),asp,(a[0]+bp[0])/2,2.5,(a[1]+bp[1])/2,ry)}return}
    const H=+o.h||2400,post=mat(o.col||(dark?'#5a6a5a':'#3f5545')),mesh=mat(o.col||(dark?'#6f8a77':'#4d6b57'),{transparent:true,opacity:0.45,side:THREE.DoubleSide});
    const F=fencePath(o),Fp=F.P;for(let i=0;i<Fp.length-1;i++){const a=Fp[i],bp=Fp[i+1],L=Math.hypot(bp[0]-a[0],bp[1]-a[1]);if(L<1)continue;const ux=(bp[0]-a[0])/L,uy=(bp[1]-a[1])/L,ry=-Math.atan2(uy,ux);
      const gaps=[];gates.forEach(g=>{const dx=g.x-a[0],dy=g.y-a[1],along=dx*ux+dy*uy,perp=Math.abs(-dx*uy+dy*ux),an=(g.r||0)*Math.PI/180,par=Math.abs(Math.cos(an)*ux+Math.sin(an)*uy);if(perp<(o.th||150)/2+(g.d||200)+300&&par>0.88&&along>-g.w/2&&along<L+g.w/2)gaps.push([Math.max(0,along-g.w/2),Math.min(L,along+g.w/2)])});
      gaps.sort((p,q)=>p[0]-q[0]);const spans=[];let cur=0;gaps.forEach(gp=>{if(gp[0]>cur+1)spans.push([cur,gp[0]]);cur=Math.max(cur,gp[1])});if(cur<L-1)spans.push([cur,L]);if(!gaps.length){spans.length=0;spans.push([0,L])}
      spans.forEach(([s0,s1])=>{const sl=s1-s0;if(sl<1)return;const mx=(s0+s1)/2,cx=a[0]+ux*mx,cz=a[1]+uy*mx,n=Math.max(1,Math.ceil(sl/2500));
        for(let k=0;k<=n;k++){const t=s0+k*sl/n;if(fencePost(F,i,t,L))put(new THREE.BoxGeometry(80*s,H*s,80*s),post,a[0]+ux*t,H/2,a[1]+uy*t,ry)}
        put(new THREE.BoxGeometry(sl*s,60*s,50*s),post,cx,H-30,cz,ry);put(new THREE.BoxGeometry(sl*s,50*s,50*s),post,cx,120,cz,ry);
        put(new THREE.PlaneGeometry(sl*s,(H-180)*s),mesh,cx,(H+60)/2,cz,ry)})}});
}
/* walking on the roof: the top floor drops below, the roof slab, parapet and stair housing take its place */
function buildRoofWalk(group,K){const{THREE}=T3,{s,mat,dark}=K,b=S.bld,li=b.levels.indexOf(bldLevel(S)),st=levelStack(b)[li],F=st.ftf;
  group.children.forEach(ch=>{ch.position.y-=(ch.userData.ground?F+Math.max(0,st.ffl||0):F)*s});
  T3.cols=[];const conc=mat(dark?'#6f767d':'#c9ccc8'),wm=mat(dark?'#56626f':'#e9ecef'),/* the roof as the Building view shows it (460). Where it has no parapet, its edge still stops the walker (480-walk-edge.js) */par=roofParapet(b),rt=roofOf(b),cache=T3.facCache=T3.facCache||{};
  const ups=S.objs.filter(o=>isCore(o)&&o.shape==='stair'&&coreUp(b,o,li));
  floorPlate().forEach(poly=>{const sh=new THREE.Shape(poly.map(p=>new THREE.Vector2(p[0]*s,-p[1]*s)));coreHoles(sh,ups,poly);const geo=new THREE.ExtrudeGeometry(sh,{depth:(st.slab||300)*s,bevelEnabled:false});geo.rotateX(-Math.PI/2);const m=new THREE.Mesh(geo,conc);m.position.y=(30-(st.slab||300))*s;m.receiveShadow=true;group.add(m);
    if(par>0)poly.forEach((a,k)=>{const c=poly[(k+1)%poly.length],L=Math.hypot(c[0]-a[0],c[1]-a[1]);if(L<1)return;const pm=new THREE.Mesh(new THREE.BoxGeometry((L+200)*s,par*s,200*s),conc);pm.position.set((a[0]+c[0])/2*s,par/2*s,(a[1]+c[1])/2*s);pm.rotation.y=-Math.atan2(c[1]-a[1],c[0]-a[0]);pm.castShadow=true;pm.receiveShadow=true;group.add(pm);T3.cols.push({a,b:c,t:200})});
    const sheet=(q,d,top,m)=>{const g=new THREE.Shape(q.map(p=>new THREE.Vector2(p[0]*s,-p[1]*s)));coreHoles(g,ups,q);const e=new THREE.ExtrudeGeometry(g,{depth:d*s,bevelEnabled:false});e.rotateX(-Math.PI/2);const x=new THREE.Mesh(e,m);x.position.y=(top-d)*s;x.receiveShadow=true;group.add(x)};
    if(rt==='green')sheet(polyOut(poly,-350),30,50,facMat('green',cache));else if(rt==='eaves')sheet(polyOut(poly,eaveOutOf(b)),220,34,mat(eaveCol(b)||(dark?'#7f868d':'#aab0b5')));
    else if(rt==='flat0')poly.forEach((a,k)=>{const c=poly[(k+1)%poly.length],L=Math.hypot(c[0]-a[0],c[1]-a[1]);if(L<1)return;const e=new THREE.Mesh(new THREE.BoxGeometry((L+140)*s,90*s,140*s),facMat('roofmetal',cache));e.position.set((a[0]+c[0])/2*s,75*s,(a[1]+c[1])/2*s);e.rotation.y=-Math.atan2(c[1]-a[1],c[0]-a[0]);group.add(e)})});
  /* stair housing: three walls and a roof, open on the side you step out of */
  ups.forEach(o=>{const hw=o.w/2,hd=o.d/2,t=150,H=2700,g=new THREE.Group();g.position.set(o.x*s,0,o.y*s);g.rotation.y=-(o.r||0)*Math.PI/180;
    const bx=(x0,z0,x1,z1,y0,y1,m)=>{const me=new THREE.Mesh(new THREE.BoxGeometry((x1-x0)*s,(y1-y0)*s,(z1-z0)*s),m);me.position.set((x0+x1)/2*s,(y0+y1)/2*s,(z0+z1)/2*s);me.castShadow=true;me.receiveShadow=true;g.add(me)};
    bx(-hw-t,-hd-t,hw+t,-hd,-F,H,wm);bx(-hw-t,-hd,-hw,hd,-F,H,wm);bx(hw,-hd,hw+t,hd,-F,H,wm);bx(-hw-t,-hd-t,hw+t,hd,H,H+200,conc);group.add(g);
    const G=stairGeo(o,F);[rectP(-hw-t,-hd-t,hw+t,-hd),rectP(-hw-t,-hd,-hw,hd),rectP(hw,-hd,hw+t,hd),rectP(-hw,-hd,G.g0/2,hd),rectP(-hw,-hd,hw,-hd+G.Ld)].forEach(r=>T3.cols.push({poly:toW(o,r)}))});
  if(li>groundI(b))buildRoofSite(group,30-(st.ffl+F),{THREE,mat,s,dark});
  buildRoofFit(group,30,{THREE,mat,s,dark})}
/* big plans: thousands of items mean tens of thousands of draw calls, and the frame rate goes with the number of calls, not the number of triangles.
   Above BATCH_MIN meshes, the furniture that is not selected is drawn as one mesh per material. Each item keeps its own meshes, hidden, so a click
   still finds the item and its painted face; a selected item is left out and drawn on its own, so it can be dragged and highlighted as before.
   Doors, lifts and cameras keep their own meshes too (they move or are hidden on their own). */
const BATCH_MIN=4000,BATCH_VERTS=1500000;
function batchItems(group,THREE){T3.batched=0;/* a floor of furnished homes: 495-fit-c-view.js */if(T3.fxOn)return fxBatch(group,THREE);const by=new Map();let n=0;
  group.children.forEach(g=>{const id=g.userData.id;if(!g.isGroup||!id||!g.visible||sel.has(id)||T3.doorPiv[id]||T3.liftPiv[id])return;const o=byId(id);if(!o||o.t!=='item'||isOpening(o)||/^cctv/.test(o.shape||''))return;
    g.children.forEach(m=>{if(!m.isMesh||!m.visible||m.children.length||m.renderOrder||Array.isArray(m.material)||!m.material||m.material.transparent||!m.geometry||!m.geometry.attributes.position||!m.geometry.attributes.normal)return;n++;if(!by.has(m.material))by.set(m.material,[]);by.get(m.material).push([g,m])})});
  if(n<BATCH_MIN)return;const v=new THREE.Vector3(),M=new THREE.Matrix4(),nm=new THREE.Matrix3();
  by.forEach((all,material)=>{if(all.length<2)return;const hasUv=all.every(x=>x[1].geometry.attributes.uv);if(material.map&&!hasUv)return;
    /* in chunks, so one buffer never grows past what a phone will take */let i0=0;while(i0<all.length){let nv=0,ni=0,i1=i0;while(i1<all.length){const ge=all[i1][1].geometry,c=ge.attributes.position.count;if(i1>i0&&nv+c>BATCH_VERTS)break;nv+=c;ni+=ge.index?ge.index.count:c;i1++}
      const pos=new Float32Array(nv*3),nor=new Float32Array(nv*3),uv=hasUv?new Float32Array(nv*2):null,idx=nv>65535?new Uint32Array(ni):new Uint16Array(ni);let vo=0,io=0;
      for(let k=i0;k<i1;k++){const g=all[k][0],m=all[k][1];g.updateMatrix();m.updateMatrix();M.multiplyMatrices(g.matrix,m.matrix);nm.getNormalMatrix(M);const ge=m.geometry,Pa=ge.attributes.position,Na=ge.attributes.normal,Ua=ge.attributes.uv,c=Pa.count;
        for(let i=0;i<c;i++){v.fromBufferAttribute(Pa,i).applyMatrix4(M);pos[(vo+i)*3]=v.x;pos[(vo+i)*3+1]=v.y;pos[(vo+i)*3+2]=v.z;v.fromBufferAttribute(Na,i).applyMatrix3(nm).normalize();nor[(vo+i)*3]=v.x;nor[(vo+i)*3+1]=v.y;nor[(vo+i)*3+2]=v.z;if(uv){uv[(vo+i)*2]=Ua.getX(i);uv[(vo+i)*2+1]=Ua.getY(i)}}
        const cnt=ge.index?ge.index.count:c;if(ge.index){const ia=ge.index.array;for(let i=0;i<cnt;i++)idx[io+i]=ia[i]+vo}else{for(let i=0;i<cnt;i++)idx[io+i]=vo+i}vo+=c;io+=cnt;m.visible=false;m.userData.batched=true;T3.batched++}
      const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.BufferAttribute(pos,3));geo.setAttribute('normal',new THREE.BufferAttribute(nor,3));if(uv)geo.setAttribute('uv',new THREE.BufferAttribute(uv,2));geo.setIndex(new THREE.BufferAttribute(idx,1));
      const me=new THREE.Mesh(geo,material);me.castShadow=true;me.receiveShadow=true;me.userData.batch=true;/* clicks go to the item's own hidden meshes */me.raycast=()=>{};group.add(me);i0=i1}})}
/* fewer draw calls: the plain meshes of one item, grouped by material, become a single mesh per material.
   Each piece's face id survives as an index range, so painting one piece still works (see fidAt). */
function mergeItemGroup(g,THREE){const by=new Map();
  g.children.forEach(m=>{if(!m.isMesh||m.renderOrder||m.children.length||m.userData.moves||!m.geometry||!m.geometry.attributes.position||!m.geometry.attributes.normal||m.material.transparent)return;if(!by.has(m.material))by.set(m.material,[]);by.get(m.material).push(m)});
  by.forEach((list,material)=>{if(list.length<2)return;let nv=0,ni=0;const hasUv=list.every(m=>m.geometry.attributes.uv);
    list.forEach(m=>{const ge=m.geometry;nv+=ge.attributes.position.count;ni+=ge.index?ge.index.count:ge.attributes.position.count});
    const pos=new Float32Array(nv*3),nor=new Float32Array(nv*3),uv=hasUv?new Float32Array(nv*2):null,idx=nv>65535?new Uint32Array(ni):new Uint16Array(ni),ranges=[];let vo=0,io=0;const v=new THREE.Vector3(),nm=new THREE.Matrix3();
    list.forEach(m=>{m.updateMatrix();const ge=m.geometry,Pa=ge.attributes.position,Na=ge.attributes.normal,Ua=ge.attributes.uv,n=Pa.count;nm.getNormalMatrix(m.matrix);
      for(let i=0;i<n;i++){v.fromBufferAttribute(Pa,i).applyMatrix4(m.matrix);pos[(vo+i)*3]=v.x;pos[(vo+i)*3+1]=v.y;pos[(vo+i)*3+2]=v.z;v.fromBufferAttribute(Na,i).applyMatrix3(nm).normalize();nor[(vo+i)*3]=v.x;nor[(vo+i)*3+1]=v.y;nor[(vo+i)*3+2]=v.z;if(uv){uv[(vo+i)*2]=Ua.getX(i);uv[(vo+i)*2+1]=Ua.getY(i)}}
      const cnt=ge.index?ge.index.count:n;if(ge.index){for(let i=0;i<cnt;i++)idx[io+i]=ge.index.getX(i)+vo}else{for(let i=0;i<cnt;i++)idx[io+i]=vo+i}
      ranges.push({fid:m.userData.fid,start:io/3,count:cnt/3});vo+=n;io+=cnt});
    const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.BufferAttribute(pos,3));geo.setAttribute('normal',new THREE.BufferAttribute(nor,3));if(uv)geo.setAttribute('uv',new THREE.BufferAttribute(uv,2));geo.setIndex(new THREE.BufferAttribute(idx,1));
    const me=new THREE.Mesh(geo,material);me.castShadow=true;me.receiveShadow=true;me.userData.fid=ranges[0].fid;me.userData.fidRanges=ranges;if(list[0].userData.dev)me.userData.dev=list[0].userData.dev;
    list.forEach(m=>{g.remove(m);m.geometry.dispose()});g.add(me)})}
/* the face id under a raycast hit, for merged meshes */
function fidAt(obj,hit){const R=obj&&obj.userData.fidRanges;if(R&&hit&&hit.faceIndex!=null){const f=hit.faceIndex;for(const r of R)if(f>=r.start&&f<r.start+r.count)return r.fid}return obj?obj.userData.fid:null}
function furnitureModel(o,g,K){if(easeModel(o,g,K)||outModel(o,g,K))return;/* sanitary fittings and plant: 492-ease-models.js */
  const{THREE,mat,s,dark,accent}=K;
  /* every piece glows when the item is selected (sel3DApply) */const M=(c,opt)=>mat(c,Object.assign({},opt||{},{__hl:0.32}));
  const add=(geo,mm,x,y,z)=>{const me=new THREE.Mesh(geo,mm);me.position.set(x*s,y*s,z*s);me.castShadow=true;me.receiveShadow=true;g.add(me);return me};
  const box=(x0,z0,x1,z1,y0,y1,mm)=>add(new THREE.BoxGeometry(Math.max(1,x1-x0)*s,Math.max(1,y1-y0)*s,Math.max(1,z1-z0)*s),mm,(x0+x1)/2,(y0+y1)/2,(z0+z1)/2);
  const ext=(poly,y0,y1,mm)=>{const sh=new THREE.Shape(poly.map(p=>new THREE.Vector2(p[0]*s,-p[1]*s)));const geo=new THREE.ExtrudeGeometry(sh,{depth:Math.max(1,y1-y0)*s,bevelEnabled:false,curveSegments:24});geo.rotateX(-Math.PI/2);return add(geo,mm,0,y0,0)};
  const cyl=(r,y0,y1,x,z,mm,r2,seg)=>add(new THREE.CylinderGeometry(r*s,(r2==null?r:r2)*s,Math.max(1,y1-y0)*s,seg||24),mm,x||0,(y0+y1)/2,z||0);
  const sph=(r,x,y,z,mm)=>add(new THREE.SphereGeometry(r*s,14,10),mm,x,y,z);
  const rrect=(hw,hd,r)=>{r=Math.min(r,hw,hd);const p=[];[[hw-r,-hd+r,-Math.PI/2],[hw-r,hd-r,0],[-hw+r,hd-r,Math.PI/2],[-hw+r,-hd+r,Math.PI]].forEach(([cx,cy,a0])=>{for(let k=0;k<=5;k++){const t=a0+k/5*Math.PI/2;p.push([cx+Math.cos(t)*r,cy+Math.sin(t)*r])}});return p};
  const H=Math.max(30,o.h||750),w=o.w,d=o.d,hw=w/2,hd=d/2,shp=o.shape,nm=(o.name||'').toLowerCase(),code=(o.code||'').toUpperCase();
  /* a colour given to the piece (Paint, Details) is the colour of its top, timber or cloth; without one it looks as it always has */const wood=M(o.col||(dark?PAL.woodD:PAL.wood)),blk=M(PAL.blk),steel=M(PAL.steel,{metalness:0.5,roughness:0.4});
  const caster=(x,z)=>{add(new THREE.SphereGeometry(22*s,8,5),blk,x,24,z)};
  /* site items: trees, gates, barriers, parking, guardhouse */
  if(o.cat==='Site'){
    if(shp==='tree'){const leaf=M(dark?'#3f6b45':'#5f9a5c');if(H<1500){add(new THREE.SphereGeometry(1,16,12),leaf,0,H/2,0).scale.set(hw*s,H/2*s,hd*s);return}
      cyl(Math.max(60,Math.min(hw,hd)*0.05),0,H*0.5,0,0,M('#6b4f3a'),null,10);add(new THREE.SphereGeometry(1,18,14),leaf,0,H*0.66,0).scale.set(hw*s,H*0.34*s,hd*s);return}
    if(shp==='gate'){const st=M(dark?'#4a5560':'#39424b',{metalness:0.4,roughness:0.5});box(-hw,-hd,hw,hd,H-60,H,st);box(-hw,-hd,hw,hd,80,140,st);box(-hw,-hd,-hw+80,hd,0,H,st);box(hw-80,-hd,hw,hd,0,H,st);
      const n=Math.max(2,Math.round(w/150));for(let i=1;i<n;i++){const x=-hw+i*w/n;box(x-12,-12,x+12,12,80,H-60,st)}return}
    if(shp==='boom'){const pw=Math.min(400,w*0.1);box(-hw,-hd,-hw+pw,hd,0,H,M('#e9e6df'));const n=Math.max(2,Math.round((w-pw)/500));for(let i=0;i<n;i++){const x0=-hw+pw+i*(w-pw)/n;box(x0,-40,x0+(w-pw)/n,40,H-180,H-100,M(i%2?'#f4f4f0':'#d2402f'))}return}
    if(shp==='parking'){/* 16 mm over a floor that is drawn forward: from afar it has to be too, or only its shadow is left */const PO=bldView?{}:{polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-50},ln=M('#f2f2ee',bldView?{}:Object.assign({},PO,{polygonOffsetFactor:-4,polygonOffsetUnits:-60}));box(-hw,-hd,hw,hd,-10,16,M(dark?'#3a3f45':'#5b6168',PO));box(-hw,-hd,-hw+100,hd,16,22,ln);box(hw-100,-hd,hw,hd,16,22,ln);box(-hw,hd-100,hw,hd,16,22,ln);return}
    if(/guard/.test(nm)){if(landOn()&&shp==='rect'&&!o.col){grndGuard(o,g,K);return}box(-hw,-hd,hw,hd,0,H-250,M('#e8e4dc'));box(-hw-300,-hd-300,hw+300,hd+300,H-250,H,M('#5b6168'));box(-hw*0.75,hd-10,hw*0.75,hd+10,1000,H-600,M('#2c3e50',{metalness:0.3,roughness:0.2}));return}
    if(shp==='round'){cyl(hw,0,H,0,0,M('#c9ccd0'),null,16);cyl(hw,H-180,H-120,0,0,M('#e8b400'),null,16);return}}
  /* cabinet body with fronts (doors or drawers) drawn as panels with seams and handles */
  const cabinet=(y0,y1,body,front,fronts,handle)=>{box(-hw,-hd,hw,hd-18,y0,y1,body);
    fronts.forEach(f=>{box(f[0]+3,hd-18,f[1]-3,hd,f[2]+3,f[3]-3,front);if(handle!==false){const hx=f[4]!=null?f[4]:(f[0]+f[1])/2,hy=f[5]!=null?f[5]:f[3]-60;box(hx-(f[6]?8:60),hd,hx+(f[6]?8:60),hd+18,hy-(f[6]?80:8),hy+(f[6]?80:8),steel)}})};
  const isHA=/height.?adjustable|sit.?stand/.test(nm)||/^HA/.test(code);
  const isTable=['rect','round','L'].includes(shp)&&o.cat!=='Partition'&&(o.cat==='Workstation'||o.cat==='Meeting'||/table|desk/.test(nm))&&!/pod|booth|screen/.test(nm);

  /* ---------- tables: timber top, black frame ---------- */
  if(isTable&&shp==='rect'&&isHA){
    const top=25,cx=hw-Math.min(180,w*0.13),fz=Math.min(hd-20,330);
    ext(rrect(hw,hd,Math.min(45,w*0.05)),H-top,H,wood);
    [-1,1].forEach(sg=>{const x=sg*cx;box(x-35,-fz,x+35,fz,12,45,blk);[-fz+25,fz-25].forEach(z=>cyl(18,0,12,x,z,blk));
      box(x-42,-32,x+42,32,45,Math.min(H*0.5,560),blk);box(x-34,-25,x+34,25,Math.min(H*0.5,560),H-top-30,blk);box(x-25,-hd*0.8,x+25,hd*0.8,H-top-30,H-top,blk)});
    box(-cx,-15,cx,15,H-top-28,H-top-2,blk);box(hw-260,hd-12,hw-150,hd+14,H-top-22,H-top-4,blk);return}
  if(isTable&&shp==='round'){const top=30;ext(ellP(hw,hd,48),H-top,H,wood);cyl(38,60,H-top,0,0,blk);
    for(let i=0;i<4;i++){const a=i*Math.PI/2+Math.PI/4,L=Math.min(w,d)*0.34;const leg=new THREE.Mesh(new THREE.BoxGeometry(L*s,35*s,50*s),blk);leg.geometry.translate(L/2*s,0,0);leg.position.set(0,18*s,0);leg.rotation.y=-a;leg.castShadow=true;g.add(leg)}
    cyl(Math.min(w,d)*0.1,40,70,0,0,blk);return}
  if(isTable){
    const top=/coffee/.test(nm)?30:25;
    bodyLocal(o).forEach(p=>ext(p,H-top,H,wood));
    if(/cafe/.test(nm)){cyl(35,40,H-top,0,0,blk);box(-hw*0.75,-30,hw*0.75,30,0,30,blk);box(-30,-hd*0.75,30,hd*0.75,0,30,blk);return}
    bodyLocal(o).forEach(p=>{const b=bboxPts(p),i=40,l=50,fr=40;
      [[b.x0+i,b.y0+i],[b.x1-i-l,b.y0+i],[b.x0+i,b.y1-i-l],[b.x1-i-l,b.y1-i-l]].forEach(([x,z])=>box(x,z,x+l,z+l,0,H-top,blk));
      /* apron frame under the top */
      box(b.x0+i,b.y0+i,b.x1-i,b.y0+i+fr,H-top-60,H-top,blk);box(b.x0+i,b.y1-i-fr,b.x1-i,b.y1-i,H-top-60,H-top,blk);
      box(b.x0+i,b.y0+i,b.x0+i+fr,b.y1-i,H-top-60,H-top,blk);box(b.x1-i-fr,b.y0+i,b.x1-i,b.y1-i,H-top-60,H-top,blk);
      if((b.x1-b.x0)>2600&&/bench/.test(nm)){const x=(b.x0+b.x1)/2;box(x-25,b.y0+i,x+25,b.y0+i+l,0,H-top,blk);box(x-25,b.y1-i-l,x+25,b.y1-i,0,H-top,blk)}});
    if(/bench/.test(nm))box(-hw+60,-12,hw-60,12,H-top,H-top+380,M(PAL.felt));
    return}

  /* ---------- chairs ---------- */
  if(shp==='chair'&&(/pantry|cafe/.test(nm)||code==='CH-PAN')){
    const sh=450;[[-1,-1],[1,-1],[-1,1],[1,1]].forEach(([sx,sz])=>box(sx*(hw-40)-12,sz*(hd-45)-12,sx*(hw-40)+12,sz*(hd-45)+12,0,sh,blk));
    box(-hw+20,-hd+25,hw-20,hd-10,sh-20,sh+10,wood);[-1,1].forEach(sx=>box(sx*(hw-40)-12,-hd+33,sx*(hw-40)+12,-hd+57,sh,H-20,blk));
    box(-hw+30,-hd+30,hw-30,-hd+55,H-170,H,wood);return}
  if(shp==='chair'){
    /* office chair: five-star base on castors, gas lift, upholstered seat, mesh back, T-arms, headrest on executive chairs */
    const head=/exec/.test(nm)||code==='CH-EXEC';const R=Math.min(w,d)*0.46,seatY=470,fab=M(o.col||PAL.fab);
    for(let i=0;i<5;i++){const a=i*2*Math.PI/5-Math.PI/2;const leg=new THREE.Mesh(new THREE.BoxGeometry(R*s,26*s,44*s),blk);leg.geometry.translate(R/2*s,0,0);leg.position.set(0,62*s,0);leg.rotation.y=-a;leg.castShadow=true;g.add(leg);caster(Math.cos(a)*(R-18),Math.sin(a)*(R-18))}
    cyl(40,50,90,0,0,blk);cyl(22,90,seatY-60,0,0,steel);box(-70,-80,70,80,seatY-70,seatY-40,blk);
    const sw=Math.min(w*0.78,520),sd=Math.min(d*0.78,500);ext(rrect(sw/2,sd/2,60).map(p=>[p[0],p[1]+20]),seatY-40,seatY+25,fab);
    const backTop=H-(head?190:0),bh=Math.max(320,backTop-(seatY+90));
    box(-25,-sd/2-10,25,-sd/2+50,seatY-40,seatY+90,blk);
    const back=new THREE.Group();back.position.set(0,(seatY+90)*s,(-sd/2+5)*s);back.rotation.x=-0.13;g.add(back);
    const bw=sw*0.92;const panel=new THREE.Mesh(new THREE.BoxGeometry(bw*s,bh*s,22*s),o.col?M(carpShade(o.col,0.08)):M(PAL.mesh,{transparent:true,opacity:0.92}));panel.position.set(0,bh/2*s,0);panel.castShadow=true;back.add(panel);
    [[-bw/2,1],[bw/2,-1]].forEach(([x])=>{const f=new THREE.Mesh(new THREE.BoxGeometry(28*s,bh*s,32*s),blk);f.position.set(x*s,bh/2*s,0);f.castShadow=true;back.add(f)});
    const tf=new THREE.Mesh(new THREE.BoxGeometry(bw*s,28*s,32*s),blk);tf.position.set(0,bh*s,0);back.add(tf);
    const lum=new THREE.Mesh(new THREE.BoxGeometry(bw*0.7*s,60*s,30*s),blk);lum.position.set(0,bh*0.28*s,12*s);back.add(lum);
    if(head){const post=new THREE.Mesh(new THREE.BoxGeometry(40*s,120*s,20*s),blk);post.position.set(0,(bh+50)*s,-6*s);back.add(post);
      const hr=new THREE.Mesh(new THREE.BoxGeometry(bw*0.62*s,130*s,45*s),fab);hr.position.set(0,(bh+150)*s,0);hr.castShadow=true;back.add(hr)}
    if(hasArms(o)){const ax=sw/2+25;[-1,1].forEach(sg=>{box(sg*ax-14,-30,sg*ax+14,10,seatY-30,seatY+190,blk);box(sg*ax-38,-sd*0.35,sg*ax+38,sd*0.32,seatY+190,seatY+220,fab)})}
    return}
  if(shp==='round'&&o.cat==='Seating'){cyl(hw,H-55,H,0,0,M(PAL.fab));cyl(24,70,H-55,0,0,steel);add(new THREE.TorusGeometry(hw*0.7*s,10*s,8,32),steel,0,300,0).rotation.x=Math.PI/2;cyl(hw*0.8,0,25,0,0,blk);return}

  /* ---------- lounge ---------- */
  if(shp==='sofa'){const fb=M(o.col||PAL.sofa),ar=Math.min(w*0.12,180),seat=430;
    [[-1,-1],[1,-1],[-1,1],[1,1]].forEach(([sx,sz])=>box(sx*(hw-50)-15,sz*(hd-50)-15,sx*(hw-50)+15,sz*(hd-50)+15,0,90,blk));
    box(-hw,-hd,hw,hd,90,seat-90,fb);const n=Math.max(1,Math.round((w-2*ar)/650));const cw=(w-2*ar)/n;
    for(let i=0;i<n;i++)box(-hw+ar+i*cw+6,-hd+d*0.25,-hw+ar+(i+1)*cw-6,hd-10,seat-90,seat,fb);
    box(-hw,-hd,hw,-hd+d*0.24,90,H,fb);box(-hw,-hd,-hw+ar,hd,90,600,fb);box(hw-ar,-hd,hw,hd,90,600,fb);return}
  if(/pod|booth/.test(nm)){const fe=M(PAL.felt),gl=M(PAL.glass,{transparent:true,opacity:0.28,roughness:0.1});const t=50;
    box(-hw,-hd,hw,hd,0,40,blk);box(-hw,-hd,hw,-hd+t,40,H-60,fe);box(-hw,-hd,-hw+t,hd,40,H-60,fe);box(hw-t,-hd,hw,hd,40,H-60,fe);box(-hw,-hd,hw,hd,H-60,H,fe);
    box(-hw+t,hd-12,hw-t,hd,40,H-60,gl);box(hw*0.55-15,hd,hw*0.55+15,hd+30,1000,1150,steel);
    if(w>1500){box(-hw*0.5,-hd*0.25,hw*0.5,hd*0.25,700,725,wood);box(-hw*0.5+60,-25,-hw*0.5+100,25,40,700,blk);box(hw*0.5-100,-25,hw*0.5-60,25,40,700,blk);
      [-1,1].forEach(sz=>box(-hw*0.55,sz*hd*0.62-120,hw*0.55,sz*hd*0.62+120,40,450,fe))}
    else{box(-hw+t,-hd+t,hw-t,-hd+t+300,1000,1025,wood);box(-hw*0.35,-hd*0.1,hw*0.35,hd*0.3,40,560,fe)}
    const light=box(-hw*0.3,-hd*0.3,hw*0.3,hd*0.3,H-75,H-60,M('#fff8e6',{emissive:'#fff1c9',emissiveIntensity:0.6}));return}

  /* ---------- storage ---------- */
  if(code==='PED'||/pedestal/.test(nm)){const b=M(PAL.lam);cabinet(60,H,b,b,[[-hw,hw,H-140,H],[-hw,hw,H-330,H-140],[-hw,hw,60,H-330]]);[[-1,-1],[1,-1],[-1,1],[1,1]].forEach(([sx,sz])=>caster(sx*(hw-50),sz*(hd-60)));return}
  if(/locker/.test(nm)){const b=M(PAL.lam),f=M('#c9ced3');box(-hw,-hd,hw,hd,0,80,blk);const n=Math.max(1,Math.round(w/300));const cw=w/n;
    cabinet(80,H,b,f,Array.from({length:n},(_,i)=>[-hw+i*cw,-hw+(i+1)*cw,80,H,-hw+(i+1)*cw-40,H*0.55,true]));
    for(let i=0;i<n;i++)for(let k=0;k<4;k++)box(-hw+i*cw+cw*0.3,hd,-hw+i*cw+cw*0.7,hd+4,H-120-k*25,H-110-k*25,blk);return}
  if(/bookshelf/.test(nm)){const b=wood;box(-hw,-hd,-hw+20,hd,0,H,b);box(hw-20,-hd,hw,hd,0,H,b);box(-hw,-hd,hw,-hd+10,0,H,b);const n=Math.max(3,Math.round(H/360));for(let i=0;i<=n;i++){const y=i*(H-20)/n;box(-hw+20,-hd+10,hw-20,hd,y,y+20,b)}return}
  if(/mobile shelving/.test(nm)){const ep=M('#7f8b97'),sh=M(PAL.lam);const n=Math.max(2,Math.round(d/480)),cd=d/n;
    box(-hw,-hd,hw,hd,0,30,steel);
    for(let i=0;i<n;i++){const z0=-hd+i*cd+10,z1=-hd+(i+1)*cd-10;box(-hw,z0,-hw+30,z1,30,H,ep);box(hw-30,z0,hw,z1,30,H,ep);
      for(let k=0;k<6;k++){const y=60+k*(H-120)/5;box(-hw+30,z0+20,hw-30,z1-20,y,y+18,sh)}
      const wh=add(new THREE.TorusGeometry(90*s,10*s,8,24),steel,hw+40,1100,(z0+z1)/2);wh.rotation.y=Math.PI/2;cyl(15,1090,1110,hw+20,(z0+z1)/2,steel)}return}
  if(/credenza/.test(nm)){const b=wood;[[-1,-1],[1,-1],[-1,1],[1,1]].forEach(([sx,sz])=>box(sx*(hw-40)-15,sz*(hd-40)-15,sx*(hw-40)+15,sz*(hd-40)+15,0,150,blk));
    const n=Math.max(2,Math.round(w/400)),cw=w/n;cabinet(150,H,b,b,Array.from({length:n},(_,i)=>[-hw+i*cw,-hw+(i+1)*cw,150,H,i%2?-hw+i*cw+40:-hw+(i+1)*cw-40,H-120,true]));return}
  if(/filing/.test(nm)){const b=M(PAL.lam);box(-hw,-hd,hw,hd,0,60,blk);const n=Math.max(2,Math.round((H-60)/330)),dh=(H-60)/n;cabinet(60,H,b,b,Array.from({length:n},(_,i)=>[-hw,hw,60+i*dh,60+(i+1)*dh]));return}
  if(/cabinet/.test(nm)&&o.cat==='Storage'){const b=M(PAL.lam);box(-hw,-hd,hw,hd,0,60,blk);cabinet(60,H,b,b,[[-hw,0,60,H,-40,H*0.55,true],[0,hw,60,H,40,H*0.55,true]]);return}

  /* ---------- pantry ---------- */
  const counter=(top2)=>{const base=M(PAL.white),top=M(PAL.stone);box(-hw+10,-hd+10,hw-10,hd-60,0,100,blk);
    const n=Math.max(1,Math.round(w/600)),cw=w/n;cabinet(100,H-35,base,base,Array.from({length:n},(_,i)=>[-hw+i*cw,-hw+(i+1)*cw,100,H-35,-hw+(i+0.5)*cw,H-110]));box(-hw,-hd,hw,hd+20,H-35,H,top);if(top2)box(-hw,-hd-280,hw,-hd,H-35,H,top)};
  if(code.startsWith('PC')||/pantry counter/.test(nm)){counter();return}
  if(/island/.test(nm)){counter(false);box(-hw,-hd-250,hw,hd,H-35,H,M(PAL.stone));return}
  if(/sink/.test(nm)){counter();box(-w*0.3,-d*0.25,w*0.3,d*0.25,H-2,H+2,M('#5d666e'));cyl(14,H,H+260,0,-d*0.32,steel);box(-14,-d*0.32,14,-d*0.08,H+240,H+262,steel);return}
  if(/fridge/.test(nm)){const ss=M('#c3c8cc',{metalness:0.4,roughness:0.35});box(-hw,-hd,hw,hd-15,0,H,ss);box(-hw+4,hd-15,hw-4,hd,H*0.68+3,H-4,ss);box(-hw+4,hd-15,hw-4,hd,40,H*0.68-3,ss);
    [[H*0.68+40,H-60],[H*0.68-400,H*0.68-40]].forEach(([y0,y1])=>box(hw-70,hd,hw-50,hd+30,y0,y1,steel));box(-hw,-hd,hw,hd,0,40,blk);return}
  if(/water dispenser/.test(nm)){box(-hw,-hd,hw,hd,0,H-260,M(PAL.white));box(-hw*0.6,hd-5,hw*0.6,hd+2,H-560,H-380,M('#d9dde0'));cyl(12,H-470,H-430,-60,hd+15,blk);cyl(12,H-470,H-430,60,hd+15,M(PAL.red));
    cyl(Math.min(w,d)*0.38,H-260,H,0,0,M('#4f8fc0',{transparent:true,opacity:0.55}),Math.min(w,d)*0.38,28);return}
  if(/vending/.test(nm)){box(-hw,-hd,hw,hd-15,0,H,blk);box(-hw+40,hd-15,hw*0.4,hd,200,H-120,M('#22364a',{transparent:true,opacity:0.75,roughness:0.1}));
    for(let k=0;k<5;k++){const y=320+k*(H-500)/5;box(-hw+60,hd-200,hw*0.4-20,hd-20,y,y+12,steel)}box(hw*0.5,hd-15,hw-40,hd+4,H*0.55,H*0.75,M('#2d3238'));box(hw*0.55,hd-15,hw-60,hd+4,120,260,M('#0b0d0f'));return}
  if(/recycl|bin/.test(nm)){const n=3,cw=w/n,lids=['#2d6fb8','#3c9a53','#3b4148'];for(let i=0;i<n;i++){const x0=-hw+i*cw+8,x1=-hw+(i+1)*cw-8;box(x0,-hd,x1,hd,0,H-40,M('#9aa3ab'));box(x0-4,-hd-4,x1+4,hd+4,H-40,H,M(lids[i]));box(x0+cw*0.25,hd-30,x1-cw*0.25,hd+5,H-25,H+2,blk)}return}

  /* ---------- IT ---------- */
  if(shp==='rack'){
    /* grey body, white doors front and back; split doors when the swing is half the width */
    const body=M(PAL.grey),door=M(PAL.white),y0=/wall.?mount/.test(nm)?1500:0;
    box(-hw,-hd+20,hw,hd-20,y0+(y0?0:60),y0+H,body);if(!y0)box(-hw+20,-hd+40,hw-20,hd-40,0,60,blk);
    const doors=(zf,sg,leaf)=>{const split=leaf>0&&leaf<=w/2+1;const panels=split?[[-hw+3,-1.5],[1.5,hw-3]]:[[-hw+3,hw-3]];
      panels.forEach(([x0,x1])=>{box(x0,zf-20*(sg>0?1:0),x1,zf+20*(sg>0?0:-1)*-1,y0+(y0?15:75),y0+H-15,door);
        for(let k=0;k<10;k++){const yy=y0+H*0.15+k*(H*0.7/10);box(x0+30,sg>0?zf:zf-3,x1-30,sg>0?zf+3:zf,yy,yy+(H*0.7/10)*0.45,M('#d3d7da'))}
        const hx=split?(x0<0?x1-40:x0+40):x1-45;box(hx-10,sg>0?zf:zf-25,hx+10,sg>0?zf+25:zf,y0+H*0.48,y0+H*0.6,M(PAL.blk))})};
    if(o.cf>0)doors(hd,1,o.cf);else box(-hw,hd-20,hw,hd,y0,y0+H,body);
    if(o.cb>0)doors(-hd,-1,o.cb);else box(-hw,-hd,hw,-hd+20,y0,y0+H,body);
    box(-hw,-hd,hw,hd,y0+H-12,y0+H,M('#7a828b'));return}
  if(/precision air/.test(nm)){const b=M('#e6e7e3');box(-hw,-hd,hw,hd,0,H,b);for(let i=0;i<3;i++){const x0=-hw+20+i*(w-40)/3;box(x0+10,hd,x0+(w-40)/3-10,hd+6,120,H*0.55,M('#cfd2cf'));for(let k=0;k<12;k++)box(x0+30,hd+6,x0+(w-40)/3-30,hd+9,160+k*((H*0.55-200)/12),168+k*((H*0.55-200)/12),M('#9aa0a4'))}
    box(-hw+40,hd,-hw+260,hd+5,H-320,H-140,M('#20262c'));return}
  if(/cylinder/.test(nm)){const r=Math.min(w,d)/2*0.9;cyl(r,0,H-r,0,0,M(PAL.red),r,28);add(new THREE.SphereGeometry(r*s,24,12,0,Math.PI*2,0,Math.PI/2),M(PAL.red),0,H-r,0);cyl(30,H-10,H+70,0,0,steel);box(-60,-12,60,12,H+40,H+60,steel);return}

  /* ---------- equipment ---------- */
  if(/printer|mfd/.test(nm)||code==='MFD'){const b=M('#dcdfe2'),dk=M('#4a5058');box(-hw,-hd,hw,hd,0,80,blk);
    for(let k=0;k<3;k++)box(-hw+8,hd-6,hw-8,hd+4,90+k*170,240+k*170,b);box(-hw,-hd,hw,hd-6,80,H-260,b);
    box(-hw,-hd,hw,hd,H-260,H-200,dk);box(-hw+10,-hd+10,hw-10,hd-10,H-200,H-60,b);box(-hw+10,-hd+10,hw-10,hd-10,H-60,H,M('#c4c8cc'));
    const p=box(hw-230,hd-30,hw-20,hd+80,H-90,H-70,M('#20262c'));p.rotation.x=0.4;return}
  if(/shredder/.test(nm)){box(-hw,-hd,hw,hd,0,H-120,blk);box(-hw,-hd,hw,hd,H-120,H,M('#2f353b'));box(-hw*0.6,-8,hw*0.6,8,H,H+2,M('#0b0d0f'));box(-hw+30,hd,hw-30,hd+4,80,H-180,M('#2a3036'));return}
  if(/whiteboard/.test(nm)){const al=steel;[-1,1].forEach(sg=>{const x=sg*(hw-60);box(x-20,-hd,x+20,hd,40,80,blk);caster(x,-hd+40);caster(x,hd-40);box(x-18,-18,x+18,18,80,H,al)});
    box(-hw+40,-12,hw-40,12,H-1250,H-30,M('#fbfbf9'));box(-hw+30,-18,hw-30,18,H-30,H-10,al);box(-hw+30,-18,hw-30,18,H-1270,H-1250,al);box(-hw*0.5,12,hw*0.5,70,H-1270,H-1250,al);return}
  if(/display|tv/.test(nm)){const sw=Math.min(w-20,1680),sh=Math.min(980,H*0.5);[-1,1].forEach(sg=>{const x=sg*Math.min(260,hw*0.3);box(x-25,-hd,x+25,hd,40,80,blk);caster(x,-hd+40);caster(x,hd-40);box(x-30,-30,x+30,30,80,H-sh*0.5,blk)});
    box(-sw/2,-40,sw/2,30,H-sh,H,blk);box(-sw/2+15,30,sw/2-15,34,H-sh+15,H-15,M(PAL.screen,{roughness:0.15,metalness:0.2}));box(-120,-80,120,-40,H-sh*0.75,H-sh*0.45,blk);return}
  if(/plant/.test(nm)){const r=Math.min(w,d)/2;cyl(r*0.72,0,420,0,0,M(dark?'#4a4f55':'#3b4046'),r*0.58,24);cyl(r*0.66,400,430,0,0,M('#5b4636'));const lf=M(dark?'#5d8d4c':'#5f9150');
    const fy=H-(430+(H-430)*0.55+120+r*0.75);[[0,0,1],[0.35,0.2,0.75],[-0.3,0.25,0.8],[0.1,-0.35,0.7]].forEach(([dx,dz,k])=>sph(r*0.75*k,dx*r,430+(H-430)*0.55+k*120+fy,dz*r,lf));cyl(15,420,700,0,0,M('#6b4f3a'));return}

  /* ---------- partitions ---------- */
  if(o.cat==='Partition'){const fab=M('#7c8996'),al=steel;const y0=o.nests?730:0,y1=y0+H;
    box(-hw,-hd,hw,hd,y0+(o.nests?0:60),y1,fab);box(-hw,-hd-3,-hw+20,hd+3,y0,y1,al);box(hw-20,-hd-3,hw,hd+3,y0,y1,al);box(-hw,-hd-3,hw,hd+3,y1-15,y1,al);
    if(!o.nests)[-1,1].forEach(sg=>box(sg*(hw-150)-20,-200,sg*(hw-150)+20,200,0,40,al));else[-1,1].forEach(sg=>box(sg*(hw-200)-15,-25,sg*(hw-200)+15,25,y0-60,y0,al));return}

  /* ---------- anything else: the outline extruded, with a darker plinth ---------- */
  const col=cssColor('--c-'+(CATS[o.cat]||'custom'));
  if(shp==='poly'&&o.pts){ext(o.pts,0,H,M(col));return}
  bodyLocal(o).forEach(p=>{ext(p,40,H,M(col));ext(p,0,40,blk)});
}

/* the building's floor outline, used for every area the app reports (construction floor area, URA GFA, the Floors panel) and for the 3D slab,
   facade skins and roofs. It is the walls' outside faces: rooms and walls (each wall a box that runs half its thickness past its ends, as
   drawn in 3D), the doors, windows and columns that stand in them, with openings up to the door-gap setting (at most 2.4 m) sealed,
   and whatever they enclose.
   Each outline is closed, has no repeated point, and runs with a positive polyArea (clockwise on the plan, y down). Cached by geometry. */
const PLATES=new Map(),PLATE_MAX=192;let PLATE_HOW='';
function floorPlate(){
  const rooms0=S.objs.filter(o=>o.t==='room'&&visible(o)),/* courts open to the sky are cut out at the end (471-curves.js) */courts=rooms0.filter(o=>o.court&&o.pts),rooms=courts.length?rooms0.filter(o=>!o.court):rooms0,walls=S.objs.filter(o=>o.t==='wall'&&!o.site&&visible(o)),doors=S.objs.filter(o=>isOpening(o)||isCol(o));
  if(!rooms.length&&!walls.length)return[];
  const gap=Math.min(1200,((P.det&&P.det.gap)||1850)/2);
  const key=JSON.stringify([rooms.map(r=>[r.pts,r.nowall?1:0]),walls.map(w=>[w.pts,w.th,w.bulge||0,w.closed?1:0,w.spline?1:0]),doors.map(d=>[d.x,d.y,d.w,d.d,d.r,d.shape,d.a]),P.wall,gap].concat(courts.length?[courts.map(r=>r.pts)]:[]));
  /* least recently used goes first, so a tall building (one outline per floor) does not empty the cache on every build */
  const hit=PLATES.get(key);if(hit){PLATES.delete(key);PLATES.set(key,hit);PLATE_HOW=hit.how;return hit}
  let polys=null;try{polys=plateExact(rooms,walls,doors,gap)}catch(e){polys=null}
  if(polys)polys.how='exact';else{try{polys=plateUnion(rooms,walls,gap)}catch(e){polys=null}if(polys)polys.how='union'}if(!polys){polys=platePieces(rooms,walls,doors,gap)||plateGrid(rooms,walls,doors,gap);polys.how='grid'}if(courts.length){const h=polys.how;polys=plateCourts(polys,courts);polys.how=h}
  PLATE_HOW=polys.how;if(PLATES.size>=PLATE_MAX)PLATES.delete(PLATES.keys().next().value);PLATES.set(key,polys);return polys;
}
/* a site of many blocks: things farther apart than the outline can close belong to different pieces, and each piece is worked out by itself. A block that is the same on another floor, or at another
   height, is then known already: of a floor with nine blocks where one differs, one is worked out again. Only for floors of many rooms, so that a small plan keeps the outline it had */
const PLATE_PART=new Map(),PLATE_ROOMS=300;
function platePieces(rooms,walls,doors,gap){if(rooms.length<PLATE_ROOMS)return null;const far=gap+400,I=[...rooms.map(o=>({o,k:0,b:bboxPts(o.pts)})),...walls.map(o=>({o,k:1,b:bboxPts(o.pts),g:1})),...doors.map(o=>{const r=Math.hypot(+o.w||0,+o.d||0)/2;return{o,k:2,b:{x0:o.x-r,y0:o.y-r,x1:o.x+r,y1:o.y+r}}})];if(walls.some(w=>w.spline||w.bulge)||I.some(q=>!isFinite(q.b.x0+q.b.y0+q.b.x1+q.b.y1)))return null;
  /* things nearer than that are of one piece: each is looked up in the cells round it */const up=I.map((_,i)=>i),root=i=>{while(up[i]!==i)i=up[i]=up[up[i]];return i},C=4000,cell=new Map();I.forEach((q,i)=>{const b=q.b;for(let x=Math.floor((b.x0-far)/C);x<=Math.floor((b.x1+far)/C);x++)for(let y=Math.floor((b.y0-far)/C);y<=Math.floor((b.y1+far)/C);y++){const k=x+','+y,L=cell.get(k);if(!L){cell.set(k,[i]);continue}L.forEach(j=>{const a=I[j].b;if(a.x0<=b.x1+far&&a.x1>=b.x0-far&&a.y0<=b.y1+far&&a.y1>=b.y0-far)up[root(i)]=root(j)});L.push(i)}});
  const M=new Map();I.forEach((q,i)=>{const r=root(i);if(!M.has(r))M.set(r,{L:[]});M.get(r).L.push(q)});const G=[...M.values()];
  if(G.length<2)return null;const out=[];G.forEach(g=>{const of=k=>g.L.filter(q=>q.k===k).map(q=>q.o),R=of(0),W=of(1),D=of(2);if(!R.length&&!W.length)return;const key=JSON.stringify([R.map(r=>[r.pts,r.nowall?1:0]),W.map(w=>[w.pts,w.th,w.closed?1:0]),D.map(d=>[d.x,d.y,d.w,d.d,d.r,d.shape,d.a]),P.wall,gap]);let p=PLATE_PART.get(key);
    if(p)PLATE_PART.delete(key);else{try{p=plateExact(R,W,D,gap)}catch(e){p=null}if(!p)try{p=plateUnion(R,W,gap)}catch(e){p=null}if(!p)p=plateGrid(R,W,D,gap)}if(PLATE_PART.size>=120)PLATE_PART.delete(PLATE_PART.keys().next().value);PLATE_PART.set(key,p);out.push(...p)});return out.length?out:null}
/* Exact outline for plans whose walls, rooms and openings are all square to the axes (most plans). Everything is kept as rectangles on
   grids whose lines are the plan's own coordinates, so no length is rounded:
     M  = rooms, their walls, free walls, doors and columns            (grid of the faces)
     A  = M grown by the seal distance R (a square, so square corners stay square)
     OUT= the part of the plan outside A that the edge of the plan reaches
     plate = what OUT grown back by R does not cover                   (the closing of M: gaps up to 2R sealed, enclosed space filled)
   Returns null (the caller uses plateGrid) for curved or sloping walls and rooms, a round or turned column or door that sticks out of
   the walls, or a plan too big for its grids. */
function plateExact(rooms,walls,doors,R){
  const EPS=1e-6,flat=v=>Math.abs(v)<EPS,E=[];
  /* everything is a list of vertical edges [x,y0,y1,sign]; summed left to right they count how many shapes cover each cell */
  const rect=(x0,y0,x1,y1,to)=>{if(x1-x0<EPS||y1-y0<EPS)return;to.push([x0,y0,y1,1],[x1,y0,y1,-1])};
  const band=(a,b,h)=>{if(Math.hypot(b[0]-a[0],b[1]-a[1])<1)return true;if(!flat(a[0]-b[0])&&!flat(a[1]-b[1]))return false;
    rect(Math.min(a[0],b[0])-h,Math.min(a[1],b[1])-h,Math.max(a[0],b[0])+h,Math.max(a[1],b[1])+h,E);return true};
  for(const r of rooms){const p=r.pts;if(!p||p.length<3)continue;const sg=polyArea(p)>0?1:-1;
    for(let i=0;i<p.length;i++){const a=p[i],b=p[(i+1)%p.length];if(flat(a[1]-b[1]))continue;if(!flat(a[0]-b[0]))return null;
      E.push([a[0],Math.min(a[1],b[1]),Math.max(a[1],b[1]),(b[1]>a[1]?-1:1)*sg])}
    if(!r.nowall){const h=(P.wall||100)/2;for(let i=0;i<p.length;i++)if(!band(p[i],p[(i+1)%p.length],h))return null}}
  for(const w of walls){if(w.spline)return null;const h=(w.th||100)/2;for(const[a,b,i]of rawSegs(w)){if(segBulge(w,i)||!band(a,b,h))return null}}
  if(!E.length)return null;
  const axis=a=>{a.sort((p,q)=>p-q);const o=[];for(const v of a)if(!o.length||v-o[o.length-1]>EPS)o.push(v);return o};
  const at=(A,v)=>{let lo=0,hi=A.length-1;while(lo<hi){const m=(lo+hi)>>1;if(A[m]<v-EPS)lo=m+1;else hi=m}return lo};
  /* cells covered by the edges in L, on the grid X x Y (both include every edge's coordinates) */
  const raster=(L,X,Y)=>{const NX=X.length-1,NY=Y.length-1,D=new Int32Array(NX*NY);
    for(const[x,y0,y1,s]of L){const i=at(X,x);if(i>=NX)continue;const j0=at(Y,y0),j1=at(Y,y1);D[j0*NX+i]+=s;if(j1<NY)D[j1*NX+i]-=s}
    for(let j=1;j<NY;j++)for(let i=0,k=j*NX;i<NX;i++,k++)D[k]+=D[k-NX];
    const C=new Uint8Array(NX*NY);for(let j=0;j<NY;j++){let v=0;for(let i=0,k=j*NX;i<NX;i++,k++){v+=D[k];C[k]=v>0?1:0}}return C};
  /* a plan with thousands of faces that line up with nothing could make these grids too big for a phone: then the grid method */
  const grid=(L,pad)=>{const xs=[],ys=[];for(const e of L){xs.push(e[0]);ys.push(e[1],e[2])}const X=axis(xs),Y=axis(ys);
    if(pad){X.unshift(X[0]-pad);X.push(X[X.length-1]+pad);Y.unshift(Y[0]-pad);Y.push(Y[Y.length-1]+pad)}if((X.length-1)*(Y.length-1)>5e6)throw new Error('too many cells');return{X,Y,C:raster(L,X,Y)}};
  /* the set's cells as rectangles (runs along each row, joined with the identical run in the row above), grown by g */
  const grow=({X,Y,C},want,g)=>{const NX=X.length-1,NY=Y.length-1,out=[];let open=new Map();
    const close=r=>rect(X[r[0]]-g,Y[r[2]]-g,X[r[1]]+g,Y[r[3]]+g,out);
    for(let j=0;j<NY;j++){const now=new Map();for(let i=0;i<NX;){if(C[j*NX+i]!==want){i++;continue}let i1=i;while(i1<NX&&C[j*NX+i1]===want)i1++;
        const k=i*(NX+1)+i1,r=open.get(k);if(r){r[3]=j+1;open.delete(k);now.set(k,r)}else now.set(k,[i,i1,j,j+1]);i=i1}
      open.forEach(close);open=now}
    open.forEach(close);return out};
  /* doors, windows and columns count where they stand in or against a room or wall (an opening fills its gap in the wall); one left standing
     on its own, such as the windows of a room that was deleted, does not make floor. A round or turned one that sticks out of the walls
     cannot be kept square, so the grid method takes the plan */
  let G0=grid(E,0);const cover=(B,g)=>{const X=G0.X,Y=G0.Y,NX=X.length-1,NY=Y.length-1,cell=v=>{let i=at(X,v);if(X[i]>v)i--;return i},row=v=>{let j=at(Y,v);if(Y[j]>v)j--;return j};
    const i0=Math.max(0,cell(B.x0-g)),i1=Math.min(NX-1,cell(B.x1+g)),j0=Math.max(0,row(B.y0-g)),j1=Math.min(NY-1,row(B.y1+g));let any=false,all=B.x0-g>=X[0]&&B.x1+g<=X[NX]&&B.y0-g>=Y[0]&&B.y1+g<=Y[NY];
    for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){if(X[i+1]<=B.x0-g||X[i]>=B.x1+g||Y[j+1]<=B.y0-g||Y[j]>=B.y1+g)continue;if(G0.C[j*NX+i])any=true;else all=false}return{any,all}};
  const n0=E.length;
  for(const d of doors)for(const q of bodyLocal(d).map(p=>toW(d,p))){const B=bboxPts(q);if(!cover(B,EPS*10).any)continue;
    if(q.length===4&&q.every((a,i)=>{const b=q[(i+1)%4];return flat(a[0]-b[0])||flat(a[1]-b[1])}))rect(B.x0,B.y0,B.x1,B.y1,E);else if(!cover(B,-EPS*10).all)return null}
  if(E.length>n0)G0=grid(E,0);
  const A=grid(grow(G0,1,R),R+1000),NX1=A.X.length-1,NY1=A.Y.length-1;
  /* outside: flood from the edge of the plan through cells A does not cover */
  const out=new Uint8Array(NX1*NY1),st=[];const push=k=>{if(out[k]||A.C[k])return;out[k]=1;st.push(k)};
  for(let i=0;i<NX1;i++){push(i);push((NY1-1)*NX1+i)}for(let j=0;j<NY1;j++){push(j*NX1);push(j*NX1+NX1-1)}
  while(st.length){const k=st.pop(),i=k%NX1,j=(k/NX1)|0;if(i>0)push(k-1);if(i<NX1-1)push(k+1);if(j>0)push(k-NX1);if(j<NY1-1)push(k+NX1)}
  const G2=grid(grow({X:A.X,Y:A.Y,C:out},1,R),0),X=G2.X,Y=G2.Y,NX=X.length-1,NY=Y.length-1,N=NX*NY,plate=G2.C.map(v=>v?0:1);
  const lab=new Int32Array(N),polys=[];let id=0;
  for(let k0=0;k0<N;k0++){if(!plate[k0]||lab[k0])continue;id++;const cells=[];st.push(k0);lab[k0]=id;let area=0;
    while(st.length){const k=st.pop();cells.push(k);const i=k%NX,j=(k/NX)|0;area+=(X[i+1]-X[i])*(Y[j+1]-Y[j]);
      if(i>0&&plate[k-1]&&!lab[k-1]){lab[k-1]=id;st.push(k-1)}if(i<NX-1&&plate[k+1]&&!lab[k+1]){lab[k+1]=id;st.push(k+1)}
      if(j>0&&plate[k-NX]&&!lab[k-NX]){lab[k-NX]=id;st.push(k-NX)}if(j<NY-1&&plate[k+NX]&&!lab[k+NX]){lab[k+NX]=id;st.push(k+NX)}}
    if(area<0.5e6)continue;
    const loop=traceCells(cells,lab,id,NX,NY);if(loop)polys.push(loop.map(([i,j])=>[X[i],Y[j]]))}
  return polys}
/* the outer boundary of one labelled piece of a grid, as grid corners [i,j] with the piece on the right (y down), corners only.
   Where two cells of the piece touch only at a corner the walk turns into the piece, so no corner is visited twice */
function traceCells(cells,lab,id,NX,NY){const VW=NX+1,E=new Map(),deg=new Map();
  const add=(x0,y0,x1,y1)=>{const kk=y0*VW+x0;let a=E.get(kk);if(!a){a=[];E.set(kk,a)}a.push(y1*VW+x1);deg.set(kk,a.length)};
  for(const k of cells){const i=k%NX,j=(k/NX)|0;if(j===0||lab[k-NX]!==id)add(i,j,i+1,j);if(i===NX-1||lab[k+1]!==id)add(i+1,j,i+1,j+1);if(j===NY-1||lab[k+NX]!==id)add(i+1,j+1,i,j+1);if(i===0||lab[k-1]!==id)add(i,j+1,i,j)}
  let best=null,bestA=0;
  while(E.size){let start=null;for(const[kk,a]of E)if(deg.get(kk)===1){start=kk;break}if(start==null)start=E.keys().next().value;
    const loop=[];let cur=start,prev=-1,guard=0;
    do{loop.push(cur);const arr=E.get(cur);if(!arr)break;let pick=0;
      if(arr.length>1&&prev>=0){const di=cur%VW-prev%VW,dj=((cur/VW)|0)-((prev/VW)|0);let bs=-9;arr.forEach((nx,q)=>{const ei=nx%VW-cur%VW,ej=((nx/VW)|0)-((cur/VW)|0),sc=2*(ei*-dj+ej*di)+(ei*di+ej*dj);if(sc>bs){bs=sc;pick=q}})}
      const nx=arr.splice(pick,1)[0];if(!arr.length)E.delete(cur);prev=cur;cur=nx}while(cur!==start&&guard++<1e7);
    /* corners only: a point stays where the walk turns */
    const n=loop.length,pts=[];for(let q=0;q<n;q++){const a=loop[(q+n-1)%n],b=loop[q],c=loop[(q+1)%n];
      const d1=[b%VW-a%VW,((b/VW)|0)-((a/VW)|0)],d2=[c%VW-b%VW,((c/VW)|0)-((b/VW)|0)];if(d1[0]!==d2[0]||d1[1]!==d2[1])pts.push([b%VW,(b/VW)|0])}
    if(pts.length<3)continue;const A=Math.abs(polyArea(pts));if(A>bestA){bestA=A;best=pts}}
  return best}
/* the grid method, for curved or sloping walls: rooms, walls and doors are painted on a grid, openings up to the door-gap setting are sealed,
   the outside is flood-filled, and what is left is traced back into polygons. Lengths are good to about one cell (100 mm, more on a very
   large plan). The grid is laid on whole cells from the origin, and straight walls are painted as boxes, so square plans on 100 mm come out exact */
function plateGrid(rooms,walls,doors,gap){
  const pts=[];rooms.forEach(r=>pts.push(...r.pts));walls.forEach(w=>pts.push(...wallPathPts(w)));const B=bboxPts(pts);
  let c=100;const pad=gap+400;const ar=(B.x1-B.x0+2*pad)*(B.y1-B.y0+2*pad);if(ar/(c*c)>2.5e6)c=Math.ceil(Math.sqrt(ar/2.5e6));
  const gx0=Math.floor((B.x0-pad)/c)*c,gy0=Math.floor((B.y0-pad)/c)*c,GW=Math.ceil((B.x1+pad-gx0)/c)+1,GH=Math.ceil((B.y1+pad-gy0)/c)+1,N=GW*GH;const bar=new Uint8Array(N);
  const cx=i=>gx0+(i+0.5)*c,cy=j=>gy0+(j+0.5)*c;
  const fillPoly=poly=>{/* only the rows it can reach */const b=bboxPts(poly),ja=Math.max(0,Math.floor((b.y0-gy0)/c)-2),jb=Math.min(GH-1,Math.ceil((b.y1-gy0)/c)+2);for(let j=ja;j<=jb;j++){const y=cy(j),xs=[];for(let i=0,k=poly.length-1;i<poly.length;k=i++){const a=poly[i],b=poly[k];if((a[1]>y)!==(b[1]>y))xs.push(a[0]+(y-a[1])*(b[0]-a[0])/(b[1]-a[1]))}xs.sort((p,q)=>p-q);
    for(let t=0;t+1<xs.length;t+=2){const i0=Math.max(0,Math.ceil((xs[t]-gx0)/c-0.5)),i1=Math.min(GW-1,Math.floor((xs[t+1]-gx0)/c-0.5));for(let i=i0;i<=i1;i++)bar[j*GW+i]=1}}};
  const line=(a,b,r)=>{r=Math.max(r,c*0.75);const i0=Math.max(0,Math.floor((Math.min(a[0],b[0])-r-gx0)/c)),i1=Math.min(GW-1,Math.ceil((Math.max(a[0],b[0])+r-gx0)/c)),j0=Math.max(0,Math.floor((Math.min(a[1],b[1])-r-gy0)/c)),j1=Math.min(GH-1,Math.ceil((Math.max(a[1],b[1])+r-gy0)/c));
    /* well inside or well outside is told without the root; what is near the edge is measured as ever */const vx=b[0]-a[0],vy=b[1]-a[1],L2=vx*vx+vy*vy,in2=r*r*0.9999,out2=r*r*1.0001;for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){const px=cx(i)-a[0],py=cy(j)-a[1];let t=L2?(px*vx+py*vy)/L2:0;t=t<0?0:t>1?1:t;const ex=px-t*vx,ey=py-t*vy,d2=ex*ex+ey*ey;if(d2<in2||d2<=out2&&segDist(cx(i),cy(j),a,b)<=r)bar[j*GW+i]=1}};
  /* a straight wall as the box it is drawn as in 3D: half its thickness past each end */
  const box=(a,b,r)=>{const L=Math.hypot(b[0]-a[0],b[1]-a[1]);if(L<1||r<c*0.75)return line(a,b,r);const ux=(b[0]-a[0])/L*r,uy=(b[1]-a[1])/L*r;
    fillPoly([[a[0]-ux-uy,a[1]-uy+ux],[b[0]+ux-uy,b[1]+uy+ux],[b[0]+ux+uy,b[1]+uy-ux],[a[0]-ux+uy,a[1]-uy-ux]])};
  rooms.forEach(r=>{fillPoly(r.pts);if(!r.nowall)r.pts.forEach((p,i)=>box(p,r.pts[(i+1)%r.pts.length],(P.wall||100)/2))});
  walls.forEach(w=>{if(w.spline)return wallSegs(w).forEach(([a,b])=>line(a,b,(w.th||100)/2));rawSegs(w).forEach(([a,b,i])=>{if(segBulge(w,i)){const q=arcPoints(a,b,segBulge(w,i));for(let k=0;k+1<q.length;k++)line(q[k],q[k+1],(w.th||100)/2)}else box(a,b,(w.th||100)/2)})});
  doors.forEach(d=>bodyLocal(d).forEach(p=>fillPoly(toW(d,p))));
  /* chamfer distance (in cells) from a set of seed cells */
  const dist=A=>{const D=new Float32Array(N),W1=GW-1;for(let k=0;k<N;k++)D[k]=A[k]===1?0:1e9;let t=0;/* nothing is nearer than 0, so a seed is passed over */
    for(let j=0,k=0;j<GH;j++)for(let i=0;i<GW;i++,k++){let v=D[k];if(v===0)continue;if(i>0&&(t=D[k-1]+1)<v)v=t;if(j>0){if((t=D[k-GW]+1)<v)v=t;if(i>0&&(t=D[k-GW-1]+1.414)<v)v=t;if(i<W1&&(t=D[k-GW+1]+1.414)<v)v=t}D[k]=v}
    for(let j=GH-1,k=N-1;j>=0;j--)for(let i=W1;i>=0;i--,k--){let v=D[k];if(v===0)continue;if(i<W1&&(t=D[k+1]+1)<v)v=t;if(j<GH-1){if((t=D[k+GW]+1)<v)v=t;if(i<W1&&(t=D[k+GW+1]+1.414)<v)v=t;if(i>0&&(t=D[k+GW-1]+1.414)<v)v=t}D[k]=v}return D};
  const R=gap/c,D1=dist(bar);
  const out=new Uint8Array(N),st=[];const push=k=>{if(out[k]||D1[k]<=R)return;out[k]=1;st.push(k)};
  for(let i=0;i<GW;i++){push(i);push((GH-1)*GW+i)}for(let j=0;j<GH;j++){push(j*GW);push(j*GW+GW-1)}
  while(st.length){const k=st.pop(),i=k%GW,j=(k/GW)|0;if(i>0)push(k-1);if(i<GW-1)push(k+1);if(j>0)push(k-GW);if(j<GH-1)push(k+GW)}
  const D2=dist(out);const plate=new Uint8Array(N);for(let k=0;k<N;k++)plate[k]=(bar[k]||D2[k]>R+0.5)?1:0;
  /* trace the outline of each piece of floor */
  const lab=new Int32Array(N);const polys=[];let id=0;
  for(let k0=0;k0<N;k0++){if(!plate[k0]||lab[k0])continue;id++;const cells=[];st.push(k0);lab[k0]=id;
    while(st.length){const k=st.pop();cells.push(k);const i=k%GW,j=(k/GW)|0;let q;if(i+1<GW&&plate[q=k+1]&&!lab[q]){lab[q]=id;st.push(q)}if(i>0&&plate[q=k-1]&&!lab[q]){lab[q]=id;st.push(q)}if(j+1<GH&&plate[q=k+GW]&&!lab[q]){lab[q]=id;st.push(q)}if(j>0&&plate[q=k-GW]&&!lab[q]){lab[q]=id;st.push(q)}}
    if(cells.length*c*c<0.5e6)continue;
    const best=traceCells(cells,lab,id,GW,GH);
    if(best)polys.push(simplifyClosed(best,1.1).map(p=>[gx0+p[0]*c,gy0+p[1]*c]));
  }
  return polys;
}
function frame3D(kind){const{camera,controls}=T3;camera.rotation.order='XYZ';const[cx,cz]=T3.center,sp=T3.span,cy=T3.cy||0;controls.target.set(cx,cy,cz);
  /* as near as shows the whole plan, floor to wall top, clear of the panels (491-ease-frame.js) */const eye=kind!=='top'&&frameEye(),d=eye?frameFit(...eye):frameFit(kind==='top'?[0,1,0.0001]:bldView?[viewSide()[0],0.75,viewSide()[1]]:[0.5,0.62,0.8]);
  camera.near=Math.max(0.01,Math.min(sp,d)/2000);camera.far=Math.max(sp*30,d*6);camera.updateProjectionMatrix();controls.update();bxFramed(kind)}
function set3D(on){if(on)walkPickOff();
  if(on&&!is3D&&!d3Ok(bldView||roofMode?'bld':'floor',()=>set3D(true)))return;
  if(!on&&WALK.on)walkStop(true);if(!on)bldView=false;if(on&&roofMode)bldView=true;
  if(on&&!T3&&!threeHere()){toast('Loading 3D…');ensureThree().then(()=>set3D(on),e=>threeNo(e,()=>set3D(on)));return}
  if(on){try{if(!T3)init3D()}catch(e){toast('3D view is not available: '+e.message);return}}
  is3D=on;$('#main').classList.toggle('mode3d',on);if(typeof mbarSync==='function')setTimeout(mbarSync,0);{const vb=$('#b-view');if(vb){vb.textContent=on?'2D plan':'3D view';vb.title=(on?'Back to the 2D plan':'Switch to 3D')+' (Tab)'}}$('#v2d').classList.toggle('on',!on);$('#v3d').classList.toggle('on',on&&!bldView);$('#vbld').classList.toggle('on',on&&bldView);$('#main').classList.toggle('bldmode',on&&bldView);$('#v3').hidden=!on;if(!(on&&bldView))bldLabels(null);
  if(on){if(tool!=='select'&&tool!=='place'&&tool!=='paint'&&tool!=='walltype')setTool('select');closePops();size3D();const sg=sig3D();if(T3.sig3d!==sg||!T3.group||!T3.group.children.length){T3.framed=false;build3D()}else{/* the same scene: put back the Building view's floor labels (taken off when the view closed), and show a selection made in 2D */if(bldView&&T3.bldPick)bldLabels(T3.bldPick);sel3DApply()}if(!T3.raf)T3.loop()}else render();
  sectionBar();sunBar();d3Sync();bxKeyDraw();suScenesBar();
  updateHint();
}
$('#v2d').addEventListener('click',()=>setView('2d'));$('#b-view').addEventListener('click',()=>{if(WALK.on)walkStop();if(bldView)return setView('2d');set3D(!is3D)});$('#v3d').addEventListener('click',()=>setView('3d'));$('#vbld').addEventListener('click',()=>{if(BV.campus){BV.campus=false;const c=$('#v3-campus');if(c)c.checked=false;if(bldView&&is3D){T3.framed=false;build3D();campSync();return}}setView('bld');campSync()});
/* Campus: every open plan is a building on one site. The button shows once two plans are open; buildings that were never set out on the
   site are put side by side first, so they do not start on top of each other (Jeff, 1 Dec 2026) */
/* the campus is of the plans on show; from inside a block of a site there is none */const campAny=()=>planTabs().length>1&&!(curTab&&curTab.inSite);
function campusAutoPlace(){if(!campAny())return;const R=campusRows(),bx=r=>{const b=r.box||{x0:0,y0:0,x1:20000,y1:20000},st=siteOf(r.t===curTab?S:r.t.S);return{x0:st.x+b.x0,y0:st.y+b.y0,x1:st.x+b.x1,y1:st.y+b.y1}},
    placed=r=>!!(r.t===curTab?S.site:r.t.S&&r.t.S.site),hit=(a,b)=>a.x0<b.x1&&a.x1>b.x0&&a.y0<b.y1&&a.y1>b.y0;
  /* only a building that was never placed and sits on top of another is moved: to the right of everything else, 20 m clear */
  R.filter(r=>!placed(r)).forEach(r=>{const me=bx(r),others=R.filter(o=>o!==r).map(bx);if(!others.some(o=>hit(me,o)))return;const b=r.box||{x0:0,y0:0,x1:20000,y1:20000},x=Math.max(...others.map(o=>o.x1))+20000;campusSet(r.t,q=>{q.x=Math.round(x-b.x0);q.r=0})})}
function campSync(){const b=$('#vcamp');if(!b)return;/* on a phone the bar has no room for it (it would wrap and shrink the view): Campus is in More there */b.hidden=!campAny()||PHONE();b.style.display=b.hidden?'none':'';if(!campAny()&&BV.campus){BV.campus=false;const c=$('#v3-campus');if(c)c.checked=false;/* the last other building has gone: draw and frame the one left */if(is3D&&bldView&&T3)try{T3.framed=false;build3D()}catch(e){}}const on=is3D&&bldView&&BV.campus&&campAny();b.classList.toggle('on',on);if(is3D&&bldView)$('#vbld').classList.toggle('on',!on)}
$('#vcamp').addEventListener('click',()=>{if(!campAny())return;try{campusAutoPlace()}catch(e){console.warn(e)}BV.campus=true;const c=$('#v3-campus');if(c)c.checked=true;if(!(is3D&&bldView))setView('bld');else{T3.framed=false;build3D()}campSync()});
['v2d','v3d','b-walk'].forEach(id=>{const e=$('#'+id);if(e)e.addEventListener('click',()=>setTimeout(campSync,0))});addEventListener('resize',()=>{try{campSync()}catch(e){}});
/* the selection is kept through Building view (it picks floors, not objects) and is still there when you come back */
function setView(v){walkPickOff();if(v!=='2d'&&!d3Ok(v==='bld'||roofMode?'bld':'floor',()=>setView(v)))return;if(WALK.on)walkStop(true);
  if(v==='2d')return set3D(false);const was=bldView;bldView=v==='bld';if(bldView&&tool!=='select')setTool('select');if(is3D&&was===bldView)return;if(is3D){$('#v3d').classList.toggle('on',!bldView);$('#vbld').classList.toggle('on',bldView);$('#main').classList.toggle('bldmode',bldView);if(!bldView)bldLabels(null);T3.framed=false;build3D();updateHint();sectionBar();suScenesBar();return}set3D(true)}
