/* ================= ease of use: small fixes found by the ease-of-use suite (test/tools/ux-suite.mjs, 22 Dec 2026) ================= */
/* The AI preview bar stands at the top middle of the plan, and the comparison key ("vs before AI: added, changed, removed") and the messages at its foot. On a
   computer and an iPad the assistant's window opens over the plan, and it sat on the bar's Undo (1440 px), the key's end (iPad) and half of a message; the bar
   itself sat on the Details tabs of an iPad. Each of them now moves into the larger part of the plan that the window and Details leave free, and is made no wider
   than that part. On a phone the window is a sheet and is shut while a preview shows; there the key's end was under the AI bubble at the foot of the screen, so
   the key ends before the bubble. All go back to their own places when nothing is in the way. Written only when a value changes: the elements are watched.
   In 3D and Building the bar stands under the 3D bar (and the Sun bar, when that is short), or Perspective and Show could not be used while a preview waited; on a
   phone it is then as wide as the screen, so it is two lines and not four. */
function uxClear(){const vis=e=>!!e&&!e.hidden&&e.getClientRects().length>0,set=(e,k,v)=>{if(e.style[k]!==v)e.style[k]=v},over=(a,b)=>b.right>a.left&&b.left<a.right&&b.bottom>a.top&&b.top<a.bottom;
  const pw=$('#ai-panel'),pn=pw&&pw.querySelector('.ai-panel'),dot=$('#ai-dot'),ph=PHONE(),win=vis(pw)&&pn&&!ph?pn.getBoundingClientRect():null,I=$('#d-insp'),ins=!ph&&vis(I)?I.getBoundingClientRect():null;
  /* el: the bar, the key or a message; mid: true when its left is its middle (it is drawn shifted back by half its width) */
  const clear=(el,mid)=>{if(!el)return;set(el,'left','');set(el,'maxWidth','');if(!mid)set(el,'transform','');if(!vis(el)||ph)return;const b=el.getBoundingClientRect();if(![win,ins].some(q=>q&&over(b,q)))return;
    const m=(el.offsetParent||$('#main')||document.body).getBoundingClientRect(),L=$('#d-lib'),lr=vis(L)?L.getBoundingClientRect().right:0,C=$('#north'),cr=vis(C)?C.getBoundingClientRect():null,l0=Math.max((lr&&lr<m.left+m.width/2?lr:m.left)+12,/* and right of the compass, when it stands at that height */cr&&cr.left<m.left+m.width/2&&cr.bottom>b.top&&cr.top<b.bottom?cr.right+8:0),r0=(ins&&ins.left>m.left+m.width/2?ins.left:m.right)-12;
    const A=(win?[[l0,Math.min(r0,win.left-12)],[Math.max(l0,win.right+12),r0]]:[[l0,r0]]).sort((x,y)=>(y[1]-y[0])-(x[1]-x[0]))[0],w=Math.max(160,A[1]-A[0]);set(el,'maxWidth',Math.floor(w)+'px');
    if(mid)set(el,'left',Math.round(A[0]+w/2-m.left)+'px');else{set(el,'transform','none');const bw=Math.min(el.getBoundingClientRect().width,w);set(el,'left',Math.round(A[0]+(w-bw)/2-m.left)+'px')}};
  /* a short window (a laptop, while a preview waits): the choice of AI gives its room to the reply and the box to type in, or Send fell off the foot */if(pw){const on=!!win&&!!AI.pending&&win.height<560;if(pw.classList.contains('ai-short')!==on)pw.classList.toggle('ai-short',on)}
  /* the preview's bar, or the one that says what an AI did (694) */for(const ab of[$('#ai-bar'),$('#ai-did')]){if(ab){set(ab,'top','');ab.classList.toggle('in3d',ph&&is3D)}clear(ab,false);
  if(is3D&&vis(ab)){const m=$('#main').getBoundingClientRect(),b=ab.getBoundingClientRect(),h=b.height;let top=b.top;['#v3 .v3bar','#sun-bar'].forEach(q=>{const e=$(q);if(!vis(e))return;const z=e.getBoundingClientRect();if(z.right>b.left&&z.left<b.right&&z.bottom>top&&z.top<top+h&&z.bottom<m.top+m.height/2)top=z.bottom+6});if(top>b.top)set(ab,'top',Math.round(top-m.top)+'px')}}
  clear($('#toast'),true);/* the words of the walk ran under Details */clear($('#walk-hud'),true);
  const lg=$('#cmp-legend');if(lg){set(lg,'right','');if(!ph)clear(lg,true);else{set(lg,'left','');set(lg,'maxWidth','');if(vis(lg)&&vis(dot)){const r=lg.getBoundingClientRect(),d=dot.getBoundingClientRect();if(over(r,d))set(lg,'right',Math.round(innerWidth-d.left+8)+'px')}}}}
