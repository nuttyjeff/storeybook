/* ===== phone shell: a five-slot bar and sheets that forward to the desktop controls ===== */
const DRAW_TOOLS=['room','poly','spline','road','fence','path','paved','shape','measure','text','paint','trunk','carp','beam','section','pin','walltype'];
let msheetKind=null;
function msheet(kind){const sh=$('#msheet'),b=$('#msheet-b');if(!sh)return;if(!kind||msheetKind===kind){sh.hidden=true;msheetKind=null;mbarSync();return}
  msheetKind=kind;let h='';
  if(kind==='draw'){h='<h3>Draw</h3><div class="ptiles">'+$$('.dock [data-tool],.dock #t-shape').filter(b=>!['select','pan'].includes(b.dataset.tool)).map(b=>{const key=b.dataset.tool||'shape';const on=(key==='shape'?/^shape/.test(tool):tool===key);return `<button type="button" class="ptile${on?' on':''}" data-pt="${key}">${b.querySelector('svg').outerHTML}<span>${esc(b.textContent.trim())}</span></button>`+(key==='poly'?`<button type="button" class="ptile${tool==='walltype'?' on':''}" data-pt="walltype"><svg class="ic" viewBox="0 0 24 24"><path d="M3 5h18v14H3zM3 12h18M9 5v7M15 12v7"/></svg><span>Wall type</span></button>`:'')}).join('')
    /* four tools that have no button in the dock: on a phone Search was the only way to them (audit X8) */
    +[['su-circle','Circle','<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="1"/>'],['su-scale','Scale','<rect x="4" y="11" width="9" height="9"/><path d="M13 11l7-7M15 4h5v5"/>'],['su-offset','Offset','<rect x="4" y="4" width="16" height="16"/><rect x="8" y="8" width="8" height="8"/>'],['su-tape','Tape measure','<path d="M3 8h18v8H3z"/><path d="M7 8v3M11 8v4M15 8v3M19 8v4"/>'],/* Services has no dock button either (the dock is full); it is also a Library row */['trunk','Services','<path d="M3 9h18v6H3z"/><path d="M3 12h18" stroke-dasharray="3 3"/>'],['beam','Beam',LIB_BEAM_IC]].map(([k,n,ic])=>`<button type="button" class="ptile${tool===k?' on':''}" data-pt="${k}"><svg class="ic" viewBox="0 0 24 24">${ic}</svg><span>${n}</span></button>`).join('')+'</div>'}
  else{const items=[/* what only Search opens (the Outliner, 3D styles, Recent messages): the magnifier at the top has no room on a phone */['b-find','Search'],['t-rcp','Ceiling plan'],['t-layers','Tags'],['vbld','Building'],...(planTabs().length>1&&!curTab.inSite?[['vcamp','Campus']]:[]),['__floors','Floors'],['m-sheets','Drawing sheets'],['m-versions','Versions'],['m-snaps','Snapshots'],['m-undp','Underlay'],['m-fire','Exits check'],['m-ai','AI assistant'],['b-lock',S.locked?'Unlock rooms':'Lock rooms'],['b-set','Settings'],['b-fb','Give feedback'],['m-guide','Guide'],['m-tut','Tutorial'],['m-plans','My plans'],['m-site','Site of blocks'],['m-open','Open file'],['m-save','Save file'],['m-axes','Design axes']];
    h='<h3>More</h3><div class="ptiles">'+items.map(([id,lab])=>{const src=id.startsWith('__')?null:$('#'+id);if(!src&&!id.startsWith('__'))return '';const ic=src&&src.querySelector('svg')?src.querySelector('svg').outerHTML:'<svg class="ic" viewBox="0 0 24 24"><rect x="4" y="4" width="16" height="16" rx="3"/></svg>';return `<button type="button" class="ptile" data-pm="${id}">${ic}<span>${lab}</span></button>`}).join('')+'</div>'}
  b.innerHTML=h;sh.hidden=false;/* from the top each time: it opened as far down as the last sheet was left, with its first tools out of sight */b.scrollTop=0;if(P.lib||P.insp){P.lib=false;P.insp=false;savePrefs();applyDrawers()}mbarSync()}
