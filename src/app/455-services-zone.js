/* ================= services: one services zone, offset crossings, headroom ================= */
/* Owner, 20 Dec 2026: "ive seen people stack services on the same layer - with them crossing each other with a U bend of sorts.. is that function
   available? if not, lets build it."

   LEVELS. A plan chooses how a new run's level starts (S.svz, saved in the plan; absent in every plan made before this, which keeps them as they were):
     absent  Separate bands: ducts, pipes and cable containment each start in their own band under the slab soffit (SVC_SYS sd, 448-services.js)
     1       One zone: every new run starts with its top at SVC_ZONE.sd below the soffit, whatever its system, unless the user typed a level for that
             system. Where two runs then cross, the one that gives way dips under (or over) the other with Pass under or Pass over: the "U bend"
   OFFSET CROSSINGS. Every hard clash between two service runs that cross on plan is resolved by a dip of the piece that gives way (svcPassDo). Which
   gives way comes from SVC_GIVE. Pass under is tried first, then Pass over. A dip that would make any new clash is put back and the other way is
   tried; if neither works the clash stays listed in Checks with the reason. In One zone it runs on the pieces of a run as the run is finished; the
   Checks button "Offset all crossings on this floor" runs it on the whole floor in either mode. One Undo takes back the whole batch.
   BEAMS (22 Dec 2026). A run that crosses a beam gives way to it: it dips under, never over, and not where that would break the headroom below. A drain
   does not dip: the reason stays on its row.
   HEADROOM. Rule ARC-51 (docs/rules/architecture.md, read at source and approved for use): BCA Approved Document v7.08 cl. C.3.2.1, every room,
   access route and circulation space has at least 2.0 m headroom, measured to the underside of any beam, duct, pipe or fitting. Checks lists every
   run and device whose underside is below that above its floor. Floor items (a floor trap) and plant are left out: they stand on the floor. */
/* One zone: the level a new run's top starts at, mm below the slab soffit. A starting value for drawing chosen for this app (the duct band's level),
   NOT a coordination standard */
const SVC_ZONE={sd:30};
/* which of two crossing runs gives way. THE APP'S DEFAULT, NOT A CODE RULE: it awaits the owner's approval and is edited here.
     never   systems that never offset (drainage falls to drain, so it keeps its line; the other run moves round it)
     then    the piece with the smaller section offsets; with equal sections, the one drawn later */
const SVC_GIVE={never:['dr'],then:'smaller section, then the one drawn later'};
/* ARC-51's number, from the approved rule file. Nothing else is checked here */
const SVC_HEAD={min:2000,rule:'ARC-51',cite:'BCA Approved Document v7.08, cl. C.3.2.1'};
const svcZoneOn=()=>!!S&&S.svz===1;
var svcOffWhy=new Map();
/* ---- which piece gives way ---- */
const svcSect=o=>{const w=Math.max(20,+o.w||150),h=Math.max(20,+o.h||100);return SVC_SYS[svcSys(o)].round?Math.PI*w*w/4:w*h};
function svcGiver(a,b){const na=SVC_GIVE.never.includes(svcSys(a)),nb=SVC_GIVE.never.includes(svcSys(b));
  if(na&&nb)return{why:'Both are drainage pipes, which never offset: move one, or set its level.'};if(na)return{g:b,h:a};if(nb)return{g:a,h:b};
  /* the order the user set for this plan (474-design-review.js), if any */{const G=drvGiver(a,b);if(G)return G}
  const sa=svcSect(a),sb=svcSect(b);if(Math.abs(sa-sb)>0.5)return sa<sb?{g:a,h:b}:{g:b,h:a};return S.objs.indexOf(a)>S.objs.indexOf(b)?{g:a,h:b}:{g:b,h:a}}
const svcShort=o=>SVC_SYS[svcSys(o)].n;
const svcClashFresh=()=>{svcClashDirty=true;return svcClashActive()};
/* ---- offset crossings on the floor being edited. only: a Set of ids (the pieces of a run just drawn), or null for every crossing on the floor.
   Gives {moved:[{id, txt}], left:[{key, why}]}, with no undo step and nothing redrawn ---- */
