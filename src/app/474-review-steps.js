/* ================= design review on a phone: one issue at a time, without losing the list ================= */
/* Audit, 23 Dec 2026: "On a phone, the reviewer loses the list after every issue". A tap on an issue closed Details, a message lay over the place it was about, and
   Details opened again on another tab. Now a strip above the bottom bar holds the issue: which one of how many, what it says, Fix and Accept, Next, and List, which
   opens Review at the line the person came from. On a wide screen the list stays beside the plan and the line looked at is marked. */
const RVS={id:null,i:0,acc:false,said:'',el:null};
/* the issues in the order the list shows them, for the discipline chosen there. A line that stands for several floors is one step */
function rvSeq(){const R=drvNow();if(!R)return[];const out=[];DRV_DISC.forEach(([k])=>{if(RVU.disc&&RVU.disc!==k)return;const by=new Map();R.issues.forEach(i=>{if(i.start||i.disc!==k)return;const f=i.floors.length>1?drvFl(i.floors):i.floor||'Whole building';if(!by.has(f))by.set(f,[]);by.get(f).push(i)});by.forEach(F=>out.push(...F))});
  return out.concat(drvStarts(R.issues).map(g=>g[0]))}
function rvShow(id){const n=rvSeq().findIndex(i=>i.id===id);Object.assign(RVS,{id,i:Math.max(0,n),acc:false,said:''});RVU.cur=id;rvStrip()}
function rvStep(d){const L=rvSeq();if(!L.length){rvBack();return}const at=L.findIndex(i=>i.id===RVS.id);let n=at>=0?at+d:RVS.i+(d<0?-1:0);n=(n+L.length)%L.length;drvGo(L[n].id)}
/* the ways out, marked from the strip: Done comes back to it, and Next goes on from there */
function rvExits(){const id=RVS.id;RVS.id=null;if(exmStart()){RVS.exits=id;rvStrip()}else rvShow(id)}
function rvExitsDone(){const id=RVS.exits;RVS.exits=null;if(!id)return false;const n=egressExits().length;if(!n){rvShow(id);return true}drvAgain();const still=!!rvSeq().some(i=>i.id===id);
  Object.assign(RVS,{id:'marked',i:RVS.i+(still?1:0),acc:false,said:`${n} exit${n>1?'s':''} marked on this floor.${EG.res&&!EG.res.err?` Longest walk ${(EG.res.worst/1000).toFixed(1)} m.`:''}`});rvStrip();return true}
function rvClose(){RVS.id=null;RVS.acc=false;rvStrip()}
/* the list again, open at the line this issue is on, or at the one that took its place */
function rvBack(){const L=rvSeq(),i=L.find(q=>q.id===RVS.id)||L[Math.min(RVS.i,L.length-1)];RVS.id=null;RVS.acc=false;RVU.cur=i?i.id:'';if(RVU.f!=='open')RVU.f='open';
  if(i){if(i.start)RVU.det.add('start');else{RVU.shut.delete(i.disc);RVU.more.add(i.disc+'|'+(i.floors.length>1?drvFl(i.floors):i.floor||'Whole building'))}}
  showTab('notes',true);renderNotes();rvStrip();rvRow()}
/* a phone shows two lines of Details: while the list of issues or the Schedule is open it gets more of the screen (a tap on an issue gives the plan back), and what a review found comes into view */
(()=>{const st=document.createElement('style');st.textContent='@media (max-width:820px) and (orientation:portrait){html:not(.kbd) #main:not(:has(#typ-note:not([hidden]))) #d-insp.drawer:is(:has(#p-notes:not([hidden]) [data-rvsum]),:has(#p-sch:not([hidden]))){max-height:58vh!important}.toast{width:max-content;max-width:calc(100% - 24px);box-sizing:border-box}}@media (pointer:coarse) and (max-height:500px){#main:has(.drawer:not([hidden]),.psheet:not([hidden])) .toast{left:calc(30vw - 8px);width:max-content;max-width:calc(60vw - 32px);box-sizing:border-box}}';document.head.appendChild(st)})();
function rvFound(){if(!PHONE())return;const e=$('#rv-box .rv-seg'),p=e&&e.closest('.db');if(p)p.scrollTop+=e.getBoundingClientRect().top-p.getBoundingClientRect().top-6}
function rvRow(){const r=RVU.cur&&[...document.querySelectorAll('#rv-box [data-rvi]')].find(e=>e.dataset.rvi===RVU.cur);if(r)r.scrollIntoView({block:'center'})}
/* clear of the strip: the place is shown in the part of the plan that can be seen above it */
function rvFit(b){const s=RVS.el,m=svg.getBoundingClientRect();if(!s||s.hidden||!m.height){fitBox(b);return}if(SU)suPushView();const padL=24,padT=70,padB=Math.max(110,m.bottom-s.getBoundingClientRect().top+14),aw=Math.max(100,W-2*padL),ah=Math.max(90,H-padT-padB);
  V.k=Math.min(aw/Math.max(1,b.x1-b.x0),ah/Math.max(1,b.y1-b.y0),1);V.x=b.x0-(padL+(aw-(b.x1-b.x0)*V.k)/2)/V.k;V.y=b.y0-(padT+(ah-(b.y1-b.y0)*V.k)/2)/V.k;applyView();render()}
