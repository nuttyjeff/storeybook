/* ================= audit 5.0.0: layout (U3 to U14) and accessibility (A2 to A10) ================= */
(()=>{const st=document.createElement('style');st.textContent=`
/* legends and the tutorial offer centre on the plan the open drawers leave free; they centred on the whole window and covered Details on an iPad held upright (U3, U4) */
#main{--dl:0px;--dr:0px}#main:has(#d-lib:not([hidden])){--dl:302px}#main:has(#d-insp:not([hidden])){--dr:322px}
@media (max-width:1100px){#main:has(#d-lib:not([hidden])){--dl:262px}#main:has(#d-insp:not([hidden])){--dr:292px}}
#main :is(.sz-legend,.cmp-legend),#main #tut-cta{left:calc(var(--dl) + (100% - var(--dl) - var(--dr))/2);max-width:calc(100% - var(--dl) - var(--dr) - 24px)}
#main #tut-cta{z-index:9}.sz-legend .szc{white-space:nowrap}
/* at the foot of a narrow window the compass stands at the left of that free width: the compare key starts right of it, and so does the tool hint, which
   also keeps off the drawers there and in 3D (it ran under both, and over the compass, at 1100 px) */
@media (min-width:821px) and (max-width:1100px) and (min-height:501px){#main{--nl:72px}}
#main .cmp-legend{left:calc(var(--dl) + var(--nl,0px) + (100% - var(--dl) - var(--nl,0px) - var(--dr))/2);max-width:calc(100% - var(--dl) - var(--nl,0px) - var(--dr) - 16px)}
@media (max-width:1100px){#main .hint{left:calc(var(--dl) + var(--nl,0px) + 8px);right:calc(var(--dr) + 8px);max-width:none}}
#main.mode3d .hint{left:calc(var(--dl) + var(--nl,0px) + 8px);right:calc(var(--dr) + 8px);max-width:none}
@media (max-width:820px),(pointer:coarse) and (max-height:500px){#main{--dl:0px!important;--dr:0px!important}
  /* phones: the compare key starts right of the compass and wraps instead of running off both edges */
  #main .cmp-legend{left:64px;right:8px;transform:none;max-width:none;flex-wrap:wrap;row-gap:2px}}
/* nits: the step counter never wraps, a menu is never wider than the screen, a tab's focus ring is drawn inside the strip that would clip it (U11, U13, U14) */
#tut .th>b{min-width:0}#tut .th .muted{white-space:nowrap;flex:none}
.pop{max-width:calc(100vw - 24px)}
/* on a touch screen the 2D / 3D button is 40 px tall and reached 4 px into the foot of Details */
html.touch #main .view-toggle{bottom:44px}
.ptab:focus-visible,.ptab .x:focus-visible,.ptab-add:focus-visible{outline:2px solid var(--accent);outline-offset:-2px}
/* the plan, the save status and the compass can be reached with the keyboard (A4) */
#plan{outline:none}#plan:focus-visible{outline:2px solid var(--accent);outline-offset:-3px}
#status:focus-visible,#north:focus-visible{outline:2px solid var(--accent);outline-offset:2px}#north:focus-visible{border-radius:50%}
.pop:focus,.keys-modal:focus,#cmdk:focus{outline:none}
/* labels the tutorial draws on the plan are text, so they take the darker red; rings and dots keep the vermilion (A6) */
:root{--tut-text:#c7301f}@media (prefers-color-scheme:dark){:root:not([data-theme="light"]){--tut-text:#ff6b5c}}:root[data-theme="dark"]{--tut-text:#ff6b5c}
/* an iPad held upright with two plans open: the Campus button pushed Save onto a second header row, so Save shows its icon alone there (U14) */
@media (min-width:821px) and (max-width:900px){header.top:has(#vcamp:not([hidden])) #b-save{font-size:0;gap:0;padding:0 11px}header.top:has(#vcamp:not([hidden])) .tb{gap:4px}}
/* header buttons are 44 px on a touch screen wide enough to keep them on one row (A10). At 834 px and on phones 44 px wraps the header onto another row
   (measured: iPad upright 128 to 182 px, iPhone 13 109 to 162 px, 320 px wide 106 to 158 px), so those keep 40 px */
@media (min-width:1000px) and (min-height:501px){html.touch :is(#_,header.top) :is(#_,.btn){min-width:44px!important;min-height:44px!important}}`;document.head.appendChild(st);
  const on=(e,t,f,c)=>e&&e.addEventListener(t,f,c);
  /* which was used last, the keyboard or a pointer. The code at the end of this file already hands the focus back to the button that opened a menu or dialog;
     closed() below only covers what that misses (Search, and the save status, which is not a button element), and only for someone working by keyboard */
  let tKey=0,tPtr=0;addEventListener('keydown',()=>{tKey=performance.now()},true);addEventListener('pointerdown',()=>{tPtr=performance.now()},true);const byKeys=()=>tKey>=tPtr;
  /* --- menus and dialogs take the focus when they open and hand it back when they close (A2, A3) --- */
  const POPS={'pop-set':'#b-set','pop-fb':'#b-fb','pop-more':'#b-more','pop-shape':'#t-shape','pop-layers':'#t-layers','pop-floor':'#b-floor','pop-stl':'#v3-stl','pop-save':'#status'};
  const isDlg=m=>m&&m.nodeType===1&&m.matches('.keys-modal,#cmdk')&&m.id!=='ai-panel';
  const shown=e=>!!(e&&e.getClientRects().length);
  const stops=m=>[...m.querySelectorAll('button,input,select,textarea,a[href],[tabindex="0"]')].filter(x=>!x.disabled&&shown(x));
  const trig=m=>{const q=POPS[m.id];return q?$(q):null};
  function opened(m){const pop=m.classList.contains('pop'),a=document.activeElement,t=trig(m),out=a&&a!==document.body&&!m.contains(a)?a:null;
    if(pop){m._ret=shown(t)?t:out;if(t){t.setAttribute('aria-haspopup','true');t.setAttribute('aria-expanded','true')}
      if(!m.hasAttribute('role'))m.setAttribute('role','group');if(t&&!m.hasAttribute('aria-label'))m.setAttribute('aria-label',t.getAttribute('aria-label')||{'pop-save':'Saving','pop-floor':'Floors'}[m.id]||t.getAttribute('title')||t.textContent.trim())}
    else{m._ret=out||m._ret0||null;m._ret0=null;m.setAttribute('aria-modal','true')}
    if(!m.hasAttribute('tabindex'))m.tabIndex=-1;if(!m.contains(document.activeElement))try{m.focus({preventScroll:true})}catch(e){}}
  function closed(m){const t=trig(m);if(t)t.setAttribute('aria-expanded','false');const r=m._ret,a=document.activeElement;m._ret=null;
    if(r&&byKeys()&&document.contains(r)&&shown(r)&&(!a||a===document.body||m.contains(a)))try{r.focus({preventScroll:true})}catch(e){}}
  const mo=new MutationObserver(recs=>{for(const rec of recs){
    if(rec.type==='childList'){rec.addedNodes.forEach(n=>{if(isDlg(n))watch(n)});rec.removedNodes.forEach(n=>{if(isDlg(n)&&n._open){n._open=false;closed(n)}});continue}
    const m=rec.target,now=!m.hidden;if(now===!!m._open)continue;m._open=now;now?opened(m):closed(m)}});
  function watch(m){if(m._watched)return;m._watched=true;mo.observe(m,{attributes:true,attributeFilter:['hidden']});if(!m.hidden){m._open=true;opened(m)}}
  const boot=()=>{Object.keys(POPS).forEach(id=>{const m=document.getElementById(id);if(m)watch(m);const t=$(POPS[id]);if(t&&!t.hasAttribute('aria-expanded')){t.setAttribute('aria-haspopup','true');t.setAttribute('aria-expanded','false')}});
    document.querySelectorAll('.keys-modal,#cmdk').forEach(m=>{if(isDlg(m))watch(m)});mo.observe(document.body,{childList:true})};
  /* Tab stays inside the dialog in front */
  document.addEventListener('keydown',e=>{if(e.key!=='Tab'||e.ctrlKey||e.metaKey||e.altKey)return;
    /* the plan can now hold the focus. Reached with the keyboard (F6, then Tab), Tab carries on to the next control instead of switching the view over and over,
       which would hold the focus there for good; 2 and 3 switch the view. After a click on the plan Tab switches the view as it always has */
    if(!e.shiftKey&&e.target.id==='plan'&&KBNAV){e.stopPropagation();return}
    const m=[...document.querySelectorAll('.keys-modal:not([hidden]),#cmdk:not([hidden])')].filter(isDlg).pop();if(!m)return;
    const l=stops(m),a=document.activeElement,first=l[0],last=l[l.length-1],go=x=>{e.preventDefault();try{(x||m).focus()}catch(z){}};
    if(!m.contains(a)){e.stopPropagation();go(e.shiftKey?last:first)}else if(!l.length)go(m);else if(e.shiftKey&&(a===first||a===m))go(last);else if(!e.shiftKey&&a===last)go(first)},true);
  /* --- the save status opens its panel with Enter or Space; the compass turns with the arrow keys (A4) --- */
  /* on a touch screen the status keeps its plain role: as a button it would have to be 40 px tall there (it is one 7 to 17 px line under the plan name), and that makes the header taller */
  const kb=()=>{const s=$('#status');if(s){if(!TOUCH)s.setAttribute('role','button');s.tabIndex=0;s.setAttribute('aria-haspopup','true');if(!s.hasAttribute('aria-expanded'))s.setAttribute('aria-expanded','false');
      on(s,'keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();e.stopPropagation();s.click()}})}
    const n=$('#north');if(n){n.tabIndex=0;n.setAttribute('role','slider');n.setAttribute('aria-label','North, in degrees clockwise from the top of the plan');n.setAttribute('aria-valuemin','0');n.setAttribute('aria-valuemax','359');
      on(n,'keydown',e=>{const d={ArrowRight:1,ArrowUp:1,ArrowLeft:-1,ArrowDown:-1}[e.key];if(!d&&e.key!=='Home')return;e.preventDefault();e.stopPropagation();setNorth(e.key==='Home'?0:num(S.north,0)+d*(e.shiftKey?1:5))})}};
  /* [ and ] step the selection through the objects on show, so one object can be picked without a pointer (free in both key sets) */
  document.addEventListener('keydown',e=>{if((e.key!=='['&&e.key!==']')||e.ctrlKey||e.metaKey||e.altKey||e.defaultPrevented)return;const t=e.target,tag=(t.tagName||'').toLowerCase();
    if(tag==='input'||tag==='textarea'||tag==='select'||t.isContentEditable||WALK.on||bldView||document.querySelector('.keys-modal:not([hidden]):not(#ai-panel),#cmdk:not([hidden])'))return;
    const l=S.objs.filter(o=>visible(o)&&pickable(o));if(!l.length)return;e.preventDefault();const fwd=e.key===']';let i=-1;l.forEach((o,k)=>{if(sel.has(o.id)&&(fwd||i<0))i=k});
    const k=i<0?(fwd?0:l.length-1):(i+(fwd?1:l.length-1))%l.length,o=l[k];setSel([o.id]);toast(objLabel(o)+' · '+(k+1)+' of '+l.length)});
  /* --- a message never lands on the tool hint, a legend, the tutorial card or the Sun bar: it moves clear of whatever is showing where it would sit (U7, U8) --- */
  const AVOID=['#walk-hud','#walk-map','#walk-who','#walk-tip','#joy','#hint','#esc','#ai-bar','#ai-did','#disc-pick','#cmp-legend','#sz-legend','#svc-legend','#tut','#tut-cta','#sun-bar','#polybar','#multibar','#pstrip','#paintstrip','#carpstrip','#svcstrip','#wtstrip','#rvstrip'];let tcT=null;
  function toastClear(){const t=$('#toast'),m=$('#main');if(!t||!m)return;if(t.style.top||t.style.bottom){t.style.top='';t.style.bottom=''}if(t.hidden){clearInterval(tcT);tcT=null;return}
    const mr=m.getBoundingClientRect(),r=t.getBoundingClientRect();if(!r.width)return;const h=r.height;
    /* on a phone an open panel fills the bottom, and its tabs were under the message */const ph=PHONE(),sh=ph?[...document.querySelectorAll('#d-insp,#d-lib,.psheet')].filter(e=>!e.hidden&&e.getClientRects().length):[],obs=AVOID.map(q=>$(q)).concat(sh,/* an open list, such as the floors on a phone */$$('.pop:not([hidden])'),ph?[$('#typ-note')]:[]).filter(e=>e&&!e.hidden).map(e=>e.getBoundingClientRect()).filter(b=>b.width&&b.height&&b.right>r.left&&b.left<r.right);
    const hit=y=>obs.find(b=>b.bottom>y-6&&b.top<y+h+6);if(!hit(r.top))return;
    const run=up=>{let y=r.top;for(let i=0;i<10;i++){const b=hit(y);if(!b)return y>=mr.top+6&&y+h<=mr.bottom-6?y:null;y=up?b.top-8-h:b.bottom+8}return null};
    const up=r.top+h/2>mr.top+mr.height/2;let y=run(up);if(y==null)y=run(!up);if(y==null&&sh.length){const top=Math.min(...sh.map(e=>e.getBoundingClientRect().top));if(top>mr.top+40)y=Math.max(mr.top+2,top-8-h)}
    /* a small phone with the Sun bar open has no clear spot: the message sits just above the bottom bar and the credit, off the time slider */
    if(y==null&&!up){let lim=mr.bottom;['.mbar','.credit'].forEach(q=>{const e=$(q),b=e&&e.getClientRects().length?e.getBoundingClientRect():null;if(b&&b.top>mr.top+mr.height/2&&b.right>r.left&&b.left<r.right)lim=Math.min(lim,b.top)});y=lim-8-h;if(y<=r.top)y=null}
    if(y==null)return;t.style.top=Math.round(y-mr.top)+'px';t.style.bottom='auto'}
  const tboot=()=>{const t=$('#toast');if(!t)return;new MutationObserver(()=>{toastClear();if(!t.hidden&&!tcT)tcT=setInterval(toastClear,300)}).observe(t,{attributes:true,attributeFilter:['hidden'],childList:true,characterData:true,subtree:true});/* a list opened while a message is up */document.addEventListener('click',()=>{if(!t.hidden)setTimeout(toastClear,0)},true);/* the walking help changes its lines while a message is up */const w=$('#walk-hud');if(w)new MutationObserver(()=>{if(!t.hidden)toastClear()}).observe(w,{attributes:true,attributeFilter:['hidden'],childList:true})};
  setTimeout(()=>{try{boot()}catch(e){console.warn(e)}try{kb()}catch(e){console.warn(e)}try{tboot()}catch(e){console.warn(e)}},0);
})();
function addSteppers(root){if(!TOUCH||!root)return;root.querySelectorAll('label>input[type=number]').forEach(inp=>{const lb=inp.parentElement;if(lb.querySelector('.stp'))return;const st=document.createElement('span');st.className='stp';st.innerHTML='<button type="button" data-stp="-1" aria-label="Less">−</button><button type="button" data-stp="1" aria-label="More">+</button>';lb.appendChild(st);lb.classList.add('has-stp');stpSync(inp)})}
/* a stepper button at the field's limit is greyed out rather than silently doing nothing */
function stpSync(inp){const st=inp&&inp.parentElement&&inp.parentElement.querySelector('.stp');if(!st)return;const cur=inp.value===''?(+inp.placeholder||0):(+inp.value||0);
  const lo=st.querySelector('[data-stp="-1"]'),hi=st.querySelector('[data-stp="1"]');lo.disabled=inp.disabled||(inp.min!==''&&cur<=+inp.min);hi.disabled=inp.disabled||(inp.max!==''&&cur>=+inp.max)}
document.addEventListener('input',e=>{if(e.target&&e.target.matches&&e.target.matches('label.has-stp>input[type=number]'))stpSync(e.target)},true);
/* after Tab onto one of its small buttons, a tap on a number box gave it the focus and left the text cursor outside it: Select all then took the page, and what was typed went in front of the old number (1 Jan 2027) */
{let from=false;const box=t=>t instanceof Element&&t.matches('label.has-stp>input[type=number]');document.addEventListener('pointerdown',e=>{const a=document.activeElement;from=box(e.target)&&!!a&&a.matches('.stp button')},true);
  document.addEventListener('click',e=>{const t=e.target;if(!from||!box(t)||document.activeElement!==t)return;from=false;const n=getSelection().focusNode;if(!n||!t.parentElement.contains(n))t.select()})}
document.addEventListener('click',e=>{const b=e.target.closest('[data-stp]');if(!b)return;const lb=b.closest('label'),inp=lb&&lb.querySelector('input[type=number]');if(!inp)return;
  let txt='';inp.parentElement.childNodes.forEach(n=>{if(n.nodeType===3)txt+=n.textContent});const deg=/°/.test(txt),step=inp.step&&+inp.step>0?+inp.step:(deg?15:Math.max(10,P.snapSize||50));
  const cur=inp.value===''?(+inp.placeholder||0):(+inp.value||0);let v=cur+step*(+b.dataset.stp);if(inp.min!==''&&v<+inp.min)v=+inp.min;if(inp.max!==''&&v>+inp.max)v=+inp.max;v=Math.round(v*100)/100;inp.value=v;inp.dispatchEvent(new Event('input',{bubbles:true}));inp.dispatchEvent(new Event('change',{bubbles:true}))});
function annotateInfo(root){if(!root)return;addSteppers(root);root.querySelectorAll('label').forEach(lb=>{if(lb.querySelector('.info'))return;const inp=lb.querySelector('input,select');if(!inp)return;if(inp.type==='checkbox'||inp.type==='color'||inp.type==='radio')return;
  let txt='';lb.childNodes.forEach(n=>{if(n.nodeType===3)txt+=n.textContent});txt=txt.replace(/\((?:mm|°|m²)\)/g,'').replace(/[:]/g,'').trim().toLowerCase().replace(/\s+/g,' ');
  const tip=PARAM_INFO[txt];if(!tip)return;
  const s=document.createElement('span');s.className='info';s.textContent='i';s.title=tip;s.setAttribute('role','img');s.setAttribute('aria-label',txt+': '+tip);s.tabIndex=0;
  lb.insertBefore(s,inp)})}
function renderInspector(){fireSel();if(multiMode)multiSync();{const bd=$('#b-del');if(bd)bd.disabled=!(sel.size||pinSel||(secSel===true&&S.section)||(secSel==='b'&&secB()))}
  const el=$('#p-sel');if(el.hidden)return;
  if(el.contains(document.activeElement)&&document.activeElement.tagName==='INPUT')return;
  inspFill(el)}
/* what Details holds now, written into el: the panel itself, or a loose element that is only read (edFresh, below) */
function inspFill(el){
  if(tool==='carp'){el.innerHTML=carpToolHTML();return}if((tool==='path'||tool==='paved')&&!(polyPts&&polyPts.length)){el.innerHTML=pvToolHTML();return}
  if(tool==='trunk'){el.innerHTML=svcToolHTML();return}
  if(tool==='beam'){el.innerHTML=beamToolHTML();return}
  if(tool==='walltype'){el.innerHTML=wtToolHTML();return}
  if(tool==='paint'){const pc=P.paintCol||'#d9c7a7';el.innerHTML=`<p class="big">Paint</p><p class="muted">Pick a colour, then click a wall, floor, door or item. Alt-click to pick up a colour. Shift-click a room to paint its walls. In Building, click a floor to paint its front, and Shift-click for every floor.</p><div class="row" style="margin:8px 0"><button class="btn sm" type="button" data-wtgo>Wall type: brick, block, glass…</button></div><div class="sec">Colour</div><div class="paintpal">${COLOR_PRESETS.map(([n,c])=>`<button type="button" class="psw${c.toLowerCase()===pc.toLowerCase()?' on':''}" data-paintc="${c}" title="${esc(n)}" style="background:${c}"></button>`).join('')}<label class="psw pcustom" title="Any colour" style="background:${pc}"><input type="color" value="${pc}" data-paintwheel></label></div><label class="chk" style="margin:8px 0"><input type="checkbox" data-paintface ${P.paintFace?'checked':''}> Paint one part only (3D) — e.g. a table top, not its legs</label><p class="muted">Works in 2D and in 3D. In 3D, click a wall face or the floor. Alt-click picks a colour.</p>`;return}
  if(secSel==='b'&&secB()){el.innerHTML=secBPanel();return}
  if(secSel===true&&S.section){el.innerHTML=`<p class="big">Section cut</p><p class="muted">Slices the 3D model along this line. Drag its end handles to move it.</p><div class="row" style="margin-top:8px"><button class="btn sm" type="button" data-sec="toggle">${S.section.on?'Turn off':'Turn on'}</button><button class="btn sm" type="button" data-sec="flip">Flip side</button></div><div class="row"><button class="btn sm" type="button" data-sec="del">Delete section</button></div><p class="muted" style="margin-top:8px">In the 3D view you can also use the Section and Flip buttons on the top bar.</p>`;return}
  const l=selList();
  if(!l.length){el.innerHTML=`<p class="big">Nothing selected</p><p class="muted">Click furniture to select it. Shift-click or drag a box to select several. Pick an item from the library to place it.</p><div class="sec">Plan</div><dl class="kv"><dt>Rooms</dt><dd>${S.objs.filter(o=>o.t==='room').length}</dd><dt>Walls</dt><dd>${S.objs.filter(o=>o.t==='wall'&&!o.site).length}</dd><dt>Furniture</dt><dd>${S.objs.filter(o=>o.t==='item'&&!isRiser(o)&&!isDev(o)&&!isBeam(o)).length}</dd></dl>`;return}
  let h='';
  const rotRow=`<div class="row"><button class="btn sm" type="button" data-act="ccw">${ICON.ccw}90° anticlockwise</button><button class="btn sm" type="button" data-act="cw">${ICON.cw}90° clockwise</button></div>`;
  const cmdRow=`<div class="row"><button class="btn sm" type="button" data-act="dup">Duplicate</button><button class="btn sm" type="button" data-act="copy">Copy</button><button class="btn sm" type="button" data-act="del">Delete</button>${l.length>1?`<button class="btn sm" type="button" data-act="${l.some(o=>o.gid)&&new Set(l.map(o=>o.gid)).size===1?'ungroup':'group'}">${l.some(o=>o.gid)&&new Set(l.map(o=>o.gid)).size===1?'Ungroup':'Group'}</button>`:''}</div>`;
  const arrRow=`<div class="sec">Repeat as an array</div><div class="fld"><label>Rows<input type="number" min="1" id="ar-r" value="1"></label><label>Columns<input type="number" min="1" id="ar-c" value="4"></label><label>Gap across (mm)<input type="number" id="ar-gx" value="0"></label><label>Gap down (mm)<input type="number" id="ar-gy" value="${l.some(o=>/workstation/i.test(o.cat||''))?WS_ROW_GAP:0}"></label><label class="full" style="color:var(--ink)"><input type="checkbox" id="ar-g"> Group the result</label></div><div class="row"><button class="btn sm primary" type="button" data-act="array">Create array</button></div>`;
  if(l.length===1){const o=l[0];
    if(isCarp(o))h=carpDetails(o)+rotRow+cmdRow;else if(isOut(o))h=outDetails(o)+rotRow+cmdRow;
    else if(isBeam(o))h=beamDetails(o)+rotRow+cmdRow;
    else if(isRiser(o))h=svcRiserDetails(o)+svcConnItemHTML(o)+rotRow+cmdRow;
    else if(isDev(o))h=devDetails(o)+rotRow+cmdRow;
    else if(o.t==='item'){h=`<p class="big">${esc(o.name)}</p><p class="muted">${esc(o.code)} · ${esc(o.cat)}${o.gid?' · in a group':''}</p>${(isOpening(o)||isCore(o))?`<label class="chk" style="margin:6px 0;color:var(--ink)"><input type="checkbox" data-f="exit"${o.exit?' checked':''}> Final exit (egress) — a safe exit for the fire check</label>`:''}${isCore(o)&&S.bld?(()=>{const b=S.bld,nm=levelNames(b),opt=(v,emp)=>`<option value="">${emp}</option>`+b.levels.map(l=>`<option value="${l.id}"${v===l.id?' selected':''}>${nm[l.id]}</option>`).join('');const[lo,hi]=coreRange(b,o);
      return`<div class="sec">Runs through</div><div class="fld"><label>From<select data-f="cfrom">${opt(o.from,'Lowest floor')}</select></label><label>To<select data-f="cto">${opt(o.to,'Top floor')}</select></label>${o.shape==='stair'?`<label class="full" style="color:var(--ink)"><input type="checkbox" data-f="croof"${o.roof!==false?' checked':''}> Continues to the roof (adds a stair-roof box)</label>`:''}</div>
      <p class="muted">On ${nm[b.levels[lo].id]} to ${nm[b.levels[hi].id]}. Moving or resizing it here moves it on every floor${o.shape==='lift'?'. Lifts stop at the top floor they serve and never go to the roof':''}.</p>`})():''}${isCeil(o)?`<div class="sec">${isCCTV(o)?'Camera':'Ceiling'}</div><div class="fld"><label>Drop below ceiling (mm)<input type="number" data-f="drop" value="${r1(o.drop||0)}" step="50"></label>${isCCTV(o)?`<label>Facing (°)<input type="number" data-f="r" value="${r1(o.r||0)}" step="5"></label><label>Tilt down (°)<input type="number" data-f="tilt" min="0" max="90" value="${r1(o.tilt||0)}" step="5"></label><label>Range (mm)<input type="number" data-f="range" value="${r1(o.range||15000)}" step="500"></label><label class="full">Field of view: <b id="fov-v">${Math.round(o.fov||90)}°</b><input type="range" data-f="fov" min="50" max="180" step="5" value="${o.fov||90}"></label>`:`<label>Coverage radius (mm)<input type="number" data-f="cov" value="${r1(o.cov||0)}" step="500" placeholder="0 = off"></label>`}</div>${isCCTV(o)?`<canvas id="cctv-pov" width="480" height="300" style="width:100%;border-radius:var(--r-m);margin-top:8px;background:#1b2026"></canvas><p class="muted" id="cctv-cov" style="margin:6px 0 0"></p><p class="muted">What the camera sees. Drag the dot in front of it on the plan to aim it; the shaded area on the plan is its view, cut off by walls.</p>`:`<p class="muted">${o.cov>0?'Coverage circle shows on the plan (Tags › Coverage and camera views). ':''}Top of the item sits ${fmt(o.drop||0)} mm below the ceiling.</p>`}`:''}
      <div class="fld" style="margin-top:10px">
      <label class="full">Label on plan<input data-f="label" value="${esc(o.label)}" placeholder="${esc(itemLabel(Object.assign({},o,{label:''})))}"></label>
      <label>Width (mm)<input type="number" data-f="w" value="${r1(o.w)}"></label><label>Depth (mm)<input type="number" data-f="d" value="${r1(o.d)}"></label>
      <label>Angle (°)<input type="number" data-f="r" value="${r1(o.r||0)}" step="15"></label><label>Height (mm)<input type="number" data-f="h" value="${r1(o.full&&isDoorItem(o)?doorH(o,lvVal(S.bld,bldLevel(S),'ceiling')):o.h||0)}"></label>
      <label>Centre X (mm)<input type="number" data-f="x" value="${r1(o.x)}"></label><label>Centre Y (mm)<input type="number" data-f="y" value="${r1(o.y)}"></label>
      ${o.shape==='L'?`<label>Leg width (mm)<input type="number" data-f="a" value="${r1(o.a||0)}"></label><span></span>`:''}
      ${canMount(o)?`<label style="align-self:start">Mount<select data-f="mount">${Object.keys(MOUNT_L).map(m=>`<option value="${m}"${m===mountOf(o)?' selected':''}>${MOUNT_L[m]}</option>`).join('')}</select></label>${isCeil(o)?'<span></span>':`<label>Above floor (mm)<input type="number" data-f="z" min="0" step="50" value="${r1(o.z||0)}"></label>`}`:''}
${isCeil(o)?`<label>Unit rate<input type="number" data-f="rate" value="${o.rate==null?'':o.rate}" placeholder="optional"></label><span></span>`:`      <label>Seats<input type="number" data-f="seats" value="${o.seats||0}"></label><label>Unit rate<input type="number" data-f="rate" value="${o.rate==null?'':o.rate}" placeholder="optional"></label>
      <label>Clear front (mm)<input type="number" data-f="cf" value="${r1(o.cf||0)}"></label><label>Clear back (mm)<input type="number" data-f="cb" value="${r1(o.cb||0)}"></label>`}
      <label>Category<select data-f="cat">${Object.keys(CATS).map(c=>`<option${c===o.cat?' selected':''}>${c}</option>`).join('')}</select></label><label>Code<input data-f="code" value="${esc(o.code)}"></label>
      </div>${P.clash&&clashCache.bad.has(o.id)?'<p class="muted" style="color:var(--danger);margin-top:8px">Overlaps another item.</p>':''}${svcConnItemHTML(o)}${rotRow}${cmdRow}${o.shape==='chair'?`<label class="fld" style="margin-top:8px;color:var(--ink)"><input type="checkbox" data-f="arms"${hasArms(o)?' checked':''}> Arm rests</label>`:''}${o.shape==='window'?`<div class="sec">Window</div><div class="fld"><label>Sill height (mm)<input type="number" data-f="sill" value="${r1(o.sill||0)}"${o.h?'':' disabled'}></label><label>Glass height (mm)<input type="number" data-f="h" value="${r1(o.h||0)}"${o.h?'':' disabled'}></label><label class="full" style="color:var(--ink)"><input type="checkbox" data-f="fullh"${o.h?'':' checked'}> Full height, floor to ceiling</label></div>${winCornerPanel(o)}<p class="muted">${o.h?`Head at ${fmt((o.sill||0)+o.h)} mm. `:''}Windows sit in the wall they are placed on and are shared by typical floors.</p>`:''}${/^door/.test(o.shape)?doorPanel(o):''}<div class="row"><button class="btn sm" type="button" data-act="tolib">Save to library</button></div>${o.arr?arrEditRow(o):arrRow}`}
    else if(o.t==='room'){const b=bboxPts(o.pts),isRect=o.pts.length===4&&o.pts.every(p=>(Math.abs(p[0]-b.x0)<1||Math.abs(p[0]-b.x1)<1)&&(Math.abs(p[1]-b.y0)<1||Math.abs(p[1]-b.y1)<1));
      const area=roomNetHere(o),kids=roomsIn(o,S.objs.filter(q=>q.t==='room'&&!q.court&&q.pts));let per=0;o.pts.forEach((p,i)=>{const q=o.pts[(i+1)%o.pts.length];per+=Math.hypot(q[0]-p[0],q[1]-p[1])});
      const its=S.objs.filter(x=>x.t==='item'&&pointInPoly(x.x,x.y,o.pts)&&!kids.some(k=>pointInPoly(x.x,x.y,k.pts)));const seats=its.reduce((a,x)=>a+(+x.seats||0),0);
      h=`<p class="big">${esc(o.name)}</p><p class="muted">Room · ${o.link?'follows the shape of its wall':o.pts.length+' corners'}${S.locked?' · locked':''}${o.raise>0?` · raised ${r1(o.raise)} mm`:''}</p>${o.link?'<div class="row" style="margin:4px 0"><button class="btn sm" type="button" data-act="unlink">Reshape it on its own</button></div>':''}${(()=>{if(!migCfg().on)return'';const mg=migRoom(o),M=migMap();/* a home's rooms have no rank to ask for */if(!mg&&homesOn())return'';const opts=`<option value=""${!o.ent?' selected':''}>From the room name</option><option value="none"${o.ent==='none'?' selected':''}>Not checked</option>`+[...M.keys()].map(c=>`<option value="${c}"${o.ent===c?' selected':''}>${c} · ${M.get(c)} m²</option>`).join('');
  return`<div class="migbox ${mg?'mig-'+mg.st:''}"><div class="sec" style="margin-top:0">MIG entitlement</div>${mg?`<p style="margin:2px 0"><b>${esc(mg.label)}</b>: entitled ${mg.ent} m², room is ${mg.area.toFixed(1)} m² · <b>${mg.st==='over'?`over by ${mg.diff.toFixed(1)} m²`:mg.st==='under'?`under by ${(-mg.diff).toFixed(1)} m²`:'within entitlement'}</b></p>`:`<p class="muted" style="margin:2px 0">No rank in the name. Put one in it (like COL or ME5) or pick one below.</p>`}<label class="fld" style="display:block;margin-top:6px">Entitlement<select data-f="ment" style="width:100%">${opts}</select></label></div>`})()}<div class="fld" style="margin-top:10px"><label class="full">Name<input data-f="name" value="${esc(o.name)}"></label>${isRect?`<label>Width (mm)<input type="number" data-f="rw" value="${r1(b.x1-b.x0)}"></label><label>Depth (mm)<input type="number" data-f="rd" value="${r1(b.y1-b.y0)}"></label>`:''}</div>
      <div class="sec">Measures</div><dl class="kv"><dt>Area</dt><dd>${area.toFixed(2)} m²</dd><dt>Perimeter</dt><dd>${fmt(per)} mm</dd><dt>Furniture inside</dt><dd>${its.length}</dd><dt>Seats inside</dt><dd>${seats}</dd>${seats?`<dt>Area per seat</dt><dd>${(area/seats).toFixed(1)} m²</dd>`:''}</dl>${confMeasureHTML(o)}
      ${/* wall types (499-wall-types-3-ui.js) */wtDetails([o])}<div class="sec">Security zone</div>${zoneRow(o.zone)}${courtRow(o)}${hallRowsUI(o)}${formRow(o)}${shelterRow(o)}<div class="sec">Raised floor</div><div class="fld"><label>Height above slab (mm)<input type="number" data-f="raise" value="${r1(o.raise||0)}" step="50" min="0"></label><span></span></div>${fcRoomHTML(o)}<div class="sec">Colours</div>${colorRow('room-floor',o.floorCol,planFloorCol(),'Floor')}${finRow(o)}${fxRow(o)}${o.nowall?'':colorRow('room-wall',o.wallCol,planWallCol(),'Walls')}${dtHTML(o)}${o.link?'':`<div class="row" style="margin-top:8px"><button class="btn sm" type="button" data-act="addpt">Add points</button></div><p class="muted" style="margin-top:8px">${isRect?'Drag a corner to resize; the room stays rectangular (hold Alt to move one corner on its own).':'Drag the corner handles to reshape.'} Add points, or double-click an edge, to put in a corner. Alt-click a corner to remove it.</p>`}${o.nowall?'':`<div class="sec">Windows on this room's walls</div>${winForm('sel')}<div class="row"><button class="btn sm primary" type="button" data-act="winfill">Add windows</button></div>`}${tplRoomHTML(o)}${rotRow}${cmdRow}`}
    else if(isBnd(o)){const A=spArea(o),SB=spSetback(o),per=o.pts.reduce((a,p,i)=>{const q=o.pts[(i+1)%o.pts.length];return a+Math.hypot(q[0]-p[0],q[1]-p[1])},0),bad=spRoomCheck(S.objs.filter(r=>r.t==='room'),o);
      h=`<p class="big">Site boundary</p><p class="muted">${o.pts.length} corners · closed · ground floor · Site tag</p><div class="fld" style="margin-top:10px"><label>Setback (mm)<input type="number" data-f="setback" value="${+o.setback>0?r1(o.setback):''}" placeholder="not set" step="500" min="0"></label><span></span></div>
      <div class="sec">Measures</div><dl class="kv"><dt>Site area</dt><dd>${sqm(A)} m²</dd><dt>Perimeter</dt><dd>${fmt(per)} mm</dd><dt>Inside the setback</dt><dd>${SB?sqm(Math.abs(polyArea(SB))/1e6)+' m²':+o.setback>0?'no room left':'setback not set'}</dd>${bad.length?`<dt>Rooms here</dt><dd style="color:#c0392b">${bad.filter(v=>v.kind==='out').length} outside · ${bad.filter(v=>v.kind==='setback').length} in the setback</dd>`:''}</dl>
      <p class="muted" style="margin-top:8px">The plot's outline, drawn on the ground floor. Drag a point to move it, Alt-click a point to remove it. The setback is optional: StoreyBook never picks one, so type the one that applies to this site. The Schedule tab shows the site area and gross plot ratio.</p><div class="row"><button class="btn sm primary" type="button" data-u="plotbuild">Build on this plot…</button><button class="btn sm" type="button" data-act="addpt">Add points</button></div>${cmdRow}`}
    else if(isPaving(o))h=pvDetails(o)+rotRow+cmdRow;
    else if(o.t==='wall'&&o.site){const sg=wallSegs(o);const tot=sg.reduce((a,[p,q])=>a+Math.hypot(q[0]-p[0],q[1]-p[1]),0);const R=o.site==='road';
      h=`<p class="big">${R?'Road':'Fence'}</p><p class="muted">${sg.length} ${sg.length===1?'segment':'segments'}${o.closed?' · closed boundary':''} · ground floor</p><div class="fld" style="margin-top:10px">${R?`<label>Width (mm)<input type="number" data-f="th" value="${r1(o.th||0)}" step="500"></label>`:`<label>Height (mm)<input type="number" data-f="h" value="${r1(o.h||2400)}" step="100"></label>`}${grndWayHTML(o)}</div>
      <div class="sec">Measures</div><dl class="kv"><dt>Total length</dt><dd>${fmt(tot)} mm</dd>${R?`<dt>Area</dt><dd>${(tot*(o.th||0)/1e6).toFixed(0)} m²</dd>`:o.closed?`<dt>Site area inside</dt><dd>${(Math.abs(polyArea(wallPathPts(o)))/1e6).toFixed(0)} m²</dd>`:''}</dl>
      <label class="chk" style="margin:8px 0"><input type="checkbox" data-f="curve" ${o.spline?'checked':''}>Smooth curve through the points</label><div class="row"><button class="btn sm" type="button" data-act="addpt">Add points</button></div><p class="muted" style="margin-top:8px">Drag a point to move it. Alt-click a point to remove it. ${R?'':'Inside a closed fence is grass unless a road or the building covers it.'}</p>${fenceRow(o)}${rotRow}${cmdRow}`}
    else if(o.t==='wall'){const sg=wallSegs(o);const tot=sg.reduce((a,[p,q])=>a+Math.hypot(q[0]-p[0],q[1]-p[1]),0);
      h=`<p class="big">Wall</p><p class="muted">${sg.length} ${sg.length===1?'segment':'segments'}${o.closed?' · closed loop':''}${o.det?' · traced from the drawing':''}${S.locked?' · locked':''}</p><div class="fld" style="margin-top:10px"><label>Thickness (mm)<input type="number" data-f="th" value="${r1(o.th||0)}"></label>${sg.length===1?`<label>Length (mm)<input type="number" data-f="len" value="${r1(tot)}"></label>`:'<span></span>'}</div>
      <div class="sec">Measures</div><dl class="kv"><dt>Total length</dt><dd>${fmt(tot)} mm</dd></dl>${rawSegs(o).length===1?`<div class="fld"><label class="full">Curve (mm, how far the middle bows out; 0 is straight)<input type="number" data-f="bulge" value="${r1(segBulge(o,0))}" step="50"></label></div>`:''}<div class="row"><button class="btn sm" type="button" data-act="addpt">Add points</button></div><p class="muted" style="margin-top:8px">Drag a corner handle to reshape. Add points, or double-click the wall, to put in a new corner. Alt-click a corner to remove it. Drag the diamond in the middle of a segment to curve it; double-click the diamond to straighten.</p>
      ${wtDetails([o])}<div class="sec">Colour</div>${colorRow('wall-col',o.col,planWallCol(),'Wall')}<div class="sec">Windows along this wall</div>${winForm('sel')}<div class="row"><button class="btn sm primary" type="button" data-act="winfill">Add windows</button></div>${rotRow}${cmdRow}`}
    else if(o.t==='text'){h=`<p class="big">Text label</p><div class="fld" style="margin-top:10px"><label class="full">Text<input id="f-text" data-f="text" value="${esc(o.text)}"></label><label>Size (mm)<input type="number" data-f="size" value="${r1(o.size)}"></label></div>${cmdRow}`}
    else if(o.t==='trunk'){h=svcDetails(o)+svcConnRunHTML(o)+rotRow+cmdRow}
    else if(o.t==='dim'){h=`<p class="big">Measurement</p><dl class="kv"><dt>Length</dt><dd>${fmt(Math.hypot(o.b[0]-o.a[0],o.b[1]-o.a[1]))} mm</dd></dl>${cmdRow}`}
  }else{
    const items=l.filter(o=>o.t==='item');const b=unionBox(l);
    const counts={};items.forEach(o=>{counts[o.name]=(counts[o.name]||0)+1});
    h=`<p class="big">${l.length} objects selected</p><p class="muted">${fmt(b.x1-b.x0)} × ${fmt(b.y1-b.y0)} mm overall</p><dl class="kv" style="margin-top:8px">${Object.entries(counts).slice(0,8).map(([n,c])=>`<dt>${esc(n)}</dt><dd>${c}</dd>`).join('')}</dl>${l.some(o=>o.t==='room')?`<div class="sec">Security zone · ${l.filter(o=>o.t==='room').length} rooms</div>${zoneRow((()=>{const z=[...new Set(l.filter(o=>o.t==='room').map(o=>o.zone||''))];return z.length===1?z[0]:'~'})())}`:''}${drRow(l)}${wtDetails(l)}${rotRow}${cmdRow}
    ${items.length>1?`<div class="sec">Save as a set</div><p class="muted">Adds these ${items.length} items to the library as one entry you can place again, such as a desk, chair and pedestal.</p><div class="fld"><label class="full">Set name<input id="set-name" placeholder="e.g. Workstation set 1400 with screen"></label></div><div class="row"><button class="btn sm" type="button" data-act="toset">Save set to library</button></div>`:''}
    <div class="sec">Align</div><div class="row"><button class="btn sm" type="button" data-act="al-l">Left</button><button class="btn sm" type="button" data-act="al-c">Centre</button><button class="btn sm" type="button" data-act="al-r">Right</button><button class="btn sm" type="button" data-act="al-t">Top</button><button class="btn sm" type="button" data-act="al-m">Middle</button><button class="btn sm" type="button" data-act="al-b">Bottom</button><button class="btn sm" type="button" data-act="al-dh">Space across</button><button class="btn sm" type="button" data-act="al-dv">Space down</button></div>${arrRow}`;
  }
  h=homeDetails(l)+h;if(PHONE()&&sel.size&&!S.locked)h=`<div class="macts"><button class="btn" type="button" data-mact="rot">↻ Rotate</button><button class="btn" type="button" data-mact="dup">⧉ Duplicate</button><button class="btn danger" type="button" data-mact="del" style="color:var(--del)">Delete</button></div>`+h;
  el.innerHTML=h;annotateInfo(el);{const one=selList();if(one.length===1&&isCCTV(one[0]))schedulePOV()}
}
let editSession=false,edWall=null,edFirst=null;
/* a room or wall being given a size by typing: its corners and the doors and windows as they were when the typing began, put back before each figure (1, 10, 100 ... on the way to 10000), so only the last one counts */
function edKeep(o){if(!edWall||edWall.o!==o)edWall={o,pts:clone(o.pts),ops:S.objs.filter(x=>isOpening(x)||isWallMount(x)).map(x=>[x,x.x,x.y,x.r])};else edWall.ops.forEach(([x,a,b,r])=>{x.x=a;x.y=b;x.r=r});return edWall.pts}
$('#p-sel').addEventListener('focusin',e=>{if(e.target.matches('[data-f]'))editSession=false});
/* no number field takes a value beyond the plan limit: the field goes back to what it showed and says why */
['input','change'].forEach(ev=>document.addEventListener(ev,e=>{const t=e.target;if(!t||t.tagName!=='INPUT'||t.type!=='number'||t.value==='')return;const n=parseFloat(t.value);if(isFinite(n)&&Math.abs(n)<=LIM)return;if(!isFinite(n)&&!/e\d{3,}/i.test(t.value))return;e.stopImmediatePropagation();const mine=edNum(t);t.value=mine&&t._was!=null?t._was:t.defaultValue;/* a figure on the way to it may be in the plan already (9,999,999 of 99,999,999): that goes back too */if(mine&&ev==='input'){edBack(t);t._lim=performance.now()}toast('That number is too large. The limit is 10,000,000')},true));
/* ---- the number boxes of Details ----
   A size is typed as in the Measurements box: 6000, 6m, 600cm or 6000mm (SU_NUM, 390-sketchup.js). A number box of the browser drops letters, so 6m was read as 6 mm: at the first
   letter the box takes text until Enter, Tab or a press elsewhere, then it is a number box again with the figure in mm. What cannot be read is refused in words, and the figure from
   before the typing comes back, in the plan as well. t._was: what the box held when it was entered, or after the last figure that was taken */
const edNum=t=>!!t&&t.tagName==='INPUT'&&(t.type==='number'||!!t._u)&&!!t.closest('#p-sel'),edTxt=t=>{const l=t.closest('label');let s='';if(l)l.childNodes.forEach(n=>{if(n.nodeType===3)s+=n.textContent});return s.trim()},edMm=t=>/\(mm\b/.test(edTxt(t)),edName=t=>edTxt(t).replace(/\s*\([^)]*\)\s*$/,'')||'The figure';
/* a length as typed, in mm; NaN when it cannot be read. 6,000 and 6 000 are read as they always were */
function edRead(s){s=String(s||'').trim().replace(/[\u00a0\u202f]/g,' ');if(/^-?\d{1,3}([, ]\d{3})+(?!\d)/.test(s))s=s.replace(/^-?\d{1,3}([, ]\d{3})+/,m=>m.replace(/[, ]/g,''));const m=s.match(new RegExp('^\\+?'+SU_NUM+'$','i'));if(m)return suMm(m[1],m[2]);return s!==''&&isFinite(+s)?+s:NaN}
/* the box shows its old figure again: so does the plan, and a step of Undo that changed nothing is dropped */
function edBack(t){t.dispatchEvent(new Event('input',{bubbles:true}));if(!editSession)return;editSession=false;const o=selList()[0];if(o&&/^op\./.test(t.dataset.f||'')&&past.length)try{/* a part that had no figure of its own has none again */const q=JSON.parse(past[past.length-1]).objs.find(x=>x.id===o.id);if(q&&q.op)o.op=q.op;else if(q)delete o.op}catch(e){}edDrop()}
const edDrop=()=>{if(!past.length)return;const p=past[past.length-1];let q=snapState();/* the floor may have been put away in the building while the figure was half typed */if(p!==q&&S.bld&&!roofMode){syncFloorOut(S);q=snapState()}if(p===q)pastBytes-=past.pop().length};
const edAt=v=>v===''||v==null?'empty':'at '+(isFinite(+v)?(+v).toLocaleString('en-US',{maximumFractionDigits:3}):v);
function edUnit(t){if(!t._u)return;const s=t.value;t._u=0;t.type='number';const n=edRead(s),was=t._was!=null?t._was:t.defaultValue;if(!isFinite(n)){t.value=was;edBack(t);toast(`${edName(t)}: "${s.trim().slice(0,20)}" cannot be read. Type a number in mm, or with mm, cm or m after it. It stays ${edAt(was)}`);return}
  /* the browser has nothing to undo in a box the app filled in: Ctrl+Z straight after means the step this figure made (t._nz 1), or, where no step was made (the settings of a tool), the figure from before (t._nz 2) */const h=past.length-(editSession?1:0);
  t.value=n;['input','change'].forEach(k=>t.dispatchEvent(new Event(k,{bubbles:true})));if(num(t.value,NaN)!==num(was,NaN)){t._nz=past.length>h?1:2;t._nw=was}}
document.addEventListener('input',e=>{if(e.isTrusted&&e.target._nz)e.target._nz=0},true);
addEventListener('keydown',e=>{const t=e.target;if(!t||!t._u&&!t._nz||!(e.ctrlKey||e.metaKey)||e.altKey||e.shiftKey||e.key.toLowerCase()!=='z')return;e.preventDefault();e.stopImmediatePropagation();const z=t._nz;t._nz=0;
  if(t._u){t._u=0;t.type='number';t.value=t._was!=null?t._was:t.defaultValue;edBack(t)}else if(z===1){t.blur();undo()}else{t.value=t._nw;['input','change'].forEach(k=>t.dispatchEvent(new Event(k,{bubbles:true})));/* and the next one goes on from there */t._tv=t.value;t._tn=true}},true);
document.addEventListener('focusin',e=>{const t=e.target;if(edNum(t)&&!t._u){t._was=t.value;t._nz=0}});
/* ---- Ctrl+Z after Enter in any box of the side panels ----
   Enter takes the figure and leaves the cursor in the box. Ctrl+Z then went to the browser, which took back one digit at a time, and each rest of a figure was a new size: 1310 became 131, 13, 1
   (1 Jan 2027). As in SketchUp it takes the whole value back: the step the value made, or, where it made none (the settings of a tool), the value from before, one after the other. A value that
   changed nothing (refused, or the one that was there) is nothing to take back: the plan's last step is another matter and stays. Once all that the box took is back, Ctrl+Z is the plan's.
   While something is half typed it stays the box's own. The boxes of heights in Floors have their own rule (660).
   t._ty {top,was}: what Undo and the box had at the first key of the value being typed. t._tv: the value in force. t._th: what the box took since the cursor came in, {step,was,now}. t._tr: taken back, for Ctrl+Y. t._tn: some of it is back, t._tx: something was typed */
const tyBox=t=>!!t&&t.tagName==='INPUT'&&/^(?:number|text)$/.test(t.type)&&!t._u&&!!t.closest&&!!t.closest('#p-sel,#p-bld,#p-sch,#p-fire,#p-notes,#p-und,#p-secz')&&!t.dataset.lv&&!t.dataset.bk;
/* the value that was there typed again: the step its first key made changes nothing, and goes */const tySame=t=>{const y=t._ty;if(y&&t.value===t._tv&&past[past.length-1]!==y.top){editSession=false;edDrop()}};
document.addEventListener('focusout',e=>{if(tyBox(e.target))tySame(e.target)},true);
const tyPut=(t,v)=>{t.value=v;['input','change'].forEach(k=>t.dispatchEvent(new Event(k,{bubbles:true})));t._tv=t.value};
document.addEventListener('focusin',e=>{const t=e.target;if(tyBox(t)){t._ty=null;t._tv=t.value;t._th=[];t._tr=[];t._tn=t._tx=false}});
addEventListener('input',e=>{const t=e.target;if(!e.isTrusted||!tyBox(t))return;t._tx=true;if(!t._ty)t._ty={top:past[past.length-1],was:t._tv!=null?t._tv:t.defaultValue}},true);
addEventListener('change',e=>{const t=e.target,y=t._ty;if(!e.isTrusted||!tyBox(t))return;t._ty=null;/* once it has been taken: what the box holds then */setTimeout(()=>{t._tv=t.value;if(y){(t._th=t._th||[]).push({step:past[past.length-1]!==y.top,was:y.was,now:t.value});t._tr=[]}},0)},true);
addEventListener('keydown',e=>{const t=e.target,k=(e.key||'').toLowerCase();if(!(e.ctrlKey||e.metaKey)||e.altKey||k!=='z'&&k!=='y'||!tyBox(t))return;const y=t._ty,H=t._th||[],R=t._tr||[];if(y&&(t.value!==t._tv||t.validity.badInput)||!t._tx&&!t._tn)return;
  e.preventDefault();e.stopImmediatePropagation();tySame(t);t._ty=null;const plan=f=>{t.blur();f()};if(k==='y'||e.shiftKey){const h=R.pop();if(h){tyPut(t,h.now);H.push(h)}else plan(redo);return}
  const h=H.pop();if(!h){if(t._tn)plan(undo);return}if(h.step)plan(undo);else if(h.was!==h.now){tyPut(t,h.was);R.push(h);t._tn=true}},true);
['keydown','pointerdown'].forEach(k=>addEventListener(k,e=>{const t=e.target;if(t&&t._lim&&(k==='pointerdown'||!/^\d$/.test(e.key)))t._lim=0},true));
document.addEventListener('beforeinput',e=>{const t=e.target,d=e.data;if(t&&t.type==='number'&&t._lim&&performance.now()-t._lim<700&&edNum(t)){/* the rest of a figure that was too large, still being typed */t._lim=performance.now();if(d)e.preventDefault();return}
  if(!d||!e.cancelable||!edNum(t)||t._u||!/[^\d.eE+-]/.test(d)||!edMm(t))return;e.preventDefault();const v=t.value,all=d.length>1&&isFinite(edRead(d))||!!v&&String(getSelection())===v;t._u=1;t.type='text';t.value=all||t.validity.badInput?d:v+d;t.setSelectionRange(t.value.length,t.value.length)},true);
/* while it holds text nothing else hears of it; it is read once, on the way out */
['input','change','focusout','keydown'].forEach(k=>addEventListener(k,e=>{const t=e.target;if(!t||!t._u||!e.isTrusted)return;if(k==='input'||k==='change')e.stopImmediatePropagation();if(k==='change'||k==='focusout'||k==='keydown'&&e.key==='Enter'){if(k==='keydown')e.preventDefault();edUnit(t)}},true));
addEventListener('pointerdown',e=>{const t=document.activeElement;if(t&&t._u&&e.target!==t)edUnit(t)},true);
/* what the panel would hold if it were drawn again, without drawing it: the box that is being left and the control being pressed stay */
const edFresh=()=>{const d=document.createElement('div');inspFill(d);return d};
/* after a figure is taken: the lines beside the boxes (area, perimeter, lengths) follow it, and a box that shows a figure the plan did not take goes back to the one it holds, in words */
function edAfter(t){const l=selList(),el=$('#p-sel'),key=['data-f','data-arrf','data-st','data-ct'].find(k=>t.hasAttribute(k)),own=key==='data-f'||key==='data-arrf';if(!key||own&&(l.length!==1||isBlk(l[0]))||!t.isConnected||!el.contains(t))return;let d;try{d=edFresh()}catch(e){console.error(e);return}
  const f=t.getAttribute(key),B=(p,q)=>[...p.querySelectorAll(`input[type=number][${key}="${q||f}"]`)],nw=B(d)[B(el).indexOf(t)];
  if(t.type==='number'&&nw&&nw.value!==t.value){const v=nw.value,a=num(t.value,NaN),b=num(v,NaN),was=t._was!=null?t._was:t.defaultValue,lo=t.min,hi=t.max;
    if(!isFinite(a)||a===0&&v===''||Math.abs(a-b)<=1){if(!isFinite(a))t.value=v}
    else{const lim=lo!==''&&hi!==''?`goes from ${fmt(+lo)} to ${fmt(+hi)}`:lo!==''&&a<+lo?`cannot be less than ${fmt(+lo)}`:hi!==''&&a>+hi?`cannot be more than ${fmt(+hi)}`:a===0?'cannot be 0':a<0?'cannot be less than 0':`cannot be ${fmt(a)}`;
      /* a few are held at their limit, as before; any other keeps what it had */if(/^(fc|tilt|rows|cols)$/.test(f)&&a>=1){t.value=v;toast(`${edName(t)} ${lim}. It is ${fmt(b)} now`)}else{t.value=was;if(key!=='data-arrf'&&b!==num(was,NaN)){editSession=own;edBack(t);d=edFresh()}toast(`${edName(t)} ${lim}. It stays ${edAt(was)}`)}}}
  if(key==='data-f')edDrop();t._was=t.value;if(!own)return;
  /* another box of the same object that this one moves, such as the two sides of a round riser */d.querySelectorAll('input[type=number][data-f]').forEach(n=>{const f2=n.dataset.f,i=[...d.querySelectorAll(`input[type=number][data-f="${f2}"]`)].indexOf(n),o=[...el.querySelectorAll(`input[type=number][data-f="${f2}"]`)][i];if(o&&o!==t&&o!==document.activeElement&&o.value!==n.value)o.value=n.value});
  const Q='dl.kv,p.big,p.muted,.migbox>p',A=[...el.querySelectorAll(Q)],N=[...d.querySelectorAll(Q)];if(A.length===N.length)A.forEach((p,i)=>{if(p.id||p.querySelector('input,button,select')||p.innerHTML===N[i].innerHTML)return;p.innerHTML=N[i].innerHTML;const m=p.parentElement;if(m.matches('.migbox'))m.className=N[i].parentElement.className})}
/* the boxes of a tool that is on (services, carpentry): after the tool has read them */document.addEventListener('change',e=>{const t=e.target;if(edNum(t)&&(t.dataset.st||t.dataset.ct))edAfter(t)});
$('#p-sel').addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.matches&&e.target.matches('[data-turn]')){e.preventDefault();const b=$('#p-sel [data-act=turn]');if(b)b.click()}});
$('#p-sel').addEventListener('input',e=>{
  if(e.target.matches('[data-paintwheel]')){P.paintCol=e.target.value;savePrefs();updateHint();const pc=$('#p-sel .pcustom');if(pc)pc.style.background=e.target.value;$$('#p-sel .psw').forEach(x=>x.classList.toggle('on',x.dataset.paintc&&x.dataset.paintc.toLowerCase()===e.target.value.toLowerCase()));return}
  if(e.target.matches('[data-trunkwheel]')){const l=selList().filter(o=>o.t==='trunk');if(!l.length)return;if(!editSession){pushPast(snapState());future=[];editSession=true;edWall=null}l.forEach(o=>o.col=e.target.value);markDirty();render();if(is3D)build3D();const pc=$('#p-sel .pcustom');if(pc)pc.style.background=e.target.value;return}
  const f=e.target.dataset.f;if(!f)return;const l=selList();if(l.length!==1)return;const o=l[0];
  /* Width or Depth of a room with a conference fit-out: applied when the box is left or Enter is pressed (the change handler below), kit and all */
  if(o.t==='room'&&(f==='rw'||f==='rd')&&confRsStart(o))return;
  /* a minus sign on its own is not an empty box, and none of these can be below zero: kept as it was until the figure is a real one, and said when the box is left (below) */
  if(e.target.type==='number'&&(e.target.validity.badInput||num(e.target.value,0)<0&&edMin(o,f)))return;
  if(!editSession){pushPast(snapState());future=[];editSession=true;edWall=null;edFirst=f==='name'&&o.t==='room'&&!roofMode?rmFirst(S,o)&&o.id:null}
  const v=e.target.value;
  if(pvField(o,f,e.target.value,e.target)||grndField(o,f,e.target.value))return;
  if(f==='curve'&&o.t==='wall'){if(e.target.checked){o.spline=true;o.bulge=[]}else delete o.spline;markDirty();clashDirty=true;render();renderInspector();return}
  if(f==='ment'&&o.t==='room'){if(v)o.ent=v;else delete o.ent;markDirty();render();renderInspector();return}
  if(o.t==='item'){
    if(isDev(o)){const r=devField(o,f,v);if(r){markDirty();clashDirty=true;render();schedule3D();if(r===2){editSession=false;e.target.blur();renderInspector()}return}}
    if(isRiser(o)){const r=svcRiserField(o,f,v);if(r){markDirty();clashDirty=true;render();schedule3D();if(r===2){editSession=false;e.target.blur();renderInspector()}return}}
    if(isOut(o)&&outField(o,f,v)){markDirty();clashDirty=true;render();schedule3D();return}
    if(isBeam(o)&&beamField(o,f,v)){markDirty();clashDirty=true;render();schedule3D();return}
    if(isCarp(o)){const r=carpField(o,f,v,e.target);if(r){markDirty();clashDirty=true;render();schedule3D();if(r===2){editSession=false;e.target.blur();renderInspector()}return}}
    if(f==='exit'){o.exit=e.target.checked;markDirty();render();renderInspector();if(EG.on)egressRun(true);if(!$('#p-fire').hidden)renderFire();return}
    if(f==='cfrom'||f==='cto'||f==='croof'){if(f==='croof')o.roof=e.target.checked;else o[f==='cfrom'?'from':'to']=e.target.value||null;
      syncFloorOut(S);syncFloorIn(S);if(!S.objs.some(x=>x.id===o.id)){sel.clear();toast('It no longer runs through this floor')}markDirty();clashDirty=true;render();renderInspector();schedule3D();return}
    if(f==='mount'){const note=setMount(o,v);/* the panel is redrawn here, so the box that was changed is gone before its change event: end the edit now, so the next edit is its own undo step */editSession=false;markDirty();clashDirty=true;render();renderInspector();schedule3D();if(note)toast(note);return}
    if(f==='z'&&!(num(v,NaN)>=0))return;
    if(f==='fullh'){if(e.target.checked){o.h=0;o.sill=0}else{o.h=1500;o.sill=900}markDirty();clashDirty=true;render();renderInspector();schedule3D();return}
    if(['w','d','h','x','y','r','a','cf','cb','seats','sill','drop','cov','tilt','fov','range','z'].includes(f)){let n=num(v,NaN);if(!isFinite(n))return;if(f==='fov'){n=Math.max(50,Math.min(180,n));const fv=$('#fov-v');if(fv)fv.textContent=Math.round(n)+'°'}if(f==='tilt')n=Math.max(0,Math.min(90,n));if((f==='drop'||f==='cov'||f==='range')&&n<0)return;
      if(o.shape==='poly'&&(f==='w'||f==='d')&&n>0&&o.pts){const s=n/(f==='w'?o.w:o.d);o.pts=o.pts.map(p=>f==='w'?[p[0]*s,p[1]]:[p[0],p[1]*s])}
      if((f==='w'||f==='d')&&n<=0)return;o[f]=n}
    else if(f==='arms')o.arms=e.target.checked;
    else if(f==='rate')o.rate=v===''?null:num(v,null);
    else o[f]=v;
  }else if(o.t==='room'){
    if(f==='name'){o.name=v;if(edFirst===o.id){const t=S.bld.typical.find(x=>x.id===o.id);if(t)t.name=v}}else if(f==='raise'){const n=num(v,0);o.raise=n>0?n:0}else if(f==='fc'){const n=num(v,NaN);if(!(n>0))return;o.fc=fcClamp(n)}else{const n=num(v,NaN);if(!(n>0))return;const was=edKeep(o),b=bboxPts(was);if(was.length===4&&was.every(p=>(p[0]===b.x0||p[0]===b.x1)&&(p[1]===b.y0||p[1]===b.y1))){/* its corners keep their order, so the doors and windows go with their walls */o.pts=was.map(p=>f==='rw'?[p[0]===b.x1?b.x0+n:p[0],p[1]]:[p[0],p[1]===b.y1?b.y0+n:p[1]]);followWall(o,was)}else{const x1=f==='rw'?b.x0+n:b.x1,y1=f==='rd'?b.y0+n:b.y1;o.pts=wtRect(o,rectP(b.x0,b.y0,x1,y1))}}
  }else if(o.t==='wall'&&f==='setback'){const n=num(v,NaN);if(v===''||!(n>0))delete o.setback;else o.setback=Math.round(n);
  }else if(o.t==='wall'){const n=num(v,NaN);if(f==='bulge'){if(!isFinite(n))return;const ob=(o.bulge||[]).slice();o.bulge=[n];if(!o.site)followWall(o,o.pts,null,ob);markDirty();clashDirty=true;render();return}if(!(n>0))return;
    if(f==='th')o.th=n;
    else if(f==='h')o.h=n;
    else if(f==='len'&&o.pts.length===2){const[a,b]=edKeep(o),L=Math.hypot(b[0]-a[0],b[1]-a[1])||1;/* made shorter, it keeps the doors and windows that were past the new end, at that end */edWall.ops.forEach(([x])=>{const ux=(b[0]-a[0])/L,uy=(b[1]-a[1])/L,al=(x.x-a[0])*ux+(x.y-a[1])*uy;if(al<-50||al>L+50||segDist(x.x,x.y,a,b)>(o.th||0)/2+(x.d||0)/2+60||al+x.w/2<=n)return;const to=Math.max(Math.min(al,x.w/2),n-x.w/2);x.x=Math.round(x.x+ux*(to-al));x.y=Math.round(x.y+uy*(to-al))});o.pts[1]=[Math.round(a[0]+(b[0]-a[0])/L*n),Math.round(a[1]+(b[1]-a[1])/L*n)]}
  }else if(o.t==='trunk'){const r=svcField(o,f,v,e.target);if(!r)return;if(r===2){markDirty();clashDirty=true;render();schedule3D();editSession=false;e.target.blur();renderInspector();return}
  }else if(o.t==='text'){if(f==='size'){const n=num(v,NaN);if(n>0)o.size=n}else o.text=v}
  markDirty();clashDirty=true;render();if(isCCTV(o))schedulePOV();schedule3D();
});
/* the figures that cannot be below zero, by the name on their box */
const ED_MIN={w:'Width',d:'Depth',rw:'Width',rd:'Depth',h:'Height',seats:'Seats',rate:'Unit rate',cf:'Clear in front',cb:'Clear behind',sill:'Sill height',th:'Thickness',len:'Length',a:'Leg width',z:'Height above the floor',size:'Text size'},edMin=(o,f)=>!!o&&!!ED_MIN[f]&&!(o.t==='trunk'||isDev(o)||isRiser(o)||isBeam(o)||isCarp(o)||(f==='a'&&o.shape!=='L'));
$('#p-sel').addEventListener('change',e=>{
  {const t=e.target,f=t.dataset&&t.dataset.f,o=selList().length===1?selList()[0]:null,n=num(t.value,NaN);if(t.type==='number'&&edMin(o,f)&&(n<0||n===0&&/^(w|d|rw|rd|th|len|size)$/.test(f))){const b=f==='rw'||f==='rd'?bboxPts(o.pts):null,was=b?r1(f==='rw'?b.x1-b.x0:b.y1-b.y0):o[f]!=null&&typeof o[f]!=='object'?r1(o[f]):f==='rate'?'':t.defaultValue;t.value=was;toast(`${f==='th'&&o.site?'Width':ED_MIN[f]} cannot be ${n<0?'less than 0':'0'}. It stays ${was===''?'empty':'at '+(typeof was==='number'?fmt(was):was)}`)}}
  {const f=e.target.dataset&&e.target.dataset.f,l=selList(),o=l.length===1?l[0]:null;if(o&&o.t==='room'&&(f==='rw'||f==='rd')&&confRsField(o,f,num(e.target.value,NaN))){editSession=false;e.target.blur();render();renderInspector();schedule3D();return}}
  if(e.target.matches('[data-arrf]')){const l=selList();if(l.length===1&&l[0].arr){const k=e.target.dataset.arrf;let v=num(e.target.value,NaN);if(!isFinite(v))return edAfter(e.target);if(k==='rows'||k==='cols'){if(v<1)return edAfter(e.target);v=Math.min(200,v|0)}else if((k==='w'||k==='d')&&v<1)return edAfter(e.target);editArray(l[0],{[k]:v});edAfter(e.target)}return}
  if(e.target.matches('[data-f]')){editSession=false;const a=document.activeElement;if(e.target.tagName==='SELECT')renderInspector();else if(e.target.type==='number')edAfter(e.target)}});
