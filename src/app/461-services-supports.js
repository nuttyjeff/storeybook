/* ================= services: supports and joints, in 3D only ================= */
/* Owner, 21 Dec 2026, with a photo of a car-park ceiling: threaded hanger rods come down from the slab, band clamps hold the pipes, the duct has a
   flange at each joint. "do what you got to do to make it more realistic".

   In the 3D view (not the Building view) each service run gets:
     hanger rods     from the slab soffit down to the run, at a regular spacing and near each end (so near every bend). A round pipe hangs on one rod
                     through a band clamp round the pipe; a duct, cable tray or trunking sits on a bearer (a trapeze) under it with a rod each side
     flanges         round a duct (supply, return, exhaust) at every joint between its lengths
     couplings       round a pipe at every joint between its lengths
   DRAWING VALUES, NOT RULES. The spacings and sizes below are chosen for the look of the 3D view. They are not support spacings or fixing sizes from any
   standard or code, nothing here checks that a run is supported, and they are not services: they are never in the plan, the clash check or the headroom
   check. The Tags option "Supports and joints" (under Services) turns them off.
   They are built as a few merged solids per floor (one per material), so a large floor stays fast; a click goes through them to the run behind. */
const SVC_SUP={pipe:2000,duct:2400,near:300,flange:1200,coupling:6000,rod:5,clamp:8,bearer:40,col:'#9aa1a8',dark:'#6f777f'};
const SVC_DUCTS=['sa','ra','ea'];
/* places along a span from s0 to s1: one near each end, the rest no further apart than gap; a short span gets one in its middle */
function svcSupAt(s0,s1,gap,near){const L=s1-s0;if(L<150)return[];if(L<=2*near+50)return[(s0+s1)/2];const a=s0+near,b=s1-near,n=Math.max(1,Math.ceil((b-a)/gap)),out=[];for(let i=0;i<=n;i++)out.push(a+(b-a)*i/n);return out}
/* geometry merged per material: put(key, colour, template geometry, matrix) for every part, then build adds one mesh per key */
function svcSupMerge(THREE){const by=new Map();return{put(k,col,geo,m,opt){let e=by.get(k);if(!e)by.set(k,e={col,opt,list:[]});e.list.push([geo,m.clone()])},
  build(group,M){by.forEach(e=>{let n=0;e.list.forEach(([g])=>{n+=g.attributes.position.count});const pos=new Float32Array(n*3),nor=new Float32Array(n*3),v=new THREE.Vector3(),nm=new THREE.Matrix3();let o=0;
    e.list.forEach(([g,m])=>{nm.getNormalMatrix(m);const P=g.attributes.position,N=g.attributes.normal;for(let i=0;i<P.count;i++){v.fromBufferAttribute(P,i).applyMatrix4(m);pos[(o+i)*3]=v.x;pos[(o+i)*3+1]=v.y;pos[(o+i)*3+2]=v.z;
      v.fromBufferAttribute(N,i).applyMatrix3(nm).normalize();nor[(o+i)*3]=v.x;nor[(o+i)*3+1]=v.y;nor[(o+i)*3+2]=v.z}o+=P.count});
    const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.BufferAttribute(pos,3));geo.setAttribute('normal',new THREE.BufferAttribute(nor,3));geo.computeBoundingSphere();
    const me=new THREE.Mesh(geo,M(e.col,e.opt));me.userData.svc='sup';/* clicks go through to the run */me.raycast=()=>{};group.add(me)})}}}
