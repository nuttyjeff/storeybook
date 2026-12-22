/* ================= the start card: describe a building, draw it, or open a plan ================= */
/* The first thing a new user sees. The app's purpose is a building designed from a few words, so that comes first; "Draw it" goes on to the question about
   how the tools work (390-sketchup.js), which was the first screen before. Someone who has used StoreyBook in this browser (P.suWelcome) never sees it by
   itself; Search "Start" opens it. It is drawn in the same dialog as that question, so Esc, ✕ and the focus rules are the same. Nothing is sent to the AI
   from here: the words go into the AI assistant's box, and its Send button sends them. */
const START_EX=[['Small office','A 3-storey office, 24 m by 12 m, glass facade, flat roof, with toilets and a lift on each floor'],['House','A 2-storey house, 10 m by 8 m, brick walls and a tiled roof, 3 bedrooms upstairs'],['Clinic','A single-storey clinic, 20 m by 12 m, with a waiting area, 4 consulting rooms and a pharmacy']];
const startLinked=()=>{const c=aiCfg();return aiIsC(c)?!!c.okC&&!aiCNeed(c):!!c.ok||aiIsP(c)};
function startOpen(first){const m=suSheetEl();delete m.dataset.then;m.dataset.first=first?'1':'';m.dataset.pick=suOn()?'su':'sb';m._draw=()=>startDraw(m,'');m._draw();m.hidden=false;if(first&&!P.suWelcome){P.suWelcome=1;savePrefs()}}
const startCard=(h,body,foot)=>`<div class="keys-card st-card"><div class="keys-head"><h3 id="su-h">${h}</h3><span style="flex:1"></span><button class="btn icon ghost sm" type="button" data-su="x" aria-label="Close">✕</button></div>${body}<div class="st-foot">${foot}</div></div>`;
function startDraw(m,view){const pic={ai:'<path d="M4 20V8l8-4 8 4v12z"/><path d="M9 20v-5h6v5M8 11h.01M12 11h.01M16 11h.01"/>',draw:'<path d="M4 20h16V6H4z"/><path d="M12 6v8H4"/>',eg:'<path d="M5 20V4h14v16M3 20h18M9 8h.01M15 8h.01M9 12h.01M15 12h.01M10 20v-4h4v4"/>',open:'<path d="M3 19V5h6l2 3h10v11z"/>'};
  const b=(k,h,t)=>`<button type="button" class="st-go" data-st-go="${k}"><svg class="ic" viewBox="0 0 24 24" aria-hidden="true">${pic[k]}</svg><span><b>${h}</b><small>${t}</small></span></button>`;
  if(view!=='ai'){m.innerHTML=startCard('Start a building',`<div class="st-list">${b('ai','Describe a building','Say what you want; the AI designs it')}${b('draw','Draw it','Rooms and walls, as in SketchUp')}${b('eg','See an example','A finished office, no passcode')}${b('open','Open a plan','A StoreyBook file you saved')}</div>`,PHONE()?'<button class="btn ghost" type="button" data-su="guide">User guide</button>':'<button class="btn ghost" type="button" data-su="tut">Take the tutorial</button>');setTimeout(()=>{const f=m.querySelector('.st-go');if(f&&!m.hidden)f.focus()},0);return}
  let c=aiCfg();const need=startLinked()?'':aiCNeed(Object.assign({},c,{pass:c.pass||''}));/* the app's own words for what is missing (510-ai-ollama.js) */
  m.innerHTML=startCard('Describe a building',`<textarea id="st-say" rows="4" aria-label="What to build" placeholder="Floors, size, use, facade, roof"></textarea><div class="st-ex" role="group" aria-label="Examples">${START_EX.map((e,i)=>`<button type="button" class="btn sm" data-st-ex="${i}">${esc(e[0])}</button>`).join('')}</div><p class="muted" style="margin:10px 0 0">${need?esc(need.replace(' in Settings',''))+' ':''}You see a preview first: Accept keeps it, Undo removes it.</p>`,`<button class="btn ghost" type="button" data-st-go="back">Back</button><span style="flex:1"></span><button class="btn primary" type="button" data-st-go="next">${!need||/opened from a file/.test(need)?'Next':'Next: connect the AI'}</button>`);
  setTimeout(()=>{const f=$('#st-say');if(f&&!TOUCH)f.focus()},0)}
/* the words go into the assistant's own box; when it is not connected, its Claude tab opens on the Passcode box, as the tutorial does */
function startAsk(m,q){m.dataset.first='';suSheetShut(m,true);const on=startLinked();if($('#ai-panel').hidden)aiOpen();
  if(!on){const tb=$('#ai-tabs [data-prov="claude"]');if(tb&&!aiIsC())tb.click()}
  const t=$('#ai-in');if(t&&q){t.value=q;t.dispatchEvent(new Event('input',{bubbles:true}))}
  if(on){toast(aiIsP(aiCfg())?'Press Copy prompt':'Press Send to design it');return}
  const need=aiCNeed(aiCfg());if(/opened from a file/.test(need))return;/* the panel itself says so */
  const st=$('.ai-set');if(st)st.open=true;const f=$(aiDirect(aiCfg())?'#ai-key':'#ai-pass');setTimeout(()=>{if(f)f.focus()},60);toast('Type the passcode, press Connect, then Send. Your words are in the box.')}
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('#su-modal [data-st-go],#su-modal [data-st-ex]');if(!b)return;const m=$('#su-modal'),k=b.dataset.stGo;
  if(b.dataset.stEx){$('#st-say').value=START_EX[b.dataset.stEx][1];return}
  if(k==='ai')startDraw(m,'ai');else if(k==='back')startDraw(m,'');else if(k==='next')startAsk(m,$('#st-say').value.trim());
  else if(k==='eg'){suSheetShut(m,true);exampleOpen()}
  else if(k==='open'){suSheetShut(m,true);openPlan()}
  else if(k==='draw'){if(m.dataset.first){suSheetOpen(true);m.dataset.then='room'}else{suSheetShut(m,true);startRoom()}}});
/* after the tools question: the Room tool in hand, so the next click draws */
function startRoom(){if(is3D)set3D(false);setTool('room')}
(()=>{const st=document.createElement('style');st.textContent=`.st-card{max-width:460px;height:auto}.st-list{display:grid;gap:10px;margin:14px 0 0}.st-go{display:flex;align-items:center;gap:14px;width:100%;min-height:64px;padding:10px 14px;text-align:left;font:inherit;color:var(--ink);background:var(--panel);border:1px solid var(--line);border-radius:10px;cursor:pointer}.st-go:hover,.st-go:focus-visible{border-color:var(--accent)}.st-go .ic{width:28px;height:28px;flex:none}.st-go b{display:block;font-size:15px}.st-go small{color:var(--muted);font-size:13px}.st-foot{display:flex;gap:8px;align-items:center;margin-top:14px}#st-say{width:100%;box-sizing:border-box;margin-top:12px;font:inherit;font-size:16px;padding:10px;border:1px solid var(--line);border-radius:8px;background:var(--bg);color:var(--ink);resize:vertical}.st-ex{display:flex;flex-wrap:wrap;gap:8px;margin-top:8px}`;document.head.appendChild(st)})();
