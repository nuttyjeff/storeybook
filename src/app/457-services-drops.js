/* ================= services: drops to plant and fittings ================= */
/* Backlog items "Drops to plant and fittings" and "Connections compare heights too" (20 Dec 2026). A run stays at its own level, so a duct that
   ends over an air handling unit, or a water pipe that ends over a WC, stopped in mid-air above it in 3D and was connected on plan only.

   A DROP is the vertical piece from a run's end down (or up) to the unit under it: plant that serves the run's system (SVC_PLANT) or a sanitary
   fitting or floor trap (454-services-ends.js svcTakes). It is stored on the run as dn, the ends that drop (0 the start, 1 the end), and drawn from
   whatever unit is under that end now (never stored), like a bend or a set. An end marked in dn with no unit under it draws nothing.
     made     at once when a run end comes to lie over a unit it serves, or such a unit is placed or moved under a run end: its own undo step
              (svcDropWatch). Details on the run: "Drop to <unit>" and "Remove drop". Plans opened from before this get none (Checks lists them)
     drawn    in 3D and Walk as a vertical solid of the run's section; on the plan a ring with an arrow at the run end ("drops to <unit>")
     counted  in the schedule's vertical length, in the clash check (as a vertical piece of its run), never in the headroom check: it is
              meant to come down to the unit
   A drain never drops to a sanitary fitting on its own floor: a fitting drains down through the slab to the pipe on the floor below, as before.
   A floor trap can take one (a condensate drain from the ceiling into the trap).

   CONNECTIONS COMPARE HEIGHTS. A run end over a unit it serves is connected only when its own level reaches the unit's connection height
   (within SVC_DROP_TOL), or through a drop; otherwise Checks lists it under "Connected on plan only", with "Drop to it". */
/* where a drop meets each kind of unit, mm above its floor. DRAWING DEFAULTS chosen for this app so a drop meets the unit where it looks right:
   NOT connection heights from a product, a manufacturer or any code. b is the unit's underside above the floor (its z), h its height. Edit here. */
const SVC_DROP_AT=[
  /* an exhaust fan is met at its centre (backlog G3) */
  {k:'fan',say:'its centre',test:q=>q.code==='EXF',at:(b,h)=>b+h/2},
  {k:'plant',say:'its top',test:q=>!!SVC_PLANT[q.code],at:(b,h)=>b+h},
  {k:'wc',say:'400 above the floor',test:q=>q.shape==='wc'||q.shape==='hjwc',at:b=>b+400},
  {k:'wall',say:'half way up it',test:q=>q.shape==='basin'||q.shape==='urinal'||q.shape==='hmvan'||q.shape==='hjvan',at:(b,h)=>b+h/2},
  {k:'sink',say:'its top',test:q=>q.shape==='sink'||q.shape==='hmsnk',at:(b,h)=>b+h},
  /* an outlet at a desk or on a wall (466-electrical.js) */
  {k:'point',say:'its top',test:q=>isElecPt(q),at:(b,h)=>b+h},
  /* a rack or a data cabinet, for the data tray */
  {k:'rack',say:'its top',test:q=>elecHub(q),at:(b,h)=>b+h},
  {k:'trap',say:'the floor',test:q=>q.shape==='dft',at:b=>b}];
/* how near a run's own level must be to a unit's connection height to meet it without a drop: rounding only, not a clearance */
const SVC_DROP_TOL=25;
const svcDropRow=q=>SVC_DROP_AT.find(r=>r.test(q))||null;
/* b: a floor or wall item's underside is its z; a ceiling item's top is its drop below the ceiling */
function svcDropAt(q){const r=svcDropRow(q);if(!r)return null;const h=Math.max(0,+q.h||0),b=mountOf(q)==='ceiling'?svcCeil()-Math.max(0,+q.drop||0)-h:Math.max(0,+q.z||0);return r.at(Math.max(0,b),h)}
const svcDn=o=>Array.isArray(o&&o.dn)?o.dn:[];
const svcEndPt=(o,e)=>o.pts[e?o.pts.length-1:0];
/* the unit under a run end that the run's system serves, a drop can go to: {q, nodrop} or null. nodrop: a drain over a sanitary fitting on its own floor */
function svcDropUnit(objs,o,e){if(!svcPiece(o))return null;const sys=o.sys,p=svcEndPt(o,e),tol=Math.max(50,(+o.w||0)/2);let nd=null;
  for(const q of objs){if(!q||q.t!=='item')continue;/* too far off to hold the point however it is turned: most of the floor, so it is asked first */const far=(q.w+q.d)/2+2*tol,ax=q.x-p[0],ay=q.y-p[1];if(ax>far||ax<-far||ay>far||ay<-far||isRiser(q))continue;const t=svcTakes(q);if(!t||!t.includes(sys)||!svcInItem(q,p,tol))continue;if(sys==='dr'&&isSan(q)){if(!nd)nd=q;continue}return{q,nodrop:false}}
  return nd?{q:nd,nodrop:true}:null}