/* the supports and joints of every run shown on this floor (svcDatum holds the floor's ceiling and soffit while the 3D view is built) */
function svcSupports(group,K,ceil,J){const{THREE,s}=K,sof=svcSoffit(),R=SVC_SUP,mg=svcSupMerge(THREE),u1=()=>new THREE.Matrix4(),
    /* templates, one unit size each, scaled per part: no new geometry per part */
    T={rod:new THREE.CylinderGeometry(1,1,1,4,1,true).toNonIndexed(),box:new THREE.BoxGeometry(1,1,1).toNonIndexed(),cyl:new THREE.CylinderGeometry(1,1,1,10,1,true).toNonIndexed()};
  let n=0;const pv=new THREE.Vector3(),q=new THREE.Quaternion(),q2=new THREE.Quaternion(),sc=new THREE.Vector3(),Y=new THREE.Vector3(0,1,0),Z=new THREE.Vector3(0,0,1);
  /* a part at plan x, y and height z, turned to the run (ang), with the template first turned by pre (a quaternion) and sized sx, sy, sz in its own axes */
  const at=(x,y,z,ang,sx,sy,sz,pre)=>{q.setFromAxisAngle(Y,-ang);if(pre)q.multiply(pre);return u1().compose(pv.set(x*s,z*s,y*s),q,sc.set(sx*s,sy*s,sz*s))};
  const ALONG=new THREE.Quaternion().setFromAxisAngle(Z,Math.PI/2);
  /* a rod: vertical, from z0 up to z1 (mm above the floor) at plan x, y */
  const rod=(x,y,z0,z1)=>{if(z1-z0<5)return;mg.put('rod',R.col,T.rod,at(x,y,(z0+z1)/2,0,R.rod,z1-z0,R.rod));/* the plate it is fixed to the slab with */mg.put('bearer',R.dark,T.box,at(x,y,z1-4,0,70,8,70));n++};
  /* a hanger moves along its run to where its rods clear the other services; where there is no such place near, it is left out */const clear=svcRodClear(ceil,J);
  S.objs.forEach(o=>{if(!svcPiece(o)||!visible(o))return;const sys=o.sys,round=!!SVC_SYS[sys].round,w=Math.max(20,+o.w||150),h=Math.max(20,+o.h||100),a=o.pts[0],b=o.pts[1],L=Math.hypot(b[0]-a[0],b[1]-a[1]);if(L<1)return;
    const ux=(b[0]-a[0])/L,uy=(b[1]-a[1])/L,ang=Math.atan2(uy,ux),s0=Math.max(0,-(J.ends.get(o.id+':0')||0)),s1=L-Math.max(0,-(J.ends.get(o.id+':1')||0)),lv=t=>svcLvAt(o,t,ceil),col=svcClr(o,K.dark),po=svcPaintOpt(sys,svc3DIds.has(o.id)),hw=w/2+R.bearer*1.5;
    const P=d=>[a[0]+ux*d,a[1]+uy*d];
    svcSupAt(s0,s1,round?R.pipe:R.duct,R.near).forEach(d0=>{const d=svcNear(d0,s0,s1,840,d=>{const[x,y]=P(d),v=lv(d/L);return round?clear(x,y,v.top+R.clamp,o.id):[-1,1].every(k=>clear(x-uy*hw*k,y+ux*hw*k,v.bot-R.bearer,o.id))});if(d==null)return;const[x,y]=P(d),v=lv(d/L);
      if(round){/* a band clamp round the pipe and one rod from its top to the soffit */const r=w/2+R.clamp;mg.put('clamp',R.dark,T.cyl,at(x,y,(v.bot+v.top)/2,ang,r,30,r,ALONG));rod(x,y,v.top+R.clamp,sof)}
      else{/* a bearer under it, a rod each side */const nx=-uy,ny=ux;mg.put('bearer',R.dark,T.box,at(x,y,v.bot-R.bearer/2,ang,R.bearer,R.bearer,w+R.bearer*4));[-1,1].forEach(k=>rod(x+nx*hw*k,y+ny*hw*k,v.bot-R.bearer,sof))}});
    /* joints between lengths: a flange round a duct, a coupling round a pipe */
    if(SVC_DUCTS.includes(sys)){const LV=svcLevel(o,ceil),tilt=LV.dz?new THREE.Quaternion().setFromAxisAngle(Z,Math.atan2(LV.e[1].bot-LV.e[0].bot,L)):null;
      for(let d=s0+R.flange;d<s1-100;d+=R.flange){const[x,y]=P(d),v=lv(d/L);mg.put('fl|'+col,col,T.box,at(x,y,(v.bot+v.top)/2,ang,30,h+50,w+50,tilt),po);n++}}
    else if(round){for(let d=s0+R.coupling;d<s1-100;d+=R.coupling){const[x,y]=P(d),v=lv(d/L);mg.put('cp|'+col,col,T.cyl,at(x,y,(v.bot+v.top)/2,ang,w/2+6,w*0.9,w/2+6,ALONG),po);n++}}});
  /* a hanger at the middle of each fitting at a turn (a bend on plan), where the run is held on its curve */
  J.bends.forEach(bd=>{if(!bd.fit||!svcShown(bd.sys))return;const P=bd.fit.path,c=P[Math.floor(P.length/2)];if(clear(c[0],c[1],c[2]+bd.fit.h/2+20,null))rod(c[0],c[1],c[2]+bd.fit.h/2,sof)});
  /* the fittings at branches and changes of size (462-services-real.js) */svcRealJoints(K,ceil,J,mg,T,at,ALONG);
  mg.build(group,(c,opt)=>K.mat(c,Object.assign({__hl:0.3},opt||{})));return n}
