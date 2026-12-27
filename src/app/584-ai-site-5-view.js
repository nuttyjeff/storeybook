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
/* ---- the design review of a site ---- (474) what every block's own review found, with the block's name in front, and what the ground shows. A block is looked at again only when it was changed. To go to
   a finding or to cure it, open the block: its ids and its places are its own */
const SL_REV=new Map();
function slReviewOf(t){const p=planOf(t),k=p.pid,was=SL_REV.get(k);if(was&&was.S===p&&was.n===(t.edN||0))return was.L;const L=withPlan(t,()=>{ensureBld(S);const D=DRV.res;try{return drvRunAll().all.map(i=>({disc:i.disc,sev:i.sev,rule:i.rule,start:i.start,text:i.text,floors:i.floors,id:i.id}))}finally{DRV.res=D}});if(SL_REV.size>40)SL_REV.clear();SL_REV.set(k,{S:p,n:t.edN||0,L});return L}
REVIEW_CHECKS.push({id:'site-blocks',disc:'arch',run:()=>{if(!S.blocks||!curTab||tabHost(curTab)!==curTab)return[];const out=[];blkTabs(curTab).filter(t=>!t.loose&&planWork(planOf(t))).forEach(t=>{const d=S.blocks.defs[planOf(t).pid];if(!d)return;const n=d.name;slReviewOf(t).forEach(i=>out.push({id:`b${d.no}:${i.id}`.slice(0,160),disc:i.disc,sev:i.sev,rule:i.rule,start:i.start,floor:'',lid:'',floors:[],ids:[],at:null,fix:null,text:`${n}${i.floors&&i.floors.length?', '+drvFl(i.floors):''}: ${i.text}`}))});
  slSiteCheck().forEach((t,i)=>{const must=/^must fix: /.test(t);if(!must&&!/not met|Fire separation/.test(t))return;out.push({id:'site:'+i+':'+t.slice(0,60),disc:'arch',sev:must?'must':'should',text:'Site, '+t.replace(/^must fix: /,'')})});return out}});
