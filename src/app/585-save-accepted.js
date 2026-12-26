/* ================= what a saved file holds while a change is a preview =================
   Owner, 23 Dec 2026 (T1): a file holds only what was accepted. Every route that writes a plan out as a plan (Save, Save as, Ctrl+S, the assistant's "save", snapshots and
   revisions, a campus file, autosave and My plans) asks planKept() for the plan to write: the one from before the preview, with the pins, comments and replies the person
   wrote while it waited. The preview stays on the screen. Pictures, PDF, DXF, IFC and CSV are of what is on the screen, and are not changed by this. */
/* the state before the change that waits on a plan: a preview on screen, one parked with its tab, or an answer still being worked into the plan */
function keptPre(plan){const t=tabs.find(q=>q!==curTab&&(q.S===plan||q.aiPend&&q.aiPend.pre.S===plan)),p=t?t.aiPend:plan===S||AI.pending&&AI.pending.pre.S===plan?AI.pending:null;
  if(p)return{pre:p.pre,p,live:t?t.S:S};const w=AI.run;return w&&AI.busy&&w.live===plan?{pre:w.pre,p:null,live:plan}:null}
function planKept(plan){const w=plan&&keptPre(plan);if(!w)return plan;const was=w.pre.S,now=was.pins||[];if(!was.pid)was.pid=w.live.pid=w.live.pid||uid();let N=null;
  if(w.p)N=pinCarry(w.live.pins||[],w.p.pins0||now,now);else{/* the assistant is still at work: only a pin the person has just dropped */const L=(w.live.pins||[]).filter(p=>!/(^|· )AI$/.test(p.by||'')&&!now.some(q=>q.id===p.id));if(L.length)N=now.concat(L)}
  return runSaved(N?Object.assign({},was,{pins:N}):was,w.pre,w.live)}
/* run a writer on the accepted plan */
function onKept(fn){const K=planKept(S);if(K===S)return fn();const S0=S,r0=roofMode;S=K;roofMode=false;try{return fn()}finally{S=S0;roofMode=r0}}
/* pins written over a change join the accepted plan when it is saved, so Undo does not count them as unsaved again; and when an answer goes on show, so Undo keeps them */
function keptPins(){const w=keptPre(S),K=w&&planKept(S);if(!K||K===w.pre.S)return;w.pre.S.pins=clone(K.pins);if(w.p)w.p.pins0=clone(S.pins||[]);w.pre.dirty=true}
/* a snapshot or a revision belongs to the plan, not to the preview it was taken over: it is in both, so Accept and Undo each keep it */
const keptBoth=(k,fn)=>{const w=keptPre(S);if(!w)return;fn(Array.isArray(w.pre.S[k])?w.pre.S[k]:w.pre.S[k]=[]);w.pre.dirty=true};
function keptJoin(pre){['snaps','revs'].forEach(k=>{const L=pre.S[k];if(!Array.isArray(L))return;const M=Array.isArray(S[k])?S[k]:S[k]=[];L.forEach((x,i)=>{if(!M.some(y=>k==='snaps'?y.id===x.id:y.no===x.no))M.splice(i,0,x)})})}
const KEPT_SAY='The change you have not accepted yet is not in it. Accept it and save again to include it.';
/* for a file of several plans: what is left out of it, or nothing to say */
const keptAny=()=>tabs.some(t=>t===curTab?AI.pending:t.aiPend)?'. A change you have not accepted yet is not in it. Accept it and save again to include it.':'';
