/* ================= the message of a step goes with the step (27 Dec 2026) =================
   What a change says ("becomes B1, 7 rooms in place of 8 ...") stayed on the screen after Undo, when it was no longer true, and on a phone it lay over seven lines of the plan. toastStep(all, short): a phone shows
   the short line, and a tap on it all of it; Recent messages keeps all of it; Undo of that step takes it away. */
const STEP_NOTE={at:null,all:''};
{const st=document.createElement('style');st.textContent='.toast.tap{pointer-events:auto;cursor:pointer}';document.head.appendChild(st)}
{const f=toast;toast=function(m){STEP_NOTE.at=null;$('#toast').classList.remove('tap');return f.apply(this,arguments)}}
function toastStep(all,short){const s=PHONE()&&short&&short.length<all.length;toast(s?short:all);const l=TOASTS[TOASTS.length-1];if(l)l.m=all;STEP_NOTE.at={t:curTab,n:past.length};STEP_NOTE.all=s?all:'';$('#toast').classList.toggle('tap',!!s)}
/* called by undo itself (080-history.js): its button holds the function as it was first written */
function stepNoteGone(){const a=STEP_NOTE.at;if(!a||a.t===curTab&&past.length>=a.n)return;STEP_NOTE.at=null;clearTimeout(toastT);$('#toast').hidden=true}
$('#toast').addEventListener('click',()=>{const a=STEP_NOTE.at;if(!a||!STEP_NOTE.all)return;const all=STEP_NOTE.all;toast(all);STEP_NOTE.at=a;STEP_NOTE.all=''});
