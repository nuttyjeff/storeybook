/* smoke checks: "Design the whole building" (481-whole-*.js). One sentence typed in the assistant goes through the interview's brief, one button, the consultants'
   progress, one preview, the report card and the design report, with no AI. Each check gets its own fresh page and fails on the code before this work (no button). */
import {ev} from './_lib.mjs';
const w=(pg,ms)=>pg.waitForTimeout(ms);
const D={sample:false,viewport:{width:1440,height:900}},P={sample:false,phone:true};
const wrap=f=>async(pg,...a)=>{const d={};try{const ok=await f(pg,d,...a);d.ok=ok;d.errs=pg.errs.slice(0,3);return{pass:[].concat(ok).every(Boolean)&&!pg.errs.length,detail:d}}catch(e){d.err=String(e&&e.stack||e).slice(0,500);return{pass:false,detail:d}}};
/* a press as a person makes it: by finger on a phone, by mouse on a computer, at the middle of the control, which must be on screen and not covered */
const press=async(pg,q,phone)=>{const at=await ev(pg,q=>{const e=[...document.querySelectorAll(q)].find(x=>x.getClientRects().length);if(!e)return null;e.scrollIntoView({block:'nearest'});const r=e.getBoundingClientRect(),x=r.left+r.width/2,y=r.top+r.height/2,t=document.elementFromPoint(x,y);return t===e||e.contains(t)?[x,y,Math.min(r.width,r.height)]:null},q);
  if(!at)throw new Error('cannot press '+q);if(phone)await pg.touchscreen.tap(at[0],at[1]);else await pg.mouse.click(at[0],at[1]);await w(pg,350);return at[2]};
/* the sentence typed and sent, every question left to the interview's own judgement, then the button */
async function fromSentence(pg,q,phone){await pg.waitForSelector('#ai-dot:not([hidden])',{state:'attached',timeout:10000});await w(pg,500);await ev(pg,()=>{const d=document.querySelector('#ai-panel');if(d.hidden)[...document.querySelectorAll('#ai-dot,#b-ai')].find(e=>e.getClientRects().length).click()});await w(pg,500);
  await pg.fill('#ai-in',q);await press(pg,'#ai-send',phone);await w(pg,800);
  for(let i=0;i<6;i++){const j=await ev(pg,()=>!!(document.querySelector('#iv-card [data-iv="judge"]')||document.querySelector('#iv-card [data-iv="next"]')));if(!j)break;await press(pg,'#iv-card [data-iv="judge"],#iv-card [data-iv="next"]',phone);await w(pg,300)}
  const t0=Date.now(),h=await press(pg,'#iv-card [data-whole="go"]',phone);return{t0,h}}
const finished=async pg=>{await pg.waitForFunction(()=>{const W=window.__osp.WHOLE();return !!W.done||(!W.run&&!(W.at&&W.at.arch&&!W.at.arch.t1))},null,{timeout:150000})};
const state=pg=>ev(pg,()=>{const o=window.__osp,S=o.S(),b=S.bld,e=document.querySelector('#whole-pg'),r=e&&e.getBoundingClientRect();return{pend:!!o.AI().pending,n:o.AI().pending&&o.AI().pending.n,floors:b.levels.length,rooms:b.levels.reduce((a,l)=>a+((l.unique?l.base:b.typical)||[]).filter(q=>q.t==='room').length,0),
  trunks:JSON.stringify(b).split('"t":"trunk"').length-1,design:!!S.design,panel:e&&!e.hidden?{rows:[...e.querySelectorAll('tr')].map(t=>t.querySelector('b').textContent),txt:e.textContent,h:Math.round(r.height),w:Math.round(r.width),btn:[...e.querySelectorAll('button')].filter(x=>x.getClientRects().length).map(x=>Math.round(Math.min(x.getBoundingClientRect().height,x.getBoundingClientRect().width)))}:null,side:document.documentElement.scrollWidth-innerWidth}});
/* the report card and the design report, read from the screen and from the report's own pages */
const card=async(pg,d,phone)=>{await press(pg,'#whole-pg [data-wh="card"]',phone);await w(pg,400);d.card=await ev(pg,()=>{const m=document.querySelector('#whole-card'),c=m.querySelector('.keys-card').getBoundingClientRect();return{open:!m.hidden,cats:[...m.querySelectorAll('.wc-cat summary>span:first-child')].map(x=>x.textContent),txt:m.innerText.slice(0,3000),ups:[...m.querySelectorAll('.wc-ups button')].map(b=>b.dataset.wc),fits:c.left>=0&&c.right<=innerWidth+1}});
  d.report=await ev(pg,()=>{const t=window.__osp.shReport().pages.flatMap(C=>C.ops.filter(o=>o.k==='t').map(o=>o.t)).join(' ');return['How this design was made','What each consultant did','Report card','Assumed'].filter(k=>t.includes(k)).join('|')});await pg.keyboard.press('Escape');
  const K=d.card;return K.open&&K.fits&&K.cats.join()==='Space planning,Services (M&E),Civil and structural,Cost,Facade and massing'&&/Overall \d+ of 100/.test(K.txt)&&/Not scored/.test(K.txt)&&/qualified person/.test(K.txt)&&!/\bcomplies\b|\bcompliant\b/i.test(K.txt)&&K.ups.length<=3&&K.ups.every(a=>/^(review|clash|checks|cost)$/.test(a))
    &&/How this design was made/.test(d.report)&&/What each consultant did/.test(d.report)&&/Report card/.test(d.report)&&/Assumed/.test(d.report)};