/* leaving a field redraws the panel, but not when the user has just pressed something else in the panel: on browsers where a click does not move the focus (Safari, iPad) that redraw threw away the control being pressed, so a colour picked in the colour dialog was lost */
let pselDown=0;$('#p-sel').addEventListener('pointerdown',()=>{pselDown=performance.now()},true);
$('#p-sel').addEventListener('focusout',e=>{setTimeout(()=>{if(performance.now()-pselDown<700)return;if(!$('#p-sel').contains(document.activeElement))renderInspector()},0)});
$('#p-sel').addEventListener('click',e=>{const zb=e.target.closest('[data-zone]');if(zb){applyZone(zb.dataset.zone);return}const tc=e.target.closest('[data-trunkc]');if(tc){const l=selList().filter(o=>o.t==='trunk');if(l.length){checkpoint();l.forEach(o=>o.col=tc.dataset.trunkc);markDirty();render();if(is3D)build3D();renderInspector()}return}const pf=e.target.closest('[data-paintface]');if(pf){P.paintFace=pf.checked;savePrefs();updateHint();return}const ps=e.target.closest('[data-paintc]');if(ps){P.paintCol=ps.dataset.paintc;savePrefs();renderInspector();updateHint();return}if(e.target.matches('[data-paintface]')){P.paintFace=e.target.checked;savePrefs();updateHint();return}const sc=e.target.closest('[data-sec]');if(sc){const a=sc.dataset.sec;if(!S.section)return;if(a==='toggle'){checkpoint();S.section.on=!S.section.on}else if(a==='flip'){checkpoint();S.section.flip=!S.section.flip}else if(a==='del'){checkpoint();S.section=undefined;secSel=false}markDirty();if(is3D){sectionApply();sectionBar()}render();renderInspector();return}const b=e.target.closest('[data-act]');if(!b)return;const a=b.dataset.act;if(a==='winfill'){runWindowFill('sel',$('#p-sel .winf'));return}if(a==='addpt'){const o=selList()[0];if(o){const t=o.t==='room'&&o.link?byId(o.link):o;setTool('addpt');addPtFor=t.id;sel=new Set([t.id]);render();updateHint()}return}if(a==='unlink'){const o=selList()[0];if(o){checkpoint();delete o.link;o.pts=dropCollinear(o.pts.slice());markDirty();render();renderInspector();toast('The room no longer follows its wall')}return}
  if(a==='turn'){const f=$('#p-sel [data-turn]'),v=f?parseFloat(f.value):NaN;if(!isFinite(v)||!v||Math.abs(v)>360)return toast('Type an angle between -360 and 360. A minus sign turns anticlockwise');rotateSel(v);toast(`Turned ${Math.abs(v)}° ${v>0?'clockwise':'anticlockwise'}`);return}
  if(a==='ccw')rotateSel(-90);else if(a==='cw')rotateSel(90);else if(a==='dup')duplicateSel();else if(a==='copy')copySel();else if(a==='del')delTold();
  else if(a==='group')groupSel();else if(a==='ungroup')ungroupSel();
  else if(a.startsWith('al-'))alignSel(a.slice(3));
  else if(a==='toset')saveSet();
  else if(a==='dflip')applyDoorFlip(false);else if(a==='dswing')applyDoorFlip(true);
  else if(a==='array')arraySel(num($('#ar-r').value,1),num($('#ar-c').value,1),num($('#ar-gx').value,0),num($('#ar-gy').value,0),$('#ar-g').checked);
  else if(a==='tpledit'){const o=selList()[0];if(o&&o.tpl)tplOpen(o.tpl.code,o)}
  else if(a==='conffit'){const o=selList()[0];if(o&&o.t==='room')tplOpen('CONF',o)}
  else if(a==='tplsave'){const o=selList()[0];if(o)tplSave(o,($('#rt-name')||{}).value,($('#rt-disc')||{}).value)}
  else if(a==='tolib'){const o=selList()[0];if(!o)return;checkpoint();const code=drLibCode(o)||(o.code&&o.code!=='CUSTOM'&&!LIB.some(l=>l.code===o.code&&(l.w!==o.w||l.d!==o.d))?o.code:('CUS-'+uid().slice(0,4).toUpperCase()));
    const ex=LIB.findIndex(l=>l.code===code);const rec={code,name:o.label||o.name,cat:o.cat,shape:isDoorItem(o)?doorLibShape(o):o.shape,w:o.w,d:o.d,h:o.h||750,a:o.a||0,seats:o.seats||0,cf:o.cf||0,cb:o.cb||0,nests:!!o.nests,rate:o.rate,pts:o.pts?clone(o.pts):null,disc:ex>=0?LIB[ex].disc:undefined,grp:ex>=0?LIB[ex].grp:undefined,mount:o.mount||undefined,mh:o.mount==='ceiling'?(o.drop||0):!isCeil(o)&&o.z>0?o.z:undefined};
    if(o.shape==='poly')toast('Polygon outlines stay in this browser only. The CSV keeps the size as a rectangle.');
    if(ex>=0)LIB[ex]=rec;else LIB.push(rec);o.code=code;saveLib();renderLib();renderInspector();if(o.shape!=='poly')toast(`Saved ${rec.name} to the library`)}
});

