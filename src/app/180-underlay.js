/* ================= underlay ================= */
const uimg=$('#under-img');
function syncUnder(){const u=S.underlay;mapSeal(u);if(u&&u.src){uimg.setAttribute('href',u.src)}else{uimg.removeAttribute('href')}updateUnderImg();if(!$('#p-und').hidden)renderUnderPanel()}
function updateUnderImg(){mapGroundUI();
  const u=S.underlay;if(!u||!u.src||u.visible===false||!LY('under')){uimg.style.display='none';return}
  uimg.style.display='';uimg.setAttribute('x',u.x);uimg.setAttribute('y',u.y);uimg.setAttribute('width',u.w*u.mpp);uimg.setAttribute('height',u.h*u.mpp);uimg.setAttribute('opacity',u.op==null?0.6:u.op);if(u.rot)uimg.setAttribute('transform',`rotate(${u.rot} ${u.x+u.w*u.mpp/2} ${u.y+u.h*u.mpp/2})`);else uimg.removeAttribute('transform');
  const th=document.documentElement.dataset.theme;const dark=th==='dark'||(th!=='light'&&matchMedia('(prefers-color-scheme: dark)').matches);
  uimg.style.filter=(P.inv&&dark)?'invert(1) hue-rotate(180deg)':'';
}
let pdfDoc=null,pdfName='';
/* the PDF each underlay came from, by the underlay's own id: after Undo, or in another tab, the page box and the sharp pictures are of the drawing that is under the plan and not of the last one loaded */
const underPdf={},underDoc=u=>u&&u.page>0&&underPdf[u.uid]||null;
/* why a PDF did not open, and what to do */
const pdfWhy=(e,n)=>e&&e.name==='PasswordException'?`${n} is locked with a password. Save a copy without one and use that.`:e&&e.name==='InvalidPDFException'?`${n} is damaged or is not a PDF. Open it in a PDF reader and save it again.`:`${n} could not be read: ${e&&e.message||e}`;
function pdfLib(){
  const lib=window.pdfjsLib||window['pdfjs-dist/build/pdf'];if(!lib)throw new Error('PDF reader did not load.');
  if(!lib.GlobalWorkerOptions.workerSrc){if(VEND.pdfWorker)lib.GlobalWorkerOptions.workerSrc=VEND.pdfWorker;else{const src=$('#pdfjs-worker-src').textContent;lib.GlobalWorkerOptions.workerSrc=URL.createObjectURL(new Blob([src],{type:'text/javascript'}))}}
  return lib;
}
async function loadUnderFile(file,opt){/* the drawing belongs to the plan it was picked for: if the user has moved to another tab while it loaded, go back there first (or drop it if that tab is closed) */const home=curTab,back=()=>{if(curTab===home)return true;if(!tabs.includes(home))return false;switchTab(home);return true};
  try{
    if(/pdf$/i.test(file.type)||/\.pdf$/i.test(file.name)){
      toast('Reading PDF…');await ensurePdf();const buf=await file.arrayBuffer();const doc=await pdfLib().getDocument({data:buf,/* never run script made from a PDF: this reader version can be tricked into it by a crafted font (CVE-2024-4367) */isEvalSupported:false}).promise.catch(e=>{throw Object.assign(new Error(pdfWhy(e,file.name||'That PDF')),{say:1})});if(!back())return;pdfDoc=doc;pdfName=file.name;
      await renderPdfPage(1);
    }else if(/^image\/(png|jpe?g|pjpeg|gif|bmp|webp|svg\+xml)$/i.test(file.type)||/\.(png|jpe?g|jfif|jpe|gif|bmp|webp|svg)$/i.test(file.name||'')){
      toast('Reading image…');
      let src=await new Promise((res,rej)=>{const r=new FileReader();r.onload=()=>res(r.result);r.onerror=rej;r.readAsDataURL(file)});
      if(/^data:application\/octet-stream/.test(src))src=src.replace(/^data:application\/octet-stream/,'data:image/'+((file.name||'').match(/\.(\w+)$/)||[0,'png'])[1].toLowerCase().replace('jpg','jpeg').replace('jfif','jpeg'));
      let img=await loadImg(src).catch(()=>{throw Object.assign(new Error(`${file.name||'That picture'} is damaged or empty, so it cannot be shown. Open it in another program and save it again as PNG or JPEG.`),{say:1})});let w=img.naturalWidth,h=img.naturalHeight;
      if(!w||!h)throw new Error('the image has no size');
      /* very large scans: keep up to 8000 px on the long side so the plan file stays a sensible size */
      if(Math.max(w,h)>8000){const f=8000/Math.max(w,h);const cv=document.createElement('canvas');cv.width=Math.round(w*f);cv.height=Math.round(h*f);const cx=cv.getContext('2d');cx.fillStyle='#fff';cx.fillRect(0,0,cv.width,cv.height);cx.drawImage(img,0,0,cv.width,cv.height);src=cv.toDataURL('image/jpeg',0.9);w=cv.width;h=cv.height}
      /* a map with a plot drawn round in colour is asked about first: a site plan goes through the site dialog (292-site-plot.js) */
      if(!(opt&&opt.noSite)&&await spMaybeSite(src,w,h,file.name||'Pasted image',()=>{if(back()){pdfDoc=null;setUnder(src,w,h,file.name||'Pasted image',0,0)}}))return;
      if(!back())return;pdfDoc=null;setUnder(src,w,h,file.name||'Pasted image',0,0);
    }else if(/\.(heic|heif|tiff?|dwg|dxf)$/i.test(file.name||''))toast('That format cannot be read here. Save or export it as PDF, PNG or JPEG first.');
    else toast('Pick a PDF, PNG or JPEG file.');
  }catch(e){if(!(e&&e.say))console.error(e);toast(e&&e.say?e.message:'Could not read that file: '+(e.message||e))}
}
/* a new label's text box takes the keyboard at once: with a 30 ms wait the first letter typed went to the tool shortcuts instead (the name came out as "rom page one" in the two-pages test on a busy machine, 2 Dec 2026). The wait stays only as a fallback for when the box is not drawn yet */
let LBL_UNTIL=0,LBL_SEL=false;
function focusLabelText(){LBL_UNTIL=Date.now()+800;LBL_SEL=true;const go=()=>{const i=$('#f-text');if(!i)return false;if(document.activeElement!==i){i.focus();if(LBL_SEL)i.select();else{const n=i.value.length;try{i.setSelectionRange(n,n)}catch(e){}}}return true};
  if(!go())try{renderInspector();go()}catch(e){}/* the press that placed the label moves focus to the plan, and the next redraw rebuilds the box: take the keyboard back after each */const again=()=>{if(LBL_UNTIL)go()};setTimeout(again,0);setTimeout(again,30);setTimeout(again,120)}
