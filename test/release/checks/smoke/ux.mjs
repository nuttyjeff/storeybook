/* smoke checks: the fixes the ease-of-use suite found (test/tools/ux-suite.mjs, 22 Dec 2026). Each fails on the code before them */
import {ev} from './_lib.mjs';
const w=(pg,ms)=>pg.waitForTimeout(ms);
const wrap=f=>async(pg,...a)=>{const d={};try{const ok=await f(pg,d,...a);d.ok=ok;d.errs=pg.errs.slice(0,3);return{pass:[].concat(ok).every(Boolean)&&!pg.errs.length,detail:d}}catch(e){d.err=String(e&&e.stack||e).slice(0,500);return{pass:false,detail:d}}};
/* an AI answer pasted in, so the preview and its bar show, with no AI */
const preview=async pg=>{await ev(pg,()=>{const o=window.__osp;o.newTab(o.blankPlan());if(document.querySelector('#ai-panel').hidden)document.querySelector('#m-ai').click()});await w(pg,400);await ev(pg,()=>document.querySelector('#ai-tabs [data-prov="paste"]').click());
  await ev(pg,()=>{document.querySelector('#ai-pr').value=JSON.stringify({reply:'Drawn.',commands:[{do:'room',name:'Office',x:0,y:0,w:14000,h:9000}]});document.querySelector('#ai-panel [data-ai="papply"]').click()});await w(pg,900)};
/* is the middle of each, and the end of a text's last line, its own and not under something else */
const free=(pg,sel)=>ev(pg,sel=>[...document.querySelectorAll(sel)].filter(e=>e.getClientRects().length).map(e=>{const r=e.getBoundingClientRect(),h=document.elementFromPoint(r.left+r.width/2,r.top+r.height/2);return{t:e.textContent.trim().slice(0,20),own:!!h&&(h===e||e.contains(h)),by:h&&(h.id||h.className||h.tagName)}}),sel);
export const checks=[
{id:'s-ux-bar-clear',name:'Computer, 1440 px: with the assistant open beside an AI preview, the preview bar stands in the part of the plan the assistant leaves free: its Accept and Undo can both be pressed, and it goes back to the middle when the assistant is closed',open:{viewport:{width:1440,height:900}},timeout:60000,
 run:wrap(async(pg,d)=>{await preview(pg);await w(pg,700);d.panel=await ev(pg,()=>!document.querySelector('#ai-panel').hidden);d.btn=await free(pg,'#ai-bar [data-ai=accept],#ai-bar [data-ai=reject]');
  await ev(pg,()=>document.querySelector('#ai-panel [data-ai=close]').click());await w(pg,600);d.mid=await ev(pg,()=>{const b=document.querySelector('#ai-bar');return!b.hidden&&!b.style.left});
  return[d.panel,d.btn.length===2&&d.btn.every(x=>x.own),d.mid]})},
{id:'s-ux-legend-dot',name:'Phone: while an AI preview shows, the end of the comparison key ("vs before AI ... removed") is not under the AI bubble',open:{phone:true},timeout:60000,
 run:wrap(async(pg,d)=>{await preview(pg);await w(pg,400);d.st=await ev(pg,()=>{const lg=document.querySelector('#cmp-legend'),dot=document.querySelector('#ai-dot');const vis=e=>!!e&&!e.hidden&&e.getClientRects().length>0;if(!vis(lg))return{lg:false};
    const tw=document.createTreeWalker(lg,NodeFilter.SHOW_TEXT);let last=null;for(let t;(t=tw.nextNode());)if(t.textContent.trim())last=t;const rg=document.createRange();rg.selectNodeContents(last);const rs=[...rg.getClientRects()].pop(),h=document.elementFromPoint(Math.min(innerWidth-1,rs.right-3),rs.top+rs.height/2);
    return{lg:true,dot:vis(dot),words:last.textContent.trim(),under:!!h&&!lg.contains(h),by:h&&(h.id||h.className),inScreen:lg.getBoundingClientRect().right<=innerWidth}});return[d.st.lg,d.st.dot,!d.st.under,d.st.inScreen]})},
{id:'s-ux-soft-toast',name:'"See an example": the 3D view\'s "drawn softer" note waits until the example\'s own message has gone, instead of taking its place',open:{viewport:{width:1440,height:900}},timeout:60000,
 run:wrap(async(pg,d)=>{await ev(pg,()=>window.__osp.exampleOpen());await w(pg,400);d.a=await ev(pg,()=>document.querySelector('#toast').textContent);await ev(pg,()=>window.__osp.toastSoon('The 3D view is drawn softer here to keep it moving'));await w(pg,300);d.b=await ev(pg,()=>document.querySelector('#toast').textContent);
  await pg.waitForFunction(()=>/softer/.test(document.querySelector('#toast').textContent)&&!document.querySelector('#toast').hidden,null,{timeout:20000}).then(()=>d.c=true).catch(()=>d.c=false);
  d.uses=await ev(pg,()=>/toastSoon\(T3\.slowBig/.test(document.documentElement.innerHTML));return[/An example office/.test(d.a),d.b===d.a,d.c,d.uses]})}];
