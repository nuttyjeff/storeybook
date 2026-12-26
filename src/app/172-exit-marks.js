/* ================= marking the ways out (audit, 23 Dec 2026: "Marking a door as an exit leads to a dead end") ================= */
/* Checks asked for a door to be selected and ticked in another tab, and only its thin leaf took the click. Now: Checks, Mark exits. Every door and stair on the
   open floor gets a button on the plan; a click marks or unmarks it, one Undo step each, and the walks are worked out again at once. Esc or Done ends it and
   Checks shows the result. The tick in Details and the right-click menu work as before.
   Not in SketchUp, which has no exits: the ways in and out of the mode (Esc, the Done button on a touch screen, choosing another tool) are the app's own. */
const EXM={on:false,phone:false,disc:null};
/* ducts, pipes and their names lay over the doors: only the architecture shows while the ways out are marked, and what was on show comes back after */
function exmView(on){if(on){EXM.disc=DISC_VIEW!=='arch'&&discHas(S)?DISC_VIEW:null;if(EXM.disc!=null)DISC_VIEW='arch'}else{if(EXM.disc!=null&&DISC_VIEW==='arch')DISC_VIEW=EXM.disc;EXM.disc=null}discPick()}
/* what can be a way out: a door or a stair, and whatever is marked already */
const exmList=()=>S.objs.filter(o=>visible(o)&&((isOpening(o)&&!isWin(o))||(isCore(o)&&o.shape==='stair')||(o.exit&&(isOpening(o)||isCore(o)))));
function exmStart(){if(is3D)setView('2d');if(roofMode)switchFloor(S.bld.active);if(tool!=='select')setTool('select');
  if(!exmList().length){toast(S.objs.some(o=>o.t==='room'||o.t==='wall')?'This floor has no door or stair yet. Draw one where people leave, then mark it.':'Draw rooms and a door first, then mark the way out.');return false}
  EXM.on=true;exmView(true);RVS.exits=null;EXM.phone=PHONE();sel.clear();if(PHONE()){if(P.insp||P.lib){P.insp=false;P.lib=false;savePrefs();applyDrawers()}if(msheetKind)msheet(null)}
  if(egressExits().length)egressRun(true);render();renderInspector();updateHint();mbarSync();if(!$('#p-fire').hidden)renderFire();return true}
function exmStop(){if(!EXM.on)return;const ph=EXM.phone;EXM.on=false;exmView(false);const n=egressExits().length;if(n)egressRun(true);else render();updateHint();mbarSync();if(ph&&rvExitsDone())return;
  if(ph||!$('#p-fire').hidden){showTab('fire',true);renderFire();const t=ph&&n&&$('#p-fire [data-sec=travel] ~ .firebox')||$('#p-fire [data-sec=travel]');if(t)t.scrollIntoView({block:'start'})}if(!n)toast('No exit is marked on this floor yet.')}
function exmTap(id){const o=byId(id);if(!o)return;checkpoint();if(o.exit)delete o.exit;else o.exit=true;markDirty();
  if(egressExits().length)egressRun(true);else{EG.on=false;EG.res=null;EG.img=null;render()}renderInspector();if(!$('#p-fire').hidden)renderFire();
  const r=EG.res&&!EG.res.err?EG.res:null,n=egressExits().length;toast(`${o.exit?'Marked as an exit':'No longer an exit'}. `+(!n?'No exit is marked on this floor.':r?`${n} on this floor. Longest walk ${(r.worst/1000).toFixed(1)} m${r.unreached?`, and ${r.unreached} room${r.unreached>1?'s have':' has'} no way out`:''}`:`${n} on this floor`))}
