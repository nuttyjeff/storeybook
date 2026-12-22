/* ================= services: one bend style for a whole floor ================= */
/* A run keeps the bend style it was drawn with, and runs drawn before bend styles stay square, changed one connected run at a time (459-services-bends.js).
   This sets 90°, 45° or Curved for every run on the floor, or for one system, as one undo step, and says what it did to the clashes: a wider bend takes
   more room, so it can meet something the square step cleared. It changes no route and no level. On a typical floor it is every typical floor, as any edit. */
let svcBfSys='';/* which system the buttons act on; '' is every one */
const svcBfKey=c=>c.kind+'|'+[c.a,c.b].filter(Boolean).sort().join('|');
/* the work, with no undo step: {n pieces on the floor, ch changed, neu clashes that were not there, gone clashes that no longer are} */
function svcBendFloorDo(v,sys){const L=S.objs.filter(o=>svcPiece(o)&&(!sys||o.sys===sys)),ch=L.filter(o=>o.bend!==v);if(!ch.length)return{n:L.length,ch:0,neu:[],gone:0};
  const was=svcClashFresh().map(svcBfKey),had=new Set(was);ch.forEach(o=>{o.bend=v});clashDirty=true;const now=svcClashFresh(),at=new Set(now.map(svcBfKey));
  return{n:L.length,ch:ch.length,neu:now.filter(c=>!had.has(svcBfKey(c))),gone:[...had].filter(k=>!at.has(k)).length}}
const svcBfWhat=(n,sys)=>`${n} ${sys?SVC_SYS[sys].n.toLowerCase()+' ':''}${n===1?'piece':'pieces'}`;
function svcBfText(v,sys,R){const fl=S.bld?levelNames(S.bld)[S.bld.active]:'this floor';if(!R.n)return sys?`No ${SVC_SYS[sys].n.toLowerCase()} on ${fl}`:`No service runs on ${fl}`;if(!R.ch)return`Every ${sys?SVC_SYS[sys].n.toLowerCase()+' piece':'service run'} on ${fl} has ${SVC_BEND_N[v]} bends already`;
  return`${SVC_BEND_N[v]} bends on ${svcBfWhat(R.ch,sys)}, ${fl}. ${R.neu.length?`${R.neu.length} new ${R.neu.length===1?'clash':'clashes'}: see Checks, or Undo`:'No new clashes'}${R.gone?`, ${R.gone} cleared`:''}.`}
function svcBendFloor(v,sys){if(roofMode){toast('Bends are set on a floor, not on the roof');return null}if(!svcBendOk(v))return null;sys=svcHas(sys)?sys:'';const snap=snapState(),R=svcBendFloorDo(v,sys);
  if(R.ch){pushPast(snap);future=[];markDirty();svcClashDirty=true;render();renderInspector();schedule3D();svcClashPanel()}toast(svcBfText(v,sys,R));return R}
/* the row of buttons, in Details for a run and for the Services tool. own: the system offered beside every one */
function svcBendFloorHTML(own){const s=svcBfSys===own?own:'';return`<div class="sec">Bends on this floor</div><div class="fld"><label class="full">Change<select data-bf="sys"><option value=""${s?'':' selected'}>Every service</option><option value="${own}"${s?' selected':''}>${SVC_SYS[own].n} only</option></select></label></div>
  <div class="row" role="group" aria-label="Bends on this floor">${['90','45','c'].map(k=>`<button class="btn sm" type="button" data-bf="${k}">${SVC_BEND_N[k]}</button>`).join('')}</div><p class="muted">Sets every run at once, as one undo step, and counts the clashes it makes.</p>`}
$('#p-sel').addEventListener('change',e=>{if(e.target.dataset.bf==='sys'){e.stopPropagation();svcBfSys=e.target.value}});
$('#p-sel').addEventListener('click',e=>{const b=e.target.closest('button[data-bf]');if(b){e.stopPropagation();svcBendFloor(b.dataset.bf,svcBfSys)}});
/* the AI command {"do":"bends","style":"45",["system":"sa"]} (458-services-ai.js) */
function svcAiBends(c){if(roofMode)throw new Error('bends are set on a floor, not on the roof');const v=svcAiBend(c.style);if(!v)throw new Error('bends needs "style": "90", "45" or "curved"');const sys=c.system!=null?svcAiSys(c.system):'',R=svcBendFloorDo(v,sys);if(!R.n)throw new Error('no runs of that kind on this floor');return svcBfText(v,sys,R)}
