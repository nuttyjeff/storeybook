/* ================= drawing sheets: the schedules ================= */
/* Sheets of tables in the drawing set, at the set's paper size, with the same title block as the drawings (23 Dec 2026):
   - A-601 Area schedule (both stages): each floor's areas, and the rooms by use;
   - A-606 Schedule of homes (both stages, only where there are homes): the mix, the types and every home;
   - A-602 Room schedule and A-603 Door and window schedule (stage 2): every room of every floor, and each door and window type;
   - M-601, E-601, P-601, F-601 Services schedule (stage 2): each system's runs by size and length, the devices and the equipment by number;
   - Q-601 Cost plan summary (cost has its own letter, after F: owner, 23 Dec 2026) (both stages): the quantities measured from the model and the order of cost from the rate the user typed.
   Every figure is read from the plan, as the report does (479-sheets-1-report.js); nothing is priced or sized here. A schedule too long for one sheet carries on
   to more sheets with the same number and .2, .3 (A-602.2), titled "sheet 2 of 2": each schedule keeps its number at both stages. Floors that would give the same rows share them ("L3, L5, L7"). */
const SH_TAB_NO={area:['A',601,'Area schedule'],room:['A',602,'Room schedule'],door:['A',603,'Door and window schedule'],wall:['A',604,'Wall schedule'],home:['A',606,'Schedule of homes'],fin:['A',605,'Finishes schedule'],cost:['Q',601,'Cost plan summary'],
  mech:['M',601,'Mechanical services schedule'],elec:['E',601,'Electrical services schedule'],plumb:['P',601,'Plumbing and sanitary schedule'],fire:['F',601,'Fire services schedule']};