/* does this end's own level meet the unit's connection height */
function svcDropReach(o,e,q,ceil){const zc=svcDropAt(q);if(zc==null)return true;const v=svcLevel(o,ceil).e[e];return zc>=v.bot-SVC_DROP_TOL&&zc<=v.top+SVC_DROP_TOL}
/* the drops on the floor whose objects are objs: [{p, sys, round, w, d, ang, z0, z1, len, ids, e, q, qn, down, col}], one to a point.
   at: svcJoints' map of the run ends at each point, so every piece ending there is one with the drop (a joint, not a clash) */
function svcDropsOf(objs,ceil,at){const out=new Map();
  objs.forEach(o=>{const dn=svcDn(o);if(!dn.length||!svcPiece(o))return;dn.forEach(e=>{if(e!==0&&e!==1)return;const U=svcDropUnit(objs,o,e);if(!U||U.nodrop)return;const q=U.q;if(svcDropReach(o,e,q,ceil))return;
    const p=svcEndPt(o,e),k=o.sys+'|'+Math.round(p[0])+'|'+Math.round(p[1]);if(out.has(k))return;const v=svcLevel(o,ceil).e[e],zc=svcDropAt(q),round=!!SVC_SYS[o.sys].round,w=Math.max(20,+o.w||150),h=Math.max(20,+o.h||100),
      far=o.pts[e?0:o.pts.length-1],L=at&&at.get(k),ids=L?[...new Set([o.id].concat(L.map(x=>x.o.id)))]:[o.id],down=zc<v.bot;
    out.set(k,{p:[p[0],p[1]],sys:o.sys,round,w,d:round?w:h,ang:Math.atan2(p[1]-far[1],p[0]-far[0]),z0:Math.min(zc,v.bot),z1:Math.max(zc,v.top),len:down?v.bot-zc:zc-v.top,ids,id:o.id,e,q,qn:svcItemName(q),down,col:o.col||SVC_SYS[o.sys].col})})});
  return[...out.values()]}
/* the drops as solids, from the same function as the sets */
function svcDropBoxes(ceil,floor,J){J=J||svcJoints(ceil);const f=floor==null?svcFloor():floor;return(J.drops||[]).map(s=>{const b=svcBox(s.p,s.p,s.w,s.z1-s.z0,s.z0,f,{vert:true,d:s.d,ang:s.ang,shape:s.round?'round':'rect'});b.set=true;b.drop=true;b.sys=s.sys;b.ids=s.ids;b.id=s.id;b.qn=s.qn;return b})}
/* ---- the plan: a ring in the run's colour with an arrow pointing the way it goes, at the run end ---- */
function svcDropSVG(J){let h='';(J.drops||[]).forEach(s=>{if(!svcShown(s.sys))return;const r=Math.max(Math.min(s.w,s.d)/2*0.8,fs(5)),c=s.col||'#9aa1a8',a=r*0.55,[x,y]=s.p,tip=s.down?a:-a;
  h+=`<g class="svc-drop" style="pointer-events:none" data-drop="${s.id}:${s.e}"><title>${s.down?'drops':'rises'} to ${esc(s.qn)}</title><circle cx="${x}" cy="${y}" r="${r}" stroke-width="${fs(1.5)}" style="fill:var(--paper);stroke:${c}"/><path d="M${x-a} ${y-tip*0.6}L${x+a} ${y-tip*0.6}L${x} ${y+tip}Z" style="fill:${c}"/></g>`});return h}
/* ---- the ends of a run, as Details and Checks tell them ---- */
/* {e, q, qn, state: 'drop' (it has one), 'reach' (its level meets the unit), 'plan' (on plan only), 'nodrop' (a drain over a fitting on its own floor), zc, v} */
function svcDropEnd(o,e,objs,ceil){objs=objs||S.objs;const U=svcDropUnit(objs,o,e);if(!U)return null;const q=U.q,zc=svcDropAt(q),v=svcLevel(o,ceil).e[e];
  const state=U.nodrop?'nodrop':svcDropReach(o,e,q,ceil)?'reach':svcDn(o).includes(e)?'drop':'plan';return{e,q,qn:svcItemName(q),state,zc,v}}
