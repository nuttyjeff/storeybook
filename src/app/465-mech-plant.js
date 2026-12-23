/* ================= services: the plant rooms and what stands in them =================
   A consultant's design is a system: where the water comes in, where the tanks and pumps are, and the rooms they stand in. This file
   1. asks the floor planner (468-arch-plan.js, ARCH_PLANT) for the plant rooms the rules in use ask for:
        sprinkler pump room on the first storey where sprinklers are drawn: MEC-09 (its floor not lower than the main floor level) and MEC-04 (a sprinkler
          tank room and pump room)
        wet riser pump room and tank room above 60 m habitable height: MEC-02, MEC-47 (at least 27 L/s for 30 minutes, 48.6 m3, for each wet rising main)
        high level water tank room on the top storey, and a low level tank room and water pump room on the first storey, by the site's height: SVC-D37,
          MEC-46 (duplicate pumps)
        MDF room on the first storey of a building that is not homes: ELE-23 (its least size), ELE-24 (first or second storey)
      Every room size that no rule gives is a starting value (PLANT_START) and the reply says so. Where a rule gives no floor, the first storey is a starting
      position and is said to be one.
   2. puts the equipment in them (the design steps plumb.plant and fire.plant): sectional tank modules filling a tank room, a duty and a standby pump in a
      pump room. Nothing is sized: the tank sizes wait for SS CP 52 and the plumbing engineer, and every label says "not sized".
   3. reviews it: a room the rules ask for that is not on the plan, and a plant room with nothing in it.
   No figure here is a rule unless it names one. Advisory: a qualified person must check it. */
/* starting values, not rules: room areas in m2, and the access space kept round equipment in mm (SVC-D36, plant room clearances, is not read) */
const PLANT_START={sprPump:30,sprTank:40,wrPump:30,wrTank:40,hiTank:30,loTank:30,wPump:20,access:600,gap:600};
/* MEC-47: 27 L/s for at least 30 minutes, for each wet rising main */
const PLANT_WR_M3=27*30*60/1000;
/* ELE-23: the least MDF floor area by the development's usable floor area (m2): [up to, area]; up to 2,000 m2 the room is 3 x 2 m */
const PLANT_MDF=[[2000,6],[5000,12],[12000,20],[25000,30],[50000,40],[75000,60],[100000,80],[125000,100],[150000,120],[175000,140],[200000,160]];
const PLANT_ADV='Advisory only: a qualified person must check it.';
/* the kinds of plant room, by name: key, the equipment, who owns it, its label */
const PLANT_KINDS=[
  {k:'sprPump',re:/sprinkler.*pump|fire pump/i,disc:'fire',eq:'pumps',label:'Sprinkler pump',rule:'MEC-09'},
  {k:'wrPump',re:/wet riser.*pump/i,disc:'fire',eq:'pumps',label:'Wet riser pump',rule:'MEC-02'},
  {k:'sprTank',re:/sprinkler.*tank/i,disc:'fire',eq:'tanks',label:'Sprinkler tank, not sized (SS CP 52 is not read)',rule:'MEC-04'},
  {k:'wrTank',re:/wet riser.*tank|hydrant.*tank/i,disc:'fire',eq:'tanks',label:`Wet riser tank, at least ${Math.round(PLANT_WR_M3*10)/10} m3 for each wet rising main (MEC-47)`,rule:'MEC-47'},
  {k:'hiTank',re:/high.?level.*tank|roof.*tank/i,disc:'plumb',eq:'tanks',label:'High level water tank, not sized (about one day\'s use, SVC-D37)',rule:'SVC-D37'},
  {k:'loTank',re:/low.?level.*tank|transfer.*tank/i,disc:'plumb',eq:'tanks',label:'Low level water tank, not sized (MEC-46)',rule:'MEC-46'},
  {k:'wPump',re:/water pump|transfer pump|booster pump/i,disc:'plumb',eq:'pumps',label:'Water pump',rule:'MEC-46'}];
