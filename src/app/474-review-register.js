/* ================= design review: the issue register in the Review tab ================= */
/* The engine is 474-design-review.js. The list: grouped by discipline and floor; Open, Fixed and Accepted; click a row to go to the floor, select what it
   is about and zoom to it; Fix and Fix all where a safe fix exists, one Undo for the lot; Accept asks for a reason, saved in the plan; each review is a
   round, and Rounds shows what each one raised and closed. The count of open issues stands on the Review tab.
   The list keeps up with the plan by itself where the last review was quick; on a big plan it says it is out of date and waits for the button. */
const RVU={f:'open',disc:'',shut:new Set(),more:new Set(),acc:null,det:new Set(),t:null,busy:false,said:''};
const RVU_AUTO=350,RVU_CAP=12;
{const st=document.createElement('style');st.textContent=`
#rv-box{margin-bottom:14px}#rv-box .rv-top{display:flex;flex-wrap:wrap;gap:8px;margin:8px 0}#rv-box .rv-sum{margin:6px 0}
#rv-box .rv-seg{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin:8px 0}#rv-box select{min-height:32px}
#rv-box summary{cursor:pointer;font-weight:600;padding:7px 0;min-height:30px;box-sizing:border-box}
#rv-box .rv-fl{font-size:12px;font-weight:600;color:var(--muted,#6b7280);margin:8px 0 2px}
#rv-box .rv-i{border:1px solid var(--line,#ccc);border-left:4px solid #9aa1a8;border-radius:8px;margin:5px 0;overflow:hidden}
#rv-box .rv-i.must{border-left-color:#e5484d}#rv-box .rv-i.should{border-left-color:#d08a12}#rv-box .rv-i.done{border-left-color:#1f9d55}
#rv-box .rv-go{display:block;width:100%;box-sizing:border-box;text-align:left;padding:8px 10px;background:transparent;border:0;color:inherit;font:inherit;cursor:pointer;overflow-wrap:anywhere}
#rv-box .rv-go[disabled]{cursor:default}#rv-box .rv-m{display:block;font-size:11.5px;margin-top:2px}
#rv-box .rv-act{display:flex;flex-wrap:wrap;gap:6px;padding:0 10px 8px;align-items:center}
#rv-box .rv-acc{padding:0 10px 10px}#rv-box .rv-acc input{width:100%;box-sizing:border-box;margin:4px 0 6px}
#rv-box .rv-ord{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:6px 10px;align-items:center;margin:6px 0}
#rv-box .rv-gap{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr) 74px 34px;gap:6px;align-items:center;margin:6px 0}#rv-box .rv-gap>*{min-width:0;width:100%;box-sizing:border-box}
#rv-box table.sch td,#rv-box table.sch th{white-space:normal}
#tab-notes{position:relative}#tab-notes[data-n]::after{content:attr(data-n);position:absolute;top:0;right:0;min-width:15px;padding:0 3px;border-radius:9px;background:#d0342c;color:#fff;font-size:10px;line-height:15px;font-weight:700;pointer-events:none;text-align:center;box-sizing:border-box}
@media (pointer:coarse),(max-width:820px){#p-notes #rv-box :is(.btn,select,input[type=number],input[type=text],summary,.rv-go){min-height:44px!important}#rv-box summary{padding:12px 0}#rv-box .rv-gap{grid-template-columns:minmax(0,1fr) minmax(0,1fr) 72px 44px}}`;document.head.appendChild(st)}
const drvWhen=t=>{const d=new Date(t);return isFinite(d)?d.toLocaleDateString([],{day:'numeric',month:'short'})+' '+d.toLocaleTimeString([],{hour:'2-digit',minute:'2-digit'}):''};
const drvHist=()=>(S.rv&&S.rv.hist)||[],drvStale=()=>!DRV.res||DRV.key!==drvKey();
/* what the list shows: the review as it stands (stale: from before the last change) */
const drvNow=()=>DRV.res&&DRV.key.split('|').slice(-4,-3)[0]===(curTab?curTab.id:'')?designReviewAt():null;
/* the last review's findings, without working anything out again */
function designReviewAt(){const k=DRV.key,r=DRV.res;try{DRV.key=drvKey();return designReview()}finally{DRV.key=k;DRV.res=r}}
/* ---- the list ---- */
function drvRow(i,st){const fl=i.floors&&i.floors.length>1?i.floors[0]+' to '+i.floors[i.floors.length-1]:i.floor||'Whole building',go=i.lid||(i.ids&&i.ids.length),id=esc(i.id);
  let h=`<div class="rv-i ${i.sev}" data-rvi="${id}"><button type="button" class="rv-go" data-rv="go" data-id="${id}"${go?'':' disabled'}>${esc(i.text)}<span class="muted rv-m">${DRV_SEV[i.sev]} · ${esc(fl)}${i.rule?' · '+esc(i.rule):''}${st==='acc'?' · Accepted: '+esc(i.why||''):''}</span></button>`;
  if(st==='open'&&RVU.acc===i.id)h+=`<div class="rv-acc"><label class="muted">Why is this accepted?<input type="text" id="rv-why" maxlength="300" placeholder="e.g. Agreed with the structural engineer"></label><button type="button" class="btn sm primary" data-rv="accok" data-id="${id}">Accept issue</button> <button type="button" class="btn sm" data-rv="accno">Cancel</button></div>`;
  else h+=`<div class="rv-act">${st==='open'?(i.fix?`<button type="button" class="btn sm primary" data-rv="fix" data-id="${id}" title="${esc(i.how||'')}">Fix</button>`:'')+`<button type="button" class="btn sm" data-rv="acc" data-id="${id}">Accept…</button>`+(i.fix&&i.how?`<span class="muted" style="font-size:12px">${esc(i.how)}</span>`:''):`<button type="button" class="btn sm" data-rv="unacc" data-id="${id}">Open again</button>`}</div>`;
  return h+'</div>'}