/* letters typed in the moment before the box has the keyboard go into the box, not to the tool shortcuts */
addEventListener('keydown',e=>{if(Date.now()>LBL_UNTIL)return;if(e.ctrlKey||e.metaKey||e.altKey||e.key.length!==1)return;const i=$('#f-text');if(!i)return;LBL_UNTIL=Date.now()+800;
  if(document.activeElement!==i){i.focus();if(LBL_SEL)i.select();else{const n=i.value.length;try{i.setSelectionRange(n,n)}catch(x){}}e.stopImmediatePropagation()}LBL_SEL=false},true);
const loadImg=src=>new Promise((res,rej)=>{const i=new Image();i.onload=()=>res(i);i.onerror=()=>rej(new Error('image failed'));i.src=src});
async function renderPdfPage(n){
  if(!pdfDoc)return;n=Math.max(1,Math.min(pdfDoc.numPages,n|0));
  const doc=pdfDoc,name=pdfName;const page=await doc.getPage(n);const v1=page.getViewport({scale:1});
  const sc=Math.min(4,4800/Math.max(v1.width,v1.height));const vp=page.getViewport({scale:sc});
  const cv=document.createElement('canvas');cv.width=Math.round(vp.width);cv.height=Math.round(vp.height);const cx=cv.getContext('2d');cx.fillStyle='#fff';cx.fillRect(0,0,cv.width,cv.height);
  await page.render({canvasContext:cx,viewport:vp}).promise;
  const src=cv.toDataURL('image/jpeg',0.88);
  // PDF points: 1 pt = 1/72 in. Default scale assumes 1:100 at the drawn size, calibrate to confirm.
  const mpp=(25.4/72)/sc*100;
  setUnder(src,cv.width,cv.height,name+' · page '+n,n,mpp,sc,{doc,name});
}
function setUnder(src,w,h,name,page,mpp,sc,pdf){
  checkpoint();
  const prev=S.underlay;const id=uid();underCache[id]=src;if(pdf)underPdf[id]=pdf;
  S.underlay={uid:id,src,w,h,name,page:page||0,sc:sc||0,mpp:mpp||(30000/w),x:prev?prev.x:0,y:prev?prev.y:0,op:prev?prev.op:0.6,visible:true,calibrated:false};
  /* the scale is kept from page to page of one PDF (the same file loaded again counts). Another drawing may be at another scale, so it is set anew */const was=underDoc(prev),same=!!(prev&&pdf&&(was&&was.doc===pdf.doc||String(prev.name||'').replace(/ · page \d+$/,'')===pdf.name));
  if(same&&prev.calibrated&&prev.sc&&sc){S.underlay.mpp=prev.mpp*prev.sc/sc;S.underlay.calibrated=true}
  syncUnder();showTab('und');fit();toast(S.underlay.calibrated?'Underlay loaded at the same scale.':'Floor plan loaded. Next: set its scale, then detect walls.');
}

