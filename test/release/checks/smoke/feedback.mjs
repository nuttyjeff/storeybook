/* smoke checks: the Feedback button (owner's request, 16 Dec 2026). A button in the top bar opens a small menu with the feedback form's link as a QR code
   to scan or click; on a phone, where the top bar has no room, it is More › Give feedback and opens the form straight away.
   The link is FEEDBACK_URL in src/app/345-feedback.js, read from there (one place to change it); the code beside it is made by test/tools/feedback-qr.mjs.
   No check here loads the form: every request to it is stopped before it leaves, and counted */
import {ev,fs,drawn} from './_lib.mjs';
import {TOOLS} from '../../lib.mjs';
import {createRequire} from 'node:module';
import {qrMatrix,toHex,stored} from '../../../tools/feedback-qr.mjs';
const SRC=stored(),URL0=SRC.url;
/* nothing reaches the form's site: stopped here, and listed */
async function guard(pg){const hits=[];const host=new URL(URL0).hostname;await pg.ctx.route(u=>u.hostname===host||/(^|\.)google\.com$/.test(u.hostname),r=>{hits.push(r.request().url());return r.abort()});return hits}
const state=pg=>ev(pg,()=>{const b=document.querySelector('#b-fb'),p=document.querySelector('#pop-fb'),r=b.getBoundingClientRect(),h=document.querySelector('header.top').getBoundingClientRect(),vis=e=>!!(e&&e.getClientRects().length),
  q=document.querySelector('#fb-qr'),l=document.querySelector('#fb-link'),s=q&&q.querySelector('svg'),sr=s&&s.getBoundingClientRect(),pr=p.getBoundingClientRect(),lab=b.querySelector('span');
  return{btn:vis(b)&&r.top>=h.top&&r.bottom<=h.bottom&&r.right<=innerWidth,label:vis(lab)&&lab.textContent,title:b.title,aria:b.getAttribute('aria-label'),exp:b.getAttribute('aria-expanded'),open:vis(p),
    inView:!vis(p)||(pr.left>=0&&pr.right<=innerWidth&&pr.top>=0&&pr.bottom<=innerHeight),text:vis(p)?p.textContent:'',
    qr:q&&{tag:q.tagName,href:q.getAttribute('href'),target:q.target,rel:q.rel,w:sr&&Math.round(sr.width),h:sr&&Math.round(sr.height)},link:l&&{tag:l.tagName,href:l.getAttribute('href'),target:l.target,rel:l.rel,text:l.textContent},
    focusIn:p.contains(document.activeElement),focusBtn:document.activeElement===b,google:performance.getEntriesByType('resource').filter(x=>/^https?:/.test(x.name)).length}});
