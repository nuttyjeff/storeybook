/* ================= a plan file and the plan it came from =================
   Whoever saves to a file, works on, and opens that file again tomorrow has one plan and not two. So a plan remembers the files it was in, by a fingerprint of what they held: in its marks (the
   tab's _sync.files, My plans' files), and a saved file carries the list too ("filed"), for the way to another computer and back. A file My plans' copy was in is older than that copy; a file that
   was in My plans' copy is later. A fingerprint tells nothing of the plan; one that is wrong or missing only means there is no proof */
const FILES_N=20,fileList=(...L)=>[...new Set(L.flatMap(l=>Array.isArray(l)?l:[]).filter(x=>typeof x==='string'&&/^[0-9a-z]{4,24}$/.test(x)).reverse())].slice(0,FILES_N).reverse();
/* a plan as two are compared: not its id, nor which floor is open. The picture under it is apart (picOther) */
function planForm(q){ensureBld(q);if(q.bld.levels.length===1)q.bld.levels[0].id='one';delete q.pid;delete q.filed;if(q.underlay)delete q.underlay.uid;return planNorm(q)}
/* everything in a is in b, just so; b may have more (what opening a file fills in) */const planIn=(a,b)=>a&&typeof a==='object'?!!b&&typeof b==='object'&&(!Array.isArray(a)||Array.isArray(b)&&a.length===b.length)&&Object.keys(a).every(k=>planIn(a[k],b[k])):a===b;
/* a has a picture under it that b has not */const picOther=(a,b)=>{const p=a.underlay&&a.underlay.src;return!!p&&p!==(b.underlay&&b.underlay.src)};
/* what a plan holds, as a short text, however old the file it is in */
function fileHash(p){const s=planForm(Object.assign(blankPlan(),migratePlan(clone(p),true).plan));
  let a=0xdeadbeef,b=0x41c6ce57;for(let i=0;i<s.length;i++){const c=s.charCodeAt(i);a=Math.imul(a^c,2654435761);b=Math.imul(b^c,1597334677)}a=Math.imul(a^a>>>16,2246822507)^Math.imul(b^b>>>13,3266489909);b=Math.imul(b^b>>>16,2246822507)^Math.imul(a^a>>>13,3266489909);
  return(4294967296*(2097151&b)+(a>>>0)).toString(36)+s.length.toString(36)}
/* the separate plan a file becomes when nothing tells which is the later: one and the same for the same file. n: the next, when that one is open too and has been worked on */
const fileId=(pid,h,n)=>(String(pid).slice(0,40)+'-f'+h).slice(0,61)+(n>1?'-'+n:'');
/* this tab goes on from what My plans holds */
function planKnown(t,pid,r){PLANS.know(pid,verTag(r));t.files=fileList(t.files,r.files)}
/* a plan has been written to a file: text as it will be there, and after that it is remembered */
function fileText(t,text){const h=fileHash(JSON.parse(text)),L=fileList(t.files,[h]);return{text:text.slice(0,-1)+',"filed":'+JSON.stringify(L)+'}',done(){fileIn(t,h)}}}
function fileIn(t,h){if(!tabs.includes(t)||(t.files||[]).includes(h))return;t.files=fileList(t.files,[h]);planBoth(t)}
/* the file opened is a plan that is on a tab already: that tab, and not a second one. Only when the tab holds all the file would open with, as it stands: brought up to date, its picture too.
   What opening tells of the file is told all the same (that it is of an older version, what was changed or left out: also), and the view is the one it was saved in */
function fileOnTab(m,handle,also){const plan=m.plan,pid=plan.pid;if(!pid||!tabs.some(t=>String((t===curTab?S:t.S).pid).startsWith(String(pid).slice(0,40))))return false;let h,f;try{h=fileHash(plan);f=JSON.parse(planForm(clone(plan)))}catch(e){return false}
  const a=planTab(pid),has=t=>{try{const K=planKept(t===curTab?S:t.S),q=JSON.parse(planTextOf(K));if(picOther(plan,K)||fileHash(q)!==h)return false;/* the file's list has these with the others */if(K.extraObjs)q.extraObjs=clone(K.extraObjs);return planIn(JSON.parse(planForm(q)),f)}catch(e){return false}},t=[a,...[1,2,3,4,5].map(n=>planTab(fileId(pid,h,n)))].find(t=>t&&has(t));if(!t)return false;
  if(t!==curTab)switchTab(t);if(handle&&!fileHandle&&t===a){fileHandle=handle;dirty=false;setStatus()}fileIn(t,h);
  const v=plan.lookDisc===undefined?discHas(S)?'arch':'':Object.keys(DISC_N).includes(plan.lookDisc)?plan.lookDisc:'',see=!EXM.on&&!SHW.line&&v!==DISC_VIEW;if(see)discSet(v);
  const say=`"${S.name}" is open already, and this file is that plan${t===a?'':', opened before as a separate one'}`,old=m.fileV<PLAN_V?oldSay(m.fileV):'';if(m.notes.length||old)notice(say,m.notes.concat(see&&v?[discSay().slice(2)]:[]),old);else {const d=see?discSay():'';toast(say+(also?'. '+also+d.slice(1):d))};return true}
const oldSay=v=>`Saved with an older version (plan format ${v}) and upgraded. Save to keep the upgrade.`;
