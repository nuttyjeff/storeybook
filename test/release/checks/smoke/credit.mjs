/* smoke checks: the credit. It opens its own pages (open:false), as it did as the creditShown group of smoke.mjs, from which it was moved (12 Dec 2026)
   with its code unchanged */
import {ev,ENGINE,devFile} from './_lib.mjs';
export const checks=[
/* the credit is never hidden: on desktop and iPad it sits at the right end of the plan tabs row, visible and on top in 2D, with many tabs, in 3D and while walking */
{id:'s-credit',open:false,
 run:async(_,{b,add})=>{const R=[];const out={};
  for(const [vw,vh,m] of [[1400,900,0],[1100,800,0],[1366,1024,1],[1024,1366,1],[834,1194,1]]){const ctx=await b.newContext({viewport:{width:vw,height:vh},deviceScaleFactor:1,isMobile:!!m&&ENGINE==='chromium',hasTouch:!!m});const bad=[];
  try{const pg=await ctx.newPage();await pg.goto(devFile(),{waitUntil:'load'});await pg.waitForFunction(()=>window.__osp&&window.__osp.S,{timeout:20000});await pg.waitForTimeout(400);
    const chk=async v=>{const r=await ev(pg,()=>{const e=document.querySelector('.credit');if(!e)return 'missing';const cs=getComputedStyle(e),a=e.getBoundingClientRect();if(cs.display==='none'||cs.visibility==='hidden'||+cs.opacity<0.3||!a.width)return 'not shown';if(a.left<0||a.top<0||a.right>innerWidth||a.bottom>innerHeight)return 'off screen';
      e.style.pointerEvents='auto';const hid=[[a.left+2,a.top+a.height/2],[a.right-2,a.top+a.height/2]].map(([x,y])=>document.elementFromPoint(x,y)).find(t=>t!==e&&!e.contains(t));e.style.pointerEvents='';return hid?'under '+(hid.id||hid.className):'ok'});if(r!=='ok')bad.push(v+': '+r)};
    await chk('2d');await ev(pg,()=>{const o=window.__osp;for(let i=0;i<6;i++)o.newTab(o.blankPlan())});await pg.waitForTimeout(300);await chk('7 tabs');
    await ev(pg,()=>document.querySelector('#v3d').click());await pg.waitForTimeout(2000);await chk('3d');
    await ev(pg,()=>{const o=window.__osp;if(o.walkStart)o.walkStart({pos:[0,0],yaw:0})});await pg.waitForTimeout(1200);await chk('walk');
  }catch(e){bad.push('error '+String(e).slice(0,120))}finally{await ctx.close()}out[vw+'x'+vh]=bad}
  add(R,'s-credit','The credit (Designed by Jeff Ying, BI) is shown, in view and not covered on desktop and iPad (landscape and upright): in 2D, with seven plan tabs, in 3D and while walking',Object.values(out).every(x=>!x.length),out);return R}},
];
