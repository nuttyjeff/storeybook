/* ================= tools & pointer ================= */
let bldView=false,tool='select',shapeKind='rect',placeRot=0,placeFlip=false,spaceDown=false,lastDown=null;
let drag=null; // current interaction
let lpTimer=null,lpFired=false,lpAt=null; // long-press (touch/pen) opens the context menu
/* touch devices: fingers pan and pinch; a pen (Apple Pencil, S Pen) draws and selects. Until a pen is seen, a finger also draws, except that a finger on empty canvas in Select pans. */
const TOUCH=matchMedia('(pointer:coarse)').matches;let PEN_SEEN=false;let multiMode=false;const addMod=ev=>!!(ev.shiftKey||ev.ctrlKey||ev.metaKey||multiMode);
function setMulti(on){multiMode=!!on;const b=$('#multibar');if(b){b.hidden=!multiMode;multiSync()}if(!multiMode)render()}
function multiSync(){const b=$('#multibar');if(b&&!b.hidden)b.querySelector('b').textContent=sel.size+' selected'}if(TOUCH)document.documentElement.classList.add('touch');
document.addEventListener('pointerdown',e=>{if(e.pointerType==='pen'&&!PEN_SEEN){PEN_SEEN=true;document.documentElement.classList.add('pen');toast('Pen draws and selects · fingers pan and zoom')}},true);
document.addEventListener('click',e=>{if(!(e.target instanceof Element))return;const i=e.target.closest('.info');if(i&&i.title)toast(i.title)});
let polyPts=null,typed='',lastW=[0,0],calib=null,underMove=false,guideSVG='',detBox=false,altDown=false,walkPick=false,hoverWalk=null;
let addPtFor=null,shiftDown=false,ctrlDown=false,secSel=false,pinSel=null,drawAngle=0,drawAngleShow=false;
/* roads and fences draw straight or curved; C switches while drawing */
const siteCurve=()=>(tool==='road'&&!!P.roadCurve)||(tool==='fence'&&!!P.fenceCurve)||(tool==='path'&&!!P.pathCurve);
const polyTool=()=>tool==='poly'||tool==='spline'||tool==='road'||tool==='fence'||tool==='path'||tool==='paved'||tool==='trunk'||tool==='carp'||tool==='beam';
const DRAW2D=['su-arc','su-erase','su-zwin','su-offset','su-scale','su-tape','su-circle','su-polygon','su-rrect','room','poly','spline','road','fence','path','paved','trunk','carp','beam','measure','text','addpt','section','pin','shape','shape-rect','shape-round','shape-L','shape-poly'];
/* tools usable directly in the 3D view (draw on the ground plane). Others still drop to 2D. */
const DRAW3D=['room','poly','spline','road','fence','path','paved','trunk','carp','beam','measure','text','addpt','section','pin','shape-rect','shape-round','shape-L','shape-poly'];
const d3ClickPoly=t=>['poly','spline','road','fence','path','paved','trunk','carp','beam','shape-poly'].includes(t);
/* tools that act on a single tap of the floor in 3D */
const d3TapTool=t=>t==='text'||t==='pin';
const d3RectTool=t=>['room','shape-rect','shape-round','shape-L'].includes(t);
/* ---- a line being drawn, corner by corner (walls, curves, roads, fences, services, carpentry, beams, a polygon) ---- */
const lineOn=()=>!!(polyPts&&polyPts.length)&&(polyTool()||tool==='shape-poly');
/* Undo takes its last corner back and Redo puts it on again, as long as nothing was drawn in between */
let lineGone=[];const lineAt=()=>[tool,past.length,future.length].join();
/* the first corner taken back leaves no line, and Redo still means that corner until something else is done */const lineFirst=()=>{const g=lineGone.at(-1);return!polyPts&&!!g&&g[0]===0&&g[3]===lineAt()};
function lineBack(){if(typed)typed='';else{const p=polyPts.pop();lineGone.push([polyPts.length,polyPts.at(-1),p,lineAt()]);if(!polyPts.length)polyPts=null}updateHint();drawOverlay();if(is3D)drawD3Overlay();escSync()}
function lineAgain(){if(lineFirst())polyPts=[];const g=lineGone.pop();if(!g||g[0]!==polyPts.length||g[1]!==polyPts.at(-1)){lineGone=[];return toast('Nothing to redo on this line')}polyPts.push(g[2]);typed='';updateHint();drawOverlay();if(is3D)drawD3Overlay()}
/* another tool, another floor: what is drawn so far is kept, as in SketchUp (26 Dec 2026: Space or a tool button dropped every corner without a word). Esc is the key that drops it */
function lineKeep(){if(!lineOn()||polyPts.length<(polyTool()&&tool!=='paved'?2:3))return;finishPoly(false)}
function setTool(t){walkPickOff();if(drag&&drag.m==='swall'){const g=drag;drag=null;swEnd(g)}if(t!==tool&&!d3ClickPoly(t))lineKeep();detBox=false;if(typeof SU!=='undefined'&&SU&&t!==tool)suCancelAll();
  if(is3D&&DRAW2D.includes(t)&&!DRAW3D.includes(t))set3D(false);
  if(t!=='place'){placeLib=null;$$('.lib-row.on').forEach(b=>b.classList.remove('on'));if(typeof ghost3D==='function')ghost3D(null)}
  $$('.lib-row[data-ltool]').forEach(b=>b.classList.toggle('on',b.dataset.ltool===t));
  if(t!=='poly'&&t!=='spline'&&t!=='road'&&t!=='fence'&&t!=='path'&&t!=='paved'&&t!=='trunk'&&t!=='carp'&&t!=='beam'&&t!=='shape-poly')polyPts=null;if(t==='carp'&&tool!=='carp')carpSide=1;
  if(t!=='addpt')addPtFor=null;
  typed='';tool=t;drag=null;
  $$('.dock [data-tool]').forEach(b=>b.classList.toggle('on',b.dataset.tool===t||(t.startsWith('shape')&&b.dataset.tool==='shape')));
  svg.style.cursor=t==='pan'?'grab':(t==='select'?'default':'crosshair');
  $('#pop-shape').hidden=true;if(t==='paint'){if(PHONE())paintStrip();else showTab('sel',true)}/* Carpentry's type and sizes are in Details, as Paint's colours are */else if((t==='carp'||t==='trunk'||t==='beam'||t==='walltype'||t==='path'||t==='paved')&&!PHONE()){showTab('sel',true);renderInspector()}updateHint();render();mbarSync();
  if(typeof d3Sync==='function')d3Sync();
}
function setRCP(on,quiet){P.rcp=!!on;savePrefs();sel=new Set([...sel].filter(id=>{const o=byId(id);return o&&pickable(o)}));const b=$('#t-rcp');if(b)b.classList.toggle('on',P.rcp);
  render();renderInspector();updateHint();if(!quiet)toast(P.rcp?'Ceiling plan: furniture faded, ceiling items can be picked':'Floor plan: ceiling items shown faintly')}
function applyPaint(o,col,wallMode){if(!o)return false;if(o.t==='wall'){o.col=col;return true}if(o.t==='room'){if(wallMode)o.wallCol=col;else o.floorCol=col;return true}if(o.t==='item'){o.col=col;if(o.faces)delete o.faces;return true}return false}
function paintColorOf(o,wallMode){if(!o)return null;if(o.t==='wall')return o.col||(isPaving(o)?pvFin(o).col:o.site?(o.site==='road'?'#8a9097':'#3f6a4a'):planWallCol());if(o.t==='room')return wallMode?(o.wallCol||planWallCol()):(o.floorCol||planFloorCol());if(o.t==='item')return o.col||cssColor('--c-'+(CATS[o.cat]||'custom'));return null}
function polyBar(){carpStrip();svcStrip();const b=$('#polybar');if(!b)return;const on=!!(polyPts&&polyPts.length)&&(polyTool()||tool==='shape-poly');b.hidden=!on;if(on){const n=polyPts.length;b.querySelector('b').textContent=n+(n===1?' point':' points');const i=b.querySelector('input');if(document.activeElement!==i)i.value=typed}try{escPlace()}catch(e){}}
$('#polybar')&&$('#polybar').addEventListener('click',e=>{const a=e.target.closest('[data-pb]');if(!a||!polyPts)return;const k=a.dataset.pb;const inp=$('#polybar input');
  if(k==='undo'){lineBack();return}
  if(k==='add'){typed=String(inp.value||'').trim();if(pvTyped())return;const p=typedPoint();if(p){polyPts.push(p);typed='';inp.value='';updateHint();drawOverlay();if(is3D)drawD3Overlay()}else toast('Type a length first, such as 3000 or 3m, then tap Add');return}
  if(k==='done'){/* one point is not a wall yet: keep it and say so, rather than dropping it without a word */if(polyTool()&&polyPts.length<2){toast(TOUCH?'Tap where it ends first, then Done':'Click where it ends first, then Done');return}finishPoly(!polyTool());if(is3D)drawD3Overlay();return}
  if(k==='cancel'){cancelPoly();return}});
/* drop the points of a line still being drawn; nothing is added */
function cancelPoly(){polyPts=null;typed='';updateHint();drawOverlay();render();if(is3D)drawD3Overlay();if(typeof polyBar==='function')polyBar();escSync()}
$('#polybar')&&$('#polybar').addEventListener('input',e=>{if(e.target.tagName==='INPUT'){typed=e.target.value.replace(tool==='paved'?/[^0-9.,; mc]/gi:/[^0-9. mc]/gi,'').toLowerCase();drawOverlay();if(is3D)drawD3Overlay()}});
$('#polybar')&&$('#polybar').addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();$('#polybar [data-pb=add]').click()}});
/* hints on a touch screen (audit X4): no Esc, Ctrl, Shift, Alt, Enter or mouse-button words, and tap for click. A hint is a title and clauses joined by " · ":
   a clause that only makes sense with a keyboard goes; bar is true while the walls bar (points, length, Done) is on screen, which is where a length is typed then */
function hintTouch(t,bar){if(!t)return t;const m=/^(<b>.*?<\/b>)([\s\S]*)$/.exec(t),head=m?m[1]:'',body=m?m[2]:t;
  const KEY=/\b(Esc|Enter|Ctrl|Shift|Alt|Tab|F8|PageUp|PageDown|middle|wheel)\b|<kbd>|↑|^[A-Z] (rotates|turns|move|rotate|push\/pull|library|adds furniture)\b/;
  return head+body.split(' · ').map(c=>{c=c.replace(/\s*\([^()]*\b(Esc|Enter|Ctrl|Shift|Alt)\b[^()]*\)/g,'');
    if(/\bEnter\b/.test(c)&&/\b(ends?|close|finish)/.test(c)&&!/\btype\b/.test(c))return bar?'tap <b>Done</b> in the bar above the tools to end it':'';
    c=c.replace(/,? and (press )?Enter\b/g,'');if(/\btype \d+s first/.test(c))return'';if(!bar&&!/Measurements box/.test(c))c=c.replace(/\b([Tt])ype (?=an? |the |its |width)/g,(x,a)=>(a==='T'?'Tap':'tap')+' the Measurements box and type ');
    if(KEY.test(c))return'';
    return c.replace(/\bclick, move, click\b/g,'tap, then tap again').replace(', move in or out, click again',', then tap inside or outside it').replace(/\bright-click\b/g,'press and hold').replace(/\bRight-click\b/g,'Press and hold').replace(/\bdouble-click/g,'double-tap').replace(/\bDouble-click/g,'Double-tap').replace(/\bclick/g,'tap').replace(/\bClick/g,'Tap')}).filter(c=>c.trim()).join(' · ')}
