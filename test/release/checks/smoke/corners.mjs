/* smoke checks: corners that line up (owner, 25 Dec 2026: "the radiuses here don't match or line up. fit stuff like this all around the app pls"). What stands in the corner of a round
   bar, menu or panel is as far in at the side as at the top or bottom, and its corner is the outer one less that gap. The measuring is test/tools/corners.mjs, over its main screens.
   Each fails on the code before. No AI, no network */
import {measure,line,LOOK,NEAR,KINDS,SIZES} from '../../../tools/corners.mjs';
const T=(id,name,dev,phone)=>({id,name,open:{sample:false,phone,...(phone?{}:{viewport:{width:1440,height:900}})},timeout:100000,run:async pg=>{const d={};try{
  const R=await measure(pg.context().browser(),{devs:[dev],quick:true});d.bad=R.cases.map(line);d.lost=R.lost;
  /* the measuring itself still sees a fault: the bar's side made 5 px wider */
  d.sees=await pg.evaluate(async([src,near,q,...tab])=>{document.querySelector(q).style.paddingInline='14px';await new Promise(r=>setTimeout(r,100));return new Function('return '+src)()([near,...tab]).filter(x=>x.kind==='gap').length},[LOOK.toString(),NEAR,phone?'#mbar':'.dock',KINDS,SIZES]);
  return{pass:!d.bad.length&&!d.lost.length&&d.sees>0&&!pg.errs.length,detail:d}}catch(e){d.err=String(e&&e.stack||e).slice(0,500);return{pass:false,detail:d}}}});
export const checks=[
T('s-corners','On a desktop, in the bottom bar, the Library, every Details tab, the menus, Find, the assistant and its menus and the 3D bar, whatever stands in a round corner has equal gaps and a corner that follows it','desk',false),
T('p-corners','On a 390 px phone the same: the bar, the sheets, the menus and the assistant','phone',true)
];
