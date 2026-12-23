/* ================= drawing sheets: a one-line riser diagram for each system =================
   What a services engineer draws first: the floors one over the other, each riser up through the floors it serves, a branch on every floor that has mains joined to it, the plant where it
   stands, and where the system comes from or goes to. From the plan as drawn: a riser with no branch on a floor has none there. Not to scale and nothing is sized: it says so on the sheet.
   The sheets come in through shAddSheets (478-sheets-5-tables.js), at stage 2, one for each system that has a riser: F-701 sprinklers, P-701 water, P-702 drainage, M-701 exhaust, M-702 chilled
   water, E-701 power, E-702 data. */
const RISER_SHEETS=[['spm','F-701','sprinklers'],['dw','P-701','water'],['dr','P-702','drainage'],['ea','M-701','exhaust air'],['chw','M-702','chilled water'],['ct','E-701','power'],['dt','E-702','data']];
/* the facts of one system, or null when it has no riser: {sys, T, F: [{f, i, len: m of its runs, plant: [names], on: [riser index]}] bottom first, Q: [{lo, hi, name}], top, foot: what stands at the ends, notes} */
function riserFacts(sys){ensureBld(S);if(!roofMode)syncFloorOut(S);const b=S.bld,T=SVC_SYS[sys],R=(b.cores||[]).filter(o=>isRiser(o)&&svcSys(o)===sys);if(!T||!R.length)return null;const fam=svcFam(sys),Q=R.map(o=>{const[lo,hi]=coreRange(b,o),k=sys==='dr'?dsStackOf(o):'';return{o,lo,hi,name:{main:'Main stack',second:'Second stack',sink:'Sink stack',first:'1st storey'}[k]||T.code}});
  const F=dsEach((objs,f,i)=>{const P=objs.filter(o=>svcRun(o)&&svcHas(o.sys)&&svcFam(o.sys)===fam),keep=S.objs,c=new Map();let on;S.objs=objs;try{on=Q.map((q,k)=>i>=q.lo&&i<=q.hi&&plantNet(q.o,sys).length?k:-1).filter(k=>k>=0)}finally{S.objs=keep}
    objs.forEach(o=>{if(o.t!=='item'||!SVC_PLANT[o.code]||!SVC_PLANT[o.code].includes(sys)||/^(DB|ROUT)$/.test(o.code))return;const z=objs.filter(r=>r.t==='room'&&pointInPoly(o.x,o.y,r.pts)).map(plantKind).find(Boolean);if(/^(PUMP|TANK)$/.test(o.code)&&(!z||!PLANT_LINK[sys]||!PLANT_LINK[sys].kinds.includes(z.k)))return;const n=z?z.label.split(',')[0]:svcItemName(o);c.set(n,(c.get(n)||0)+1)});
    return{f,i,len:P.reduce((a,o)=>a+svcLen(o),0)/1000,plant:[...c].map(([n,k])=>k>1?`${n} x ${k}`:n),on}});
  const W=sys==='dw'?dsSupply():null,ends={spm:['',''],dr:['Vent to the open air: not drawn','To the public sewer: not drawn'],ea:['Outlet on the roof',''],chw:['','Chiller: not drawn'],ct:['',''],dt:['','Incoming telecom cable: not drawn'],
    dw:W?[ '',W.mode==='direct'?'From the public main (rule SVC-D37)':W.mode?'The public main fills the tanks: that pipe is not drawn':'How the water comes in is not stated: the site\'s height is not set']:['','']}[sys]||['',''];
  return{sys,T,F,Q,top:ends[0],foot:ends[1],notes:['Schematic, not to scale. Nothing is sized: sizes wait for the engineer.','Lengths are of the runs drawn on each floor.',PLANT_ADV]}}
/* the drawing, in paper mm, inside box; z: the sheet's text unit */
function riserDraw(C,box,z,D){const n=D.F.length,wmax=Math.min(box.w,z*150),x0=box.x+(box.w-wmax)/2,w=wmax,head=z*7,rh=Math.min((box.h-head-z*6)/n,z*9),ts=Math.min(z,rh*0.42),H=rh*n,y0=box.y+head+Math.max(0,(box.h-head-z*6-H)/3),yb=i=>y0+(n-i)*rh/* the floor line of floor i */,ym=i=>yb(i)-rh*0.5,
    xr=x0+ts*13,dx=Math.max(ts*(D.sys==='dr'?11:6),z*5),xq=k=>xr+k*dx,xt=xq(D.Q.length-1)+dx*0.9+ts*2;
  D.F.forEach(f=>{shLine(C,x0,yb(f.i),x0+w,yb(f.i),0.13,'#9aa1a8');shT(C,x0,ym(f.i),f.f,ts*1.1,{b:true,v:'c'})});shLine(C,x0,y0,x0+w,y0,0.13,'#9aa1a8');
  D.Q.forEach((q,k)=>{const x=xq(k),a=yb(q.lo)-rh*0.1,t=yb(q.hi)-rh*0.86;shLine(C,x,a,x,t,0.7);shT(C,x,t-ts*0.6,q.name,ts,{a:'m',b:true})});
  D.F.forEach(f=>{const y=ym(f.i);f.on.forEach(k=>{const x=xq(k);shRect(C,x-ts*0.3,y-ts*0.3,ts*0.6,ts*0.6,{f:SH_INK});shLine(C,x,y,x+dx*0.55,y,0.35)});
    const L=[];if(f.len>0.5)L.push(`${fmt(Math.max(1,Math.round(f.len)))} m of ${D.T.n.toLowerCase()} on this floor`);const two=L.length&&f.plant.length;if(f.plant.length){const yp=y+(two?ts*0.75:0),t=shFit(f.plant.join(', '),x0+w-xt-ts*2,ts,true),pw=shW(t,ts,true)+ts*1.6;shRect(C,xt,yp-ts*0.8,pw,ts*1.6,{s:SH_INK,w:0.25});shT(C,xt+ts*0.8,yp,t,ts,{b:true,v:'c'});if(f.on.length)shLine(C,xq(D.Q.length-1)+dx*0.55,yp,xt,yp,0.35)}
    if(L.length)shT(C,xt,two?y-ts*0.95:y,shFit(L[0],x0+w-xt,ts),ts,{v:'c'})});
  if(D.top)shT(C,xr,y0-ts*3,D.top,ts);if(D.foot)shT(C,xr,yb(0)+ts*2,D.foot,ts)}
shAddSheets((cfg,m)=>{void m;if(cfg&&cfg.stage!==2)return[];return RISER_SHEETS.map(([sys,no,name])=>[riserFacts(sys),no,name]).filter(([D])=>D).map(([D,no,name])=>({id:'riser-'+D.sys,no,title:`Riser diagram, ${name}`,stage:2,draw:(C,box,z)=>{riserDraw(C,box,z,D);return{notes:D.notes}}}))});
