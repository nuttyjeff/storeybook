/* ================= security zones (PSM): each room White, Green, Red or Black; an overlay switched on and off like the exits heat map ================= */
const ZONES=[['white','White','#ffffff','#7d8792'],['green','Green','#2f9e5b','#2f9e5b'],['red','Red','#d64534','#d64534'],['black','Black','#1b1e22','#1b1e22']];
const ZONE_BY=Object.fromEntries(ZONES.map(z=>[z[0],z]));
const zoneOn=()=>LY('secz');
/* each zone colour can be hidden on its own; zoneVis says whether a room's zone is being shown right now */
const zoneHid=z=>!!(P.szHide&&P.szHide[z]);const zoneVis=o=>zoneOn()&&o.zone&&ZONE_BY[o.zone]&&!zoneHid(o.zone);
function setZoneShow(z,on){P.szHide=Object.assign({},P.szHide,{[z]:!on});savePrefs();render();if(!$('#p-secz').hidden)renderSecz();if(is3D)build3D()}
function setZoneLayer(on){lySet('secz',on);savePrefs();renderLayers();render();renderInspector();if(!$('#p-secz').hidden)renderSecz();if(is3D)build3D()}
function zoneLayer(){if(!zoneOn())return'';let s='<g class="secz" style="pointer-events:none">';
  S.objs.filter(o=>o.t==='room'&&zoneVis(o)&&visible(o)).forEach(o=>{const z=ZONE_BY[o.zone],d='M'+o.pts.map(p=>p[0]+' '+p[1]).join('L')+'Z',b=bboxPts(o.pts);
    s+=`<path class="sz sz-${z[0]}" d="${d}" fill="${z[2]}" fill-opacity="${z[0]==='white'?0.28:z[0]==='black'?0.45:0.32}" stroke="${z[3]}" stroke-width="2.5" vector-effect="non-scaling-stroke"${z[0]==='white'?' stroke-dasharray="6 4"':''}/>`;
    if((b.x1-b.x0)*V.k>60&&(b.y1-b.y0)*V.k>30)s+=`<text class="sz-t sz-t-${z[0]}" x="${b.x0+fs(6)}" y="${b.y0+fs(14)}" font-size="${fs(10.5)}">${z[1].toUpperCase()} ZONE</text>`});
  return s+'</g>'}
function zoneSummary(){const r={};ZONES.forEach(z=>r[z[0]]={n:0,area:0});r.none={n:0,area:0};S.objs.filter(o=>o.t==='room'&&!o.court).forEach(o=>{const k=o.zone&&ZONE_BY[o.zone]?o.zone:'none';r[k].n++;r[k].area+=Math.abs(polyArea(o.pts))/1e6});return r}
function zoneLegend(){const el=$('#sz-legend');if(!el)return;const on=zoneOn();el.hidden=!on;if(!on)return;const Z=zoneSummary();
  el.innerHTML=`<b>Security zones</b>${ZONES.filter(z=>!zoneHid(z[0])).map(z=>`<span class="szc sz-${z[0]}"></span>${z[1]} <span class="muted">${Z[z[0]].area.toFixed(0)} m²</span>`).join('')}<button type="button" data-sz="off" aria-label="Hide security zones" title="Hide security zones">✕</button>`}
function zoneRow(cur){return`<div class="szrow" role="group" aria-label="Security zone">${[['','None']].concat(ZONES).map(z=>`<button type="button" class="btn sm sz-b${(cur||'')===z[0]?' on':''}" data-zone="${z[0]}" aria-pressed="${(cur||'')===z[0]}"><i class="szc sz-${z[0]||'none'}"></i>${z[1]}</button>`).join('')}</div>${zoneOn()?'':'<p class="muted" style="margin-top:6px">Zones are hidden. <button type="button" class="linkbtn" data-sz="on">Show security zones</button></p>'}`}
function applyZone(z,ids){const rs=(ids?ids.map(byId):selList()).filter(o=>o&&o.t==='room');if(!rs.length)return;checkpoint();rs.forEach(o=>{if(z)o.zone=z;else delete o.zone});markDirty();
  if(z&&!zoneOn()){P.layers.secz=true;savePrefs();renderLayers();toast(`${ZONE_BY[z][1]} zone set. Security zones are now shown; hide them in Tags or the Security tab.`)}
  render();renderInspector();if(!$('#p-secz').hidden)renderSecz();if(is3D)build3D()}
function renderSecz(){const el=$('#p-secz');if(!el)return;if(el.contains(document.activeElement)&&document.activeElement.tagName==='SELECT')return;const on=zoneOn(),Z=zoneSummary(),rooms=S.objs.filter(o=>o.t==='room');
  let h=`<button class="btn sm ghost" type="button" data-back="fire" style="margin:0 0 8px -6px">‹ All checks</button><div class="sec" style="margin-top:0">Security zones</div><p class="muted">Mark each room White, Green, Red or Black to the Physical Security Manual. The overlay works like the exits heat map: switch it on and off as you need it. It shows on the plan and in 3D.</p>
  <div class="row"><button class="btn sm${on?'':' primary'}" type="button" data-sz="${on?'off':'on'}">${on?'Hide all zones':'Show zones'}</button></div>
  <table class="sch"><thead><tr><th>Show</th><th>Zone</th><th style="text-align:right">Rooms</th><th style="text-align:right">m²</th></tr></thead><tbody>${ZONES.map(z=>`<tr><td><label class="tk1"><input type="checkbox" data-szshow="${z[0]}"${on&&!zoneHid(z[0])?' checked':''}${on?'':' disabled'} aria-label="Show ${z[1]} zone"></label></td><td><i class="szc sz-${z[0]}"></i> ${z[1]}</td><td class="n">${Z[z[0]].n}</td><td class="n">${Z[z[0]].area.toFixed(1)}</td></tr>`).join('')}<tr class="muted"><td></td><td>Not set</td><td class="n">${Z.none.n}</td><td class="n">${Z.none.area.toFixed(1)}</td></tr></tbody></table>
  <div class="sec">Rooms${S.bld?' · this floor':''}</div>`;
  if(!rooms.length)h+='<p class="muted">No rooms drawn yet. Draw rooms, then give each a zone here or in Selection.</p>';
  else h+=`<table class="sch szlist"><tbody>${rooms.map(o=>`<tr><td>${esc(o.name||'Room')}<br><span class="muted" style="font-size:11px">${(Math.abs(polyArea(o.pts))/1e6).toFixed(1)} m²</span></td><td style="text-align:right"><select data-szroom="${o.id}" aria-label="Zone for ${esc(o.name||'Room')}"><option value="">Not set</option>${ZONES.map(z=>`<option value="${z[0]}"${o.zone===z[0]?' selected':''}>${z[1]}</option>`).join('')}</select></td></tr>`).join('')}</tbody></table>`;
  el.innerHTML=h}
$('#p-secz').addEventListener('change',e=>{const t=e.target;if(t.dataset.szshow){setZoneShow(t.dataset.szshow,t.checked);return}if(t.dataset.szroom){applyZone(t.value,[t.dataset.szroom]);t.blur();renderSecz()}});
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-sz]');if(!b)return;setZoneLayer(b.dataset.sz==='on')});

