/* what the features brought (012-features.js) goes into the tables that are read as they are. Last of all the files before the page starts, so a feature's own number does not matter.
   n: how much of it is there already, when a part of the app arrives later (013-kit-part.js) */
const featMark=()=>({sets:FEAT.sets.length,kinds:Object.keys(FEAT.kinds),cmds:Object.keys(FEAT.cmds),fac:FEAT.facadeKeys.length,obj:FEAT.facadeObjKeys.length,clean:FEAT.clean.bld.length});
function featIn(n){n=n||{sets:0,kinds:[],cmds:[],fac:0,obj:0};AI_SETS.unshift(...FEAT.sets.slice(n.sets));const old=Object.assign({},AI_KINDS),add=Object.keys(FEAT.kinds).filter(k=>!n.kinds.includes(k));Object.keys(AI_KINDS).forEach(k=>delete AI_KINDS[k]);add.forEach(k=>{AI_KINDS[k]=FEAT.kinds[k]});Object.keys(old).forEach(k=>{if(!(k in AI_KINDS))AI_KINDS[k]=old[k]});
  Object.keys(FEAT.cmds).filter(d=>!n.cmds.includes(d)).forEach(d=>{if(FEAT.cmds[d].agent!==false)AIC_CAN.add(d)});FAC_BLD.push(...FEAT.facadeKeys.slice(n.fac));FAC_OBJ.push(...FEAT.facadeObjKeys.slice(n.obj))}
featIn();
