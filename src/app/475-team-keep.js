/* ================= the design team works on a copy: what the person does meanwhile stays =================
   teamMark (476) says whether the building was changed while the team worked: then the result goes to a new tab. Notes, pins, cost settings, the padlock, the drawing underneath and the
   like do not move a wall, so they do not send the result away. They were lost instead, because the result was the whole plan as it stood at the start. run.from is that start: where the
   person has changed one of these since, theirs is kept, and where only the team has, the team's */
const RUN_LIVE=['snaps','revs','underlay','locked','ailog'],RUN_NOT=new Set(['objs','extraObjs','bld','name','north','pid','v','rs','oc','_sync',...RUN_LIVE]);
const runFrom=p=>{const q={};Object.keys(p).forEach(k=>{if(!RUN_NOT.has(k))q[k]=p[k]});return clone(q)};
function runKeep(R,run){const b=run.from;RUN_LIVE.forEach(k=>{if(S[k]===undefined)delete R[k];else R[k]=clone(S[k])});
  /* a run kept from before this was recorded: what the team never writes */if(!b){['notes','pins','cost'].forEach(k=>{if(S[k]===undefined)delete R[k];else R[k]=clone(S[k])});return R}
  new Set([...Object.keys(b),...Object.keys(S),...Object.keys(R)]).forEach(k=>{if(RUN_NOT.has(k))return;const v=syncMerge(b[k],R[k],S[k]);if(v===undefined)delete R[k];else R[k]=clone(v)});return R}
/* what the person changed since the start (notes, pins, costs, the padlock and the like), put into q, a plan of before the team's work. Says which fields it changed */
function runMine(q,run,now){const b=run.from,L=[];RUN_LIVE.forEach(k=>{if(syncEq(q[k],now[k]))return;L.push(k);if(now[k]===undefined)delete q[k];else q[k]=clone(now[k])});
  if(b)new Set([...Object.keys(b),...Object.keys(now)]).forEach(k=>{if(RUN_NOT.has(k)||syncEq(b[k],now[k]))return;const v=syncMerge(b[k],q[k],now[k]);L.push(k);if(v===undefined)delete q[k];else q[k]=clone(v)});return L}
/* the same, in the state Undo goes back to */
function runFold(pre,run,now){const L=runMine(pre.S,run,now);if(!L.length)return;const o=JSON.parse(pre.str),p=pre.S;L.forEach(k=>{if(k==='underlay')o.u=p.underlay?Object.assign({},p.underlay,{src:null}):null;else if(k in o)o[k]=p[k]===undefined?(k==='notes'?'':k==='pins'?[]:null):p[k]});pre.bytes=pre.bytes||0;pre.str=JSON.stringify(o);pre.dirty=true}
/* and in what is saved while the design of a whole building goes on over its first preview (planKept, 585) */
function runSaved(q,pre,live){const run=WHOLE.run;if(!run||!run.from||WHOLE.pre!==pre)return q;const c=Object.assign({},q);return runMine(c,run,live).length?c:q}