/* run when any of them changes, and again once the assistant's window has finished growing out of its bubble (about half a second): while it grows it is smaller than it will be */
setTimeout(()=>{let q=0,t=0;const go=()=>{clearTimeout(t);t=setTimeout(()=>{try{uxClear()}catch(e){}},520);if(q)return;q=requestAnimationFrame(()=>{q=0;try{uxClear()}catch(e){}})};
  /* their own style is written here: a change to it is not a reason to run again (that would never stop) */const own=/^(ai-bar|cmp-legend|toast|walk-hud)$/,mo=new MutationObserver(rs=>{if(rs.some(x=>!(x.attributeName==='style'&&own.test(x.target.id))))go()});
  ['#ai-bar','#ai-panel','#ai-dot','#cmp-legend','#d-lib','#d-insp','#toast','#walk-hud'].forEach(s=>{const e=$(s);if(e)mo.observe(e,{attributes:true,attributeFilter:['hidden','style','class'],childList:own.test(s.slice(1))})});
  const pn=$('#ai-panel .ai-panel');if(pn)mo.observe(pn,{attributes:true,attributeFilter:['style','class']});['#v3','#main','#sun-bar'].forEach(s=>{const e=$(s);if(e)mo.observe(e,{attributes:true,attributeFilter:['hidden','class']})});const vb=$('#v3 .v3bar');if(vb&&window.ResizeObserver)new ResizeObserver(go).observe(vb);addEventListener('resize',go);go()},0);
/* ---- where the assistant's window opens (called by aiWinPlace, 540) ----
   It stood over ten of the tools at the foot of the plan, and on an iPad over the plan tabs. It now takes the part of the plan between the drawers, above the
   tools, and below the plan tabs when it would lie on one; narrower than the user's own size when that part is, and never under 340 px: then it lies over the
   Library. x, w, h: where it would open and the user's size; T: the foot of the top bar */
function aiWinRoom(x,w,h,T){const R=q=>{const e=$(q);return e&&!e.hidden&&e.getClientRects().length?e.getBoundingClientRect():null},L=R('#d-lib'),I=R('#d-insp'),K=R('.dock'),W=innerWidth,H=innerHeight;
  let l=L?L.right+8:8,r=I&&I.left>W/2?I.left-8:W-8;if(r-l<340)l=8;if(r-l<340)r=W-8;const b=(K?K.top:H)-12,ww=Math.round(Math.min(w,r-l)),xx=Math.round(Math.max(l,Math.min(r-ww,x)));
  let y=T;$$('#ptabs .ptab,#ptabs .ptab-add').forEach(e=>{const t=e.getBoundingClientRect();if(t.width&&t.right>xx&&t.left<xx+ww)y=Math.max(y,t.bottom+6)});return{x:xx,y:Math.round(y),w:ww,h:Math.round(Math.max(260,Math.min(h,b-y)))}}
/* while an answer waits, the window lies over the Details panel (owner, 22 Dec 2026), below its tabs, so they can still be pressed; pressing one folds the window away to show it */
function aiTabsEnd(d){const t=$('#d-insp .tabsw')||$('#d-insp .tabs');return t&&t.getClientRects().length?t.getBoundingClientRect().bottom+4:d.top}
document.addEventListener('click',e=>{const p=$('#ai-panel');if(!e.isTrusted||!e.target.closest||!e.target.closest('#d-insp .tabs [data-tab]')||!p||p.hidden||PHONE())return;
  const a=$('#ai-panel .ai-panel').getBoundingClientRect(),b=$('#d-insp').getBoundingClientRect();if(a.left<b.right-20&&a.right>b.left+20&&a.top<b.bottom&&a.bottom>b.top+60)aiClose()},true);