/* Q: open the library ready to search, in 2D or 3D */
function openAddFurniture(){if(WALK.on)return;if(!P.lib){P.lib=true;if(W<1100)P.insp=false;savePrefs();applyDrawers()}const q=$('#lib-q');setTimeout(()=>{q.focus();q.select()},20);toast('Type to search, click an item, then click on the plan to place it')}
/* what a double-click lands on: a text label, else the smallest room under the pointer, unless furniture is on top */
function dblTarget(ev){
  const hits=document.elementsFromPoint(ev.clientX,ev.clientY).map(e=>e.closest&&e.closest('[data-id]')).filter(Boolean).map(e=>byId(e.dataset.id)).filter(Boolean);
  const top=hits[0];if(top&&(top.t==='text'||top.t==='item'))return top;if(top&&top.t==='wall')return null;
  const w=toWorld(ev);return S.objs.filter(r=>r.t==='room'&&visible(r)&&pointInPoly(w[0],w[1],r.pts)).sort((p,q)=>Math.abs(polyArea(p.pts))-Math.abs(polyArea(q.pts)))[0]||null}
/* type a furniture name right on the plan: custom shapes change their name, library items get a label of their own */
function renameItem(o){
  const old=$('.rename-in');if(old)old.remove();setSel([o.id]);
  const r=svg.getBoundingClientRect(),inp=document.createElement('input');inp.className='rename-in';const custom=o.cat==='Custom'||o.code==='CUSTOM'||/^CUS-/.test(o.code||'');
  inp.value=custom?(o.name||''):(o.label||o.name||'');inp.setAttribute('aria-label','Furniture name');inp.style.left=(r.left+(o.x-V.x)*V.k)+'px';inp.style.top=(r.top+(o.y-V.y)*V.k)+'px';
  document.body.appendChild(inp);setTimeout(()=>{inp.focus();inp.select()},0);
  let done=false;const fin=ok=>{if(done)return;done=true;const v=inp.value.trim();inp.remove();if(!ok)return;
    if(custom){if(v&&v!==o.name){checkpoint();o.name=v;o.label=''}}else{const nl=v===o.name?'':v;if(nl!==(o.label||'')){checkpoint();o.label=nl}}
    render();renderInspector();if(is3D)schedule3D()};
  inp.addEventListener('keydown',e=>{e.stopPropagation();if(e.key==='Enter'){e.preventDefault();fin(true)}else if(e.key==='Escape'){e.preventDefault();fin(false)}});
  setTimeout(()=>inp.addEventListener('blur',()=>fin(true)),50);
}
/* ---------- wall and floor colours: plan-wide in Settings, per room or per wall in the inspector ---------- */
const COLOR_PRESETS=[['White','#f4f4f2'],['Black','#1f2226'],['Dark grey','#4a4f55'],['Beige','#d9c7a7'],['Army green','#4b5320'],['Orange','#e07b2a'],['Blue','#2f6db5']];
const TRUNK_COLORS=[['Orange','#e8711a'],['White','#f4f4f1'],['Epoxy green','#1f7a4d'],['Apple green','#8db600'],['Maroon','#7b2e3b']];
const defWallCol=()=>isDark()?'#56626f':'#e9ecef',defFloorCol=()=>cssColor('--room');
const planWallCol=()=>(S.style&&S.style.wall)||defWallCol(),planFloorCol=()=>(S.style&&S.style.floor)||defFloorCol();
function colorRow(id,val,fallback,label){const cur=(val||'').toLowerCase();
  return `<div class="crow"><span class="clbl">${esc(label)}</span><div class="cpick" data-cp="${id}">${COLOR_PRESETS.map(([n,c])=>`<button type="button" class="csw${cur===c?' on':''}" style="background:${c}" data-cval="${c}" title="${n}" aria-label="${n}"></button>`).join('')}
    <label class="cwheel${val&&!COLOR_PRESETS.some(p=>p[1]===cur)?' on':''}" title="Any colour"><input type="color" value="${val||fallback}" aria-label="Pick any colour"></label><button type="button" class="cdef" data-cval="" title="Back to the default">${val?'Default':'Using default'}</button></div></div>`}