const svcEndNm=e=>e?'end':'start';
function svcDropRunHTML(o){if(!svcPiece(o))return'';const L=[0,1].map(e=>svcDropEnd(o,e)).filter(Boolean);if(!L.length)return'';
  return L.map(x=>{const at=`${fmt(Math.round(x.zc))} above the floor`;
    if(x.state==='drop')return`<p class="muted" data-svcdrop-t>The ${svcEndNm(x.e)} ${x.zc<x.v.bot?'drops':'rises'} ${fmt(Math.round(x.zc<x.v.bot?x.v.bot-x.zc:x.zc-x.v.top))} to ${esc(x.qn)}, meeting it ${at}.</p><div class="row"><button class="btn sm" type="button" data-svcdrop="rm" data-e="${x.e}">Remove drop</button></div>`;
    if(x.state==='plan')return`<p class="muted" data-svcdrop-t style="color:var(--bad,#c0392b)">The ${svcEndNm(x.e)} is over ${esc(x.qn)} on plan only: its underside is ${fmt(Math.round(x.v.bot))} above the floor and the ${esc(x.qn)} is met ${at}.</p><div class="row"><button class="btn sm" type="button" data-svcdrop="add" data-e="${x.e}">Drop to ${esc(x.qn)}</button></div>`;
    if(x.state==='nodrop')return`<p class="muted" data-svcdrop-t>The ${svcEndNm(x.e)} is over ${esc(x.qn)} on this floor: a fitting drains down through the slab, so its drain is drawn on the floor below.</p>`;
    return''}).join('')}
/* make or take away the drop at one end: one undo step */
function svcDropSet(o,e,on){if(!svcPiece(o)||(e!==0&&e!==1))return false;const dn=svcDn(o),has=dn.includes(e);if(on===has)return false;const x=svcDropEnd(o,e);if(on&&(!x||x.state!=='plan'))return false;
  checkpoint();if(on)o.dn=[...new Set(dn.concat(e))].sort();else{const n=dn.filter(v=>v!==e);if(n.length)o.dn=n;else delete o.dn}DW.rev=PLAN_REV;clashDirty=true;svcClashDirty=true;render();renderInspector();schedule3D();
  toast(on?`Dropped to ${x.qn}: a vertical piece joins the ${svcEndNm(e)} to it, meeting it ${fmt(Math.round(x.zc))} above the floor. Undo takes it back`:'Drop removed: the end is over the unit on plan only');return true}
$('#p-sel').addEventListener('click',e=>{const b=e.target.closest('[data-svcdrop]');if(!b)return;const o=selList()[0];if(o)svcDropSet(o,+b.dataset.e,b.dataset.svcdrop==='add')});
/* ---- Checks: the ends over a unit they serve that meet it on plan only ---- */
function svcPlanOnlyHTML(F){const L=[];F.forEach(f=>(f.plan||[]).forEach((c,i)=>L.push({f,c,i})));if(!L.length&&!F.some(f=>f.drops))return'';const fix=L.filter(x=>!x.c.nodrop).length,act=S.bld&&!roofMode?S.bld.active:null;
  let h=`<div class="pv-row ${L.length?'bad':'ok'}" data-svcp><span class="mk">${L.length?'✗':'✓'}</span><span style="flex:1"><b>Connected on plan only · services</b><br><span class="muted">${L.length?`${L.length} run end${L.length>1?'s':''} over a unit ${L.length>1?'they serve':'it serves'} with no drop to it: ${F.filter(f=>f.plan&&f.plan.length).map(f=>f.name+' '+f.plan.length).join(' · ')}`:'Every run end over plant or a fitting meets it, at its level or through a drop.'}</span></span></div>`;
  if(!L.length)return h;h+='<div class="svcp-list">';
  L.forEach(({f,c,i})=>{h+=`<button type="button" class="svcc-row" data-svcp-row="${i}" data-svcp-lid="${f.lid}" style="display:block;width:100%;min-height:44px;text-align:left;padding:8px 10px;margin:4px 0 0;border:1px solid var(--line,#ccc);border-left:4px solid #d08a12;border-radius:var(--r-m);background:transparent;color:inherit;font:inherit;cursor:pointer">${esc(c.txt)}, ${esc(f.name)}</button>`+(c.nodrop?'':`<div class="row" style="gap:6px;margin:4px 0 8px 8px"><button class="btn sm" type="button" data-svcp-fix="${i}" data-svcp-lid="${f.lid}" style="min-height:36px">Drop to it</button></div>`)});
  return h+`</div><p class="muted" style="margin-top:6px">A run end over plant, a fitting or a floor trap it serves is connected when its level meets the unit, or through a drop: the vertical piece down to the unit${fix?'. Drop to it makes one, one Undo takes it back':''}. A drain over a fitting on its own floor is drawn on the floor below instead. Design completeness only, not a code check.</p>`}