/* Esc, one step at a time: cancel the line being drawn, then the pick box, then the tool, then the selection. The phone Cancel chip and the Select slot run the same cascade. */
function escapeAction(){
  if(EXM.on){exmStop();return}
  if((polyTool()||tool==='shape-poly')&&polyPts&&polyPts.length){const one=tool==='shape-poly';cancelPoly();if(one)setTool('select');return}
  if(walkPick){walkPickEnd();updateHint();render();return}
  if(detBox){detBox=false;updateHint();render();return}
  if(calib){calib=null;renderUnderPanel()}else if(underMove){underMove=false;renderUnderPanel()}else if(tool!=='select')setTool('select');else{sel.clear();pinSel=null;secSel=false;render();renderInspector()}
  closePops();updateHint();escSync()}
function escSync(){const ea=$('#esc-all');if(ea)ea.hidden=!(detBox&&PHONE());const c=$('#esc');if(!c)return;const drawing=polyPts&&polyPts.length>0;const live=tool!=='select'||drawing||walkPick||detBox||calib||underMove||EXM.on;
  /* a phone, and any other touch screen (an iPad has no Esc key either); there the walls bar already has Done and ✕ while a line is being drawn */
  /* the Wall type strip has its own Done */c.hidden=!(live&&(PHONE()||(TOUCH&&!drawing))&&!WALK.on)||tool==='walltype'&&PHONE()&&!detBox;if(!c.hidden)$('#esc span').textContent=drawing?'Cancel line':walkPick?'Cancel':tool==='place'?'Stop placing':'Done';try{escPlace()}catch(e){}}
function mbarSync(){escSync();carpStrip();svcStrip();wtStrip();rvStrip();const bar=$('#mbar');if(!bar)return;const drawOn=DRAW_TOOLS.includes(tool)||/^shape/.test(tool);
  bar.querySelectorAll('[data-m]').forEach(b=>{const k=b.dataset.m;b.classList.toggle('on',k==='select'?(tool==='select'&&!msheetKind&&!P.lib&&!P.insp):k==='draw'?((drawOn&&!P.lib&&!P.insp&&msheetKind!=='more')||msheetKind==='draw'):k==='lib'?P.lib:k==='insp'?P.insp:msheetKind==='more')});
  const dl=bar.querySelector('[data-m=draw] span');if(dl){const src=drawOn?($$('.dock [data-tool],.dock #t-shape').find(b=>(b.dataset.tool||'shape')===(/^shape/.test(tool)?'shape':tool))):null;const lt=LIB_TOOLS.find(x=>x.tool===tool);dl.textContent=src?src.textContent.trim():lt?lt.name:'Draw'}
  const ps=$('#pstrip');if(ps){const on=tool==='place'&&placeLib&&PHONE();ps.hidden=!on;if(on)$('#pstrip-t').textContent='Placing '+placeLib.name+' · tap the plan'}
  const pp=$('#paintstrip');if(pp){const on=tool==='paint'&&PHONE();pp.hidden=!on;if(on){const pb=$('#paintstrip-part');if(pb){pb.hidden=!is3D;pb.classList.toggle('on',!!P.paintFace)}}}}
/* phone paint strip: the same presets as the Details palette, scrolling sideways, plus the colour wheel */
function paintStrip(){const el=$('#paintstrip-sw');if(!el)return;const pc=(P.paintCol||'#d9c7a7').toLowerCase();
  el.innerHTML=COLOR_PRESETS.map(([n,c])=>`<button type="button" class="psw${c.toLowerCase()===pc?' on':''}" data-paintc="${c}" title="${esc(n)}" aria-label="${esc(n)}" style="background:${c}"></button>`).join('')+`<label class="psw pcustom" title="Any colour" style="background:${pc}"><input type="color" value="${pc}" data-paintwheel></label>`;
  const on=el.querySelector('.psw.on');if(on)on.scrollIntoView({inline:'center',block:'nearest'});
  /* one part only: a 3D choice, so the button shows there */
  const pb=$('#paintstrip-part');if(pb){pb.hidden=!is3D;pb.classList.toggle('on',!!P.paintFace);pb.setAttribute('aria-pressed',P.paintFace?'true':'false')}}
$('#paintstrip')&&$('#paintstrip').addEventListener('click',e=>{if(e.target.closest('#paintstrip-done')){setTool('select');return}
  if(e.target.closest('#paintstrip-part')){P.paintFace=!P.paintFace;savePrefs();paintStrip();const f=$('#p-sel [data-paintface]');if(f)f.checked=P.paintFace;toast(P.paintFace?'Painting one part at a time':'Painting the whole item');return}
  const b=e.target.closest('[data-paintc]');if(!b)return;P.paintCol=b.dataset.paintc;savePrefs();updateHint();paintStrip()});
