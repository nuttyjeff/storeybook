/* ================= A change by an AI goes into the plan at once (owner, 29 Dec 2026) =================
   No press on Accept: one change is one Undo step and one version (692-versions.js), so Ctrl+Z takes back exactly that change, and so do the words "undo that" (694-ai-words-back.js).
   A small bar says what was done, with Undo and See what changed, and goes away by itself or at the next change.
   How: every road of an AI ends in aiShow, which puts up a preview (520). Here that preview is accepted by the app itself, a moment later in the same turn of the page: after its maker has
   written its own words on it, and before anything is painted. So everything that follows an Accept (the history, the version, the record of a linked AI, the note on a pin) is as it always was.
   With "Ask me before AI changes" on (P.aiAsk, in the assistant's settings; off at first) nothing here happens and the preview waits for Accept or Undo.
   A change waits while the person draws, drags or types (aiHands), and what they drew while an AI worked in several rounds is a step of their own (aiFoldSince). */
const aiNow=()=>!P.aiAsk;
/* the words for the one way, or for the other */const askOr=(ask,now)=>P.aiAsk?ask:now;
/* ---- the person's hands ---- */
const aiHands=()=>!!(drag||polyPts||lineOn())||(aicHands()&&(SYNC.down.size>0||typeof SU!=='undefined'&&!!SU&&suBusy()||aiTyping()));
/* a cursor left in a box is not typing: it is when something was typed there that is not taken in yet, or a key was pressed a moment ago */
const AIK_KEY={el:null,was:'',at:0},aiVal=e=>e?e.isContentEditable?e.textContent:e.value:'';
function aiTyping(){const e=document.activeElement;if(!e||!/^(INPUT|TEXTAREA|SELECT)$/.test(e.tagName)&&!e.isContentEditable)return true;return e===AIK_KEY.el?aiVal(e)!==AIK_KEY.was||Date.now()-AIK_KEY.at<4000:false}
document.addEventListener('focusin',e=>{AIK_KEY.el=e.target;AIK_KEY.was=aiVal(e.target);AIK_KEY.at=0},true);
document.addEventListener('input',e=>{if(e.target!==AIK_KEY.el)AIK_KEY.el=e.target;AIK_KEY.at=Date.now()},true);
document.addEventListener('change',e=>{if(e.target===AIK_KEY.el)AIK_KEY.was=aiVal(e.target)},true);
const AIK_BUSY='The answer is ready. It goes into the plan when you have finished what you are drawing or typing.';
/* resolves when nothing is in hand. Stop works meanwhile */
async function aiFree(){if(!aiNow()||!aiHands())return;const t=$('#ai-state'),was=t&&t.textContent;let said=false;for(let i=0;aiHands();i++){if(AI.ctrl&&AI.ctrl.signal&&AI.ctrl.signal.aborted){const e=new Error('Stopped');e.name='AbortError';throw e}if(i===6&&!said){said=true;aiState(AIK_BUSY)}await new Promise(r=>setTimeout(r,150))}if(said)aiState(was||'')}
{const f=aiChat;aiChat=async function(){const r=await f.apply(this,arguments);await aiFree();/* an answer worked in over several rounds: what the person did since the last of them */if(AI.run&&AI.run.live===S)aiFoldSince(AI.run.pre);return r}}
{const f=aiHome;aiHome=async function(){const r=await f.apply(this,arguments);await aiFree();return r}}
/* the plan as the last round of an answer left it: what is different later is the person's */
{const f=aiRun;aiRun=function(){const r=f.apply(this,arguments),w=AI.run;if(w&&AI.busy&&w.live===S&&aiNow())try{syncFloorOut(S);AIK.step={pre:w.pre,tab:curTab,top:aicStep(),plan:clone(S)}}catch(e){console.error(e);AIK.step=null}return r}}
/* what the person drew between the rounds goes into the plan before the change, as a step of their own: Undo of the AI's change leaves it, and one more Undo takes it back */
function aiFoldSince(pre){const s=AIK.step;if(!s||s.pre!==pre||s.tab!==curTab||s.top===aicStep())return false;AIK.step=null;try{syncFloorOut(S);const now=clone(S),d=aicDiff(s.plan,now);if(!d.n&&!d.meta)return false;const cur=clone(pre.S);ensureBld(cur);const r=aicMerge(cur,{base:s.plan,plan:now},true);if(!r.plan)return false;
    aicFoldIn(pre,r.plan);const fl=pre.S.bld&&pre.S.bld.active,K=pre.S;onKeptOf(K,()=>{if(fl)syncFloorIn(K);pre.str=snapState();pre.data=snapData()});s.plan=now;s.top=aicStep();AIK.step=s;return true}catch(e){console.error('what the person drew meanwhile',e);return false}}