function svcPlanGo(lid,i,fix){ensureBld(S);if(roofMode||lid!==S.bld.active)switchFloor(lid);const F=svcEndsAll().find(f=>f.lid===lid),c=F&&F.plan&&F.plan[i],o=c&&byId(c.id);if(!o)return false;
  if(fix){sel=new Set([o.id]);return svcDropSet(o,c.e,true)}sel=new Set([o.id]);const R=2000;if(PHONE()&&P.insp){P.insp=false;applyDrawers()}if(is3D)render();else fitBox({x0:c.x-R,y0:c.y-R,x1:c.x+R,y1:c.y+R});renderInspector();toast(c.txt);return true}
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-svcp-fix],[data-svcp-row]');if(!b)return;e.stopPropagation();const fx=b.dataset.svcpFix!=null;svcPlanGo(b.dataset.svcpLid,+(fx?b.dataset.svcpFix:b.dataset.svcpRow),fx)});
/* ---- made at once: a run end that comes to lie over a unit it serves, or a unit placed or moved under a run end ----
   Watched from the plan's drawing: when the plan has changed by an edit (not Undo, Redo, opening a plan or going to another floor), the runs and units
   that moved or are new are compared with what they were; each of their run ends that is now over a unit it serves on plan only gets its drop, as its
   own undo step. Not while the AI's preview is showing, a drag is in hand, or on the roof. */
var DW={key:'',rev:-1,S:null,sig:null};
function svcDropRebase(){DW.key=''}
function svcDropSig(){const m=new Map();S.objs.forEach(o=>{if(svcPiece(o))m.set(o.id,o.sys+JSON.stringify(o.pts));else if(o.t==='item'&&svcTakes(o))m.set(o.id,[o.x,o.y,o.r||0,o.w,o.d,o.h,o.z||0,o.code,o.shape].join(','))});return m}
function svcDropWatch(){try{if(roofMode||(typeof AI!=='undefined'&&AI.pending)){DW.key='';return}if((typeof drag!=='undefined'&&drag)||(typeof SU!=='undefined'&&SU&&suBusy()))return;
    const k=(curTab?curTab.id:'')+'|'+(S.bld?S.bld.active:'');if(DW.key!==k||DW.S!==S){DW.key=k;DW.S=S;DW.rev=PLAN_REV;DW.sig=svcDropSig();return}
    if(PLAN_REV===DW.rev)return;DW.rev=PLAN_REV;const old=DW.sig,now=svcDropSig();DW.sig=now;const ch=new Set();now.forEach((v,id)=>{if(old.get(id)!==v)ch.add(id)});if(!ch.size)return;
    const todo=svcDropTodo(ch);if(!todo.length)return;const snap=snapState();svcDropApply(todo);pushPast(snap);future=[];markDirty();DW.rev=PLAN_REV;clashDirty=true;svcClashDirty=true;try{schedule3D()}catch(e){}
    const nm=[...new Set(todo.map(t=>svcItemName(t.q)))];toast(`${todo.length===1?'A drop joins the run':todo.length+' drops join the runs'} to ${nm.slice(0,3).join(', ')}${nm.length>3?' and more':''}. Undo takes ${todo.length===1?'it':'them'} back`)}catch(e){console.error(e)}}
/* the run ends on the floor being edited that are over a unit they serve on plan only, among the runs and units in ch (a Set of ids; null: all) */
function svcDropTodo(ch){const up=(svcNbrs(S.bld?S.bld.active:'')||{}).above,todo=[];
  S.objs.forEach(o=>{if(!svcPiece(o))return;[0,1].forEach(e=>{if(svcDn(o).includes(e))return;const U=svcDropUnit(S.objs,o,e);if(!U||U.nodrop||(ch&&!ch.has(o.id)&&!ch.has(U.q.id)))return;const h=svcEndHit(S.objs,o,e,up);if(!h||!h.plan||h.q!==U.q)return;todo.push({o,e,q:U.q})})});return todo}
const svcDropApply=todo=>todo.forEach(({o,e})=>{o.dn=[...new Set(svcDn(o).concat(e))].sort()});
/* the schedule: the drops' vertical length, on the line of their run's system and section */
function svcDropSched(get){(svcJoints().drops||[]).forEach(s=>{const o=byId(s.id);if(!o)return;const e=get('run',s.sys,r1(o.w),r1(o.h)),v=Math.max(0,s.len)/1000;e.len+=v;e.vert+=v})}