function drvGroups(L,st){let h='';DRV_DISC.forEach(([k,nm])=>{const D=L.filter(i=>i.disc===k);if(!D.length||(RVU.disc&&RVU.disc!==k))return;
    h+=`<details data-rvg="${k}"${RVU.shut.has(k)?'':' open'}><summary>${nm} · ${D.length}</summary>`;const by=new Map();D.forEach(i=>{const f=i.floors.length>1?i.floors[0]+' to '+i.floors[i.floors.length-1]:i.floor||'Whole building';if(!by.has(f))by.set(f,[]);by.get(f).push(i)});
    by.forEach((F,f)=>{const mk=k+'|'+f,all=RVU.more.has(mk);h+=`<div class="rv-fl">${esc(f)} · ${F.length}</div>`+(all?F:F.slice(0,RVU_CAP)).map(i=>drvRow(i,st)).join('');if(!all&&F.length>RVU_CAP)h+=`<button type="button" class="btn sm" data-rv="more" data-k="${esc(mk)}">Show ${F.length-RVU_CAP} more</button>`});h+='</details>'});return h}
function drvHTML(){const R=drvNow(),H=drvHist(),last=H[H.length-1],log=(S.rv&&S.rv.log)||[],fixed=log.filter(l=>l.r1!=null),n=R?R.issues.length:0,nf=R?R.issues.filter(i=>i.fix&&(!RVU.disc||i.disc===RVU.disc)).length:0,stale=!!R&&drvStale();
  let h=`<div class="sec" style="margin-top:0">Design review</div><div class="rv-top"><button type="button" class="btn sm primary" data-rv="run">${R?'Review again':'Review the design'}</button>${nf?`<button type="button" class="btn sm" data-rv="fixall">Fix all ${nf}</button>`:''}</div>`;
  if(!R)h+=`<p class="muted rv-sum">Looks at every floor for clashes, headroom, open ends, falls, doors, rooms, exits and the brief, and lists what it finds by discipline.${last?` Last review: ${drvWhen(last.at)}, ${last.open} open.`:''} ${DRV_NOTE}</p>`;
  else{const s=R.counts.bySev;h+=`<p class="rv-sum" data-rvsum><b>${n?n+' open':'Nothing open'}</b>${n?`: ${[['must','must fix'],['should','should fix'],['note',s.note===1?'note':'notes']].filter(([k])=>s[k]).map(([k,t])=>s[k]+' '+t).join(', ')}`:''}. <span class="muted">${DRV_NOTE}</span></p>`;
    if(stale)h+=`<p class="muted" data-rvstale>The plan has changed since this review. Press Review again.</p>`;if(R.failed.length)h+=`<p class="muted">Could not run: ${esc(R.failed.join(', '))}.</p>`;if(RVU.said)h+=`<p class="muted" data-rvsaid>${esc(RVU.said)}</p>`;
    h+=`<div class="rv-seg"><div class="seg" role="group" aria-label="Show issues">${[['open','Open',n],['fixed','Fixed',fixed.length],['acc','Accepted',R.accepted.length]].map(([k,t,c])=>`<button type="button" class="btn sm${RVU.f===k?' on':''}" data-rv="f" data-k="${k}" aria-pressed="${RVU.f===k}">${t} ${c}</button>`).join('')}</div><select data-rvdisc aria-label="Discipline"><option value="">All disciplines</option>${DRV_DISC.map(([k,t])=>`<option value="${k}"${RVU.disc===k?' selected':''}>${t}</option>`).join('')}</select></div>`;
    if(RVU.f==='fixed')h+=fixed.filter(l=>!RVU.disc||l.disc===RVU.disc).slice(0,60).map(l=>`<div class="rv-i done"><div class="rv-go" style="cursor:default">${esc(l.txt)}<span class="muted rv-m">${DRV_DN[l.disc]} · ${esc(l.floor||'Whole building')} · raised in round ${l.r0}, gone in round ${l.r1}</span></div></div>`).join('')||'<p class="muted">Nothing fixed yet.</p>';
    else h+=drvGroups(RVU.f==='acc'?R.accepted:R.issues,RVU.f)||`<p class="muted">${RVU.f==='acc'?'No issue has been accepted.':RVU.disc?'Nothing open for '+DRV_DN[RVU.disc].toLowerCase()+'.':'Nothing open.'}</p>`}
  if(H.length)h+=`<details data-rvd="hist"${RVU.det.has('hist')?' open':''}><summary>Rounds · ${last.n}</summary><table class="sch"><thead><tr><th>Round</th><th style="text-align:right">New</th><th style="text-align:right">Closed</th><th style="text-align:right">Open</th></tr></thead><tbody>${H.slice().reverse().slice(0,20).map(r=>`<tr><td>${r.n}<br><span class="muted" style="font-size:11px">${esc(r.who)}, ${drvWhen(r.at)}</span></td><td class="n">${r.raised}</td><td class="n">${r.closed}</td><td class="n">${r.open}</td></tr>`).join('')}</tbody></table></details>`;
  return h+drvOrderHTML()+drvGapHTML()}
