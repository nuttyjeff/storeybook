/* ================= drop files / library ================= */
const mainEl=$('#main');let dragDepth=0;
mainEl.addEventListener('dragenter',e=>{if([...e.dataTransfer.types].includes('Files')){dragDepth++;$('#drop').hidden=false}});
mainEl.addEventListener('dragleave',e=>{if([...e.dataTransfer.types].includes('Files')){dragDepth=Math.max(0,dragDepth-1);if(!dragDepth)$('#drop').hidden=true}});
mainEl.addEventListener('dragover',e=>{e.preventDefault()});
mainEl.addEventListener('drop',dropIn);
/* while several files are opened together: what is told of the one being opened (310, 483), for the closing message, which would cover it */let OPEN_SAID=null;
async function dropIn(e){e.preventDefault();dragDepth=0;$('#drop').hidden=true;
  const li=e.dataTransfer.getData('text/osk-lib');
  if(li!==''){const l=LIB[+li];if(!l)return;if(l.missing)return toast('This set uses items that are not in the library.');const w=toWorld(e);const keep=[placeLib,placeRot];placeLib=l;placeRot=0;const gh=ghostAt(w,e.altKey);placeLib=keep[0];placeRot=keep[1];addObjs(gh.objs,true);showTab('sel');return}
  const f=e.dataTransfer.files[0];if(!f)return;
  if(/\.json$/i.test(f.name)){const all=[...e.dataTransfer.files];if(all.length<2){openPlanText(await f.text(),null,f.name);return}
    /* several plans at once: one after the other, each in its tab, and what was not opened is said */const ok=[],no=[],told=new Map(),nms=L=>L.slice(0,4).join(', ')+(L.length>4?` and ${L.length-4} more`:'');for(const q of all){if(!/\.json$/i.test(q.name)){no.push(q.name);continue}let r;const said=[];try{const t=await q.text();OPEN_SAID=said;r=await openPlanText(t,null,q.name)}catch(x){r=String(x&&x.message||x)}finally{OPEN_SAID=null}if(r&&typeof r!=='string'){ok.push(q.name);new Set(said).forEach(n=>told.set(n,(told.get(n)||[]).concat(q.name)))}else no.push(q.name+(r?` (${r.replace(/\.$/,'')})`:''))}
    const head=[ok.length?`Opened ${nms(ok)}`:'',no.length?`Not opened: ${nms(no)}`:''].filter(Boolean).join('. ');if(told.size)notice(head,[...told].map(([n,L])=>`${nms(L)}: ${n}`),'');else toast(head)}
  else if(/\.csv$/i.test(f.name))importLib(await csvText(f),f.name);
  else{/* the list is empty once the drop is over */const all=[...e.dataTransfer.files],pdf=all.some(q=>/\.pdf$/i.test(q.name)||q.type==='application/pdf');if(!(pdf&&await kitPart()&&await KITX.kskDrop(all)))loadUnderFile(f)}
}
/* a file let go of outside the drawing: on the top bar and the tabs it opens as it does on the drawing. Anywhere else nothing happens; the browser no longer takes the file for itself */
{const at=e=>e.target&&e.target.closest,files=e=>!e.defaultPrevented&&e.dataTransfer&&[...e.dataTransfer.types].includes('Files')&&!(at(e)&&e.target.closest('input[type=file]')),bar=e=>!!(at(e)&&e.target.closest('.app>header.top,.app>.ptabs'));
  document.addEventListener('dragover',e=>{if(!files(e))return;e.preventDefault();if(!bar(e))e.dataTransfer.dropEffect='none'});document.addEventListener('drop',e=>{if(!files(e))return;if(bar(e))dropIn(e);else e.preventDefault()})}

