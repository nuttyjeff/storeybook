/* smoke check: the ceiling projector at an install-class size (owner, 21 Dec 2026: "the conference room projectors look too small, we have to scale them
   way up"). 545 x 436 x 164 mm is Epson's published body size for the Pro L1070U (EB-L1070U) without feet. Fails on the code before: the built-in row
   was 450 x 350 x 130 and there was no library step 17. */
import {ev,to3D} from './_lib.mjs';
const w=(pg,ms)=>pg.waitForTimeout(ms);
export const checks=[
{id:'s-prj-size',name:'Projector size: the ceiling projector is 545 × 436 × 164 mm in the library and in a U conference fit-out; an older library row at the old size is updated with a note, a row the user resized is kept; 3D draws it',
 open:{sample:false},timeout:120000,
 run:async(pg)=>{const d={};try{
   d.lib=await ev(pg,()=>{const o=window.__osp,csv=o.defLibCSV(),row=csv.split('\n').find(l=>l.startsWith('PRJ-C,')),
     old={code:'PRJ-C',w:450,d:350,h:130},mine={code:'PRJ-C',w:600,d:350,h:130},n1=o.libStep(17,[old]),n2=o.libStep(17,[mine]);
     return{row,old:[old.w,old.d,old.h],n1,mine:[mine.w,mine.d,mine.h],n2,v:o.LIB_V}});
   d.fit=await ev(pg,()=>{const o=window.__osp;o.newTab(o.blankPlan());const id=o.confNew({size:'60',w:10000,h:6000,seats:24,bench:'yes',disp:'projector'});o.fit();
     return o.S().objs.filter(x=>x.tp===id&&x.code==='PRJ-C').map(x=>[x.w,x.d,x.h])});
   await to3D(pg);await w(pg,800);
   const ok=/^PRJ-C,Projector \(ceiling\),Electrical,proj,545,436,164,/.test(d.lib.row)&&d.lib.old.join()==='545,436,164'&&d.lib.n1.length===1&&d.lib.mine.join()==='600,350,130'&&!d.lib.n2.length&&d.lib.v>17/* a step runs only while its number is below LIB_V */
     &&d.fit.length===3&&d.fit.every(s=>s.join()==='545,436,164');
   d.errs=pg.errs.slice(0,3);return{pass:ok&&!pg.errs.length,detail:d}}catch(e){d.err=String(e).slice(0,300);return{pass:false,detail:d}}}},
];
