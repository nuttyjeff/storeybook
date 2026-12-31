/* ================= services: the legend on the plan ================= */
/* Goal step G1, slice 4 (19 Dec 2026): a small key in the top-left corner of the plan listing the service systems drawn on this floor and on show,
   each with its colour, its code and its name ("SA  Supply air duct"). It shows while the Services layer is on and the floor has something of a system
   on show (a run, a riser or a device); a system hidden in Layers leaves the key. It folds to its title with one tap, and stays folded for this browser
   (P.svcLegShut). It is for the plan: the 3D view and Walk have none. A picture of the plan (Plan as PNG image) carries the same key in a column
   beside the drawing, as a drawing sheet has its legend. The colours are the systems' own (SVC_SYS), not a drawing standard. */
/* the systems on show on this floor, in the order of SVC_SYS */
function svcLegendSys(){const has=new Set();S.objs.forEach(o=>{let k=null;if(svcRun(o))k=svcSys(o);else if(isRiser(o))k=svcSys(o);else if(isDev(o))k=devSysOf(o);if(k&&!has.has(k)&&visible(o))has.add(k)});
  return LY('svc')?Object.keys(SVC_SYS).filter(k=>has.has(k)):[]}
/* on a phone a long key covers half the plan, so it starts folded there until the user opens it */
const svcLegFold=n=>P.svcLegShut==null?PHONE()&&n>5:!!P.svcLegShut;
function svcLegend(){let el=document.getElementById('svc-legend');const L=svcLegendSys();
  if(!L.length){if(el)el.hidden=true;return}
  if(!el){el=document.createElement('div');el.id='svc-legend';el.className='svc-legend';const m=$('#main');if(!m)return;m.appendChild(el);
    el.addEventListener('click',e=>{if(!e.target.closest('[data-svleg]'))return;e.stopPropagation();P.svcLegShut=!svcLegFold(svcLegendSys().length);savePrefs();svcLegend()});
    /* a press on the key is not a press on the plan under it */['pointerdown','mousedown','touchstart','wheel'].forEach(t=>el.addEventListener(t,e=>e.stopPropagation(),{passive:true}))}
  const shut=svcLegFold(L.length),dark=isDark(),sig=L.join()+'|'+shut+'|'+dark;el.hidden=false;if(el.dataset.sig===sig)return;el.dataset.sig=sig;
  el.innerHTML=`<button type="button" class="svl-h" data-svleg aria-expanded="${!shut}" title="${shut?'Show':'Fold away'} the services legend">Services<span class="svl-n">${shut?' · '+L.length:''}</span><span aria-hidden="true">${shut?'▸':'▾'}</span></button>`+
    (shut?'':`<ul>${L.map(k=>`<li data-sys="${k}"><i style="background:${svcColor({sys:k},dark)}"></i><b>${SVC_SYS[k].code}</b><span>${SVC_SYS[k].n}</span></li>`).join('')}</ul>`);svcLegendPlace()}
/* the key keeps under whatever else sits at the top of the plan where it is: the tool's hint (one or two lines on a wide window) and the Security
   zones legend. Placed again when either changes */
function svcLegendPlace(){const el=document.getElementById('svc-legend'),m=$('#main');if(!el||el.hidden||!m)return;el.style.top='';const r=el.getBoundingClientRect(),mr=m.getBoundingClientRect();if(!r.width)return;let top=r.top;
  for(let i=0;i<3;i++){let moved=false;['#hint','#sz-legend','#disc-pick',/* the box stands below this card, and a short key went up into its place. A phone on its side has no room below it */...(PHONE()&&innerHeight<=500?[]:['#ai-did'])].forEach(q=>{const o=$(q);if(!o||o.hidden||!o.getClientRects().length)return;const b=o.getBoundingClientRect();if(b.width&&b.right>r.left&&b.left<r.right&&b.bottom>top-4&&b.top<top+r.height&&b.top<mr.top+mr.height/2){top=b.bottom+8;moved=true}});if(!moved)break}
  if(top!==r.top)el.style.top=Math.round(top-mr.top)+'px'}