function updateHint(){polyBar();escSync();if(rotChip&&!rotChip.hidden&&!rotTypedOK())rotChipHide();if(typeof SU!=='undefined'&&SU)vcbSync();
  const h=$('#hint');let t='';
  if(tool==='walltype'){h.innerHTML=wtHint();if(TOUCH)h.innerHTML=hintTouch(h.innerHTML)+hintExit();h.hidden=false;escPlace();return}
  if(tool==='paint'){h.innerHTML=`<b>Paint</b><span style="display:inline-block;width:12px;height:12px;border-radius:3px;border:1px solid var(--line);vertical-align:-1px;background:${P.paintCol||'#d9c7a7'}"></span> ${is3D&&bldView?'Click a floor to paint its front · Shift-click paints every floor · Alt-click picks up its colour':'Click a wall, floor, door or item · Shift-click a room for its walls · Alt-click to pick a colour · 2D and 3D'}`;if(TOUCH)h.innerHTML=hintTouch(h.innerHTML)+hintExit();h.hidden=false;escPlace();return}
  if(typeof SU!=='undefined'&&SU&&suHint())t=suHint();else if(rotTyped&&rotLast)t=`<b>Rotate</b>Angle ${esc(rotTyped)}° · Enter to apply · Esc to cancel`;else if(rotLast&&tool==='select'&&!calib&&rotTypedOK())t=`<b>Rotate</b>Turned ${+rotLast.deg.toFixed(1)}° · type an exact angle and press Enter`;else
  if(EXM.on&&!is3D)t=exmHint();else if(calib)t=calib.length===0?'<b>Calibrate</b>Click the first point of a known dimension':(calib.length===1?'<b>Calibrate</b>Click the second point':'<b>Calibrate</b>Enter the real length in the Underlay panel');
  else if(underMove)t='<b>Move underlay</b>Drag the floor plan into position, then press Done';
  else if(tool==='place'&&placeLib)t=`<b>${esc(placeLib.name)}</b>`+(TOUCH?'Tap to place one · drag to fill a row or grid · snaps flush to walls and furniture':'Click to place one · Esc stops · R rotates · drag fills a row or grid · snaps flush to walls and furniture (Alt places freely)');
  else if(walkPick)t='<b>Walk · step 1</b>Click where you want to stand · drag to face a direction · Esc cancels';
  else if(detBox)t='<b>Detect walls</b>Drag a box around the floor plan · '+(PHONE()?'Whole sheet button for all of it':TOUCH?'Detect whole sheet in Details takes all of it':'Enter for the whole sheet')+' · Esc cancels';
  else if(tool==='room')t='<b>Room</b>'+(suOn()?'Click one corner, then the opposite corner (or drag), one room after another':'Drag rectangles, one after another')+' · corners snap to walls · Esc to stop';
  else if(tool==='spline'){const n=polyPts?polyPts.length:0;t=n===0?'<b>Curve</b>Click where the curved wall starts · Esc to stop':'<b>Curve</b>Click points the wall curves through · Enter, double-click or right-click ends it · click the first point to close a loop (a room follows the curve)'}
  else if(tool==='carp')t=carpHint();
  else if(tool==='beam')t=beamHint();
  else if(tool==='trunk')t=svcHint();
  else if(tool==='road'||tool==='fence'){const n=polyPts?polyPts.length:0,R=tool==='road';t=`<b>${R?'Road':'Fence'} · ${siteCurve()?'curved':'straight'}</b>`+(n===0?`Click where the ${R?'road':'fence'} starts · ${R?'width '+fmt(+P.roadW||6000)+' mm':'height '+fmt(+P.fenceH||2400)+' mm'} (change it in Details after)`:'Click the next point · type a length and Enter · Enter, double-click or right-click to end'+(R?'':' · click the first point to close the boundary'))+` · <kbd>C</kbd> ${siteCurve()?'straight':'curved'}${siteCurve()?'':' · Shift squares up'}`}
  else if(tool==='path'){const n=polyPts?polyPts.length:0;t=`<b>Path · ${siteCurve()?'curved':'straight'}</b>`+(n===0?`Click where the path starts · ${fmt(+P.pathW||1500)} mm wide, ${pvFin({fin:P.pathFin}).n.toLowerCase()} (change it in Details)`:typed?'Length '+mmSay(typed)+' · Enter to place':'Click the next point · type a length and Enter · Enter, double-click or right-click to end')+` · <kbd>C</kbd> ${siteCurve()?'straight':'curved'}${siteCurve()?'':' · Shift squares up'}`}
  else if(tool==='paved'){const n=polyPts?polyPts.length:0;t='<b>Paved area</b>'+(n===0?'Click the first corner, or drag a rectangle · Esc to stop':typed?(/[,;]/.test(typed)?'Width, depth ':'Length ')+mmSay(typed)+' · Enter to place':n===1?'Click the next corner · or type width,depth such as 20000,15000 and Enter':'Click the next corner, or type a length · click the first point, double-click or press Enter to close')}
  else if(tool==='addpt'){t='<b>Add point</b>Click on the line or outline to add a point there · Esc to stop'}
  else if(tool==='poly'){const n=polyPts?polyPts.length:0;t=n===0?'<b>Walls</b>Click where the wall starts · Esc to stop':(`<b>Walls</b>${typed?('Length '+mmSay(typed)+' · Enter to place'):'Click the next corner, or type a length'} · Enter or double-click ends the wall · click the first point to close a room`)}
  else if(tool==='shape-poly'){const n=polyPts?polyPts.length:0;t=n===0?'<b>Step 1</b>Click the first corner':(`<b>Step 2</b>${typed?('Length '+mmSay(typed)+' · Enter to place'):'Click the next corner, or type a length'} · click the first point or press Enter to close`)}
  else if(tool==='shape-rect'||tool==='shape-round'||tool==='shape-L')t='<b>Shape</b>Drag to draw. Set exact size after.';
  else if(tool==='measure')t='<b>Measure</b>Drag between two points';
  else if(tool==='section')t='<b>Section</b>Drag a line across the plan — the 3D view is sliced along it';
  else if(tool==='pin')/* the preview bar stands in the hint's place: Accept or Undo comes first */t=$('#ai-bar')&&!$('#ai-bar').hidden?'':'<b>Pin</b>Click to drop a comment, then type it in the Review tab. @ai asks the assistant';
  else if(tool==='text')t='<b>Text</b>Click where the label goes';
  if(!is3D&&P.rcp&&tool==='select'&&!calib&&!underMove)t='<b>Ceiling plan</b>Furniture is faded · click lights, services and cameras · drag a camera\'s dot to aim it · click Ceiling again'+(typeof SU!=='undefined'&&SU&&suOn()?'':' (C)')+' to go back to the floor plan';
  if(is3D&&WALK.on)t='';else if(is3D&&!bldView&&typeof SU!=='undefined'&&SU&&['su-push','su-move','su-rotate'].includes(tool)&&suHint())t=suHint();else if(is3D&&tool==='place'&&placeLib)t=`<b>${esc(placeLib.name)}</b>Click the floor to place · R rotates · Esc to stop`;else if(is3D&&bldView)t=TOUCH?'<b>Building</b>Tap a floor to open it · hold it for its menu · drag to orbit · drag with two fingers to pan · pinch to zoom':'<b>Building</b>Click a floor to open it · right-click for its menu · drag to orbit · middle or right-drag to pan · PageUp / PageDown change floor · Tab back to 2D';else if(is3D)t=TOUCH?'<b>3D view</b>Drag furniture to move it · drag the floor to orbit · drag with two fingers to pan · pinch to zoom':typeof SU!=='undefined'&&SU&&suOn()?'<b>3D view</b>Drag furniture to move it · drag the floor or middle-drag to orbit · right-drag to pan · M move · Q rotate · P push/pull · K library · Tab back to 2D':'<b>3D view</b>Drag furniture to move it · drag the floor to orbit · middle or right-drag to pan · R rotates · Q adds furniture · Tab back to 2D';
  if(TOUCH&&t)t=hintTouch(t,!!(polyPts&&polyPts.length))+hintExit();
  h.innerHTML=t;h.hidden=!t;escPlace();
}
/* touch: the hint ends by naming the on-screen button that leaves the tool (it stands in for Esc) */
function hintExit(){const c=$('#esc');if(!TOUCH||PHONE()||!c||c.hidden)return'';const l=$('#esc span').textContent;return l==='Cancel'?' · tap <b>Cancel</b> to go back':` · tap <b>${l}</b> when you have finished`}
/* touch, not a phone: the Done / Stop placing button sits against the hint, on the side away from the screen edge (audit X4: an iPad had no on-screen way out of placing) */
/* a tablet: the hint keeps 8 px clear of the bar with Undo point and Done, which is taller than the tools it stands over (an iPad on its side, 24 Dec 2026) */
function hintLift(){const h=$('#hint'),b=$('#polybar');if(!h||!b||!TOUCH)return;if(h.style.bottom)h.style.bottom='';if(PHONE()||h.hidden||b.hidden)return;const m=$('#main').getBoundingClientRect(),r=h.getBoundingClientRect(),q=b.getBoundingClientRect();
  if(r.height&&q.height&&r.top-m.top>m.height/2&&r.right>q.left&&r.left<q.right&&r.bottom>q.top-8)h.style.bottom=Math.round(m.bottom-q.top+8)+'px'}
function escPlace(){hintLift();const c=$('#esc');if(!c)return;if(!TOUCH||PHONE()||c.hidden){if(c.style.top||c.style.bottom||c.style.left){c.style.top='';c.style.bottom='';c.style.left=''}return}
  const h=$('#hint'),m=$('#main').getBoundingClientRect(),r=h&&!h.hidden?h.getBoundingClientRect():null;
  if(r&&r.height){c.style.left=Math.round(r.left+r.width/2-m.left)+'px';if(r.top-m.top<m.height/2){c.style.top=Math.round(r.bottom-m.top+8)+'px';c.style.bottom='auto'}else{c.style.top='auto';c.style.bottom=Math.round(m.bottom-r.top+8)+'px'}}
  else{c.style.left='50%';c.style.top='auto';c.style.bottom='calc(86px + env(safe-area-inset-bottom,0px))'}}
addEventListener('resize',()=>{try{escPlace()}catch(e){}});
(()=>{const st=document.createElement('style');/* the hint wraps instead of being cut off (audit X4: "…snaps flush to walls and furnit…" hid "Esc to stop"). It keeps to the space between the
  drawers: --hl and --hr are what to leave clear on the left and right, the width of a drawer that is open (290 and 310 px, 250 and 280 up to 1100 px) plus a gap */
  st.textContent=`#main{--hl:20px;--hr:20px}@media (min-width:821px){#main:has(.drawer.left:not([hidden])){--hl:calc(max(12px,env(safe-area-inset-left,0px)) + 302px)}#main:has(.drawer.right:not([hidden])){--hr:calc(max(12px,env(safe-area-inset-right,0px)) + 322px)}}@media (min-width:821px) and (max-width:1100px){#main:has(.drawer.left:not([hidden])){--hl:calc(max(12px,env(safe-area-inset-left,0px)) + 262px)}#main:has(.drawer.right:not([hidden])){--hr:calc(max(12px,env(safe-area-inset-right,0px)) + 292px)}}
.hint{left:var(--hl);right:var(--hr);transform:none;margin:0 auto;width:fit-content;max-width:none;white-space:normal;overflow:visible;text-align:center;text-wrap:balance;line-height:1.35}
@media (min-width:821px) and (min-height:501px){html.touch #main .esc{position:absolute;z-index:12;transform:translateX(-50%);display:inline-flex;align-items:center;gap:6px;padding:0 14px 0 10px;min-height:40px;background:var(--ink);color:var(--panel);border:none;box-shadow:0 2px 8px rgba(0,0,0,.25);font-size:13px;font-weight:600;white-space:nowrap}html.touch #main .esc[hidden]{display:none}html.touch #main .esc .ic{width:16px;height:16px}}`;document.head.appendChild(st)})();
function pointerWorld(ev){const w=toWorld(ev);lastW=w;$('#coords').textContent=`${fmt(w[0])}, ${fmt(w[1])} mm`;return w}
const pointers=new Map();let pinch=null,selBeforeTouch=null,lpMenuPid=null,lastDownAt=0,ctxOpenedAt=0;
/* a menu item only runs for a press that started after the menu opened: the finger that long-pressed it open lifting over an item does nothing */
document.addEventListener('pointerdown',()=>{lastDownAt=performance.now()},true);
/* a finger lifted over a panel or menu still ends its touch: otherwise the next single tap reads as a pinch */
['pointerup','pointercancel'].forEach(t=>document.addEventListener(t,ev=>{
  if(!svg.contains(ev.target)){lpFired=false;if(pointers.has(ev.pointerId)){pointers.delete(ev.pointerId);if(pointers.size<2)pinch=null}}},true));
/* ---- a second finger makes a pinch or a two-finger pan of the whole gesture: what the first finger did goes back ----
   With a finger, a tool that acts on one tap acts when that finger lifts (tapWait), so a pinch never began it. What acts at the press (a corner taken hold of, an object taken in hand)
   is put back from what is noted here as the first finger lands (tapWas). FNG: the fingers down, on the plan and in 3D. A mouse and a pen act at the press, as before */