const plantKind=r=>r&&r.t==='room'?PLANT_KINDS.find(q=>q.re.test(r.name||''))||null:null;
/* the habitable height of a brief (mm): the top storey's floor over the first's */
function plantTop(c){ensureBld(S);const L=S.bld.levels,st=levelStack(S.bld),up=L.map((l,i)=>[l,st[i]]).filter(([l])=>l.kind!=='B');if(up.length===(c.storeys||1))return up[up.length-1][1].ffl-up[0][1].ffl;return Math.max(0,(c.storeys||1)-1)*SPR_FTF()}
/* the rooms the rules ask for, for the planner, when it is asked to plan them (plan_floor's "plant":true; the design team always asks). c: see archPlantRooms */
function plantRooms(c){if(!c||c.tenant||!c.plant)return[];const out=[],sv=a=>`about ${a} m2 is a starting value, not a rule`,top=plantTop(c),add=(name,area,floor,why)=>out.push({name,area,floor,why});
  if(c.sprinklers){add('Sprinkler pump room',PLANT_START.sprPump,'L1',`rule MEC-09 puts the sprinkler pumps in a fire pump room whose floor is not lower than the main floor level; ${sv(PLANT_START.sprPump)}`);
    add('Sprinkler tank room',PLANT_START.sprTank,'L1',`rule MEC-04 asks for a sprinkler tank room; the tank's size is in SS CP 52, which is not read, so ${sv(PLANT_START.sprTank)} and the first storey is a starting position`)}
  if(top>60000){add('Wet riser pump room',PLANT_START.wrPump,'L1',`over 60 m a wet rising main is needed and its pumps go in a fire pump room not lower than the main floor level (rule MEC-02); ${sv(PLANT_START.wrPump)}`);
    add('Wet riser tank room',PLANT_START.wrTank,'L1',`each wet rising main needs a tank of at least ${Math.round(PLANT_WR_M3*10)/10} m3 (rule MEC-47); ${sv(PLANT_START.wrTank)} and the first storey is a starting position`)}
  const amsl=dsAmsl();if(amsl!=null&&c.storeys>0){const at=top/1000+amsl,mode=at<=DS_WATER.main?'direct':at<=DS_WATER.tank?'tank':'pumped',est='worked out from the top storey\'s floor until the fittings are drawn';
    if(mode!=='direct')add('High level water tank room',PLANT_START.hiTank,'top',`the top storey is ${fmt(Math.round(at*10)/10)} m above mean sea level, so the water comes from a high level tank (rule SVC-D37, ${est}); no approved rule gives a day's use of water, so ${sv(PLANT_START.hiTank)}`);
    if(mode==='pumped'){add('Low level water tank room',PLANT_START.loTank,'L1',`above ${DS_WATER.tank} m a low level tank and pumps lift the water to the high level tank (rules SVC-D37 and MEC-46); ${sv(PLANT_START.loTank)}`);add('Water pump room',PLANT_START.wPump,'L1',`the duplicate pumps of rule MEC-46; ${sv(PLANT_START.wPump)}`)}}
  if(!/^(home|homes|residential|apartment)/i.test(String(c.use||''))&&c.area>0){const A=c.area*((c.storeys||1)+(c.basements||0)),row=PLANT_MDF.find(r=>A<=r[0]);
    if(row)add('MDF room',row[1],'L1',`rule ELE-23 gives at least ${row[1]===6?'3 x 2 m':row[1]+' m2'} for ${fmt(Math.round(A))} m2 of floor (all the floor area, as the usable area is not known yet), 3.5 m high, and rule ELE-24 puts it on the first or second storey`)}
  return out}
var ARCH_PLANT=ARCH_PLANT||[];ARCH_PLANT.push(plantRooms);
/* ---- the equipment ---- */
/* where n pieces of w x d go in a room (its box, less the access space), in rows along its longer side: [[x, y, rotation]], as many as fit up to n */
function plantGrid(r,w,d,n){const b=bboxPts(r.pts),m=PLANT_START.access,g=PLANT_START.gap,W=b.x1-b.x0-2*m,D=b.y1-b.y0-2*m,rot=W<D,a=rot?d:w,c=rot?w:d,nx=Math.max(0,Math.floor((W+g)/(a+g))),ny=Math.max(0,Math.floor((D+g)/(c+g))),out=[];
  if(!nx||!ny)return out;const x0=b.x0+m+(W-(nx*a+(nx-1)*g))/2+a/2,y0=b.y0+m+(D-(ny*c+(ny-1)*g))/2+c/2;for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){if(out.length>=n)return out;const x=x0+i*(a+g),y=y0+j*(c+g);if([[-1,-1],[1,-1],[1,1],[-1,1]].every(([s,t])=>pointInPoly(x+s*a/2,y+t*c/2,r.pts)))out.push([Math.round(x),Math.round(y),rot?90:0])}return out}
