/* ================= design review: a corridor that runs too far past its last way out (26 Dec 2026) =================
   The architect's note said "Corridor 2 runs 24.9 m past its last exit, and 15 m is allowed" and the list of what must be fixed had no word of it. The rule is in use (ARC-08), so it is a must-fix like the walk to an exit.
   Measured as the note measures it (cnPastOf, 487-consult-a-state.js): the part of a corridor from which every other way on is reached only by going through the last one. slack: how far off that measure can be, mm */
const PAST={plain:15000,spr:20000,slack:500};
REVIEW_CHECKS.push({id:'arch.past',disc:'arch',run(){const out=[];if(!S.bld)return out;let spr=false;try{spr=!!archSpr()}catch(e){}const lim=spr?PAST.spr:PAST.plain;
  archFloorSet().forEach(f=>cnPastOf(f).forEach(({r,d})=>{if(d==null||d<=lim+PAST.slack)return;f.names.forEach(n=>out.push({id:'arch.past.'+n+'.'+r.id,disc:'arch',sev:'must',rule:'ARC-08',floor:n,ids:[r.id],at:centroid(r.pts),text:`${r.name||'The corridor'} runs ${(d/1000).toFixed(1)} m past its last way out; rule ARC-08 allows ${lim/1000} m ${spr?'with':'without'} sprinklers.`,fix:null}))}));return out}});
