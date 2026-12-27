/* ================= one home by itself in 3D =================
   Walls at full height make deep wells of small rooms, and the homes round it hide a home. "Only this home" in Details draws the rooms, openings and furniture of one home, with walls cut at 1.2 m and none of
   the building's outside, as a model on a table. The view only: the plan is not touched, and nothing is saved. Any other view, floor or home puts it back. */
var ONLY_ON;let ONLY=null/* {id, floor} */;
const onlyNow=()=>ONLY&&S.bld&&ONLY.floor===S.bld.active&&!bldView&&!roofMode&&!WALK.on&&S.objs.some(o=>o.home===ONLY.id)?ONLY.id:null;
/* what belongs to it: its rooms, what stands in them, and the walls and openings on their sides */
function onlyObjs(id){const R=S.objs.filter(o=>o.t==='room'&&o.home===id),bb=bboxPts(R.flatMap(r=>r.pts)),at=(x,y,m)=>x>bb.x0-m&&x<bb.x1+m&&y>bb.y0-m&&y<bb.y1+m&&R.some(r=>pointInPoly(x,y,r.pts)||r.pts.some((a,i)=>segDist(x,y,a,r.pts[(i+1)%r.pts.length])<m));
  return S.objs.filter(o=>o.t==='room'?o.home===id:o.t==='item'?!isSite(o)&&!isCore(o)&&at(o.x,o.y,isOpening(o)?260:20):o.t==='wall'?!o.site&&o.pts.every(p=>at(p[0],p[1],260))&&(o.pts.length<2||at((o.pts[0][0]+o.pts[1][0])/2,(o.pts[0][1]+o.pts[1][1])/2,260)):false)/* a side with an outside of its own, fins on one side of the block, stands without it too */.map(o=>o.facade?Object.assign({},o,{facade:undefined}):o)}
{const f=build3D;build3D=function(tg,opts){const id=!tg&&T3&&onlyNow();if(ONLY&&!id&&!tg)ONLY=null;if(!id)return f.apply(this,arguments);const all=S.objs,w=P.wall3d;FLOOR_PART++;try{S.objs=onlyObjs(id);P.wall3d='half';ONLY_ON=true;return f.apply(this,arguments)}finally{FLOOR_PART--;S.objs=all;P.wall3d=w;ONLY_ON=false;if(T3)T3.csig=sig3C()}}}
function onlyHome(id){ONLY=id&&!(ONLY&&ONLY.id===id)?{id,floor:S.bld.active}:null;if(!is3D||bldView)setView('3d');if(WALK.on)walkStop();if(T3&&is3D){build3D();try{frame3D('persp')}catch(e){}}renderInspector()}
{const f=homeDetails;homeDetails=function(l){const h=f.apply(this,arguments);if(!h||roofMode)return h;const{id}=homePick(l);return id&&homeRec(id)?h.replace('data-home="copy"',`data-only="${esc(id)}">${ONLY&&ONLY.id===id?'Show the whole floor':'Only this home, in 3D'}</button><button class="btn sm" type="button" data-home="copy"`):h}}
$('#p-sel').addEventListener('click',e=>{const b=e.target.closest('[data-only]');if(b)onlyHome(b.dataset.only)});
