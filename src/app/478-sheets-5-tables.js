/* ================= drawing sheets: the schedules ================= */
/* Sheets of tables in the drawing set, at the set's paper size, with the same title block as the drawings (23 Dec 2026):
   - A-601 Area schedule (both stages): each floor's areas, and the rooms by use;
   - A-602 Room schedule and A-603 Door and window schedule (stage 2): every room of every floor, and each door and window type;
   - M-601, E-601, P-601, F-601 Services schedule (stage 2): each system's runs by size and length, the devices and the equipment by number;
   - A-604 Cost plan summary (both stages): the quantities measured from the model and the order of cost from the rate the user typed.
   Every figure is read from the plan, as the report does (479-sheets-1-report.js); nothing is priced or sized here. A schedule too long for one sheet carries on
   to more sheets with the same number and .2, .3 (A-602.2), titled "sheet 2 of 2": each schedule keeps its number at both stages. Floors that would give the same rows share them ("L3, L5, L7"). */
const SH_TAB_NO={area:['A',601,'Area schedule'],room:['A',602,'Room schedule'],door:['A',603,'Door and window schedule'],cost:['A',604,'Cost plan summary'],
  mech:['M',601,'Mechanical services schedule'],elec:['E',601,'Electrical services schedule'],plumb:['P',601,'Plumbing and sanitary schedule'],fire:['F',601,'Fire services schedule']};
