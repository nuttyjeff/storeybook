/* ================= inspector ================= */
const panes={sel:'#p-sel',sch:'#p-sch',und:'#p-und',bld:'#p-bld',notes:'#p-notes',fire:'#p-fire',secz:'#p-secz'};
const PHONE=()=>matchMedia('(max-width:820px), (pointer:coarse) and (max-height:500px)').matches;
function openInsp(){if(!P.insp){P.insp=true;if(W<1100)P.lib=false;savePrefs();applyDrawers()}}
function showTab(t,explicit){if(!P.insp&&(explicit||!PHONE()))openInsp();Object.entries(panes).forEach(([k,s])=>{$(s).hidden=k!==t;/* Security is part of Checks, so Checks stays lit while it is open */$('#tab-'+k).classList.toggle('on',k===t||(k==='fire'&&t==='secz'))});{const tb=$('#tab-'+t);if(tb&&tb.scrollIntoView)try{tb.scrollIntoView({inline:'nearest',block:'nearest'})}catch(e){}}if(t==='sch')renderSchedule();if(t==='und')renderUnderPanel();if(t==='sel')renderInspector();if(t==='bld')renderBldPanel();if(t==='notes')renderNotes();if(t==='fire')renderFire();if(t==='secz')renderSecz()}
$$('.tabs [data-tab]').forEach(b=>b.addEventListener('click',()=>showTab(b.dataset.tab)));
/* the Details tab row scrolls sideways: arrows at the ends when it overflows, the mouse wheel scrolls it, and the open tab is kept in view */
{const tb=$('#d-insp .tabs');if(tb){const w=document.createElement('div');w.className='tabsw';tb.parentNode.insertBefore(w,tb);
  const mk=(c,l,t)=>{const b=document.createElement('button');b.type='button';b.className='tabs-arr '+c;b.setAttribute('aria-label',l);b.innerHTML=t;b.hidden=true;return b};
  const L=mk('l','Scroll tabs left','‹'),Rt=mk('r','Scroll tabs right','›');w.append(L,tb,Rt);
  const upd=()=>{const o=tb.scrollWidth>tb.clientWidth+2;w.classList.toggle('ovf',o);L.hidden=!o||tb.scrollLeft<4;Rt.hidden=!o||tb.scrollLeft+tb.clientWidth>=tb.scrollWidth-4};
  tb.addEventListener('scroll',upd,{passive:true});try{new ResizeObserver(upd).observe(tb)}catch(e){addEventListener('resize',upd)}
  const go=d=>{try{tb.scrollBy({left:d*Math.max(110,tb.clientWidth*0.6),behavior:'smooth'})}catch(e){tb.scrollLeft+=d*120}};L.addEventListener('click',()=>go(-1));Rt.addEventListener('click',()=>go(1));
  tb.addEventListener('wheel',e=>{if(tb.scrollWidth<=tb.clientWidth)return;const d=Math.abs(e.deltaY)>Math.abs(e.deltaX)?e.deltaY:e.deltaX;if(!d)return;tb.scrollLeft+=d;e.preventDefault()},{passive:false});upd()}}

/* open the Notes tab on a pin and put the cursor in its comment (double-tap a pin, or drop a new one) */
function openPin(id){pinSel=id;if(PME.ids.has(id))pmeAsk(id);secSel=false;sel.clear();render();renderInspector();showTab('notes',true);renderNotes();
  /* the sheet may re-render once more while it opens, which drops focus; focus now and again a moment later */
  const foc=()=>{const ta=$$('#p-notes textarea[data-pintext]').find(e=>e.dataset.pintext===id);if(ta&&document.activeElement!==ta){ta.closest('.pin-item').scrollIntoView({block:'nearest'});ta.focus()}};clearTimeout(pinFocT[0]);clearTimeout(pinFocT[1]);pinFocT=[setTimeout(foc,60),setTimeout(foc,320)]}