function colorTarget(id){const o=selList()[0];
  if(id==='plan-wall'||id==='plan-floor')return{get:()=>S.style&&S.style[id==='plan-wall'?'wall':'floor'],set:v=>{S.style=Object.assign({},S.style||{});if(v)S.style[id==='plan-wall'?'wall':'floor']=v;else delete S.style[id==='plan-wall'?'wall':'floor']}};
  if(!o)return null;const key={'room-floor':'floorCol','room-wall':'wallCol','wall-col':'col'}[id];if(!key)return null;return{get:()=>o[key],set:v=>{if(v)o[key]=v;else delete o[key]}}}
let colorEditing=false;
function applyColor(id,v,live){const t=colorTarget(id);if(!t)return;if(!colorEditing){checkpoint();colorEditing=!!live}t.set(v);markDirty();render();if(is3D)build3D();if(!live){colorEditing=false;refreshColorUI()}}
function refreshColorUI(){renderInspector();const sc=$('#set-colors');if(sc)renderSetColors()}
function renderSetColors(){const el=$('#set-colors');if(!el)return;el.innerHTML=colorRow('plan-wall',S.style&&S.style.wall,defWallCol(),'Walls')+colorRow('plan-floor',S.style&&S.style.floor,defFloorCol(),'Floors')+'<p class="muted">Saved with this plan. Shows in 3D and the walkthrough, and tints room floors on the plan. Rooms and walls can have their own colour in Details.</p>'}
document.addEventListener('click',e=>{const b=e.target.closest('.cpick [data-cval]');if(!b)return;const id=b.closest('.cpick').dataset.cp;applyColor(id,b.dataset.cval||null,false)});
document.addEventListener('input',e=>{if(e.target.matches('.cpick input[type=color]'))applyColor(e.target.closest('.cpick').dataset.cp,e.target.value,true)});
document.addEventListener('change',e=>{if(e.target.matches('.cpick input[type=color]'))applyColor(e.target.closest('.cpick').dataset.cp,e.target.value,false)});

