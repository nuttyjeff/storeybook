/* ================= layers ================= */
const LAYER_DEF=[['walls','Walls and rooms'],['site','Site: roads, fences, outdoor items'],['doors','Doors and windows'],['secz','Security zones'],['furn','Furniture'],['carp','Carpentry'],['beams','Beams and core walls'],['slabs','Slab panels'],['labels','Room labels'],['areas','Room areas'],['walldims','Wall dimensions'],['measures','Measurements'],['texts','Text labels'],['zones','Clearance zones'],['gaps','Spacing guides'],['under','Floor plan underlay'],['grid','Grid'],['cgrid','Column grid'],['mig','MIG check'],['ceil','Ceiling items'],['svc','Services'],['cover','Coverage and camera views']];
const EYE='<svg class="ic" viewBox="0 0 24 24"><path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/></svg>';
const EYEOFF='<svg class="ic" viewBox="0 0 24 24"><path d="M3 3l18 18"/><path d="M10.6 5.1A10 10 0 0 1 12 5c6 0 10 7 10 7a17 17 0 0 1-3.2 3.9M6.6 6.6C3.8 8.4 2 12 2 12s4 7 10 7a9.7 9.7 0 0 0 4.4-1"/><path d="M9.9 9.9a3 3 0 0 0 4.2 4.2"/></svg>';
/* a layer switched back to its default is removed from the prefs, so off-then-on leaves them exactly as they were */
function lySet(k,on){on=!!on;if(on===(k!=='secz'&&k!=='slabs'))delete P.layers[k];else P.layers[k]=on}
let lyKinds=false,lySvcOpen=false;
/* the Services layer's systems, folded open while one of them is hidden (as the kinds of furniture are) */
const lySvcHid=()=>Object.keys(SVC_SYS).some(k=>!LY('sv_'+k));
function renderLayers(){
  let h=`<div class="ly-disc"><span>One discipline</span><select data-discview aria-label="Show one discipline">${discOpts()}</select></div>`;const kindsOpen=lyKinds||P.hideCats.length>0;
  const svOpen=lySvcOpen||lySvcHid();
  LAYER_DEF.forEach(([k,n])=>{const on=LY(k);
    h+=`<div class="ly${on?'':' off'}"><span>${n}</span>${k==='svc'?`<button type="button" class="btn icon ghost sm lyx" data-lysx aria-expanded="${svOpen}" aria-label="${svOpen?'Fold away':'Show'} the service systems" title="${svOpen?'Fold away':'Show'} the service systems">${svOpen?'▾':'▸'}</button>`:''}${k==='furn'?`<button type="button" class="btn icon ghost sm lyx" data-lyx aria-expanded="${kindsOpen}" aria-label="${kindsOpen?'Fold away':'Show'} the kinds of furniture" title="${kindsOpen?'Fold away':'Show'} the kinds of furniture">${kindsOpen?'▾':'▸'}</button>`:''}<button type="button" class="btn icon ghost sm" data-ly="${k}" aria-pressed="${on}" aria-label="${on?'Hide':'Show'} ${n}">${on?EYE:EYEOFF}</button></div>`;
    /* each service system on its own, like a SketchUp tag inside a tag folder: its colour, its code and its name */
    if(k==='svc'&&svOpen){h+=`<div class="ly sub sv-all"><span>Systems</span><button type="button" class="btn sm ghost" data-svall="1">All on</button><button type="button" class="btn sm ghost" data-svall="0">All off</button></div>`;
      Object.keys(SVC_SYS).forEach(q=>{const T=SVC_SYS[q],con=LY('sv_'+q);h+=`<div class="ly sub sv${con&&on?'':' off'}"><span><i class="svsw" style="background:${svcColor({sys:q},isDark())}"></i><b class="svcd">${T.code}</b>${T.n}</span><button type="button" class="btn icon ghost sm" data-ly="sv_${q}" aria-pressed="${con}" aria-label="${con?'Hide':'Show'} ${T.n} (${T.code})">${con?EYE:EYEOFF}</button></div>`});
      /* the hanger rods, clamps and joints the 3D view draws on every run (461-services-supports.js): never on the plan, never in the checks */
      {const con=LY('sv_sup');h+=`<div class="ly sub svsup${con&&on?'':' off'}"><span>Supports and joints (3D)</span><button type="button" class="btn icon ghost sm" data-ly="sv_sup" aria-pressed="${con}" aria-label="${con?'Hide':'Show'} supports and joints">${con?EYE:EYEOFF}</button></div>`}
      /* real finishes, or each system in its own colour (462-services-real.js) */
      {const con=LY('sv_fin');h+=`<div class="ly sub svsup${con&&on?'':' off'}"><span>Real finishes (3D)</span><button type="button" class="btn icon ghost sm" data-ly="sv_fin" aria-pressed="${con}" aria-label="${con?'Colour by system':'Show real finishes'}" title="${con?'Show each system in its own colour':'Show real finishes'}">${con?EYE:EYEOFF}</button></div>`}}
    if(k==='furn'&&kindsOpen){const cats=[...new Set(LIB.map(l=>l.cat).concat(S.objs.filter(o=>o.t==='item').map(o=>o.cat),S.objs.filter(o=>o.setCat).map(o=>o.setCat)))].filter(c=>c!=='Door'&&c!=='Window'&&c!=='Column'&&c!=='Beam'&&c!=='Ceiling'&&c!=='Core'&&c!=='Carpentry');
      cats.forEach(c=>{const con=!P.hideCats.includes(c);h+=`<div class="ly sub${con&&on?'':' off'}"><span>${esc(c)}</span><button type="button" class="btn icon ghost sm" data-lycat="${esc(c)}" aria-pressed="${con}" aria-label="${con?'Hide':'Show'} ${esc(c)}">${con?EYE:EYEOFF}</button></div>`})}
  });
  $('#ly-list').innerHTML=h;
}
function layersChanged(){savePrefs();[...sel].forEach(id=>{const o=byId(id);if(o&&!visible(o))sel.delete(id)});clashDirty=true;renderLayers();render();renderInspector()}
$('#ly-list').addEventListener('click',e=>{if(e.target.closest('[data-lysx]')){e.stopPropagation();lySvcOpen=!(lySvcOpen||lySvcHid());if(!lySvcOpen&&lySvcHid())toast('Some service systems are hidden, so the list stays open');renderLayers();const x=$('#ly-list [data-lysx]');if(x)x.focus({preventScroll:true});return}
  {const a=e.target.closest('[data-svall]');if(a){e.stopPropagation();const on=a.dataset.svall==='1';Object.keys(SVC_SYS).forEach(q=>lySet('sv_'+q,on));if(on)lySet('svc',true);layersChanged();return}}
  if(e.target.closest('[data-lyx]')){e.stopPropagation();lyKinds=!(lyKinds||P.hideCats.length>0);if(!lyKinds&&P.hideCats.length)toast('Some kinds of furniture are hidden, so the list stays open');renderLayers();const x=$('#ly-list [data-lyx]');if(x)x.focus({preventScroll:true});return}
  const b=e.target.closest('[data-ly],[data-lycat]');if(!b)return;
  if(b.dataset.ly){const k=b.dataset.ly;lySet(k,!LY(k));if(k==='secz'){if(!$('#p-secz').hidden)renderSecz();if(is3D)build3D()}}else{const c=b.dataset.lycat;const i=P.hideCats.indexOf(c);if(i<0)P.hideCats.push(c);else P.hideCats.splice(i,1)}
  layersChanged()});