/* a key or press after the pin opens cancels the late focus retry, so it never grabs focus from what the user did next */
let pinFocT=[];['keydown','pointerdown'].forEach(t=>document.addEventListener(t,e=>{if(pinFocT.length&&!(e.target.closest&&e.target.closest('[data-pin],#p-notes'))){clearTimeout(pinFocT[0]);clearTimeout(pinFocT[1]);pinFocT=[]}},true));
/* ---- review: pinned comments with a number that never changes, who raised them and when, resolve, replies, a filter and an export ---- */
function pinNo(p){return p.no||((S.pins||[]).indexOf(p)+1)}
/* the name on a comment (audit, 23 Dec 2026: comments carried no name unless a separate box was found). Asked once, under the first comment or reply written; kept in this browser. No name
   is an answer too, and is not asked about again. PME: what was written here before the name was known, to be signed when it is */
const PME={at:null,ids:new Set()};
const pmeWants=()=>!P.me&&!P.meNo;
function pmeAsk(id){if(!pmeWants()){PME.at=null;return}/* passed over once: that is an answer */if(PME.at&&PME.at!==id){P.meNo=1;savePrefs();PME.at=null;return}PME.at=id}
function pmeSign(){if(!P.me)return;let n=0;(S.pins||[]).forEach(p=>{if(!p.by&&PME.ids.has(p.id)){p.by=P.me;n++}(p.replies||[]).forEach(r=>{if(r&&!r.by&&PME.ids.has(p.id+'|'+r.at)){r.by=P.me;n++}})});if(n)markDirty()}
function pmeDone(name){name=String(name||'').trim().slice(0,PIN_LIM.me);if(name)P.me=name;else P.meNo=1;savePrefs();PME.at=null;pmeSign();if(document.activeElement)document.activeElement.blur();renderNotes()}
const pmeRow=p=>PME.at===p.id&&pmeWants()?`<div class="pin-me" data-pinme="${esc(p.id)}"><span class="muted">Your name, shown on your comments</span><div class="pin-me-r"><input type="text" maxlength="${PIN_LIM.me}" placeholder="Name" aria-label="Your name, shown on your comments" autocomplete="name"><button class="btn sm primary" type="button" data-pinmeok>Use it</button><button class="btn sm" type="button" data-pinmeno>No name</button></div></div>`:'';
{const st=document.createElement('style');st.textContent='.pin-me{margin:6px 0 8px}.pin-me-r{display:flex;gap:6px;align-items:center;margin-top:4px}.pin-me input{flex:1 1 60px;min-width:0;box-sizing:border-box;min-height:32px;padding:4px 12px;border:1px solid var(--line);border-radius:var(--r-m);background:var(--panel);color:var(--ink)}.pin-me .btn{flex:none}@media (pointer:coarse),(max-width:820px){.pin-me .btn,.pin-me input{min-height:44px!important}}/* a phone held upright: room for the question under the comment */@media (max-width:820px) and (min-height:501px){#main:has(#p-notes:not([hidden]) .pin-item.sel.pin-w .pin-me) #d-insp{max-height:46vh!important}}';document.head.appendChild(st)}
function newPin(x,y){S.pins=S.pins||[];const no=S.pins.reduce((m,p)=>Math.max(m,pinNo(p)),0)+1;const pid=uid();PME.ids.add(pid);return{id:pid,x,y,text:'',done:false,lv:(S.bld?(roofMode?topLevel():bldLevel(S)).id:null),...(roofMode?{roof:1}:{}),no,by:P.me||'',at:new Date().toISOString()}}
/* the floor a pin is on, by name, and the way there. A pin on the roof is on the roof, not on the floor under it */
const pinFloor=(p,nm)=>p.roof?'Roof':nm&&p.lv?nm[p.lv]||'':'';
function pinGoFloor(p){if(!S.bld)return;if(p.roof){if(!roofMode)switchFloor('roof');return}if(roofMode)switchFloor(S.bld.active);if(p.lv&&p.lv!==curLv()&&S.bld.levels.some(l=>l.id===p.lv))switchFloor(p.lv)}
const dstr=t=>{const d=new Date(t);return isNaN(d)?'':d.toLocaleDateString('en-SG',{day:'numeric',month:'short',year:'numeric'})};
/* a pin shows as resolved once its change is kept: while the assistant's change for it still waits for Accept or Undo it shows as waiting (581-pin-ask.js) */
const pinDone=p=>!!p.done&&!(typeof pinAskState==='function'&&pinAskState(p)==='wait');
function revPins(){const allF=!!P.revAll&&!!S.bld;return allF?(S.pins||[]):visPins()}
/* part: drawn round the box a person is typing in, which is left alone (581, when an answer lands) */
function renderNotes(part){const el=$('#p-notes');if(!el)return;const held=el.contains(document.activeElement)&&/^(TEXTAREA|INPUT)$/.test(document.activeElement.tagName);if(held&&part!==true)return;
  const nm=S.bld?levelNames(S.bld):null,cl=curLv(),f=['open','done','all'].includes(P.revF)?P.revF:'all',allF=!!P.revAll&&!!S.bld,base=revPins();
  const ps=base.filter(p=>f==='all'||(f==='open'?!pinDone(p):pinDone(p))),nO=base.filter(p=>!pinDone(p)).length,nR=base.length-nO;
  let h=`<div id="rv-box">${drvHTML()}</div><div class="sec">Comments${S.bld&&!allF?` · ${roofMode?'Roof':nm[cl]}`:''}</div>
  <div class="fld"><label>Your name, shown on comments<input type="text" id="rev-me" value="${esc(P.me||'')}" maxlength="${PIN_LIM.me}" placeholder="e.g. Jeff, BI" autocomplete="name"></label><span></span></div>
  <div class="rev-bar"><div class="seg" role="group" aria-label="Show comments">${[['open',`Open ${nO}`],['done',`Resolved ${nR}`],['all',`All ${base.length}`]].map(([k,n])=>`<button type="button" class="btn sm${f===k?' on':''}" data-revf="${k}" aria-pressed="${f===k}">${n}</button>`).join('')}</div>${S.bld?`<label class="muted rev-all"><input type="checkbox" id="rev-all"${allF?' checked':''}> All floors</label>`:''}</div>
  <div class="row"><button class="btn sm" type="button" data-rev="csv">Export review</button><button class="btn sm" type="button" data-rev="copy">Copy for Excel</button></div>`;
  if(!base.length)h+=`<p class="muted">Use the <b>Pin</b> tool, then click the plan to drop a review comment where it belongs${S.bld&&!allF?' on this floor':''}. Each pin keeps its number, who raised it and when.</p>`;
  else if(!ps.length)h+=`<p class="muted">No ${f==='open'?'open':'resolved'} comments.</p>`;
  else h+=ps.map(p=>{/* a pin's id and number can come from someone else's file: both are made safe here as well as on opening (060) */const id=esc(p.id),no=Number(pinNo(p))||0,dn=pinDone(p),asked=typeof pinAskState==='function'&&pinAskState(p)==='asked';return`<div class="pin-item${dn?' done':''}${pinSel===p.id?' sel':''}${typeof pinAskCls==='function'?pinAskCls(p):''}"><div class="pin-hd"><span class="pin-no">${dn?'✓':no}</span><label class="muted" style="font-size:12px;display:flex;gap:5px;align-items:center"><input type="checkbox" data-pindone="${id}"${dn?' checked':''} style="width:auto"> Resolved</label><span style="flex:1"></span><button class="btn sm" type="button" data-pingo="${id}">Locate</button><button class="btn sm ghost" type="button" data-pindel="${id}">Delete</button></div>
    <div class="pin-meta muted">#${no}${(allF||p.roof)&&pinFloor(p,nm)?` · ${esc(pinFloor(p,nm))}`:''}${p.by?` · ${esc(p.by)}`:''}${p.at?` · ${dstr(p.at)}`:''}${dn&&p.doneAt?` · resolved${p.doneBy?' by '+esc(p.doneBy):''} ${dstr(p.doneAt)}`:''}</div>
    <textarea data-pintext="${id}" data-keepfocus maxlength="${PIN_LIM.box}" placeholder="What needs checking or fixing here… Add @ai to ask the assistant">${esc(p.text||'')}</textarea>${pmeRow(p)}
    ${typeof pinAskRow==='function'?pinAskRow(p):''}
    ${(p.replies||[]).filter(r=>r&&typeof r==='object').map(r=>`<div class="pin-rep${r.ai?' ai':''}"><b>${esc(r.by||'Reply')}</b> <span class="muted">${dstr(r.at)}</span><div>${esc(r.text)}</div></div>`).join('')}
    <div class="pin-reply"><input type="text" data-pinrep="${id}" maxlength="${PIN_LIM.box}" placeholder="${asked?'Answer the assistant here':'Reply, or ask with @ai'}" aria-label="Reply to comment ${no}"><button class="btn sm" type="button" data-pinrepgo="${id}">${asked?'Answer':'Reply'}</button></div></div>`}).join('');
  h+=`<div class="sec">Notes for this plan</div><textarea id="plan-notes" class="notes-ta" placeholder="Design notes, assumptions, to-dos, references for this plan...">${esc(S.notes||'')}</textarea><p class="muted">Saved with the plan and in the .json file.</p>`;
  if(held)return pinNotesPart(el,h);/* a reply typed and not yet sent stays in its box */const kept=$$('#p-notes [data-pinrep]').filter(e=>e.value).map(e=>[e.dataset.pinrep,e.value]);el.innerHTML=h;if(kept.length)$$('#p-notes [data-pinrep]').forEach(e=>{const k=kept.find(x=>x[0]===e.dataset.pinrep);if(k)e.value=k[1]})}
