/* ================= services: drainage falls, and steps where falling runs join ================= */
/* Backlog item "Drainage falls" (20 Dec 2026). A typed piece can fall (448-services.js: fall, low). This file checks the falls of drainage against the
   two approved rules, and warns in Details where two joined pieces do not meet at one level.
   RULES (docs/rules/services.md, read at source, approved by the owner 20 Dec 2026). Only these figures are used:
     SVC-D18  drainage discharge pipes at least 100 mm, laid at a fall of 1:20 to 1:60: PUB Code of Practice on Sewerage and Sanitary Works 3rd ed.,
              cl. 4.3.3 and Table 7, page 20
     SVC-D23  horizontal condensate drain pipes from an AHU fall at least 1:100: BCA Green Mark 2021, Maintainability Section, New Non-Residential
              Buildings Technical Guide v2.1, 3.3.2a. and 3.5.2a.
   A CONDENSATE DRAIN is a drainage piece labelled "condensate", or one with an end on an air handling unit (library code AHU). Every other drainage
   piece is a discharge pipe under SVC-D18. The pipe size part of SVC-D18 is not checked here.
   STEPS. Two pieces of one system that end on the same point at different levels are joined by a vertical piece (a set, svcJoints). Where one of them
   falls, a difference of more than SVC_STEP mm there is shown in Details as a step: a falling pipe should carry on from where the one before it ends.
   SVC_STEP is a tolerance for drawing, not a rule. */
const SVC_FALLS={dr:{min:20,max:60,rule:'SVC-D18',cite:'PUB Code of Practice on Sewerage and Sanitary Works, 3rd ed., cl. 4.3.3 and Table 7'},
  cond:{max:100,rule:'SVC-D23',cite:'BCA Green Mark 2021 Maintainability Technical Guide v2.1, 3.3.2a. and 3.5.2a.'}};
const SVC_STEP=5;
/* is this drainage piece a condensate drain (from an AHU) */
function svcIsCond(o,objs){if(!o||o.sys!=='dr')return false;if(/condensate/i.test(o.label||''))return true;const tol=Math.max(50,(+o.w||0)/2);
  return(objs||S.objs).some(q=>q&&q.t==='item'&&q.code==='AHU'&&[o.pts[0],o.pts[o.pts.length-1]].some(p=>svcInItem(q,p,tol)))}
/* what is wrong with one drainage piece's fall, in words, or '' */
function svcFallWhy(o,objs){const F=svcFall(o),c=svcIsCond(o,objs),R=c?SVC_FALLS.cond:SVC_FALLS.dr,f=F?'1:'+r1(F.n):'';
  if(!F)return'level, no fall';if(c)return F.n>R.max+1e-9?`falls ${f}, shallower than 1:${R.max}`:'';
  return F.n>R.max+1e-9?`falls ${f}, shallower than 1:${R.max}`:F.n<R.min-1e-9?`falls ${f}, steeper than 1:${R.min}`:''}
/* one floor's drainage pieces whose fall is outside the rule: [{id, x, y, txt, cond}] */
function svcFallFloor(objs){const out=[];objs.forEach(o=>{if(!svcPiece(o)||o.sys!=='dr')return;const why=svcFallWhy(o,objs);if(!why)return;const c=svcIsCond(o,objs),a=o.pts[0],b=o.pts[1];
  out.push({id:o.id,x:(a[0]+b[0])/2,y:(a[1]+b[1])/2,cond:c,txt:`${c?'Condensate drain':'Drainage pipe'} ${svcSize('dr',o.w,o.h)}, ${why} (${c?SVC_FALLS.cond.rule:SVC_FALLS.dr.rule})`})});return out.sort((p,q)=>p.y-q.y||p.x-q.x)}
/* every floor, bottom first: [{lid, name, list}]. Kept until the plan changes */
const svcFC={key:'',v:null};
function svcFallAll(){ensureBld(S);const k=(typeof PLAN_REV!=='undefined'?PLAN_REV:0)+'|'+S.bld.active+'|'+(roofMode?1:0)+'|'+(curTab?curTab.id:'');if(svcFC.key===k&&svcFC.v)return svcFC.v;
  const b=S.bld,nm=levelNames(b);if(!roofMode)syncFloorOut(S);const out=b.levels.map(l=>{const objs=!roofMode&&l.id===b.active?S.objs:floorObjsOf(S,l.id);return{lid:l.id,name:nm[l.id],list:objs?svcFallFloor(objs):[],n:objs?objs.filter(o=>svcPiece(o)&&o.sys==='dr').length:0}});
  svcFC.key=k;svcFC.v=out;return out}
/* ---- Checks: the row ---- */
function svcFallHTML(){let F;try{F=svcFallAll()}catch(e){console.error(e);return''}const tot=F.reduce((a,f)=>a+f.list.length,0),has=F.some(f=>f.n);
  let h=`<div class="pv-row ${!has?'na':tot?'bad':'ok'}" data-svcf><span class="mk">${!has?'?':tot?'✗':'✓'}</span><span style="flex:1"><b>Drainage falls · ${SVC_FALLS.dr.rule}</b><br><span class="muted">${!has?'No drainage pipes on any floor.':tot?`${tot} drainage ${tot===1?'pipe':'pipes'} with a fall outside the rule: ${F.filter(f=>f.list.length).map(f=>f.name+' '+f.list.length).join(' · ')}`:'Every drainage pipe falls within the rule, on every floor.'}</span></span></div>`;
  if(tot){h+='<div class="svcf-list">';F.forEach(f=>{f.list.forEach((c,i)=>{h+=`<button type="button" class="svcc-row" data-svcf-row="${i}" data-svcf-lid="${f.lid}" style="display:block;width:100%;min-height:44px;text-align:left;padding:8px 10px;margin:4px 0 0;border:1px solid var(--line,#ccc);border-left:4px solid #e5484d;border-radius:var(--r-m);background:transparent;color:inherit;font:inherit;cursor:pointer">${esc(c.txt)}, ${esc(f.name)}</button>`})});h+='</div>'}
  return h+(has?`<p class="muted" style="margin-top:6px">${SVC_FALLS.dr.rule}, ${SVC_FALLS.dr.cite}: drainage discharge pipes are laid at a fall of 1:20 to 1:60. ${SVC_FALLS.cond.rule}, ${SVC_FALLS.cond.cite}: condensate drains from an AHU fall at least 1:100 (a drainage pipe labelled condensate, or one with an end on an AHU). Set a pipe's fall in Details. Click a row to select the pipe and zoom to it.</p>`:'')}
