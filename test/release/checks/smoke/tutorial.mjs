/* smoke checks: the tutorial. Each check gets its own fresh page (see the folder runner in ../smoke.mjs).
   Moved here from the desktop group of smoke.mjs (12 Dec 2026) with their code unchanged: each opens the sample plan,
   as the group did first; from: names the group, whose "left no console errors" check also counts the errors on these pages.
   A check that records several ids lists the others in also: and records each with add(R,id,name,pass,detail) */
import {ev} from './_lib.mjs';
export const checks=[
   /* Tutorial: More > Tutorial lists ten chapters; each chapter runs in its own tab; every step is not yet done when it is shown, and is done (and the tutorial moves on) once Do it for me has carried it out; the last card of each chapter says it is done; leaving puts the drawers back */
{id:'s-tut-1',from:'desktop',open:{sample:true},timeout:240000,
 run:async(pg,{b,add})=>{const R=[],e0=()=>pg.errs.length;
   {const errs0=pg.errs.length;const onD=d=>d.accept().catch(()=>{});pg.on('dialog',onD);
    const pre=await ev(pg,()=>{const o=window.__osp;o.suKeys(true);return {lib:!!o.P().lib,insp:!!o.P().insp,tabs:o.tabs().length}});
    /* the offer on an empty plan: shown, gone once something is drawn, back when it is undone, and its x puts it away for good */
    const cta=await ev(pg,async()=>{const o=window.__osp,w=ms=>new Promise(r=>setTimeout(r,ms)),vis=()=>{const e=document.querySelector('#tut-cta');return !!e&&!e.hidden};o.newTab(o.blankPlan());await w(250);const off=vis();o.tutCtaShow(true);await w(80);const empty=vis();o.setTool('room');o.rectFinish([0,0],[4000,3000]);await w(80);const drawn=vis();o.undo();await w(80);const back=vis();document.querySelector('#tut-cta [data-c=x]').click();await w(80);const gone=vis(),pref=o.P().tutCta;delete o.P().tutCta;o.tutCtaShow(false);o.setTool('select');return {off,empty,drawn,back,gone,pref}});
    await pg.locator('#b-more').click();await pg.waitForTimeout(150);await pg.locator('#m-tut').click();await pg.waitForTimeout(250);
    const menu=await ev(pg,()=>{const m=document.querySelector('#tut-menu');return {open:!!m&&!m.hidden,n:m?m.querySelectorAll('[data-tc]:not([data-tc=x])').length:0}});
    await ev(pg,()=>{document.querySelector('#tut-menu').hidden=true});
    const chs=await ev(pg,()=>window.__osp.tutChapters());const bad=[];let steps=0,ends=0,rings=0;
    for(let c=0;c<chs.length;c++){await ev(pg,c=>window.__osp.tutStart(c),c);await pg.waitForTimeout(450);
      for(let i=0;i<chs[c];i++){const b=await ev(pg,()=>{window.__osp.tutTick();const hl=document.querySelector('.tut-hl');return {ok:window.__osp.tutStepOk(),ring:!!hl&&hl===window.__osp.tutTarget(),i:window.__osp.TUT().i}});if(b.i!==i){bad.push((c+1)+'.'+(i+1)+' not shown');break}if(b.ok===true&&i<chs[c]-1)bad.push((c+1)+'.'+(i+1)+' done before it was done');else if(typeof b.ok==='string')bad.push((c+1)+'.'+(i+1)+' '+b.ok);if(b.ring)rings++;
        await ev(pg,()=>window.__osp.tutAuto());let ok=false;for(let k=0;k<50&&!ok;k++){await pg.waitForTimeout(120);ok=await ev(pg,i=>window.__osp.TUT().i>i,i)}if(!ok){bad.push((c+1)+'.'+(i+1)+' did not move on');break}steps++}
      if(/Chapter \d+ done/.test(await ev(pg,()=>document.querySelector('#tut h4').textContent)))ends++}
    const fin=await ev(pg,async()=>{const o=window.__osp,w=ms=>new Promise(r=>setTimeout(r,ms));const done=Object.keys((o.P().tut||{}).done||{}).length,name=o.S().name;o.tutExit();if(o.WALK.on)document.querySelector('#b-walk').click();o.set3D(false);await w(200);o.suKeys(false);return {done,name,card:document.querySelector('#tut').hidden,lib:!!o.P().lib,insp:!!o.P().insp}});
    await pg.locator('#ptabs .ptab.on .x').click().catch(()=>{});await pg.waitForTimeout(300);pg.off('dialog',onD);
    add(R,'s-tut-1','Tutorial: an empty plan offers it, the offer goes once something is drawn and its x puts it away for good; More > Tutorial opens a list of ten chapters; in its own tab named Tutorial: small office, each of the '+chs.reduce((a,b)=>a+b,0)+' steps is shown not yet done, Do it for me carries it out and the tutorial moves on; every chapter ends on its done card and is remembered; leaving hides the card and puts the Library and Details drawers back as they were',
      !cta.off&&cta.empty&&!cta.drawn&&cta.back&&!cta.gone&&cta.pref===false&&menu.open&&menu.n===10&&chs.length===10&&!bad.length&&steps===chs.reduce((a,b)=>a+b,0)&&ends===10&&rings>=20&&fin.done===10&&/^Tutorial/.test(fin.name)&&fin.card&&fin.lib===pre.lib&&fin.insp===pre.insp&&pg.errs.length===errs0,{cta,menu,chs,steps,ends,rings,bad:bad.slice(0,6),fin,pre,errs:pg.errs.slice(errs0,errs0+3)})}
  return R}},
];