function reviewRows(){const nm=S.bld?levelNames(S.bld):null;const rows=[['Plan',S.name],['Exported',new Date().toLocaleString('en-SG')],[],['No','Floor','Status','Comment','Raised by','Raised on','Resolved by','Resolved on','Replies','X mm','Y mm','Assistant']];
  (S.pins||[]).slice().sort((a,b)=>pinNo(a)-pinNo(b)).forEach(p=>rows.push([pinNo(p),pinFloor(p,nm),pinDone(p)?'Resolved':'Open',p.text||'',p.by||'',p.at?dstr(p.at):'',pinDone(p)?p.doneBy||'':'',pinDone(p)&&p.doneAt?dstr(p.doneAt):'',(p.replies||[]).filter(r=>r&&typeof r==='object').map(r=>`${r.by||'Reply'} (${dstr(r.at)}): ${r.text}`).join(' | '),Math.round(p.x),Math.round(p.y),/* what the assistant did with it, when it was asked from the pin (581) */p.ai&&p.ai.st==='done'&&pinDone(p)?'Done':p.ai&&p.ai.st==='failed'&&!p.done?'Could not':'']));return rows}
function addReply(id){const inp=$$('#p-notes [data-pinrep]').find(e=>e.dataset.pinrep===id),t=inp&&inp.value.trim();const p=(S.pins||[]).find(x=>x.id===id);if(!t||!p)return;if((p.replies||[]).length>=PIN_LIM.talk){toast(`A pin holds ${PIN_LIM.talk} replies. Drop a new pin beside it to go on.`);return}checkpoint();const at=new Date().toISOString();p.replies=(p.replies||[]).concat([{by:P.me||'',at,text:t}]);PME.ids.add(id+'|'+at);pmeAsk(id);markDirty();inp.value='';inp.blur();renderNotes()}
/* plan notes are part of the plan: one Undo step for each time the box is edited (found by the random-session test, 1 Dec 2026) */let notesPre=null;
$('#p-notes').addEventListener('focusout',e=>{if(e.target.id==='plan-notes'&&notesPre!=null){if(snapState()!==notesPre){pushPast(notesPre);future=[]}notesPre=null}});
$('#p-notes').addEventListener('input',e=>{if(e.target.id==='plan-notes'){if(notesPre==null)notesPre=snapState();S.notes=e.target.value;markDirty();return}if(e.target.id==='rev-me'){P.me=e.target.value.trim();savePrefs();return}if(e.target.closest('.pin-me'))return;const pt=e.target.dataset.pintext;if((pt||e.target.dataset.pinrep)&&e.target.value.length>=PIN_LIM.box)toast('A comment holds 10,000 characters. Anything past that was not added: put the rest in a reply or another pin.');if(pt){const p=(S.pins||[]).find(x=>x.id===pt);if(p){p.text=e.target.value;markDirty()}}});
$('#p-notes').addEventListener('change',e=>{const pd=e.target.dataset.pindone;if(pd){const p=(S.pins||[]).find(x=>x.id===pd);if(p){checkpoint();p.done=e.target.checked;if(p.done){p.doneAt=new Date().toISOString();p.doneBy=P.me||''}else{delete p.doneAt;delete p.doneBy}markDirty();render();renderNotes()}return}
  if(e.target.id==='rev-me'&&P.me){PME.at=null;pmeSign();e.target.blur();renderNotes();return}
  if(e.target.id==='rev-all'){P.revAll=e.target.checked;savePrefs();e.target.blur();renderNotes();render()}});