/* type a room's name right on the plan */
function renameRoom(o){
  const old=$('.rename-in');if(old)old.remove();
  const c=roomLblC(o),r=svg.getBoundingClientRect();const inp=document.createElement('input');inp.className='rename-in';inp.value=o.name||'';inp.setAttribute('aria-label','Room name');
  inp.style.left=(r.left+(c[0]-V.x)*V.k)+'px';inp.style.top=(r.top+(c[1]-V.y)*V.k)+'px';document.body.appendChild(inp);setTimeout(()=>{inp.focus();inp.select()},0);
  let done=false;const fin=ok=>{if(done)return;done=true;const v=inp.value.trim();inp.remove();if(ok&&v&&v!==o.name){checkpoint();o.name=v;render();renderInspector();if(is3D)schedule3D()}};
  inp.addEventListener('keydown',e=>{e.stopPropagation();if(e.key==='Enter'){e.preventDefault();fin(true)}else if(e.key==='Escape'){e.preventDefault();fin(false)}});
  setTimeout(()=>inp.addEventListener('blur',()=>fin(true)),50);
}
/* door swing: the same door drawn every way it can open, so you pick by picture */
function doorVariants(o){const r=((o.r||0)%360+360)%360,f=!!o.flip;
  return!canFlip(o)?[{r,f:false},{r:(r+180)%360,f:false}]:[{r,f},{r,f:!f},{r:(r+180)%360,f:!f},{r:(r+180)%360,f}]}
