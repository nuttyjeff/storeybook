/* test hook for homes (468-homes-a-model.js) */
/*@dev-only*/if(window.__osp)Object.assign(window.__osp,{homesFind:()=>homesFind(),homesAll:()=>homesAll().map(x=>({stack:x.h.stack,type:x.h.type,mir:!!x.h.mir,beds:x.beds,area:x.area,ids:x.rooms.map(r=>r.id)})),homesOn:()=>homesOn(),selIds:()=>[...sel]});
