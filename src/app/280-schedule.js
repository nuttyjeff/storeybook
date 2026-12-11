/* ================= schedule ================= */
function scheduleData(){
  const items=S.objs.filter(o=>o.t==='item'),rooms=S.objs.filter(o=>o.t==='room');
  const g=new Map();items.forEach(o=>{const k=(o.code||'')+'|'+(o.label||o.name)+'|'+r1(o.w)+'x'+r1(o.d);if(!g.has(k))g.set(k,{code:o.code,name:o.label||o.name,cat:o.cat,w:r1(o.w),d:r1(o.d),qty:0,seats:0,rate:o.rate});const e=g.get(k);e.grp=isCeil(o)?'ceil':(isOpening(o)||isCol(o)||isCore(o))?'build':'furn';e.qty++;e.seats+=(+o.seats||0);if(e.rate==null&&o.rate!=null)e.rate=o.rate});
  const CO=Object.keys(CATS);const ci=c=>{const i=CO.indexOf(c);return i<0?99:i};
  const GO={furn:0,ceil:1,build:2};const lines=[...g.values()].sort((a,b)=>GO[a.grp]-GO[b.grp]||ci(a.cat)-ci(b.cat)||a.name.localeCompare(b.name));
  const rl=rooms.map(r=>{const its=items.filter(x=>pointInPoly(x.x,x.y,r.pts));return{name:r.name,area:Math.abs(polyArea(r.pts))/1e6,items:its.length,seats:its.reduce((a,x)=>a+(+x.seats||0),0),ws:its.filter(x=>x.cat==='Workstation').length}});
  const seats=items.reduce((a,o)=>a+(+o.seats||0),0),ws=items.filter(o=>o.cat==='Workstation').length,area=rl.reduce((a,r)=>a+r.area,0);
  const cost=lines.reduce((a,l)=>a+(l.rate!=null?l.rate*l.qty:0),0),hasRate=lines.some(l=>l.rate!=null);
  return{lines,rooms:rl,seats,ws,area,cost,hasRate,count:items.length,furn:items.filter(o=>!isCeil(o)&&!isOpening(o)&&!isCol(o)&&!isCore(o)).length,ceil:items.filter(isCeil).length};
}
/* every floor of the building: levels, areas, seats and items, worked out from each floor's own contents */
function buildingSchedule(){const b=S.bld;if(!b)return null;syncFloorOut(S);const st=levelStack(b),nm=levelNames(b),real=S.objs;const rows=[];
  try{b.levels.forEach((l,i)=>{S.objs=bldObjs(l,real);const D=scheduleData();const fp=floorPlate(),gross=fp.reduce((a,p)=>a+Math.abs(polyArea(p)),0)/1e6,inner=plateInner(fp);
    rows.push({name:nm[l.id],ffl:st[i].ffl,ftf:st[i].ftf,gross,inner,area:D.area,rooms:D.rooms.length,ws:D.ws,seats:D.seats,furn:D.furn,ceil:D.ceil,cost:D.cost,hasRate:D.hasRate,unique:l.unique,active:l===bldLevel(S)})})}finally{S.objs=real}
  rows.reverse();const T=k=>rows.reduce((a,r)=>a+(r[k]||0),0);const top=st[st.length-1];
  return{rows,tot:{gross:T('gross'),inner:T('inner'),area:T('area'),rooms:T('rooms'),ws:T('ws'),seats:T('seats'),furn:T('furn'),ceil:T('ceil'),cost:T('cost')},hasRate:rows.some(r=>r.hasRate),height:top.ffl+top.ftf+ +b.parapet,cores:(b.cores||[]).filter(isCore).length}}
