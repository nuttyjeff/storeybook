/* ================= state ================= */
const PREF_DEF={wall3d:'full',grid:1000,snap:true,snapSize:50,osnap:true,ortho:true,dims:'sel',gaps:true,clear:true,clash:true,theme:'system',fill:'solid',lbl:'name',inv:true,lib:true,insp:true,roadW:6000,pathW:1500,pathFin:'concrete',pavedFin:'concrete',fenceH:2400,paintCol:'#d9c7a7',paintFace:false,trunkW:150,trunkH:100};
let P=Object.assign({},PREF_DEF);try{Object.assign(P,JSON.parse(store.get('osk-prefs')||'{}'))}catch(e){}
/* the thickness of room walls belongs to the plan (S.wallT; P.wall reads and writes it, 070-building-model.js), so a file gives the same areas and quantities on every
   computer. Until 24 Dec 2026 it was a setting of the browser: what was set there is what new plans start with, and what the plans already kept in this browser take */
const WALL_T=150,wallTOk=v=>typeof v==='number'&&isFinite(v)&&v>=0&&v<=1000;if(!wallTOk(P.wallNew))P.wallNew=P.wall!=null&&wallTOk(+P.wall)?+P.wall:WALL_T;delete P.wall;
if(P.dims===true)P.dims='sel';if(P.dims===false)P.dims='off';
if(!P.layers||typeof P.layers!=='object')P.layers={};if(!Array.isArray(P.hideCats))P.hideCats=[];
if(P.clear===false)P.layers.zones=false;if(P.gaps===false)P.layers.gaps=false;if(P.dims==='off'){P.layers.walldims=false;P.dims='sel'}delete P.clear;delete P.gaps;
/* Security zones and Slab panels are off until asked for */const LY=k=>k==='secz'||k==='slabs'?P.layers[k]===true:P.layers[k]!==false;
/* services slice 4 (19 Dec 2026): service runs, risers and devices have their own Services layer, and each of the systems can be hidden on its own
   (P.layers 'sv_<system>' false). Services were on the Ceiling layer before; the Services tag always starts shown, even for someone who had Ceiling
   items hidden (owner, 19 Dec 2026: "Always start shown") */
/* is this system on show: the Services layer is on and the system is not hidden */
const svcShown=k=>LY('svc')&&LY('sv_'+k)&&(!DISC_VIEW||DISC_SYS[k]===DISC_VIEW);
/* areas, quantities and the cost are of the building, not of the view: a room, a run or a tag that is hidden still counts. Everything worked out inside measured() sees it all */
let MEASURING=0;const measured=fn=>{MEASURING++;try{return fn()}finally{MEASURING--}};
function visible(o){if(MEASURING)return true;if(typeof SU!=='undefined'&&SU&&SU.hidden.size&&SU.hidden.has(o.id))return false;if(DISC_VIEW&&!discShows(o))return false;if(isSite(o))return LY('site');if(o.t==='room'||o.t==='wall')return LY('walls');if(o.t==='item')return isCeil(o)?LY('ceil'):(isCol(o)||isCore(o))?LY('walls'):isOpening(o)?LY('doors'):isRiser(o)?svcShown(svcSys(o)):isDev(o)?svcShown(devSysOf(o)):isCarp(o)?LY('carp'):isBeam(o)?LY('beams'):(LY('furn')&&!P.hideCats.includes(o.cat)&&!(o.setCat&&P.hideCats.includes(o.setCat)));if(o.t==='text')return LY('texts');if(o.t==='dim')return LY('measures');if(o.t==='trunk')return svcShown(svcSys(o));return true}
/* not the wall thickness: P.wall is the one of the plan on screen (070), and written here it became that of whatever plan another window had open (26 Dec 2026). What new plans get goes under its name, for 5.1.1, which reads it there */const savePrefs=()=>{const q=Object.assign({},P);q.wall=q.wallNew;/* a provider's card that is only looked at has borrowed the choice (589): the one from before is what is kept */try{if(NCP.was&&q.ai)q.ai=Object.assign({},q.ai,{prov:NCP.was.prov});/* what another window chose last stays what a new one starts with, until something is chosen here */if(AI.far&&q.ai&&q.ai.prov===AI.far.here)q.ai=Object.assign({},q.ai,{prov:AI.far.prov})}catch(e){}return store.set('osk-prefs',JSON.stringify(q))};
if(!P.det||typeof P.det!=='object')P.det={tmin:75,tmax:350,gap:1850,rooms:true};