/* ---- which service moves ---- */
function drvOrderHTML(){const O=v=>[[1,'1, moves last'],[2,'2'],[3,'3'],[4,'4'],[5,'5, moves first'],[0,'Never moves']].map(([k,t])=>`<option value="${k}"${v===k?' selected':''}>${t}</option>`).join('');
  return`<details data-rvd="ord"${RVU.det.has('ord')?' open':''}><summary>Which service moves</summary><p class="muted">When two services clash, the one with the higher number moves. With equal numbers the smaller one moves, then the one drawn later. Starting values, not a rule. Used by Fix, Offset crossings and the AI.</p><div class="rv-ord">${Object.keys(SVC_SYS).map(k=>SVC_GIVE.never.includes(k)?`<span>${SVC_SYS[k].n}</span><span class="muted">Never moves</span>`:`<label for="rv-p-${k}">${SVC_SYS[k].n}</label><select id="rv-p-${k}" data-rvprio="${k}">${O(drvRank(k))}</select>`).join('')}</div></details>`}
/* ---- gaps between services: off, and with no numbers, until the user puts them in ---- */
function drvGapHTML(){const G=(S.rv&&S.rv.gap)||{on:0,list:[]},O=v=>`<option value="*"${v==='*'?' selected':''}>Any service</option>`+Object.keys(SVC_SYS).map(k=>`<option value="${k}"${v===k?' selected':''}>${SVC_SYS[k].n}</option>`).join('');
  return`<details data-rvd="gap"${RVU.det.has('gap')?' open':''}><summary>Gaps between services · ${G.on?'on':'off'}</summary><p class="muted">Lists services that are closer than a gap you type, face to face. StoreyBook gives no numbers: get them from your engineer. 0 is not checked.</p><label style="display:flex;gap:8px;align-items:center;min-height:32px"><input type="checkbox" data-rvgapon style="width:auto"${G.on?' checked':''}> Check gaps</label>${G.list.map((g,i)=>`<div class="rv-gap"><select data-rvgap="${i}" data-k="a" aria-label="First service">${O(g.a)}</select><select data-rvgap="${i}" data-k="b" aria-label="Second service">${O(g.b)}</select><input type="number" min="0" max="5000" step="5" value="${g.mm}" data-rvgap="${i}" data-k="mm" aria-label="Gap in mm"><button type="button" class="btn sm icon" data-rv="gapdel" data-k="${i}" aria-label="Remove this gap">✕</button></div>`).join('')}<div class="row"><button type="button" class="btn sm" data-rv="gapadd">Add a gap</button></div></details>`}