/* bend: a style for the pieces that dip ('90', '45', 'c'), or null to keep each run's own (the AI's offset_crossings can ask for one) */
/* mine: which pieces may be moved (the services layout moves its own discipline's only); left out, any may */
/* a run the app laid out stays marked as laid out when the app dips it under another (svcAuto, 465-mech-plant.js) */
function svcOffsetDo(only,bend,mine){return svcAutoKeep(()=>svcOffsetRun(only,bend,mine))}
function svcOffsetRun(only,bend,mine){const out={moved:[],left:[]};if(roofMode)return out;const key=c=>[c.a,c.b].sort().join('|');let L=svcClashFresh();const tried=new Set();
  const cand=c=>{if((c.kind!=='svc'&&c.kind!=='beam')||tried.has(key(c))||(only&&only.pair&&only.pair!==key(c)))return false;const A=byId(c.a),B=byId(c.b);if(!svcPiece(A)||!(svcPiece(B)||isBeam(B)))return false;return !only||only.has(A.id)||only.has(B.id)};
  for(let guard=0;guard<400;guard++){const c=L.find(cand);if(!c)break;const k=key(c);tried.add(k);const A=byId(c.a),B=byId(c.b),bm=isBeam(B);
    if(!svcCrossings(A).some(x=>x.B.o===B)){out.left.push({key:k,why:bm?'It runs along the beam here, not across it, so it cannot dip under: move the run, or set its level below the beam.':'They run side by side here, not across, so neither can dip under the other: move one, or set its level.'});continue}
    /* the beam never moves: the run dips under it, a drain keeps its line */const G=bm?(SVC_GIVE.never.includes(svcSys(A))?{why:'A drainage pipe never offsets: lower the whole drain below the beam, or move it.'}:{g:A,h:B}):svcGiver(A,B);
    if(mine&&G.g&&!bm&&!mine(G.g)){const y=G.h;if(!mine(y)||SVC_GIVE.never.includes(svcSys(y))){out.left.push({key:k,why:`The ${svcShort(G.g).toLowerCase()} would give way here, and it belongs to another discipline.`});continue}G.h=G.g;G.g=y}
    if(!G.g){out.left.push({key:k,why:G.why});continue}
    const n0=L.length,before=new Set(L.map(key)),low0=new Set(svcHeadFloor().map(h=>h.id)),whys=[];let done=null;
    const bk=G.g.bend;if(bend&&svcBendOk(bend))G.g.bend=bend;const unb=()=>{if(bk===undefined)delete G.g.bend;else G.g.bend=bk};
    for(const dir of bm?[-1]:[-1,1]){const r=svcPassDo(G.g.id,G.h.id,0,dir);if(!r.ok){whys.push(r.why);continue}
      /* a piece made by the cut is the run it came from, so a clash that run had elsewhere is not counted as new */
      const was=new Set(r.added),canon=id=>was.has(id)?G.g.id:id,ck=x=>[canon(x.a),canon(x.b)].sort().join('|'),L2=svcClashFresh(),fresh=L2.filter(x=>!before.has(ck(x)));
      /* a dip that leaves less than the headroom of ARC-51 is not a fix: it is put back like one that makes a new clash (21 Dec 2026) */
      const low=svcHeadFloor().find(h=>!low0.has(canon(h.id)));if(low){svcPassUndo(r);svcClashDirty=true;whys.push(`${dir<0?'Under':'Over'} it, the dip's underside would be ${fmt(Math.round(low.h))} above the floor, under the ${fmt(SVC_HEAD.min)} headroom of ${SVC_HEAD.rule}.`);continue}
      if(L2.length<n0&&!fresh.length){done={r,L2};break}
      svcPassUndo(r);const f=fresh[0],nm=f?(f.txt||'another piece'):'';whys.push(`${dir<0?'Under':'Over'} it, the dip would ${f?'make a new clash: '+nm:'not clear the crossing'}.`)}
    if(!done)unb();
    if(done){L=done.L2;if(only){only.add(done.r.mid);done.r.added.forEach(i=>only.add(i))}out.moved.push({id:done.r.mid,txt:`${svcShort(G.g)} ${done.r.dir<0?'under':'over'} ${bm?'beam '+(B.label||''):svcShort(G.h)}`.trim(),beam:bm})}
    else{L=svcClashFresh();out.left.push({key:k,why:`The ${svcShort(G.g).toLowerCase()} gives way here and cannot: ${whys.join(' ')}`})}}
  /* the reasons stay on the rows of the clashes still there */
  const now=new Set(L.map(key));svcOffWhy=new Map(out.left.filter(x=>now.has(x.key)).map(x=>[x.key,x.why]));return out}