const shTabBase=n=>String(n||'Room').replace(/\s+\d+[A-Za-z]?$/,'').trim()||'Room';
/* the rows. Gives {tables:[{t heading, cols:[[title, share, 'end']], rows:[cells|{bold,cells}]}], notes:[...]} */
function shTabData(kind,m,cfg){return shWith(()=>{const T=[],notes=[],tab=(t,cols,rows)=>{if(rows.length)T.push({t,cols,rows})};
  if(kind==='area'){const BS=buildingSchedule();
    if(BS){tab('Floor areas',[['Floor',1],['Level m',1,'end'],['Floor to floor mm',1.3,'end'],['CFA m²',1.1,'end'],['GFA m²',1.1,'end'],['Rooms m²',1.1,'end'],['Rooms',0.8,'end']],BS.rows.map(r=>[r.name,(r.ffl/1000).toFixed(2),fmt(r.ftf),shM2(r.gross),shM2(r.gfa),shM2(r.area),r.rooms]).concat([{bold:true,cells:['Total','','',shM2(BS.tot.gross),shM2(BS.tot.gfa),shM2(BS.tot.area),BS.tot.rooms]}]));
      notes.push('CFA: to the outside face of the walls. GFA: to the middle of the outside walls, less voids and exclusions (QS-01, QS-02). Rooms: to the lines the rooms are drawn on.')}
    const by=new Map();m.fl.forEach(f=>shOn(f.l,objs=>{const RM=objs.filter(o=>o.t==='room'&&o.pts&&!o.court);RM.forEach(o=>{const k=shTabBase(o.name),e=by.get(k)||{n:0,a:0,fl:new Set()};e.n++;/* a room inside another counts once */e.a+=roomNet(o,RM);e.fl.add(f.name);by.set(k,e)})}));
    tab('Rooms by use',[['Use',2.4],['Number',0.9,'end'],['Area m²',1.1,'end'],['Floors',2.4]],[...by.entries()].sort((a,b)=>b[1].a-a[1].a).map(([k,e])=>[k,e.n,shM2(e.a),shSpan(m.fl.filter(q=>e.fl.has(q.name)))]));
    try{const r=spSchedRows(BS);if(r&&r.A>0)notes.push(`Site area ${shM2(r.A)} m². GFA divided by site area gives a plot ratio of ${r.gpr.toFixed(2)} (ARC-32).`)}catch(e){}}
  else if(kind==='room'){fsGroups(m).forEach(fs2=>{const f=fs2[0],num=rnOf(m,f);shOn(f.l,objs=>{const seatsOf=objs.filter(o=>o.t==='item'&&+o.seats>0),rooms=objs.filter(o=>o.t==='room'&&o.pts&&o.pts.length>2&&!o.court).sort((a,b)=>num.get(a).localeCompare(num.get(b),undefined,{numeric:true}));
      tab(`${shSpan(fs2)}`,[['No.',0.8],['Room',2.4],['Area m²',1,'end'],['Ceiling mm',1.5,'end'],['Seats',0.8,'end']],rooms.map(r=>{const c=roomCeil(r),kids=roomsIn(r,rooms),st=seatsOf.filter(z=>pointInPoly(z.x,z.y,r.pts)&&!kids.some(k=>pointInPoly(z.x,z.y,k.pts))).reduce((a,z)=>a+(+z.seats||0),0);
        return[num.get(r),r.name||'Room',shM2(roomNet(r,rooms)),r.nowall&&c.kind!=='own'?'-':c.kind==='open'?'Open '+fmt(c.h):fmt(c.h),st||'']}))})});
    notes.push('Areas are to the lines the rooms are drawn on. Ceiling heights are above the finished floor; "Open" is the underside of the slab where there is no false ceiling. Finishes have their own schedule.');if(fsGroups(m).some(q=>q.length>1))notes.push('Where floors share these rows, room numbers are those of the first of them.')}
  else if(kind==='door'){[['D','Doors'],['W','Windows']].forEach(([k,t])=>{const M=m.marks[k];if(!M||!M.size)return;tab(t,[['Mark',0.8],['Type',2.6],['Width mm',1.35,'end'],['Height mm',1.4,'end'],[k==='W'?'Sill mm':'Exit',1.15,'end'],['Number',1.1,'end'],['Floors',1.6]],
      [...M.values()].map(e=>[e.mark,drSay(e.o)||e.o.code,fmt(e.o.w),e.o.full||isWin(e.o)&&!(+e.o.h>0)?'To ceiling':e.o.h?fmt(e.o.h):'-',k==='W'?fmt(+e.o.sill||0):e.exits?e.exits===e.qty?'Yes':`${e.exits} of ${e.qty}`:'',e.qty,shSpan(m.fl.filter(q=>e.fl.has(q.name)))]))});
    rnWhere(m,tab);notes.push('Sizes are of the opening as drawn in the model. Marks are the ones on the floor plans, one for each size and type at 1:200 and larger; a smaller plan has no room for them.')}
  /* wall types (499-wall-types-2-draw.js) */else if(kind==='wall')wtSheetTab(m,tab,notes);/* finishes (478-sheets-7-rooms.js) */else if(kind==='fin')fsSheetTab(m,tab,notes);
  /* homes (468-homes-c-schedule.js) */else if(kind==='home')homesSheetTab(m,tab,notes);
  else if(kind==='cost'){let Q=null;try{Q=takeoff({all:true})}catch(e){console.warn('sheets: the quantities stopped',e)}
    if(Q&&Array.isArray(Q.rows)){const g=new Map();Q.rows.forEach(r=>{const k=[r.trade,r.item,r.unit].join('|'),e=g.get(k);if(e)e.qty+=+r.qty||0;else g.set(k,{trade:r.trade,item:r.item,unit:r.unit,qty:+r.qty||0})});
      tab('Quantities measured from the model',[['Trade',1.6],['Item',3.2],['Unit',0.7],['Quantity',1.1,'end']],[...g.values()].sort((a,b)=>String(a.trade).localeCompare(String(b.trade))).map(r=>[r.trade,r.item,r.unit,r.qty.toLocaleString('en-SG',{maximumFractionDigits:1})]))}
    let one=true;/* the one-rate estimate is on this sheet */try{const BS=buildingSchedule(),c=costCalc(BS),cp=cpPrint(BS),est=[['Project type',c.label],['Area it is priced on',`${shM2(c.gfa)} m² (${c.basisLabel}${c.override?', typed by the user':', measured'})`],['Rate',c.rate!=null?money(c.rate)+' per m², typed by the user':'No rate typed yet: type one in the Cost panel'],{bold:true,cells:['Estimated cost',c.total!=null?money(c.total):'Needs a rate']}];
      if(!cp||c.total!=null)T.unshift({t:'Order of cost',cols:[['',1.4],['',3]],rows:est,nohead:true});if(cp){T.unshift({t:'Cost plan',cols:[['',1.4],['',3]],rows:cp.rows,nohead:true});if(cp.short)notes.push(cp.short);notes.push(cp.out);one=c.total!=null}}catch(e){notes.push('The estimate could not be read from this plan.')}
    notes.push((one?'One rate times one area: an order of cost, not a priced cost plan. It leaves out land, fees, contingency and escalation unless the rate typed has them in it. ':'')+'Quantities are as drawn in the model, not measured to a standard method.')}
  else{/* a discipline's services */const f=shFacts(m),d=kind,on=k=>shSysDisc(k)===d;
    tab('Runs and risers',[['System',2.4],['Code',0.7],['Size mm',1.4],['Runs',0.7,'end'],['Length m',1,'end']],[...f.svc.values()].filter(q=>on(q.sys)).sort((x,y)=>Object.keys(SVC_SYS).indexOf(x.sys)-Object.keys(SVC_SYS).indexOf(y.sys)||x.kind.localeCompare(y.kind)||x.w-y.w).map(q=>[q.name,q.code,q.size,q.runs,shM2(q.len)]));
    const tot=new Map();[...f.svc.values()].filter(q=>on(q.sys)).forEach(q=>tot.set(q.sys,(tot.get(q.sys)||0)+q.len));if(tot.size>1)tab('Length by system',[['System',3],['Length m',1,'end']],[...tot.entries()].map(([k,v])=>[(SVC_SYS[k]||{}).n||k,shM2(v)]));
    tab('Devices',[['Device',2.4],['System',2.4],['Number',0.8,'end']],[...f.dev.values()].filter(q=>on(q.sys)).map(q=>[q.name,q.system,q.qty]));
    tab('Equipment and fittings',[['Item',3.2],['Size mm',1.6],['Number',0.8,'end']],[...f.plant.values()].filter(q=>q.disc===d).map(q=>[q.n,fmt(q.w)+' x '+fmt(q.d),q.qty]));
    notes.push('Lengths are along the centre line of each run as drawn, on every floor; a riser is counted once through the building. Sizes are width x height, or the diameter, in mm.')}
  return{tables:T,notes}})}
