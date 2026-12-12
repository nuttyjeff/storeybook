/* ================= test hook: stepped and terraced floors ================= */
/*@dev-only*/if(window.__osp)Object.assign(window.__osp,{terraceMeshes:()=>{const out=[];if(T3&&T3.group)T3.group.traverse(o=>{const u=o.userData||{};if(!u.terrace&&!u.terraceTop)return;const g=(o.geometry&&o.geometry.parameters)||{};out.push({k:u.terrace?'edge':'top',v:u.terrace||u.terraceTop,x:o.position.x*1000,y:o.position.z*1000,z:o.position.y*1000,w:(g.width||0)*1000,d:(g.depth||0)*1000})});return out},
  bldFloors:()=>(T3&&T3.bldPick||[]).map(k=>({name:k.name,y:k.y,plates:k.plates}))});/*@end-dev-only*/