const exmHint=()=>`<b>Mark exits</b>Click each door or stair people leave by · click again to take it off${TOUCH?'':' · Esc when finished'}`;
/* the buttons on the plan: as large as a finger needs, smaller only where two doors stand close together */
function exmSVG(){if(!EXM.on)return'';/* another tool, 3D or the roof ends it */if(tool!=='select'||is3D||roofMode||WALK.on){EXM.on=false;setTimeout(()=>{exmView(false);render();updateHint();mbarSync();if(!$('#p-fire').hidden)renderFire()},0);return''}
  const L=exmList(),mx=fs(TOUCH?20:14),mn=fs(TOUCH?13:9);
  /* the marked ones on top, so that no tick is half covered */return L.slice().sort((a,b)=>(a.exit?1:0)-(b.exit?1:0)).map(o=>{let d=1e9;L.forEach(q=>{if(q!==o)d=Math.min(d,Math.hypot(q.x-o.x,q.y-o.y))});const r=Math.max(mn,Math.min(mx,d/2*0.95)),on=!!o.exit,n=esc(o.label||o.name||'Door');
    return`<g class="exm${on?' on':''}" data-exm="${esc(o.id)}" role="button" aria-pressed="${on}" aria-label="${n}${on?', marked as an exit':''}"><title>${n}: ${on?'an exit. Click to take it off':'click to mark it as an exit'}</title><circle cx="${o.x}" cy="${o.y}" r="${r}"/><path d="${on?`M${o.x-r*.42} ${o.y+r*.02}l${r*.3} ${r*.32}l${r*.55} ${-r*.66}`:`M${o.x-r*.4} ${o.y}h${r*.8}M${o.x} ${o.y-r*.4}v${r*.8}`}"/></g>`}).join('')}
/* before the plan's own press: a press on one of the buttons is the button's, and moves or selects nothing. Two fingers still pan and zoom */
{const svgEl=$('#plan');let dn=null;
  svgEl.addEventListener('pointerdown',e=>{if(!EXM.on||e.button!==0||spaceDown)return;const many=e.pointerType==='touch'&&pointers.size>0,g=!many&&e.target.closest&&e.target.closest('[data-exm]');dn=g?{id:g.dataset.exm,x:e.clientX,y:e.clientY,p:e.pointerId}:null;if(g&&e.pointerType!=='touch'){e.stopPropagation();e.preventDefault()}},true);
  svgEl.addEventListener('pointerup',e=>{const d=dn;dn=null;if(!EXM.on||!d||lpFired||d.p!==e.pointerId||Math.hypot(e.clientX-d.x,e.clientY-d.y)>10)return;if(e.pointerType!=='touch'){e.stopPropagation();e.preventDefault()}exmTap(d.id)},true);
  document.addEventListener('keydown',e=>{if(!EXM.on||e.key!=='Escape'||/^(input|textarea|select)$/i.test(e.target.tagName||'')||document.querySelector('.keys-modal:not([hidden]),#cmdk:not([hidden])'))return;e.preventDefault();e.stopImmediatePropagation();exmStop()},true);
  const st=document.createElement('style');st.textContent=`.exm{cursor:pointer;pointer-events:all}.exm circle{fill:var(--panel);stroke:#12813f;stroke-width:2;vector-effect:non-scaling-stroke}.exm path{fill:none;stroke:#12813f;stroke-width:2.4;stroke-linecap:round;stroke-linejoin:round;vector-effect:non-scaling-stroke}.exm:hover circle{fill:#dff3e6}.exm.on circle{fill:#12813f}.exm.on path{stroke:#fff}.exm.on:hover circle{fill:#0e6a34}`;document.head.appendChild(st)}
/* Checks open and something else is selected: its "Mark as exit" button follows the selection */
let fireSelK='';function fireSel(){const p=$('#p-fire');if(!p||p.hidden)return;const o=sel.size===1?byId([...sel][0]):null,k=o&&(isOpening(o)||isCore(o))?o.id+(o.exit?'1':'0'):'';if(k===fireSelK)return;fireSelK=k;renderFire()}
/* a door is picked anywhere inside its swing, as a component is in SketchUp: only the leaf and the thin line of the arc took the click */
function doorHit(o){const w=o.w/2,d=(doorLeaf(o)?doorT(o):o.d)/2;return doorLeaf(o)?`<path fill="#000" fill-opacity="0" d="M${-w} ${-d-60}H${w}V${d+160}H${-w}Z"/>`:o.shape==='door'?`<path fill="#000" fill-opacity="0" d="M${-w} ${d}H${w}A${o.w} ${o.w} 0 0 1 ${-w} ${d+o.w}Z"/>`:o.shape==='door2'?o.wide?(([a,b])=>`<path fill="#000" fill-opacity="0" d="M${-w} ${d}H${a-w}A${a} ${a} 0 0 1 ${-w} ${d+a}ZM${w} ${d}H${a-w}A${b} ${b} 0 0 0 ${w} ${d+b}Z"/>`)(doorParts(o)):`<path fill="#000" fill-opacity="0" d="M${-w} ${d}H0A${w} ${w} 0 0 1 ${-w} ${d+w}ZM${w} ${d}H0A${w} ${w} 0 0 0 ${w} ${d+w}Z"/>`:''}