/* text heights for a schedule at each paper size, in mm on the print: the smallest a person reads comfortably at arm's length, and the largest worth having */
const SH_TAB_TS={A1:[3.5,6],A3:[2.5,3.6]};
/* lays the tables out in ncol columns across the sheet, carrying on to the next column and the next sheet, ruled like a schedule: a box round each piece,
   a shaded heading row, a line between columns and one under every row. With C, draws page pg; gives the number of pages. o: {ts text height, ncol} */
function shTabFlow(D,A,C,pg,o){const z=A.z,ncol=o.ncol,ts=o.ts,gap=ts*4,cw=(A.w-gap*(ncol-1)-z*2)/ncol,top=A.y+z*1.5,bot=A.y+A.h-z*1.5,rh=ts*1.45,X0=A.x+z,hz=ts*1.3;
  let page=0,col=0,y=top;const draw=()=>C&&page===pg,x=()=>X0+col*(cw+gap),next=()=>{col++;y=top;if(col>=ncol){col=0;page++}};
  D.tables.forEach(t=>{const T=t.cols.reduce((a,c)=>a+c[1],0),W=t.cols.map(c=>c[1]/T*cw),cx=i=>x()+W.slice(0,i).reduce((a,b)=>a+b,0),px=ts*0.45,
      at=i=>t.cols[i][2]==='end'?cx(i)+W[i]-px:cx(i)+px;let y0=null;
      const close=()=>{if(y0==null)return;if(draw()){shRect(C,x(),y0,cw,y-y0,{s:SH_INK,w:0.3});for(let i=1;i<W.length;i++)shLine(C,cx(i),y0,cx(i),y,0.13,SH_MUTE)}y0=null},
      head=more=>{if(y+hz*1.9+(t.nohead?0:rh*1.3)+/* a heading is not left with one row under it at the foot of a column */rh*1.25*(more?1:Math.min(3,t.rows.length))>bot&&y>top){close();next()}y+=hz*1.25;if(draw())shT(C,x(),y,t.t+(more?' (continued)':''),hz,{b:true});y+=hz*0.55;y0=y;
        if(!t.nohead){if(draw()){shRect(C,x(),y,cw,rh*1.3,{f:'#e9ecef'});t.cols.forEach((c,i)=>shT(C,at(i),y+rh*0.92,shFit(c[0],W[i]-px*2,ts*0.92,true),ts*0.92,{b:true,a:c[2]}));shLine(C,x(),y+rh*1.3,x()+cw,y+rh*1.3,0.3)}y+=rh*1.3}};
    head(false);t.rows.forEach(r=>{const bold=!!r.bold,cells=(r.cells||r).map((c,i)=>shWrap(c==null?'':String(c),W[i]-px*2,ts,bold).slice(0,3)),n=Math.max(1,...cells.map(c=>c.length)),h=n*rh+rh*0.25;
      if(y+h>bot){close();next();head(true)}if(draw()){if(bold)shRect(C,x(),y,cw,h,{f:'#f3f4f5'});cells.forEach((c,i)=>c.forEach((q,k)=>shT(C,at(i),y+rh*(k+0.85)+rh*0.1,q,ts,{a:t.cols[i][2],b:bold})));shLine(C,x(),y+h,x()+cw,y+h,0.08,'#b9bfc4')}y+=h});close();y+=hz*0.6});
  return D.tables.length?page+(col||y>top?1:0):0}
