/* ================= a plan that is not safe: one line that stays, with a way out =================
   A message goes by itself; this one stays until the plan is saved to a file, the trouble is over, or it is dismissed. One line at a time, the others behind it (493-plan-meet.js) */
{const st=document.createElement('style');st.textContent='.upd.keepbar{width:max-content;max-width:min(720px,calc(100% - 20px));box-sizing:border-box;z-index:61}.upd:not([hidden])~.keepbar{top:64px}.keepbar .btn{min-height:44px;flex:none}.keepbar .kb-x{min-width:44px;min-height:44px;flex:none;border:none;background:transparent;color:var(--ink);cursor:pointer;font-size:14px}';document.head.appendChild(st)}
const KEEPS=[];
/* the file is written from the plan itself, though another may be on screen */
const planTextOf=K=>{if(K===S)return planJSON();const S0=S,r0=roofMode;S=K;roofMode=false;try{return planText()}finally{S=S0;roofMode=r0}};
function keepBar(){let b=$('#keepbar');const k=KEEPS[0];if(!b){if(!k)return;b=document.createElement('div');b.id='keepbar';b.className='upd keepbar';b.setAttribute('role','alert');$('#upd').parentNode.appendChild(b);
    b.addEventListener('click',async e=>{const k=KEEPS[0];if(!k)return;if(e.target.closest('.kb-x')){keepDone(k.id);return}if(!e.target.closest('[data-keep]'))return;if(k.act){keepDone(k.id);k.act[1]();return}const K=k.plan();if(K===S&&!AI.pending){await savePlan();if(!dirty)keepDone(k.id);return}
      const r=await saveText((K.name||'plan').replace(/[\\/:*?"<>|]+/g,'-')+'.json',planTextOf(planKept(K)),'application/json','.json','Plan file');if(r){keepDone(k.id);toast(`"${K.name}" saved to a file`)}})}
  b.hidden=!k;if(!k)return;b.textContent='';const s=document.createElement('span');s.textContent=k.text+'.'+(KEEPS.length>1?` (1 of ${KEEPS.length})`:'');const go=document.createElement('button');go.type='button';go.className='btn sm primary';go.dataset.keep='1';go.textContent=k.act?k.act[0]:'Save to a file';const x=document.createElement('button');x.type='button';x.className='kb-x';x.setAttribute('aria-label','Dismiss');x.textContent='✕';b.append(s,go,x)}
/* a tab that closed comes first: its plan is nowhere else. act: [words, what to do] in place of the file, for a line about work that is safe; those come last */
function keepSay(id,text,plan,act){if(KEEPS.some(k=>k.id===id))return;const k={id,text,plan,act},n=q=>q.act?2:q.id.startsWith('shut')?0:1;KEEPS.push(k);KEEPS.sort((a,b)=>n(a)-n(b));keepBar()}
function keepDone(id){const i=KEEPS.findIndex(k=>k.id===id);if(i<0)return;KEEPS.splice(i,1);keepBar()}