function doorVariantSVG(o,v){const m=Object.assign({},o,{w:900,d:100,x:0,y:0});const sh=shapeSVG(m);
  return `<svg viewBox="-700 -700 1400 1400" aria-hidden="true"><line x1="-700" y1="0" x2="-450" y2="0" stroke="currentColor" stroke-width="60" transform="rotate(${v.r})"/><line x1="450" y1="0" x2="700" y2="0" stroke="currentColor" stroke-width="60" transform="rotate(${v.r})"/><g class="it cat-door" transform="rotate(${v.r})${v.f?' scale(-1 1)':''}">${sh}</g></svg>`}
function applyDoorFlip(other){const l=selList().filter(o=>o.t==='item'&&/^door/.test(o.shape));if(!l.length)return false;checkpoint();
  l.forEach(o=>{if(other){o.r=(((o.r||0)+180)%360);if(canFlip(o))o.flip=!o.flip}else if(canFlip(o))o.flip=!o.flip});clashDirty=true;render();renderInspector();return true}

/* selected items -> one library set */
function saveSet(){
  const items=selList().filter(o=>o.t==='item');if(items.length<2)return toast('Select two or more furniture items');
  const miss=items.filter(o=>!LIB.some(l=>l.code===o.code&&l.shape!=='set'));
  if(miss.length)return toast(`Save ${miss[0].name} to the library first, then save the set`);
  checkpoint();const b=unionBox(items),cx=(b.x0+b.x1)/2,cy=(b.y0+b.y1)/2;
  const name=(($('#set-name')||{}).value||'').trim()||('Set of '+items.length+' items');
  const cat=items.some(o=>o.cat==='Workstation')?'Workstation set':(items.some(o=>o.cat==='Meeting')?'Meeting set':'Custom set');
  const code='SET-'+uid().slice(0,4).toUpperCase();
  const rec={code,name,cat,shape:'set',w:0,d:0,h:0,a:0,seats:0,cf:0,cb:0,nests:false,rate:null,pts:null,comps:items.map(o=>({code:o.code,x:Math.round(o.x-cx),y:Math.round(o.y-cy),r:o.r||0}))};
  const at=LIB.reduce((p,l,i)=>l.cat===cat?i+1:p,-1);if(at>=0)LIB.splice(at,0,rec);else LIB.push(rec);
  items.forEach(o=>{o.setCat=cat;o.setName=name});resolveSets(LIB);saveLib();libCat='All';renderLib();layersChanged();toast(`Saved ${name} to the library under ${cat}`);
}

