/* smoke checks: the tutorial. Each check gets its own fresh page (see the folder runner in ../smoke.mjs), or opens its own (open:false).
   Moved here from smoke.mjs (12 Dec 2026): s-tut-1 from the desktop group, where it opened on the sample plan as here; s-ipad-tut (with
   s-ux-tut-touch) and s-tut-auto were groups of their own. All three cut the tutorial's tick pause (tutQuick) and look for the next step more often;
   the rest of their code is unchanged; from: names the group, whose "left no console errors" check also counts the errors on these pages.
   A check that records several ids lists the others in also: and records each with add(R,id,name,pass,detail) */
import {ev,tutQuick,TUT_QUICK,touch,scr,ENGINE,devFile} from './_lib.mjs';
export const checks=[
   /* Tutorial: More > Tutorial lists ten chapters; each chapter runs in its own tab; every step is not yet done when it is shown, and is done (and the tutorial moves on) once Do it for me has carried it out; the last card of each chapter says it is done; leaving puts the drawers back */
{id:'s-tut-1',from:'desktop',open:{sample:true},timeout:240000,
 run:async(pg,{b,add})=>{const R=[],e0=()=>pg.errs.length;
   /* the tutorial's 0.9 s tick pause cut to 50 ms (see tutQuick in _lib.mjs) */await tutQuick(pg);
   {const errs0=pg.errs.length;const onD=d=>d.accept().catch(()=>{});pg.on('dialog',onD);
    const pre=await ev(pg,()=>{const o=window.__osp;o.suKeys(true);return {lib:!!o.P().lib,insp:!!o.P().insp,tabs:o.tabs().length}});
    /* the offer on an empty plan: shown, gone once something is drawn, back when it is undone, and its x puts it away for good */
    /* the offer is redrawn on the next frame: each state is read once it has changed or after 1 s (it was read after a fixed 80 ms, too short beside other checks) */
    const cta=await ev(pg,async()=>{const o=window.__osp,w=ms=>new Promise(r=>setTimeout(r,ms)),vis=()=>{const e=document.querySelector('#tut-cta');return !!e&&!e.hidden},until=async(want)=>{for(let t=0;t<1000&&vis()!==want;t+=20)await w(20);return vis()};o.newTab(o.blankPlan());await w(250);const off=vis();o.tutCtaShow(true);const empty=await until(true);o.setTool('room');o.rectFinish([0,0],[4000,3000]);const drawn=await until(false);o.undo();const back=await until(true);document.querySelector('#tut-cta [data-c=x]').click();const gone=await until(false),pref=o.P().tutCta;delete o.P().tutCta;o.tutCtaShow(false);o.setTool('select');return {off,empty,drawn,back,gone,pref}});
    await pg.locator('#b-more').click();await pg.waitForTimeout(150);await pg.locator('#m-tut').click();await pg.waitForTimeout(250);
    const menu=await ev(pg,()=>{const m=document.querySelector('#tut-menu');return {open:!!m&&!m.hidden,n:m?m.querySelectorAll('[data-tc]:not([data-tc=x])').length:0}});
    await ev(pg,()=>{document.querySelector('#tut-menu').hidden=true});
    const chs=await ev(pg,()=>window.__osp.tutChapters());const bad=[];let steps=0,ends=0,rings=0;
    for(let c=0;c<chs.length;c++){await ev(pg,c=>window.__osp.tutStart(c),c);await pg.waitForTimeout(450);
      for(let i=0;i<chs[c];i++){const b=await ev(pg,()=>{window.__osp.tutTick();const hl=document.querySelector('.tut-hl');return {ok:window.__osp.tutStepOk(),ring:!!hl&&hl===window.__osp.tutTarget(),i:window.__osp.TUT().i}});if(b.i!==i){bad.push((c+1)+'.'+(i+1)+' not shown');break}if(b.ok===true&&i<chs[c]-1)bad.push((c+1)+'.'+(i+1)+' done before it was done');else if(typeof b.ok==='string')bad.push((c+1)+'.'+(i+1)+' '+b.ok);if(b.ring)rings++;
        await ev(pg,()=>window.__osp.tutAuto());/* moved on within 6 s, looked at every 20 ms (it was every 120 ms) */const ok=await pg.waitForFunction(i=>window.__osp.TUT().i>i,i,{timeout:6000,polling:20}).then(()=>true,()=>false);if(!ok){bad.push((c+1)+'.'+(i+1)+' did not move on');break}steps++}
      if(/Chapter \d+ done/.test(await ev(pg,()=>document.querySelector('#tut h4').textContent)))ends++}
    const fin=await ev(pg,async()=>{const o=window.__osp,w=ms=>new Promise(r=>setTimeout(r,ms));const done=Object.keys((o.P().tut||{}).done||{}).length,name=o.S().name;o.tutExit();if(o.WALK.on)document.querySelector('#b-walk').click();o.set3D(false);await w(200);o.suKeys(false);return {done,name,card:document.querySelector('#tut').hidden,lib:!!o.P().lib,insp:!!o.P().insp}});
    await pg.locator('#ptabs .ptab.on .x').click().catch(()=>{});await pg.waitForTimeout(300);pg.off('dialog',onD);
    add(R,'s-tut-1','Tutorial: an empty plan offers it, the offer goes once something is drawn and its x puts it away for good; More > Tutorial opens a list of ten chapters; in its own tab named Tutorial: small office, each of the '+chs.reduce((a,b)=>a+b,0)+' steps is shown not yet done, Do it for me carries it out and the tutorial moves on; every chapter ends on its done card and is remembered; leaving hides the card and puts the Library and Details drawers back as they were',
      !cta.off&&cta.empty&&!cta.drawn&&cta.back&&!cta.gone&&cta.pref===false&&menu.open&&menu.n===10&&chs.length===10&&!bad.length&&steps===chs.reduce((a,b)=>a+b,0)&&ends===10&&rings>=20&&fin.done===10&&/^Tutorial/.test(fin.name)&&fin.card&&fin.lib===pre.lib&&fin.insp===pre.insp&&pg.errs.length===errs0,{cta,menu,chs,steps,ends,rings,bad:bad.slice(0,6),fin,pre,errs:pg.errs.slice(errs0,errs0+3)})}
  return R}},
/* the tutorial and the Walls tool on an iPad, by touch and with a pen (found on an iPad Pro with an Apple Pencil, 27 Nov 2026): the chapter list scrolls
   and fits; every step's ring is on its control and in view (the dock scrolls sideways when the iPad is upright); walls drawn by tapping two ends and
   Done; a hand resting on the glass while the pen draws neither moves the plan nor eats the pen's tap; the Name step leaves Walls and has a Rename
   button; Do it for me on the room-turning step works after the room was turned by hand; the top bar's Tutorial button offers to carry on */
{id:'s-ipad-tut',also:['s-ux-tut-touch'],open:false,timeout:240000,
 run:async(_,{b,add})=>{const R=[];const out={};
  /* the two orientations run side by side, each in its own context (they ran one after the other) */
  await Promise.all([[1366,1024],[1024,1366]].map(async([vw,vh])=>{const ctx=await b.newContext({viewport:{width:vw,height:vh},deviceScaleFactor:1,isMobile:ENGINE==='chromium'&&!process.env.SB_SYNTH,hasTouch:true});const o={};
  try{const pg=await ctx.newPage();pg.ctx=ctx;const errs=[];pg.on('pageerror',e=>errs.push('PE:'+e.message));pg.on('dialog',d=>d.accept().catch(()=>{}));await pg.addInitScript(TUT_QUICK)/* the tutorial's 0.9 s tick pause cut to 50 ms (see tutQuick in _lib.mjs) */;await pg.goto(devFile(),{waitUntil:'load'});await pg.waitForFunction(()=>window.__osp&&window.__osp.S,{timeout:20000});await pg.waitForTimeout(300);
    const t=await touch(pg);const ctr=s=>ev(pg,s=>{const e=document.querySelector(s);if(!e)return null;const r=e.getBoundingClientRect();return [r.left+r.width/2,r.top+r.height/2]},s);const tapS=async s=>{const p=await ctr(s);if(!p)throw new Error('no '+s);await t.tap(p[0],p[1]);await pg.waitForTimeout(150)};
    const step=async n=>{for(let k=0;k<n;k++){const i0=await ev(pg,()=>window.__osp.TUT().i);await ev(pg,()=>window.__osp.tutAuto());/* moved on within 4 s, looked at every 20 ms (it was every 100 ms) */await pg.waitForFunction(i=>window.__osp.TUT().i>i,i0,{timeout:4000,polling:20}).catch(()=>{})}};
    /* the chapter list from the top bar: fits the screen and its last chapter can be scrolled to by finger */
    /* the menu is waited for, not assumed after 300 ms (17 Dec 2026: on GitHub, upright, the tap now and then left no menu and the next line read a missing element).
       If it has not come in 2.5 s the check says what sat under the tap and where the button was, taps once more, and reports the first miss in its detail as menuLate */
    const menuUp=()=>pg.waitForFunction(()=>{const m=document.querySelector('#tut-menu');return !!m&&!m.hidden&&!!m.querySelector('.tut-mc')},null,{timeout:2500,polling:50}).then(()=>true,()=>false);
    const p0=await ctr('#b-tut');await tapS('#b-tut');
    if(!await menuUp()){o.menuLate=await ev(pg,p0=>{const e=document.querySelector('#b-tut'),r=e&&e.getBoundingClientRect(),h=p0&&document.elementFromPoint(p0[0],p0[1]);return {at:p0&&p0.map(Math.round),under:h?(h.id||h.className||h.tagName):null,now:r?[Math.round(r.left+r.width/2),Math.round(r.top+r.height/2)]:null,bar:document.querySelector('header.top').className,ready:document.readyState,tut:!!window.__osp.TUT().on}},p0);console.log('    note s-ipad-tut menuLate '+vw+'x'+vh+' '+JSON.stringify(o.menuLate));await tapS('#b-tut');await menuUp()}
    o.menu=await ev(pg,()=>{const m=document.querySelector('#tut-menu');if(!m)return {open:false,fits:false,n:0,over:false};const c=m.querySelector('.tut-mc').getBoundingClientRect(),l=m.querySelector('.tut-ml');return {open:!m.hidden,fits:c.top>=0&&c.bottom<=innerHeight,n:m.querySelectorAll('.tut-ch').length,over:l.scrollHeight>l.clientHeight}});
    if(o.menu.over){const p=await ctr('#tut-menu .tut-ml');await t.drag([p[0],p[1]+150],[p[0],p[1]-250]);await pg.waitForTimeout(400);/* the made-up touch of the other engines cannot scroll a list: there the list is scrolled directly, and the check is that its last chapter can be reached */if(ENGINE!=='chromium'||process.env.SB_SYNTH)await ev(pg,()=>{const l=document.querySelector('#tut-menu .tut-ml');if(l)l.scrollTop=l.scrollHeight})}
    o.menu.last=await ev(pg,()=>{const l=document.querySelector('#tut-menu .tut-ml'),r=[...l.querySelectorAll('.tut-ch')].pop().getBoundingClientRect(),q=l.getBoundingClientRect();return r.bottom<=q.bottom+1&&r.top>=q.top-1});
    await ev(pg,()=>{document.querySelector('#tut-menu .tut-ml').scrollTop=0});await tapS('#tut-menu [data-tc="0"]');await pg.waitForTimeout(400);o.menu.started=await ev(pg,()=>window.__osp.TUT().on&&window.__osp.TUT().ch===0);
    /* every step's ring sits on a control that is in view and not clipped */
    const chs=await ev(pg,()=>window.__osp.tutChapters());const off=[];let rings=0;o.keys=[];
    for(let c=0;c<chs.length;c++){await ev(pg,c=>window.__osp.tutStart(c),c);await pg.waitForTimeout(300);
      for(let i=0;i<chs[c];i++){await pg.waitForTimeout(150);const r=await ev(pg,()=>{const o=window.__osp;o.tutTick();const hl=document.querySelector('.tut-hl');if(!hl)return null;const q=hl.getBoundingClientRect();if(q.left<0||q.top<0||q.right>innerWidth||q.bottom>innerHeight)return 'off screen';
          for(let a=hl.parentElement;a&&a!==document.body;a=a.parentElement){const cs=getComputedStyle(a);if(/(auto|scroll|hidden)/.test(cs.overflowX+cs.overflowY)){const b=a.getBoundingClientRect();if(q.left<b.left-1||q.right>b.right+1||q.top<b.top-1||q.bottom>b.bottom+1)return 'clipped by '+(a.id||a.className)}}
          const top=document.elementFromPoint(q.left+q.width/2,q.top+q.height/2);if(top&&!hl.contains(top)&&!top.contains(hl))return 'under '+(top.id||top.className);return 'ok'});
        if(r==='ok')rings++;else if(r)off.push((c+1)+'.'+(i+1)+' '+r);
        /* no step asks a touch user for a key they have no keyboard for */
        {const kb=await ev(pg,()=>{const t=document.querySelector('#tut');return t&&/<kbd>(Enter|Esc|Ctrl|Shift|Alt|Space|Tab|PageUp|PageDown|W A S D)[^<]*<\/kbd>|press <kbd>|key <kbd>/.test(t.innerHTML)?document.querySelector('#tut h4').textContent:null});if(kb)o.keys.push((c+1)+'.'+(i+1)+' '+kb)}
        {const w=await ev(pg,()=>{const t=document.querySelector('#tut');if(!t)return null;const c=t.cloneNode(true);c.querySelectorAll('button').forEach(b=>b.remove());const m=/\b(click\w*|double-click\w*|right-click\w*|wheel|right button|mouse)\b/i.exec(c.textContent);return m?document.querySelector('#tut h4').textContent+': "'+m[0]+'"':null});if(w){o.words=o.words||[];o.words.push((c+1)+'.'+(i+1)+' '+w)}}await step(1)}}
    o.rings=rings;o.off=off.slice(0,5);await ev(pg,()=>{const o=window.__osp;o.tutExit();o.TUT().pid=null;delete o.P().tut.last});
    /* chapter 1 by touch: Walls, two taps, Done */
    await ev(pg,()=>window.__osp.tutStart(0));await pg.waitForTimeout(300);await step(3);
    await tapS('.dock [data-tool="poly"]');const A=await scr(pg,8000,0),B=await scr(pg,8000,8000);await t.tap(A[0],A[1]+1);await pg.waitForTimeout(120);
    o.oneDone=await ev(pg,()=>{document.querySelector('#polybar [data-pb="done"]').click();return {pts:(window.__osp.polyPts()||[]).length,walls:window.__osp.S().objs.filter(x=>x.t==='wall').length}});
    await t.tap(B[0],B[1]-1);await pg.waitForTimeout(120);await tapS('#polybar [data-pb="done"]');await pg.waitForTimeout(1400);
    o.wall=await ev(pg,()=>{const w=window.__osp.S().objs.filter(x=>x.t==='wall');return {n:w.length,pts:w[0]&&w[0].pts.map(p=>p.map(Math.round)),step:document.querySelector('#tut h4').textContent}});
    await step(1);o.name=await ev(pg,()=>({tool:document.querySelector('.dock [data-tool].on').dataset.tool,step:document.querySelector('#tut h4').textContent,btn:[...document.querySelectorAll('#tut [data-ta="btn"]')].map(x=>x.textContent).join()}));
    await tapS('#tut [data-ta="btn"]');o.name.focus=await ev(pg,()=>!!document.activeElement&&document.activeElement.matches('#p-sel [data-f="name"]'));await pg.keyboard.type('Boardroom');
    {const p=await scr(pg,4000,5000);await t.tap(p[0],p[1])}await pg.waitForTimeout(1400);o.name.after=await ev(pg,()=>({names:window.__osp.S().objs.filter(x=>x.t==='room').map(x=>x.name),step:document.querySelector('#tut h4').textContent}));
    /* a pen draws a wall while a hand rests on the glass and the pen hovers across it */
    {/* the pen: real pen input in Chromium; in the other engines, pen pointer events made in the page */
      const REAL=ENGINE==='chromium'&&!process.env.SB_SYNTH;const cdp=REAL?await ctx.newCDPSession(pg):null;const pen=async(x,y,press)=>{if(REAL){for(const type of press?['mouseMoved','mousePressed','mouseReleased']:['mouseMoved'])await cdp.send('Input.dispatchMouseEvent',{type,x,y,button:type==='mouseMoved'?'none':'left',clickCount:1,pointerType:'pen'})}
        else await ev(pg,([x,y,press])=>{const t=document.elementFromPoint(x,y)||document.body;const E=(n,btn,bs)=>t.dispatchEvent(new PointerEvent(n,{bubbles:true,cancelable:true,composed:true,pointerId:77,pointerType:'pen',isPrimary:true,clientX:x,clientY:y,button:btn,buttons:bs}));E('pointermove',-1,0);if(press){E('pointerdown',0,1);E('pointerup',0,0);t.dispatchEvent(new MouseEvent('click',{bubbles:true,cancelable:true,clientX:x,clientY:y}))}},[x,y,press]);await pg.waitForTimeout(40)};
      await ev(pg,()=>{const o=window.__osp;o.tutExit();o.newTab(o.blankPlan());o.setTool('poly')});await pg.waitForTimeout(250);const v0=await ev(pg,()=>({...window.__osp.view()})),pc=await ev(pg,()=>{const r=document.querySelector('#plan').getBoundingClientRect();return [r.left+r.width/2,r.top+r.height/2]}),a=[pc[0]-200,pc[1]-100],c=[pc[0]+200,pc[1]-100];
      await pen(a[0],a[1],true);await t.T('touchStart',[[a[0]+60,a[1]+260]]);for(let k=1;k<=6;k++)await pen(a[0]+(c[0]-a[0])*k/6,a[1]+30,false);await pen(c[0],c[1],true);await t.T('touchEnd',[]);
      o.pen=await ev(pg,([v0,a,c])=>{const o=window.__osp,v=o.view(),r=document.querySelector('#plan').getBoundingClientRect(),W=q=>[v0.x+(q[0]-r.left)/v0.k,v0.y+(q[1]-r.top)/v0.k];const pts=o.polyPts()||[];
        return {n:pts.length,near:pts.length===2&&[a,c].every((q,i)=>Math.hypot(W(q)[0]-pts[i][0],W(q)[1]-pts[i][1])<30/v0.k+260),moved:Math.abs(v.x-v0.x)+Math.abs(v.y-v0.y)>1}},[v0,a,c]);await pg.keyboard.press('Escape')}
    /* the room-turning step after the room was turned by hand */
    await ev(pg,()=>window.__osp.tutStart(2));await pg.waitForTimeout(300);await step(5);
    o.turn=await ev(pg,async()=>{const o=window.__osp,w=ms=>new Promise(r=>setTimeout(r,ms));const h=document.querySelector('#tut h4').textContent;const m=o.S().objs.find(x=>x.t==='room'&&x.pts.some(p=>p[0]===12000)&&x.pts.some(p=>p[1]===0)&&x.pts.length===4&&Math.abs(x.pts[0][0]-x.pts[2][0])<=4000&&Math.abs(x.pts[0][1]-x.pts[2][1])<=4000);/* the meeting room, not the part of the office the partition split off (8 m deep) */
      o.setTool('su-rotate');o.suRotStart([m.id],[10000,2000]);o.suRotRef([11000,2000]);o.suRotApply(45);o.suRotCommit();o.setTool('select');await w(400);const i0=o.TUT().i;o.tutAuto();await w(1500);return {h,moved:o.TUT().i>i0,back:m.pts.map(p=>p.map(Math.round)).join(' ')}});
    /* carry on where it was left: the top bar's button offers the step */
    await ev(pg,()=>window.__osp.tutExit());await tapS('#b-tut');await pg.waitForTimeout(300);o.cont=await ev(pg,()=>{const b=document.querySelector('#tut-menu [data-tc="go"]');return b?b.textContent:null});
    await tapS('#tut-menu [data-tc="go"]');await pg.waitForTimeout(600);o.resumed=await ev(pg,()=>({ch:window.__osp.TUT().ch,i:window.__osp.TUT().i,on:window.__osp.TUT().on}));await ev(pg,()=>window.__osp.tutExit());
    /* the Measurements box by touch: tapped after a move, a typed 1000 and Done makes the move exactly 1,000 mm; Copy shows while moving and turns copying on */
    o.vcb=await ev(pg,()=>{const o=window.__osp;o.tutExit();o.newTab(o.blankPlan());return 1});await pg.waitForTimeout(300);
    o.vcb=await ev(pg,()=>{const o=window.__osp,S=o.S();const d={id:'vd'+Date.now(),t:'item',cat:'Workstation',name:'Desk',x:2000,y:2000,w:1600,h:800,rot:0};S.objs.push(d);o.setTool('su-move');o.suMoveStart([d.id],[d.x,d.y]);const v=document.querySelector('#vcb'),c=v&&v.querySelector('.cp');return {id:d.id,shown:!!v&&!v.hidden,copyShown:!!c&&!c.hidden}});
    await tapS('#vcb .cp');o.vcb.copyOn=await ev(pg,()=>{const m=window.__osp.SU().mv;return !!(m&&m.copy)});
    await ev(pg,()=>{const o=window.__osp;o.suCopyToggle();o.suMoveApply([0,500]);o.suMoveCommit()});await pg.waitForTimeout(200);
    await tapS('#vcb');o.vcb.input=await ev(pg,()=>!!document.activeElement&&document.activeElement.matches('#vcb input'));await pg.keyboard.type('1000');await pg.keyboard.press('Enter');await pg.waitForTimeout(300);
    o.vcb.after=await ev(pg,id=>{const o=window.__osp,d=o.S().objs.find(x=>x.id===id);return d?Math.round(Math.hypot(d.x-2000,d.y-2000)):null},o.vcb.id);
    /* a keyboard attached (a key pressed outside a text box): the key hints come back */
    await ev(pg,()=>document.activeElement&&document.activeElement.blur());await pg.keyboard.press('Shift');await ev(pg,()=>{const o=window.__osp;o.tutExit();o.tutStart(0)});await pg.waitForTimeout(300);await step(1);
    o.kbHint=await ev(pg,()=>/key <kbd>/.test((document.querySelector('#tut')||{}).innerHTML||'')||!window.__osp.suOn());await ev(pg,()=>window.__osp.tutExit());
    o.errs=errs.slice(0,3);out[vw+'x'+vh]=o;
  }catch(e){out[vw+'x'+vh]=Object.assign(o,{err:String(e&&e.stack||e).slice(0,300)})}finally{await ctx.close()}}));
  const ok=o=>o&&!o.err&&o.menu.open&&o.menu.fits&&o.menu.n===10&&o.menu.last&&o.menu.started&&o.rings>=60&&!o.off.length&&o.oneDone.pts===1&&o.oneDone.walls===0&&o.wall.n===1&&JSON.stringify(o.wall.pts)==='[[8000,0],[8000,8000]]'&&o.wall.step==='Split off the meeting room'
    &&o.name.tool==='select'&&o.name.step==='Name the room'&&o.name.btn==='Rename'&&o.name.focus&&o.name.after.names.includes('Boardroom')&&o.name.after.step==='Measure it'&&o.pen.n===2&&o.pen.near&&!o.pen.moved
    &&o.turn.h==='Turn a room with its grip'&&o.turn.moved&&o.turn.back.split(' ').sort().join(' ')==='12000,0 12000,4000 8000,0 8000,4000'&&/^Continue chapter 3, step 7/.test(o.cont||'')&&o.resumed.on&&o.resumed.ch===2&&o.resumed.i===6&&!o.keys.length&&o.vcb.shown&&o.vcb.copyShown&&o.vcb.copyOn&&o.vcb.input&&o.vcb.after===1000&&o.kbHint&&!o.errs.length;
  add(R,'s-ipad-tut','iPad (landscape and upright), by touch: the top bar\'s Tutorial button opens the chapter list, which fits the screen and scrolls to its last chapter; every step\'s ring is on its control, in view and not clipped or covered; Walls by two taps and Done draws the wall (Done after one tap keeps the point and draws nothing); the Name step starts in Select with a Rename button that opens the name, and a typed name moves it on; a pen drawing while a hand rests on the glass and the pen hovers keeps both points and does not move the plan; Do it for me on the room-turning step works after the room was turned by hand; the button then offers Continue chapter 3, step 7 and carries on there; no step asks for a key (Enter, Esc, Ctrl and so on); the Measurements box shows with a Copy button while moving, and tapping it, typing 1000 and Done makes the move exactly 1,000 mm; once a key is pressed outside a text box (a keyboard is attached), the key hints show again',
    ok(out['1366x1024'])&&ok(out['1024x1366']),out);
  /* audit X9: the Orbit step told iPad users to roll a wheel and drag with the right button, and thirteen steps still said Click */
  add(R,'s-ux-tut-touch','iPad (landscape and upright), every tutorial step: none tells a touch user to click, roll a wheel, or use the mouse or its right button',['1366x1024','1024x1366'].every(k=>out[k]&&!out[k].err&&out[k].rings>=60&&!(out[k].words||[]).length),{words:[].concat(...['1366x1024','1024x1366'].map(k=>(out[k]&&out[k].words)||[])).slice(0,12)});return R}},
/* the tutorial's Do it for me finishes every step, also one that was tried and left half done (Jeff, 1 Dec 2026: it did nothing once a step had been attempted) */
{id:'s-tut-auto',open:false,timeout:240000,
 run:async(_,{b,add})=>{const R=[];const ctx=await b.newContext({viewport:{width:1400,height:900}});const stuck=[];let forced=[],errs=[],err=null;
  try{const p=await ctx.newPage();p.on('dialog',d=>d.accept().catch(()=>{}));p.on('pageerror',e=>errs.push(e.message));await p.addInitScript(TUT_QUICK)/* the tutorial's 0.9 s tick pause cut to 50 ms (see tutQuick in _lib.mjs) */;await p.goto(devFile(),{waitUntil:'load'});await p.waitForFunction(()=>window.__osp&&window.__osp.S,{timeout:20000});await p.waitForTimeout(400);
    const chs=await ev(p,()=>window.__osp.tutChapters());const main=await ev(p,()=>{const r=document.querySelector('#plan').getBoundingClientRect();return [r.left+r.width*0.55,r.top+r.height*0.45]});
    for(let c=0;c<chs.length;c++){await ev(p,c=>window.__osp.tutStart(c),c);await p.waitForTimeout(1200);
      for(let i=0;i<chs[c];i++){const h=await ev(p,()=>(document.querySelector('#tut h4')||{}).textContent);
        /* a half attempt: press the control the step points at, then click once on the plan and move away */
        try{await ev(p,()=>{const t=window.__osp.tutTarget();if(t&&!t.closest('#tut'))t.click()});await p.waitForTimeout(100);
          if(await ev(p,()=>document.querySelector('#v3').hidden&&!document.querySelector('.modal:not([hidden])'))){await p.mouse.click(main[0],main[1]);await p.mouse.move(main[0]+40,main[1]+30);await p.waitForTimeout(60)}}catch(e){}
        const i0=await ev(p,()=>[window.__osp.TUT().ch,window.__osp.TUT().i]);if(i0[0]!==c){stuck.push((c+1)+'.'+(i+1)+' '+h+' (left the chapter)');break}
        await ev(p,()=>window.__osp.tutAuto());/* moved on within 9 s, looked at every 20 ms (it was every 150 ms) */const moved=await p.waitForFunction(i=>window.__osp.TUT().i>i||/done/.test((document.querySelector('#tut h4')||{}).textContent||''),i0[1],{timeout:9000,polling:20}).then(()=>true,()=>false);
        if(!moved){stuck.push((c+1)+'.'+(i+1)+' '+h);break}}}
    forced=await ev(p,()=>window.__osp.TUT().forced||[])}catch(e){err=String(e).slice(0,200)}finally{await ctx.close()}
  add(R,'s-tut-auto','Tutorial, every step of every chapter: after a half attempt (the step\'s control pressed, one click on the plan), Do it for me moves on to the next step; no page errors; at most a few steps needed moving on without their own check being met',!err&&!stuck.length&&!errs.length&&forced.length<=1,{stuck,forced,errs:errs.slice(0,3),err});return R}},
];