/* ---- kept at once ---- */
{const f=aiShow;aiShow=function(pre){const was=AI.pending;if(aiNow())aiFoldSince(pre);AIK.step=null;const r=f.apply(this,arguments),p=AI.pending;if(p&&p!==was&&aiNow()){p.auto=true;queueMicrotask(()=>aiKeepNow(p))}return r}}
function aiKeepNow(p){if(AI.pending!==p)return false;const c=cmp&&cmp.snapId==null?cmp:null,d={p,tab:curTab,pid:S.pid,at:Date.now(),data:p.pre.data,who:aiDidWho(p),text:'',gone:'',far:p.far};try{Object.assign(d,aiDidSay(p,c))}catch(e){console.error(e);d.text=p.n+' change'+(p.n>1?'s':'')}
  p.hold=0;AIK.on=true;AIK.fix=0;let ok=false,why='';try{ok=aiAcceptTap()!==false&&AI.pending!==p}catch(e){console.error('keep',e);why=String(e&&e.message||e)}finally{AIK.on=false}
  /* it cannot stand (the rooms are locked, or something broke): no part of it stays */if(!ok){if(AI.pending===p){try{if(p.aicE)p.aicE.next=false;aiReject()}catch(e){console.error(e)}}toast(`The change from ${p.aicSay||'the AI'} did not go in, and your plan is as it was${why?': '+why:S.locked?': the rooms and walls are locked':''}.`);return false}
  d.fix=AIK.fix;d.n=past.length;d.top=past[past.length-1];/* mine: from here back to a whole design of this linked AI there is nothing on the plan but its own changes */{const w=AIK.last,e=p.aicE;d.mine=!!e&&(!!e.whole||!!w&&w.mine&&w.tab===d.tab&&w.p.aic===p.aic&&w.n===d.n-1&&past[w.n-1]===w.top)}AIK.last=d;aiDidShow(d);return true}
/* the person's press of Accept said "changes kept" and what still clashes: here the bar says both */
{const f=aiKeptSay;aiKeptSay=function(){if(!AIK.on)return f.apply(this,arguments);AIK.fix=svcClashN()}}
/* is this change the last thing done to the plan on screen? Then one Undo takes back it and nothing else */
const aiStill=p=>!!p&&(AI.pending===p||!AI.pending&&(d=>!!d&&d.p===p&&d.tab===curTab&&d.n===past.length&&d.top===past[past.length-1])(AIK.last));
/* the same, known by the plan it began from */const aiStillPre=q=>!!q&&(AI.pending?AI.pending.pre===q:!!AIK.last&&AIK.last.p.pre===q&&aiStill(AIK.last.p));
/* take that change off again, for whoever draws another in its place */
function aiTakeOff(p){if(!aiStill(p))return false;if(AI.pending===p){p.hold=0;return aiReject()!==false}aiDidHide();undo();return true}
/* ---- what was done, in words. What is gone is said by name, unless the same thing was only drawn again ---- */
const aiDidWho=p=>AIC_ON&&p.aic?ncLName(p.aicE.who):p.own?'StoreyBook':'The AI';
function aiGoneSay(c){if(!c)return'';const n=new Map(),nm=v=>v.o.t==='room'?'\u0001'+(v.o.name||'Room'):String(objLabel(v.o)).replace(/\s+\d+$/,''),put=(L,k)=>L.forEach(v=>{const t=nm(v);n.set(t,(n.get(t)||0)+k)});put(c.list.removed,1);put(c.list.added,-1);const L=[...n].filter(q=>q[1]>0),R=L.filter(q=>q[0][0]==='\u0001').map(q=>[q[0].slice(1),q[1]]),T=L.filter(q=>q[0][0]!=='\u0001').sort((a,b)=>b[1]-a[1]),say=([t,k])=>k>1?`${k} \u00d7 ${t}`:t,
    out=R.slice(0,3).map(say).concat(R.length>3?[`${R.slice(3).reduce((a,q)=>a+q[1],0)} more rooms`]:[],T.slice(0,2).map(say)),left=T.slice(2).reduce((a,q)=>a+q[1],0);return out.join(', ')+(left?` and ${left} more`:'')}