setTimeout(()=>{const h=$('#hint'),z=$('#sz-legend'),mo=new MutationObserver(()=>svcLegendPlace());[h,z].forEach(e=>{if(e)mo.observe(e,{attributes:true,attributeFilter:['hidden','class','style'],childList:true,characterData:true,subtree:true})});addEventListener('resize',()=>svcLegendPlace())},0);
/* the same key for a picture of the plan, in plan units (mm): x y its top-left corner, f the text size. Gives the SVG, its width and its height */
function svcLegendSVG(x,y,f){const L=svcLegendSys();if(!L.length)return null;const dark=false,row=f*1.7,pad=f*0.8,sw=f*1.1,cw=f*3.2,
    w=pad*2+sw+f*0.6+cw+Math.max(...L.map(k=>SVC_SYS[k].n.length))*f*0.56,h=pad*2+row*(L.length+1);
  let s=`<g class="svc-legend-x" font-family="Inter,Helvetica,Arial,sans-serif"><rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#ffffff" stroke="#1f2933" stroke-width="${f*0.08}"/>`+
    `<text x="${x+pad}" y="${y+pad+row*0.6}" font-size="${f*1.05}" font-weight="700" fill="#1f2933" dominant-baseline="central">Services</text>`;
  L.forEach((k,i)=>{const cy=y+pad+row*(i+1.6);s+=`<rect x="${x+pad}" y="${cy-sw/2}" width="${sw}" height="${sw}" fill="${svcColor({sys:k},dark)}" stroke="#1f2933" stroke-width="${f*0.04}"/>`+
    `<text x="${x+pad+sw+f*0.6}" y="${cy}" font-size="${f}" font-weight="700" fill="#1f2933" dominant-baseline="central">${SVC_SYS[k].code}</text><text x="${x+pad+sw+f*0.6+cw}" y="${cy}" font-size="${f}" fill="#1f2933" dominant-baseline="central">${esc(SVC_SYS[k].n)}</text>`});
  return{svg:s+'</g>',w,h}}
/* styles (kept out of the first page): top-left of the plan, right of the Library when it is open, under menus; folded it is one small button.
   On a phone a drawer (Library, Details) covers the plan, and the key with it */
{const st=document.createElement('style');st.textContent=`
.svc-legend{pointer-events:none;position:absolute;left:calc(var(--dl,0px) + 12px);top:10px;z-index:26;background:var(--panel);color:var(--ink);box-shadow:var(--shadow);border-radius:var(--r-l);font-size:12px;max-width:calc(100% - var(--dl,0px) - var(--dr,0px) - 24px);max-height:calc(100% - 140px);overflow:auto;padding:2px 4px 10px}
.svc-legend[hidden],#main.mode3d .svc-legend,#main.walking .svc-legend{display:none}
.svc-legend .svl-h{pointer-events:auto;display:flex;align-items:center;gap:6px;width:100%;border:none;background:transparent;color:var(--ink);font:inherit;font-weight:600;cursor:pointer;padding:5px 10px 3px;min-height:28px;text-align:left}
.svc-legend .svl-h>span:last-child{margin-left:auto;color:var(--muted);font-size:11px}.svc-legend .svl-n{color:var(--muted);font-weight:400}
.svc-legend ul{list-style:none;margin:0;padding:0 10px}.svc-legend li{display:flex;align-items:center;gap:7px;line-height:20px;white-space:nowrap}
.svc-legend li i{flex:none;width:12px;height:12px;border-radius:3px;box-shadow:inset 0 0 0 1px rgba(0,0,0,.18)}.svc-legend li b{min-width:32px;font-weight:600}
.svc-legend:has(.svl-h[aria-expanded="false"]){padding:0}
@media (max-width:820px),(pointer:coarse) and (max-height:500px){.svc-legend{left:8px;top:8px;font-size:11px;max-height:calc(100% - 170px)}.svc-legend li{line-height:18px}.svc-legend ul{padding:0 8px}#main:has(.drawer:not([hidden])) .svc-legend{display:none}}
`;document.head.appendChild(st)}
