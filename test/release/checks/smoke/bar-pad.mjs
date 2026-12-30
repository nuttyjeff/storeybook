/* smoke check: found by using 6.1.0 beside 6.0.0 (29 Dec 2026). Fails on the code before it */
import {ev,devFile} from './_lib.mjs';
export const checks=[
{id:'s-bar-pad',name:'On an iPad on its side every button of the toolbar is in sight, Path and Paved too, wide enough for a finger and for its own word',solo:true,open:false,timeout:60000,run:async(_,{b})=>{const d={};let pass=true;
  const ctx=await b.newContext({viewport:{width:1194,height:834},hasTouch:true,isMobile:true}),pg=await ctx.newPage();pg.errs=[];pg.on('pageerror',e=>pg.errs.push(e.message));
  try{await pg.goto(devFile(),{waitUntil:'load'});await pg.waitForFunction(()=>window.__osp&&window.__osp.S);await pg.waitForTimeout(400);
    for(const [w,h] of [[1210,834],[1194,834],[1180,820],[1133,744],[1080,810]]){await pg.setViewportSize({width:w,height:h});await pg.waitForTimeout(200);
      const r=await ev(pg,()=>{const k=document.querySelector('.dock'),B=[...k.querySelectorAll('.btn')].filter(e=>e.offsetWidth),R=B.map(e=>e.getBoundingClientRect()),K=k.getBoundingClientRect();return{n:B.length,over:k.scrollWidth-k.clientWidth,out:R.filter(q=>q.left<K.left-1||q.right>K.right+1).length,w:Math.round(Math.min(...R.map(q=>q.width))),h:Math.round(Math.min(...R.map(q=>q.height))),word:B.filter(e=>e.scrollWidth>e.clientWidth+1).map(e=>e.textContent.trim())}});
      d[w]=r;pass=pass&&r.n>=20&&r.over<=0&&!r.out&&r.w>=40&&r.h>=44&&!r.word.length}
  }finally{await ctx.close()}return{pass:pass&&!pg.errs.length,detail:{...d,errs:pg.errs}}}}];
