/* ================= building: floors share a base layer =================
   plan.bld = {ceiling, void, slab, slabB1, roofSlab, parapet, typical:[base objects], levels:[...bottom to top], active}
   level = {id, kind:'B'|'L', unique, base (only when unique), fit:[fit-out objects], names:{roomId:name}, ceiling?, void?, slab?}
   Base objects (walls, doors, rooms) come from the typical floor unless the floor is unique. Fit-out (furniture, text, dimensions) is per floor,
   and room names can differ per floor. plan.objs always holds the active floor (base + fit-out) so every editing tool works unchanged;
   it is split back into the building whenever the plan is saved, autosaved or another floor is opened. */
const BLD_DEF={ceiling:2800,void:900,slab:250,slabB1:400,roofSlab:300,parapet:1000};
/* a plan made with open ceilings (oc 1) starts with the slab soffit 3,600 above the floor (owner, 20 Dec 2026: "3,600 everywhere", replacing 3,000 of 19 Dec;
   doors keep their own 2,100 and windows their own head, only full-height joinery and glazing rise to the slab):
   its ceiling void is what is left above the 2,800 a false ceiling starts at. The numbers are written into the plan's own building the first time it is made,
   so a plan made before keeps the 900 it was saved with, and a file that has no number for it still gets 900 */
const BLD_OPEN_VOID=800;
const isBaseObj=o=>!!o&&!isSite(o)&&(o.t==='wall'||o.t==='room'||isOpening(o)||isCol(o)||isBeam(o));
function ensureBld(plan){if(plan.bld&&Array.isArray(plan.bld.levels)&&plan.bld.levels.length){for(const k in BLD_DEF)if(plan.bld[k]==null||(typeof BLD_DEF[k]==='number'&&!(num(plan.bld[k],-1)>=0)))plan.bld[k]=BLD_DEF[k];if(!Array.isArray(plan.bld.cores))plan.bld.cores=[];if(!Array.isArray(plan.bld.roofFit))plan.bld.roofFit=[];return plan.bld}
  const id=uid(),objs=plan.objs||[];plan.bld=Object.assign({},BLD_DEF,plan.oc===1?{void:BLD_OPEN_VOID}:null,{typical:objs.filter(isBaseObj).map(o=>Object.assign({},o)),cores:objs.filter(isBldObj).map(o=>Object.assign({},o)),roofFit:[],levels:[{id,kind:'L',unique:false,fit:objs.filter(o=>!isBaseObj(o)&&!isBldObj(o)),names:{}}],active:id});return plan.bld}
/* which floors a core runs through: from / to are level ids, empty = lowest / highest */
function coreRange(b,c){const L=b.levels;let lo=c.from?L.findIndex(l=>l.id===c.from):0,hi=c.to?L.findIndex(l=>l.id===c.to):L.length-1;if(lo<0)lo=0;if(hi<0)hi=L.length-1;if(hi<lo)[lo,hi]=[hi,lo];return[lo,hi]}
/* a floor is about to go: whatever starts or ends on it (lift, stair, shaft, riser) starts or ends at the next floor left in its run; what served that floor alone goes with it.
   Without this an end that no longer exists read as "every floor", and the thing was dropped from the whole building (audit, 23 Dec 2026). own: the copies the open floor holds, kept the same */
function coresLeave(b,l,own){const L=b.levels,moved=[],gone=[];(b.cores||[]).forEach(c=>{if(c.from!==l.id&&c.to!==l.id)return;const[lo,hi]=coreRange(b,c);if(lo===hi){gone.push(c);return}
    const i=L.indexOf(l),n=(i===lo?L[i+1]:L[i-1]).id;if(c.from===l.id)c.from=n;if(c.to===l.id)c.to=n;moved.push([c,n]);(own||[]).forEach(o=>{if(o.id===c.id){o.from=c.from;o.to=c.to}})});
  b.cores=(b.cores||[]).filter(c=>!gone.includes(c));return{moved,gone}}
