/* ================= a site of several blocks in the Building view (27 Dec 2026) =================
   The Building view drew the blocks of a site as plain shapes. Each block is now drawn at its place and turn as the building it is, by the same code that draws one building; copies of one design share
   their shapes. In 3D, which is of the open floor, they stay plain shapes; so they do on a phone, and where all of it is more than the device should be asked for (d3Over, 494-ask-3d.js, counts every
   block and asks first). A block whose plan is not here, or with nothing drawn, is a box, as before */
let BLK3D=null;
const blk3DOn=()=>!!(S&&S.blocks&&bldView&&!roofMode&&!PHONE());
/* is this block drawn as a building in the picture that is being made */
const blk3DHas=o=>{if(!blk3DOn())return false;const f=blkFacts(o.block);return!!f&&f.rings.length>0};
{const f=outModel;outModel=function(o,g,K){return isBlk(o)&&BLK3D&&blk3DHas(o)?true:f.apply(this,arguments)}}
{const f=buildBld3D;buildBld3D=function(){const was=BLK3D;BLK3D=blk3DOn()?{}:null;try{return f.apply(this,arguments)}finally{BLK3D=was}}}
function blk3DAll(root,one,s,bb,tall){if(!blk3DOn())return bb;const T=window.THREE,h=tabHost(curTab),made=new Map(),box=(b,x0,y0,x1,y1)=>b?{x0:Math.min(b.x0,x0),y0:Math.min(b.y0,y0),x1:Math.max(b.x1,x1),y1:Math.max(b.y1,y1)}:{x0,y0,x1,y1};
  siteObjs().forEach(o=>{const P=o.t==='wall'?o.pts:toW(o,rectP(-o.w/2,-o.d/2,o.w/2,o.d/2));(P||[]).forEach(p=>{bb=box(bb,p[0],p[1],p[0],p[1])})});
  blkPlaced(S).forEach(o=>{if(!visible(o)||!blk3DHas(o))return;const t=blkTab(o.block,h);if(!t)return;const z=blkZero(o),sub=new T.Group();sub.userData.campus=t.id;sub.userData.id=o.id;sub.position.set(z[0]*s,0,z[1]*s);sub.rotation.y=-(o.r||0)*Math.PI/180;root.add(sub);const m=made.get(o.block);if(m){m.children.forEach(c=>sub.add(c.clone()));return}
    const S0=P.layers;try{P.layers=Object.assign({},S0,{site:true});withPlan(t,()=>one(sub,false))}catch(e){console.warn('a block could not be drawn',e)}finally{P.layers=S0}made.set(o.block,sub);tall(o.h+1500)});return bb}
{const f=d3Over;d3Over=function(v){const q=f.apply(this,arguments);if(q||v!=='bld'||!S||!S.blocks||PHONE())return q;const h=tabHost(curTab);let n=0;blkPlaced(S).forEach(o=>{const t=blkTab(o.block,h),p=t&&planOf(t);if(p&&p.bld)n+=planPieces({bld:Object.assign({},p.bld)}).n*(BV.furn==='all'?1:0.35)});const L=d3Lim();n=Math.round(n);return n>L.all[0]?{k:'all',n,sec:Math.max(5,Math.round(n/1000*L.all[1]))}:null}}