const shTabBase=n=>String(n||'Room').replace(/\s+\d+[A-Za-z]?$/,'').trim()||'Room';
/* the rows. Gives {tables:[{t heading, cols:[[title, share, 'end']], rows:[cells|{bold,cells}]}], notes:[...]} */
function shTabData(kind,m,cfg){return shWith(()=>{const T=[],notes=[],tab=(t,cols,rows)=>{if(rows.length)T.push({t,cols,rows})};
  if(kind==='area'){const BS=buildingSchedule();
    if(BS){tab('Floor areas',[['Floor',1],['Level m',1,'end'],['Floor to floor mm',1.3,'end'],['CFA m²',1.1,'end'],['GFA m²',1.1,'end'],['Rooms m²',1.1,'end'],['Rooms',0.8,'end']],BS.rows.map(r=>[r.name,(r.ffl/1000).toFixed(2),fmt(r.ftf),shM2(r.gross),shM2(r.gfa),shM2(r.area),r.rooms]).concat([{bold:true,cells:['Total','','',shM2(BS.tot.gross),shM2(BS.tot.gfa),shM2(BS.tot.area),BS.tot.rooms]}]));
      notes.push('CFA: to the outside face of the walls. GFA: to the middle of the outside walls, less voids and exclusions (QS-01, QS-02). Rooms: to the lines the rooms are drawn on.')}
    const by=new Map();m.fl.forEach(f=>shOn(f.l,objs=>objs.forEach(o=>{if(o.t!=='room'||!o.pts||o.court)return;const k=shTabBase(o.name),e=by.get(k)||{n:0,a:0,fl:new Set()};e.n++;e.a+=Math.abs(polyArea(o.pts))/1e6;e.fl.add(f.name);by.set(k,e)})));
    tab('Rooms by use',[['Use',2.4],['Number',0.9,'end'],['Area m²',1.1,'end'],['Floors',2.4]],[...by.entries()].sort((a,b)=>b[1].a-a[1].a).map(([k,e])=>[k,e.n,shM2(e.a),shSpan(m.fl.filter(q=>e.fl.has(q.name)))]));
    try{const r=spSchedRows(BS);if(r&&r.A>0)notes.push(`Site area ${shM2(r.A)} m². GFA divided by site area gives a plot ratio of ${r.gpr.toFixed(2)} (ARC-32).`)}catch(e){}}
  else if(kind==='room'){const groups=new Map();m.fl.forEach(f=>{const s=shSig(m,f,'arch');if(!groups.has(s))groups.set(s,[]);groups.get(s).push(f)});
    groups.forEach(fs2=>{const f=fs2[0];shOn(f.l,objs=>{const seatsOf=objs.filter(o=>o.t==='item'&&+o.seats>0),rooms=objs.filter(o=>o.t==='room'&&o.pts&&o.pts.length>2&&!o.court).sort((a,b)=>String(a.name).localeCompare(String(b.name),undefined,{numeric:true}));
      tab(`${shSpan(fs2)}`,[['Room',2.6],['Area m²',1,'end'],['Ceiling mm',1.5,'end'],['Floor finish',1.2],['Seats',0.8,'end']],rooms.map(r=>{const c=roomCeil(r),st=seatsOf.filter(z=>pointInPoly(z.x,z.y,r.pts)).reduce((a,z)=>a+(+z.seats||0),0),fin=(typeof FIN_KINDS!=='undefined'&&r.fin&&(FIN_KINDS.find(k=>k[0]===r.fin)||[])[1])||'-';
        return[r.name||'Room',shM2(Math.abs(polyArea(r.pts))/1e6),r.nowall&&c.kind!=='own'?'-':c.kind==='open'?'Open '+fmt(c.h):fmt(c.h),fin,st||'']}))})});
    notes.push('Areas are to the lines the rooms are drawn on. Ceiling heights are above the finished floor; "Open" is the underside of the slab where there is no false ceiling.');}
  else if(kind==='door'){[['D','Doors'],['W','Windows']].forEach(([k,t])=>{const M=m.marks[k];if(!M||!M.size)return;tab(t,[['Mark',0.7],['Type',3],['Width mm',1,'end'],['Height mm',1,'end'],[k==='W'?'Sill mm':'Exit',0.8,'end'],['Number',0.9,'end'],['Floors',2]],
      [...M.values()].map(e=>[e.mark,e.o.label||e.o.name||e.o.code,fmt(e.o.w),e.o.h?fmt(e.o.h):'-',k==='W'?fmt(+e.o.sill||0):e.o.exit?'Yes':'',e.qty,shSpan(m.fl.filter(q=>e.fl.has(q.name)))]))});
    notes.push('Sizes are of the opening as drawn in the model. Marks are the ones on the floor plans.')}
  else if(kind==='cost'){let Q=null;try{Q=takeoff({all:true})}catch(e){console.warn('sheets: the quantities stopped',e)}
    if(Q&&Array.isArray(Q.rows)){const g=new Map();Q.rows.forEach(r=>{const k=[r.trade,r.item,r.unit].join('|'),e=g.get(k);if(e)e.qty+=+r.qty||0;else g.set(k,{trade:r.trade,item:r.item,unit:r.unit,qty:+r.qty||0})});
      tab('Quantities measured from the model',[['Trade',1.6],['Item',3.2],['Unit',0.7],['Quantity',1.1,'end']],[...g.values()].sort((a,b)=>String(a.trade).localeCompare(String(b.trade))).map(r=>[r.trade,r.item,r.unit,r.qty.toLocaleString('en-SG',{maximumFractionDigits:1})]))}
    try{const c=costCalc(buildingSchedule()),est=[['Project type',c.label],['Area it is priced on',`${shM2(c.gfa)} m² (${c.basisLabel}${c.override?', typed by the user':', measured'})`],['Rate',c.rate!=null?money(c.rate)+' per m², typed by the user':'No rate typed yet: type one in the Cost panel'],{bold:true,cells:['Estimated cost',c.total!=null?money(c.total):'Needs a rate']}];
      T.unshift({t:'Order of cost',cols:[['',1.4],['',3]],rows:est,nohead:true})}catch(e){notes.push('The estimate could not be read from this plan.')}
    notes.push('One rate times one area: an order of cost, not a priced cost plan. It leaves out land, fees, contingency and escalation unless the rate typed has them in it. Quantities are as drawn in the model, not measured to a standard method.')}
  else{/* a discipline's services */const f=shFacts(m),d=kind,on=k=>shSysDisc(k)===d;
    tab('Runs and risers',[['System',2.4],['Code',0.7],['Size mm',1.4],['Runs',0.7,'end'],['Length m',1,'end']],[...f.svc.values()].filter(q=>on(q.sys)).sort((x,y)=>Object.keys(SVC_SYS).indexOf(x.sys)-Object.keys(SVC_SYS).indexOf(y.sys)||x.kind.localeCompare(y.kind)||x.w-y.w).map(q=>[q.name,q.code,q.size,q.runs,shM2(q.len)]));
    const tot=new Map();[...f.svc.values()].filter(q=>on(q.sys)&&q.kind!=='riser').forEach(q=>tot.set(q.sys,(tot.get(q.sys)||0)+q.len));if(tot.size>1)tab('Length by system',[['System',3],['Length m',1,'end']],[...tot.entries()].map(([k,v])=>[(SVC_SYS[k]||{}).n||k,shM2(v)]));
    tab('Devices',[['Device',2.4],['System',2.4],['Number',0.8,'end']],[...f.dev.values()].filter(q=>on(q.sys)).map(q=>[q.name,q.system,q.qty]));
    tab('Equipment and fittings',[['Item',3.2],['Size mm',1.6],['Number',0.8,'end']],[...f.plant.values()].filter(q=>q.disc===d).map(q=>[q.n,fmt(q.w)+' x '+fmt(q.d),q.qty]));
    notes.push('Lengths are along the centre line of each run as drawn, on every floor; a riser is counted once through the building. Sizes are width x height, or the diameter, in mm.')}
  return{tables:T,notes}})}
