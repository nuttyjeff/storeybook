/* ================= schedule ================= */
/* places to work: a bench counts for the people it seats, a desk with no seats of its own for one */
const wsPlaces=L=>L.reduce((a,o)=>a+(o.cat==='Workstation'?Math.max(1,Math.round(+o.seats||1)):0),0);
/* the rooms drawn straight inside room o (not those inside a room that is itself inside it): their floor is theirs and not o's */
/* outline q within outline z. A corner on z's own line is in it, whichever side it is on (a room drawn into a corner of another); what fills a notch of z touches it all round and is not in it */
function roomWithin(q,z){const on=(x,y)=>pointInPoly(x,y,z)||z.some((a,i)=>segDist(x,y,a,z[(i+1)%z.length])<5);if(!q.every((p,i)=>{const n=q[(i+1)%q.length];return on(p[0],p[1])&&on((p[0]+n[0])/2,(p[1]+n[1])/2)}))return false;
  /* and a point well inside q */for(let i=0;i<q.length;i++){const a=q[i],b=q[(i+1)%q.length],L=Math.hypot(b[0]-a[0],b[1]-a[1]);if(L<20)continue;const nx=-(b[1]-a[1])/L*8,ny=(b[0]-a[0])/L*8,x=(a[0]+b[0])/2,y=(a[1]+b[1])/2;for(const s of[1,-1])if(pointInPoly(x+nx*s,y+ny*s,q))return pointInPoly(x+nx*s,y+ny*s,z)}return true}
function roomsIn(o,rooms){const A=q=>Math.abs(polyArea(q.pts)),in_=(q,z)=>roomWithin(q.pts,z.pts),me=A(o),B=bboxPts(o.pts),/* a first look by the box */at=q=>{const p=q.pts[0];return p&&p[0]>=B.x0-1&&p[0]<=B.x1+1&&p[1]>=B.y0-1&&p[1]<=B.y1+1},kids=rooms.filter(q=>q!==o&&q.pts&&at(q)&&A(q)<me-1&&in_(q,o));return kids.filter(q=>!kids.some(z=>z!==q&&A(z)>A(q)&&in_(q,z)))}
/* a room's floor less the rooms drawn inside it, m² */
const roomNet=(o,rooms)=>Math.max(0,Math.abs(polyArea(o.pts))-roomsIn(o,rooms).reduce((a,k)=>a+Math.abs(polyArea(k.pts)),0))/1e6;
/* the same for a room of the floor that is open (or being drawn), as its label, the drawings and the lists give it: the schedule's figure. rooms: those of another floor.
   roomNetLbl is for the labels: the rooms are looked through once for each drawing of the plan, which empties roomNetM */