/* ---- keeping it on screen ---- */
function drvPanel(){const el=$('#rv-box');if(!el||$('#p-notes').hidden)return;const a=document.activeElement;if(a&&el.contains(a)&&a.matches('input[type=text],input[type=number]'))return;const h=drvHTML();if(el._h!==h){const p=el.closest('.db')||el.parentNode,y=p?p.scrollTop:0,f=a&&el.contains(a)?a.id:'';el.innerHTML=h;el._h=h;if(p)p.scrollTop=y;/* a list that was in use keeps the keyboard */if(f&&document.getElementById(f))document.getElementById(f).focus({preventScroll:true})}drvBadge()}
function drvBadge(){const b=$('#tab-notes');if(!b)return;const R=drvNow(),n=R?R.issues.filter(i=>i.sev!=='note').length:0;if(n){b.dataset.n=n>999?'999+':n;b.title=n+' open design issue'+(n>1?'s':'')}else{delete b.dataset.n;b.removeAttribute('title')}}
/* after every redraw (130-rendering.js): costs nothing until a review has been made. A quick one is made again once the plan has been still for a moment */
function drvLive(){if(!DRV.res||RVU.busy)return;if(!drvNow()){drvBadge();const h=$('#p-notes');if(h&&!h.hidden)drvPanel();return}if(!drvStale())return;clearTimeout(RVU.t);
  RVU.t=setTimeout(()=>{if(!DRV.res||!drvStale()||RVU.busy||AI.busy||!drvNow())return;if((typeof SU!=='undefined'&&SU&&suBusy())||SYNC.down.size){drvLive();return}if(DRV.res.ms<RVU_AUTO)try{designReview()}catch(e){console.error(e)}drvPanel();drvBadge()},450)}
/* ---- what the buttons do ---- */
function drvRun(){RVU.said='';RVU.busy=true;let r;try{r=reviewRound('You')}finally{RVU.busy=false}RVU.said=`Round ${r.n}: ${r.raised.length} new, ${r.closed.length} closed.`;drvPanel();toast(r.open?`Design review: ${r.open} open, ${r.raised.length} new, ${r.closed.length} closed`:'Design review: nothing open');return r}
const drvFind=id=>{const R=drvNow();return R&&(R.issues.find(i=>i.id===id)||R.accepted.find(i=>i.id===id))};
function drvGo(id){const i=drvFind(id);if(!i)return;ensureBld(S);if(i.lid==='roof'){if(!roofMode)switchFloor('roof')}else if(i.lid&&(roofMode||i.lid!==S.bld.active))switchFloor(i.lid);
  const ids=i.ids.filter(k=>byId(k));if(!ids.length&&!i.at){toast('What this was about is no longer in the plan. Press Review again');return}sel=new Set(ids);const bs=ids.map(k=>objBox(byId(k))),c=i.at,u=bs.length?{x0:Math.min(...bs.map(b=>b.x0)),y0:Math.min(...bs.map(b=>b.y0)),x1:Math.max(...bs.map(b=>b.x1)),y1:Math.max(...bs.map(b=>b.y1))}:{x0:c[0],y0:c[1],x1:c[0],y1:c[1]};
  /* close in on the place: at most 6 m round it, as the clash list does; a room or anything with no one place is shown whole */const R=3000,near=c&&!byId(ids[0])?.pts?.[2],b=near?{x0:Math.max(u.x0,c[0]-R)-600,y0:Math.max(u.y0,c[1]-R)-600,x1:Math.min(u.x1,c[0]+R)+600,y1:Math.min(u.y1,c[1]+R)+600}:{x0:u.x0-600,y0:u.y0-600,x1:u.x1+600,y1:u.y1+600};
  if(PHONE()&&P.insp){P.insp=false;applyDrawers()}if(is3D)render();else fitBox(b);renderInspector();toast(i.text)}