/* the largest text, then the fewest columns, that puts the whole schedule on one sheet; when nothing does, the smallest text in the most columns over as many sheets as it takes */
function shTabFit(D,A,sz){const R=SH_TAB_TS[sz]||SH_TAB_TS.A1,max=A.w>500?3:2;for(let ts=R[1];ts>=R[0]-1e-6;ts-=0.25)for(let n=1;n<=max;n++){const o={ts,ncol:n};if(shTabFlow(D,A,null,0,o)<=1)return o}return{ts:R[0],ncol:max}}
/* the schedule sheets of a set: [{id, no, title, type:'tab', kind, pg, of}] */
function shTabList(cfg,m){const st2=cfg.stage===2,kinds=['area','cost','home'].concat(st2?['room','door','wall','fin','mech','elec','plumb','fire']:[]),A=shArea(cfg.size),out=[];
  kinds.sort((a,b)=>{const p=SH_TAB_NO[a],q=SH_TAB_NO[b];return'ASMEPFQ'.indexOf(p[0])-'ASMEPFQ'.indexOf(q[0])||p[1]-q[1]});
  kinds.forEach(k=>{let D;try{D=breathPart('tab '+k,()=>shTabData(k,m,cfg),null,null,true)}catch(e){if(BREATH&&BREATH.more)throw e;console.warn('sheets: schedule',k,e);return}const fit=shTabFit(D,A,cfg.size),n=shTabFlow(D,A,null,0,fit),[pre,no,title]=SH_TAB_NO[k];if(!n)return;
    for(let i=0;i<n;i++){out.push({id:'tab-'+k+(i?'-'+(i+1):''),no:`${pre}-${no}${i?'.'+(i+1):''}`,title:n>1?`${title}, sheet ${i+1} of ${n}`:title,type:'tab',kind:k,pg:i,of:n,D,fit,empty:false})}});
  return out}
function shTabSheet(C,cfg,m,s,A){const D=s.D||shTabData(s.kind,m,cfg);shTabFlow(D,A,C,s.pg||0,s.fit||shTabFit(D,A,cfg.size));return{notes:D.notes.concat(s.of>1?[`Sheet ${s.pg+1} of ${s.of}: the table carries on from one column to the next.`]:[])}}
/* ---- sheets made elsewhere: a riser diagram for each system (M-701 and the like) ----
   Another part of the app adds them with shAddSheets(fn). fn(cfg, m) gives a list of
     {id, no:'M-701', title:'Riser diagram, supply air', stage:1|2 (the first stage it is in, 2 when left out), scale (optional; with best, the largest that fits, and over, larger than the sheet), north:true (optional), draw(C, box, z)}
   where draw puts its lines and words on the sheet in paper mm (shLine, shRect, shT, shP) inside box {x,y,w,h}, z being the sheet's text unit, and may give back
   {lg:[legend rows as the plans have them], notes:['...']}. The sheet takes the set's title block and its place in the drawing list by its number.
   A provider or a drawing that fails leaves a note on that sheet and the rest of the set as it is. shAddSheets gives a function that takes the provider out again. */
const SH_EXTRA=[];
function shAddSheets(fn){if(typeof fn!=='function')return()=>{};SH_EXTRA.push(fn);if(typeof shSetC!=='undefined')shSetC=null;return()=>{const i=SH_EXTRA.indexOf(fn);if(i>=0)SH_EXTRA.splice(i,1);shSetC=null}}
function shExtraSheets(cfg,m){const out=[],ids=new Set();SH_EXTRA.forEach(fn=>{let L=[];try{L=fn(cfg,m)||[]}catch(e){console.warn('sheets: a provider of extra sheets failed',e);return}
  L.forEach(q=>{if(!q||typeof q.draw!=='function'||!/^[A-Za-z0-9_.:-]{1,48}$/.test(String(q.id||''))||!q.no)return;if(cfg.stage<(+q.stage===1?1:2))return;const id='x-'+q.id;if(ids.has(id))return;ids.add(id);
    out.push({id,no:String(q.no).slice(0,24),title:String(q.title||q.no).slice(0,120),type:'extra',draw:q.draw,scale:SH_SCALES.includes(+q.scale)?+q.scale:null,best:+q.best||+q.scale||null,over:!!q.over,north:!!q.north,empty:false})})});return out}
function shExtraSheet(C,cfg,m,s,A){const box=shRoomFor(cfg.size,'plan');let info=null;try{info=s.draw(C,box,A.z)}catch(e){console.warn('sheets: an extra sheet could not be drawn',e);shT(C,box.x,box.y+A.z*3,'This drawing could not be made from the model.',A.z*1.4,{c:SH_MUTE});info={notes:[String(e&&e.message||e).slice(0,200)]}}
  info=info&&typeof info==='object'?info:{};return{lg:Array.isArray(info.lg)?info.lg:[],notes:Array.isArray(info.notes)?info.notes.map(String):[],key:typeof info.key==='function'?info.key:null}}