function svcFallPanel(){const el=document.getElementById('chk-fall');if(!el||$('#p-fire').hidden)return;const h=svcFallHTML();if(el.dataset.h!==h){el.innerHTML=h;el.dataset.h=h}}
function svcFallGo(lid,i){ensureBld(S);if(roofMode||lid!==S.bld.active)switchFloor(lid);const F=svcFallAll().find(f=>f.lid===lid),c=F&&F.list[i];if(!c||!byId(c.id))return;sel=new Set([c.id]);const u=objBox(byId(c.id)),R=3000;
  const b={x0:Math.max(u.x0,c.x-R)-600,y0:Math.max(u.y0,c.y-R)-600,x1:Math.min(u.x1,c.x+R)+600,y1:Math.min(u.y1,c.y+R)+600};if(PHONE()&&P.insp){P.insp=false;applyDrawers()}if(is3D)render();else fitBox(b);renderInspector();toast(c.txt)}
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-svcf-row]');if(!b)return;svcFallGo(b.dataset.svcfLid,+b.dataset.svcfRow)});
/* ---- Details: steps where this piece joins another of its system end to end ---- */
/* [{e, q, here, there, d}]: at this piece's end e (0 start, 1 end) the piece q ends at a level d mm away; only where one of the two falls */
function svcSteps(o){if(!svcPiece(o))return[];const out=[],fam=svcFam(o.sys),lv=svcLevel(o);
  S.objs.forEach(q=>{if(q===o||!svcPiece(q)||svcFam(q.sys)!==fam||(!svcFall(o)&&!svcFall(q)))return;const lq=svcLevel(q);
    [0,1].forEach(e=>{const p=o.pts[e];[0,1].forEach(f=>{const r=q.pts[f];if(Math.abs(p[0]-r[0])>=1||Math.abs(p[1]-r[1])>=1)return;const d=lq.e[f].bot-lv.e[e].bot;if(Math.abs(d)>SVC_STEP)out.push({e,q,here:lv.e[e].bot,there:lq.e[f].bot,d})})})});return out}
function svcStepHTML(o){const L=svcSteps(o),nm=['start','end'];
  return`<div data-svcsteps>${L.map(x=>`<p class="muted" data-svcstep-w style="color:var(--bad,#c0392b)">Step at the ${nm[x.e]}: this run's underside there is ${fmt(Math.round(x.here))} above the floor and the joined ${esc(svcRunName(x.q))}'s is ${fmt(Math.round(x.there))} (${fmt(Math.round(Math.abs(x.d)))} mm apart). A falling pipe carries on from the level where the one before it ends.</p><div class="row"><button class="btn sm" type="button" data-svcstep="${x.e}" data-q="${x.q.id}">Line up with it</button></div>`).join('')}</div>`}
/* move this piece up or down, its fall kept, so its end meets the other piece's level there */
function svcStepFix(o,e,qid){const x=svcSteps(o).find(s=>s.e===e&&s.q.id===qid);if(!x)return false;const lv=svcLevel(o);checkpoint();svcSetHi(o,lv.bot+x.d,lv.by,lv.sof);markDirty();clashDirty=true;svcClashDirty=true;render();renderInspector();schedule3D();return true}
$('#p-sel').addEventListener('click',e=>{const b=e.target.closest('[data-svcstep]');if(!b)return;const o=selList()[0];if(o&&svcStepFix(o,+b.dataset.svcstep,b.dataset.q))toast('Lined up: the underside of its high end is now '+fmt(Math.round(svcLevel(o).bot))+' above the floor')});

/* new drainage pipes drawn with the Services tool start at 1:60 (owner, 20 Dec 2026), the shallowest fall the approved rule SVC-D18 allows (PUB COP Sewerage and Sanitary Works, Table 7: 1:20 to 1:60).
   The stored level is the high end, so each later piece starts where the one before ended */
const SVC_FALL_NEW=60;
/* n: another fall (the AI's "fall"); any: every system, not only drainage */
function svcFallNew(out,n,any){n=n>0?n:SVC_FALL_NEW;let acc=0;out.forEach(o=>{if(!o||(!any&&o.sys!=='dr')||!Array.isArray(o.pts)||o.pts.length!==2)return;const L=Math.hypot(o.pts[1][0]-o.pts[0][0],o.pts[1][1]-o.pts[0][1]);o.fall=n;delete o.low;
  if(acc){if(o.z!=null)o.z=Math.round((o.z-acc)*10)/10;else if(o.sd!=null)o.sd=Math.round((o.sd+acc)*10)/10;else if(o.drop!=null)o.drop=Math.round((o.drop+acc)*10)/10}acc+=L/n})}