const roomNetHere=(o,rooms)=>roomNet(o,(rooms||S.objs).filter(q=>q.t==='room'&&!q.court&&q.pts));
var roomNetM=new Map(),roomNetL=null;const roomNetLbl=o=>{if(!roomNetM.has(o.id)){if(!roomNetM.size)roomNetL=S.objs.filter(q=>q.t==='room'&&!q.court&&q.pts);roomNetM.set(o.id,roomNet(o,roomNetL))}return roomNetM.get(o.id)};
/* the whole building's table: with more than one floor, and always on the roof, where the plan holds the roof's things and none of the rooms */
const bldTable=()=>S.bld&&(S.bld.levels.length>1||roofMode)?buildingSchedule():null;
function scheduleData(lv){
  /* built-in joinery has its own section, measured by length and front area */
  const noWin=wtGone(lv),items=S.objs.filter(o=>o.t==='item'&&!noWin.has(o.id)&&!isCarp(o)&&!isRiser(o)&&!isDev(o)&&!isBeam(o)&&!isBlk(o)),/* a court open to the sky is not a room of the floor */rooms=S.objs.filter(o=>o.t==='room'&&!o.court);
  const g=new Map();items.forEach(o=>{const mt=isOpening(o)||isCore(o)||isCol(o)||isSite(o)?'':mountOf(o),k=(o.code||'')+'|'+drSay(o)+'|'+r1(o.w)+'x'+r1(o.d)+(mt&&mt!=='floor'?'|'+mt:'')+(isDoorItem(o)&&doorLeaf(o)?'|'+doorLibShape(o):'');if(!g.has(k))g.set(k,{code:o.code,name:drSay(o),cat:o.cat,w:r1(o.w),d:r1(o.d),qty:0,seats:0,rate:null,rates:new Map(),mount:mt});const e=g.get(k);e.grp=isCeil(o)?'ceil':(isOpening(o)||isCol(o)||isCore(o))?'build':'furn';e.qty++;e.seats+=(+o.seats||0);{const q=o.rate==null?null:+o.rate;e.rates.set(q,(e.rates.get(q)||0)+1)}});
  /* each item counts at its own rate (audit, 23 Dec 2026: two chairs at 100 and 300 came to 200). One rate for all of them is the row's rate; more than one, or some with none, is said beside the true sum */
  g.forEach(e=>{const L=[...e.rates.keys()].filter(r=>r!=null);e.rate=L.length===1&&e.rates.size===1?L[0]:null;e.amount=L.length?Math.round([...e.rates].reduce((a,[r,n])=>a+(r==null?0:r*n),0)*100)/100:null;e.mixed=L.length&&e.rates.size>1?(L.length>1?'mixed rates':'')+(e.rates.has(null)?`${L.length>1?', ':''}${e.rates.get(null)} with no rate`:''):'';delete e.rates});
  const CO=Object.keys(CATS);const ci=c=>{const i=CO.indexOf(c);return i<0?99:i};
  const GO={furn:0,ceil:1,build:2};const lines=[...g.values()].sort((a,b)=>GO[a.grp]-GO[b.grp]||ci(a.cat)-ci(b.cat)||a.name.localeCompare(b.name));
  const furn=o=>!isCeil(o)&&!isOpening(o)&&!isCol(o)&&!isCore(o);
  /* a room inside a room (a meeting room in an open office, a void in a hall) counts once: its floor, seats and things are its own and not the larger room's too */
  const rl=rooms.map(r=>{const kids=roomsIn(r,rooms),its=items.filter(x=>pointInPoly(x.x,x.y,r.pts)&&!kids.some(k=>pointInPoly(x.x,x.y,k.pts)));return{name:r.name,area:roomNet(r,rooms),items:its.length,furn:its.filter(furn).length,seats:its.reduce((a,x)=>a+(+x.seats||0),0),ws:wsPlaces(its)}});
  const seats=items.reduce((a,o)=>a+(+o.seats||0),0),ws=wsPlaces(items),area=rl.reduce((a,r)=>a+r.area,0);
  const cost=lines.reduce((a,l)=>a+(l.amount||0),0),hasRate=lines.some(l=>l.amount!=null);
  return{lines,rooms:rl,seats,ws,area,cost,hasRate,count:items.length,furn:items.filter(furn).length,ceil:items.filter(isCeil).length,carp:carpSched(),svc:svcSched(),dev:devSched(),/* plant and fittings with their connections: worked out only when asked for (not for every floor of the building's table) */get conn(){return svcConnSched()},fc:fcSched()};
}
/* every floor of the building: levels, areas, seats and items, worked out from each floor's own contents */
function buildingSchedule(){const b=S.bld;if(!b)return null;syncFloorOut(S);const st=levelStack(b),nm=levelNames(b),real=S.objs,/* on the roof the plan holds the roof's things: the floor left open is read as it is kept, or the building came out a floor short, and so did its cost */cur=roofMode?activeStored():real;const rows=[];
  try{b.levels.forEach((l,i)=>{S.objs=bldObjs(l,cur);const D=scheduleData(l);const F=floorAreas(l,st[i]);
    rows.push({name:nm[l.id],ffl:st[i].ffl,ftf:st[i].ftf,gross:F.gross,inner:F.inner,mid:F.mid,gfa:F.gfa,excl:F.excl,area:D.area,rooms:D.rooms.length,ws:D.ws,seats:D.seats,furn:D.furn,ceil:D.ceil,cost:D.cost,hasRate:D.hasRate,unique:l.unique,active:l===bldLevel(S)})})}finally{S.objs=real}
  rows.reverse();const T=k=>rows.reduce((a,r)=>a+(r[k]||0),0);const top=st[st.length-1];
  const excl={};rows.forEach(r=>Object.entries(r.excl).forEach(([k,v])=>excl[k]=(excl[k]||0)+v));
  return{rows,excl,tot:{gross:T('gross'),inner:T('inner'),mid:T('mid'),gfa:T('gfa'),area:T('area'),rooms:T('rooms'),ws:T('ws'),seats:T('seats'),furn:T('furn'),ceil:T('ceil'),cost:T('cost')},hasRate:rows.some(r=>r.hasRate),height:top.ffl+top.ftf+ +b.parapet,cores:(b.cores||[]).filter(isCore).length}}
