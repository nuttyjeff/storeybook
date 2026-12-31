/* ================= one discipline at a time ================= */
/* After an AI or designed layout the plan holds every discipline at once. This shows one: Architecture, Structure, Mechanical, Electrical, Plumbing or Fire,
   with the rooms, walls, doors, lifts and stairs behind it, in the plan, 3D, Building and Walk. It is a view laid over the Tags and leaves every tag as the
   user set it; Everything goes back. It is stored with the plan (lookDisc): a plan opens as it was left, and one saved before this was kept opens in Architecture when it holds
   services, because all of them at once hide the rooms (audit, 23 Dec 2026). The message on opening says so, and so does the Show box. visible() (050-state.js) asks discShows().
   A later kind of object says which disciplines show it in its own `disc` (an id or a list), or a file adds a function to DISC_OF: (object) -> ids or null. */
var DISC_VIEW='',DISC_OF=DISC_OF||[];
/* Everything as the person's own choice is stored as 'all' (an older version reads it as Everything too). A whole building the app designed that was stored with Everything and no such choice opens from its
   file in Architecture: twelve offices opened with every duct, pipe and cable over the rooms and the key on the building (26 Dec 2026) */

const DISC_N={arch:'Architecture',struct:'Structure',mech:'Mechanical',elec:'Electrical',plumb:'Plumbing',fire:'Fire'};
var DISC_SYS={sa:'mech',ra:'mech',ea:'mech',chw:'mech',spm:'fire',spb:'fire',drm:'fire',wrm:'fire',dw:'plumb',dr:'plumb',ct:'elec',tr:'elec',dt:'elec'},
  DISC_CEIL={fan:['mech'],fcu:['mech'],fcuw:['mech'],grille:['mech'],grillr:['mech'],det:['fire'],spr:['fire'],/* the lights are the electrical engineer's (owner, 23 Dec 2026, T4) */panel:['elec'],linear:['elec'],dl:['elec'],pend:['elec'],spk:['elec'],wap:['elec'],pir:['elec'],cctv:['elec'],cctvb:['elec']},
  DISC_CODE={AHU:['mech'],PAC1790:['mech'],EXF:['mech'],ROUT:['mech'],PUMP:['mech','plumb','fire'],TANK:['plumb','fire'],SWB:['elec'],DB:['elec'],UPS6085:['elec'],PV2311:['elec'],EXIT:['elec','fire'],EML:['elec','fire'],
  /* outlets, card readers, door contacts and the network cabinet are the electrical engineer's (025, 466). Left out of this list they counted as architecture: on show there, and hidden in Electrical */
  PWD:['elec'],PWO:['elec'],DTD:['elec'],DTO:['elec'],ACR:['elec'],DCT:['elec'],WMC6045:['elec'],
  /* fire protection (469-fire-a-layout.js) */HREEL:['fire'],FEXT:['fire'],LVAL:['fire'],BRIN:['fire'],MCP:['fire','elec'],FBELL:['fire','elec'],FSND:['fire','elec'],FAP:['fire','elec']};
/* the disciplines a thing belongs to; null is shown in every view (rooms, walls, doors, cores, columns, the site, notes and dimensions) */
function discOf(o){for(const f of DISC_OF){const r=f(o);if(r)return[].concat(r)}if(o.disc&&[].concat(o.disc).every(d=>DISC_N[d]))return[].concat(o.disc);
  if(o.t==='trunk')return[DISC_SYS[svcSys(o)]];if(o.t!=='item'||isSite(o)||isOpening(o)||isCore(o)||isCol(o))return null;
  if(isRiser(o))return[DISC_SYS[svcSys(o)]];if(isDev(o))return[DISC_SYS[devSysOf(o)]];if(DISC_CODE[o.code])return DISC_CODE[o.code];if(isSan(o))return['plumb','arch'];if(isCeil(o))return DISC_CEIL[o.shape]||['arch'];return['arch']}
/* the Ceiling view of the plan is where an architect sets out the ceiling, so there the lights stay with Architecture too */
const discLight=o=>o.t==='item'&&/^(panel|linear|dl|pend)$/.test(o.shape)&&!o.disc;
function discShows(o){const d=discOf(o);return!d||d.includes(DISC_VIEW)||DISC_VIEW==='arch'&&P.rcp&&!is3D&&discLight(o)}
/* does a plan hold services or plant on any floor */
const discHas=p=>{const f=L=>(L||[]).some(o=>o&&(o.t==='trunk'||o.t==='item'&&(isRiser(o)||isDev(o)||!!DISC_CODE[o.code])));const b=p.bld;return f(p.objs)||!!b&&(f(b.cores)||f(b.roofFit)||(b.levels||[]).some(l=>f(l.fit)))};
/* the view goes into what is stored (file, tab, My plans) and never into the open plan itself: there it would be a step to undo and a change to every other window. An open tab holds its
   own in t.show while another is on screen. While the ways out are being marked, the view from before counts */
