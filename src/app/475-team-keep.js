/* ================= the design team works on a copy: what the person does meanwhile stays =================
   teamMark (476) says whether the building was changed while the team worked: then the result goes to a new tab. Notes, pins, cost settings, the padlock, the drawing underneath and the
   like do not move a wall, so they do not send the result away. They were lost instead, because the result was the whole plan as it stood at the start. run.from is that start: where the
   person has changed one of these since, theirs is kept, and where only the team has, the team's */
const RUN_LIVE=['snaps','revs','underlay','locked','ailog'],RUN_NOT=new Set(['objs','extraObjs','bld','name','north','pid','v','rs','oc','_sync',...RUN_LIVE]);
const runFrom=p=>{const q={};Object.keys(p).forEach(k=>{if(!RUN_NOT.has(k))q[k]=p[k]});return clone(q)};
function runKeep(R,run){const b=run.from;RUN_LIVE.forEach(k=>{if(S[k]===undefined)delete R[k];else R[k]=clone(S[k])});
  /* a run kept from before this was recorded: what the team never writes */if(!b){['notes','pins','cost'].forEach(k=>{if(S[k]===undefined)delete R[k];else R[k]=clone(S[k])});return R}
  new Set([...Object.keys(b),...Object.keys(S),...Object.keys(R)]).forEach(k=>{if(RUN_NOT.has(k))return;const v=syncMerge(b[k],R[k],S[k]);if(v===undefined)delete R[k];else R[k]=clone(v)});return R}
