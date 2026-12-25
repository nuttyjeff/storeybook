/* ================= a plan file and the plan it came from =================
   Whoever saves to a file, works on, and opens that file again tomorrow has one plan and not two. So a plan remembers the files it was in, by a fingerprint of what they held: in its marks (the
   tab's _sync.files, My plans' files), and a saved file carries the list too ("filed"), for the way to another computer and back. A file My plans' copy was in is older than that copy; a file that
   was in My plans' copy is later. A fingerprint tells nothing of the plan; one that is wrong or missing only means there is no proof */
const FILES_N=20,fileList=(...L)=>[...new Set(L.flatMap(l=>Array.isArray(l)?l:[]).filter(x=>typeof x==='string'&&/^[0-9a-z]{4,24}$/.test(x)).reverse())].slice(0,FILES_N).reverse();
/* what a plan holds, as a short text: not its id, which floor is open, or how it was written down */
function fileHash(p){const q=Object.assign(blankPlan(),migratePlan(clone(p),true).plan);ensureBld(q);if(q.bld.levels.length===1)q.bld.levels[0].id='one';delete q.pid;delete q.filed;if(q.underlay)delete q.underlay.uid;const s=planNorm(q);
  let a=0xdeadbeef,b=0x41c6ce57;for(let i=0;i<s.length;i++){const c=s.charCodeAt(i);a=Math.imul(a^c,2654435761);b=Math.imul(b^c,1597334677)}a=Math.imul(a^a>>>16,2246822507)^Math.imul(b^b>>>13,3266489909);b=Math.imul(b^b>>>16,2246822507)^Math.imul(a^a>>>13,3266489909);
  return(4294967296*(2097151&b)+(a>>>0)).toString(36)+s.length.toString(36)}
/* the separate plan a file becomes when nothing tells which is the later: one and the same for the same file */
const fileId=(pid,h)=>(String(pid).slice(0,40)+'-f'+h).slice(0,64);
/* this tab goes on from what My plans holds */
function planKnown(t,pid,r){PLANS.know(pid,verTag(r));t.files=fileList(t.files,r.files)}
/* a plan has been written to a file: text as it will be there, and after that it is remembered */
function fileText(t,text){const h=fileHash(JSON.parse(text)),L=fileList(t.files,[h]);return{text:text.slice(0,-1)+',"filed":'+JSON.stringify(L)+'}',done(){fileIn(t,h)}}}
function fileIn(t,h){if(!tabs.includes(t)||(t.files||[]).includes(h))return;t.files=fileList(t.files,[h]);planBoth(t)}
/* the file opened is a plan that is on a tab already, with nothing different: that tab, and not a second one */
function fileOnTab(plan,handle){const pid=plan.pid;if(!pid||!tabs.some(t=>String((t===curTab?S:t.S).pid).startsWith(String(pid).slice(0,40))))return false;let h;try{h=fileHash(plan)}catch(e){return false}
  const a=planTab(pid),has=t=>{try{return fileHash(JSON.parse(planTextOf(planKept(t===curTab?S:t.S))))===h}catch(e){return false}},t=a&&has(a)?a:planTab(fileId(pid,h));if(!t)return false;
  if(t!==curTab)switchTab(t);if(handle&&!fileHandle&&t===a){fileHandle=handle;dirty=false;setStatus()}fileIn(t,h);toast(`"${S.name}" is open already, and this file is that plan${t===a?'':', opened before as a separate one'}`);return true}
