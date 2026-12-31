/* ================= save / open ================= */
/* while a change is a preview, the plan from before it (585) */function planJSON(){return onKept(planText)}
function planText(){syncFloorOut(S);
  /* objects from newer versions go back where they came from */
  const out=Object.assign({},discOut(S,/* a campus file writes each plan in turn: each with its own view */tabs.find(t=>t!==curTab&&(t.S===S||t.aiPend&&t.aiPend.pre.S===S))||curTab),{app:'layout-planner',appVersion:APP_VERSION,v:Math.max(PLAN_V,num(S.v,PLAN_V)),saved:new Date().toISOString()});
  const baseObjs=roofMode?activeStored():S.objs,X=extraBack(S);
  out.objs=X?baseObjs.concat(X.open):baseObjs;if(X)out.bld=X.bld;delete out.extraObjs;
  return JSON.stringify(out)}
/* a file takes a moment to write, and another tab may be on screen by then: the file and its mark belong to the tab that was saved (26 Dec 2026: the other plan was marked saved, and this one lost its file) */
async function savePlan(asNew){nameKeep();const t=curTab,P0=S,ed=t.edN||0,here=()=>t===curTab,hOf=()=>here()?fileHandle:t.fileHandle,hSet=h=>{if(here())fileHandle=h;else t.fileHandle=h};
  const autoSnap=P.snapOnSave?snapTake('Save '+new Date().toLocaleString(),true):null;
  const name=(S.name||'plan').replace(/[\\/:*?"<>|]+/g,'-')+'.json';keptPins();const F=fileText(curTab,planJSON()),text=F.text,kept=keptPre(S),rev=PLAN_REV,
    /* the mark follows what the file holds: a change made, or accepted, while it was being written is not in it */done=()=>{F.done();if(kept)kept.pre.dirty=false;if(here()){if(PLAN_REV===rev)dirty=false}else if((t.edN||0)===ed)t.dirty=false},also=kept?'. '+KEPT_SAY:'';
  if(window.showSaveFilePicker){
    try{let h=hOf();if(!h||asNew){h=await window.showSaveFilePicker({suggestedName:name,types:[{description:'Plan file',accept:{'application/json':['.json']}}]});hSet(h)}
      const w=await h.createWritable();await w.write(text);await w.close();done();if(here())AS.fileAt=Date.now();setStatus();toast((here()?'Saved to ':`"${P0.name}" saved to `)+h.name+also);return}
    catch(e){if(e&&e.name==='AbortError'){if(autoSnap){const L=P0.snaps||[],i=L.indexOf(autoSnap);if(i>=0)L.splice(i,1);if(here())keptBoth('snaps',L=>{const j=L.indexOf(autoSnap);if(j>=0)L.splice(j,1)})}return}hSet(null)}
  }
  download(name,text,'application/json');done();if(here())AS.fileNote='file copy downloaded '+new Date().toLocaleTimeString([],{hour:'2-digit',minute:'2-digit'});setStatus();toast('Plan file downloaded'+also);
}
async function openPlan(){
  if(window.showOpenFilePicker){try{const[h]=await window.showOpenFilePicker({types:[{description:'Plan file',accept:{'application/json':['.json']}}]});const f=await h.getFile();openPlanText(await f.text(),h,f.name);return}catch(e){if(e&&e.name==='AbortError')return}}
  $('#f-plan').click();
}
$('#f-plan').addEventListener('change',async e=>{const f=e.target.files[0];e.target.value='';if(f){try{openPlanText(await f.text(),null,f.name)}catch(x){toast('Could not read that file: '+(x&&x.message||x))}}});
/* more: added to what is open, though it is open already */function openPlanText(text,handle,name,stored,more){
  try{let o;if(text.length>PLAN_TEXT)throw new Error('It is '+Math.round(text.length/1048576)+' MB, far bigger than any plan. Nothing was opened.');try{o=JSON.parse(text)}catch(e){/* say what it is, not what it fails to parse as (audit X11: a .dwg or a PDF opened as a plan said "not valid JSON") */throw new Error(/\.(pdf|png|jpe?g|gif|webp|bmp|tiff?|dwg|dxf|skp|ifc|rvt)$/i.test(name||'')?'It is a drawing, not a StoreyBook plan. To trace over it, use ⋮ › Load floor plan (PDF, PNG or JPEG).':'It is not a StoreyBook plan file (.json), or it is damaged.')}
    if(tooDeep(o,60))throw new Error('It is nested far deeper than any plan and looks damaged.');
    /* a site and its blocks, whoever saved it last (483-site-1-open.js) */if(siteFileIs(o)){CAMP.adding=false;return siteOpen(o,handle,name||'the site file',stored)}
    if(o&&o.campus&&Array.isArray(o.plans)){CAMP.adding=false;campusOpenText(o,name||'the campus file');campusUI();return true}
    if(o&&typeof o==='object'&&!planSizeOk(o,o.name||name,stored)){CAMP.adding=false;return}
    const filed=o&&o.filed;if(o)delete o.filed;const m=migratePlan(o);/* a file from before the wall thickness was kept in the plan: 150 mm, and said once; one kept in this browser had this browser's */const noT=m.plan.wallT===undefined;if(noT)m.plan.wallT=stored?P.wallNew:WALL_T;const tSay=noT&&!stored&&m.plan.bld&&(m.plan.objs.some(q=>q.t==='room'&&!q.nowall)||m.plan.bld.levels.some(l=>(l.base||[]).some(q=>q.t==='room'&&!q.nowall)))?`This file does not say how thick its room walls are, so ${WALL_T} mm is used. Change it in Settings; it is saved in the file from now on.`:'';if(tSay&&m.notes.length)m.notes.push(tSay);if(!o.name)m.plan.name=name.replace(/\.json$/i,'');
    if(OPEN_SAID)OPEN_SAID.push(...(m.notes.length?m.notes.concat(m.fileV<PLAN_V?oldSay(m.fileV):[]):tSay?[tSay]:[]));
    if(!stored&&!more&&!CAMP.adding&&fileOnTab(m,handle,tSay))return true;
    lineKeep();leaveRoof();if(!curUntouched()||curTab.inSite)newTab(blankPlan());S=m.plan;curTab.S=S;past=[];pastBytes=0;future=[];ensureBld(S);setTimeout(renderFloorUI,0);
    if(S.underlay&&S.underlay.src){S.underlay.uid=S.underlay.uid||uid();underCache[S.underlay.uid]=S.underlay.src}
    pdfDoc=null;fileHandle=handle||null;sel.clear();clashDirty=true;$('#pname').value=S.name;syncLock();syncUnder();discOpen(discFile(S));fit();/* opened while 3D or the Building view is on: seen whole there too, not from where the last plan was looked at */frameNext();renderInspector();/* in 3D the camera goes to the building that was opened: it stood where the plan before it was, perhaps inside this one */if(is3D&&T3){if(WALK.on)walkStop(true);T3.framed=false;build3D()}
    dirty=!handle;AS.fileNote=handle?'':'opened from '+name;/* kept in this browser straight away: a file opened and not yet edited comes back on reload, and other windows see it */twinCheck(curTab,stored,filed);autosave();setStatus();
    if(m.notes.length&&!m.plan.blocks)notesTold(S.pid,m.notes.filter(n=>n!==tSay));if(m.notes.length)notice('Opened '+name,m.notes,m.fileV<PLAN_V?oldSay(m.fileV):'');else toast('Opened '+name+(tSay?'. '+tSay+discSay().slice(1):discSay()));
    if(CAMP.adding){CAMP.adding=false;if(!o.site)campusPlaceNew();setTimeout(campusUI,0)}/* true: opened (470) */return true
  }catch(e){CAMP.adding=false;toast('Could not open that file: '+e.message);return e.message}
}

