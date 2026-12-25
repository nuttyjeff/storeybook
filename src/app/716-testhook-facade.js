/* ================= test hook for the facade's walkway and arched windows (dev build only) ================= */
/*@dev-only*/if(window.__osp)Object.assign(window.__osp,{facOpt:(k,o)=>facOpt(k,o),facWinPic:(arch,shut)=>{const m=facWinMat(shut||0,1,0.4,0.5,0.3,{},arch);return m.map.image.toDataURL()},showBldPanel:()=>showTab('bld',true),floorPlate:()=>floorPlate()});/*@end-dev-only*/
/*@dev-only*/if(window.__osp)Object.assign(window.__osp,{walkSideOf:(p,o)=>walkSideOf(p,o||[]),walkSidesParse:v=>walkSidesParse(v)});/*@end-dev-only*/
/*@dev-only*/if(window.__osp)Object.assign(window.__osp,{buildingSchedule:()=>buildingSchedule()});/*@end-dev-only*/
/*@dev-only*/if(window.__osp)Object.assign(window.__osp,{facOpenKind:k=>facOpenKind(k)});/*@end-dev-only*/