function aiDidSay(p,c){let t=p.say&&!/^\d+$/.test(p.say)?String(p.say):'';const again=c?c.counts.removed:0,gone=aiGoneSay(c);if(!t||p.aic){const e=p.aicE;t=ncCount(p).replace(/(?:, |^)\d+ removed$/,'');if(e&&e.d.set.length)t+=`${t?', ':''}${e.d.set.length} setting${e.d.set.length>1?'s':''} changed: ${aicT(e.d.set[0].text,60)}`;if(e&&e.team)t=`A whole building, ${S.bld.levels.length} floor${S.bld.levels.length>1?'s':''}`}
  if(!t)t=gone?'':again?`${again} thing${again>1?'s':''} drawn again`:`${p.n} change${p.n>1?'s':''}`;return{text:t?t[0].toUpperCase()+t.slice(1):'',gone,odd:p.aicE&&p.aicE.odd&&p.aicE.odd[0]||'',issues:(p.issues||[]).length}}
/* ---- the bar ---- on the plan where the preview's bar stands; in the assistant, above its box, when that is open; in the strip at the foot of a phone */
const AIK_MS=12000,AIK_LONG=22000;
function aiDidOn(){const d=AIK.did;if(!d)return null;if(!aiStill(d.p)){aiDidHide();return null}return d}
function aiDidShow(d){AIK.did=d;d.until=Date.now()+(d.gone||d.odd?AIK_LONG:AIK_MS);aiDidUI();if(wordsStripOn())wordsStrip('next');wordsTell(`${d.who}: ${d.text}${d.gone?`. Removed: ${d.gone}`:''}. In the plan. Undo takes it back.`);clearTimeout(AIK.t);AIK.t=setTimeout(aiDidTick,1000)}
const aiDidEls=()=>[$('#ai-did'),$('#ai-did2'),wordsStripOn()?$('#ai-wstrip'):null].filter(e=>e&&!e.hidden);
/* it stays while its marks are on, and while it is under the pointer or holds the cursor */
function aiDidTick(){const d=aiDidOn();if(!d)return;const hold=d.marks&&cmp&&cmp.snapId==null||aiDidEls().some(e=>e.matches(':hover')&&!PHONE()||e.contains(document.activeElement));if(d.marks&&!(cmp&&cmp.snapId==null)){d.marks=false;aiDidUI()}if(hold)d.until=Math.max(d.until,Date.now()+4000);if(Date.now()>=d.until){aiDidHide(true);return}AIK.t=setTimeout(aiDidTick,1000)}
function aiDidHide(late){const d=AIK.did;AIK.did=null;clearTimeout(AIK.t);if(d&&d.marks&&cmp&&cmp.snapId==null)cmpClear();['#ai-did','#ai-did2'].forEach(s=>{const e=$(s);if(e)e.hidden=true});if(late&&wordsStripOn()&&!AI.pending&&!AI.busy){wordsStrip(null);aiClose()}else if(d&&wordsStripOn()&&!AI.pending)ncStripHtml('next')}
function aiDidHtml(d,k){const p=d.p,b=(a,t,x)=>`<button type="button" class="btn sm" data-did="${a}"${x||''}>${t}</button>`,many=(c=>c&&c.pend===p&&optOf(c.st)&&optNow(c)&&c.opt.list.length>1)(ivNow());
  return[`<b>${esc(d.who)}</b>`,`<span>${esc(d.text)}${d.text&&!/[.!?]$/.test(d.text)?'.':''}${d.gone?` <strong class="did-gone">Removed: ${esc(d.gone)}.</strong>`:''}${d.odd?` <strong class="did-gone">${esc(d.odd)}</strong>`:''}${d.issues?` ${d.issues} problem${d.issues>1?'s':''} left.`:''}</span>`,
    `${briefChip()}${d.fix?b('clash',esc(svcClashWord(d.fix))+' to fix'):''}${d.issues&&aiIsP()?b('pfix','Copy fix prompt'):''}${many?b('opt','Options'):''}${d.far&&d.far.part?b('only','Only at the pin',' title="Keep only the changes at the pin and take the others back"'):''}${b('see',d.marks?'Hide the marks':'See what changed',` aria-pressed="${!!d.marks}"`)}${b('undo','Undo',' title="Ctrl+Z does the same"')}${k==='strip'?'':'<button type="button" class="btn sm ghost did-x" data-did="x" aria-label="Close">\u2715</button>'}`]}
