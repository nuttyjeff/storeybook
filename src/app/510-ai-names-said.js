/* ================= which floor a new room name is on =================
   Floors that share a layout keep the names of their rooms each (070), so a name set by an AI, a pasted answer or a pin is on the floor it was set on and no other, unless every floor was asked for.
   The commands answer "edited" and no more, so the reply says it here, measured from the plan before and after and not from what the AI claims (25 Dec 2026) */
const NAMED_RX=/(?:is the name|new names are) on .+ only: .+ keeps? (?:theirs|its own)\.$/;
/* said for the person: nothing the AI has to look at again, so no further request is sent for it (530) */
const SAID_RX=/which shares? this layout\.$|^The planting of the garden was set out again/,infoAsk=L=>L.some(t=>!NAMED_RX.test(t)&&!SAID_RX.test(t));
/* the rooms of the layout that floors share, floor by floor: {floor id: Map(room id, name)} */
function rmNames(plan){const live=!plan||plan===S,p=plan||S,b=p.bld,o=new Map();if(!b||live&&roofMode||b.levels.length<2)return o;b.levels.forEach(l=>{if(l.unique)return;const m=new Map(),nm=live&&l.id===b.active?null:l.names||{};(nm?b.typical||[]:p.objs).forEach(q=>{if(q.t==='room')m.set(q.id,nm&&nm[q.id]!=null?nm[q.id]:q.name)});o.set(l.id,m)});return o}
/* '' when nothing was named, or every floor that has the room was */
function rmNamedSay(was,now){const nm=levelNames(S.bld),by=new Map(),ids=new Set();now.forEach(m=>m.forEach((n,id)=>ids.add(id)));
  ids.forEach(id=>{const on=[],keep=[];let name='';now.forEach((m,l)=>{const w=was.get(l);if(!w||!w.has(id)||!m.has(id))return;if(w.get(id)!==m.get(id)){on.push(nm[l]);name=m.get(id)}else if(m.get(id)!==name)keep.push(nm[l])});if(!on.length||!keep.length)return;const k=JSON.stringify([on,keep]);if(!by.has(k))by.set(k,[]);by.get(k).push(name)});
  const L=(F,x)=>F.length>5?`${x?'the other ':''}${F.length} floors`:floorList(F);
  return[...by].slice(0,4).map(([k,N])=>{const[on,keep]=JSON.parse(k);return`${N.length>1?'The new names are':`${String(N[0]).slice(0,60)} is the name`} on ${L(on)} only: ${L(keep,1)} ${keep.length>1?'keep theirs':'keeps its own'}.`}).join(' ')}
let NAMED_IN=0;{const run=aiRun;aiRun=function(){if(NAMED_IN)return run.apply(this,arguments);NAMED_IN++;try{const a=rmNames(),r=run.apply(this,arguments),t=a.size>1?rmNamedSay(a,rmNames()):'';if(t&&r&&r.info)r.info.push(t);return r}finally{NAMED_IN--}}}