const FNG=new Map(),many=e=>e.pointerType==='touch'&&FNG.size>1;let tapWait=null,tapWas=null;
const tapTool=()=>axesPick||calib||!walkPick&&!detBox&&!(underMove&&S.underlay)&&(tool==='place'?!!placeLib&&!placeLib.missing&&libWall(placeLib):d3ClickPoly(tool)||['text','pin','paint','addpt','walltype'].includes(tool));
addEventListener('pointerdown',ev=>{const t=ev.target,now=performance.now();if(ev.pointerType!=='touch'){tapWait=tapWas=null;return}/* the other finger on a bar or a button: still no tap */if(!ev.isPrimary)tapWait=null;if(!(t instanceof Element)||!svg.contains(t)&&t.id!=='v3c')return;
  FNG.forEach((at,id)=>{if(now-at>3000)FNG.delete(id)});FNG.delete(ev.pointerId);if(!FNG.size){tapWait=null;tapWas={id:ev.pointerId,x:ev.clientX,y:ev.clientY,far:false,S,n:past.length,top:past.at(-1),future,sel:[...sel],pinSel,secSel,poly:polyPts,su:suTapNote()}}FNG.set(ev.pointerId,now)},true);
addEventListener('pointermove',ev=>{if(FNG.has(ev.pointerId))FNG.set(ev.pointerId,performance.now());const t=tapWas;if(t&&t.id===ev.pointerId&&Math.hypot(ev.clientX-t.x,ev.clientY-t.y)>16)t.far=true},true);
['pointerup','pointercancel'].forEach(t=>addEventListener(t,ev=>{FNG.delete(ev.pointerId);if(t==='pointercancel'&&tapWait&&tapWait.id===ev.pointerId)tapWait=null},true));
/* a finger that had already gone a clear distance was dragging, not beginning a pinch: the drag stays, and ends where it is, as if that finger had lifted */
const tapFar=()=>!!tapWas&&tapWas.far&&tapWas.S===S,/* a SketchUp tool took something in hand with that same finger */suFar=()=>tapFar()&&!!tapWas.su&&!tapWas.su.busy&&suBusy();
function tapBack(d){if(suFar()){/* it stays in hand, and the next tap puts it down */tapWait=tapWas=SU.downAt=null;return}const far=tapFar(),t=tapWas;tapWait=tapWas=null;if(!t||t.S!==S)return;if(far&&d&&['vertex','rot','size','bulge','aim','pin','sec','secb','under'].includes(d.m)){SUREST(d);rotChipHide();return}
  suTapBack(t.su);if(!t.poly&&tool==='paved'&&polyPts){polyPts=null;updateHint()}
  if(past.length>t.n&&past[t.n-1]===t.top){const s=past[t.n];while(past.length>t.n)pastBytes-=past.pop().length;restoreState(s);future=t.future}
  const pin=pinSel!==t.pinSel;sel=new Set(t.sel.filter(byId));pinSel=t.pinSel;secSel=t.secSel;renderInspector();if(pin&&!$('#p-notes').hidden)renderNotes()}
svg.addEventListener('pointerdown',ev=>{
  if(axesPick&&ev.pointerType!=='touch'){axesTake(ev);return}
  {const now=performance.now();pointers.forEach((p,id)=>{if(id!==ev.pointerId&&now-(p[2]||0)>3000)pointers.delete(id)})}/* a pointer that went quiet without an up is a ghost; drop it so one finger is never mistaken for a pinch */
  /* a pen draws even while a hand rests on the glass: fingers already down are not counted with it as a pinch (found on an iPad with an Apple Pencil) */
  if(ev.pointerType==='pen'&&pointers.size){pointers.forEach((p,id)=>{if(id!==ev.pointerId)pointers.delete(id)});pinch=null;if(drag&&drag.m==='pan')drag=null}
  pointers.set(ev.pointerId,[ev.clientX,ev.clientY,performance.now()]);if(pointers.size===1)selBeforeTouch=ev.pointerType!=='mouse'?new Set(sel):null;
  /* a second finger while an object is being dragged is the touch Shift: it locks the move to one axis until it lifts; two fingers with nothing being dragged pan and zoom */
  if(pointers.size===2&&drag&&drag.m==='move'&&drag.moved&&ev.pointerType!=='mouse'){drag.axisHold=true;drag.holdId=ev.pointerId;if(!drag.holdToast){drag.holdToast=true;toast('Axis locked · lift the second finger to free')}return}
  /* a pinch or two-finger pan is a view gesture: whatever the first finger selected on the way down is put back */
  /* a press that became a two-finger gesture never counts as the first tap of a double-tap */
  if(pointers.size>=2&&lastDown)lastDown.multi=true;
  if(pointers.size===2&&selBeforeTouch&&ev.pointerType!=='mouse'&&!(drag&&drag.moved)){sel=new Set([...selBeforeTouch].filter(byId));selBeforeTouch=null;renderInspector()}
  if(pointers.size===2){clearTimeout(lpTimer);svg.style.cursor=tool==='pan'?'grab':(tool==='select'?'default':'crosshair');const p=[...pointers.values()];pinch={d:Math.hypot(p[0][0]-p[1][0],p[0][1]-p[1][1]),k:V.k,mx:(p[0][0]+p[1][0])/2,my:(p[0][1]+p[1][1])/2};if(drag&&drag.m==='swall')swCancel(drag);const d=drag;drag=null;guideSVG='';if(ev.pointerType==='touch')tapBack(d);if(polyPts===null)render();return}
  /* a third finger adds nothing to that gesture */if(pointers.size>2&&ev.pointerType==='touch')return;
  closePops();
  const w=pointerWorld(ev);
  if(ev.button===2){ev.preventDefault();if(polyTool()&&polyPts&&polyPts.length>=2){finishPoly(false);return}if(tool==='place'||polyPts||tool==='room')setTool('select');return}
  if(ev.button===1||spaceDown||tool==='pan'){if(spaceDown&&SU)SU.spaceUsed=true;drag={m:'pan',sx:ev.clientX,sy:ev.clientY,vx:V.x,vy:V.y};capPtr(svg,ev.pointerId);svg.style.cursor='grabbing';return}
  if(ev.pointerType!=='mouse'&&tool==='select'&&!WALK.on&&!polyPts&&!calib&&!detBox&&!walkPick){clearTimeout(lpTimer);const sx=ev.clientX,sy=ev.clientY,pid=ev.pointerId,tgt=ev.target;lpAt=[pid,sx,sy];
    lpTimer=setTimeout(()=>{if(!pointers.has(pid))return;const p=pointers.get(pid);if(Math.hypot(p[0]-sx,p[1]-sy)>10)return;if(drag&&drag.m==='swall')swCancel(drag);drag=null;try{svg.releasePointerCapture(pid)}catch(e){}pointers.delete(pid);lpFired=true;lpMenuPid=pid;if(navigator.vibrate)navigator.vibrate(8);showCtx({clientX:sx,clientY:sy,target:tgt,preventDefault(){}})},480)}
  /* once a pen has been seen, a finger only pans and zooms, also while a wall is being drawn: a resting hand no longer adds a corner */
  if(ev.pointerType==='touch'&&(!polyPts||PEN_SEEN)&&!walkPick&&!calib&&!detBox&&!underMove){const onObj=ev.target.closest('[data-id],[data-vh],[data-bh],[data-aim],[data-pin],[data-roth]');
    const onSec=!is3D&&((S.section&&S.section.a&&(()=>{const w=toWorld(ev);return segDist(w[0],w[1],S.section.a,S.section.b)<fs(12)})())||secBHit(toWorld(ev),fs(12)));
    if(!onSec&&(PEN_SEEN||(tool==='select'&&!onObj))){drag={m:'pan',sx:ev.clientX,sy:ev.clientY,vx:V.x,vy:V.y,pid:ev.pointerId};capPtr(svg,ev.pointerId);return}}
  if(ev.button!==0)return;
  if(ev.pointerType==='touch'&&tapTool()){if(calib)ev.preventDefault();tapWait={id:ev.pointerId,ev};capPtr(svg,ev.pointerId);if(polyPts)drawOverlay();return}
  planPress(ev,w)});