$('#p-notes').addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.closest('.pin-me')&&e.target.tagName==='INPUT'){e.preventDefault();pmeDone(e.target.value);return}const r=e.target.dataset&&e.target.dataset.pinrep;if(r&&e.key==='Enter'){e.preventDefault();addReply(r)}});
$('#p-notes').addEventListener('click',e=>{const me=e.target.closest('[data-pinmeok],[data-pinmeno]');if(me){const i=me.closest('.pin-me').querySelector('input');if('pinmeok'in me.dataset&&!i.value.trim()){toast('Type your name, or choose No name');i.focus();return}pmeDone('pinmeno'in me.dataset?'':i.value);return}
  const go=e.target.closest('[data-pingo]'),del=e.target.closest('[data-pindel]'),rf=e.target.closest('[data-revf]'),rv=e.target.closest('[data-rev]'),rp=e.target.closest('[data-pinrepgo]');
  if(rf){P.revF=rf.dataset.revf;savePrefs();renderNotes();return}
  if(rp){addReply(rp.dataset.pinrepgo);return}
  if(rv){if(rv.dataset.rev==='csv')saveText((S.name||'plan').replace(/[\\/:*?"<>|]+/g,'-')+' review.csv','﻿'+toCSV(reviewRows()),'text/csv','.csv','CSV file').then(r=>{if(r)toast('Review exported')});else{const t=reviewRows().map(r=>r.join('\t')).join('\n');try{navigator.clipboard.writeText(t).then(()=>toast('Copied. Paste into Excel.'),()=>toast('Copy was blocked here. Use Export review.'))}catch(err){toast('Copy was blocked here. Use Export review.')}}return}
  if(go){const p=(S.pins||[]).find(x=>x.id===go.dataset.pingo);if(p){pinGoFloor(p);pinSel=p.id;/* as Zoom Selection does: the view closes in to 3 m round the pin, the pin in the middle (581) */if(!is3D&&typeof PINASK!=='undefined'){const R=svg.getBoundingClientRect();V.k=Math.min(1,Math.max(100,Math.min(R.width,R.height)-180)/(2*PINASK.zoom))}centerOn(p.x,p.y);render();renderNotes()}return}
  if(del){const id=del.dataset.pindel;checkpoint();S.pins=(S.pins||[]).filter(p=>p.id!==id);if(pinSel===id)pinSel=null;markDirty();render();renderNotes();return}});
const ICON={ccw:'<svg class="ic" viewBox="0 0 24 24"><path d="M4 11a8 8 0 1 1 2.3 5.7"/><path d="M4 4v7h7"/></svg>',cw:'<svg class="ic" viewBox="0 0 24 24"><path d="M20 11a8 8 0 1 0-2.3 5.7"/><path d="M20 4v7h-7"/></svg>'};
/* plain-language help for the parameters in the Details panel, keyed by the label text (minus units) */
const PARAM_INFO={
  'floor to ceiling':'Clear height inside the room, from the finished floor up to the ceiling.',
  'ceiling void':'Hidden space above the ceiling for ducts, pipes and cabling.',
  'false ceiling height':'Rooms in this plan are open to the slab. This is the height above the floor at which a false ceiling starts when you add one to a room, and the ceiling of a room set to use the floor\'s ceiling.',
  'void above it, to the slab':'The space between that height and the underside of the slab. The two together are the floor to slab height: services hang from the slab.',
  'slab':'Thickness of the concrete floor slab for each storey.',
  'slab above':'Thickness of the concrete slab sitting on top of this floor.',
  'b1 to l1 slab':'Thickness of the slab between the first basement and the ground floor (L1).',
  'roof slab':'Thickness of the concrete roof slab at the top of the building.',
  'parapet':'Low wall running around the edge of the roof.',
  'floor to floor':'Total height of this storey, from one floor surface to the next. Equals floor to ceiling + ceiling void + slab above. Changing it adjusts the floor-to-ceiling height.',
  'ceiling':'Floor-to-ceiling height for this floor only. Blank uses the building default.',
  'void':'Ceiling void for this floor only. Blank uses the building default.',
  'width':'Side-to-side size of the object, in millimetres.',
  'depth':'Front-to-back size of the object, in millimetres.',
  'height':'Height of the object, in millimetres.',
  'angle':'Rotation on the plan, in degrees. 0 faces up.',
  'centre x':'Horizontal position of the object’s centre, in millimetres.',
  'centre y':'Vertical position of the object’s centre, in millimetres.',
  'label on plan':'Text shown on this item in the drawing. Blank uses its default name.',
  'seats':'Number of seats this item provides, counted in the schedule.',
  'unit rate':'Cost per unit, used to price the schedule. Optional.',
  'clear front':'Clearance to keep in front of the item, e.g. for a chair or access.',
  'clear back':'Clearance to keep behind the item.',
  'category':'Groups the item in the schedule and the library.',
  'code':'Short reference code for the item, shown in the schedule.',
  'leg width':'Width of the short leg of an L-shaped item.',
  'sill height':'Height of the window sill above the floor.',
  'glass height':'Height of the glass pane.',
  'drop below ceiling':'How far the item hangs below the ceiling.',
  'coverage radius':'Radius of the coverage circle drawn on the plan. 0 turns it off.',
  'facing':'Direction the camera points, in degrees.',
  'tilt down':'How far the camera tilts downward, in degrees.',
  'range':'How far the camera can see, in millimetres.',
  'field of view':'Width of the camera’s view angle, in degrees.',
  'height above slab':'Height of the raised floor above the structural slab.',
  'name':'Name of the room, shown on the plan and in schedules.',
  'thickness':'Thickness of the wall, in millimetres.',
  'length':'Length of the wall segment, in millimetres.',
  'size':'Text size, in millimetres.',
  'text':'The words shown on the label.',
  'entitlement':'Rank entitlement to compare the room area against (from the MIG).',
  'rows':'Number of rows in the array.',
  'columns':'Number of columns in the array.',
  'gap across':'Spacing between columns, in millimetres.',
  'gap down':'Spacing between rows, in millimetres.'
};
/* touch screens: the − and + buttons sit in a row under the number, not over it. The finger-size rule made them 40 px each, wider than the room
   left inside the field, so they covered the number and a tap meant for typing pressed − (found on an iPad, 26 Nov 2026). Beside the number
   there was no room to show five digits, so they go underneath. (#stp-none never exists:
   it only lifts these rules above the finger-size rule) */
(()=>{const st=document.createElement('style');st.textContent=`html.touch :is(#stp-none,body) label.has-stp>input{width:100%!important;padding-right:10px!important;min-height:40px;box-sizing:border-box}
html.touch :is(#stp-none,body) label.has-stp>.stp{position:static;display:flex;gap:8px;margin-top:6px}
html.touch :is(#stp-none,body) label.has-stp>.stp>button{flex:1;width:auto!important;min-width:40px!important;height:40px!important;min-height:40px!important}`;document.head.appendChild(st)})();
/* room fills are a little see-through, so where two rooms overlap it shows darker; outlines sit on top of every fill and never take a click */
(()=>{const st=document.createElement('style');st.textContent=`.room-fill{stroke:none!important}.room-f.room-fill:not(.mig-over):not(.mig-under){fill-opacity:.82}.room-o{fill:none!important;pointer-events:none}`;document.head.appendChild(st)})();
/* iPad sizing (26 Nov 2026): library pills keep their pill shape at the finger size; a library row's name and size sit together; the 3D bar
   wraps instead of hiding its ends; the 3D hint sits above the 2D plan button; the credit moves into the plan tabs row where the dock would cover it */
(()=>{const st=document.createElement('style');st.textContent=`@media (min-width:821px) and (min-height:501px){
html.touch :is(#stp-none,body) .chip{min-width:52px!important}
html.touch .lib-row .nm+br{display:none}
html.touch :is(#stp-none,body) #main .v3bar{flex-wrap:wrap!important;width:auto!important;overflow:visible!important;justify-content:center!important;row-gap:8px}
html.touch :is(#stp-none,body) #main.walking .v3bar{flex-wrap:nowrap!important;overflow-x:auto!important;width:max-content!important;justify-content:flex-start!important}
html.touch .mode3d .hint{bottom:calc(136px + env(safe-area-inset-bottom,0px))}
html.touch .dock.more-r{-webkit-mask-image:linear-gradient(90deg,#000 calc(100% - 48px),transparent);mask-image:linear-gradient(90deg,#000 calc(100% - 48px),transparent)}html.touch .dock.more-l{-webkit-mask-image:linear-gradient(90deg,transparent,#000 48px);mask-image:linear-gradient(90deg,transparent,#000 48px)}html.touch .dock.more-l.more-r{-webkit-mask-image:linear-gradient(90deg,transparent,#000 48px,#000 calc(100% - 48px),transparent);mask-image:linear-gradient(90deg,transparent,#000 48px,#000 calc(100% - 48px),transparent)}
}
#main>.credit.pill{position:absolute!important;left:auto!important;top:auto!important;right:max(12px,env(safe-area-inset-right,0px));bottom:56px;margin:0!important;z-index:9;pointer-events:none;display:block!important;font-size:11px;line-height:16px;padding:4px 12px;border-radius:var(--r-pill);background:var(--panel);border:1px solid var(--line);color:var(--muted);opacity:1!important;white-space:nowrap}#main>.credit.pill.tight{font-size:10px;line-height:12px;padding:0 10px;border:0}
body>.credit.in-tabs{position:fixed!important;left:auto!important;bottom:auto!important;right:max(14px,env(safe-area-inset-right,0px));margin:0!important;font-size:10px;opacity:.6;z-index:20;pointer-events:none;display:block!important;line-height:14px}/* the strip scrolls sideways: a spacer at its end and scroll padding keep the last and the open tab clear of the credit, which has a solid ground so a tab scrolled beneath it never shows through */html.credit-tabs .ptabs{scroll-padding-right:calc(172px + env(safe-area-inset-right,0px))}html.credit-tabs .ptabs::after{content:'';flex:0 0 calc(160px + env(safe-area-inset-right,0px))}body>.credit.in-tabs{background:var(--bg);padding:6px 0 6px 12px;opacity:1!important;color:color-mix(in srgb,var(--muted) 62%,var(--bg))}
#main>.credit.on-top{position:absolute;left:auto;right:10px;bottom:calc(66px + env(safe-area-inset-bottom,0px));z-index:1;margin:0;font-size:10px;line-height:14px;padding:0;background:none;opacity:.55;color:var(--muted);pointer-events:none;visibility:visible}/* plain faded text, no ground (Jeff, 3 Dec 2026). It is on the layer of the design space, under every sheet, strip and menu (Jeff, 5 Dec 2026) *//* not in Walk on a phone: there it would sit on the Walk hint */#main.walking>.credit.on-top{display:none}/* and not while a sheet, the paint strip or a menu is open: half of it showing under one looked wrong (Jeff, 5 Dec 2026) */#main:has(.drawer:not([hidden]),.psheet:not([hidden]),#paintstrip:not([hidden]),.pop:not([hidden]))>.credit.on-top{display:none}
@media (min-width:821px) and (min-height:501px){#main .toast{bottom:max(86px,calc(var(--dockh,0px) + 12px))}}`;document.head.appendChild(st);
  const cr=document.querySelector('.credit');if(!cr)return;const home=cr.parentElement,next=cr.nextSibling;
  const mq=matchMedia('(max-width:1100px)'),ph=()=>matchMedia('(max-width:820px), (pointer:coarse) and (max-height:500px)').matches;
  /* iPad and desktop: the credit sits at the right end of the plan tabs row, where no panel, bar or view ever covers it (Jeff, 27 Nov 2026) */const place=()=>{const t=document.querySelector('#ptabs');const on=!ph()&&!!t;document.documentElement.classList.remove('credit-tabs');
    /* phones: it stays above the bottom bar on the right, as a child of the design space on its lowest layer, so it shows over the plan and any sheet, strip or menu that opens covers it (Jeff, 5 Dec 2026) */const top=!on&&ph();cr.classList.toggle('on-top',top);
    if(on){/* iPad and desktop: a pill at the bottom right of the plan, where the 3D view button was (Jeff, 8 Dec 2026): in the band under the side panel and above the
      Position readout; where the toolbar reaches that corner, a slimmer pill just above the toolbar */
      const m=document.querySelector('#main')||document.body;if(cr.parentElement!==m)m.appendChild(cr);cr.classList.remove('in-tabs');cr.classList.add('pill');cr.style.top='';
      const dk=document.querySelector('.dock'),M=m.getBoundingClientRect(),d=dk&&dk.getClientRects().length?dk.getBoundingClientRect():null,w=cr.getBoundingClientRect().width||170,reach=!!d&&d.right>M.right-w-24;
      cr.classList.toggle('tight',reach);cr.style.bottom=reach?Math.round(M.bottom-d.top+1)+'px':''}else{cr.classList.remove('in-tabs','pill','tight');cr.style.top='';cr.style.bottom='';if(top){const m=document.querySelector('#main')||document.body;if(cr.parentElement!==m)m.appendChild(cr)}else if(cr.parentElement!==home)home.insertBefore(cr,next)}};
  place();mq.addEventListener?mq.addEventListener('change',place):mq.addListener(place);addEventListener('resize',place);try{const dk=document.querySelector('.dock');if(dk&&window.ResizeObserver)new ResizeObserver(place).observe(dk)}catch(e){}try{const h=document.querySelector('header');if(h&&window.ResizeObserver)new ResizeObserver(place).observe(h)}catch(e){}
  /* a dock wider than the screen scrolls sideways; its faded edge shows there is more */{const d=document.querySelector('.dock');if(d){const f=()=>{const m=d.scrollWidth-d.clientWidth;d.classList.toggle('more-r',m>2&&d.scrollLeft<m-2);d.classList.toggle('more-l',m>2&&d.scrollLeft>2)};d.addEventListener('scroll',f,{passive:true});addEventListener('resize',f);setTimeout(f,300)}}
})();
/* words that must fit (27 Nov 2026, found on an iPhone): the SketchUp welcome card's buttons wrap onto more lines on a narrow screen; the 3D bar's
   Walls menu is wide enough for its 16 px text on phones (iOS zooms into anything smaller) */
(()=>{const st=document.createElement('style');st.textContent=`#su-modal .keys-card>div:last-child{flex-wrap:wrap!important;row-gap:8px}#su-modal .keys-card>div:last-child .btn{white-space:normal}
#main .v3bar .v3wall select{max-width:200px!important}
.set>select{flex-shrink:0}
/* legends sit above the plan and drawers but under every menu (the floor menu opened under the Security zones legend on an iPad) */.sz-legend,.cmp-legend{z-index:26!important}`;document.head.appendChild(st)})();