/* lays the tables out in columns down the sheet, carrying on to the next column and the next sheet. With C, draws page pg; gives the number of pages */
function shTabFlow(D,A,C,pg){const z=A.z,ncol=A.w>500?3:2,gap=z*4,cw=(A.w-gap*(ncol-1)-z*2)/ncol,top=A.y+z*2,bot=A.y+A.h-z*1.5,ts=z*1.1,rh=ts*1.34,X0=A.x+z;
  let page=0,col=0,y=top;const draw=()=>C&&page===pg,x=()=>X0+col*(cw+gap),next=()=>{col++;y=top;if(col>=ncol){col=0;page++}};
  D.tables.forEach(t=>{const T=t.cols.reduce((a,c)=>a+c[1],0),W=t.cols.map(c=>c[1]/T*cw),cx=i=>x()+W.slice(0,i).reduce((a,b)=>a+b,0),
      /* a column lined up on the left that follows one lined up on the right stands off it */pad=i=>i&&t.cols[i][2]!=='end'&&t.cols[i-1][2]==='end'?z*1.6:0,
      head=more=>{if(y+z*1.6+(t.nohead?0:rh*1.4)+rh>bot)next();y+=z*1.3;if(draw())shT(C,x(),y,t.t+(more?' (continued)':''),z*1.4,{b:true});y+=z*0.7;if(!t.nohead){y+=rh;if(draw())t.cols.forEach((c,i)=>shT(C,c[2]==='end'?cx(i)+W[i]-z*0.4:cx(i)+pad(i),y-rh*0.25,shFit(c[0],W[i]-z*0.6,ts*0.9,true),ts*0.9,{b:true,c:SH_MUTE,a:c[2]}));y+=rh*0.15;if(draw())shLine(C,x(),y,x()+cw,y,0.25)}};
    head(false);t.rows.forEach(r=>{const bold=!!r.bold,cells=(r.cells||r).map((c,i)=>shWrap(c==null?'':String(c),W[i]-z*0.8-pad(i),ts,bold).slice(0,3)),n=Math.max(1,...cells.map(c=>c.length)),h=n*rh+rh*0.3;
      if(y+h>bot){next();head(true)}if(draw()){cells.forEach((c,i)=>c.forEach((s,k)=>shT(C,t.cols[i][2]==='end'?cx(i)+W[i]-z*0.4:cx(i)+pad(i),y+rh*(k+0.95),s,ts,{a:t.cols[i][2],b:bold})));shLine(C,x(),y+h,x()+cw,y+h,0.07,'#c9ced3')}y+=h});y+=z*1.2});
  return D.tables.length?page+(col||y>top?1:0):0}
/* the schedule sheets of a set: [{id, no, title, type:'tab', kind, pg, of}] */
function shTabList(cfg,m){const st2=cfg.stage===2,kinds=['area','cost'].concat(st2?['room','door','mech','elec','plumb','fire']:[]),A=shArea(cfg.size),out=[];
  kinds.sort((a,b)=>{const p=SH_TAB_NO[a],q=SH_TAB_NO[b];return'ASMEPF'.indexOf(p[0])-'ASMEPF'.indexOf(q[0])||p[1]-q[1]});
  kinds.forEach(k=>{let D;try{D=shTabData(k,m,cfg)}catch(e){console.warn('sheets: schedule',k,e);return}const n=shTabFlow(D,A,null,0),[pre,no,title]=SH_TAB_NO[k];if(!n)return;
    for(let i=0;i<n;i++){out.push({id:'tab-'+k+(i?'-'+(i+1):''),no:`${pre}-${no}${i?'.'+(i+1):''}`,title:n>1?`${title}, sheet ${i+1} of ${n}`:title,type:'tab',kind:k,pg:i,of:n,D,empty:false})}});
  return out}
function shTabSheet(C,cfg,m,s,A){const D=s.D||shTabData(s.kind,m,cfg);shTabFlow(D,A,C,s.pg||0);return{notes:D.notes.concat(s.of>1?[`Sheet ${s.pg+1} of ${s.of}: the table carries on from one column to the next.`]:[])}}
