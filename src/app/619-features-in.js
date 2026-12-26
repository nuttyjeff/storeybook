/* what the features brought (012-features.js) goes into the tables that are read as they are. Last of all the files before the page starts, so a feature's own number does not matter */
{AI_SETS.unshift(...FEAT.sets);const old=Object.assign({},AI_KINDS);Object.keys(AI_KINDS).forEach(k=>delete AI_KINDS[k]);Object.assign(AI_KINDS,FEAT.kinds);Object.keys(old).forEach(k=>{if(!(k in AI_KINDS))AI_KINDS[k]=old[k]});
Object.keys(FEAT.cmds).forEach(d=>{if(FEAT.cmds[d].agent!==false)AIC_CAN.add(d)});FAC_BLD.push(...FEAT.facadeKeys);FAC_OBJ.push(...FEAT.facadeObjKeys)}
