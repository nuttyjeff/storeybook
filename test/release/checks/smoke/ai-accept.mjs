/* smoke checks: an AI preview can always be accepted (owner, 17 Dec 2026: "after building ... i can't seem to accept the build").
   On a computer the assistant's window opens over the top of the plan, where the AI preview bar is, and covered the bar's Accept button.
   The window now carries Accept and Undo itself while an answer waits. Nothing here calls an AI: the answer goes in by the Copy & paste tab */
import {ev} from './_lib.mjs';
const ANS=JSON.stringify({reply:'A test building.',commands:[{do:'clear_floor'},{do:'room',name:'Office',x:0,y:0,w:24000,h:12000},{do:'add_floor',total:3},{do:'building',facade:'glass',roof:'flat'}]});
const run=async pg=>{const d={};
  const preview=async()=>{await ev(pg,a=>{const o=window.__osp;if(document.querySelector('#ai-panel').hidden)document.querySelector('#b-ai').click();document.querySelector('#ai-tabs [data-prov="paste"]').click();const t=document.querySelector('#ai-pr');t.value=a;document.querySelector('[data-ai="papply"]').click()},ANS);await pg.waitForTimeout(700)};
  /* a control a person can press: on screen, and the thing under its middle is the control itself */
  const reach=q=>ev(pg,q=>{const hit=e=>{if(!e||!e.getClientRects().length)return null;const r=e.getBoundingClientRect(),t=document.elementFromPoint(r.left+r.width/2,r.top+r.height/2);return{on:r.left>=0&&r.top>=0&&r.right<=innerWidth&&r.bottom<=innerHeight,hit:t===e||e.contains(t),at:[Math.round(r.left+r.width/2),Math.round(r.top+r.height/2)]}};
    return{bar:hit(document.querySelector('#ai-bar [data-ai="'+q+'"]')),win:hit(document.querySelector('#ai-pend [data-aip="'+q+'"]')),panel:!document.querySelector('#ai-panel').hidden,pending:!!window.__osp.AI().pending}},q);
  const st=()=>ev(pg,()=>({floors:window.__osp.S().bld.levels.length,rooms:window.__osp.S().objs.filter(o=>o.t==='room').length,pending:!!window.__osp.AI().pending,strip:(()=>{const e=document.querySelector('#ai-pend');return !!e&&!e.hidden&&e.getClientRects().length>0})()}));
  const s0=await st();await preview();d.a=await reach('accept');const pick=x=>x.win&&x.win.on&&x.win.hit?x.win:x.bar&&x.bar.on&&x.bar.hit?x.bar:null;
  const pa=pick(d.a);if(pa){await pg.mouse.click(pa.at[0],pa.at[1]);await pg.waitForTimeout(500)}d.afterAccept=await st();
  /* and Undo: preview again, press Undo, the plan is as it was before that preview */
  const s1=await st();await preview();d.u=await reach('reject');const pu=pick(d.u);if(pu){await pg.mouse.click(pu.at[0],pu.at[1]);await pg.waitForTimeout(500)}d.afterUndo=await st();
  const pass=!s0.pending&&d.a.pending&&!!pa&&!d.afterAccept.pending&&d.afterAccept.floors===3&&!d.afterAccept.strip
    &&d.u.pending&&!!pu&&!d.afterUndo.pending&&d.afterUndo.floors===s1.floors&&d.afterUndo.rooms===s1.rooms&&!d.afterUndo.strip&&pg.pe.length===0;
  return{pass,detail:{...d,pe:pg.pe.slice(0,3)}}};
export const checks=[
{id:'s-ai-accept-reach',name:'AI preview on a desktop screen: with the assistant window open, an Accept button can be pressed (on screen and not covered) and keeps the answer; Undo likewise puts the plan back; the buttons in the window go once the answer is settled',open:{viewport:{width:1400,height:900}},run},
{id:'s-ai-accept-laptop',name:'AI preview on a 1280 px laptop: with the assistant window open, Accept and Undo can each be pressed and work',open:{viewport:{width:1280,height:720}},run},
];