function renderSchedule(){
  {const a=document.activeElement;if(a&&$('#p-sch').contains(a)&&a.tagName==='INPUT'){updateCostOut();return}}
  const D=scheduleData();
  let h=`<div class="tot"><div><b>${D.ws}</b><span>WORKSTATIONS</span></div><div><b>${D.seats}</b><span>SEATS</span></div><div><b>${D.area.toFixed(1)}</b><span>ROOM AREA m²</span></div><div><b>${D.seats?(D.area/D.seats).toFixed(1):'–'}</b><span>m² PER SEAT</span></div></div>`;
  h+=`<div class="row" style="margin:0 0 10px"><button class="btn sm primary" type="button" id="sch-csv">Export CSV</button><button class="btn sm" type="button" id="sch-copy">Copy for Excel</button></div>`;
  const BS=S.bld&&S.bld.levels.length>1?buildingSchedule():null;
  h+=costHTML(costCalc(BS));
  if(BS){const m=v=>(v/1000>=0?'+':'')+(v/1000).toFixed(2);h+=`<div class="sec">Building · ${BS.rows.length} floor${BS.rows.length===1?'':'s'} · ${(BS.height/1000).toFixed(1)} m to parapet</div><table class="sch"><thead><tr><th>Floor</th><th style="text-align:right">FFL m</th><th style="text-align:right">Gross m²</th><th style="text-align:right">Rooms m²</th><th style="text-align:right">Seats</th><th style="text-align:right">Items</th></tr></thead><tbody>${BS.rows.map(r=>`<tr${r.active?' style="font-weight:600"':''}><td>${r.name}${r.unique?' <span class="muted" style="font-size:11px">unique</span>':''}</td><td class="n">${m(r.ffl)}</td><td class="n">${r.gross.toFixed(0)}</td><td class="n">${r.area.toFixed(0)}</td><td class="n">${r.seats||''}</td><td class="n">${r.furn+r.ceil||''}</td></tr>`).join('')}<tr style="font-weight:600"><td>Total</td><td></td><td class="n">${BS.tot.gross.toFixed(0)}</td><td class="n">${BS.tot.area.toFixed(0)}</td><td class="n">${BS.tot.seats}</td><td class="n">${BS.tot.furn+BS.tot.ceil}</td></tr></tbody></table><p class="muted">Gross = the floor outline including walls. The rest of this tab is the open floor.</p>`}
  const MR=S.objs.filter(o=>o.t==='room').map(o=>[o,migRoom(o)]).filter(x=>x[1]);
  if(MR.length){const no=MR.filter(x=>x[1].st==='over').length,nu=MR.filter(x=>x[1].st==='under').length;h+=`<div class="sec">MIG check · ${MR.length} rooms${no?` · <span style="color:#c0392b">${no} over</span>`:''}${nu?` · <span style="color:#b7791f">${nu} under</span>`:''}</div><table class="sch"><thead><tr><th>Room</th><th>Ranks</th><th style="text-align:right">Entitled m²</th><th style="text-align:right">Room m²</th><th style="text-align:right">+/−</th></tr></thead><tbody>${MR.map(([o,m])=>`<tr class="mig-row mig-${m.st}"><td>${esc(o.name)}</td><td>${esc(m.label)}</td><td class="n">${m.ent}</td><td class="n">${m.area.toFixed(1)}</td><td class="n">${m.st==='ok'?'✓':(m.diff>0?'+':'')+m.diff.toFixed(1)}</td></tr>`).join('')}</tbody></table>`}
  h+=`<div class="sec">Furniture${BS?' · this floor':''}</div>`;
  if(!D.lines.length)h+='<p class="muted">No furniture placed yet.</p>';
  else h+=`<table class="sch"><thead><tr><th>Item</th><th style="text-align:right">Qty</th><th style="text-align:right">Seats</th>${D.hasRate?'<th style="text-align:right">Amount</th>':''}</tr></thead><tbody>${D.lines.map((l,i)=>`${i===0||D.lines[i-1].grp!==l.grp?`<tr><td colspan="${D.hasRate?4:3}" class="muted" style="font-size:11px;letter-spacing:.06em;padding-top:8px">${{furn:'FURNITURE',ceil:'CEILING ITEMS',build:'DOORS, WINDOWS, COLUMNS AND CORES'}[l.grp]}</td></tr>`:''}<tr><td>${esc(l.name)}<br><span class="muted" style="font-size:11px">${esc(l.code)} · ${fmt(l.w)}×${fmt(l.d)}</span></td><td class="n">${l.qty}</td><td class="n">${l.seats||''}</td>${D.hasRate?`<td class="n">${l.rate!=null?fmt(l.rate*l.qty):''}</td>`:''}</tr>`).join('')}</tbody>${D.hasRate?`<tfoot><tr><td><b>Total</b></td><td class="n"><b>${D.count}</b></td><td class="n"><b>${D.seats}</b></td><td class="n"><b>${fmt(D.cost)}</b></td></tr></tfoot>`:''}</table>`;
  h+=`<div class="sec">Rooms</div>`;
  if(!D.rooms.length)h+='<p class="muted">No rooms drawn yet.</p>';
  else h+=`<table class="sch"><thead><tr><th>Room</th><th style="text-align:right">m²</th><th style="text-align:right">Seats</th><th style="text-align:right">m²/seat</th></tr></thead><tbody>${D.rooms.map(r=>`<tr><td>${esc(r.name)}</td><td class="n">${r.area.toFixed(1)}</td><td class="n">${r.seats||''}</td><td class="n">${r.seats?(r.area/r.seats).toFixed(1):''}</td></tr>`).join('')}</tbody></table>`;
  $('#p-sch').innerHTML=h;
}
function scheduleRows(){
  const D=scheduleData();const rows=[['Plan',S.name],['Exported',new Date().toLocaleString('en-SG')],[]];
  const BS=S.bld&&S.bld.levels.length>1?buildingSchedule():null;
  if(BS){rows.push(['Building'],['Floor','FFL mm','Floor to floor mm','Gross m2','Room area m2','Rooms','Workstations','Seats','Furniture','Ceiling items','Amount']);BS.rows.forEach(r=>rows.push([r.name,r.ffl,r.ftf,r.gross.toFixed(2),r.area.toFixed(2),r.rooms,r.ws,r.seats,r.furn,r.ceil,r.hasRate?r.cost:'']));
    rows.push(['Total','','',BS.tot.gross.toFixed(2),BS.tot.area.toFixed(2),BS.tot.rooms,BS.tot.ws,BS.tot.seats,BS.tot.furn,BS.tot.ceil,BS.hasRate?BS.tot.cost:''],[],[`Open floor: ${levelNames(S.bld)[bldLevel(S).id]}`])}
  {const C=costCalc(BS);rows.push(['Cost estimate'],['Project type',C.label],['Rate S$ per m2 GFA',C.rate==null?'':C.rate],['GFA basis',C.basis==='int'?'Internal (inside face of external walls)':'External (outside face of external walls)'],['GFA m2',C.gfa.toFixed(2),C.override?'your figure':'measured'],['Estimated cost S$',C.total==null?'':Math.round(C.total)],[])}
  const MR=S.objs.filter(o=>o.t==='room').map(o=>[o,migRoom(o)]).filter(x=>x[1]);
  if(MR.length){rows.push(['MIG check'],['Room','Ranks','Entitled m2','Room m2','Difference m2','Result']);MR.forEach(([o,m])=>rows.push([o.name,m.label,m.ent,m.area.toFixed(2),m.diff.toFixed(2),{over:'Over',under:'Under',ok:'Within'}[m.st]]));rows.push([])}
  rows.push(['Items'],['Group','Code','Item','Category','Width mm','Depth mm','Qty','Seats','Unit rate','Amount']);
  D.lines.forEach(l=>rows.push([{furn:'Furniture',ceil:'Ceiling',build:'Building'}[l.grp],l.code,l.name,l.cat,l.w,l.d,l.qty,l.seats,l.rate==null?'':l.rate,l.rate==null?'':l.rate*l.qty]));
  rows.push(['','','Total','','','',D.count,D.seats,'',D.hasRate?D.cost:'']);
  rows.push([],['Rooms'],['Room','Area m2','Furniture','Workstations','Seats','m2 per seat']);
  D.rooms.forEach(r=>rows.push([r.name,r.area.toFixed(2),r.items,r.ws,r.seats,r.seats?(r.area/r.seats).toFixed(2):'']));
  rows.push(['Total',D.area.toFixed(2),D.count,D.ws,D.seats,D.seats?(D.area/D.seats).toFixed(2):'']);
  return rows;
}
async function exportSchedule(){const r=await saveText((S.name||'plan').replace(/[\\/:*?"<>|]+/g,'-')+' schedule.csv','﻿'+toCSV(scheduleRows()),'text/csv','.csv','CSV file');if(r)toast('Schedule exported')}
$('#p-sch').addEventListener('click',e=>{if(e.target.closest('#sch-csv'))exportSchedule();if(e.target.closest('#sch-copy')){const t=scheduleRows().map(r=>r.join('\t')).join('\n');try{navigator.clipboard.writeText(t).then(()=>toast('Copied. Paste into Excel.'),()=>toast('Copy was blocked here. Use Export CSV.'))}catch(err){toast('Copy was blocked here. Use Export CSV.')}}});


/* ---- cost estimate: A&A or new build, a rate per m² of GFA, times the GFA (measured from the floor plates, or the user's own figure) ---- */
function costCfg(){const c=S.cost&&typeof S.cost==='object'?S.cost:{},r=c.rate||{},n=v=>v===null||v===''||v===undefined||!isFinite(+v)||+v<0?null:+v;return{type:c.type==='nb'?'nb':'aa',basis:c.basis==='int'?'int':'ext',rate:{aa:n(r.aa),nb:n(r.nb)},gfa:n(c.gfa)>0?n(c.gfa):null}}
/* internal GFA: each floor plate shrunk by the external wall thickness (outside face to inside face): A − perimeter × t + 4t² */
function plateInner(fp){const t=Math.max(0,+P.wall||150);return fp.reduce((a,p)=>{let per=0;for(let i=0;i<p.length;i++){const q=p[i],r=p[(i+1)%p.length];per+=Math.hypot(r[0]-q[0],r[1]-q[1])}return a+Math.max(0,Math.abs(polyArea(p))-per*t+4*t*t)},0)/1e6}
const GFA_B={ext:'External',int:'Internal'};
const COST_T={aa:'A&A',nb:'New build'};
function gfaMeasured(BS,basis){if(BS)return{gfa:basis==='int'?BS.tot.inner:BS.tot.gross,floors:BS.rows.length};const fp=floorPlate();return{gfa:basis==='int'?plateInner(fp):fp.reduce((a,p)=>a+Math.abs(polyArea(p)),0)/1e6,floors:1}}
function costCalc(BS){if(BS===undefined)BS=S.bld&&S.bld.levels.length>1?buildingSchedule():null;const c=costCfg(),m=gfaMeasured(BS,c.basis),gfa=c.gfa!=null?c.gfa:m.gfa,rate=c.rate[c.type];
  return{type:c.type,basis:c.basis,label:COST_T[c.type],rate,gfa,measured:m.gfa,floors:m.floors,override:c.gfa!=null,total:rate!=null?rate*gfa:null}}
const money=v=>'S$ '+Math.round(v).toLocaleString('en-SG');
function costOut(C){return{total:C.total!=null?money(C.total):'Type a rate',sum:C.total!=null?`${money(C.rate)} × ${C.gfa.toLocaleString('en-SG',{maximumFractionDigits:1})} m² GFA`:`${C.gfa.toLocaleString('en-SG',{maximumFractionDigits:1})} m² GFA`,
  note:`Measured ${C.basis==='int'?'internal':'external'} GFA ${C.measured.toLocaleString('en-SG',{maximumFractionDigits:0})} m²${C.floors>1?` over ${C.floors} floors`:''}, ${C.basis==='int'?'to the inside face of the external walls (perimeter walls left out)':'to the outside face of the external walls'}. ${C.override?'Using your GFA. Clear it to go back to the measured figure.':'Type a GFA to use your own figure.'}`}}
function costHTML(C){const o=costOut(C);return`<div class="sec">Cost estimate</div><div class="cost" id="cost-box">
  <div class="seg" role="group" aria-label="Project type">${Object.entries(COST_T).map(([k,n])=>`<button type="button" class="btn sm${C.type===k?' on':''}" data-cost-type="${k}" aria-pressed="${C.type===k}">${n.replace('&','&amp;')}</button>`).join('')}</div>
  <div class="gfa-b"><span class="muted">GFA measured to</span><div class="seg" role="group" aria-label="GFA basis">${Object.entries(GFA_B).map(([k,n])=>`<button type="button" class="btn sm${C.basis===k?' on':''}" data-gfa-b="${k}" aria-pressed="${C.basis===k}" title="${k==='int'?'Inside face of the external walls: perimeter walls left out':'Outside face of the external walls: perimeter walls included'}">${n}</button>`).join('')}</div></div>
  <div class="fld" style="margin-top:8px"><label>Rate, S$ per m² GFA<input type="number" id="cost-rate" min="0" step="50" inputmode="decimal" value="${C.rate!=null?C.rate:''}" placeholder="${C.label} rate"></label><label>GFA, m²<input type="number" id="cost-gfa" min="0" step="1" inputmode="decimal" value="${C.override?C.gfa:''}" placeholder="${C.measured.toFixed(0)} measured"></label></div>
  <div class="cost-tot"><span id="cost-lbl">Estimated ${C.label} cost</span><b id="cost-total">${o.total}</b><span class="muted" id="cost-sum">${o.sum}</span></div>
  <p class="muted" id="cost-note">${o.note}</p></div>`}
function updateCostOut(){const C=costCalc(),o=costOut(C),g=id=>$('#'+id);if(!g('cost-total'))return;g('cost-total').textContent=o.total;g('cost-sum').textContent=o.sum;g('cost-note').textContent=o.note;g('cost-lbl').textContent=`Estimated ${C.label} cost`}
function setCost(k,v){const c=costCfg();if(k==='type')c.type=v;else if(k==='basis')c.basis=v==='int'?'int':'ext';else if(k==='rate')c.rate[c.type]=v===''?null:Math.max(0,num(v,0));else if(k==='gfa')c.gfa=v===''||!(num(v,0)>0)?null:num(v,0);S.cost=c;markDirty()}
let costPre=null;
$('#p-sch').addEventListener('focusin',e=>{if(e.target.id==='cost-rate'||e.target.id==='cost-gfa')costPre=snapState()});
$('#p-sch').addEventListener('input',e=>{const t=e.target;if(t.id==='cost-rate'){setCost('rate',t.value);updateCostOut()}else if(t.id==='cost-gfa'){setCost('gfa',t.value);updateCostOut()}});
/* on leaving the box as well as on change: a number box fires no change event when what was typed is not a number, yet the value was already taken */['change','focusout'].forEach(evn=>$('#p-sch').addEventListener(evn,e=>{const t=e.target;if((t.id==='cost-rate'||t.id==='cost-gfa')&&costPre!=null){if(snapState()!==costPre){pushPast(costPre);future=[]}costPre=snapState()}}));
$('#p-sch').addEventListener('click',e=>{const gb=e.target.closest('[data-gfa-b]');if(gb){if(costCfg().basis!==gb.dataset.gfaB){checkpoint();setCost('basis',gb.dataset.gfaB);renderSchedule()}return}const b=e.target.closest('[data-cost-type]');if(!b)return;if(costCfg().type===b.dataset.costType)return;checkpoint();setCost('type',b.dataset.costType);renderSchedule()});

