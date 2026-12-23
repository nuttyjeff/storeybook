/* ================= ease of use: small fixes found by the ease-of-use suite (test/tools/ux-suite.mjs, 22 Dec 2026) ================= */
/* The AI preview bar stands at the top middle of the plan, and the comparison key ("vs before AI: added, changed, removed") at its foot. On a computer and an
   iPad the assistant's window opens over the plan, and it sat on the bar's Undo (1440 px) and on the key's end (iPad). While the window is open, each of them
   that it would cover moves into the larger part of the plan the window leaves free, and is made no wider than that part. On a phone the window is a sheet
   and is shut while a preview shows; there the key's end was under the AI bubble at the foot of the screen, so the key ends before the bubble. Both go back
   to their own places when nothing is in the way. Written only when a value changes: the elements are watched. */
function uxClear(){const vis=e=>!!e&&!e.hidden&&e.getClientRects().length>0,set=(e,k,v)=>{if(e.style[k]!==v)e.style[k]=v},cut=r=>(a,b)=>b.right>r.left&&b.left<r.right&&b.bottom>r.top&&b.top<r.bottom;
  const pw=$('#ai-panel'),pn=pw&&pw.querySelector('.ai-panel'),dot=$('#ai-dot'),win=vis(pw)&&pn&&!PHONE()?pn.getBoundingClientRect():null;
  /* el: the bar or the key; mid: true when its left is its middle (it is drawn shifted back by half its width) */
  const clear=(el,mid)=>{if(!el)return;set(el,'left','');set(el,'maxWidth','');if(!mid)set(el,'transform','');if(!vis(el)||!win)return;const b=el.getBoundingClientRect();if(!(b.right>win.left&&b.left<win.right&&b.bottom>win.top&&b.top<win.bottom))return;
    const m=(el.offsetParent||$('#main')||document.body).getBoundingClientRect(),L=$('#d-lib'),I=$('#d-insp'),lr=vis(L)&&L.getBoundingClientRect().right<m.left+m.width/2?L.getBoundingClientRect().right:m.left,ir=vis(I)&&I.getBoundingClientRect().left>m.left+m.width/2?I.getBoundingClientRect().left:m.right;
    const A=[[lr+12,win.left-12],[win.right+12,ir-12]].sort((x,y)=>(y[1]-y[0])-(x[1]-x[0]))[0],w=Math.max(160,A[1]-A[0]);set(el,'maxWidth',w+'px');
    if(mid)set(el,'left',Math.round(A[0]+w/2-m.left)+'px');else{set(el,'transform','none');const bw=Math.min(el.getBoundingClientRect().width,w);set(el,'left',Math.round(A[0]+(w-bw)/2-m.left)+'px')}};
  clear($('#ai-bar'),false);
  const lg=$('#cmp-legend');if(lg){if(PHONE()){set(lg,'left','');set(lg,'maxWidth','');set(lg,'right','');if(vis(lg)&&vis(dot)){const r=lg.getBoundingClientRect(),d=dot.getBoundingClientRect();if(cut(r)(0,d))set(lg,'right',Math.round(innerWidth-d.left+8)+'px')}}else{set(lg,'right','');clear(lg,true)}}}
/* run when any of them changes, and again once the assistant's window has finished growing out of its bubble (about half a second): while it grows it is smaller than it will be */
setTimeout(()=>{let q=0,t=0;const go=()=>{clearTimeout(t);t=setTimeout(()=>{try{uxClear()}catch(e){}},520);if(q)return;q=requestAnimationFrame(()=>{q=0;try{uxClear()}catch(e){}})};/* their own style is written here only: a change to it is not a reason to run again (that would never stop) */const mo=new MutationObserver(rs=>{if(rs.some(x=>!(x.attributeName==='style'&&(x.target.id==='ai-bar'||x.target.id==='cmp-legend'))))go()});
  ['#ai-bar','#ai-panel','#ai-dot','#cmp-legend','#d-lib','#d-insp'].forEach(s=>{const e=$(s);if(e)mo.observe(e,{attributes:true,attributeFilter:['hidden','style','class'],childList:s==='#ai-bar'||s==='#cmp-legend'})});
  const pn=$('#ai-panel .ai-panel');if(pn)mo.observe(pn,{attributes:true,attributeFilter:['style','class']});addEventListener('resize',go);go()},0);
/* a message that can wait: shown once the one on screen has gone, so it does not replace it (the 3D view's "drawn softer" note took the place of the
   example's own message, which says where Plan and 3D are). It waits at most 20 s; a newer message on screen by then is not replaced either */
function toastSoon(m){const t=$('#toast');let n=0;const f=()=>{if(!t||t.hidden)return toast(m);if(++n<40)setTimeout(f,500)};f()}
/* each colour stays with its word when the comparison key wraps on a narrow screen (the orange square stood at the end of one line, "changed" on the next) */
(()=>{const st=document.createElement('style');st.textContent='.cmp-legend .cmp-k{white-space:nowrap;display:inline-flex;align-items:center;gap:inherit}';document.head.appendChild(st)})();