const groundI=b=>Math.max(0,b.levels.findIndex(l=>l.kind!=='B'));
const coreOn=(b,c,i)=>{if(isSite(c))/* a floor's own site things are never among the cores (isBldObj) */return i===groundI(b);const[lo,hi]=coreRange(b,c);return i>=lo&&i<=hi};
/* does the core carry on upward from this floor (stairs to the roof from the top floor; a pitched roof covers the way out) */
const coreUp=(b,c,i)=>{const[lo,hi]=coreRange(b,c);return i<hi||(c.shape==='stair'&&c.roof!==false&&i===b.levels.length-1&&hi===i&&!roofPitched(roofOf(b)))};
const coresOn=(b,i)=>(b.cores||[]).filter(c=>coreOn(b,c,i));
const bldLevel=(plan,id)=>{const L=plan.bld.levels;return L.find(l=>l.id===(id||plan.bld.active))||L[L.findIndex(l=>l.kind!=='B')]||L[0]};
/* basements count down from the ground and levels count up: B2 B1 L1 L2 */
function levelNames(bld){const bs=bld.levels.filter(l=>l.kind==='B'),ls=bld.levels.filter(l=>l.kind!=='B'),m={};bs.forEach((l,i)=>m[l.id]='B'+(bs.length-i));ls.forEach((l,i)=>m[l.id]='L'+(i+1));return m}
const lvVal=(bld,l,k)=>l[k]!=null&&l[k]!==''?+l[k]:+bld[k];
/* the slab above a floor: B1 to L1 and the roof have their own defaults */
function slabAbove(bld,i){const l=bld.levels[i],n=bld.levels[i+1];if(l.slab!=null&&l.slab!=='')return+l.slab;if(!n)return+bld.roofSlab;if(l.kind==='B'&&n.kind!=='B')return+bld.slabB1;return+bld.slab}
/* finished floor levels in mm, L1 at 0; floor to floor = ceiling + void + slab above */
function levelStack(bld){const L=bld.levels,out=[],i1=L.findIndex(l=>l.kind!=='B');const row=i=>{const l=L[i],c=lvVal(bld,l,'ceiling'),v=lvVal(bld,l,'void'),sl=slabAbove(bld,i);return{ceiling:c,void:v,slab:sl,ftf:c+v+sl}};
  let z=0;if(i1>=0)for(let i=i1;i<L.length;i++){const r=row(i);r.ffl=z;out[i]=r;z+=r.ftf}
  z=0;for(let i=(i1<0?L.length:i1)-1;i>=0;i--){const r=row(i);z-=r.ftf;r.ffl=z;out[i]=r}return out}
/* while a part of the open floor is drawn S.objs holds that part only, and must not be stored for the floor (496-room-height.js, 496-this-home.js) */var FLOOR_PART=0;
/* active floor -> building (never changes the objects being edited) */
function syncFloorOut(plan){if(!plan||FLOOR_PART&&plan===S)return;if(roofMode&&plan===S){saveRoof();return}ensureBld(plan);const b=plan.bld,l=bldLevel(plan),base=[],fit=[],cores=[];(plan.objs||[]).forEach(o=>(isBldObj(o)?cores:isBaseObj(o)?base:fit).push(o));
  const li=b.levels.indexOf(l);b.cores=(b.cores||[]).filter(c=>!coreOn(b,c,li)&&!cores.some(x=>x.id===c.id)).concat(cores);
  if(l.unique){l.base=base}else{const prev=new Map((b.typical||[]).map(o=>[o.id,o]));const nm={};
    b.typical=base.map(o=>{if(o.t!=='room')return o;const t=prev.get(o.id);if(t&&o.name!==t.name){nm[o.id]=o.name;return Object.assign({},o,{name:t.name})}/* a copy, never the room being edited: a name is each floor's own, and typed into the shared room itself it became the name on every floor (25 Dec 2026) */return Object.assign({},o)});l.names=nm}
  l.fit=fitsOut(b,l,fit)}