function svcOffsetToast(R,auto){const n=R.moved.length,l=R.left.length;if(!n&&!l){if(!auto)toast('Offset crossings: no crossing on this floor needs it');return}
  const names=[...new Set(R.moved.map(m=>m.txt))],sum=names.slice(0,3).join(', ')+(names.length>3?` and ${names.length-3} more`:'');
  toast(`Offset crossings: ${n?`${n} ${n===1?'piece':'pieces'} moved (${sum}), selected. Undo puts ${n===1?'it':'them'} back.`:'nothing moved.'}${l?` ${l} left in Checks, with the reason.`:''}`)}
/* the whole floor, from the Checks tab: one undo step */
function svcOffsetFloor(){if(roofMode){toast('Offset crossings works on a floor, not on the roof');return}const snap=snapState(),R=svcOffsetDo(null);
  if(R.moved.length){pushPast(snap);future=[];markDirty();sel=new Set(R.moved.map(m=>m.id).filter(id=>byId(id)))}clashDirty=true;render();renderInspector();schedule3D();svcClashPanel();svcOffsetToast(R);return R}
/* the pieces of a run just drawn, in One zone: their own undo step, after the one that drew them */
function svcOffsetAfterDraw(ids){if(!svcZoneOn()||!ids.length)return null;const snap=snapState(),R=svcOffsetDo(new Set(ids));
  if(R.moved.length){pushPast(snap);future=[];markDirty();sel=new Set([...ids.filter(id=>byId(id)),...R.moved.map(m=>m.id)])}if(R.moved.length||R.left.length)svcOffsetToast(R,true);return R}
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-svc-offset]');if(!b)return;e.stopPropagation();svcOffsetFloor()});
/* the button and the reason under a row, for the clash list (453-services-clash.js) */
const svcOffsetBtnHTML=()=>`<div class="row" style="margin:8px 0 0"><button class="btn sm" type="button" data-svc-offset title="Every pair of crossing runs that clash: the one that gives way dips under the other, or over it. A run through a beam dips under the beam">Offset all crossings on this floor</button></div>`;
const svcOffWhyHTML=c=>{const w=svcOffWhy.get([c.a,c.b].sort().join('|'));return w?`<p class="muted" data-svc-why style="margin:2px 0 6px 8px">Offset crossings: ${esc(w)}</p>`:''};
/* ---- the plan setting, in the Services tool's Details ---- */
function svcZoneHTML(){const on=svcZoneOn();return`<label class="full">Levels<select data-st="zone"><option value="bands"${on?'':' selected'}>Separate bands</option><option value="one"${on?' selected':''}>One zone</option></select></label>`}
const svcZoneNote=()=>svcZoneOn()?`One zone: every new run starts with its top ${fmt(SVC_ZONE.sd)} below the soffit unless you type a level. Where a new run crosses another, the smaller one dips under it (or over it) at the crossing; drainage keeps its line. Undo takes the dips back.`:'Ducts, pipes and cable containment each start in their own band under it; two runs in one band that cross are separated with Pass under or Pass over.';
function svcZoneSet(v){const on=v==='one';if(on===svcZoneOn())return;checkpoint();if(on)S.svz=1;else delete S.svz;markDirty();updateHint();drawOverlay();toast(on?'Levels: one zone. New runs start at the same level, and crossings offset as each run is finished':'Levels: separate bands for ducts, pipes and cable containment')}
/* ---- headroom ---- */
function svcHeadFloor(){const ceil=svcCeil(),sof=svcSoffit(),out=[],lim=SVC_HEAD.min-0.5;
  /* a piece that falls is measured at its low end, and its row points there */
  S.objs.forEach(o=>{if(svcRun(o)){const lv=svcLevel(o,ceil);if(lv.mbot<lim){const a=o.pts[0],b=o.pts[o.pts.length-1],q=lv.dz?(lv.low?b:a):null;out.push({id:o.id,h:lv.mbot,x:q?q[0]:(a[0]+b[0])/2,y:q?q[1]:(a[1]+b[1])/2,txt:svcHas(o.sys)?SVC_SYS[o.sys].n+' '+svcSize(o.sys,o.w,o.h):'Cable trunking '+o.w+'×'+o.h})}}
    else if(isDev(o)&&!isDevFloor(o)){const lv=devLevel(o,sof);if(lv.bot<lim)out.push({id:o.id,h:lv.bot,x:o.x,y:o.y,txt:SVC_DEV[o.shape].n+' ('+SVC_SYS[devSysOf(o)].code+')'})}
    /* a beam's underside: ARC-51 names beams */else if(isBeam(o)&&beamBot(o,sof)<lim)out.push({id:o.id,h:beamBot(o,sof),x:o.x,y:o.y,txt:'Beam '+beamText(o)})});
  return out.sort((p,q)=>p.h-q.h||p.y-q.y||p.x-q.x)}