function axesTake(ev){axesPick=false;ev.preventDefault();const r=axesFromPoint(toWorld(ev),18/V.k);if(!r)toast('No wall or room edge there. Search for Design axes to try again');else if(!r.turn)toast('That edge is already level or upright');else turnPlan(r.turn)}
/* a press on the plan: at once with a mouse or a pen, and with a finger for what may become a drag; when the finger lifts for a tool that acts on one tap */
function planPress(ev,w){if(axesPick){axesTake(ev);return}
  /* double-click to rename a room. Detected here because the first click redraws the plan, so the browser often never fires dblclick */
  /* timed by when the finger came down, not by when the page got round to it: on a slow phone a true double tap was missed. A pin opens only when both taps were on it: the tap that places a pin is not the first of two */
  {const now=ev.timeStamp||performance.now(),pinEl=ev.target.closest('[data-pin]'),pinId=pinEl?pinEl.dataset.pin:null,was=lastDown,dbl=was&&!was.multi&&was.pin===pinId&&now-was.t<500&&Math.hypot(ev.clientX-was.x,ev.clientY-was.y)<8;lastDown={t:now,x:ev.clientX,y:ev.clientY,pin:pinId};
    if(dbl&&tool==='select'){const bh=ev.target.closest('[data-bh]');const o=selList()[0];if(bh&&o&&o.t==='wall'){lastDown=null;checkpoint();const ob=(o.bulge||[]).slice();o.bulge=ob.slice();o.bulge[+bh.dataset.bh]=0;if(!o.site)followWall(o,o.pts,null,ob);markDirty();render();renderInspector();return}}
    if(dbl&&tool==='select'&&!S.locked&&!ev.target.closest('[data-vh],[data-bh],[data-aim]')){const el=ev.target.closest('[data-id]'),w=toWorld(ev);let o=el&&byId(el.dataset.id);/* the edge of a room that follows its wall belongs to that wall */if(o&&o.t==='room'&&o.link&&polyProj(o.pts.concat([o.pts[0]]),w).d<fs(14))o=byId(o.link)||o;
      if(o&&(o.t==='wall'||(o.t==='room'&&!o.link&&polyProj(o.pts.concat([o.pts[0]]),w).d<fs(8)))&&insertCorner(o,w)){lastDown=null;drag=null;ev.preventDefault();return}}
    if(dbl&&tool==='select'&&pinId){lastDown=null;drag=null;clearTimeout(lpTimer);pointers.delete(ev.pointerId);ev.preventDefault();openPin(pinId);return}
    if(dbl&&!polyPts&&!calib&&!detBox&&!walkPick&&(tool==='select'||tool==='room')&&!(ev.target.closest&&ev.target.closest('[data-roth]'))){const hit=dblTarget(ev);if(hit){lastDown=null;drag=null;ev.preventDefault();
      if(typeof SU!=='undefined'&&SU&&suOn()&&grpKey(hit)&&SU.gctx!==grpKey(hit)&&tool==='select'){suGroupEnter(grpKey(hit));return}
      if(isBlk(hit)){blkEnter(hit);return}if(hit.t==='room')renameRoom(hit);else if(hit.t==='item')renameItem(hit);else{setSel([hit.id]);showTab('sel');focusLabelText()}return}}}
  capPtr(svg,ev.pointerId);
  const sw=[snapV(w[0]),snapV(w[1])];
  if(calib){calib.push(w);if(calib.length===2){renderUnderPanel();ev.preventDefault();/* after the pointer's own default action, which would take the focus back */setTimeout(()=>{const inp=$('#cal-len');if(inp){inp.focus();inp.select()}},0)}updateHint();render();return}
  if(walkPick){drag={m:'walkpick',a:w,b:w};return}
  if(detBox){drag={m:'detbox',a:w,b:w};return}
  if(underMove&&S.underlay){checkpoint();drag={m:'under',w0:w,u0:[S.underlay.x,S.underlay.y]};return}
  const ps=pointSnap(w,{alt:ev.altKey}).p;
  switch(tool){
    case 'place':{if(!placeLib)return;if(placeLib.missing)return toast('This set uses items that are not in the library.');const gh=ghostAt(w,ev.altKey);
      if(libWall(placeLib)){addObjs(gh.objs,null);return}
      /* press and drag to lay out a row or a grid of copies; a plain click places one */
      drag={m:'arr',gh,a:w,b:w,sx:ev.clientX,sy:ev.clientY,moved:false};drawOverlay();return}
    case 'room':case 'shape-rect':case 'shape-round':case 'shape-L':drag={m:'rect',a:ps,b:ps};return;
    case 'measure':{const pm=pointSnap(w,{alt:ev.altKey,faces:true}).p;drag={m:'measure',a:pm,b:pm};return}
    case 'section':{const pm=pointSnap(w,{alt:ev.altKey}).p;drag={m:'section',a:pm,b:pm};return}
    case 'pin':{checkpoint();S.pins=S.pins||[];const pin=newPin(Math.round(w[0]),Math.round(w[1]));S.pins.push(pin);markDirty();openPin(pin.id);return}
    case 'poly':case 'spline':case 'road':case 'fence':case 'path':case 'paved':case 'trunk':case 'carp':case 'beam':case 'shape-poly':{
      const p=nextPolyPt(w,ev.altKey);
      /* Services in Riser mode: one click places a riser */if(tool==='trunk'&&svcKind()==='riser'){svcPlaceRiser(p);return}
      if(polyPts&&polyPts.length>=3){const f=polyPts[0];if(Math.hypot(f[0]-p[0],f[1]-p[1])*V.k<12||Math.hypot(f[0]-w[0],f[1]-w[1])*V.k<12){finishPoly(true);return}}
      if(polyTool()&&polyPts&&polyPts.length>=2){const l=polyPts[polyPts.length-1];if(Math.hypot(l[0]-p[0],l[1]-p[1])*V.k<4){finishPoly(false);return}}
      /* a paved area: press and drag gives a rectangle at once, as Rectangle does */if(tool==='paved'&&!polyPts)drag={m:'paved',a:p,b:p,sx:ev.clientX,sy:ev.clientY};
      if(!polyPts)polyPts=[];polyPts.push(p);typed='';updateHint();render();return}
    case 'addpt':{const o=byId(addPtFor);if(!o){setTool('select');return}if(insertCorner(o,w)){sel=new Set([o.id]);render();renderInspector();toast('Point added. Drag it to shape the line.')}else toast('Click on the line itself to add a point');return}
    case 'text':{const o={id:uid(),t:'text',x:sw[0],y:sw[1],text:'Label',size:Math.max(200,Math.round(fs(16)/50)*50),gid:null};addObjs([o],true);setTool('select');showTab('sel');focusLabelText();return}
    case 'walltype':wtClick(w,ev.altKey,fs(TOUCH?14:7));return;
    case 'paint':{const hitEl=ev.target.closest('[data-id]');const o=hitEl?byId(hitEl.dataset.id):null;if(!o)return;
      if(ev.altKey){const c=paintColorOf(o,ev.shiftKey);if(c){P.paintCol=c;savePrefs();renderInspector();updateHint();toast('Picked colour')}return}
      checkpoint();if(applyPaint(o,P.paintCol,ev.shiftKey)){markDirty();clashDirty=true;render();if(is3D)build3D()}return}
    case 'select':{
      if(ev.target.closest('[data-aim]')){const o=selList()[0];if(isCCTV(o)){checkpoint();drag={m:'aim',o};return}}
      if(ev.target.closest('[data-roth]')&&!S.locked&&rotGripDouble(ev.timeStamp||performance.now()))return;
      if(ev.target.closest('[data-roth]')&&!S.locked){const base=rotList();const g=base.length&&rotGrip(base);if(g){const list=base.concat(carried(base));rotTyped='';rotLast=null;drag={m:'rot',cx:g.cx,cy:g.cy,h0:[g.hx,g.hy],e0:[g.ex,g.ey],a0:Math.atan2(w[1]-g.cy,w[0]-g.cx),deg:0,ids:list.map(o=>o.id),orig:list.map(o=>[o,clone(o)]),moved:false};return}}
      const bh=ev.target.closest('[data-bh]');if(bh){const o=selList()[0];if(o&&o.t==='wall'){checkpoint();drag={m:'bulge',o,i:+bh.dataset.bh,ob:(o.bulge||[]).slice()};return}}
      const pe=ev.target.closest('[data-pin]');
      if(pe){const id=pe.dataset.pin;pinSel=id;secSel=false;sel.clear();checkpoint();drag={m:'pin',id,moved:false};renderInspector();showTab('notes');render();return}
      const sh=ev.target.closest('[data-sech]');
      if(sh&&S.section){checkpoint();drag={m:'sec',i:+sh.dataset.sech};return}{const hb=ev.target.closest('[data-sechb]');if(hb&&secB()){checkpoint();drag={m:'secb',i:+hb.dataset.sechb};return}}
      {const sh=ev.target.closest('[data-sh]');if(sh&&!S.locked){const o=selList()[0];if(sizable(o)){drag={m:'size',o,h:sh.dataset.sh,o0:clone(o),sx:ev.clientX,sy:ev.clientY,moved:false};return}}}
      const vh=ev.target.closest('[data-vh]');
      if(vh){const o=selList()[0],i=+vh.dataset.vh;
        checkpoint();drag={m:'vertex',o,i,old:o&&o.pts?clone(o.pts):null,rect:ev.altKey?null:rectFrame(o,i),/* a room with a conference fit-out keeps its kit as it is and carries it (447-conf-resize.js) */conf:o&&o.t==='room'&&!ev.altKey?confRsStart(o,true):null,alt:ev.altKey,sx:ev.clientX,sy:ev.clientY,moved:false};return}
      if(secBHit(w,fs(9))){sel.clear();secSel='b';renderInspector();render();return}
      if(S.section&&S.section.a&&segDist(w[0],w[1],S.section.a,S.section.b)<fs(9)){sel.clear();secSel=true;renderInspector();render();return}
      const hitEl=ev.target.closest('[data-id]');let o=hitEl?byId(hitEl.dataset.id):null;
      let lk='';if(o&&fixed(o)){lk=o.t;o=null}
      if(secSel){secSel=false}
      if(pinSel){pinSel=null;if(!$('#p-notes').hidden)renderNotes()}
      if(o){
        const grp=ev.altKey||(typeof SU!=='undefined'&&SU&&SU.gctx&&grpKey(o)===SU.gctx)?[o]:groupOf(o);
        if(addMod(ev)){const allIn=grp.every(g=>sel.has(g.id)),md=suSelMode(ev);grp.forEach(g=>md==='add'?sel.add(g.id):md==='sub'?sel.delete(g.id):(allIn?sel.delete(g.id):sel.add(g.id)));render();renderInspector();return}
        /* the wall between two rooms goes by itself (231-shared-wall.js) */const sw=isWallish(o)?swGrab(w,o,ev):null;
        /* on one of several picked things: a drag takes them all, a plain click leaves only this one, as in SketchUp. Which it is shows as the pointer comes up */const one=sel.has(o.id)&&[...sel].some(i=>!grp.some(g=>g.id===i))?grp.map(g=>g.id):null;if(!sel.has(o.id)){sel=new Set(grp.map(g=>g.id))}
        if(sw){drag=sw;SU.swSel=sel;renderInspector();render();return}
        renderInspector();
        {/* the padlock holds a room or wall that is grouped with what is dragged */const all=selList(),l=all.filter(x=>!fixed(x));drag={m:'move',w0:w,orig:l.concat(carried(l)).map(x=>[x.id,clone(x)]),moved:false,one,held:l.length<all.length}}render();return;
      }
      const addKey=addMod(ev);if(!addKey)sel.clear();
      drag={m:'marq',a:w,b:w,lk,add:addKey,base:new Set(sel),mode:addKey?suSelMode(ev):'add'};render();renderInspector();return}
  }
}
svg.addEventListener('pointermove',ev=>{shiftDown=ev.shiftKey;ctrlDown=ev.ctrlKey||ev.metaKey;
  if(pointers.has(ev.pointerId))pointers.set(ev.pointerId,[ev.clientX,ev.clientY,performance.now()]);
  /* a finger that has moved is not held still, though it comes back near where it began: the menu opened in the middle of a drag then, and the drag was lost (27 Dec 2026) */if(lpAt&&lpAt[0]===ev.pointerId&&Math.hypot(ev.clientX-lpAt[1],ev.clientY-lpAt[2])>10){lpAt=null;clearTimeout(lpTimer)}
  if(drag&&drag.holdId===ev.pointerId)return;
  /* a finger that moves off is no tap: a paved area's rectangle starts there */if(tapWait&&tapWait.id===ev.pointerId){const e=tapWait.ev;if(tool!=='paved'||polyPts||Math.hypot(ev.clientX-e.clientX,ev.clientY-e.clientY)<=8)return;tapWait=null;planPress(e,toWorld(e))}
  /* a finger's pan follows that finger only: a pen hovering over the glass at the same time does not move the plan */
  if(drag&&drag.m==='pan'&&drag.pid!=null&&drag.pid!==ev.pointerId)return;
  /* two fingers: pan with the midpoint and zoom with the spread, together, like a map */
  if(pinch&&pointers.size===2){const p=[...pointers.values()],d=Math.hypot(p[0][0]-p[1][0],p[0][1]-p[1][1]),mx=(p[0][0]+p[1][0])/2,my=(p[0][1]+p[1][1])/2;const r=svg.getBoundingClientRect();V.x-=(mx-pinch.mx)/V.k;V.y-=(my-pinch.my)/V.k;pinch.mx=mx;pinch.my=my;zoomAt((pinch.k*d/pinch.d)/V.k,mx-r.left,my-r.top);return}
  const w=pointerWorld(ev);
  altDown=ev.altKey;swHover(w,ev);
  if(!drag){
    if(tool==='place'||polyPts){hoverSnap=null;drawOverlay()}
    else if(walkPick){hoverWalk=w;drawOverlay()}
    else if(['room','measure','poly','spline','road','fence','path','paved','trunk','carp','beam','shape-rect','shape-round','shape-L','shape-poly'].includes(tool)&&!detBox&&!calib){hoverSnap=pointSnap(w,{alt:ev.altKey});drawOverlay()}
    else if(hoverSnap){hoverSnap=null;drawOverlay()}
    return}
  const sw=[snapV(w[0]),snapV(w[1])];
  switch(drag.m){
    case 'paved':drag.b=pointSnap(w,{alt:ev.altKey}).p;drag.moved=drag.moved||Math.hypot(ev.clientX-drag.sx,ev.clientY-drag.sy)>8;drawOverlay();return;
    case 'swall':swMove(drag,w,ev);return;
    case 'pan':V.x=drag.vx-(ev.clientX-drag.sx)/V.k;V.y=drag.vy-(ev.clientY-drag.sy)/V.k;applyView();return;
    case 'under':S.underlay.x=drag.u0[0]+(w[0]-drag.w0[0]);S.underlay.y=drag.u0[1]+(w[1]-drag.w0[1]);updateUnderImg();return;
    case 'detbox':drag.b=w;drawOverlay();return;
    case 'walkpick':drag.b=w;drawOverlay();return;
    case 'secb':{const q=secB();if(!q)return;const p=P.snap?[snapV(w[0]),snapV(w[1])]:w;if(drag.i===0)q.a=p;else q.b=p;markDirty();render();return}
    case 'sec':{if(!S.section)return;const p=P.snap?[snapV(w[0]),snapV(w[1])]:w;if(drag.i===0)S.section.a=p;else S.section.b=p;markDirty();if(is3D)sectionApply();render();return}
    case 'pin':{const p=(S.pins||[]).find(x=>x.id===drag.id);if(!p)return;p.x=Math.round(w[0]);p.y=Math.round(w[1]);drag.moved=true;markDirty();render();return}
    case 'rect':case 'measure':case 'section':{const sn=pointSnap(w,{alt:ev.altKey,faces:drag.m==='measure'});let b=sn.p;guideSVG=sn.g;if((drag.m==='measure'||drag.m==='section')&&ev.shiftKey){b=Math.abs(b[0]-drag.a[0])>Math.abs(b[1]-drag.a[1])?[b[0],drag.a[1]]:[drag.a[0],b[1]]}drag.b=b;drawOverlay();return}
    case 'rot':{let a=(Math.atan2(w[1]-drag.cy,w[0]-drag.cx)-drag.a0)*180/Math.PI;a=((a+180)%360+360)%360-180;a=ev.altKey?Math.round(a*10)/10:Math.round(a/15)*15;if(a===drag.deg&&drag.moved)return;
      if(!drag.moved){if(!a)return;drag.moved=true;checkpoint()}drag.deg=a;rotRestore(drag.orig);if(a)drag.orig.forEach(([o])=>turnObj(o,drag.cx,drag.cy,a));markDirty();render();return}
    case 'aim':{const o=drag.o;let a=Math.atan2(w[1]-o.y,w[0]-o.x)*180/Math.PI-90;if(!ev.altKey)a=Math.round(a/5)*5;o.r=((Math.round(a*10)/10)%360+360)%360;const ri=$('#p-sel [data-f="r"]');if(ri)ri.value=r1(o.r);markDirty();render();schedulePOV();return}
    case 'bulge':{const o=drag.o,sg=rawSegs(o).find(q=>q[2]===drag.i);if(!sg)return;const g=arcGeom(sg[0],sg[1],0);let h=(w[0]-g.m[0])*g.n[0]+(w[1]-g.m[1])*g.n[1];
      if(Math.abs(h)<fs(8))h=0;else h=Math.round(h/10)*10;h=Math.max(-g.L*1.5,Math.min(g.L*1.5,h));if(!o.bulge)o.bulge=[];while(o.bulge.length<(o.pts||[]).length)o.bulge.push(0);o.bulge[drag.i]=h;clashDirty=true;render();return}
    case 'arr':{drag.b=w;if(Math.hypot(ev.clientX-drag.sx,ev.clientY-drag.sy)>6)drag.moved=true;drawOverlay();updateHint();return}
    case 'size':{if(!drag.moved){if(Math.hypot(ev.clientX-drag.sx,ev.clientY-drag.sy)<4)return;checkpoint();drag.moved=true}const o=drag.o,o0=drag.o0,r=o0.r||0,h=SIZE_H.find(x=>x[0]===drag.h),l=rotPt(w[0],w[1],o0.x,o0.y,-r),lx=l[0]-o0.x,ly=l[1]-o0.y,sn=v=>Math.max(50,ev.altKey?Math.round(v):snapV(v));
      let nw=o0.w,nd=o0.d,cx=0,cy=0;if(h[1]){nw=sn(h[1]>0?lx+o0.w/2:o0.w/2-lx);cx=h[1]*(nw-o0.w)/2}if(h[2]){nd=sn(h[2]>0?ly+o0.d/2:o0.d/2-ly);cy=h[2]*(nd-o0.d)/2}
      const c=rotPt(o0.x+cx,o0.y+cy,o0.x,o0.y,r);o.w=nw;o.d=nd;o.x=Math.round(c[0]);o.y=Math.round(c[1]);o.name=sizeName(o0.name,o0.w,o0.d,nw,nd);if(o0.label)o.label=sizeName(o0.label,o0.w,o0.d,nw,nd);if(o0.pts)o.pts=o0.pts.map(p=>[p[0]*nw/o0.w,p[1]*nd/o0.d]);clashDirty=true;render();return}
    case 'vertex':{if(!drag.moved&&Math.hypot(ev.clientX-drag.sx,ev.clientY-drag.sy)<4)return;drag.moved=true;const sn=pointSnap(w,cornerSnap(drag,ev.altKey));
      if(drag.rect&&!ev.altKey){const R=drag.rect,q=sn.p,cf=drag.conf,a=Math.max(cf?500:-1e12,(q[0]-R.C[0])*R.u[0]+(q[1]-R.C[1])*R.u[1]),b=Math.max(cf?500:-1e12,(q[0]-R.C[0])*R.v[0]+(q[1]-R.C[1])*R.v[1]),pt=(x,y)=>[Math.round(R.C[0]+R.u[0]*x+R.v[0]*y),Math.round(R.C[1]+R.u[1]*x+R.v[1]*y)];
        const P=drag.o.pts;P[R.iB]=pt(a,0);P[R.iD]=pt(0,b);P[drag.i]=pt(a,b);if(cf)confRsDrag(cf);guideSVG=sn.g;clashDirty=true;render();return}
      drag.o.pts[drag.i]=sn.p;guideSVG=sn.g;clashDirty=true;render();return}
    case 'marq':drag.b=w;{const x0=Math.min(drag.a[0],w[0]),x1=Math.max(drag.a[0],w[0]),y0=Math.min(drag.a[1],w[1]),y1=Math.max(drag.a[1],w[1]),cross=w[0]<drag.a[0];const box={x0,y0,x1,y1};const ns=new Set(drag.base);
      S.objs.forEach(o=>{if(fixed(o))return;if(!visible(o)||!pickable(o))return;const b=objBox(o);const hit=cross?boxHit(b,box):(b.x0>=x0&&b.x1<=x1&&b.y0>=y0&&b.y1<=y1);if(hit)groupOf(o).forEach(g=>drag.mode==='sub'?ns.delete(g.id):drag.mode==='tog'?(drag.base.has(g.id)?ns.delete(g.id):ns.add(g.id)):ns.add(g.id))});sel=ns;render()}return;
    case 'move':{
      let dx=w[0]-drag.w0[0],dy=w[1]-drag.w0[1];
      if(!drag.moved){if(Math.hypot(dx,dy)*V.k<3)return;drag.moved=true;pushPast(snapState());future=[];}
      /* Shift (or a second finger on touch) keeps the move on one axis */
      if(ev.shiftKey||drag.axisHold){if(Math.abs(dx)>=Math.abs(dy))dy=0;else dx=0}
      if(P.snap){dx=Math.round(dx/P.snapSize)*P.snapSize;dy=Math.round(dy/P.snapSize)*P.snapSize}
      guideSVG='';
      const rdx=dx,rdy=dy;
      if(P.osnap&&!ev.altKey){const r=objSnap(drag.orig,dx,dy);dx=r[0];dy=r[1];guideSVG=r[2]}
      drag.orig.forEach(([id,o0])=>{const o=byId(id);if(!o)return;moveObj(o,o0,dx,dy)});
      if(!ev.altKey)seatWindows(drag.orig,rdx,rdy);
      clashDirty=true;render();return}
  }
});
/* windows stay in a wall: put the window on the wall nearest to where it is being dragged, slid along it.
   Far from any wall it moves freely, so it can be carried to another wall. Alt drags without this. */