$('#paintstrip')&&$('#paintstrip').addEventListener('input',e=>{if(!e.target.matches('[data-paintwheel]'))return;P.paintCol=e.target.value;savePrefs();updateHint();const pc=$('#paintstrip .pcustom');if(pc)pc.style.background=e.target.value;$$('#paintstrip .psw').forEach(x=>x.classList.toggle('on',(x.dataset.paintc||'').toLowerCase()===e.target.value.toLowerCase()))});
/* phones have no Enter key for "detect the whole sheet" */
$('#esc-all')&&$('#esc-all').addEventListener('click',()=>{if(detBox)runDetect(null);escSync()});
$('#mbar')&&$('#mbar').addEventListener('click',e=>{const b=e.target.closest('[data-m]');if(!b)return;const k=b.dataset.m;
  if(k==='select'){msheet(null);if(P.lib||P.insp){P.lib=false;P.insp=false;savePrefs();applyDrawers()}if(EXM.on||tool!=='select'||(polyPts&&polyPts.length)||detBox||calib||underMove||walkPick)escapeAction();else if(multiMode)setMulti(false);else if(sel.size||pinSel||secSel){sel.clear();pinSel=null;secSel=false;render();renderInspector()}else setTool('select');return}
  if(k==='draw'){msheet('draw');return}
  if(k==='more'){msheet('more');return}
  if(k==='lib'){msheet(null);$('#t-lib').click();return}
  if(k==='insp'){msheet(null);/* from an issue, Details goes back to the list it came from */if(RVS.id&&!P.insp){rvBack();return}$('#t-insp').click();return}});
$('#msheet')&&$('#msheet').addEventListener('click',e=>{if(e.target.closest('[data-msheet-close]')){msheet(null);return}
  const pt=e.target.closest('[data-pt]');if(pt){const key=pt.dataset.pt;const src=key==='shape'?$('#t-shape'):$(`.dock [data-tool="${key}"]`);msheet(null);if(src)src.click();else if(/^su-/.test(key)||key==='trunk'||key==='beam'||key==='walltype')setTool(key);if(key==='shape'){const pp=$('#pop-shape');if(pp&&!pp.hidden){pp.style.left='12px';pp.style.right='12px';pp.style.top='auto';pp.style.bottom='calc(70px + env(safe-area-inset-bottom,0px))'}}return}
  const pm=e.target.closest('[data-pm]');if(pm){const id=pm.dataset.pm;msheet(null);if(id==='__floors'){openInsp();showTab('bld',true)}else{const src=$('#'+id);if(src)src.click()}}});
$('#esc')&&$('#esc').addEventListener('click',()=>escapeAction());
$('#pstrip-done')&&$('#pstrip-done').addEventListener('click',()=>setTool('select'));
/* phones: pull a sheet down by its handle to dismiss it; a short pull springs back */
$$('.grab[data-close]').forEach(g=>{let y0=null,dr=null;const dw=()=>g.closest('.drawer');
  g.addEventListener('pointerdown',e=>{y0=e.clientY;dr=dw();dr.style.transition='none';capPtr(g,e.pointerId)});
  g.addEventListener('pointermove',e=>{if(y0==null||!dr)return;const dy=Math.max(0,e.clientY-y0);if(dy>4)g.dataset.swiped='1';dr.style.transform=`translateY(${dy}px)`;dr.style.opacity=String(Math.max(0.35,1-dy/400))});
  const end=e=>{if(y0==null||!dr)return;const dy=e.clientY-y0;const d=dr;y0=null;dr=null;d.style.transition='';d.style.transform='';d.style.opacity='';
    /* a real pull (over 70 px) dismisses; a shorter one springs back; a plain tap falls through to the click handler, which also dismisses */
    if(dy>70){const id=g.dataset.close;if(id==='d-lib')P.lib=false;if(id==='d-insp')P.insp=false;savePrefs();applyDrawers()}
    if(g.dataset.swiped)setTimeout(()=>delete g.dataset.swiped,350)};
  g.addEventListener('pointerup',end);g.addEventListener('pointercancel',end)});
document.addEventListener('click',e=>{const g=e.target.closest('.grab[data-close]');if(g){if(g.dataset.swiped)return;const id=g.dataset.close;if(id==='d-lib')P.lib=false;if(id==='d-insp')P.insp=false;savePrefs();applyDrawers();return}
  const a=e.target.closest('[data-mact]');if(a){const k=a.dataset.mact;if(k==='rot')rotateSel(90);else if(k==='dup')duplicateSel();else if(k==='del')deleteAction()}});