/* the plan of a site of several blocks has no rooms of its own: where no site boundary gives a Site part with the figure, it gives the floor area of its blocks, as sheet A-060 does, and says where the cost is. Where a person has typed a rate, an area or a cost plan there, that stays, and so it does where something is built on the site itself, such as a guard house (C: the sums of the cost) */
const schSite=()=>S.blocks&&S.blocks.defs?slGfaAll():null,schSiteCost=C=>{const c=costCfg();return C.cfa>0||c.rate.aa!=null||c.rate.nb!=null||c.gfa!=null||!!c.plan};
function renderSchedule(){
  {const a=document.activeElement;if(a&&$('#p-sch').contains(a)&&a.tagName==='INPUT'){updateCostOut();return}}
  const D=scheduleData(),BS=bldTable(),/* the big figures are the whole building's; the open floor's stand under them by name (audit, 23 Dec 2026: one floor's figures read as the building's) */fl=roofMode?'Roof':S.bld?levelNames(S.bld)[bldLevel(S).id]:'',Q=BS?BS.tot:D,siteR=S.blocks?spSchedRows(BS):null,siteA=siteR?siteR.gfa:schSite();
  let h=(BS?`<div class="sec" style="margin-top:0" data-schof="bld">Whole building · ${BS.rows.length} floor${BS.rows.length===1?'':'s'}</div>`:'')+(siteA!=null&&!Q.ws&&!Q.seats&&!(Q.area>0)?'':`<div class="tot"><div><b>${Q.ws}</b><span>WORKSTATIONS</span></div><div><b>${Q.seats}</b><span>SEATS</span></div><div><b>${Q.area.toFixed(1)}</b><span>ROOM AREA m²</span></div><div><b>${Q.seats?(Q.area/Q.seats).toFixed(1):'–'}</b><span>m² PER SEAT</span></div></div>`)
    +(BS?`<p class="muted sch-fl" data-schof="floor"><b>This floor, ${esc(fl)}:</b> ${D.ws} workstation${D.ws===1?'':'s'} · ${D.seats} seat${D.seats===1?'':'s'} · ${D.area.toFixed(1)} m² of rooms${D.seats?` · ${(D.area/D.seats).toFixed(1)} m² per seat`:''}</p>`:'');
  h+=`<div class="row" style="margin:0 0 10px"><button class="btn sm primary" type="button" id="sch-csv">Export CSV</button><button class="btn sm" type="button" id="sch-copy">Copy for Excel</button></div>`;
  if(siteA!=null)h+=`<div class="sec">Site of several blocks</div><p data-schsite style="margin:0 0 10px">${siteR?'':`Floor area of all blocks: <b>${sqm(siteA)} m²</b> GFA. `}<span class="muted">Open a block for its areas and its cost.</span></p>`;
  {const C=costCalc(BS);h+=(siteA==null||schSiteCost(C)?costHTML(C)+cpHTML(BS):'')+spSchedHTML(BS)}
  if(BS){const m=v=>(v/1000>=0?'+':'')+(v/1000).toFixed(2);h+=`<div class="sec">Building · ${BS.rows.length} floor${BS.rows.length===1?'':'s'} · ${(BS.height/1000).toFixed(1)} m to parapet</div><table class="sch"><thead><tr><th>Floor</th><th style="text-align:right">FFL m</th><th style="text-align:right" title="Construction floor area: to the outside face of the walls">CFA m²</th><th style="text-align:right" title="Gross floor area, URA: to the middle of the wall, less voids, vehicle parking and M&amp;E exclusions">GFA m²</th><th style="text-align:right">Rooms m²</th><th style="text-align:right">Seats</th><th style="text-align:right">Items</th></tr></thead><tbody>${BS.rows.map(r=>`<tr${r.active?' style="font-weight:600"':''}><td>${r.name}${r.unique?' <span class="muted" style="font-size:11px">unique</span>':''}</td><td class="n">${m(r.ffl)}</td><td class="n">${r.gross.toFixed(0)}</td><td class="n">${r.gfa.toFixed(0)}</td><td class="n">${r.area.toFixed(0)}</td><td class="n">${r.seats||''}</td><td class="n">${r.furn+r.ceil||''}</td></tr>`).join('')}<tr style="font-weight:600"><td>Total</td><td></td><td class="n">${BS.tot.gross.toFixed(0)}</td><td class="n">${BS.tot.gfa.toFixed(0)}</td><td class="n">${BS.tot.area.toFixed(0)}</td><td class="n">${BS.tot.seats}</td><td class="n">${BS.tot.furn+BS.tot.ceil}</td></tr></tbody></table><p class="muted">CFA = construction floor area, to the outside face of the walls. GFA = URA's gross floor area, to the middle of the wall${exclTxt(BS.excl)?`, leaving out ${exclTxt(BS.excl)}`:''}. The rest of this tab is the open floor, ${esc(fl)}.</p>`}
  h+=homesSchedHTML();
  h+=liftSchedHTML();
  const MR=S.objs.filter(o=>o.t==='room'&&!o.court).map(o=>[o,migRoom(o)]).filter(x=>x[1]);
  if(MR.length){const no=MR.filter(x=>x[1].st==='over').length,nu=MR.filter(x=>x[1].st==='under').length;h+=`<div class="sec">MIG check · ${MR.length} rooms${no?` · <span style="color:#c0392b">${no} over</span>`:''}${nu?` · <span style="color:#b7791f">${nu} under</span>`:''}</div><table class="sch"><thead><tr><th>Room</th><th>Ranks</th><th style="text-align:right">Entitled m²</th><th style="text-align:right">Room m²</th><th style="text-align:right">+/−</th></tr></thead><tbody>${MR.map(([o,m])=>`<tr class="mig-row mig-${m.st}"><td>${esc(o.name)}</td><td>${esc(m.label)}</td><td class="n">${m.ent}</td><td class="n">${m.area.toFixed(1)}</td><td class="n">${m.st==='ok'?'✓':(m.diff>0?'+':'')+m.diff.toFixed(1)}</td></tr>`).join('')}</tbody></table>`}
  h+=`<div class="sec">Furniture${BS?` · this floor, ${esc(fl)}`:''}</div>`;
  if(!D.lines.length)h+='<p class="muted">No furniture placed yet.</p>';
  else h+=`<table class="sch"><thead><tr><th>Item</th><th style="text-align:right">Qty</th><th style="text-align:right">Seats</th>${D.hasRate?'<th style="text-align:right">Amount</th>':''}</tr></thead><tbody>${D.lines.map((l,i)=>`${i===0||D.lines[i-1].grp!==l.grp?`<tr><td colspan="${D.hasRate?4:3}" class="muted" style="font-size:11px;letter-spacing:.06em;padding-top:8px">${{furn:'FURNITURE',ceil:'CEILING ITEMS',build:'DOORS, WINDOWS, COLUMNS AND CORES'}[l.grp]}</td></tr>`:''}<tr><td>${esc(l.name)}<br><span class="muted" style="font-size:11px">${esc(l.code)} · ${fmt(l.w)}×${fmt(l.d)}${l.mount==='wall'?' · wall':l.mount==='ceiling'&&l.grp!=='ceil'?' · ceiling':''}</span></td><td class="n">${l.qty}</td><td class="n">${l.seats||''}</td>${D.hasRate?`<td class="n">${l.amount!=null?fmt(l.amount):''}${l.mixed?`<br><span class="muted" style="font-size:11px">${l.mixed}</span>`:''}</td>`:''}</tr>`).join('')}</tbody>${D.hasRate?`<tfoot><tr><td><b>Total</b></td><td class="n"><b>${D.count}</b></td><td class="n"><b>${D.seats}</b></td><td class="n"><b>${fmt(D.cost)}</b></td></tr></tfoot>`:''}</table>`;
  h+=wtSchedHTML()+carpSchedHTML(D.carp);h+=strSchedHTML()+strSchemeHTML();h+=svcSchedHTML(D.svc);h+=devSchedHTML(D.dev,!D.svc.length);h+=svcConnSchedHTML(D.conn);h+=fcSchedHTML(D.fc);h+=elecSchedHTML();h+=pvSchedHTML();
  h+=washSchedHTML();h+=`<div class="sec">Rooms${BS?` · this floor, ${esc(fl)}`:''}</div>`;
  if(!D.rooms.length)h+='<p class="muted">No rooms drawn yet.</p>';
  else h+=`<table class="sch"><thead><tr><th>Room</th><th style="text-align:right">m²</th><th style="text-align:right">Seats</th><th style="text-align:right">m²/seat</th></tr></thead><tbody>${D.rooms.map(r=>`<tr><td>${esc(r.name)}</td><td class="n">${r.area.toFixed(1)}</td><td class="n">${r.seats||''}</td><td class="n">${r.seats?(r.area/r.seats).toFixed(1):''}</td></tr>`).join('')}</tbody></table>`;
  $('#p-sch').innerHTML=h;
}
function scheduleRows(){
  const D=scheduleData();const rows=[['Plan',S.name],['Exported',new Date().toLocaleString('en-SG')],[]];
  const BS=bldTable();
  if(BS){rows.push(['Building'],['Floor','FFL mm','Floor to floor mm','CFA m2','GFA m2','Room area m2','Rooms','Workstations','Seats','Furniture','Ceiling items','Amount']);BS.rows.forEach(r=>rows.push([r.name,r.ffl,r.ftf,r.gross.toFixed(2),r.gfa.toFixed(2),r.area.toFixed(2),r.rooms,r.ws,r.seats,r.furn,r.ceil,r.hasRate?r.cost:'']));
    rows.push(['Total','','',BS.tot.gross.toFixed(2),BS.tot.gfa.toFixed(2),BS.tot.area.toFixed(2),BS.tot.rooms,BS.tot.ws,BS.tot.seats,BS.tot.furn,BS.tot.ceil,BS.hasRate?BS.tot.cost:''],[],[roofMode?'Open now: Roof':`Open floor: ${levelNames(S.bld)[bldLevel(S).id]}`])}
  {const C=costCalc(BS);if(S.blocks){const a=spSchedRows(BS)?null:schSite();rows.push(['Cost estimate'],['Open a block for the areas and the cost of its building.'+(a==null?' The floor area of all blocks is under Site':'')],...(a==null?[]:[['GFA m2 (URA, middle of wall), all blocks',a.toFixed(2)]]),[])}else rows.push(['Cost estimate'],['Project type',C.label],['Rate S$ per m2 '+C.unit,C.rate==null?'':C.rate],['Cost on',C.basisLabel],['CFA m2',C.cfa.toFixed(2),'Construction floor area (outside face of walls)'],['GFA m2',C.ura.toFixed(2),'GFA (URA, middle of wall)'+(exclTxt(C.excl)?', leaving out '+exclTxt(C.excl):'')],[(C.basis==='int'?'Internal area':C.unit)+' m2 costed',C.gfa.toFixed(2),C.override?'your figure':'measured'],['Estimated cost S$',C.total==null?'':Math.round(C.total)],...(P=>P?[['Cost plan total S$',Math.round(P.total),...(P.short?[P.short]:[])]]:[])(cpPrint(BS)),[])}
  {const r=spSchedRows(BS);if(r)rows.push(['Site'],['Site area m2',r.A.toFixed(2)],['GFA m2 (URA, middle of wall)'+(r.blocks?', all blocks':''),r.gfa.toFixed(2)],['Gross plot ratio (GFA / site area, ARC-32)',r.gpr.toFixed(3)],['Setback mm',r.setback||'not set'],['Rooms outside the boundary',r.out],['Rooms inside the setback',r.inSb],[]);const D=siteDrawn();if(D.length)rows.push(['Outside, as asked and as drawn'],['Item','Asked','Drawn','Result'],...D.map(q=>[q.name,q.asked,q.got,q.state]),[])}
  homesSchedCSV(rows);
  rows.push(...liftRows());
  rows.push(...washRows());
  const MR=S.objs.filter(o=>o.t==='room'&&!o.court).map(o=>[o,migRoom(o)]).filter(x=>x[1]);
  if(MR.length){rows.push(['MIG check'],['Room','Ranks','Entitled m2','Room m2','Difference m2','Result']);MR.forEach(([o,m])=>rows.push([o.name,m.label,m.ent,m.area.toFixed(2),m.diff.toFixed(2),{over:'Over',under:'Under',ok:'Within'}[m.st]]));rows.push([])}
  rows.push(['Items'],['Group','Code','Item','Category','Width mm','Depth mm','Qty','Seats','Unit rate','Amount','Mount']);
  D.lines.forEach(l=>rows.push([{furn:'Furniture',ceil:'Ceiling',build:'Building'}[l.grp],l.code,l.name,l.cat,l.w,l.d,l.qty,l.seats,l.mixed||(l.rate==null?'':l.rate),l.amount==null?'':l.amount,MOUNT_L[l.mount]||'']));
  rows.push(['','','Total','','','',D.count,D.seats,'',D.hasRate?D.cost:'']);
  if(D.carp.length){rows.push([],['Carpentry'],['Type','Depth mm','Height mm','Above floor mm','Runs','Length m','Front area m2']);D.carp.forEach(c=>rows.push([c.name,c.d,c.h,c.z,c.qty,c.len.toFixed(2),c.area.toFixed(2)]))}
  wtSchedCSV(rows);strSchedCSV(rows);strSchemeCSV(rows);svcSchedCSV(D.svc,rows);devSchedCSV(D.dev,rows,!D.svc.length);svcConnSchedCSV(D.conn,rows);fcSchedCSV(D.fc,rows);elecSchedCSV(rows);pvSchedCSV(rows);
  rows.push([],['Rooms'],['Room','Area m2','Furniture','Workstations','Seats','m2 per seat']);
  D.rooms.forEach(r=>rows.push([r.name,r.area.toFixed(2),r.furn,r.ws,r.seats,r.seats?(r.area/r.seats).toFixed(2):'']));
  rows.push(['Total',D.area.toFixed(2),D.furn,D.ws,D.seats,D.seats?(D.area/D.seats).toFixed(2):'']);
  return rows;
}
async function exportSchedule(){const r=await saveText((S.name||'plan').replace(/[\\/:*?"<>|]+/g,'-')+' schedule.csv','﻿'+toCSV(scheduleRows()),'text/csv','.csv','CSV file');if(r)toast('Schedule exported')}
$('#p-sch').addEventListener('click',e=>{if(e.target.closest('#sch-csv'))exportSchedule();if(e.target.closest('#sch-copy'))copyRows(scheduleRows(),'Copy was blocked here. Use Export CSV.')});


/* ---- cost estimate: A&A or new build, a rate per m² times a floor area measured from the floor plates (or the user's own figure).
   Three ways to measure (docs/rules/quantity-surveying.md):
   ext  construction floor area (CFA), to the outside face of the external walls, what cost consultants price against (QS-12, QS-13);
   mid  GFA as URA measures it since 1 June 2023, to the middle of the external wall (QS-01, QS-02), less the exclusions the plan can tell (gfaExcl);
   int  internal area, to the inside face.
   'ext' is what plans saved before 5.0.0 hold under the old name "External GFA": they open with the same figure, now called CFA. ---- */
const AREA_B={ext:{s:'CFA',u:'CFA',l:'Construction floor area (outside face of walls)'},mid:{s:'GFA',u:'GFA',l:'GFA (URA, middle of wall)'},int:{s:'Internal',u:'internal area',l:'Internal area (inside face of walls)'}};
/* a stored or typed basis, old names included ('ext', 'external', missing: CFA) */
function areaBasis(v){v=String(v==null?'':v).trim().toLowerCase();return/^(int|internal|inside)/.test(v)?'int':/^(mid|middle|gfa|ura)/.test(v)?'mid':'ext'}
function costCfg(){const c=S.cost&&typeof S.cost==='object'?S.cost:{},r=c.rate||{},n=v=>v===null||v===''||v===undefined||!isFinite(+v)||+v<0?null:+v;return{type:c.type==='nb'?'nb':'aa',basis:areaBasis(c.basis),rate:{aa:n(r.aa),nb:n(r.nb)},gfa:n(c.gfa)>0?n(c.gfa):null,...(p=>p?{plan:p}:{})(cpClean(c.plan))/* the cost plan (473-cost-plan.js) */}}
/* a floor plate shrunk by d all round: A − perimeter × d + 4d² (exact for right-angled outlines). d = wall thickness gives the inside face, half of it the middle of the wall */
function plateInset(fp,d){return fp.reduce((a,p)=>{if(p.loops)return a+cvInset(p,d);let per=0;for(let i=0;i<p.length;i++){const q=p[i],r=p[(i+1)%p.length];per+=Math.hypot(r[0]-q[0],r[1]-q[1])}return a+Math.max(0,Math.abs(polyArea(p))-per*d+4*d*d)},0)/1e6}
function plateInner(fp){return plateInset(fp,Math.max(0,+P.wall||150))}
/* what URA leaves out of GFA that the plan can tell from its rooms' names, its basements and its heights. Rooms are drawn on the wall centre line, so a room's own area is the area to the middle of its walls.
   void: a room named Void or Open to below (QS-01); a void deck counts (QS-08).
   parking: vehicle parking (car park, parking, motorcycle park) on a car park floor, but not enclosed rooms such as lobbies, stores, toilets and stairs (QS-05).
   mebcp: M&E rooms on a basement floor that has parking (QS-05, QS-06 caution).
   mefloor: a floor whose rooms are all M&E, with headroom (floor to the underside of the slab above) of 1.8 m or less (QS-06). */
const GX={void:/\bvoids?\b|open to below/i,deck:/void deck/i,park:/car\s*-?\s*parks?\b|carparks?\b|motor\s*cycle\s*parks?\b|vehicle\s*parks?\b|\bparking\b/i,cycle:/bicycle|\bbike/i,encl:/lobby|stor(e|age)|toilet|\bwc\b|stair|corridor|office|guard|\blift|room|m\s*&\s*e|plant/i,me:/\bm\s*&\s*e\b|\bplant\b|mechanical|electrical|switch\s*room|pump\s*room|genset|generator/i};
const GX_L={void:'voids',parking:'vehicle parking',mebcp:'M&E rooms in a basement car park',mefloor:'M&E floors up to 1.8 m headroom'};
const isParking=n=>GX.park.test(n)&&!GX.cycle.test(n)&&!GX.encl.test(n);
function gfaExcl(l,row,mid){const rooms=S.objs.filter(o=>o.t==='room'&&!o.court&&o.pts&&o.pts.length>2),nm=o=>String(o.name||''),/* a room drawn inside a car park or a void is a room of its own, and a court inside it is out of the floor already */all=S.objs.filter(o=>o.t==='room'&&o.pts&&o.pts.length>2),A=o=>roomNet(o,all),list={},add=(k,a)=>{if(a>0)list[k]=(list[k]||0)+a};
  const head=row?row.ftf-row.slab:Infinity;
  if(rooms.length&&rooms.every(o=>GX.me.test(nm(o)))&&head<=1800)add('mefloor',mid);
  else{const park=rooms.some(o=>isParking(nm(o))),bas=!!l&&l.kind==='B';rooms.forEach(o=>{const n=nm(o);if(GX.void.test(n)&&!GX.deck.test(n))add('void',A(o));else if(isParking(n))add('parking',A(o));else if(bas&&park&&GX.me.test(n))add('mebcp',A(o))})}
  const area=Object.values(list).reduce((a,v)=>a+v,0);return{area:Math.min(area,mid),list}}
/* one floor's areas from its own outline: CFA (gross), internal, middle of wall, and URA GFA after the exclusions */
function floorAreas(l,row){const fp=measured(floorPlate),t=Math.max(0,+P.wall||150),gross=fp.reduce((a,p)=>a+Math.abs(polyArea(p)),0)/1e6,mid=plateInset(fp,t/2),ex=gfaExcl(l,row,mid);
  return{gross,inner:plateInset(fp,t),mid,gfa:Math.max(0,mid-ex.area),excl:ex.list}}
const exclTxt=e=>Object.entries(e||{}).filter(x=>x[1]>0.05).map(([k,v])=>`${GX_L[k]} ${v.toLocaleString('en-SG',{maximumFractionDigits:0})} m²`).join(', ');
const COST_T={aa:'A&A',nb:'New build'};
function gfaMeasured(BS,basis){let T,excl,floors;if(BS){T=BS.tot;excl=BS.excl;floors=BS.rows.length}else{let l=null,row=null;try{if(S.bld&&S.bld.levels.length){l=bldLevel(S);row=levelStack(S.bld)[S.bld.levels.indexOf(l)]}}catch(e){}const real=S.objs;let F;try{/* on the roof the plan holds the roof's things: the floor itself is read as it is kept, as for a building of several floors */if(roofMode&&S.bld)S.objs=activeStored();F=floorAreas(l,row)}finally{S.objs=real}T=F;excl=F.excl;floors=1}
  return{gfa:basis==='int'?T.inner:basis==='mid'?T.gfa:T.gross,cfa:T.gross,ura:T.gfa,excl,floors}}
function costCalc(BS){if(BS===undefined)BS=bldTable();/* areas summed over floors carry float noise (1,667,999.70 showed where 1,668,000 was meant): the area is taken to 0.01 m² before the rate multiplies it, and the total to cents */const r2=v=>Math.round(v*100)/100,c=costCfg(),m=gfaMeasured(BS,c.basis),meas=r2(m.gfa),gfa=c.gfa!=null?c.gfa:meas,rate=c.rate[c.type];
  return{type:c.type,basis:c.basis,unit:AREA_B[c.basis].u,basisLabel:AREA_B[c.basis].l,label:COST_T[c.type],rate,gfa,measured:meas,cfa:m.cfa,ura:m.ura,excl:m.excl,floors:m.floors,override:c.gfa!=null,total:rate!=null?r2(rate*gfa):null}}
const money=v=>'S$ '+Math.round(v).toLocaleString('en-SG');
const sqm=v=>v.toLocaleString('en-SG',{maximumFractionDigits:0});
function costOut(C){const u=C.unit,ov=u==='internal area'?'internal area':u,ex=exclTxt(C.excl);
  return{total:C.total!=null?money(C.total):'Type a rate',sum:C.total!=null?`${money(C.rate)} × ${C.gfa.toLocaleString('en-SG',{maximumFractionDigits:1})} m² ${u}`:`${C.gfa.toLocaleString('en-SG',{maximumFractionDigits:1})} m² ${u}`,
  note:`${AREA_B.ext.l} ${sqm(C.cfa)} m² · ${AREA_B.mid.l} ${sqm(C.ura)} m²${C.floors>1?` over ${C.floors} floors`:''}.${ex?` GFA leaves out ${ex}.`:''} ${C.basis==='int'?'The cost is on the internal area, to the inside face of the external walls (perimeter walls left out). ':C.basis==='ext'?'The cost is on CFA, which cost consultants price against. ':'The cost is on GFA. '}${C.override?`Using your ${ov}. Clear it to go back to the measured figure.`:`Type a figure to use your own ${ov}.`}`}}
function costHTML(C){const o=costOut(C);return`<div class="sec">Cost estimate</div><div class="cost" id="cost-box"><div id="cost-way">${costWay(C)}</div>
  <div class="seg" role="group" aria-label="Project type">${Object.entries(COST_T).map(([k,n])=>`<button type="button" class="btn sm${C.type===k?' on':''}" data-cost-type="${k}" aria-pressed="${C.type===k}">${n.replace('&','&amp;')}</button>`).join('')}</div>
  <div class="gfa-b"><span class="muted">Cost on</span><div class="seg" role="group" aria-label="Floor area the cost is on">${Object.entries(AREA_B).map(([k,n])=>`<button type="button" class="btn sm${C.basis===k?' on':''}" data-gfa-b="${k}" aria-pressed="${C.basis===k}" title="${n.l}">${n.s}</button>`).join('')}</div></div>
  <div class="fld" style="margin-top:8px"><label>Rate, S$ per m² ${C.unit}<input type="number" id="cost-rate" min="0" step="50" inputmode="decimal" value="${C.rate!=null?C.rate:''}" placeholder="${C.label} rate"></label><label>${C.basis==='int'?'Internal area':C.unit}, m²<input type="number" id="cost-gfa" min="0" step="1" inputmode="decimal" value="${C.override?C.gfa:''}" placeholder="${C.measured.toFixed(0)} measured"></label></div>
  <div class="cost-tot"><span id="cost-lbl">Estimated ${C.label} cost</span><b id="cost-total">${o.total}</b><span class="muted" id="cost-sum">${o.sum}</span></div>
  <p class="muted" id="cost-note">${o.note}</p></div>`}
/* how to get to a cost a client can be shown (audit, 23 Dec 2026). Says plainly when there is none, and the two ways to one. It chooses nothing and knows no rate of its own: the published
   ranges are the approved ones of the cost plan below */
function costPub(){if(!COST_AI)return null;/* off: no published range is shown or offered, here or in the report (471-cost-help.js) */if(!(S.cost&&S.cost.plan&&S.cost.plan.pub))return null;try{return cpCalc().pub||null}catch(e){console.error(e);return null}}
/* a cost plan with a rate typed in it is a cost, also with no single rate typed. A price on a piece of furniture, a budget or a percentage alone is none */const cpRated=()=>{const c=cpCfg();return Object.keys(c.er).length+Object.keys(c.br).length>0},cpTyped=()=>{try{return cpRated()&&cpCalc().total!=null}catch(e){console.error(e);return false}};
function costWay(C){const p=costPub(),has=C.total!=null||!!p||cpTyped(),B=(k,t,c)=>`<button type="button" class="btn sm${c?' primary':''}" data-costway="${k}">${t}</button>`;
  return(p?`<p style="margin:0 0 4px" data-costpub><b>Published range: ${money(p.low)} to ${money(p.high)}</b><br><span class="muted">${esc(p.label||'')} · ${esc(p.id)} · more under Cost plan by element</span></p>`:'')
    +(has?`<p class="muted" style="margin:0 0 6px">To show a client, open the design report: section 6 is the cost.</p><div class="row cost-ways">${B('report','Open the design report',1)}${p?B('pub','Change the range'):COST_AI?B('pub','Compare with a published range'):''}</div>`
    :`<p style="margin:0 0 6px" data-costnone><b>No rate is in use, so there is no cost to show yet.</b> ${COST_AI?'Two ways to one:':'Type your own; the area is measured for you.'}</p><div class="row cost-ways">${B('rate','Type a rate',1)}${COST_AI?B('pub','Choose a published range',1):''}</div>`)}
/* from the finished design: the panel opens at the cost and not at its top */function costShow(){const b=$('#cost-box');if(b){const h=b.previousElementSibling||b;h.scrollIntoView({block:'start'})}}
function costGo(k){if(k==='report'){shShowReport('Cost summary');return}
  if(k==='rate'){const i=$('#cost-rate');if(i){i.scrollIntoView({block:'center'});i.focus()}return}
  cpBlur();CPU.plan=true;renderSchedule();const s=$('#p-sch select[data-cp=pub]');if(s){s.scrollIntoView({block:'center'});s.focus({preventScroll:true})}}
$('#p-sch').addEventListener('click',e=>{const b=e.target.closest('[data-costway]');if(b)costGo(b.dataset.costway)});
{const st=document.createElement('style');st.textContent='#cost-way{margin:0 0 12px}.cost-ways{display:flex;flex-wrap:wrap;gap:8px}@media (pointer:coarse),(max-width:820px){#p-sch .cost-ways .btn{min-height:44px}}';document.head.appendChild(st)}
function updateCostOut(){const C=costCalc(),o=costOut(C),g=id=>$('#'+id);if(!g('cost-total'))return;g('cost-total').textContent=o.total;g('cost-sum').textContent=o.sum;g('cost-note').textContent=o.note;g('cost-lbl').textContent=`Estimated ${C.label} cost`;const w=g('cost-way');if(w)w.innerHTML=costWay(C)}
function setCost(k,v){const c=costCfg();if(k==='type')c.type=v;else if(k==='basis')c.basis=areaBasis(v);else if(k==='rate')c.rate[c.type]=v===''?null:Math.max(0,num(v,0));else if(k==='gfa')c.gfa=v===''||!(num(v,0)>0)?null:num(v,0);S.cost=c;markDirty()}
let costPre=null;
$('#p-sch').addEventListener('focusin',e=>{if(e.target.id==='cost-rate'||e.target.id==='cost-gfa')costPre=snapState()});
$('#p-sch').addEventListener('input',e=>{const t=e.target;if(t.id==='cost-rate'){setCost('rate',t.value);updateCostOut()}else if(t.id==='cost-gfa'){setCost('gfa',t.value);updateCostOut()}});
/* on leaving the box as well as on change: a number box fires no change event when what was typed is not a number, yet the value was already taken */['change','focusout'].forEach(evn=>$('#p-sch').addEventListener(evn,e=>{const t=e.target;if((t.id==='cost-rate'||t.id==='cost-gfa')&&costPre!=null){if(snapState()!==costPre){pushPast(costPre);future=[]}costPre=snapState()}}));
$('#p-sch').addEventListener('click',e=>{const gb=e.target.closest('[data-gfa-b]');if(gb){if(costCfg().basis!==gb.dataset.gfaB){checkpoint();setCost('basis',gb.dataset.gfaB);renderSchedule()}return}const b=e.target.closest('[data-cost-type]');if(!b)return;if(costCfg().type===b.dataset.costType)return;checkpoint();setCost('type',b.dataset.costType);renderSchedule()});