function seatWindow(o,p,tol,cur){let h=null;
  /* stay on the wall it started on while the pointer is still near that wall, so sliding past a cross wall does not jump onto it */
  if(cur){const ux=(cur.b[0]-cur.a[0])/cur.L,uy=(cur.b[1]-cur.a[1])/cur.L,dx=p[0]-cur.a[0],dy=p[1]-cur.a[1],al=dx*ux+dy*uy,pd=Math.abs(-dx*uy+dy*ux);if(pd<tol*0.8&&al>-50&&al<cur.L+50)h=Object.assign({},cur,{along:al,pd})}
  if(!h)h=wallAt(p,tol);/* a wall item never hangs in mid-air: far from any wall it goes to the nearest wall of the room it is in */if(!h&&isFaceMount(o))h=farWall(p);if(!h)return false;const L=h.L,ux=(h.b[0]-h.a[0])/L,uy=(h.b[1]-h.a[1])/L;
  let al=h.along;if(P.snap)al=Math.round(al/P.snapSize)*P.snapSize;al=L<o.w?L/2:Math.max(o.w/2,Math.min(L-o.w/2,al));
  if(isFaceMount(o)){/* on the face of the wall, on the side the pointer is, facing into the room */const sd=(-(p[0]-h.a[0])*uy+(p[1]-h.a[1])*ux)>=0?1:-1,nx=-uy*sd,ny=ux*sd,off=carpFace(h,ux,uy,al,nx,ny,o)+o.d/2+5;
    o.x=Math.round(h.a[0]+ux*al+nx*off);o.y=Math.round(h.a[1]+uy*al+ny*off);o.r=Math.round((Math.atan2(ny,nx)*180/Math.PI-90)*10)/10;return true}
  o.x=Math.round(h.a[0]+ux*al);o.y=Math.round(h.a[1]+uy*al);
  if(isDoorish(o)){/* a door keeps its own depth and opens to the side pointed at; pointed at the wall itself, or slid along the wall it is in, it keeps the side it had */const n=d=>((Math.round(d*10)/10)%360+360)%360,a0=n(Math.atan2(uy,ux)*180/Math.PI),off=-(p[0]-h.a[0])*uy+(p[1]-h.a[1])*ux,turn=(cur&&h.a===cur.a&&h.b===cur.b)||Math.abs(off)<=h.t/2+20?Math.cos((n(o.r||0)-a0)*Math.PI/180)<-1e-6:off<0;o.r=turn?n(a0+180):a0;return true}
  o.r=Math.round(Math.atan2(uy,ux)*1800/Math.PI)/10;o.d=Math.max(60,h.t);return true}
/* the wall a wall item belongs on when no wall is close: the nearest wall of the room the point is in (its own sides and any wall drawn inside it),
   or the nearest wall on the floor when the point is in no room. Distance is to the wall itself, so a wall that only lines up with the point from far off does not win */
function farWall(p){const rm=S.objs.filter(o=>o.t==='room'&&visible(o)&&pointInPoly(p[0],p[1],o.pts)).sort((a,b)=>Math.abs(polyArea(a.pts))-Math.abs(polyArea(b.pts)))[0];
  const c=wallRuns().filter(r=>!r.curve&&(!r.src||visible(r.src))).map(r=>{const ux=(r.b[0]-r.a[0])/r.L,uy=(r.b[1]-r.a[1])/r.L,al=Math.max(0,Math.min(r.L,(p[0]-r.a[0])*ux+(p[1]-r.a[1])*uy)),q=[r.a[0]+ux*al,r.a[1]+uy*al],dist=Math.hypot(p[0]-q[0],p[1]-q[1]);return{r,al,q,dist}});
  let l=c;if(rm){const own=c.filter(x=>{/* just clear of the wall's own thickness, towards the point */const f=Math.min(1,(x.r.t/2+30)/(x.dist||1));return pointInPoly(x.q[0]+(p[0]-x.q[0])*f,x.q[1]+(p[1]-x.q[1])*f,rm.pts)});if(own.length)l=own}
  const b=l.sort((a,b)=>a.dist-b.dist)[0];return b?Object.assign({},b.r,{along:b.al,pd:b.dist}):null}
function seatWindows(orig,dx,dy){const l=orig.map(([id,o0])=>[byId(id),o0]).filter(([o])=>o);
  /* only when windows are moved on their own; moving walls or rooms with them carries them along unchanged */
  if(!l.length||l.some(([o])=>!isWallMount(o)&&!(o.t==='item'))||l.some(([o])=>o.t==='room'||o.t==='wall'))return;
  const tol=Math.max(600,fs(24));l.forEach(([o,o0])=>{if((isWallMount(o)||isDoorish(o))&&!carpRiding(o0,orig))seatWindow(o,[o0.x+dx,o0.y+dy],tol,wallAt([o0.x,o0.y],isFaceMount(o)?o.d/2+400:60))})}
function moveObj(o,o0,dx,dy){
  if(o.t==='item'||o.t==='text'){o.x=o0.x+dx;o.y=o0.y+dy}
  else if(o.t==='room'||o.t==='wall')o.pts=o0.pts.map(p=>[p[0]+dx,p[1]+dy]);
  else if(o.t==='dim'){o.a=[o0.a[0]+dx,o0.a[1]+dy];o.b=[o0.b[0]+dx,o0.b[1]+dy]}
  else if(o.t==='trunk')o.pts=o0.pts.map(p=>[p[0]+dx,p[1]+dy]);
}
/* snap targets: every wall face, wall centreline, room edge and item edge that runs straight across or down */
/* the edges that move with the corner are not snapped to, nor the room that follows this wall or the wall this room follows: they stand where the corner was a moment ago and held it back from the pointer */
function cornerSnap(d,alt){const o=d.o,ids=S.objs.filter(x=>x!==o&&(x.link===o.id||o.link&&x.id===o.link)).map(x=>x.id).concat(d.conf?[...d.conf.ids]:[]);
  return{alt,exV:{o,mv:new Set(d.rect&&!alt?[d.i,d.rect.iB,d.rect.iD]:[d.i])},ids:ids.length?new Set(ids):null}}