$('#ly-all').addEventListener('click',()=>{P.layers={};P.hideCats=[];DISC_VIEW='';DISC_ALL=true;if(curTab)autosave();layersChanged()});
$('#t-rcp').addEventListener('click',()=>{if(is3D)set3D(false);setRCP(!P.rcp)});$('#t-rcp').classList.toggle('on',!!P.rcp);
$('#t-layers').addEventListener('click',e=>{e.stopPropagation();const p=$('#pop-layers');const open=p.hidden;closePops();p.hidden=!open;$('#t-layers').classList.toggle('on',open);if(open){renderLayers();placeUpPop(p,e.currentTarget)}});
/* a popover that opens upwards from a dock button: stays below the plan tabs (scrolling inside if it must), and on phones,
   where the dock is hidden and the button has no box, sits above the bottom bar */
function placeUpPop(p,btn){p.style.overflowY='auto';const m=$('#main').getBoundingClientRect(),r=btn.getBoundingClientRect(),tb=$('#ptabs'),tbr=tb&&tb.offsetParent?tb.getBoundingClientRect():null;
  const topLimit=Math.max(m.top,tbr&&tbr.bottom>m.top?tbr.bottom:m.top)+8;
  if(!r.width||!r.height||PHONE()){const bar=$('#mbar'),br=bar&&bar.offsetParent?bar.getBoundingClientRect():null;const bottom=br?m.bottom-br.top+8:16;
    p.style.left='8px';p.style.right='8px';p.style.top='auto';p.style.bottom=bottom+'px';p.style.maxHeight=Math.max(160,m.bottom-bottom-topLimit)+'px';return}
  p.style.right='';p.style.left=Math.max(8,Math.min(m.width-300,r.left-m.left-120))+'px';p.style.bottom=(m.bottom-r.top+8)+'px';p.style.top='auto';p.style.maxHeight=Math.max(160,r.top-8-topLimit)+'px'}

/* the Services layer's rows (kept out of the first page) */
{const st=document.createElement('style');st.textContent='.ly .svsw{display:inline-block;width:12px;height:12px;border-radius:3px;margin-right:7px;vertical-align:-1px;box-shadow:inset 0 0 0 1px rgba(0,0,0,.18)}.ly .svcd{display:inline-block;min-width:36px;font-weight:600}.ly.sv>span{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.ly.sv-all{gap:4px}.ly.sv-all>span{color:var(--muted)}.ly.off .svsw{opacity:.35}';document.head.appendChild(st)}