function aiDidUI(){const d=AIK.did,open=!$('#ai-panel').hidden,strip=wordsStripOn();let a=$('#ai-did'),c=$('#ai-did2');if(!d||AI.pending){[a,c].forEach(e=>{if(e)e.hidden=true});return}
  if(!a){a=document.createElement('div');a.id='ai-did';a.className='ai-bar did';a.setAttribute('role','group');a.setAttribute('aria-label','What the AI did');$('#ai-bar').after(a);const io=$('#ai-panel .ai-in');c=document.createElement('div');c.id='ai-did2';c.setAttribute('role','group');c.setAttribute('aria-label','What the AI did');if(io)io.before(c)}
  const H=aiDidHtml(d);a.hidden=open;c.hidden=!open||strip;a.innerHTML=H.join('');c.innerHTML=`<div class="nc-wait"><div class="nc-t">${H[0]}${H[1]}</div><div class="nc-acts">${H[2]}</div></div>`;if(strip)ncStripHtml('next');/* clear of the 3D bar, as the preview's bar is (499) */try{uxClear()}catch(e){}}
/* the strip on a phone: what was done over the next steps */
{const f=ncStripIn;ncStripIn=function(mode){const r=f.apply(this,arguments),e=$('#ai-wstrip'),d=mode==='next'&&AIK.did;if(e&&!e.hidden&&mode==='next'&&!P.aiAsk){const h=e.querySelector('b');if(h)h.textContent='Next, if you want:';if(d){const H=aiDidHtml(d,'strip');e.insertAdjacentHTML('afterbegin',`<div class="nc-wait did"><div class="nc-t">${H[0]}${H[1]}</div><div class="nc-acts">${H[2]}</div></div>`)}}return r}}
document.addEventListener('click',e=>{const t=e.target.closest&&e.target.closest('[data-did]');if(!t)return;e.stopPropagation();const a=t.dataset.did,d=aiDidOn();if(!d)return;
  if(a==='undo'){/* the finger is on the button: nothing else is in hand */aiDidHide(true);undo()}else if(a==='see')aiDidSee(d);else if(a==='x')aiDidHide();else if(a==='clash'){aiDidHide();if(!$('#ai-panel').hidden)aiClose();showTab('fire',true);svcClashPanel()}else if(a==='pfix')aiPasteFix();else if(a==='opt')optOpen(ivNow());else if(a==='only')pinAiOnly()},true);
/* only what was done at the pin (582-pin-ai.js), when the whole answer is in the plan already: the answer comes off, and the part of it goes in */
{const f=pinAiOnly;pinAiOnly=function(){const d=AIK.last,p=d&&d.p,q=p&&p.far;if(AI.pending||!q||!q.part||!aiStill(p))return AI.pending||!q?f.apply(this,arguments):toast('The plan was changed after that answer, so its parts cannot be told apart any more. Undo takes it back a step at a time');const T=clone(q.part);aiTakeOff(p);const pre=aiPre();T.pins=clone(S.pins||[]);['pid','snaps','revs'].forEach(k=>{if(S[k]!==undefined)T[k]=S[k]});S=T;curTab.S=S;ensureBld(S);syncFloorIn(S);sel.clear();clashDirty=true;AI.nextOwn=true;AI.nextSay='Only the changes at the pin';
  aiShow(pre,`Kept only the changes at the pin. ${q.n} outside ${q.where} left out.`,['edited'],[],p.prompt,null,0);if(AI.pending)Object.assign(AI.pending,{pin:p.pin,n:Math.max(1,p.n-q.n),pinOut:{note:q.note,ids:q.ids,via:'ai'}});try{syncUnder()}catch(e){}renderFloorUI();render();renderInspector();if(is3D)build3D();pinNotes()}}