/* exV: a corner of o is being dragged. mv: the corners of o that move with it. Its other corners, and the straight edges between them, can still be snapped to */
const still=(o,v)=>o.spline?[]:rawSegs(o.t==='room'?{pts:o.pts,closed:true}:o).filter(([,,i])=>!v.mv.has(i)&&!v.mv.has((i+1)%o.pts.length)&&!segBulge(o,i));
function snapLines(ids,exV,noFaces){
  const stay=o=>o.pts.forEach((p,i)=>{if(!exV.mv.has(i))verts.push(p)});
  const xs=[],ys=[],verts=[],cx=[],cy=[];const mvC=!!ids&&[...ids].some(id=>isCeil(byId(id)));
  const seg=(a,b,h)=>{if(noFaces)h=0;if(Math.abs(a[0]-b[0])<1){const x=(a[0]+b[0])/2;if(noFaces||!h)xs.push(x);if(h){xs.push(x-h,x+h)}}if(Math.abs(a[1]-b[1])<1){const y=(a[1]+b[1])/2;if(noFaces||!h)ys.push(y);if(h){ys.push(y-h,y+h)}}};
  S.objs.forEach(o=>{if(ids&&ids.has(o.id))return;if(!visible(o))return;
    if(o.t==='item'){if(isOpening(o)||noFaces||isCeil(o)!==mvC)return;const q=objBox(o);xs.push(q.x0,q.x1);ys.push(q.y0,q.y1);cx.push((q.x0+q.x1)/2);cy.push((q.y0+q.y1)/2)}
    else if(o.t==='room'){const h=o.nowall?0:P.wall/2;if(exV&&exV.o===o){stay(o);still(o,exV).forEach(([a,b])=>seg(a,b,h));return}o.pts.forEach((p,i)=>{verts.push(p);seg(p,o.pts[(i+1)%o.pts.length],h)})}
    else if(o.t==='wall'){const me=exV&&exV.o===o;if(me)stay(o);else o.pts.forEach(p=>verts.push(p));(me?still(o,exV):wallSegs(o)).forEach(([a,b])=>seg(a,b,(o.th||0)/2))}});
  return{xs,ys,verts,cx,cy};
}
/* snap one point: corners first, then lines across and down, then the grid */
let hoverSnap=null;
function pointSnap(w,opt){
  opt=opt||{};let p=[snapV(w[0]),snapV(w[1])];
  if(!P.osnap||opt.alt)return{p,g:''};
  /* the Services tool: onto the end or the side of a run it can join (492-ease-join.js) */if(tool==='trunk'&&!opt.ids){const j=svcJoinSnap(w,opt);if(j)return j}
  const tol=10/V.k,T=snapLines(opt.ids||null,opt.exV,!opt.faces);let g='';
  /* also snap to the points of the line being drawn, so you can line up with (and close back onto) the start point */
  let verts=T.verts,xs=T.xs,ys=T.ys;
  if(typeof SU!=='undefined'&&SU&&suOn()&&!opt.axis){const r=suInfer(w,tol,T,opt);if(r)return r}
  if(polyPts&&polyPts.length){const pp=polyPts.slice(0,polyPts.length-1);if(pp.length){verts=verts.concat(pp);xs=xs.concat(pp.map(p=>p[0]));ys=ys.concat(pp.map(p=>p[1]))}}
  if(!opt.axis){let best=null;verts.forEach(v=>{const d=Math.hypot(v[0]-w[0],v[1]-w[1]);if(d<tol&&(!best||d<best.d))best={d,v}});
    if(best){return{p:[best.v[0],best.v[1]],g:`<rect class="snapv" x="${best.v[0]-fs(5)}" y="${best.v[1]-fs(5)}" width="${fs(10)}" height="${fs(10)}"/>`}}}
  const near=(arr,v)=>{let b=null;arr.forEach(t=>{const d=Math.abs(t-v);if(d<tol&&(b===null||d<Math.abs(b-v)))b=t});return b};
  if(opt.axis!=='y'){const x=near(xs,w[0]);if(x!==null){p[0]=x;g+=`<line class="guide" x1="${x}" y1="${V.y}" x2="${x}" y2="${V.y+H/V.k}"/>`}}
  if(opt.axis!=='x'){const y=near(ys,w[1]);if(y!==null){p[1]=y;g+=`<line class="guide" x1="${V.x}" y1="${y}" x2="${V.x+W/V.k}" y2="${y}"/>`}}
  return{p,g};
}
function objSnap(orig,dx,dy){
  /* a room or a wall lines up by its own edges, not by those of the doors and windows that go with it */const own=orig.some(x=>isWallish(x[1])),items=orig.map(x=>x[1]).filter(o=>!own||!isOpening(o)&&!isWallMount(o));const b=unionBox(items);if(!b)return[dx,dy,''];
  const mv={x0:b.x0+dx,x1:b.x1+dx,y0:b.y0+dy,y1:b.y1+dy};const tol=is3D?150:10/V.k;
  const ids=new Set(orig.map(x=>x[0]));const T=snapLines(ids);
  /* edges go flush to wall faces and item edges first; centres line up with other items' centres only if no edge fits */
  const pick=(edges,mid,ts,cs)=>{let b=null;edges.forEach(v=>ts.forEach(t=>{const d=t-v;if(Math.abs(d)<tol&&(b===null||Math.abs(d)<Math.abs(b.d)))b={d,t}}));
    if(!b)cs.forEach(t=>{const d=t-mid;if(Math.abs(d)<tol&&(b===null||Math.abs(d)<Math.abs(b.d)))b={d,t}});return b};
  const bx=pick([mv.x0,mv.x1],(mv.x0+mv.x1)/2,T.xs,T.cx),by=pick([mv.y0,mv.y1],(mv.y0+mv.y1)/2,T.ys,T.cy);
  let g='';
  if(bx){dx+=bx.d;g+=`<line class="guide" x1="${bx.t}" y1="${V.y}" x2="${bx.t}" y2="${V.y+H/V.k}"/>`}
  if(by){dy+=by.d;g+=`<line class="guide" x1="${V.x}" y1="${by.t}" x2="${V.x+W/V.k}" y2="${by.t}"/>`}
  return[dx,dy,g];
}
svg.addEventListener('pointerup',ev=>{
  clearTimeout(lpTimer);if(lpFired){lpFired=false;pointers.delete(ev.pointerId);drag=null;return}
  pointers.delete(ev.pointerId);if(pinch){if(pointers.size<2)pinch=null;return}
  if(drag&&drag.holdId===ev.pointerId){drag.axisHold=false;drag.holdId=null;return}
  if(tapWait&&tapWait.id===ev.pointerId){const e=tapWait.ev;tapWait=null;planPress(e,toWorld(e));/* a tap is no drag: the paved area's first corner began one */drag=null;return}
  if(!drag)return;const d=drag;drag=null;guideSVG='';if(d.m==='swall'){swEnd(d);return}if(d.m==='move'&&d.moved)clashDirty=true;
  if(d.m==='pan'){svg.style.cursor=tool==='pan'?'grab':(tool==='select'?'default':'crosshair');
    /* a tap on empty plan (finger barely moved) clears the selection, as a click does on desktop */
    if(tool==='select'&&!multiMode&&!lpFired&&Math.hypot(ev.clientX-d.sx,ev.clientY-d.sy)<8){if(sel.size||pinSel){sel.clear();pinSel=null;render();renderInspector()}
      /* phones: a tap on the plan also puts any open sheet away (Details, Library, Draw, More) */if(PHONE()){if(P.insp||P.lib){P.insp=false;P.lib=false;savePrefs();applyDrawers()}if(msheetKind)msheet(null);mbarSync()}}
    return}
  if(d.m==='under'){markDirty();return}
  if(d.m==='paved'){if(d.moved&&tool==='paved'&&polyPts&&polyPts.length===1&&Math.abs(d.b[0]-d.a[0])>=100&&Math.abs(d.b[1]-d.a[1])>=100)pvRect(d.a,d.b);else drawOverlay();return}
  if(d.m==='sec'){markDirty();if(is3D)sectionApply();render();renderInspector();return}
  if(d.m==='pin'){markDirty();render();return}
  /* Alt-click on a point (no drag) removes it */
  if(d.m==='vertex'&&d.alt&&!d.moved){const o=d.o,i=d.i,min=(o.t==='room'||o.closed)?3:2;if(o.pts.length<=min){toast(`A ${o.t==='room'?'room':'line'} needs at least ${min} points`);render();return}
    o.pts.splice(i,1);if(Array.isArray(o.bulge)){o.bulge.splice(i,1);if(i>0)o.bulge[i-1]=0}markDirty();clashDirty=true;render();renderInspector();return}
  if(d.m==='arr'){/* a row of car park lots leaves out the ones that stand on something (492-lots.js) */const LC=d.moved?lotClear(arrCopies(d).flat()):{keep:d.gh.objs,lost:[]};if(LC.keep.length)addObjs(LC.keep,null);if(d.moved)toast(`Placed ${LC.lost.length?LC.keep.length:arrCopies(d).length} × ${placeLib?placeLib.name:'item'}${LC.lost.length?'. '+lotSay(LC.lost):''}`);drawOverlay();updateHint();return}
  if(d.m==='walkpick'){const dx=d.b[0]-d.a[0],dy=d.b[1]-d.a[1];const yaw=Math.hypot(dx,dy)>150?Math.atan2(-dx,-dy):0;walkPickEnd();updateHint();render();walkStart({pos:d.a,yaw,see:Math.hypot(dx,dy)<=150});return}
  if(d.m==='detbox'){const x0=Math.min(d.a[0],d.b[0]),x1=Math.max(d.a[0],d.b[0]),y0=Math.min(d.a[1],d.b[1]),y1=Math.max(d.a[1],d.b[1]);
    if((x1-x0)*V.k<20||(y1-y0)*V.k<20){toast('Drag a larger box, or press Enter for the whole sheet');render();return}
    runDetect({x0,y0,x1,y1});return}
  if(d.m==='rect'){
    if(suOn()&&(tool==='room'||tool==='shape-rect')&&Math.hypot(d.b[0]-d.a[0],d.b[1]-d.a[1])*V.k<6){SU.rect={a:d.a,b:d.a};SU.typed='';updateHint();render();return}
    rectFinish(d.a,d.b);return}
  if(d.m==='measure'){if(Math.hypot(d.b[0]-d.a[0],d.b[1]-d.a[1])>10)addObjs([{id:uid(),t:'dim',a:d.a,b:d.b,gid:null}],false);else render();return}
  if(d.m==='section'){if(Math.hypot(d.b[0]-d.a[0],d.b[1]-d.a[1])>200){const w=secPlace(d.a,d.b);setTool('select');renderInspector();toast(w==='B'?'Section B set: the drawing sheets cut B-B here. The 3D slice stays on section A':'Section line set — open the 3D view to see the slice');if(is3D)sectionApply();sectionBar()}render();return}
  SUREST(d)});
function rectFinish(a,b){{const d={a,b};
    const x0=Math.min(d.a[0],d.b[0]),x1=Math.max(d.a[0],d.b[0]),y0=Math.min(d.a[1],d.b[1]),y1=Math.max(d.a[1],d.b[1]);
    if((x1-x0)<100||(y1-y0)<100){render();return}
    if(tool==='room'){const n=S.objs.filter(o=>o.t==='room').length+1;addObjs([wtNew({id:uid(),t:'room',name:'Room '+n,pts:rectP(x0,y0,x1,y1),gid:null})],true);showTab('sel');return}
    else{const kind=tool.slice(6);const o={id:uid(),t:'item',code:'CUSTOM',name:kind==='round'?'Custom round':(kind==='L'?'Custom L-shape':'Custom rectangle'),cat:'Custom',shape:kind,w:x1-x0,d:y1-y0,h:750,a:Math.round(Math.min(x1-x0,y1-y0)/2),seats:0,cf:0,cb:0,nests:false,rate:null,pts:null,x:(x0+x1)/2,y:(y0+y1)/2,r:0,gid:null,label:''};addObjs([o],true)}
    setTool('select');showTab('sel');return;
  }}
