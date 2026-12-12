/* ---- preview: changes are applied, highlighted against the plan before them, and wait for Accept or Undo ---- */
function aiPre(){if(AI.pending)aiAccept();syncFloorOut(S);const base=aiIssues().keys;const s0=clone(S);if(roofMode)syncFloorIn(s0);return{base,roof:roofMode,S:s0,past:past.slice(),future:future.slice(),bytes:pastBytes,str:snapState(),data:snapData()}}
/* a problem as the model is told it (codes, ids, coordinates, fix commands) put in words for the person reading the chat */
function aiPlain(t){let u=String(t);const nameOf=(code,id)=>{const o=byId(id);return o?(o.t==='room'?`"${o.name}"`:(o.name||code)):code};
  /* lists of items: "DR900 id x at (1,2); DR900 id y at (1,2)" becomes "2 × Door 900" */
  u=u.replace(/((?:[\w.]+ id \w+ at \(-?\d+,-?\d+\)(?:; )?)+)/g,m=>{const c=new Map();m.split('; ').forEach(x=>{const k=/^([\w.]+) id (\w+)/.exec(x);if(!k)return;const n=nameOf(k[1],k[2]);c.set(n,(c.get(n)||0)+1)});return[...c].map(([n,k])=>k>1?`${k} × ${n}`:n).join(', ')});
  u=u.replace(/door id \w+ at \(-?\d+,-?\d+\)/g,'a door').replace(/ ?\(id \w+\)/g,'').replace(/ It is on the typical layout[^]*$/,' Delete it, or put the entrance door on the ground floor only.').replace(/ Fix:[^]*$/,'');
  u=u.replace(/clash(es)? with other furniture/,(m,e)=>(e?'overlaps':'overlap')+' something else').replace(/(\d+) x (\d+) mm/g,(m,a,b)=>`${(a/1000).toFixed(1)} m × ${(b/1000).toFixed(1)} m`).replace(/\((-?\d+),(-?\d+)\)/g,(m,x,y)=>`${(x/1000).toFixed(1)} m, ${(y/1000).toFixed(1)} m from the origin`);
  if(/overlap something else|overlaps something else/.test(u))u+=' They show in red on the plan.';return u}
/* the list of changes, counted: "58 walls · 4 columns · 12 doors" */
function aiLogSum(log){const c=new Map(),pre=new Set();log.forEach(x=>{const m=/^(\d+) (.+)$/.exec(x);if(m){pre.add(m[2]);c.set(m[2],(c.get(m[2])||0)+ +m[1])}else c.set(x,(c.get(x)||0)+1)});return[...c].map(([n,k])=>pre.has(n)?`${k} ${n}`:k>1&&!/\s/.test(n)?`${k} ${n}s`:k>1?`${k} × ${n}`:n).join(' · ')}
function aiShow(pre,reply,log,err,prompt,issues,rounds){if(!log.length){aiAddMsg('ai',reply||'No changes.',err);return}
  AI.pending={pre,n:log.length,prompt,issues:issues||[]};sel.clear();renderFloorUI();cmpWith(pre.data,'before AI',null);fit();renderInspector();if(is3D)build3D();
  const chk=issues==null?'':issues.length?`\n\nChecked ${rounds?`and corrected ${rounds} time${rounds>1?'s':''}`:'once'}. ${issues.length} problem${issues.length>1?'s':''} left:\n• ${issues.slice(0,6).map(aiPlain).join('\n• ')}${issues.length>6?`\n• and ${issues.length-6} more`:''}`:`\n\nChecked${rounds?` and corrected ${rounds} time${rounds>1?'s':''}`:''}: no clashes, nothing outside its room, doors on walls.`;
  aiAddMsg('ai',(reply||'Done.')+chk,err,log);aiBar();/* on a phone the panel covers the plan and the Accept bar, so it steps aside to show the preview */if(matchMedia('(max-width:820px)').matches&&!$('#ai-panel').hidden){aiClose();toast(`AI preview: ${log.length} change${log.length>1?'s':''}. Accept or Undo at the top. Open the assistant to read the reply.`)}}
/* one answer applied as a preview, with the checks reported but no correction rounds */
function aiApply(j,prompt){const pre=aiPre();const res=aiRun(j.commands);if(res.info.length)j.reply=(j.reply||'')+'\n\n'+res.info.join('\n');aiShow(pre,j.reply,res.log,res.err,prompt,res.log.length?aiIssues(pre.base):null,0)}
