/* ================= drop files / library ================= */
const mainEl=$('#main');let dragDepth=0;
mainEl.addEventListener('dragenter',e=>{if([...e.dataTransfer.types].includes('Files')){dragDepth++;$('#drop').hidden=false}});
mainEl.addEventListener('dragleave',e=>{if([...e.dataTransfer.types].includes('Files')){dragDepth=Math.max(0,dragDepth-1);if(!dragDepth)$('#drop').hidden=true}});
mainEl.addEventListener('dragover',e=>{e.preventDefault()});
mainEl.addEventListener('drop',async e=>{e.preventDefault();dragDepth=0;$('#drop').hidden=true;
  const li=e.dataTransfer.getData('text/osk-lib');
  if(li!==''){const l=LIB[+li];if(!l)return;if(l.missing)return toast('This set uses items that are not in the library.');const w=toWorld(e);const keep=[placeLib,placeRot];placeLib=l;placeRot=0;const gh=ghostAt(w,e.altKey);placeLib=keep[0];placeRot=keep[1];addObjs(gh.objs,true);showTab('sel');return}
  const f=e.dataTransfer.files[0];if(!f)return;
  if(/\.json$/i.test(f.name))openPlanText(await f.text(),null,f.name);
  else if(/\.csv$/i.test(f.name))importLib(await f.text(),f.name);
  else{/* the list is empty once the drop is over */const all=[...e.dataTransfer.files],pdf=all.some(q=>/\.pdf$/i.test(q.name)||q.type==='application/pdf');if(!(pdf&&await kitPart()&&await KITX.kskDrop(all)))loadUnderFile(f)}
});

