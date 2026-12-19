/* ================= state ================= */
const PREF_DEF={wall3d:'full',grid:1000,snap:true,snapSize:50,osnap:true,ortho:true,dims:'sel',gaps:true,clear:true,clash:true,wall:150,theme:'system',fill:'solid',lbl:'name',inv:true,lib:true,insp:true,roadW:6000,fenceH:2400,paintCol:'#d9c7a7',paintFace:false,trunkW:150,trunkH:100};
let P=Object.assign({},PREF_DEF);try{Object.assign(P,JSON.parse(store.get('osk-prefs')||'{}'))}catch(e){}
if(P.dims===true)P.dims='sel';if(P.dims===false)P.dims='off';
if(!P.layers||typeof P.layers!=='object')P.layers={};if(!Array.isArray(P.hideCats))P.hideCats=[];
if(P.clear===false)P.layers.zones=false;if(P.gaps===false)P.layers.gaps=false;if(P.dims==='off'){P.layers.walldims=false;P.dims='sel'}delete P.clear;delete P.gaps;
const LY=k=>k==='secz'?P.layers.secz===true:P.layers[k]!==false;
function visible(o){if(typeof SU!=='undefined'&&SU&&SU.hidden.size&&SU.hidden.has(o.id))return false;if(isSite(o))return LY('site');if(o.t==='room'||o.t==='wall')return LY('walls');if(o.t==='item')return isCeil(o)?LY('ceil'):(isCol(o)||isCore(o))?LY('walls'):isOpening(o)?LY('doors'):(isRiser(o)||(isDev(o)&&!isDevFloor(o)))?LY('ceil'):isCarp(o)?LY('carp'):(LY('furn')&&!P.hideCats.includes(o.cat)&&!(o.setCat&&P.hideCats.includes(o.setCat)));if(o.t==='text')return LY('texts');if(o.t==='dim')return LY('measures');if(o.t==='trunk')return LY('ceil');return true}
const savePrefs=()=>store.set('osk-prefs',JSON.stringify(P));
if(!P.det||typeof P.det!=='object')P.det={tmin:75,tmax:350,gap:1850,rooms:true};