/* the marks of a preview, on the plan as it is now */
function aiDidSee(d){if(d.marks){d.marks=false;cmpClear();aiDidUI();return}d.marks=true;d.until=Date.now()+AIK_LONG;if(wordsStripOn()){wordsStrip(null);aiClose()}cmpWith(d.data,d.p.own?'before':'before AI',null);if(is3D)setView('2d');aiDidUI()}
/* the next change to the plan, another plan, or an Undo: the bar has had its time */
{const f=markDirty;markDirty=function(){const r=f.apply(this,arguments);if(AIK.did&&!AIK.on)aiDidOn();return r}}
{const f=applyTab;applyTab=function(){if(AIK.did)aiDidHide();return f.apply(this,arguments)}}
{const f=aiBar;aiBar=function(){const r=f.apply(this,arguments);if(AI.pending&&AIK.did)aiDidHide();return r}}
{const f=aiOpen;aiOpen=function(){const r=f.apply(this,arguments);if(AIK.did)aiDidUI();return r}}
{const f=aiClose;aiClose=function(){const r=f.apply(this,arguments);if(AIK.did)aiDidUI();return r}}
/* ---- Undo and Redo of a linked AI's change take its layers and other settings of this browser with them, as Undo of its preview does ---- */
{const f=aiAccept;aiAccept=function(){const p=AI.pending,D=p&&p.aic&&Object.keys(p.prefs||{}).length?p.prefs:null,r=f.apply(this,arguments);if(p&&AI.pending!==p){const k=(AI.kept||[])[AI.kept.length-1];if(k){k.id=uid();k.p=1;if(D)k.prefs=D}}return r}}
const aiKeptAt=s=>s&&(h=>(AI.kept||[]).filter(q=>q.p&&q.k===h).pop())(textKey(s))||null;
{const f=undo;undo=function(){const n=past.length,k=!AI.pending&&n?aiKeptAt(past[n-1]):null,r=f.apply(this,arguments);if(k&&past.length===n-1){k.out=true;if(k.prefs&&aicPrefBack(k.prefs)){savePrefs();clashDirty=true;render();renderInspector();if(is3D)build3D()}aiDidOn()}return r}}
{const f=redo;redo=function(){const n=past.length,r=f.apply(this,arguments);if(past.length===n+1){const k=aiKeptAt(past[n]);if(k&&k.out){k.out=false;if(k.prefs&&aicPrefBack(Object.fromEntries(Object.entries(k.prefs).map(([q,v])=>[q,[v[1],v[0]]])))){savePrefs();clashDirty=true;render()}}}return r}}
/* the interview's card says what will happen in the way that is on */
{const f=ivCardHtml;ivCardHtml=function(){const h=f.apply(this,arguments);return!aiNow()||!h?h:h.replace('You will see it as a preview, to accept or undo.','It goes into the plan at once, and Undo takes it back.').replace('Either way you see a preview, to accept or undo.','Either way it goes into the plan at once, and Undo takes it back.').replace('It takes the place of this one, as a preview.','It takes the place of this one, and Undo takes it back.')}}
/* ---- the switch, in the assistant's settings ---- made here: head.html has no room (docs/parts.md) */
{const at=$('#ai-photos'),row=at&&at.closest('.ai-team');if(row){row.insertAdjacentHTML('beforebegin','<div class="ai-team" style="margin:6px 0" id="ai-askrow"><label style="margin:0;color:var(--ink)"><input type="checkbox" id="ai-ask1"> Ask me before AI changes</label><p class="muted" style="margin:4px 0 0">Off: a change goes into the plan at once, and Ctrl+Z takes it back. On: it shows first, and you press Accept or Undo.</p></div>');
  const c=$('#ai-ask1');c.checked=!!P.aiAsk;c.addEventListener('change',()=>{P.aiAsk=c.checked;savePrefs();toast(c.checked?'An AI\u2019s change now waits for Accept or Undo':'An AI\u2019s change now goes into the plan at once. Ctrl+Z takes it back')});
  {const f=aiSetUI;aiSetUI=function(){const r=f.apply(this,arguments);c.checked=!!P.aiAsk;return r}}}}
{const c=document.createElement('style');c.textContent='.ai-bar.did{box-shadow:0 0 0 1px var(--line),var(--shadow)}.ai-bar.did>span{min-width:0;flex:0 1 auto;max-width:560px}.did-gone{color:var(--danger);font-weight:600}.did-x{min-width:36px;padding-inline:8px}#ai-did2 .did-x{margin-left:auto}#ai-did2 .nc-t span,#ai-wstrip .did .nc-t span{overflow-wrap:anywhere}@media (max-width:820px),(pointer:coarse) and (max-height:500px){#ai-did.ai-bar{width:calc(100% - 24px);padding:10px 14px;flex-wrap:wrap}#ai-did.ai-bar>span{flex:1 1 60%}#ai-did .btn{min-height:44px}}';document.head.appendChild(c)}
