/* ================= underlay panel ================= */
function renderUnderPanel(){
  const el=$('#p-und');const u=S.underlay;if(u&&u.map)return mapPanel(el);
  if(!u||!u.src){el.innerHTML=`<p class="big">Floor plan underlay</p><p class="muted">Load the architect's floor plan as a PDF, PNG or JPEG. You can also drag the file onto the plan, or paste a screenshot with Ctrl V. Then set its scale and let the planner trace the walls and rooms. Nothing leaves this computer.</p><div class="row"><button class="btn sm primary" type="button" data-u="load">Load floor plan (PDF, PNG, JPEG)</button><button class="btn sm" type="button" data-u="pasteimg">Paste image</button></div><div class="sec">Site plan</div><p class="muted">Find the land on a map, draw round the plot, and build in it at true scale.</p><div class="row"><button class="btn sm primary" type="button" data-u="mapopen">Draw the plot on a map…</button></div><p class="muted" style="margin-top:10px">Or load a picture. A map with the plot drawn round in colour: it goes under the plan at the scale you give, and its outline becomes the site boundary.</p><div class="row"><button class="btn sm" type="button" data-u="site">Load a site plan (map)…</button></div>${u&&!u.src?'<p class="muted" style="margin-top:8px">This plan had an underlay that was too large for browser storage. Load the file again.</p>':''}`;return}
  const D=P.det,nDet=S.objs.filter(o=>o.det).length;
  const detHTML=`<div class="sec">Walls and rooms</div><p class="muted">Traces walls drawn as solid fill or as two parallel lines, places a door wherever the drawing shows a door swing, and turns each enclosed space into a room measured to the inside wall faces. ${u.calibrated?'':'<b>Set the scale first</b> so wall thickness is read correctly.'}</p>
  <div class="fld"><label>Thinnest wall (mm)<input type="number" id="d-tmin" value="${D.tmin}"></label><label>Thickest wall (mm)<input type="number" id="d-tmax" value="${D.tmax}"></label><label>Close openings up to (mm)<input type="number" id="d-gap" value="${D.gap}"></label><label style="display:flex;align-items:flex-end;gap:6px;color:var(--ink)"><input type="checkbox" id="d-rooms" style="width:auto"${D.rooms?' checked':''}> Make rooms</label><label style="display:flex;align-items:flex-end;gap:6px;color:var(--ink)"><input type="checkbox" id="d-doors" style="width:auto"${D.doors!==false?' checked':''}> Place doors</label><label style="display:flex;align-items:flex-end;gap:6px;color:var(--ink)"><input type="checkbox" id="d-cols" style="width:auto"${D.cols!==false?' checked':''}> Find columns</label><label style="display:flex;align-items:flex-end;gap:6px;color:var(--ink)"><input type="checkbox" id="d-wins" style="width:auto"${D.wins!==false?' checked':''}> Place windows</label></div>
  <div class="row"><button class="btn sm${u.calibrated?' primary':''}" type="button" data-u="detect">Detect in a box…</button><button class="btn sm" type="button" data-u="detall">Detect whole sheet</button>${nDet?`<button class="btn sm" type="button" data-u="undet">Remove traced (${nDet})</button>`:''}</div>
  <p class="muted" style="margin-top:6px">Drag a box around the building to skip the title block and notes. Check the result against the drawing. Undo removes it in one step.</p>`;
  const cal=calib&&calib.length===2?Math.hypot(calib[1][0]-calib[0][0],calib[1][1]-calib[0][1]):0;
  el.innerHTML=`<p class="big">Floor plan underlay</p><p class="muted">${esc(u.name||'')}</p>
  ${pdfDoc&&pdfDoc.numPages>1?`<div class="fld" style="margin-top:8px"><label>Page (of ${pdfDoc.numPages})<input type="number" min="1" max="${pdfDoc.numPages}" id="u-page" value="${u.page||1}"></label><label>&nbsp;<button class="btn sm" type="button" data-u="page">Show page</button></label></div>`:''}
  <div class="sec">Scale</div>
  ${calib?(calib.length<2?`<p class="muted">Click two points on the plan that are a known distance apart, such as a gridline spacing or a dimensioned wall.</p><div class="row"><button class="btn sm" type="button" data-u="cancel">Cancel</button></div>`:`<div class="fld"><label class="full">Real length between the points (mm)<input type="number" id="cal-len" placeholder="e.g. 8400"></label></div><p class="muted">Currently reads ${fmt(cal)} mm.</p><div class="row"><button class="btn sm primary" type="button" data-u="apply">Apply scale</button><button class="btn sm" type="button" data-u="cancel">Cancel</button></div>`)
   :`<p class="muted">${u.calibrated?'Calibrated. Check it with the Measure tool against a known dimension.':(u.sc?'Not calibrated yet. A PDF opens at an assumed 1:100.':'Not calibrated yet. An image has no scale, so set one from a dimension you know, such as a gridline spacing.')}</p><div class="row"><button class="btn sm${u.calibrated?'':' primary'}" type="button" data-u="cal">${u.calibrated?'Recalibrate':'Calibrate from two points'}</button></div>`}
  ${calib?'':detHTML}
  <div class="sec">Display</div>
  <label class="fld" style="display:block"><span class="muted">Opacity</span><input type="range" min="0.1" max="1" step="0.05" id="u-op" value="${u.op==null?0.6:u.op}"></label>
  <div class="row"><button class="btn sm" type="button" data-u="vis">${u.visible===false?'Show':'Hide'}</button><button class="btn sm${underMove?' on':''}" type="button" data-u="move">${underMove?'Done moving':'Move underlay'}</button><button class="btn sm" type="button" data-u="load">Replace</button><button class="btn sm" type="button" data-u="pasteimg">Paste image</button><button class="btn sm" type="button" data-u="del">Remove</button></div>
  <div class="sec">Site</div><div class="row"><button class="btn sm" type="button" data-u="sitefind">${u.site?'Edit the site outline…':'Find the site boundary on it…'}</button><button class="btn sm" type="button" data-u="mapopen">Draw the plot on a map…</button></div>
  <p class="muted" style="margin-top:10px">Saving the plan file stores the underlay inside it, so the file opens anywhere with the floor plan in place.</p>`;
}
$('#p-und').addEventListener('click',async e=>{const b=e.target.closest('[data-u]');if(!b)return;const a=b.dataset.u;const u=S.underlay;
  if(a==='load')$('#f-under').click();
  else if(a==='pasteimg'){try{const items=await navigator.clipboard.read();for(const it of items){const t=it.types.find(x=>/^image\//.test(x));if(t){const bl=await it.getType(t);loadUnderFile(new File([bl],'Pasted floor plan.'+(t.split('/')[1]||'png').replace('jpeg','jpg'),{type:t}));return}}toast('There is no image on the clipboard. Copy the floor plan image first.')}catch(err){toast('The browser blocked clipboard access. Click the plan and press Ctrl V instead.')}}
  else if(a==='page'){await renderPdfPage(num($('#u-page').value,1))}
  else if(a==='cal'){calib=[];underMove=false;setTool('select');renderUnderPanel();updateHint()}
  else if(a==='cancel'){calib=null;renderUnderPanel();updateHint();render()}
  else if(a==='apply'){const real=num($('#cal-len').value,0);const m=Math.hypot(calib[1][0]-calib[0][0],calib[1][1]-calib[0][1]);if(!(real>0)||m<1)return toast('Enter the real length in mm');checkpoint();const f=real/m;const p=calib[0];u.x=p[0]-(p[0]-u.x)*f;u.y=p[1]-(p[1]-u.y)*f;u.mpp*=f;u.calibrated=true;calib=null;
    /* walls and rooms traced from this drawing scale with it */
    const sc=q=>[Math.round(p[0]+(q[0]-p[0])*f),Math.round(p[1]+(q[1]-p[1])*f)];let nd=0;
    S.objs.forEach(o=>{if(!o.det)return;nd++;o.pts=o.pts.map(sc);if(o.t==='wall')o.th=Math.max(20,Math.round(o.th*f/10)*10)});clashDirty=true;
    syncUnder();updateHint();render();toast(`Scale set. ${fmt(real)} mm now matches.${nd?' Traced walls and rooms were rescaled too.':''}`)}
  else if(a==='detall'){readDetOpts();runDetect(null);return}
  else if(a==='detect'){readDetOpts();calib=null;underMove=false;setTool('select');detBox=true;updateHint();render();toast('Drag a box around the floor plan, or press Enter for the whole sheet')}
  else if(a==='undet'){checkpoint();S.objs=S.objs.filter(o=>!o.det);[...sel].forEach(id=>{if(!byId(id))sel.delete(id)});clashDirty=true;render();renderInspector();renderUnderPanel();toast('Traced walls and rooms removed')}
  else if(a==='vis'){checkpoint();u.visible=u.visible===false;syncUnder()}
  else if(a==='move'){underMove=!underMove;calib=null;if(underMove)setTool('select');renderUnderPanel();updateHint()}
  else if(a==='del'){checkpoint();S.underlay=null;underMove=false;calib=null;syncUnder();updateHint()}
});
$('#p-und').addEventListener('input',e=>{if(e.target.id==='u-op'&&S.underlay){S.underlay.op=num(e.target.value,0.6);updateUnderImg();markDirty()}});
$('#p-und').addEventListener('change',e=>{if(/^d-/.test(e.target.id))readDetOpts()});
function readDetOpts(){const g=(id,d)=>{const el=$('#'+id);return el?num(el.value,d):d};const D=P.det;
  D.tmin=Math.max(20,g('d-tmin',D.tmin));D.tmax=Math.max(D.tmin+10,g('d-tmax',D.tmax));D.gap=Math.max(0,g('d-gap',D.gap));const r=$('#d-rooms');if(r)D.rooms=r.checked;const dr=$('#d-doors');if(dr)D.doors=dr.checked;const dc=$('#d-cols');if(dc)D.cols=dc.checked;const dw=$('#d-wins');if(dw)D.wins=dw.checked;savePrefs()}
$('#p-und').addEventListener('keydown',e=>{if(e.target.id==='cal-len'&&e.key==='Enter'){e.preventDefault();$('[data-u="apply"]').click()}});
$('#f-under').addEventListener('change',e=>{const f=e.target.files[0];e.target.value='';if(f)loadUnderFile(f)});