const svcHC={key:'',oth:null};
function svcHeadAll(){ensureBld(S);const b=S.bld,nm=levelNames(b),act=roofMode?null:b.active,k=svcCcKey();
  if(!svcHC.oth||svcHC.key!==k){syncFloorOut(S);const keep=S.objs,m=new Map();try{b.levels.forEach(l=>{if(l.id===act)return;const objs=floorObjsOf(S,l.id);if(!objs)return;S.objs=objs;const c=lvVal(b,l,'ceiling');svcDatum={ceil:c,sof:c+Math.max(0,lvVal(b,l,'void'))};m.set(l.id,svcHeadFloor())})}finally{S.objs=keep;svcDatum=null}svcHC.oth=m;svcHC.key=k}
  return b.levels.map(l=>({lid:l.id,name:nm[l.id],list:l.id===act?svcHeadFloor():svcHC.oth.get(l.id)||[]}))}
function svcHeadHTML(){let F;try{F=svcHeadAll()}catch(e){console.error(e);return''}const tot=F.reduce((a,f)=>a+f.list.length,0),has=S.objs.some(o=>svcRun(o)||(isDev(o)&&!isDevFloor(o)))||tot>0;
  let h=`<div class="pv-row ${!has?'na':tot?'bad':'ok'}" data-svch><span class="mk">${!has?'?':tot?'✗':'✓'}</span><span style="flex:1"><b>Headroom under services · ${SVC_HEAD.rule}</b><br><span class="muted">${!has?'No services on this floor.':tot?`${tot} ${tot===1?'piece':'pieces'} with the underside below ${fmt(SVC_HEAD.min)} above the floor: ${F.filter(f=>f.list.length).map(f=>f.name+' '+f.list.length).join(' · ')}`:`Every run and device is ${fmt(SVC_HEAD.min)} or more above the floor, on every floor.`}</span></span></div>`;
  if(tot){h+='<div class="svch-list">';F.forEach(f=>{f.list.forEach((c,i)=>{h+=`<button type="button" class="svcc-row" data-svch-row="${i}" data-svch-lid="${f.lid}" style="display:block;width:100%;min-height:44px;text-align:left;padding:8px 10px;margin:4px 0 0;border:1px solid var(--line,#ccc);border-left:4px solid #e5484d;border-radius:var(--r-m);background:transparent;color:inherit;font:inherit;cursor:pointer">${esc(c.txt)}, underside ${fmt(c.h)} above the floor, ${esc(f.name)}</button>`})});h+='</div>'}
  return h+(has?`<p class="muted" style="margin-top:6px">${SVC_HEAD.cite}: every room, access route and circulation space has at least 2.0 m headroom, measured to the underside of any beam, duct, pipe or fitting. Measured from each floor's finished floor level. Floor items and plant are left out, and so is a drop: it stands over the plant or fitting it comes down to. Click a row to select the piece and zoom to it.</p>`:'')}
function svcHeadGo(lid,i){ensureBld(S);if(roofMode||lid!==S.bld.active)switchFloor(lid);const c=svcHeadFloor()[i];if(!c||!byId(c.id))return;sel=new Set([c.id]);const u=objBox(byId(c.id)),R=3000;
  const b={x0:Math.max(u.x0,c.x-R)-600,y0:Math.max(u.y0,c.y-R)-600,x1:Math.min(u.x1,c.x+R)+600,y1:Math.min(u.y1,c.y+R)+600};if(PHONE()&&P.insp){P.insp=false;applyDrawers()}if(is3D)render();else fitBox(b);renderInspector();toast(`${c.txt}: underside ${fmt(c.h)} above the floor, under the ${fmt(SVC_HEAD.min)} headroom of ${SVC_HEAD.rule}`)}
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-svch-row]');if(!b)return;svcHeadGo(b.dataset.svchLid,+b.dataset.svchRow)});
function svcHeadPanel(){const el=document.getElementById('chk-head');if(!el||$('#p-fire').hidden)return;const h=svcHeadHTML();if(el.dataset.h!==h){el.innerHTML=h;el.dataset.h=h}}
