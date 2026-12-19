/* ================= state ================= */
const PREF_DEF={wall3d:'full',grid:1000,snap:true,snapSize:50,osnap:true,ortho:true,dims:'sel',gaps:true,clear:true,clash:true,wall:150,theme:'system',fill:'solid',lbl:'name',inv:true,lib:true,insp:true,roadW:6000,fenceH:2400,paintCol:'#d9c7a7',paintFace:false,trunkW:150,trunkH:100};
let P=Object.assign({},PREF_DEF);try{Object.assign(P,JSON.parse(store.get('osk-prefs')||'{}'))}catch(e){}
if(P.dims===true)P.dims='sel';if(P.dims===false)P.dims='off';
if(!P.layers||typeof P.layers!=='object')P.layers={};if(!Array.isArray(P.hideCats))P.hideCats=[];
if(P.clear===false)P.layers.zones=false;if(P.gaps===false)P.layers.gaps=false;if(P.dims==='off'){P.layers.walldims=false;P.dims='sel'}delete P.clear;delete P.gaps;
const LY=k=>k==='secz'?P.layers.secz===true:P.layers[k]!==false;
/* services slice 4 (19 Dec 2026): service runs, risers and devices have their own Services layer, and each of the ten systems can be hidden on its own
   (P.layers 'sv_<system>' false). Services were on the Ceiling layer before: someone who had Ceiling hidden had services hidden too, so the first time this
   version reads their settings, Services starts hidden as well and what they see does not change. P.lySvc marks that this was done, once */
if(!P.lySvc){if(P.layers.ceil===false&&!('svc' in P.layers))P.layers.svc=false;P.lySvc=1;try{store.set('osk-prefs',JSON.stringify(P))}catch(e){}}
/* is this system on show: the Services layer is on and the system is not hidden */
const svcShown=k=>LY('svc')&&LY('sv_'+k);
function visible(o){if(typeof SU!=='undefined'&&SU&&SU.hidden.size&&SU.hidden.has(o.id))return false;if(isSite(o))return LY('site');if(o.t==='room'||o.t==='wall')return LY('walls');if(o.t==='item')return isCeil(o)?LY('ceil'):(isCol(o)||isCore(o))?LY('walls'):isOpening(o)?LY('doors'):isRiser(o)?svcShown(svcSys(o)):isDev(o)?svcShown(devSysOf(o)):isCarp(o)?LY('carp'):(LY('furn')&&!P.hideCats.includes(o.cat)&&!(o.setCat&&P.hideCats.includes(o.setCat)));if(o.t==='text')return LY('texts');if(o.t==='dim')return LY('measures');if(o.t==='trunk')return svcShown(svcSys(o));return true}
const savePrefs=()=>store.set('osk-prefs',JSON.stringify(P));
if(!P.det||typeof P.det!=='object')P.det={tmin:75,tmax:350,gap:1850,rooms:true};