const discNow=()=>EXM.on&&EXM.disc!=null?EXM.disc:/* and while an AI shows another (605) */SHW&&SHW.line?shwDisc():DISC_VIEW||(DISC_ALL?'all':'');
var DISC_ALL=false;/* Everything is on show because the person picked it */
const /* the view a file asks for */discFile=p=>p.lookDisc===''&&p.design&&discHas(p)?undefined:p.lookDisc;
function discOut(p,t){t=t||(p===S?curTab:tabs.find(q=>q.S===p)||(p.pid?p.pid===S.pid?curTab:tabs.find(q=>q.S&&q.S.pid===p.pid):null));if(!t)return p;const v=t===curTab?discNow():t.show!==undefined?t.show:p.lookDisc,on=v!==undefined&&(!!v&&v!=='all'||discHas(p)&&!(v===''&&p.design));
  if(on?p.lookDisc===v:p.lookDisc===undefined)return p;const q=Object.assign({},p);delete q.lookDisc;if(on)q.lookDisc=v;return q}
/* a plan comes on screen: as it was left */
function discOpen(v){if(v===undefined)v=discHas(S)?'arch':'';delete S.lookDisc;DISC_ALL=v==='all';DISC_VIEW=typeof v==='string'&&Object.keys(DISC_N).includes(v)?v:'';clashDirty=true;if(EXM.on)exmView(true);else discPick()}
const discSay=()=>DISC_VIEW?`. Showing ${DISC_N[DISC_VIEW].toLowerCase()} only. Choose Everything in the Show box for the rest`:'';
/* own: the person picked it */function discSet(v,own){v=DISC_N[v]?v:'';DISC_ALL=!v&&!!own;if(v===DISC_VIEW){discPick();return}DISC_VIEW=v;if(curTab)autosave();clashDirty=true;[...sel].forEach(id=>{const o=byId(id);if(o&&!visible(o))sel.delete(id)});if(!$('#pop-layers').hidden)renderLayers();render();renderInspector();
  if(v&&!S.objs.some(o=>{const d=discOf(o);return d&&d.includes(v)})&&!(v==='struct'&&S.objs.some(isCol)))toast(`No ${DISC_N[v].toLowerCase()} on this floor yet`);
  /* a floor may hold nothing but this discipline, and then nothing on it changes: say what is on show either way */else if(v)toast(`Showing ${DISC_N[v].toLowerCase()} only. `+(S.objs.some(o=>!discShows(o))?'Choose Everything in the Show box to bring the rest back':'There is nothing else on this floor to hide'))}
const discOpts=()=>`<option value="">Everything</option>`+Object.keys(DISC_N).map(k=>`<option value="${k}"${DISC_VIEW===k?' selected':''}>${DISC_N[k]}</option>`).join('');
/* the picker on the plan, 3D and Walk: there once the floor has services or plant, or while one discipline is on show. A phone has no room to spare for it, in Walk above
   all, so there it shows only while one discipline is on show; the first choice is made in More > Tags or in Search */
function discPick(){let el=document.getElementById('disc-pick');
  /* something new or picked from a list that this view hides (a chair placed in Mechanical, a clash row): everything is shown again, and it says so */
  if(DISC_VIEW&&sel.size&&[...sel].some(id=>{const o=byId(id);return o&&!discShows(o)})){DISC_VIEW='';DISC_ALL=true;clashDirty=true;toast('Everything is shown again: this belongs to another discipline');setTimeout(render,0)}
  /* while an AI answer waits, its Accept bar has the top of the view */const want=!AI.pending&&(!!DISC_VIEW||!PHONE()&&S.objs.some(o=>o.t==='trunk'||o.disc||o.t==='item'&&(isRiser(o)||isDev(o)||!!DISC_CODE[o.code])));if(!el){if(!want)return;el=document.createElement('label');el.id='disc-pick';el.innerHTML='<span>Show</span><select aria-label="Show one discipline" title="Show one discipline at a time. Tags keep their own settings"></select>';$('#main').appendChild(el);
    ['pointerdown','mousedown','touchstart','wheel','click'].forEach(t=>el.addEventListener(t,e=>e.stopPropagation(),{passive:true}));el.querySelector('select').addEventListener('change',e=>{e.target.blur();discSet(e.target.value,true)})}
  el.hidden=!want;if(!want){discHint(null);return}const s=el.querySelector('select');if(!s.options.length)s.innerHTML=discOpts();if(s.value!==DISC_VIEW)s.value=DISC_VIEW;el.classList.toggle('on',!!DISC_VIEW);discPlace()}