/* the name a room gets when it is drawn, until a person names it. That first name goes to every floor that shares the room and has no name of its own for it: the others would be left with "Room 5".
   Returns the shared room to name with it, or null; any later name is this floor's own */
const rmUnnamed=n=>/^(Room( \d+)?|Round room|\d+-sided room)$/.test(n||'');
function rmFirst(plan,o){const b=plan.bld,t=b&&!bldLevel(plan).unique&&rmUnnamed(o.name)&&(b.typical||[]).find(x=>x.id===o.id);return t&&t.name===o.name?t:null}
/* building -> active floor */
function syncFloorIn(plan){ensureBld(plan);const b=plan.bld,l=bldLevel(plan);const base=clone(l.unique?(l.base||[]):(b.typical||[]));const nm=l.unique?{}:(l.names||{});base.forEach(o=>{if(o.t==='room'&&nm[o.id]!=null)o.name=nm[o.id]});plan.objs=base.concat(clone(coresOn(b,b.levels.indexOf(l))),fitAll(b,l))}
/* the active floor's stored objects, rebuilt without touching plan.objs (used while roof mode holds roof plant in plan.objs) */
function activeStored(){const b=S.bld,l=bldLevel(S);const base=clone(l.unique?(l.base||[]):(b.typical||[]));const nm=l.unique?{}:(l.names||{});base.forEach(o=>{if(o.t==='room'&&nm[o.id]!=null)o.name=nm[o.id]});return base.concat(clone(coresOn(b,b.levels.indexOf(l))),fitAll(b,l))}

let LIB;const libNotes=[];
try{LIB=libFromCSV(store.get('osk-lib')||libBuiltIn())}catch(e){LIB=libFromCSV(libBuiltIn())}
{const saved=store.get('osk-lib');let lv=saved?Math.floor(num(store.get('osk-lib-v'),1)):LIB_V;
  /* the first build with sets marked its upgrade with osk-sets-added; it still needs the later steps, which are safe to rerun */
  while(lv<LIB_V){try{if(LIB_STEPS[lv])LIB_STEPS[lv](LIB,libNotes)}catch(e){console.error(e)}lv++}
  if(saved)store.set('osk-lib',libToCSV(LIB));store.set('osk-lib-v',String(LIB_V))}
/* said when this browser had no room for it, in the place of the "Saved to the library" that comes after: the item was gone at the next start (26 Dec 2026) */
const saveLib=()=>{const ok=store.set('osk-lib',libToCSV(LIB));if(ok)store.set('osk-lib-v',String(LIB_V));else if(!store.off)setTimeout(()=>toast('The library change is here only until this page closes: browser storage is full, so it is not stored. Export CSV in the Library keeps it in a file'),0);return ok};

/* rs 1: the rooms of this plan are as the session settled them (see rsOnLoad).
   oc 1: open ceilings (owner, 18 Dec 2026: "New plans start open"): in a plan made from now on a room is open to the slab soffit unless it is given a ceiling.
   A plan without the mark (every plan made before) keeps its rooms on the floor's ceiling; see 449-ceilings.js */
const blankPlan=()=>({v:PLAN_V,name:'Untitled plan',objs:[],underlay:null,locked:false,north:0,pid:uid(),rs:1,oc:1,wallT:P.wallNew});
let S=blankPlan();
Object.defineProperty(P,'wall',{get:()=>S&&wallTOk(S.wallT)?S.wallT:WALL_T,set:v=>{if(S&&wallTOk(+v))S.wallT=+v},enumerable:true});/* a copy of P (478-sheets-2-plans.js) takes the number with it */
let sel=new Set();
let fileHandle=null, dirty=false;
const underCache={};
const byId=id=>S.objs.find(o=>o.id===id);