const ROWS='Architect,Structural engineer,Mechanical engineer,Plumbing and fire engineer,Electrical engineer,Cost consultant,Reviewer';
const officeRun=phone=>wrap(async(pg,d)=>{pg.on('dialog',x=>x.accept().catch(()=>{}));const s=await fromSentence(pg,'Design an eight-storey office of 9,600 m² for 600 people',phone);d.btn=s.h;
  await w(pg,1500);d.mid=await state(pg);await finished(pg);d.ms=Date.now()-s.t0;await w(pg,600);d.end=await state(pg);
  if(phone){d.shut=d.end.panel&&d.end.panel.h;await press(pg,'#whole-pg [data-wh="fold"]',phone);await w(pg,300);d.open=await state(pg)}
  const c=await card(pg,d,phone);
  /* one Undo takes all of it back, to the empty plan the sentence was typed on */await press(pg,phone?'#ai-bar [data-ai="reject"]':'#ai-pend [data-aip="reject"],#ai-bar [data-ai="reject"]',phone);await w(pg,600);d.undo=await state(pg);
  const E=d.end,M=d.mid,op=phone?d.open:E;
  return[!!M.panel&&M.panel.rows.join()===ROWS||!!M.panel&&phone,E.pend&&E.floors===8&&E.rooms>40&&E.trunks>500&&E.design,op.panel.rows.join()===ROWS,/Finished/.test(op.panel.txt)&&/one preview/.test(op.panel.txt)&&/qualified person/.test(op.panel.txt),
    !phone||d.shut<=64&&op.panel.btn.every(h=>h>=44),s.h>=(phone?40:28),E.side<=0,c,!d.undo.pend&&d.undo.floors===1&&d.undo.rooms===0&&!d.undo.design,d.ms<150000]});
const placeRun=phone=>wrap(async(pg,d)=>{pg.on('dialog',x=>x.accept().catch(()=>{}));const s=await fromSentence(pg,'I have a 1000 sqm place and I need to fit in 120 pax staff with 2 meeting rooms, a toilet, a pantry and a store',phone);
  await finished(pg);d.ms=Date.now()-s.t0;await w(pg,600);d.end=await state(pg);if(phone)await press(pg,'#whole-pg [data-wh="fold"]',phone);const c=await card(pg,d,phone);
  /* Accept keeps all of it, and the record stays with the plan */await press(pg,phone?'#ai-bar [data-ai="accept"]':'#ai-pend [data-aip="accept"],#ai-bar [data-ai="accept"]',phone);await w(pg,500);d.kept=await state(pg);
  return[d.end.pend&&d.end.floors===1&&d.end.rooms>=5&&d.end.trunks>20,/Drew the floors and rooms from your brief/.test(d.end.panel.txt),c,!d.kept.pend&&d.kept.design&&d.kept.rooms===d.end.rooms,d.ms<90000]});
export const checks=[
{id:'s-whole-office',name:'Design the whole building, computer: "Design an eight-storey office of 9,600 m² for 600 people" typed in the assistant, the interview left to its judgement, then Design the whole building: the progress shows the seven consultants as rows, it ends as one preview of eight floors with rooms and services, the report card has the five categories with two not scored and at most three things to do, each a button, the design report has the run\'s section, and one Undo takes all of it back',open:D,timeout:240000,run:officeRun(false)},
{id:'p-whole-office',name:'The same on a phone: the progress folds to one line 64 px or less that opens with a tap, buttons 44 px, no sideways scroll',open:P,timeout:300000,run:officeRun(true)},
{id:'s-whole-place',name:'Design the whole building for a place that exists ("I have a 1000 sqm place ... 120 pax staff"): the interview draws the rooms, the consultants go on from there, the report card and the report are there, and Accept keeps it all with its record',open:D,timeout:180000,run:placeRun(false)},
{id:'p-whole-place',name:'The same on a phone',open:P,timeout:240000,run:placeRun(true)},
{id:'s-whole-stop',name:'Stop part way: the run stops, the panel says what is kept, Show what is done puts the finished work on the plan as a preview, and Discard leaves the plan as it was',open:D,timeout:180000,
 run:wrap(async(pg,d)=>{pg.on('dialog',x=>x.accept().catch(()=>{}));await fromSentence(pg,'Design a three-storey clinic of 1,800 m² for 60 staff',false);
  await pg.waitForFunction(()=>{const W=window.__osp.WHOLE();return W.run&&W.run.steps.some(s=>s.state==='done')},null,{timeout:60000});await ev(pg,()=>document.querySelector('#whole-pg [data-wh="stop"]').click());
  await pg.waitForFunction(()=>{const W=window.__osp.WHOLE();return W.run&&W.run.status!=='running'},null,{timeout:60000});await w(pg,300);d.stop=await state(pg);
  await press(pg,'#whole-pg [data-wh="take"]',false);await w(pg,600);d.take=await state(pg);
  return[/Stopped/.test(d.stop.panel.txt)&&/Kept:/.test(d.stop.panel.txt)&&/Show what is done/.test(d.stop.panel.txt)&&/Discard/.test(d.stop.panel.txt),!d.stop.pend,d.take.pend&&d.take.rooms>0]})}];