/* the hint at the top starts right of the box, and wraps there, so the box does not come down over the plan to clear it (a camera in the corner could not be tapped on
   an iPad). Not when that leaves the hint under 300 px: then the box goes below it. Written only when it changes: the hint is watched */
function discHint(r){const h=$('#hint'),m=$('#main');if(!h||!m)return;let on=false;if(r&&!h.hidden&&h.getClientRects().length){const b=h.getBoundingClientRect(),mr=m.getBoundingClientRect(),di=$('#d-insp'),x=Math.ceil(r.right-mr.left+8),
    end=(di&&!di.hidden&&di.getClientRects().length?di.getBoundingClientRect().left:mr.right)-mr.left-20;on=b.top<mr.top+mr.height/3&&end-x>=300;if(on&&m.style.getPropertyValue('--dk')!==x+'px')m.style.setProperty('--dk',x+'px')}
  if(h.classList.contains('by-disc')!==on)h.classList.toggle('by-disc',on)}
/* it keeps under whatever is at the top of the view where it stands; the services legend keeps under it */
function discPlace(){const el=document.getElementById('disc-pick'),m=$('#main');if(!el||el.hidden)return;el.style.top='';const r=el.getBoundingClientRect(),mr=m.getBoundingClientRect();if(!r.width)return;discHint(r);let top=r.top;
  for(let i=0;i<4;i++){let mv=false;['#hint','#sz-legend','#v3 .v3bar','#walk-hud','#walk-map','#walk-who','#sun-bar',/* the card of what an AI did lay over the box *//* a phone on its side has no room below it */...(PHONE()&&innerHeight<=500?[]:['#ai-did'])].forEach(q=>{const o=$(q);if(!o||o.hidden||!o.getClientRects().length)return;const b=o.getBoundingClientRect();if(b.width&&b.right>r.left&&b.left<r.right&&b.bottom>top-4&&b.top<top+r.height&&b.top<mr.top+mr.height/2){top=b.bottom+8;mv=true}});if(!mv)break}
  if(top!==r.top)el.style.top=Math.round(top-mr.top)+'px';try{svcLegendPlace()}catch(e){}}
setTimeout(()=>{const mo=new MutationObserver(()=>discPick());['#hint','#sz-legend','#ai-bar','#walk-hud','#walk-map','#sun-bar','#v3','#v3 .v3bar','#main','#d-lib','#d-insp'].concat([...document.querySelectorAll('.psheet')]).forEach(q=>{const e=typeof q==='string'?$(q):q;if(e)mo.observe(e,{attributes:true,attributeFilter:q==='#main'?['class']:['hidden','class','style']})});addEventListener('resize',discPick)},0);
document.addEventListener('change',e=>{if(e.target.matches&&e.target.matches('#ly-list select[data-discview]')){e.stopPropagation();discSet(e.target.value,true)}});
{const st=document.createElement('style');st.textContent=`#disc-pick{position:absolute;left:calc(var(--dl,0px) + 12px);top:10px;z-index:27;display:flex;align-items:center;gap:8px;background:var(--panel);color:var(--ink);box-shadow:var(--shadow);border-radius:var(--r-pill);padding:4px 5px 4px 14px;font-size:12px}#disc-pick[hidden]{display:none}#disc-pick span{color:var(--muted)}#disc-pick select{font:inherit;font-weight:600;color:inherit;background:transparent;border:0;border-radius:var(--r-pill);min-height:28px;cursor:pointer}#disc-pick select option{color:#1f2933;background:#fff}#disc-pick.on{box-shadow:0 0 0 1.5px var(--accent)}html.touch #disc-pick select{min-height:40px;font-size:16px}
#main .hint.by-disc{left:var(--dk)}
.ly-disc{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:2px 0 8px}.ly-disc select{flex:0 1 170px}
@media (max-width:820px),(pointer:coarse) and (max-height:500px){#disc-pick{left:8px;top:8px}#main:has(.drawer:not([hidden]),.psheet:not([hidden])) #disc-pick{display:none}}`;document.head.appendChild(st)}
