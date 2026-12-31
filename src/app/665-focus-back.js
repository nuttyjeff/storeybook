/* ---------- the keyboard's place in Details, Floors and Schedule ----------
   These panels are drawn afresh after a change, and the control that had the focus went with the old drawing: the next digit typed switched to 3D and the next arrow moved the room (31 Dec 2026).
   What a key was used on, or where Tab was going, is noted here, and its twin in the new drawing takes the focus once, only if nothing else has it. After a press with the mouse nothing is noted, so the keys stay the plan's */
{const PAN='#p-sel,#p-bld,#p-sch',CTL='button,input,select,textarea,summary,a[href],[tabindex]';let want=null;
const sig=e=>[e.tagName,e.type||'',e.id,e.getAttribute('aria-label')||'',...Object.keys(e.dataset).sort().map(k=>k+'='+e.dataset[k])].join('|'),
  ctls=p=>[...p.querySelectorAll(CTL)].filter(e=>!e.disabled&&e.tabIndex>=0&&e.getClientRects().length),
  note=(p,e)=>{if(!e)return null;const L=ctls(p),s=sig(e);return{p,e,s,n:L.filter(x=>sig(x)===s).indexOf(e),i:L.indexOf(e),of:L.length}};
/* the page, or the work area, which takes the focus when nothing has it */const none=e=>!e||e===document.body||e.id==='main';
const back=()=>{const w=want;if(!w||w.e.isConnected||!none(document.activeElement)||!w.p.getClientRects().length)return;
  const L=ctls(w.p),e=L.filter(x=>sig(x)===w.s)[w.n]||(L.length===w.of&&L[w.i].tagName===w.e.tagName?L[w.i]:null);if(!e){want=null;return}
  want=Object.assign({},w,{e});e.focus({preventScroll:true});if(e.tagName==='INPUT'&&/^(text|number|search)$/.test(e.type))e.select()};
addEventListener('keydown',ev=>{const k=ev.key;if(/^(Shift|Control|Alt|Meta)$/.test(k))return;want=null;const t=ev.target,p=t instanceof Element&&t.closest(PAN);if(!p||!t.matches(CTL))return;
  if(k==='Tab'){const L=ctls(p);want=note(p,L[L.indexOf(t)+(ev.shiftKey?-1:1)])}
  else if(ev.ctrlKey||ev.metaKey||t.tagName!=='SELECT'&&/^Arrow/.test(k)){if(!t.matches('input,textarea')&&(KBNAV||kbCtl(t)))want=note(p,t)}
  else if(t.tagName==='SELECT'?k!=='Escape':t.tagName!=='INPUT'&&t.tagName!=='TEXTAREA'&&(k==='Enter'||k===' '))want=note(p,t)},true);
/* from one box straight to another by a press: the first box's change draws the panel again under the press */
addEventListener('pointerdown',ev=>{want=null;const t=ev.target,a=document.activeElement,p=t instanceof Element&&t.matches('input:not([type=checkbox]):not([type=radio])')&&t.closest(PAN);if(p&&a!==t&&a&&a.tagName==='INPUT'&&p.contains(a))want=note(p,t)},true);
/* the press became a scroll of the panel: it was going nowhere */addEventListener('pointercancel',()=>{want=null},true);
addEventListener('focusin',ev=>{if(want&&ev.target!==want.e&&!none(ev.target))want=null},true);
/* a box waits until the change has run its course: a panel is not drawn while one of its boxes has the focus */
const mo=new MutationObserver(()=>{if(want&&!want.e.isConnected){if(want.e.tagName==='INPUT')setTimeout(back,0);else back()}});document.querySelectorAll(PAN).forEach(p=>mo.observe(p,{childList:true,subtree:true}))}