/* the rest of the pointer-up cases, split out so the rectangle can also be finished by a second click */
function SUREST(d){
  if(d.m==='vertex'&&d.moved&&d.old&&!d.o.site){followWall(d.o,d.old,d.conf?x=>x.tp===d.o.id:null);if(d.conf)schedule3D();render()}
  /* doors and windows go with the bow of their wall */if(d.m==='bulge'&&d.o.pts&&!d.o.site){followWall(d.o,d.o.pts,null,d.ob);render()}
  if(d.m==='size'){if(d.moved){markDirty();clashDirty=true;schedule3D&&schedule3D()}render();renderInspector();return}
  if(d.m==='vertex'||d.m==='bulge'){markDirty();renderInspector();if(d.moved&&d.o&&isBnd(d.o)&&plotKnot(d.o.pts))toast('Two sides of the site boundary cross each other, so its area is wrong. Drag the corner back, or press Undo.');return}
  if(d.m==='marq'){/* a press on a locked wall, or a drag begun on a locked room, that picked nothing up: say why */if(d.lk&&!sel.size&&(d.lk!=='room'||Math.hypot(d.b[0]-d.a[0],d.b[1]-d.a[1])*V.k>8))lockMsg();renderInspector();render();return}
  if(d.m==='rot'){if(d.moved){clashDirty=true;markDirty();rotLast={ids:d.ids,sel:[...sel],orig:d.orig.map(([o,c])=>[o,c]),cx:d.cx,cy:d.cy,deg:d.deg,sig:rotSig(d.ids)};if(is3D)build3D()}render();renderInspector();updateHint();if(d.moved)rotChipShow();return}
  if(d.m==='move'){if(d.moved){markDirty();clashDirty=true;if(d.held)lockMsg()}else if(d.one)sel=new Set(d.one.filter(byId));render();renderInspector();return}
}
svg.addEventListener('pointercancel',ev=>{clearTimeout(lpTimer);pointers.delete(ev.pointerId);if(drag&&drag.holdId===ev.pointerId){drag.axisHold=false;drag.holdId=null;return}pinch=null;if(drag&&drag.m==='swall')swCancel(drag);drag=null;render()});
svg.addEventListener('contextmenu',e=>{e.preventDefault();if(WALK.on||/* a finger held still on its way to a tap */tapWait||tool==='place'||polyPts||calib||detBox||walkPick)return;showCtx(e)});
function ctxItems(){/* the building's front (498-front-press.js) */if(FNT.at!==undefined)return frontItems(FNT.at);const it=ctxItems0();if(!suOn()||secSel)return it;const l=selList();const add=[];
  if(l.length===1&&(l[0].t==='room'||l[0].t==='wall'))add.push(['su-offset','Offset…']);
  if(l.length&&!l.some(o=>o.cmp))add.push(['su-comp','Make component…']);if(l.some(o=>o.cmp))add.push(['su-cedit','Edit component'],['su-cuniq','Make unique'],['su-cexp','Explode component']);
  if(l.length){add.push(['su-zsel','Zoom selection'],['su-flipx','Flip along red (x)'],['su-flipy','Flip along green (y)'],['su-hide','Hide'],['su-iso','Hide everything else'])}else add.push(['su-zwin','Zoom window'],['su-prev','Previous view'],['su-scene','Add scene']);if(!l.length&&S.guides&&S.guides.length)add.push(['su-guidesx','Delete guides']);
  if(SU.hidden.size)add.push(['su-unhide',`Unhide all (${SU.hidden.size})`]);it.forEach(r=>{if(r[0]==='group')r[1]='Make group'});const di=it.findIndex(r=>r[0]==='del');if(di<0)return it.concat(add);return it.slice(0,di).concat(add,it.slice(di))}
function ctxItems0(){
  let items=[];
  if(secSel==='b'&&secB())return[['grp','Section B'],['secbflip','Flip side'],['secbdel','Delete section B','danger']];
  if(secSel===true&&S.section){return [['grp','Section cut'],['sectoggle',S.section.on?'Turn off slice':'Turn on slice'],['secflip','Flip side'],['secdel','Delete section','danger']];}
  const l=selList();
  if(!l.length){if(clip&&clip.length)items.push(['paste','Paste here']);items.push(['selall','Select all furniture'],['axes',P.axes===false?'Show axes':'Hide axes']);if(TOUCH)items.push(['multi',multiMode?'Stop selecting several':'Select several…'],['snap',P.snap?'Snap to grid: on':'Snap to grid: off']);return items;}
  const exits=l.filter(x=>isOpening(x)||isCore(x));
  if(exits.length){const allEx=exits.every(x=>x.exit);items.push(['exit',(allEx?'Unmark':'Mark')+' as exit'+(exits.length>1?'s':'')]);}
  if(l.length===1&&l[0].t==='room')items.push(['rename','Rename room']);
  items.push(['rotcw','Rotate 90° ⟳'],['rotccw','Rotate 90° ⟲'],['dup','Duplicate'],['copy','Copy']);
  if(l.some(o=>isDoorItem(o)&&canFlip(o)))items.push(['hinge',l.some(o=>isDoorItem(o)&&canFlip(o)&&!doorLeaf(o))?'Flip door hinge':'Door leaves to the other side']);
  if(l.length>1&&!l.every(o=>o.gid&&o.gid===l[0].gid))items.push(['group','Group']);if(l.some(o=>o.gid))items.push(['ungroup','Ungroup']);items.push(...homeMenu(l));
  if(TOUCH)items.push(['multi',multiMode?'Stop selecting several':'Select several…'],['props','Details…']);
  if(l.some(x=>x.col||x.floorCol||x.wallCol||x.faces))items.push(['resetcol','Reset colour']);
  if(wtLoose(l).length)items.push(['walltype','Wall type…']);
  items.push(['del','Delete','danger']);
  return items;
}
function showMenu(cx,cy){ctxOpenedAt=performance.now();const m=$('#ctxmenu');const items=ctxItems();if(!items.length){m.hidden=true;return}
  m.innerHTML=items.map(it=>it[0]==='grp'?`<div class="grp">${it[1]}</div>`:`<button class="mi${it[2]?' '+it[2]:''}" type="button" data-cm="${it[0]}">${it[1]}</button>`).join('');
  m.hidden=false;const mw=m.offsetWidth||190,mh=m.offsetHeight||40;
  const reserve=TOUCH?(matchMedia('(max-width:820px), (pointer:coarse) and (max-height:500px)').matches?96:16):8;m.style.left=Math.min(cx,window.innerWidth-mw-8)+'px';m.style.top=Math.max(8,Math.min(cy,window.innerHeight-mh-reserve))+'px';}
function showCtx(e){
  const w=toWorld(e);lastW=w;wtCtx=e;
  if(secBHit(w,fs(10))){secSel='b';sel.clear();renderInspector();render();showMenu(e.clientX,e.clientY);return}
  if(S.section&&S.section.a&&segDist(w[0],w[1],S.section.a,S.section.b)<fs(10)){secSel=true;sel.clear();renderInspector();render();showMenu(e.clientX,e.clientY);return}
  const hitEl=e.target.closest('[data-id]');let o=hitEl?byId(hitEl.dataset.id):null;if(o&&fixed(o))o=null;
  secSel=false;if(o&&!sel.has(o.id))sel=new Set(groupOf(o).map(g=>g.id));
  renderInspector();render();showMenu(e.clientX,e.clientY);
}
function ctxFrom3D(e,o,ground){wtCtx=e;secSel=false;pinSel=null;if(ground)lastW=ground;
  if(o&&!fixed(o)){if(!sel.has(o.id))sel=new Set(groupOf(o).map(g=>g.id))}else sel.clear();
  renderInspector();sel3DApply();showMenu(e.clientX,e.clientY);
}
$('#ctxmenu').addEventListener('click',e=>{if(e.detail>0&&lastDownAt<ctxOpenedAt){e.stopImmediatePropagation();return}const b=e.target.closest('[data-cm]');if(!b)return;const a=b.dataset.cm;$('#ctxmenu').hidden=true;
  if(a==='sectoggle'){if(S.section){checkpoint();S.section.on=!S.section.on;markDirty();if(is3D){sectionApply();sectionBar()}render()}return}
  if(a==='secflip'){if(S.section){checkpoint();S.section.flip=!S.section.flip;markDirty();if(is3D)sectionApply();render()}return}
  if(a==='secdel'){secDelete('a');return}if(a==='secbdel'){secDelete('b');return}if(a==='secbflip'){secBFlip();return}
  if(a==='paste'){pasteClip(true);return}
  if(a==='selall'){setSel(S.objs.filter(o=>!isWallish(o)&&visible(o)&&pickable(o)).map(o=>o.id));return}
  const l=selList();if(!l.length)return;
  if(a==='exit'){checkpoint();const ex=l.filter(x=>isOpening(x)||isCore(x)),all=ex.every(x=>x.exit);ex.forEach(x=>x.exit=!all);markDirty();render();renderInspector();if(EG.on)egressRun(true);if(!$('#p-fire').hidden)renderFire();toast(all?'Exit cleared':'Marked as exit')}
  else if(a==='rename'){const o=l[0];if(o.t==='room')renameRoom(o);else if(o.t==='item')renameItem(o)}
  else if(a==='rotcw')rotateSel(90);
  else if(a==='rotccw')rotateSel(-90);
  else if(a==='dup')duplicateSel();
  else if(a==='copy')copySel();
  else if(a==='walltype')wtShow(wtCtx);
  else if(a==='resetcol'){checkpoint();l.forEach(o=>{delete o.col;delete o.floorCol;delete o.wallCol;delete o.faces});markDirty();clashDirty=true;render();if(is3D)build3D();renderInspector();toast('Colour reset')}
  else if(a==='del')delTold();
  else if(a==='hinge')applyDoorFlip(false);
  else if(a==='group')groupSel();
  else if(a==='ungroup')ungroupSel();
  else if(a==='props')showTab('sel',true);
});
$('#ctxmenu').addEventListener('click',e=>{if(e.detail>0&&lastDownAt<ctxOpenedAt){e.stopImmediatePropagation();return}const b=e.target.closest('[data-cm]');if(!b)return;const a=b.dataset.cm;
  if(a==='multi')setMulti(!multiMode);
  else if(a==='snap'){P.snap=!P.snap;savePrefs();toast(P.snap?'Snap to grid on':'Snap to grid off');render()}else if(a==='axes')axesShow(P.axes===false)});
/* the red, green and blue axes can be put away (Jeff, 9 Dec 2026): right-click the empty plan, or Search "axes". Kept with the other preferences */
function axesShow(on){P.axes=!!on;savePrefs();render();try{if(is3D&&T3)build3D()}catch(e){}toast(on?'Axes shown':'Axes hidden. Right-click the plan, or search "axes", to show them again.')}
$('#multibar')&&$('#multibar').addEventListener('click',e=>{if(e.target.closest('#multi-done'))setMulti(false)});
document.addEventListener('pointerdown',e=>{if(!$('#ctxmenu').hidden&&!e.target.closest('#ctxmenu'))$('#ctxmenu').hidden=true},true);
svg.addEventListener('dblclick',ev=>{if(!polyPts)return;
  if(polyTool()){if(polyPts.length>=2)finishPoly(false)}
  else if(polyPts.length>=3){polyPts.pop();finishPoly(true)}});