/* the bubble keeps its place beside the floor button when that grows ("L1" becomes "L1 unique" on a building): it was placed before, and hid the floor's name */
setTimeout(()=>{const fb=$('#b-floor');if(!fb||!window.ResizeObserver)return;const again=()=>{const d=$('#ai-dot');if(d&&!d.hidden&&!(P.aiDot&&P.aiDot.x!=null))aiDotPlace()};const ro=new ResizeObserver(()=>requestAnimationFrame(again));ro.observe(fb);[...document.querySelectorAll('header.top>*')].forEach(e=>ro.observe(e))},0);
/* a message that can wait: shown once the one on screen has gone, so it does not replace it (the 3D view's "drawn softer" note took the place of the
   example's own message, which says where Plan and 3D are). It waits at most 20 s; a newer message on screen by then is not replaced either */
function toastSoon(m){const t=$('#toast');let n=0;const f=()=>{if(!t||t.hidden)return toast(m);if(++n<40)setTimeout(f,500)};f()}
{const st=document.createElement('style');st.textContent=`
@media (max-width:820px),(pointer:coarse) and (max-height:500px){:is(#ai-bar,#ai-did).in3d{left:8px;right:8px;transform:none;max-width:none}:is(#ai-bar,#ai-did).in3d>span{flex:1 1 92px;min-width:0}}
/* each colour stays with its word when the comparison key wraps on a narrow screen (the orange square stood at the end of one line, "changed" on the next) */
.cmp-legend .cmp-k{white-space:nowrap;display:inline-flex;align-items:center;gap:inherit}
/* touch: Exit walk stands at the end of the 3D bar and stays in sight while the rest of the bar scrolls (it was cut off on a phone and out of sight on an iPad, where there is no Esc) */
html.touch #main.walking .v3bar #v3-walk{position:sticky;right:0;z-index:2;flex:none;min-height:44px!important;padding-inline:14px;box-shadow:inset 0 0 0 1.5px var(--accent),0 0 0 6px var(--panel)}
/* a mouse: it comes first. At the end of a narrow bar it was cut off, half out of sight */
html:not(.touch) #main.walking .v3bar #v3-walk{order:-5;flex:none}
html.touch #main.walking .v3bar{scroll-padding-right:112px}
/* touch: the main actions are 44 px (owner, 23 Dec 2026): Accept, Undo, Exit walk, Done, Send, Next */
html.touch :is(#ai-bar,#ai-pend,#ai-wstrip) :is([data-ai=accept],[data-ai=reject],[data-aip=accept],[data-aip=reject],[data-ws=accept],[data-ws=reject]),
html.touch #ai-send,html.touch #iv-card :is([data-iv=next],[data-iv=design]),html.touch #su-modal [data-st-go=next],html.touch :is(#esc,#multi-done),html.touch #polybar [data-pb=done],html.touch #svcstrip [data-ss=done],html.touch #b-undo{min-height:44px!important;min-width:44px!important}
/* touch: and nothing else in the 3D bar, the walk bar and the plan's keys is under 40 */
html.touch #main .v3bar :is(button,.btn,select){min-height:40px!important}html.touch :is(.svc-legend,#svc-legend) button,html.touch .cmp-legend button{min-height:40px!important;min-width:40px!important}
#ai-panel.ai-short :is(#ai-tabs,.ai-connrow){display:none!important}
/* an upright iPad: the walk map stands under the 3D bar; at the foot of the view it lay on the words that say how to walk */
@media (min-width:821px) and (max-width:1100px) and (min-height:501px){#main.walking .walk-map,#main.walking:has(#d-insp:not([hidden])) .walk-map{top:72px;bottom:auto}}
/* a phone's assistant is a sheet over the plan: a message shows above it */
@media (max-width:820px){body:has(#ai-panel:not([hidden])) .toast{z-index:60}html.touch #main .v3bar{top:4px;padding-block:1px}}`;document.head.appendChild(st)}