window.addEventListener('resize',()=>mbarSync());
/* phones: pull any sheet down to close it, from anywhere on it, not only the grab bar. A pull starts only when the
   content under the finger is already scrolled to the top, so scrolling inside a sheet still works. */
(function(){let st=null;
  const sheetOf=t=>{if(!PHONE())return null;const d=t.closest('#d-insp,#d-lib,#msheet');return d&&!d.hidden?d:null};
  const atTop=(t,d)=>{for(let e=t;e&&e!==d.parentElement;e=e.parentElement){if(e.scrollHeight>e.clientHeight+1&&e.scrollTop>0&&/(auto|scroll)/.test(getComputedStyle(e).overflowY))return false}return true};
  const close=d=>{if(d.id==='msheet'){msheet(null);return}if(d.id==='d-lib')P.lib=false;if(d.id==='d-insp')P.insp=false;savePrefs();applyDrawers();mbarSync()};
  document.addEventListener('touchstart',e=>{st=null;if(e.touches.length!==1)return;const t=e.target;/* a field being typed in, a slider or a picker keeps its own gestures; an unfocused field is just part of the sheet */if(t.closest('select,input[type=range],.grab')||(t.closest('input,textarea,[contenteditable=true]')&&t.closest('input,textarea,[contenteditable=true]')===document.activeElement))return;const d=sheetOf(t);if(!d)return;
    const p=e.touches[0];st={d,t,x:p.clientX,y:p.clientY,on:false,top:atTop(t,d)}},{passive:true});
  document.addEventListener('touchmove',e=>{if(!st)return;const p=e.touches[0],dx=p.clientX-st.x,dy=p.clientY-st.y;
    if(!st.on){if(Math.abs(dy)<10&&Math.abs(dx)<10)return;if(!st.top||dy<=0||Math.abs(dx)>Math.abs(dy)){st=null;return}st.on=true;st.d.style.transition='none'}
    e.preventDefault();const y=Math.max(0,dy);st.d.style.transform=`translateY(${y}px)`;st.d.style.opacity=String(Math.max(0.35,1-y/400))},{passive:false});
  const end=e=>{if(!st)return;const s0=st;st=null;if(!s0.on)return;const p=(e.changedTouches&&e.changedTouches[0])||{clientY:s0.y};const dy=p.clientY-s0.y;
    s0.d.style.transition='';s0.d.style.transform='';s0.d.style.opacity='';if(dy>70)close(s0.d);
    /* the finger lifted over a button after a pull must not press it */const stop=ev=>{ev.stopPropagation();ev.preventDefault()};document.addEventListener('click',stop,{capture:true,once:true});setTimeout(()=>document.removeEventListener('click',stop,{capture:true}),400)};
  document.addEventListener('touchend',end,{passive:true});document.addEventListener('touchcancel',end,{passive:true})})();
$$('[data-close]').forEach(b=>b.addEventListener('click',()=>{P.lib=false;savePrefs();applyDrawers()}));
function notice(title,lines,foot){const t=$('#toast');t.innerHTML=`<b>${esc(title)}</b>`+lines.map(l=>`<br>· ${esc(l)}`).join('')+(foot?`<br><span style="opacity:.8">${esc(foot)}</span>`:'');t.hidden=false;clearTimeout(toastT);toastT=setTimeout(()=>t.hidden=true,9000)}
/* a message stays about as long as it takes to read (2.6 s at least, 12 s at most). It never takes clicks, so it cannot block what is under it. The last few are kept so one that was missed can be read again (Command search: Recent messages) */
let toastT=null;const TOASTS=[];
function toast(m){const t=$('#toast');t.textContent=m;t.hidden=false;TOASTS.push({m:String(m),at:Date.now()});if(TOASTS.length>12)TOASTS.shift();clearTimeout(toastT);const ms=Math.min(12000,Math.max(2600,String(m).length*65));toastT=setTimeout(()=>{t.hidden=true},ms)}
function toastLog(){if(!TOASTS.length)return toast('No messages yet');const el=$('#tpl-body');delete $('#tpl-modal').dataset.keep;$('#tpl-title').textContent='Recent messages';$('#tpl-sub').textContent='newest first';TPLD.code=null;el.innerHTML=TOASTS.slice().reverse().map(x=>`<div class="pv-row na"><span class="mk" style="width:70px;font-weight:400">${new Date(x.at).toLocaleTimeString([], {hour:'2-digit',minute:'2-digit',second:'2-digit'})}</span><span>${esc(x.m)}</span></div>`).join('');$('#tpl-modal').hidden=false}