/* the safe fixes of a list of issues, as one undo step. Each is run by the same commands the AI uses; one that fails leaves its issue open. A crossing cut
   by an earlier dip gets new pieces, so the review is made again and what is still fixable is tried again while it helps */
function drvFix(ids,disc){if(AI.pending||AI.busy){toast('Accept or undo the AI preview first');return null}if(typeof SU!=='undefined'&&SU&&suBusy())suCancelAll();
  const all=!ids,want=new Set(ids||[]),snap=snapState(),keep={past:past.slice(),bytes:pastBytes,future},from=roofMode?'roof':S.bld?S.bld.active:null,why=new Map();let ok=0;RVU.busy=true;
  try{for(let pass=0;pass<4;pass++){const L=designReview({fresh:true,disc}).issues.filter(i=>i.fix&&(all||want.has(i.id))&&!why.has(i.id));if(!L.length)break;let n=0;
      L.forEach(i=>{const r=aiRun(clone(i.fix.cmds));if(r.err.length)why.set(i.id,String(r.err[0]).replace(/^#\d+ [\w]+: /,''));else{n++;why.delete(i.id)}});ok+=n;if(!n||!all)break}
    if(from&&(from==='roof')!==!!roofMode||(from!=='roof'&&S.bld&&from!==S.bld.active))switchFloor(from)}
  finally{past=keep.past;pastBytes=keep.bytes;future=keep.future;RVU.busy=false;/* the commands' own undo steps are folded into this one */if(ok){pushPast(snap);future=[]}drvTouch();markDirty();sel=new Set([...sel].filter(i=>byId(i)));clashDirty=true}
  const r=reviewRound(ok?'After Fix':'You'),left=[...why.values()];RVU.said=`${ok} fixed${left.length?`, ${left.length} could not be: ${left[0].replace(/\.$/,'')}`:''}. Round ${r.n}: ${r.open} open.${ok?' Undo takes the fixes back.':''}`;
  RVU.busy=true;try{render();renderInspector()}finally{RVU.busy=false}schedule3D();drvPanel();toast(ok?`${ok} fixed as one step. ${r.open} open. Undo takes ${ok===1?'it':'them all'} back`:`Not fixed: ${left[0]||'nothing here has a safe fix'}`);return{ok,left,round:r}}
function drvAccept(id,why){const i=drvFind(id),st=drvStale();why=String(why||'').trim();if(!i)return false;if(!why){toast('Type a reason first');return false}checkpoint();const v=S.rv=S.rv||{};v.acc=(v.acc||[]).filter(a=>a.id!==id).concat([{id,why:why.slice(0,300),by:String(P.me||'').slice(0,60),at:Date.now(),txt:i.text.slice(0,300),disc:i.disc,floor:i.floor}]);RVU.acc=null;drvKept(st);return true}
function drvUnaccept(id){if(!S.rv||!S.rv.acc)return;const st=drvStale();checkpoint();S.rv.acc=S.rv.acc.filter(a=>a.id!==id);if(!S.rv.acc.length)delete S.rv.acc;drvKept(st)}
/* a change to the register itself leaves the findings as they were */
function drvKept(stale){if(!stale)DRV.key=drvKey();if(document.activeElement&&$('#rv-box')&&$('#rv-box').contains(document.activeElement))document.activeElement.blur();drvPanel()}
function drvSetPrio(k,v){if(!SVC_SYS[k]||SVC_GIVE.never.includes(k))return;checkpoint();const r=S.rv=S.rv||{},p=r.prio=Object.assign({},r.prio);if(v===DRV_RANK)delete p[k];else p[k]=v;if(!Object.keys(p).length)delete r.prio;if(!Object.keys(r).length)delete S.rv;drvAgain()}
function drvSetGap(fn){checkpoint();const r=S.rv=S.rv||{},g=r.gap=clone(r.gap||{on:0,list:[]});fn(g);if(!g.on&&!g.list.length)delete r.gap;if(!Object.keys(r).length)delete S.rv;drvAgain()}
function drvAgain(){if(DRV.res&&DRV.res.ms<RVU_AUTO)designReview();drvPanel()}
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('#rv-box [data-rv]');if(!b)return;const k=b.dataset.rv,id=b.dataset.id;
  if(k==='run'){drvRun()}else if(k==='go')drvGo(id);else if(k==='fix')drvFix([id]);else if(k==='fixall')drvFix(null,RVU.disc);
  else if(k==='f'){RVU.f=b.dataset.k;RVU.acc=null;drvPanel()}else if(k==='more'){RVU.more.add(b.dataset.k);drvPanel()}
  else if(k==='acc'){RVU.acc=id;drvPanel();const i=$('#rv-why');if(i)i.focus()}else if(k==='accno'){RVU.acc=null;drvKept(true)}else if(k==='accok'){const i=$('#rv-why');if(!drvAccept(id,i&&i.value)&&i)i.focus()}else if(k==='unacc')drvUnaccept(id);
  else if(k==='gapadd')drvSetGap(g=>g.list.push({a:'*',b:'*',mm:0}));else if(k==='gapdel')drvSetGap(g=>g.list.splice(+b.dataset.k,1))});
document.addEventListener('keydown',e=>{if(e.target&&e.target.id==='rv-why'&&e.key==='Enter'){e.preventDefault();const b=$('#rv-box [data-rv="accok"]');if(b)b.click()}});
document.addEventListener('change',e=>{const t=e.target;if(!t||!t.closest||!t.closest('#rv-box'))return;
  if(t.dataset.rvdisc!=null){RVU.disc=t.value;drvPanel()}else if(t.dataset.rvprio)drvSetPrio(t.dataset.rvprio,+t.value);else if(t.dataset.rvgapon!=null)drvSetGap(g=>{g.on=t.checked?1:0});
  else if(t.dataset.rvgap!=null){const i=+t.dataset.rvgap,k=t.dataset.k,v=k==='mm'?Math.max(0,Math.min(5000,Math.round(num(t.value,0)))):t.value;drvSetGap(g=>{if(g.list[i])g.list[i][k]=v})}});
/* which parts are open is kept while the list is written again */
document.addEventListener('toggle',e=>{const d=e.target;if(!d||!d.dataset||!d.closest||!d.closest('#rv-box'))return;if(d.dataset.rvg){if(d.open)RVU.shut.delete(d.dataset.rvg);else RVU.shut.add(d.dataset.rvg)}else if(d.dataset.rvd){if(d.open)RVU.det.add(d.dataset.rvd);else RVU.det.delete(d.dataset.rvd)}},true);
/* Settings, Checks: a way to the order */
{const at=$('#s-wall')&&$('#s-wall').closest('.set');if(at){const r=document.createElement('div');r.className='set';r.innerHTML='<span>Which service moves in a clash</span><button class="btn sm" type="button" id="s-rvord">Set…</button>';at.before(r);
  $('#s-rvord').addEventListener('click',()=>{closePops();RVU.det.add('ord');showTab('notes',true);renderNotes();const d=$('#rv-box [data-rvd="ord"]');if(d)d.scrollIntoView({block:'nearest'})})}}
