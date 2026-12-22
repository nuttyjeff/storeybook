/* ================= test hook: ease of use ================= */
/*@dev-only*/if(window.__osp)Object.assign(window.__osp,{discSet:v=>discSet(v),discView:()=>DISC_VIEW,discOf:id=>discOf(byId(id)),visIds:()=>S.objs.filter(visible).map(o=>o.id),startOpen:f=>startOpen(!!f),svcLevelOf:id=>svcLevel(byId(id)),svcLvAt:(id,t)=>svcLvAt(byId(id),t)});/*@end-dev-only*/
