/* ================= keyboard ================= */
/* A click outside a dialog. One rule for every dialog, decided by what is in it (Jeff, 15 Nov 2026): if the dialog has anything to fill in or tick,
   a stray click beside it must not throw that work away, so it closes only on its X or Esc. A dialog that is only read (Shortcuts, the User guide, Recent messages)
   closes on a click outside. The dialog element itself is the backdrop, so a click whose target is the dialog is a click outside its card. */
const DLG_FIELDS='input:not([type=hidden]):not([type=file]),textarea,select,[contenteditable="true"]';
/* a dialog can also say so itself (data-keep), for the ones that are work surfaces even on a page with no field showing, such as the Programme's result page */
const dlgBusy=m=>m.dataset.keep!=null||[...m.querySelectorAll(DLG_FIELDS)].some(f=>!f.closest('[hidden]')&&f.getClientRects().length>0);
document.addEventListener('click',e=>{const m=e.target;if(!m||!m.matches||!m.matches('[role=dialog]')||m.id==='ai-panel'||m.id==='cmdk'||m.hidden)return;e.stopPropagation();if(dlgBusy(m)){e.preventDefault();return}m.hidden=true;if(m.id==='campus-modal')CAMP.adding=false},true);
/* is a dialog in front? Every one is a .keys-modal or says aria-modal, so a new one is covered by itself (26 Dec 2026: with the brief open, Delete took a room off the plan behind it). Search and the AI assistant have rules of their own below */
const dlgFront=()=>[...document.querySelectorAll('.keys-modal:not([hidden]),[aria-modal="true"]:not([hidden])')].find(m=>m.id!=='cmdk'&&m.id!=='ai-panel'&&m.getClientRects().length>0);
/* a control the keyboard has walked to (not one just clicked with the mouse): Space presses it */
let kbHit=null;/* the browser calls a clicked button :focus-visible as soon as any key goes down, so the one clicked is kept until the focus moves on */document.addEventListener('pointerdown',e=>{const b=e.target.closest&&e.target.closest('button,a,summary,[role=button]');if(b)kbHit=b},true);document.addEventListener('focusin',e=>{if(e.target!==kbHit)kbHit=null},true);
const kbCtl=t=>!!(t&&t.matches&&t!==kbHit&&t.matches('button:focus-visible,a:focus-visible,summary:focus-visible,[role=button]:focus-visible'));
document.addEventListener('keydown',e=>{
  const tag=(e.target.tagName||'').toLowerCase();const typing=tag==='input'||tag==='textarea'||tag==='select'||e.target.isContentEditable;
  const mod=e.ctrlKey||e.metaKey;const k=e.key.toLowerCase();
  /* Esc closes the dialog in front, from anywhere including inside one of its fields, and before it closes the AI panel behind it */
  if(e.key==='Escape'&&!($('#cmdk')&&!$('#cmdk').hidden)){const m=['kit-modal','d3-ask','tut-menu','su-mats','su-outliner','su-modal','cf-modal','axes-modal','tpl-modal','campus-modal','prog-modal','arch-modal','sheets-modal','keys-modal','snap-modal','plans-modal','guide-modal','mig-modal'].map(i=>document.getElementById(i)).find(x=>x&&!x.hidden);if(m){if(m.id==='su-modal')suSheetShut(m);if(m.id==='kit-modal')KITX.kskClose();if(m.id==='d3-ask')d3Done(false);m.hidden=true;if(m.id==='campus-modal')CAMP.adding=false;e.preventDefault();return}
    /* any other dialog knows how to close itself; its own Esc only hears the key while the focus is inside it */const f=dlgFront();if(f&&!f.contains(e.target)){f.dispatchEvent(new KeyboardEvent('keydown',{key:'Escape'}));e.preventDefault();return}}
  /* a dialog is in front: the plan behind it takes no keys (Delete used to remove the selection). Esc still closes the dialog, ? still toggles Shortcuts, and typing in the dialog's own fields is left alone */
  if(e.key!=='Escape'&&e.key!=='?'&&e.key!=='Tab'&&!(mod&&k==='s')&&dlgFront()){if(!typing&&!e.target.closest('#campus-map')&&!(mod&&k==='c'&&String(getSelection()))&&(e.key==='Delete'||e.key==='Backspace'||mod))e.preventDefault();return}
  if(mod&&k==='s'){e.preventDefault();savePrefs();savePlan(e.shiftKey);return}
  if(mod&&k==='o'){e.preventDefault();openPlan();return}
  if(mod&&k==='k'){e.preventDefault();cmdkOpen();return}
  /* Tab flips 2D and 3D from anywhere except form fields, including straight after Q put the cursor in the library search */
  /* Tab switches 2D and 3D while you work on the plan with a pointer. It must also move focus for people who use the keyboard (audit B6: no button, menu or
     dialog could be reached). So: Shift+Tab and F6 always belong to the keyboard, and from then on (until the pointer is used again) Tab moves focus; inside a
     menu, a dialog or the tutorial card Tab always moves focus */
  if(e.key==='F6'){e.preventDefault();KBNAV=true;const f=$('#pname');if(f)f.focus();return}
  /* Option+Tab is Safari's key for moving to every control (plain Tab reaches text boxes only there): it always moves the focus and never switches the view */
  if(e.key==='Tab'&&!mod&&e.altKey){KBNAV=true;return}
  if(e.key==='Tab'&&!mod){const t=e.target,layer=t.closest&&t.closest('[role=dialog],.pop,.keys-modal,#tut,#cmdk'),canvas=t===document.body||t.id==='main'||t.id==='plan'||(/* moving by keyboard, Tab goes on from the Library search like any other box */t.id==='lib-q'&&!KBNAV);
    if(!e.shiftKey&&!layer&&(canvas||(!KBNAV&&!typing))){e.preventDefault();if(typing)t.blur();if(WALK.on)return;if(bldView){setView('2d');return}set3D(!is3D);return}
    KBNAV=true;return}
  /* Esc in a Details or Notes field leaves the field; the next Esc carries on out (deselect, close) */
  /* Esc closes the command search wherever the focus is; other keys do nothing behind it */
  if(axesPick&&e.key==='Escape'){axesPick=false;e.preventDefault();toast('Design axes: cancelled');return}
  if($('#cmdk')&&!$('#cmdk').hidden){if(e.key==='Escape'){e.preventDefault();cmdkClose()}return}
  /* Esc closes the AI panel even while typing in it */
  if(e.key==='Escape'&&$('#ai-panel')&&!$('#ai-panel').hidden){/* closing the panel never stops the AI: only the Stop button does. It carries on and the preview bar appears when it is done */aiClose();return}
  if(typing&&e.key==='Escape'&&!e.target.closest('.modal,#ctxmenu')&&e.target.id!=='lib-q'){e.target.blur();return}
  if(typing)return;
  if(!WALK.on&&SU&&suKey(e,k,mod))return;
  if(e.key==='?'){e.preventDefault();openKeys();return}
  if(!$('#keys-modal').hidden&&e.key==='Escape'){$('#keys-modal').hidden=true;return}
  if($('#snap-modal')&&!$('#snap-modal').hidden&&e.key==='Escape'){$('#snap-modal').hidden=true;return}
  if(!$('#plans-modal').hidden&&e.key==='Escape'){$('#plans-modal').hidden=true;return}
  if($('#tpl-modal')&&!$('#tpl-modal').hidden&&e.key==='Escape'){$('#tpl-modal').hidden=true;return}
  if($('#prog-modal')&&!$('#prog-modal').hidden&&e.key==='Escape'){$('#prog-modal').hidden=true;return}
  if($('#tpl-modal')&&!$('#tpl-modal').hidden&&e.key==='Escape'){$('#tpl-modal').hidden=true;return}
  if($('#campus-modal')&&!$('#campus-modal').hidden&&e.key==='Escape'){$('#campus-modal').hidden=true;return}
  if(!$('#mig-modal').hidden){if(e.key==='Escape')$('#mig-modal').hidden=true;return}
  if(!$('#guide-modal').hidden){if(e.key==='Escape')$('#guide-modal').hidden=true;return}
  if(WALK.on){
    if(k==='escape'){e.preventDefault();walkStop();return}
    if(e.key==='PageUp'||e.key==='PageDown'){e.preventDefault();rideLift(e.key==='PageUp'?1:-1);return}
    if(k==='c'&&!mod){WALK.collide=!WALK.collide;if(WALK.collide){walkResolve(WALK.pos);/* solid again while out in the air: back on to the nearest floor (480-walk-edge.js) */walkOnFloor(WALK.pos)}walkHud();toast(WALK.collide?'Walls are solid':'Walking through walls');return}
    if(k===' '){e.preventDefault();if(WALK.z<=0)WALK.vz=3300;return}
    if(k==='e'&&!mod){e.preventDefault();walkInteract();return}
    if((e.key==='PageUp'||e.key==='PageDown')&&walkLiftAt(WALK.pos)){e.preventDefault();rideLift(e.key==='PageUp'?1:-1);return}
    if(k==='v'&&!mod){e.preventDefault();walkView();return}
    if(e.key==='+'||e.key==='='||e.key==='-'){e.preventDefault();walkZoom(e.key==='-'?1:-1);return}
    if(k==='1'&&!mod){e.preventDefault();setView('bld');return}
    if(k==='2'&&!mod){e.preventDefault();setView('2d');return}
    if(k==='3'&&!mod){e.preventDefault();walkStop();return}
    /* physical key positions, so an input method or Shift can never leave a key stuck down */
    const wk=walkKey(e);if(wk){WALK.keys.add(wk);e.preventDefault();return}
    if(!mod)return}
  if(e.key===' '&&kbCtl(e.target))return;
  if(e.key===' '&&!spaceDown){if(SU)SU.spaceUsed=false;spaceDown=true;svg.style.cursor='grab';e.preventDefault();return}
  if(mod){
    if(k==='z'&&!e.shiftKey){e.preventDefault();undo();return}
    if((k==='z'&&e.shiftKey)||k==='y'){e.preventDefault();redo();return}
    if(k==='c'){if(copySel())e.preventDefault();return}
    if(k==='x'){if(copySel()){e.preventDefault();deleteSel(true)}return}
    if(k==='v'){if(clip||store.get('osk-clip')){e.preventDefault();pasteClip(true)}return} /* furniture you copied here always wins; otherwise the paste event may carry a floor plan image */
    if(k==='d'){e.preventDefault();duplicateSel();return}
    if(k==='a'){e.preventDefault();setSel(S.objs.filter(o=>!isWallish(o)&&visible(o)&&pickable(o)).map(o=>o.id));return}
    if(k==='g'){e.preventDefault();e.shiftKey?ungroupSel():groupSel();return}
    return;
  }
  if(rotLast&&!mod&&!polyPts&&rotTypedOK()){
    if(/^[0-9.]$/.test(e.key)||(e.key==='-'&&!rotTyped)){rotTyped+=e.key;updateHint();e.preventDefault();return}
    if(e.key==='Backspace'&&rotTyped){rotTyped=rotTyped.slice(0,-1);updateHint();e.preventDefault();return}
    if(e.key==='Enter'&&rotTyped){e.preventDefault();rotApplyTyped();return}
    if(e.key==='Escape'&&rotTyped){rotTyped='';updateHint();e.preventDefault();return}}
  if((tool==='road'||tool==='fence'||tool==='path')&&(e.key==='c'||e.key==='C')&&!e.ctrlKey&&!e.metaKey){e.preventDefault();if(tool==='road')P.roadCurve=!P.roadCurve;else if(tool==='path')P.pathCurve=!P.pathCurve;else P.fenceCurve=!P.fenceCurve;savePrefs();updateHint();drawOverlay();toast(siteCurve()?'Curved: the line bends smoothly through your points':'Straight: any angle · hold Shift to square up');return}
  if((polyTool()||tool==='shape-poly')&&polyPts&&polyPts.length){
    if(/^[0-9.]$/.test(e.key)||pvComma(e.key)){typed+=e.key;updateHint();drawOverlay();e.preventDefault();return}
    if(e.key==='Backspace'){if(typed){typed=typed.slice(0,-1);updateHint();drawOverlay()}else lineBack();e.preventDefault();return}
    if(e.key==='Enter'){if(pvTyped()){if(is3D)drawD3Overlay();e.preventDefault();return}const p=typedPoint();if(p){polyPts.push(p);typed='';updateHint();drawOverlay();if(is3D)drawD3Overlay()}else if(typed){toast('Type a length, such as 3000 or 3m');typed='';updateHint();drawOverlay()}else{finishPoly(!polyTool());if(is3D)drawD3Overlay()}e.preventDefault();return}
    if(e.key==='Escape'&&polyTool()){escapeAction();e.preventDefault();return}
  }
  if(/^[0-9]$/.test(e.key)&&suMissed()){e.preventDefault();toast(SU_NONE);return}
  if(e.key==='1'&&!mod){e.preventDefault();setView('bld');return}
  if(e.key==='2'&&!mod){e.preventDefault();setView('2d');return}
  if(e.key==='3'&&!mod){e.preventDefault();setView('3d');return}
  if(detBox&&e.key==='Enter'){e.preventDefault();runDetect(null);return}
  if(e.key==='Escape'){escapeAction();return}
  if(e.key==='Delete'||e.key==='Backspace'){e.preventDefault();deleteAction();return}
  if(k==='x'&&carpFlipKey())return;
  if(k==='x'){if(tool==='place'&&placeLib&&/^door/.test(placeLib.shape)){if(e.shiftKey){placeRot=(placeRot+180)%360;if(canFlip(placeLib))placeFlip=!placeFlip}else if(canFlip(placeLib))placeFlip=!placeFlip;drawOverlay();return}if(applyDoorFlip(e.shiftKey))return}
  if(k==='r'){rotateSel(e.shiftKey?-90:90);return}
  if(k==='q'){openAddFurniture();return}
  if(k==='c'&&!mod&&!WALK.on){if(is3D)set3D(false);setRCP(!P.rcp);return}
  if((e.key==='PageUp'||e.key==='PageDown')&&!WALK.on){e.preventDefault();stepFloor(e.key==='PageUp'?1:-1);return}
  if(e.key.startsWith('Arrow')){e.preventDefault();/* with a line or another shape in hand, what was drawn before it is still selected: it stays where it is */if(polyPts&&polyPts.length||SU&&suBusy())return;const s=e.shiftKey?10:(P.snap?P.snapSize:10);nudge(e.key==='ArrowLeft'?-s:e.key==='ArrowRight'?s:0,e.key==='ArrowUp'?-s:e.key==='ArrowDown'?s:0);return}
  const tk={v:'select',h:'pan',d:'room',w:'poly',u:'spline',m:'measure',t:'text',p:'paint'};
  /* tool keys work in 3D too: a tool that only exists on the plan switches back to 2D as it does from the dock */
  if(is3D&&!['f','i','l','s','g'].includes(k)&&!tk[k])return;
  if(tk[k]){setTool(tk[k]);return}
  if(k==='s'){e.preventDefault();cmdkOpen();return}
  if(k==='g'){setTool('shape-'+shapeKind);return}
  if(k==='f'){if(is3D)frame3D('persp');else fit();return}
  if(k==='l'){$('#t-lib').click();return}
  if(k==='i'){$('#t-insp').click();return}
  if(e.key==='+'||e.key==='='){zoomAt(1.25,W/2,H/2);return}
  if(e.key==='-'){zoomAt(0.8,W/2,H/2);return}
});
/*@su-start*/