/* styles for the Campus map, the template dialog and the PV rows live here, not in the page head, to keep the first-load page inside its size budget */
(()=>{const st=document.createElement('style');st.textContent=`.sulab{font-weight:500;pointer-events:none}#su-outliner .ol-row{display:flex;gap:8px;width:100%;text-align:left;border:0;background:none;color:var(--fg);padding:6px 10px;border-radius:var(--r-m);cursor:pointer;font:inherit}#su-outliner .ol-row:hover{background:rgba(0,0,0,.06)}#su-outliner .ol-row .muted{margin-left:auto}.su-fade{opacity:.22;pointer-events:none}#su-scenes{position:absolute;left:50%;transform:translateX(-50%);top:8px;z-index:8;display:flex;gap:4px;align-items:center;max-width:60%;overflow-x:auto;scrollbar-width:none;background:var(--panel);box-shadow:var(--shadow);border-radius:var(--r-pill);padding:4px}#main .v3bar>#su-scenes{position:static;transform:none;box-shadow:none;padding:0;max-width:100%;order:99}#main #su-scenes[hidden]{display:none}#su-scenes .sc{display:flex;align-items:center;border-radius:var(--r-pill)}#su-scenes .sc.on{background:var(--fill2)}#su-scenes button{border:0;background:none;color:var(--fg);font:inherit;font-size:12px;padding:4px 10px;cursor:pointer;white-space:nowrap;border-radius:var(--r-pill)}#su-scenes button:hover{background:rgba(0,0,0,.06)}#su-scenes .x{padding:4px 5px;color:var(--muted)}#su-scenes .add{font-weight:500;padding:4px 9px}.suguide{stroke:#7a8794;stroke-dasharray:8 6;stroke-width:1px;vector-effect:non-scaling-stroke;pointer-events:none}#su-chip{position:absolute;right:12px;bottom:56px;z-index:12;display:flex;align-items:center;gap:6px;background:var(--panel);border:1px solid var(--accent);border-radius:var(--r-l);padding:4px 4px 4px 12px;font-size:12px;box-shadow:0 2px 8px rgba(0,0,0,.18)}#su-chip[hidden]{display:none}#su-chip input{width:76px;font:inherit;padding:3px 6px 3px 10px;border:1px solid var(--ctl);border-radius:var(--r-pill);background:var(--panel);color:var(--fg)}#rot-chip{position:absolute;z-index:12;display:flex;align-items:center;gap:6px;background:var(--panel);border:1px solid var(--accent);border-radius:var(--r-l);padding:4px 4px 4px 12px;font-size:12px;box-shadow:0 2px 8px rgba(0,0,0,.18)}#rot-chip[hidden]{display:none}#rot-chip input{width:68px;font:inherit;padding:3px 6px 3px 10px;border:1px solid var(--ctl);border-radius:var(--r-pill);background:var(--panel);color:var(--fg)}@media (pointer:coarse){#rot-chip input{font-size:16px;width:72px}}.szh{pointer-events:all;cursor:move}.szh rect{fill:var(--panel);stroke:var(--accent);stroke-width:2px;vector-effect:non-scaling-stroke}.szh .hit{fill:transparent!important;stroke:none!important}
.roth{cursor:grab;pointer-events:all}.roth circle{fill:var(--panel);stroke:var(--accent);stroke-width:2px;vector-effect:non-scaling-stroke}.roth path{stroke:var(--accent);stroke-width:1.6px;stroke-linecap:round;stroke-linejoin:round;vector-effect:non-scaling-stroke}.roth .hit{fill:transparent!important;stroke:none!important}.roth:hover circle:not(.hit){fill:var(--accent)}.roth:hover path{stroke:#fff}.rotl{stroke:var(--accent);stroke-dasharray:3 3;stroke-width:1px;vector-effect:non-scaling-stroke;pointer-events:none}.rotc{fill:var(--accent);pointer-events:none}.v3bar::-webkit-scrollbar{display:none}.v3bar>*{flex:none}@media (min-width:821px){#main:has(.drawer.left:not([hidden])) .v3bar{--bl:calc(max(12px,env(safe-area-inset-left,0px)) + 262px);left:var(--bl);max-width:calc(100% - var(--bl,12px) - var(--br,12px))}#main:has(.drawer.right:not([hidden])) .v3bar{--br:calc(max(12px,env(safe-area-inset-right,0px)) + 292px);right:var(--br);max-width:calc(100% - var(--bl,12px) - var(--br,12px))}}@media (min-width:1101px){#main:has(.drawer.left:not([hidden])) .v3bar{--bl:calc(max(12px,env(safe-area-inset-left,0px)) + 302px)}#main:has(.drawer.right:not([hidden])) .v3bar{--br:calc(max(12px,env(safe-area-inset-right,0px)) + 322px)}}@media (max-width:820px),(pointer:coarse) and (max-height:500px){#main .v3bar{width:auto;max-width:none;margin:0}}.pname input:focus-visible{outline:2px solid var(--accent);outline-offset:1px}.tabs [hidden]{display:none!important}@media (min-width:821px){#d-insp .tabs{gap:0}#d-insp .tabs button{padding:6px 5px}}.camp-map{display:block;width:100%;height:320px;border:1px solid var(--line);border-radius:var(--r-m);background:var(--bg);touch-action:pan-y;user-select:none;-webkit-user-select:none}.camp-map [data-cb]{touch-action:none}.camp-map:focus-visible{outline:2px solid var(--accent);outline-offset:1px}.camp-map g[data-cb]{cursor:grab}.camp-map g[data-cb] polygon{fill:var(--panel);stroke:var(--ink)}.camp-map g.sel polygon{stroke:var(--accent);fill:color-mix(in srgb,var(--accent) 14%,var(--panel))}.camp-map g.over polygon{stroke:#c0392b;stroke-dasharray:4 3}.camp-map text{fill:var(--ink);pointer-events:none;font-family:inherit}.camp-map text.sub{fill:var(--muted)}.camp-map .lk{fill:var(--accent);opacity:.55}.camp-map .bar line{stroke:var(--muted)}.camp-map .bar text{fill:var(--muted)}.pv-row{display:flex;gap:8px;align-items:flex-start;padding:5px 0;border-bottom:1px solid var(--line);font-size:13px;line-height:1.4}.pv-row .mk{flex:none;width:16px;font-weight:700}.pv-row.ok .mk{color:#1f9d55}.pv-row.bad .mk{color:var(--danger)}.pv-row.na .mk{color:var(--muted)}.tpl-grid{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:18px}@media (max-width:700px){.tpl-grid{grid-template-columns:minmax(0,1fr)}}.tpl-prev{max-width:100%;height:auto;display:block}.tpl-prev .rm{fill:var(--bg);stroke:var(--ink);stroke-width:2}.tpl-prev .rk{fill:var(--accent);opacity:.75;stroke:var(--panel);stroke-width:.5}.tpl-prev .cu{fill:#2a9d8f;opacity:.8}`;document.head.appendChild(st)})();
