/* smoke check: a saved plan opens as the plan that was saved, for the case the random users found on 16 Dec 2026 (typist-1, seed 1515):
   the tutorial's office (one room, a partition and a second wall, which split it into three rooms) with one of the three rooms deleted.
   Opening the saved file re-formed the big room with one more corner, where the second wall meets its side, so the room's points had changed. */
import {ev} from './_lib.mjs';
export const checks=[
{id:'s-save-split-room',name:'Save and open: a room split by walls comes back with the same corners, with all its parts and after one part is deleted; opening the file a second time changes nothing either',
 open:{sample:false},timeout:60000,
 run:async(pg)=>{const d={};try{
   const rooms=()=>ev(pg,()=>JSON.stringify(window.__osp.S().objs.filter(x=>x.t==='room').map(x=>[x.id,x.pts]).sort())),reopen=async n=>{await ev(pg,n=>{const o=window.__osp;o.openPlanText(o.planJSON(),null,n)},n);await pg.waitForTimeout(300)},nR=()=>ev(pg,()=>window.__osp.S().objs.filter(x=>x.t==='room').length),r={};
   await ev(pg,()=>{const o=window.__osp;o.newTab(o.blankPlan());o.addObjs([{id:'of1',t:'room',name:'Office',pts:[[0,0],[12000,0],[12000,8000],[0,8000]],gid:null},{id:'w1',t:'wall',pts:[[8000,0],[8000,8000]],th:150,closed:false,gid:null},{id:'w2',t:'wall',pts:[[8000,4000],[12000,4000]],th:150,closed:false,gid:null}],false);o.fit()});await pg.waitForTimeout(300);
   r.n3=await nR();const a0=await rooms();await reopen('a.json');r.same3=(await rooms())===a0;
   /* delete the top right room, as the random user did */
   r.top=await ev(pg,()=>{const o=window.__osp,t=o.S().objs.find(x=>x.t==='room'&&x.pts.every(p=>p[0]>=8000&&p[1]<=4000));if(!t)return false;o.setTool('select');o.selectIds([t.id]);if(document.activeElement&&document.activeElement.blur)document.activeElement.blur();return true});await pg.mouse.move(700,450);await pg.keyboard.press('Delete');await pg.waitForTimeout(300);
   r.n2=await nR();const b0=await rooms(),n0=await ev(pg,()=>window.__osp.S().objs.length);await reopen('b.json');const b1=await rooms();r.same2=b1===b0;r.nSame=(await ev(pg,()=>window.__osp.S().objs.length))===n0;
   await reopen('c.json');r.again=(await rooms())===b1;if(!r.same2)r.diff=[b0,b1];
   Object.assign(d,r);d.errs=pg.errs.slice(0,3);return{pass:r.n3===3&&r.same3&&r.top&&r.n2===2&&r.same2&&r.nSame&&r.again&&!pg.errs.length,detail:d}}catch(e){d.err=String(e).slice(0,300);return{pass:false,detail:d}}}},
];