svg.addEventListener('wheel',ev=>{ev.preventDefault();const r=svg.getBoundingClientRect();const f=Math.exp(-(ev.deltaMode===1?ev.deltaY*16:ev.deltaY)*0.0015);zoomAt(f,ev.clientX-r.left,ev.clientY-r.top)},{passive:false});
let polyGuide='';
function nextPolyPt(w,alt){
  if(alt===undefined)alt=altDown;
  /* straight walls, roads and fences snap to horizontal/vertical only when within ~2° of it, so they still run free at any angle.
     Hold Ctrl (or Alt) to adjust completely freely; hold Shift to force the nearest axis. */
  const free=alt||ctrlDown;let res=null;
  if(polyPts&&polyPts.length&&tool!=='spline'&&!siteCurve()){const l=polyPts[polyPts.length-1],dx=w[0]-l[0],dy=w[1]-l[1],L=Math.hypot(dx,dy);
    let lock=false;
    if(L>1&&!free){if(shiftDown)lock=true;else if(P.ortho){const tol=Math.tan(2*Math.PI/180);if(Math.abs(dy)/Math.max(1,Math.abs(dx))<tol||Math.abs(dx)/Math.max(1,Math.abs(dy))<tol)lock=true}}
    if(lock){const hz=Math.abs(dx)>=Math.abs(dy);const s=pointSnap(hz?[w[0],l[1]]:[l[0],w[1]],{axis:hz?'x':'y',alt});polyGuide=s.g;res=hz?[s.p[0],l[1]]:[l[0],s.p[1]]}}
  if(!res){const s=pointSnap(w,{alt});polyGuide=s.g;res=s.p}
  if(polyPts&&polyPts.length){const l=polyPts[polyPts.length-1],dx=res[0]-l[0],dy=res[1]-l[1];if(Math.hypot(dx,dy)>1){let a=Math.atan2(-dy,dx)*180/Math.PI;drawAngle=((a%360)+360)%360;drawAngleShow=true}else drawAngleShow=false}
  else drawAngleShow=false;
  return res;
}
function typedPoint(){
  const L=mmOf(typed);if(!(L>0)||!polyPts||!polyPts.length)return null;
  const l=polyPts[polyPts.length-1];const p=nextPolyPt(lastW);let dx=p[0]-l[0],dy=p[1]-l[1];const m=Math.hypot(dx,dy);if(m<1){dx=1;dy=0}else{dx/=m;dy/=m}
  return[Math.round(l[0]+dx*L),Math.round(l[1]+dy*L)];
}
function finishPoly(closed){
  if(polyTool()){
    /* walls: open runs finish on Enter, double-click or right-click; clicking the first corner closes the loop and makes a room inside */
    const pts=(polyPts||[]).filter((p,i,a)=>i===0||Math.hypot(p[0]-a[i-1][0],p[1]-a[i-1][1])>1);polyPts=null;typed='';
    if(pts.length<2){updateHint();render();return}
    if(tool==='path'||tool==='paved'){if(tool==='paved'&&pts.length<3){polyPts=pts;updateHint();render();toast('A paved area needs at least three corners');return}
      const o=pvNew(tool,pts,closed&&pts.length>=3,{spline:siteCurve()||undefined});addObjs([o],false);setTool('select');sel=new Set([o.id]);showTab('sel');updateHint();render();renderInspector();if(is3D)build3D();if(!LY('site'))toast(pvName(o)+' is on the Site tag, which is hidden');return}
    if(tool==='road'||tool==='fence'){const site=tool,o={id:uid(),t:'wall',site,spline:siteCurve()||undefined,pts,closed:!!(closed&&pts.length>=3),th:site==='road'?(+P.roadW||6000):150,gid:null};if(site==='fence')o.h=+P.fenceH||2400;
      addObjs([o],false);setTool('select');sel=new Set([o.id]);showTab('sel');updateHint();render();renderInspector();if(is3D)build3D();fenceClosed(o);
      if(S.bld&&S.bld.levels.indexOf(bldLevel(S))!==groundI(S.bld))toast(`${site==='road'?'Road':'Fence'} saved to the ground floor: the site shows on ${levelNames(S.bld)[S.bld.levels[groundI(S.bld)].id]} only`);return}
    if(tool==='carp'){/* the tool stays on for the next run, as Walls does */const out=carpMake(closed&&pts.length>=3?pts.concat([pts[0]]):pts);if(out.length){addObjs(out,false);sel=new Set(out.map(o=>o.id));if(!LY('carp'))toast('Carpentry is on the Carpentry tag (currently hidden)')}/* X turned this one run over; the next goes on the room side again */carpSide=1;updateHint();render();renderInspector();if(is3D)build3D();return}
    if(tool==='beam'){beamFinish(pts);return}
    if(tool==='trunk'){/* one run per straight piece, and the tool stays on for the next line, as Walls and Carpentry do (owner, 18 Dec 2026) */const out=svcJoinTurn(svcMake(pts));/* a new drainage pipe falls 1:60 toward its last point, each piece carrying on from the one before (owner, 20 Dec 2026: the shallowest fall SVC-D18 allows) */svcFallNew(out);svcJoinSaid(svcJoinLevel(out));if(out.length){addObjs(out,false);sel=new Set(out.map(o=>o.id));svcHiddenNote(out[0]);/* One zone: the new pieces' crossings offset at once */svcOffsetAfterDraw(out.map(o=>o.id))}updateHint();render();renderInspector();if(is3D)build3D();return}
    const out=[wtNew({id:uid(),t:'wall',pts,closed:!!(closed&&pts.length>=3),th:newWallTh(),gid:null})];
    if(tool==='spline')out[0].spline=true;
    if(closed&&pts.length>=3){const n=S.objs.filter(o=>o.t==='room').length+1;out.push({id:uid(),t:'room',name:'Room '+n,pts:insetPoly(pts,newWallTh()/2),nowall:true,link:out[0].id,gid:null})}
    addObjs(out,false);sel=new Set([out[0].id]);updateHint();render();renderInspector();return}
  if(!polyPts||polyPts.length<3){toast('A shape needs at least three corners');return}
  const pts=polyPts;polyPts=null;
  {const b=bboxPts(pts),cx=(b.x0+b.x1)/2,cy=(b.y0+b.y1)/2;addObjs([{id:uid(),t:'item',code:'CUSTOM',name:'Custom polygon',cat:'Custom',shape:'poly',w:b.x1-b.x0,d:b.y1-b.y0,h:750,a:0,seats:0,cf:0,cb:0,nests:false,rate:null,pts:pts.map(p=>[p[0]-cx,p[1]-cy]),x:cx,y:cy,r:0,gid:null,label:''}],true)}
  setTool('select');showTab('sel');
}
function liveSVG(){
  let s='';
  if(drag&&drag.m==='rect'){const x0=Math.min(drag.a[0],drag.b[0]),y0=Math.min(drag.a[1],drag.b[1]),w=Math.abs(drag.b[0]-drag.a[0]),h=Math.abs(drag.b[1]-drag.a[1]);
    if(tool==='shape-round')s+=`<ellipse class="draw" cx="${x0+w/2}" cy="${y0+h/2}" rx="${w/2}" ry="${h/2}"/>`;else s+=`<rect class="draw" x="${x0}" y="${y0}" width="${w}" height="${h}"/>`;
    s+=dimSVG([x0,y0+h],[x0+w,y0+h])+dimSVG([x0+w,y0],[x0+w,y0+h])}
  if(drag&&drag.m==='measure')s+=dimSVG(drag.a,drag.b);
  if(drag&&drag.m==='section')s+=`<line class="sec-line" x1="${drag.a[0]}" y1="${drag.a[1]}" x2="${drag.b[0]}" y2="${drag.b[1]}"/>`;
  if(drag&&drag.m==='marq'){const x0=Math.min(drag.a[0],drag.b[0]),y0=Math.min(drag.a[1],drag.b[1]);s+=`<rect class="marq${drag.b[0]<drag.a[0]?' cross':''}" x="${x0}" y="${y0}" width="${Math.abs(drag.b[0]-drag.a[0])}" height="${Math.abs(drag.b[1]-drag.a[1])}"/>`}
  if(drag&&drag.m==='paved'&&drag.moved){const x0=Math.min(drag.a[0],drag.b[0]),y0=Math.min(drag.a[1],drag.b[1]),x1=Math.max(drag.a[0],drag.b[0]),y1=Math.max(drag.a[1],drag.b[1]);return s+pvGhost(rectP(x0,y0,x1,y1))+`<rect class="draw" x="${x0}" y="${y0}" width="${x1-x0}" height="${y1-y0}"/>`+dimSVG([x0,y1],[x1,y1])+dimSVG([x1,y0],[x1,y1])}
  if(polyPts&&polyPts.length){const nx=typedPoint()||nextPolyPt(lastW);const all=polyPts.concat([nx]);
    if(tool==='path'||tool==='paved')s+=pvGhost(all);
    if(tool==='carp')s+=carpGhost(all);
    if(tool==='trunk')s+=svcGhost(all);
    if(tool==='beam')s+=beamGhost(all);
    if(tool==='poly')s+=`<path class="wall-ghost" d="M${all.map(p=>p[0]+' '+p[1]).join('L')}" stroke-width="${newWallTh()}"/>`;
    if(tool==='road'||tool==='fence'){const gp=siteCurve()&&all.length>=3?splinePts(all,false):all;s+=`<path class="${tool==='road'?'road-ghost':'fence-ghost'}" d="M${gp.map(p=>p[0]+' '+p[1]).join('L')}" stroke-width="${tool==='road'?(+P.roadW||6000):fs(3)}"/>`}
    if(tool==='spline'){const cl=all.length>=4&&hoverSnap&&Math.hypot(all[0][0]-all.at(-1)[0],all[0][1]-all.at(-1)[1])*V.k<12;const q=splinePts(cl?all.slice(0,-1):all,cl);s+=`<path class="wall-ghost" d="M${q.map(p=>p[0]+' '+p[1]).join('L')}${cl?'Z':''}" stroke-width="${newWallTh()}"/>`}
    s+=`<path class="draw" style="fill-opacity:${polyTool()?0:.05}${tool==='spline'?';stroke-dasharray:4 4;opacity:.6':''}" d="M${all.map(p=>p[0]+' '+p[1]).join('L')}"/>`;polyPts.forEach((p,i)=>s+=`<circle class="drawpt" cx="${p[0]}" cy="${p[1]}" r="${fs(i===0?6:4)}"/>`);s+=dimSVG(polyPts[polyPts.length-1],nx)+polyGuide;
    if(drawAngleShow&&![0,90,180,270,360].some(x=>Math.abs(drawAngle-x)<0.4)){const mid=[(polyPts[polyPts.length-1][0]+nx[0])/2,(polyPts[polyPts.length-1][1]+nx[1])/2];s+=`<text class="draw-ang" x="${mid[0]}" y="${mid[1]+fs(22)}" font-size="${fs(12)}" text-anchor="middle">${drawAngle.toFixed(1)}°</text>`}}
  else if(hoverSnap&&!drag)s+=hoverSnap.g+`<path class="draw" d="M${hoverSnap.p[0]-fs(7)} ${hoverSnap.p[1]}H${hoverSnap.p[0]+fs(7)}M${hoverSnap.p[0]} ${hoverSnap.p[1]-fs(7)}V${hoverSnap.p[1]+fs(7)}"/>`;
  if(walkPick){const a=drag&&drag.m==='walkpick'?drag.a:hoverWalk;if(a){let ang=-Math.PI/2;if(drag&&drag.m==='walkpick'&&Math.hypot(drag.b[0]-a[0],drag.b[1]-a[1])>150)ang=Math.atan2(drag.b[1]-a[1],drag.b[0]-a[0]);s+=walkerSVG(a,ang)}}
  if(drag&&drag.m==='detbox'){const x0=Math.min(drag.a[0],drag.b[0]),y0=Math.min(drag.a[1],drag.b[1]);s+=`<rect class="marq" x="${x0}" y="${y0}" width="${Math.abs(drag.b[0]-drag.a[0])}" height="${Math.abs(drag.b[1]-drag.a[1])}"/>`}
  if(drag&&drag.m==='arr'){const cs=drag.moved?arrCopies(drag):[drag.gh.objs];cs.forEach(l=>l.forEach(o=>{s+=`<g class="it ghost ${catCls(o.cat)}" transform="translate(${o.x} ${o.y}) rotate(${o.r})${o.flip?' scale(-1 1)':''}" style="pointer-events:none">${shapeSVG(o)}</g>`}));
    if(drag.moved){const[pw,pd]=arrPitch(drag.gh),nx=new Set(cs.map(l=>l[0].x)).size,ny=new Set(cs.map(l=>l[0].y)).size;s+=`<text class="arr-lbl" x="${drag.b[0]}" y="${drag.b[1]-fs(14)}" font-size="${fs(13)}" text-anchor="middle">${nx} × ${ny} = ${cs.length}</text>`}}
  /* the preview of what will be placed follows a mouse; with a finger or the Pencil it shows only while touching, or it stays behind beside the item just placed like a second one (iPad, 27 Nov 2026) */
  if(tool==='place'&&placeLib&&!drag&&(LAST_PTR==='mouse'||(typeof pointers!=='undefined'&&pointers.size>0))){const gh=ghostAt(lastW);gh.objs.forEach(o=>{s+=`<g class="it ghost ${catCls(o.cat)}" transform="translate(${o.x} ${o.y}) rotate(${o.r})${o.flip?' scale(-1 1)':''}" style="pointer-events:none">${shapeSVG(o)}</g>`;if(LY('zones'))zoneLocal(o).forEach(p=>s+=`<path class="zone" transform="translate(${o.x} ${o.y}) rotate(${o.r})" d="M${p.map(q=>q[0]+' '+q[1]).join('L')}Z" style="pointer-events:none"/>`)});s+=gh.g}
  if(calib){calib.forEach(p=>s+=`<circle class="calpt" cx="${p[0]}" cy="${p[1]}" r="${fs(5)}"/>`);if(calib.length===2)s+=`<line class="calln" x1="${calib[0][0]}" y1="${calib[0][1]}" x2="${calib[1][0]}" y2="${calib[1][1]}"/>`}
  return s;
}