export const checks=[
{id:'s-fb-button',name:'Feedback: the top bar has a Feedback button; it opens a menu with the QR code (a link to the form) and "Open the feedback form", both to the one link in a new tab; Escape and a click outside close it; nothing is fetched until a link is clicked. The word Feedback shows from 1440 px wide; narrower it is the icon alone. It is in the bar at every width from 834 px up and never makes the bar taller',open:{viewport:{width:1500,height:900}},
 run:async pg=>{const hits=await guard(pg);const s0=await state(pg);
  /* every width: the button is in the bar, and the bar is no taller than it would be without it (owner, 16 Dec 2026: the button shows on all platforms) */
  const cutAt=async w=>{await pg.setViewportSize({width:w,height:720});await pg.waitForTimeout(250);/* the bar is measured in the frame after a resize */await drawn(pg,4);const st=await state(pg);return{w,inBar:st.btn,label:st.label,...await ev(pg,()=>{const bar=document.querySelector('header.top'),b=document.querySelector('#b-fb'),d=b.style.display;
    const h=bar.offsetHeight;b.style.display='none';const bare=bar.offsetHeight;b.style.display=d;return{h,bare}})}};
  const lap=[];for(const w of [834,900,1024,1280,1366,1440])lap.push(await cutAt(w));const n0=lap[3];await pg.setViewportSize({width:1500,height:900});await pg.waitForTimeout(200);
  await pg.click('#b-fb');await pg.waitForTimeout(150);const s1=await state(pg);
  await pg.keyboard.press('Escape');await pg.waitForTimeout(150);const s2=await state(pg);
  /* by keyboard: Enter opens it, the focus goes into the menu, Escape hands it back to the button */
  await pg.focus('#b-fb');await pg.keyboard.press('Enter');await pg.waitForTimeout(150);const s3=await state(pg);await pg.keyboard.press('Escape');await pg.waitForTimeout(150);const s4=await state(pg);
  /* a click on the plan closes it */
  await pg.click('#b-fb');await pg.waitForTimeout(100);const r=await ev(pg,()=>{const r=document.querySelector('#plan').getBoundingClientRect();return[r.left+120,r.top+r.height-120]});await pg.mouse.click(r[0],r[1]);await pg.waitForTimeout(150);const s5=await state(pg);
  /* a click on the code goes to the form in a new tab (the kit stops it before it leaves, test/release/lib.mjs, and lists it), and the menu closes */
  const before=hits.length;await pg.click('#b-fb');await pg.waitForTimeout(100);await pg.click('#fb-qr');await pg.waitForTimeout(400);const s6=await state(pg),went=await ev(pg,()=>window.__sbNoFeedback),tab=went.length===1&&went[0][0]==='link'&&went[0][2]==='_blank';
  const okLink=a=>a&&a.tag==='A'&&a.href===URL0&&a.target==='_blank'&&/\bnoopener\b/.test(a.rel);
  const pass=/^https:\/\/[^\s'"<>]+$/.test(URL0)&&s0.btn&&s0.label==='Feedback'&&s0.title==='Give feedback'&&s0.aria==='Give feedback'&&!s0.open&&n0.label===false&&lap.every(x=>x.inBar&&x.h<=x.bare)&&lap[5].label==='Feedback'&&s0.google===0&&before===0
    &&s1.open&&s1.inView&&s1.exp==='true'&&/Scan with your phone, or click the code/.test(s1.text)&&okLink(s1.qr)&&Math.abs(s1.qr.w-180)<=2&&Math.abs(s1.qr.h-180)<=2&&okLink(s1.link)&&s1.link.text==='Open the feedback form'
    &&!s2.open&&s2.exp==='false'&&s3.open&&s3.focusIn&&!s4.open&&s4.focusBtn&&!s5.open&&tab&&went[0][1]===URL0&&hits.length===0&&!s6.open&&pg.pe.length===0;
  return{pass,detail:{url:URL0,s0,lap,s1:{...s1,text:s1.text.slice(0,90)},closed:{esc:!s2.open,exp:s2.exp,keyOpen:s3.open,focusIn:s3.focusIn,focusBack:s4.focusBtn,outside:!s5.open,afterLink:!s6.open},went,hits,pe:pg.pe.slice(0,3)}}}},
{id:'s-fb-qr',name:'Feedback: the QR code on the page reads back as the feedback link (drawn to a canvas and read with jsQR), black on white with a quiet zone of four squares in a light and a dark theme, and the stored code is the code for the stored link',
 run:async pg=>{await guard(pg);await pg.addScriptTag({path:createRequire(TOOLS).resolve('jsqr/dist/jsQR.js')});await pg.click('#b-fb');await pg.waitForTimeout(150);
  const read=()=>ev(pg,async()=>{const s=document.querySelector('#fb-qr svg'),ps=[...s.querySelectorAll('path')].map(p=>getComputedStyle(p).fill),vb=s.viewBox.baseVal;
    /* the squares of the code: the dark path's own box against the picture's */
    const bb=s.querySelectorAll('path')[1].getBBox();
    const im=new Image();im.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(new XMLSerializer().serializeToString(s));await im.decode();
    /* at the size it is shown (180 px, as a phone camera sees a screen at one pixel a pixel), and at twice that */
    const out={};for(const k of [180,360]){const c=document.createElement('canvas');c.width=c.height=k;const x=c.getContext('2d');x.fillStyle='#888';x.fillRect(0,0,k,k);x.drawImage(im,0,0,k,k);const d=x.getImageData(0,0,k,k),q=window.jsQR(d.data,k,k);out[k]=q?q.data:null;if(k===360)out.corner=[...d.data.slice(0,3),...x.getImageData(k-1,k-1,1,1).data.slice(0,3)]}
    return{...out,fills:ps,vb:[vb.width,vb.height],quiet:[bb.x,bb.y,vb.width-bb.x-bb.width,vb.height-bb.y-bb.height],bytes:s.outerHTML.length}});
  const light=await read();
  /* the other theme: the code must not follow it */
  const themes=await ev(pg,()=>{const o=window.__osp,P=o.P&&o.P(),s=document.querySelector('#s-theme')||[...document.querySelectorAll('#pop-set select')].find(x=>[...x.options].some(y=>/dark/i.test(y.value+y.text)));if(!s)return null;const v=[...s.options].find(y=>/dark/i.test(y.value+y.text));s.value=v.value;s.dispatchEvent(new Event('change',{bubbles:true}));return{set:v.value,bg:getComputedStyle(document.body).backgroundColor}});
  await pg.waitForTimeout(150);const dark=await read();
  const fresh=toHex(qrMatrix(URL0).m),okv=r=>r[180]===URL0&&r[360]===URL0&&r.fills[0]==='rgb(255, 255, 255)'&&r.fills[1]==='rgb(0, 0, 0)'&&r.quiet.every(q=>q===4)&&r.corner.every(c=>c===255);
  const pass=okv(light)&&okv(dark)&&!!themes&&fresh===SRC.hex&&light.bytes<12000&&pg.pe.length===0;
  return{pass,detail:{url:URL0,light:{...light,180:light[180]===URL0,360:light[360]===URL0},dark:{...dark,180:dark[180]===URL0,360:dark[360]===URL0},read:light[360],themes,storedIsFresh:fresh===SRC.hex,pe:pg.pe.slice(0,3)}}}},
/* the phone's top bar is the plan's name with Save and the menu, then one row of buttons (p-header): that row stays one row, and the bar no taller than without the button */
{id:'s-fb-phone',name:'Feedback on a phone (iPhone 13, 390 px): the Feedback button sits beside Save and the top bar is no taller for it, with no sideways scroll; Give feedback is also in More next to Settings; a tap on any of them opens the feedback link in a new tab straight away (no QR menu)',open:{phone:true},
 run:async pg=>{const hits=await guard(pg);
  const bar=await ev(pg,()=>{const top=e=>Math.round(document.querySelector(e).getBoundingClientRect().top),h=document.querySelector('header.top'),tb=[...h.querySelectorAll('.tb>*')].filter(e=>e.getClientRects().length&&getComputedStyle(e).position!=='fixed').map(e=>e.getBoundingClientRect()),
      b=document.querySelector('#b-fb'),hh=h.getBoundingClientRect().height;b.style.setProperty('display','none','important');const h0=h.getBoundingClientRect().height;b.style.removeProperty('display');
    return{w:innerWidth,tops:['.seg','#b-undo','#b-redo','#b-del','#b-floor'].map(top),right:Math.round(Math.max(...tb.map(r=>r.right))),left:Math.round(Math.min(...tb.map(r=>r.left))),
      side:document.documentElement.scrollWidth-innerWidth,barSide:h.scrollWidth-h.clientWidth,h:hh,hWithout:h0,inBar:b.getClientRects().length>0}});
  /* window.open to the form is watched, not followed (test/release/lib.mjs): the form is never loaded */
  await pg.tap('#mbar [data-m=more]');await pg.waitForSelector('#msheet:not([hidden]) [data-pm=b-fb]',{timeout:5000});
  const tile=await ev(pg,()=>{const t=[...document.querySelectorAll('#msheet .ptile')],i=t.findIndex(x=>x.dataset.pm==='b-fb'),e=t[i],r=e.getBoundingClientRect();return{text:e.textContent.trim(),icon:!!e.querySelector('svg'),after:t[i-1]&&t[i-1].dataset.pm,inView:r.left>=0&&r.right<=innerWidth&&r.width>=40&&r.height>=40}});
  await pg.locator('#msheet [data-pm=b-fb]').scrollIntoViewIfNeeded();await pg.tap('#msheet [data-pm=b-fb]');await pg.waitForTimeout(250);
  const after=await ev(pg,()=>({open:window.__sbNoFeedback.filter(x=>x[0]==='open').map(x=>x.slice(1)),pop:!document.querySelector('#pop-fb').hidden,sheet:!document.querySelector('#msheet').hidden}));
  /* the menu (⋮) has it too, and does the same on a phone */
  await pg.tap('#b-more');await pg.waitForSelector('#pop-more:not([hidden])',{timeout:5000});await ev(pg,()=>document.querySelector('#m-fb').scrollIntoView({block:'center'}));await pg.tap('#m-fb');await pg.waitForTimeout(250);
  const menu=await ev(pg,()=>({open:window.__sbNoFeedback.filter(x=>x[0]==='open').map(x=>x.slice(1)),pop:!document.querySelector('#pop-fb').hidden,more:!document.querySelector('#pop-more').hidden}));
  /* and the button itself, beside Save in the top bar (owner, 16 Dec 2026: on all platforms) */
  await pg.tap('#b-fb');await pg.waitForTimeout(250);const barTap=await ev(pg,()=>({open:window.__sbNoFeedback.filter(x=>x[0]==='open').map(x=>x.slice(1)),pop:!document.querySelector('#pop-fb').hidden,
    row:Math.abs(document.querySelector('#b-fb').getBoundingClientRect().top-document.querySelector('#b-save').getBoundingClientRect().top)<=6,size:Math.round(document.querySelector('#b-fb').getBoundingClientRect().width)}));
  const okOpen=a=>a&&a[0]===URL0&&a[1]==='_blank'&&/noopener/.test(a[2]||'');
  const pass=bar.w===390&&Math.max(...bar.tops)-Math.min(...bar.tops)<=6&&bar.right<=390&&bar.left>=0&&bar.side<=0&&bar.barSide<=0&&bar.h===bar.hWithout&&bar.inBar&&barTap.open.length===3&&okOpen(barTap.open[2])&&!barTap.pop&&barTap.row&&barTap.size>=32
    &&tile.text==='Give feedback'&&tile.icon&&tile.after==='b-set'&&tile.inView&&after.open.length===1&&okOpen(after.open[0])&&!after.pop&&!after.sheet
    &&menu.open.length===2&&okOpen(menu.open[1])&&!menu.pop&&!menu.more&&hits.length===0&&pg.pe.length===0;
  return{pass,detail:{bar,barTap:{n:barTap.open.length,pop:barTap.pop,row:barTap.row,size:barTap.size},tile,after,menu:{n:menu.open.length,pop:menu.pop,more:menu.more},hits,pe:pg.pe.slice(0,3)}}}},
];