/* the equipment one room still needs: [{do:'place',...}] and a note when it does not fit */
function plantFit(r,objs,K){const has=objs.some(o=>o.t==='item'&&/^(PUMP|TANK)$/.test(o.code||'')&&pointInPoly(o.x,o.y,r.pts));if(has)return{cmds:[],n:0};
  const code=K.eq==='pumps'?'PUMP':'TANK',l=aiLib(code);if(!l)return{cmds:[],n:0};const at=plantGrid(r,l.w,l.d,K.eq==='pumps'?2:99);
  if(K.eq==='pumps'&&at.length<2)return{cmds:[],n:0,note:`"${r.name}" has no space for a duty and a standby pump with ${PLANT_START.access} mm round them: make it larger.`};if(!at.length)return{cmds:[],n:0,note:`"${r.name}" has no space for a tank with ${PLANT_START.access} mm round it: make it larger.`};
  return{cmds:at.map(([x,y,rot],i)=>({do:'place',code,x,y,rotation:rot,label:K.eq==='pumps'?`${K.label}, ${i?'standby':'duty'}`:K.label})),n:at.length}}
/* the design step for one discipline: equipment in each of its plant rooms on every floor */
function plantPlan(disc){const F=[],notes=[];let rooms=0,n=0;dsEach((objs,f)=>{const cmds=[];objs.forEach(r=>{const K=plantKind(r);if(!K||K.disc!==disc)return;rooms++;const q=plantFit(r,objs,K);cmds.push(...q.cmds);n+=q.n;if(q.note)notes.push(`${f}: ${q.note}`)});F.push({name:f,cmds})});
  const cmds=elecCmds(F),what=disc==='fire'?'sprinkler and wet riser':'water';
  notes.unshift(!rooms?`No ${what} tank or pump room is on the plan.`:n?`${n} piece${n>1?'s':''} of ${what} plant in ${rooms} room${rooms>1?'s':''}: tanks as sectional modules filling the room, a duty and a standby pump in each pump room. Not sized: the sizes wait for the engineer. ${PLANT_START.access} mm round them is a starting value, not a rule.`:`The ${what} plant rooms already have their equipment.`);
  notes.push(PLANT_ADV);return{cmds,notes}}
DESIGN_STEPS.push({id:'plumb.plant',disc:'plumb',stage:1,label:'Water tanks and pumps in their plant rooms',needs:[],plan:()=>plantPlan('plumb')},
  {id:'fire.plant',disc:'fire',stage:1,label:'Sprinkler and wet riser tanks and pumps in their plant rooms',needs:[],plan:()=>plantPlan('fire')});
/* ---- the review ---- */
REVIEW_CHECKS.push({id:'svc.plant',disc:'plumb',run:()=>{const out=[],seen=new Set(),w=sprNow();ensureBld(S);const nUp=S.bld.levels.filter(l=>l.kind!=='B').length;
  dsEach((objs,f)=>objs.forEach(r=>{const K=plantKind(r);if(!K)return;seen.add(K.k);if(objs.some(o=>o.t==='item'&&/^(PUMP|TANK)$/.test(o.code||'')&&pointInPoly(o.x,o.y,r.pts)))return;
    out.push({id:'svc.plant:empty:'+r.id,disc:K.disc,sev:'should',rule:K.rule,floor:f,ids:[r.id],at:(b=>[Math.round((b.x0+b.x1)/2),Math.round((b.y0+b.y1)/2)])(bboxPts(r.pts)),text:`"${r.name}" has no ${K.eq==='pumps'?'pumps':'tank'} in it yet: lay out the plant.`,fix:null})}));
  const want=[];if(w.on.size){want.push(['sprPump','Sprinkler pump room','MEC-09','fire'],['sprTank','Sprinkler tank room','MEC-04','fire'])}if(plantTop({storeys:nUp})>60000)want.push(['wrPump','Wet riser pump room','MEC-02','fire'],['wrTank','Wet riser tank room','MEC-47','fire']);
  want.forEach(([k,name,rule,disc])=>{if(!seen.has(k))out.push({id:'svc.plant:none:'+k,disc,sev:'should',rule,floor:'',ids:[],at:null,text:`No ${name.toLowerCase()} is on the plan, and rule ${rule} asks for one. Plan the rooms again or draw it, then lay out the plant.`,fix:null})});return out}});