/* called after every redraw and whenever a sheet opens or closes */
function rvStrip(){if(!RVS.id&&!RVS.el)return;let el=RVS.el;if(RVS.id&&(!PHONE()||!drvNow()||tool!=='select'||WALK.on||EXM.on))RVS.id=null;
  const on=!!RVS.id&&!P.insp&&!P.lib&&!msheetKind&&(!$('#ai-panel')||$('#ai-panel').hidden);
  if(!el){if(!on)return;el=RVS.el=document.createElement('div');el.id='rvstrip';el.setAttribute('role','region');el.setAttribute('aria-label','Design issue');$('#main').appendChild(el);
    el.addEventListener('click',e=>{const b=e.target.closest('[data-rvs]');if(!b)return;const k=b.dataset.rvs;if(k==='next')rvStep(1);else if(k==='prev')rvStep(-1);else if(k==='list')rvBack();else if(k==='x')rvClose();else if(k==='exm')rvExits();
      else if(k==='fix')partRun('plan',()=>{const r=drvFix(drvSet(RVS.id));if(r&&!drvFind(RVS.id))RVS.said=r.ok?'Done. Undo takes it back.':'';rvStrip()});
      else if(k==='acc'){RVS.acc=true;rvStrip();const i=$('#rvs-why');if(i)i.focus()}else if(k==='accno'){RVS.acc=false;if(document.activeElement)document.activeElement.blur();rvStrip()}else if(k==='accok')rvAccept();else if(k==='accall')rvAccept(true)});
    el.addEventListener('keydown',e=>{if(e.target.id==='rvs-why'&&e.key==='Enter'){e.preventDefault();rvAccept()}});
    const st=document.createElement('style');st.textContent=`#rvstrip{position:absolute;left:10px;right:10px;bottom:calc(var(--mb) + 6px);z-index:28;background:var(--panel);color:var(--ink);border-radius:var(--r-sheet);box-shadow:var(--shadow);padding:4px;box-sizing:border-box}#rvstrip[hidden]{display:none}
#rvstrip .rvs-h{display:flex;align-items:center;gap:8px;font-size:12.5px;color:var(--muted);padding-left:12px}#rvstrip .rvs-h span{flex:1;min-width:0}#rvstrip .rvs-h b{color:var(--ink)}
#rvstrip .rvs-t{font-size:14px;line-height:1.35;margin:0 6px 8px 0;max-height:5.4em;overflow:auto;overflow-wrap:anywhere;padding-left:12px}#rvstrip .rvs-b{display:flex;gap:8px;align-items:center}#rvstrip .rvs-b .gap{flex:1}
#rvstrip .btn{min-height:44px;min-width:44px}#rvstrip label{display:block;font-size:12.5px;color:var(--muted);margin:0 6px 8px 10px}#rvstrip input{display:block;width:100%;box-sizing:border-box;min-height:44px;font-size:16px;border:1px solid var(--ctl);border-radius:var(--r-pill);background:var(--panel);color:var(--ink);padding:0 14px;margin-top:4px}`;document.head.appendChild(st)}
  el.hidden=!on;if(!on)return;const L=rvSeq(),at=L.findIndex(i=>i.id===RVS.id),i=at>=0?L[at]:null;if(at>=0)RVS.i=at;if(document.activeElement&&document.activeElement.id==='rvs-why'&&RVS.acc&&i)return;
  const B=(k,t,c,l)=>`<button type="button" class="btn sm${c||''}" data-rvs="${k}"${l?` aria-label="${l}"`:''}>${t}</button>`;
  const h=`<div class="rvs-h">${L.length>1?B('prev','‹',' icon','Previous issue'):''}<span>${i?`<b>${at+1} of ${L.length}</b> · ${DRV_SEV[i.sev]} · ${esc(i.floors.length>1?drvFl(i.floors):i.floor||'Whole building')}`:`<b>${L.length} left</b>`}</span>${B('x','✕',' icon','Close this issue')}</div><div class="rvs-t">${i?esc(i.text):esc(RVS.said||'This one is no longer on the list.')}</div>`
    +(RVS.acc&&i?`<label>Why is this accepted?<input type="text" id="rvs-why" maxlength="300" placeholder="e.g. Agreed with the engineer" autocomplete="off"></label><div class="rvs-b">${B('accno','Cancel')}<span class="gap"></span>${(n=>n>1?B('accall',`All ${n} alike`,'',`Accept all ${n} issues like this`):'')(drvLike(i.id).length)}${B('accok','Accept',' primary','Accept issue')}</div>`
    :`<div class="rvs-b">${B('list','List','','Back to the list')}${i&&drvExit(i)?B('exm','Mark exits'):''}${i&&i.fix?B('fix',i.lay?'Lay out':'Fix'):''}${i?B('acc','Accept…'):''}<span class="gap"></span>${L.length&&!(i&&L.length===1)?B('next','Next ›',' primary','Next issue'):''}</div>`);
  if(el._h!==h){el.innerHTML=h;el._h=h}}
/* accepted: straight on to the next one. The reason is kept in the plan, as from the list */
function rvAccept(all){const f=$('#rvs-why'),why=f?f.value:'';if(!String(why).trim()){toast('Type a reason first');if(f)f.focus();return}const L=rvSeq(),n=L.findIndex(i=>i.id===RVS.id),nx=L[n+1]||L[0];if(f)f.blur();if(!drvAccept(all?drvLike(RVS.id):drvSet(RVS.id),why))return;RVS.acc=false;
  const M=rvSeq();if(!M.length){RVS.said='Accepted. Nothing else is open.';rvStrip();return}toast('Accepted');drvGo(M.some(i=>i.id===nx.id)?nx.id:M[Math.min(n,M.length-1)].id)}
