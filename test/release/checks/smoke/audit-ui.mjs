/* smoke checks: the 5.0.0 audit of layout and access (legends, the credit on a phone, cards and messages, fields, menus, dialogs and the plan by keyboard, touch sizes). Each check opens its own pages (open:false), as it did in the auditUiA11y group of smoke.mjs, from which these were moved
   (12 Dec 2026) with their code unchanged. The group's helpers are below as it had them; helpers(b) makes them for one check */
import {ev,C,mdrag,http,fs,click,ENGINE,devFile} from './_lib.mjs';
const helpers=b=>{
  const base=devFile().replace(/#.*$/,'');
  const open=async(opt,{hash,sample=true}={})=>{const ctx=await b.newContext(opt);const pg=await ctx.newPage();pg.ctx=ctx;pg.errs=[];pg.on('pageerror',e=>pg.errs.push(e.message));pg.on('dialog',d=>d.accept().catch(()=>{}));await pg.goto(hash?base+hash:devFile(),{waitUntil:'load'});await pg.waitForFunction(()=>window.__osp&&window.__osp.S,{timeout:20000});
    if(sample)await ev(pg,()=>{const s=document.querySelector('#m-sample');if(s)s.click()});await pg.waitForTimeout(500);return pg};
  const TAB=m=>({viewport:{width:m[0],height:m[1]},isMobile:ENGINE==='chromium',hasTouch:true}),PHONE={viewport:{width:390,height:664},deviceScaleFactor:2,isMobile:ENGINE==='chromium',hasTouch:true};
  /* helpers that run in the page: overlap of two boxes in px (0 = clear, null = one is not showing), whether the centre of a control can be hit, contrast of two CSS colours */
  const LIB=()=>{window.OV=(a,b)=>{const A=typeof a==='string'?document.querySelector(a):a,B=typeof b==='string'?document.querySelector(b):b;if(!A||!B||A.closest('[hidden]')||B.closest('[hidden]'))return null;const x=A.getBoundingClientRect(),y=B.getBoundingClientRect();if(!x.width||!y.width)return null;
      const w=Math.min(x.right,y.right)-Math.max(x.left,y.left),h=Math.min(x.bottom,y.bottom)-Math.max(x.top,y.top);return w>0.5&&h>0.5?Math.round(w)+'x'+Math.round(h):0};
    window.HIT=q=>{const e=document.querySelector(q);if(!e)return 'missing';const r=e.getBoundingClientRect(),t=document.elementFromPoint(r.left+r.width/2,r.top+r.height/2);return t&&(t===e||e.contains(t))?'ok':'under '+(t&&(t.id||t.className))};
    window.CR=(a,b)=>{const L=c=>{const m=c.match(/[\d.]+/g).map(Number),f=v=>{v/=255;return v<=0.03928?v/12.92:Math.pow((v+0.055)/1.055,2.4)};return 0.2126*f(m[0])+0.7152*f(m[1])+0.0722*f(m[2])},x=L(a),y=L(b);return +((Math.max(x,y)+0.05)/(Math.min(x,y)+0.05)).toFixed(2)};
    window.W=ms=>new Promise(r=>setTimeout(r,ms))};
  return {base,open,TAB,PHONE,LIB}};
/* audit 5.0.0, layout and accessibility findings (U3 to U14, A2 to A10): each group measured on the device it was found on */
export const checks=[
  /* 1. U3, U4: iPad upright, Details open: the Security zones legend, the compare key and the tutorial offer keep off the drawer */
{id:'s-audit-legends',open:false,
 run:async(_,{b,add})=>{const R=[];const {base,open,TAB,PHONE,LIB}=helpers(b);
  {let d={};const pg=await open(TAB([834,1194]));try{await ev(pg,LIB);
      d=await ev(pg,async()=>{const o=window.__osp,r={};if(!o.P().insp)document.querySelector('#t-insp').click();document.querySelector('#t-layers').click();await W(200);
        document.querySelector('#pop-layers [data-ly=secz]').click();document.querySelector('#t-layers').click();await W(300);r.legendShown=!document.querySelector('#sz-legend').hidden;
        r.legend=OV('#sz-legend','#d-insp');r.tab=HIT('#tab-sel');
        o.snapTake('Before');o.addObjs([{id:'au1',t:'item',name:'Desk',cat:'Furniture',shape:'rect',x:1000,y:1000,w:1200,d:600,h:750,r:0}],false);o.snapCompare(o.snaps()[0].id);await W(500);
        r.cmp=OV('#cmp-legend','#d-insp');r.cmpNorth=OV('#cmp-legend','#north');r.toastCmp=OV('#toast','#cmp-legend');return r});
      await pg.ctx.close();const p2=await open(TAB([834,1194]),{sample:false});await ev(p2,LIB);
      Object.assign(d,await ev(p2,async()=>{const o=window.__osp;if(!o.P().insp)document.querySelector('#t-insp').click();o.tutCtaShow(true);await W(400);return {offer:OV('#tut-cta','#d-insp'),offerX:HIT('#tut-cta [data-c=x]'),offerGo:HIT('#tut-cta [data-c=go]')}}));d.errs=p2.errs.slice(0,3);await p2.ctx.close()}catch(e){d.err=String(e).slice(0,200);await pg.ctx.close().catch(()=>{})}
    add(R,'s-audit-legends','iPad upright with Details open: the Security zones legend and the compare key sit on the free plan and do not overlap Details (the Selection tab can be hit), the compare key is clear of the compass and of its own message, and the tutorial offer on an empty plan is clear of Details with its ✕ reachable',
      !d.err&&d.legendShown&&d.legend===0&&d.tab==='ok'&&d.cmp===0&&d.cmpNorth===0&&d.toastCmp===0&&d.offer===0&&d.offerX==='ok'&&d.offerGo==='ok'&&!d.errs.length,d)}
  return R}},
  /* 2. the credit on a phone is on the layer of the design space: on top of the plan and the 3D view, and not shown while a sheet, strip or menu is open (owner, 5 Dec 2026; before that it sat on top of them all, audit U5); hidden in Walk */
{id:'s-credit-phone',open:false,
 run:async(_,{b,add})=>{const R=[];const {base,open,TAB,PHONE,LIB}=helpers(b);
  {const out={};for(const [nm,opt] of [['upright',PHONE],['sideways',{viewport:{width:750,height:342},deviceScaleFactor:2,isMobile:ENGINE==='chromium',hasTouch:true}]]){const bad=[];const pg=await open(opt);
      try{const chk=async(v,want)=>{const r=await ev(pg,()=>{const e=document.querySelector('.credit');if(!e)return 'missing';const cs=getComputedStyle(e),a=e.getBoundingClientRect();if(cs.display==='none'||cs.visibility==='hidden'||!a.width)return 'not shown';if(a.left<0||a.top<0||a.right>innerWidth||a.bottom>innerHeight)return 'off screen';
            e.style.pointerEvents='auto';const hid=[[a.left+6,a.top+4],[a.right-6,a.top+4],[a.left+a.width/2,a.top+a.height/2],[a.left+6,a.bottom-4],[a.right-6,a.bottom-4]].map(([x,y])=>document.elementFromPoint(x,y)).find(t=>t!==e);e.style.pointerEvents='';return hid?'under '+(hid.id||hid.className):'ok'});if(r!==(want||'ok'))bad.push(v+': '+r)};const gone='not shown';
        const sheet=async m=>{await click(pg,`#mbar [data-m=${m}]`);await pg.waitForTimeout(450)};
        await chk('plan');await sheet('lib');await chk('Library',gone);await sheet('lib');await ev(pg,()=>{const o=window.__osp;o.setSel([o.S().objs.find(x=>x.t==='item').id])});await sheet('insp');await chk('Details',gone);await sheet('insp');
        await sheet('draw');await chk('Draw',gone);await sheet('draw');await sheet('more');await chk('More',gone);await sheet('more');
        await ev(pg,()=>window.__osp.setTool('paint'));await pg.waitForTimeout(400);if(await ev(pg,()=>document.querySelector('#paintstrip').hidden))bad.push('paint strip did not open');await chk('paint strip',gone);await ev(pg,()=>window.__osp.setTool('select'));
        await click(pg,'#b-floor');await pg.waitForTimeout(300);await chk('floor menu',gone);await ev(pg,()=>document.querySelector('#b-floor').click());
        const look=await ev(pg,()=>{const e=document.querySelector('.credit'),cs=getComputedStyle(e),a=e.getBoundingClientRect();return {bg:cs.backgroundColor,right:Math.round(innerWidth-a.right),above:Math.round(innerHeight-a.bottom)}});/* plain faded text, no ground (owner's choice, 3 Dec 2026) */if(!/rgba\(.*, 0\)|transparent/.test(look.bg))bad.push('has a ground');if(look.right>12||look.above<58||look.above>72)bad.push('moved: '+JSON.stringify(look));
        await ev(pg,()=>document.querySelector('#v3d').click());await pg.waitForTimeout(2000);await chk('3d');await ev(pg,()=>{const o=window.__osp;if(o.walkStart)o.walkStart({pos:[0,0],yaw:0})});await pg.waitForTimeout(1200);
        const walk=await ev(pg,()=>getComputedStyle(document.querySelector('.credit')).display);if(walk!=='none')bad.push('shown in Walk');if(pg.errs.length)bad.push('error '+pg.errs[0])}catch(e){bad.push('error '+String(e).slice(0,160))}finally{await pg.ctx.close()}out[nm]=bad}
    add(R,'s-credit-phone','Phone, upright and sideways: the credit stays above the bottom bar on the right, as plain text with no ground, on top of the plan and of the 3D view (not covered at five points); not shown while the Library, Details, Draw or More sheet, the paint strip or the floor menu is open, and back when it closes; hidden in Walk as before',Object.values(out).every(x=>!x.length),out)}
  return R}},
  /* 3. U7, U8, U11: the tutorial card, the compass and messages keep off each other */
{id:'s-audit-toast-card',open:false,
 run:async(_,{b,add})=>{const R=[];const {base,open,TAB,PHONE,LIB}=helpers(b);
  {let d={};try{const pg=await open(TAB([834,1194]),{sample:false});await ev(pg,LIB);
      d.tut=await ev(pg,async()=>{const o=window.__osp,r={};o.tutStart(0);await W(1800);r.cardNorth=OV('#tut','#north');r.cardDeg=OV('#tut','#north .nv');o.toast('Comparing with: Before the change was made to this plan');await W(700);r.toastCard=OV('#toast','#tut');
        r.counter=[];for(let c=0;c<o.tutChapters().length;c++){o.tutStart(c);await W(700);const m=document.querySelector('#tut .th .muted');if(m)r.counter.push(Math.round(m.getBoundingClientRect().height/parseFloat(getComputedStyle(m).lineHeight)))}return r});d.errs=pg.errs.slice(0,3);await pg.ctx.close();
      const p2=await open({viewport:{width:1100,height:800}});await ev(p2,LIB);d.hint=await ev(p2,async()=>{const o=window.__osp;o.setTool('room');o.toast('A message long enough to be as wide as the hint');await W(600);return OV('#toast','#hint')});
      await ev(p2,()=>document.querySelector('#v3d').click());await p2.waitForTimeout(2500);d.d3=await ev(p2,async()=>{window.__osp.toast('A message long enough to be as wide as the hint');await W(600);return {toast:OV('#toast','#hint'),lib:OV('#hint','#d-lib'),insp:OV('#hint','#d-insp'),north:OV('#hint','#north')}});await p2.ctx.close();
      d.sun={};for(const vp of [[390,664],[320,568]]){const p3=await open({viewport:{width:vp[0],height:vp[1]},deviceScaleFactor:2,isMobile:ENGINE==='chromium',hasTouch:true});await ev(p3,LIB);await ev(p3,()=>document.querySelector('#v3d').click());await p3.waitForTimeout(2500);await ev(p3,()=>document.querySelector('#v3-sun').click());await p3.waitForTimeout(800);
        d.sun[vp[0]]=await ev(p3,()=>({shown:!document.querySelector('#toast').hidden&&!document.querySelector('#sun-bar').hidden,slider:OV('#toast','#sun-time')}));await p3.ctx.close()}}catch(e){d.err=String(e).slice(0,200)}
    add(R,'s-audit-toast-card','The tutorial card on an iPad upright is clear of the compass and its degrees, and a message is clear of the card; the step counter stays on one line in every chapter; at 1100 px a message is clear of the tool hint in 2D and 3D and the hint is clear of both drawers and the compass; on a phone (390 and 320 px) the Sun study message is off the time slider',
      !d.err&&d.tut&&d.tut.cardNorth===0&&d.tut.cardDeg===0&&d.tut.toastCard===0&&d.tut.counter.length>=9&&d.tut.counter.every(n=>n===1)&&d.hint===0&&d.d3.toast===0&&d.d3.lib===0&&d.d3.insp===0&&d.d3.north===0&&[390,320].every(k=>d.sun[k].shown&&d.sun[k].slider===0)&&!d.errs.length,d)}
  return R}},
  /* the pill look, 23 Dec 2026: the phone's floating bar and what stands on it, and the edges a high contrast theme needs once panels are drawn with a shadow */
{id:'s-pill-phone',open:false,
 run:async(_,{b,add})=>{const R=[];const {open,PHONE,LIB}=helpers(b);let d={};const pg=await open(PHONE);try{await ev(pg,LIB);
    d=await ev(pg,async()=>{const r={},B=q=>document.querySelector(q).getBoundingClientRect(),m=B('#mbar');r.gap=[m.left,innerWidth-m.right,innerHeight-m.bottom].map(Math.round);r.keys=Math.round(Math.min(...[...document.querySelectorAll('#mbar button')].map(e=>e.getBoundingClientRect().height)));
      for(const [k,q] of [['lib','#d-lib'],['insp','#d-insp'],['draw','.psheet:not([hidden])']]){document.querySelector('#mbar [data-m='+k+']').click();await W(450);const e=document.querySelector(q),x=e.getBoundingClientRect(),at=(X,Y)=>document.elementFromPoint(X,Y);
        /* the sheet's own foot is on top there, and a tap in the strip beside the bar does not reach the plan */
        r[k]={clear:Math.round(m.top-x.bottom),foot:e.contains(at(x.left+x.width/2,x.bottom-6)),strip:!at(3,m.top+m.height/2).closest('#plan')};document.querySelector('#mbar [data-m='+k+']').click();await W(350)}
      /* a tool's strip above the bar: its drop-down is a pill, and it waits while a sheet is open instead of lying on the sheet's buttons */
      r.strips=[];for(const [t,q] of [['trunk','#svcstrip'],['carp','#carpstrip'],['walltype','#wtstrip']]){window.__osp.setTool(t);await W(300);const e=document.querySelector(q),on=()=>!!e&&e.getClientRects().length>0,c=e&&getComputedStyle(e.querySelector('select')),a=on(),pill=!!c&&parseFloat(c.borderTopLeftRadius)>=20&&Math.round(e.querySelector('select').getBoundingClientRect().height)>=40;
        document.querySelector('#mbar [data-m=insp]').click();await W(350);const under=on();document.querySelector('#mbar [data-m=insp]').click();await W(350);r.strips.push([a,pill,under,on()].join());window.__osp.setTool('select')}
      window.__osp.tutStart(0);await W(700);r.dot=OV('#ai-dot','#tut');r.auto=HIT('#tut [data-ta=auto]');return r});
    await ev(pg,()=>{document.querySelector('#m-ai').click()});await pg.waitForTimeout(400);d.send=await ev(pg,()=>{const y=q=>Math.round(document.querySelector(q).getBoundingClientRect().top);return y('#ai-send')-y('#nc-plus')});await pg.tap('#nc-plus');await pg.waitForTimeout(250);d.plus=await ev(pg,()=>['attach','prog'].map(a=>HIT('#ai-panel [data-ai='+a+']')).join());
    await pg.tap('#ai-panel [data-ai=prog]');await pg.waitForTimeout(400);d.tabs=await ev(pg,()=>{const r=[...document.querySelectorAll('#prog-tabs button')].map(e=>[e.getBoundingClientRect(),e.scrollWidth-e.clientWidth]);return r.filter((x,i)=>x[1]>1||(i&&x[0].left<r[i-1][0].right-0.5)).length});
    d.errs=pg.errs.slice(0,3)}catch(e){d.err=e.message.split('\n')[0]}await pg.ctx.close().catch(()=>{});
    const ok=s=>s&&s.clear>=0&&s.foot&&s.strip;
    add(R,'s-pill-phone','Phone: the bar of five floats clear of the three edges with keys at least 44 px high; the Library, Details and Draw sheets stand on it with their foot in sight, and a tap beside the bar does not reach the plan; the assistant\'s round button keeps off the tutorial card; Send stands beside the plus, which holds Add a drawing and the Programme; the Programme\'s tabs do not run into each other; the strips of Services, Carpentry and Wall type have a pill drop-down of 40 px or more and step aside while a sheet is open',
      !d.err&&d.gap.every(v=>v>=8)&&d.keys>=44&&ok(d.lib)&&ok(d.insp)&&ok(d.draw)&&d.dot===0&&d.auto==='ok'&&Math.abs(d.send)<8&&d.plus==='ok,ok'&&d.tabs===0&&d.strips.every(x=>x==='true,true,false,true')&&!d.errs.length,d)
  return R}},
{id:'s-pill-bldbar',open:false,
 run:async(_,{b,add})=>{const R=[];const {open,PHONE}=helpers(b);const d={};
    for(const [k,o] of [['1280',{viewport:{width:1280,height:800}}],['1440',{viewport:{width:1440,height:900}}],['phone',PHONE]]){const pg=await open(o);try{
      d[k]=await ev(pg,async()=>{const w=t=>new Promise(r=>setTimeout(r,t)),vis=e=>e&&e.getClientRects().length>0;if(innerWidth>820)for(const [q,t] of [['#d-lib','#t-lib'],['#d-insp','#t-insp']])if(!vis(document.querySelector(q)))document.querySelector(t).click();
        document.querySelector('#vbld').click();await w(1500);const bar=document.querySelector('#v3 .v3bar'),B=bar.getBoundingClientRect(),cv=document.createElement('canvas').getContext('2d'),cut=[],all=[...bar.querySelectorAll('button,label')].filter(vis);
        const name=e=>e.textContent.trim().slice(0,20);for(const e of all){if(e.scrollWidth>e.clientWidth+1)cut.push('words: '+name(e));const s=e.querySelector('select');if(s){const c=getComputedStyle(s);cv.font=c.font;if(cv.measureText(s.selectedOptions[0].textContent).width>s.clientWidth-parseFloat(c.paddingLeft)-parseFloat(c.paddingRight)+1)cut.push('drop-down: '+name(e))}
          /* a phone's bar scrolls: each control can be brought wholly into sight. Elsewhere all of them are in sight at once */
          if(innerWidth<=820)e.scrollIntoView({inline:'center',block:'nearest'});const r=e.getBoundingClientRect();if(r.left<B.left-1||r.right>B.right+1||r.top<B.top-1||r.bottom>B.bottom+1)cut.push('out of the bar: '+name(e))}
        const over=['#d-lib','#d-insp'].filter(q=>{const e=document.querySelector(q);if(!vis(e))return false;const r=e.getBoundingClientRect();return r.left<B.right&&r.right>B.left&&r.top<B.bottom&&r.bottom>B.top});
        return{n:all.length,every:all.some(e=>/Show every building/.test(e.textContent)),cut,over,panels:['#d-lib','#d-insp'].filter(q=>vis(document.querySelector(q))).length,h:Math.round(B.height)}});d[k].errs=pg.errs.slice(0,3)}catch(e){d[k]={err:e.message.split('\n')[0]}}await pg.ctx.close().catch(()=>{})}
    add(R,'s-pill-bldbar','Building view: no word in the bar of the 3D view is cut, at 1280 and at 1440 px with the Library and Details open (the bar takes a second row and stays between the two) and on a phone (each one can be scrolled wholly into sight)',
      Object.entries(d).every(([k,x])=>!x.err&&x.every&&x.n>=7&&!x.cut.length&&!x.over.length&&(k==='phone'||x.panels===2)&&!x.errs.length),d)
  return R}},
{id:'s-pill-forced',open:false,
 run:async(_,{b,add})=>{const R=[];const {open}=helpers(b);let d={};const pg=await open({viewport:{width:1280,height:800},forcedColors:'active'});try{
    d=await ev(pg,async()=>{const o=window.__osp;const it=o.S().objs.find(q=>q.t==='item');o.setSel([it.id]);if(!o.P().insp)document.querySelector('#t-insp').click();await new Promise(r=>setTimeout(r,300));
      const edge=q=>{const e=[...document.querySelectorAll(q)].find(x=>x.getClientRects().length);if(!e)return null;const c=getComputedStyle(e);return (c.outlineStyle!=='none'&&parseFloat(c.outlineWidth)>=1)||(c.borderTopStyle!=='none'&&parseFloat(c.borderTopWidth)>=1)};
      const s=[...document.querySelectorAll('#d-insp select')].find(x=>x.getClientRects().length),c=s&&getComputedStyle(s);
      return {on:matchMedia('(forced-colors:active)').matches,none:['.dock','#d-insp','#d-lib','.ptab.on','#disc-pick','.dock .btn.on','#v2d','.fld input'].filter(q=>edge(q)!==true),arrow:c?[c.appearance,c.backgroundImage]:null}});
    d.errs=pg.errs.slice(0,3)}catch(e){d.err=e.message.split('\n')[0]}await pg.ctx.close().catch(()=>{});
    add(R,'s-pill-forced','A high contrast theme (forced colours), where fills and shadows are not drawn: the tools tray, both side panels, the open plan tab, Show, the tool in use, the view in use and the fields all have a drawn edge, and a drop-down has the system\'s own arrow',
      !d.err&&d.on&&!d.none.length&&!!d.arrow&&d.arrow[0]!=='none'&&d.arrow[1]==='none'&&!d.errs.length,d)
  return R}},
  /* 4. U9, U10, U12, U13, A5, A6, A9, A10: fields, outlines, small text and sizes, in the light and the dark theme */
{id:'s-audit-fields',open:false,
 run:async(_,{b,add})=>{const R=[];const {base,open,TAB,PHONE,LIB}=helpers(b);
  {const d={};try{for(const th of ['light','dark']){const pg=await open({viewport:{width:1400,height:900},colorScheme:th,reducedMotion:'reduce'});await ev(pg,LIB);await pg.click('#b-floor');await pg.click('[data-fl=__manage]');await pg.waitForTimeout(300);await pg.click('#b-set');await pg.waitForTimeout(300);
        d[th]=await ev(pg,()=>{const g=(q,p,ps)=>{const e=typeof q==='string'?[...document.querySelectorAll(q)].find(x=>x.getClientRects().length):q;return e?getComputedStyle(e,ps||null)[p]:null},r={},pan=g('#pop-set','backgroundColor'),dr=g('#d-insp','backgroundColor');
          const f=[...document.querySelectorAll('.fld3 input')].find(x=>x.getClientRects().length),fs=getComputedStyle(f);r.floorField=[fs.borderTopStyle,fs.borderTopWidth,CR(fs.borderTopColor,dr),CR(fs.color,fs.backgroundColor)];
          r.outline={select:CR(g('#pop-set select','borderTopColor'),pan),search:CR(g('#lib-q','borderTopColor'),g('#d-lib','backgroundColor')),field:CR(g('.fld input','borderTopColor')||g('.fld select','borderTopColor'),dr)};
          /* a chip has a fill and no outline since the pill look (24 Dec 2026): its words read on that fill, and a chosen one has an edge */{const n=s=>s.match(/[\d.]+/g).map(Number),f=n(g('#lib-cats .chip:not(.on)','backgroundColor')),u=n(g('#d-lib','backgroundColor')),al=f[3]??1;r.chip=[al,CR(g('#lib-cats .chip:not(.on)','color'),`rgb(${[0,1,2].map(i=>f[i]*al+u[i]*(1-al)).join(',')})`),/inset/.test(g('#lib-cats .chip.on','boxShadow'))]}
          const off=[...document.querySelectorAll('.sw input')].find(i=>!i.checked&&i.getClientRects().length);r.switchOff=off?[CR(getComputedStyle(off.nextElementSibling).backgroundColor,pan),CR(getComputedStyle(off.nextElementSibling).backgroundColor,'rgb(255,255,255)')]:null;
          const sz=q=>{const e=[...document.querySelectorAll(q)].find(x=>x.getClientRects().length);if(!e)return [0,0];const b=e.getBoundingClientRect();return [Math.round(b.width),Math.round(b.height)]};r.sizes={csw:sz('.csw'),cwheel:sz('.cwheel'),sw:sz('.sw'),cdef:sz('.cdef')};
          const x=[...document.querySelectorAll('.ptab .x')][0];r.tabX=x?[getComputedStyle(x).opacity,CR(getComputedStyle(x).color,g('.ptab.on','backgroundColor'))]:null;r.placeholder=CR(g('#lib-q','color','::placeholder'),g('#lib-q','backgroundColor'));
          const s=document.querySelector('#status'),c0=s.className;s.className='status dirty';r.warn=CR(getComputedStyle(s.querySelector('span')).color,g('header.top','backgroundColor'));s.className='status pending';r.pulse=getComputedStyle(s.querySelector('i')).animationName;s.className=c0;
          const t=document.createElementNS('http://www.w3.org/2000/svg','text');t.setAttribute('class','tutt');document.querySelector('#L-over').appendChild(t);r.tutLabel=CR(getComputedStyle(t).fill,getComputedStyle(document.documentElement).getPropertyValue('--paper').trim().replace(/^#(..)(..)(..)$/,(m,a,b,c)=>`rgb(${parseInt(a,16)},${parseInt(b,16)},${parseInt(c,16)})`));t.remove();
          r.nameCut=g('#pname','textOverflow');return r});d[th].errs=pg.errs.slice(0,3);
        if(th==='light'){await pg.keyboard.press('Escape');await ev(pg,()=>document.querySelector('#v3d').click());await pg.waitForTimeout(2500);await ev(pg,()=>document.querySelector('#v3-sun').click());await pg.waitForTimeout(500);const c=await ev(pg,()=>{const r=document.querySelector('#v3 canvas').getBoundingClientRect();return [r.left+r.width/2,r.top+r.height/2]});await mdrag(pg,c,[c[0]+180,c[1]+10]);
          d.north=[await ev(pg,()=>document.querySelector('#sun-north').value)];await pg.fill('#sun-north','30');await pg.waitForTimeout(300);await ev(pg,()=>document.querySelector('#sun-north').blur());await pg.waitForTimeout(200);d.north.push(await ev(pg,()=>[window.__osp.S().north,document.querySelector('#sun-north').value]))}
        await pg.ctx.close()}
      const p2=await open({viewport:{width:320,height:568},deviceScaleFactor:2,isMobile:ENGINE==='chromium',hasTouch:true});d.menu320=await ev(p2,async()=>{document.querySelector('#b-set').click();await new Promise(r=>setTimeout(r,300));const p=document.querySelector('#pop-set'),r=p.getBoundingClientRect();return {open:!p.hidden,left:Math.round(r.left),right:Math.round(r.right),vw:innerWidth}});await p2.ctx.close()}catch(e){d.err=String(e).slice(0,200)}
    const okT=t=>t&&t.floorField[0]==='solid'&&t.floorField[2]>=3&&t.floorField[3]>=4.5&&Object.values(t.outline).every(v=>v>=3)&&t.chip[0]>0&&t.chip[1]>=4.5&&t.chip[2]&&t.switchOff&&t.switchOff[0]>=3&&t.switchOff[1]>=3&&Object.values(t.sizes).every(s=>s[0]>=24&&s[1]>=24)&&t.tabX&&+t.tabX[0]===1&&t.tabX[1]>=4.5&&t.placeholder>=4.5&&t.warn>=4.5&&t.pulse==='none'&&t.tutLabel>=4.5&&t.nameCut==='ellipsis'&&!t.errs.length;
    add(R,'s-audit-fields','Light and dark: the per-floor height fields have a drawn outline and readable text; field, search and switch outlines are at least 3:1 on their panel; a chip has a fill its words read on at 4.5:1, and an edge when chosen; the tab ×, placeholders, the amber save status and the tutorial\'s plan labels are at least 4.5:1; colour swatches and switches are at least 24 px; the save dot does not pulse with reduced motion; a long plan name ends in an ellipsis. The Sun bar\'s North shows plan north (0 after orbiting; typing 30 sets north to 30). At 320 px the Settings menu is on the screen',
      !d.err&&okT(d.light)&&okT(d.dark)&&d.north&&d.north[0]==='0'&&d.north[1][0]===30&&d.north[1][1]==='30'&&d.menu320&&d.menu320.open&&d.menu320.left>=0&&d.menu320.right<=d.menu320.vw,d)}
  return R}},
  /* 5. A2: menus by keyboard */
{id:'s-menu-focus',open:false,
 run:async(_,{b,add})=>{const R=[];const {base,open,TAB,PHONE,LIB}=helpers(b);
  {let d={};const pg=await open({viewport:{width:1400,height:900}});try{d.menus={};
      for(const [t,p] of [['#b-set','#pop-set'],['#b-more','#pop-more'],['#t-layers','#pop-layers'],['#b-floor','#pop-floor'],['#t-shape','#pop-shape'],['#status','#pop-save']]){await pg.keyboard.press('F6');await ev(pg,t=>document.querySelector(t).focus(),t);const pre=await ev(pg,t=>{const e=document.querySelector(t);return e.getAttribute('aria-haspopup')==='true'&&e.getAttribute('aria-expanded')==='false'},t);
        await pg.keyboard.press('Enter');await pg.waitForTimeout(250);const o=await ev(pg,([t,p])=>{const e=document.querySelector(t),m=document.querySelector(p);return !m.hidden&&e.getAttribute('aria-expanded')==='true'&&m.contains(document.activeElement)&&!!m.getAttribute('aria-label')},[t,p]);
        await pg.keyboard.press('Tab');const inside=await ev(pg,p=>{const m=document.querySelector(p),a=document.activeElement;return m.contains(a)&&a!==m&&!window.__osp.is3D()},p);
        await pg.keyboard.press('Escape');await pg.waitForTimeout(200);if(!await ev(pg,p=>document.querySelector(p).hidden,p)){await pg.keyboard.press('Escape');await pg.waitForTimeout(200)}
        const c=await ev(pg,([t,p])=>document.querySelector(p).hidden&&document.querySelector(t).getAttribute('aria-expanded')==='false'&&document.activeElement===document.querySelector(t),[t,p]);d.menus[p]=[pre,o,inside,c].map(Number).join('')}
      d.errs=pg.errs.slice(0,3)}catch(e){d.err=String(e).slice(0,200)}finally{await pg.ctx.close()}
    add(R,'s-menu-focus','Keyboard: Settings, Menu, Layers, the floor menu, Custom shape and the save panel each say they open a menu (aria-haspopup, aria-expanded), take the focus when opened with Enter, give Tab to their first control without switching the view, and on Esc close and hand the focus back to their button (each shows 1111)',!d.err&&d.menus&&Object.values(d.menus).length===6&&Object.values(d.menus).every(v=>v==='1111')&&!d.errs.length,d)}
  return R}},
  /* 6. A3: dialogs by keyboard */
{id:'s-dialog-focus',open:false,
 run:async(_,{b,add})=>{const R=[];const {base,open,TAB,PHONE,LIB}=helpers(b);
  {let d={};const pg=await open({viewport:{width:1400,height:900}});try{d.dlg={};
      for(const [item,modal] of [['#m-plans','#plans-modal'],['#m-snaps','#snap-modal'],['#m-keys','#keys-modal'],['#m-guide','#guide-modal']]){await pg.keyboard.press('F6');await ev(pg,()=>document.querySelector('#b-more').focus());await pg.keyboard.press('Enter');await pg.waitForTimeout(200);await ev(pg,i=>document.querySelector(i).focus(),item);await pg.keyboard.press('Enter');await pg.waitForTimeout(500);
        const o=await ev(pg,m=>{const e=document.querySelector(m);return !e.hidden&&e.getAttribute('aria-modal')==='true'&&e.contains(document.activeElement)},modal);let leaks=0;const seen=new Set();
        for(let i=0;i<30;i++){await pg.keyboard.press('Tab');const r=await ev(pg,m=>{const e=document.querySelector(m),a=document.activeElement;return [e.contains(a),a.id||a.tagName+':'+(a.textContent||'').trim().slice(0,12)]},modal);if(!r[0])leaks++;seen.add(r[1])}
        await pg.keyboard.press('Shift+Tab');const sh=await ev(pg,m=>document.querySelector(m).contains(document.activeElement)&&!window.__osp.is3D(),modal);await pg.keyboard.press('Escape');await pg.waitForTimeout(300);
        const c=await ev(pg,m=>document.querySelector(m).hidden&&document.activeElement.id==='b-more',modal);d.dlg[modal]=[o,leaks===0&&seen.size>=2,sh,c].map(Number).join('')}
      for(const [fn,modal] of [['campusOpen','#campus-modal'],['progOpen','#prog-modal']]){await pg.keyboard.press('F6');await ev(pg,()=>document.querySelector('#b-more').focus());await ev(pg,fn=>window.__osp[fn](),fn);await pg.waitForTimeout(400);
        const o=await ev(pg,m=>{const e=document.querySelector(m);return !e.hidden&&e.getAttribute('aria-modal')==='true'&&e.contains(document.activeElement)},modal);await pg.keyboard.press('Tab');await pg.keyboard.press('Tab');const inside=await ev(pg,m=>document.querySelector(m).contains(document.activeElement),modal);await ev(pg,m=>{document.querySelector(m).hidden=true},modal);await pg.waitForTimeout(200);d.dlg[modal]=[o,inside].map(Number).join('')}
      await pg.keyboard.press('F6');await ev(pg,()=>document.querySelector('#b-find').focus());await pg.keyboard.press('Enter');await pg.waitForTimeout(300);const so=await ev(pg,()=>!document.querySelector('#cmdk').hidden&&document.querySelector('#cmdk').getAttribute('aria-modal')==='true'&&document.activeElement.id==='cmdk-in');
      await pg.keyboard.press('Escape');await pg.waitForTimeout(300);d.search=[so,await ev(pg,()=>document.querySelector('#cmdk').hidden&&document.activeElement.id==='b-find')].map(Number).join('');d.errs=pg.errs.slice(0,3)}catch(e){d.err=String(e).slice(0,200)}finally{await pg.ctx.close()}
    add(R,'s-dialog-focus','Keyboard: My plans, Snapshots, Shortcuts and the User guide each take the focus when opened, are marked modal, keep Tab and Shift Tab inside (30 presses, view not switched) and on Esc hand the focus back to the Menu button (1111 each); Campus and Programme take the focus and keep Tab inside (11); Search takes the focus and on Esc gives it back to the button that opened it (11)',
      !d.err&&d.dlg&&['#plans-modal','#snap-modal','#keys-modal','#guide-modal'].every(k=>d.dlg[k]==='1111')&&d.dlg['#campus-modal']==='11'&&d.dlg['#prog-modal']==='11'&&d.search==='11'&&!d.errs.length,d)}
  return R}},
  /* 7. A4: the plan, the save status and the compass by keyboard; [ and ] step the selection; both key sets */
{id:'s-plan-keys',open:false,
 run:async(_,{b,add})=>{const R=[];const {base,open,TAB,PHONE,LIB}=helpers(b);
  {const d={};for(const hash of ['#osp-debug','#osp-debug-su']){const pg=await open({viewport:{width:1400,height:900}},{hash});const r={};try{
        r.roles=await ev(pg,()=>{const q=s=>document.querySelector(s);return [q('#plan').getAttribute('role'),q('#plan').tabIndex,q('#status').getAttribute('role'),q('#status').tabIndex,q('#north').getAttribute('role'),q('#north').tabIndex].join()});
        await pg.keyboard.press('F6');const order=[];for(let i=0;i<60&&!(order.includes('status')&&order.includes('plan')&&order.includes('north'));i++){/* Safari's engine gives Tab to text boxes only; Option+Tab is its key for every control */await pg.keyboard.press(ENGINE==='webkit'?'Alt+Tab':'Tab');order.push(await ev(pg,()=>document.activeElement.id||''))}
        r.order=order.slice(0,60).join(' ');r.reached=['status','plan','north'].every(k=>order.includes(k))&&!await ev(pg,()=>window.__osp.is3D());
        await ev(pg,()=>document.querySelector('#north').focus());await pg.keyboard.press('ArrowRight');await pg.keyboard.press('ArrowRight');r.north=await ev(pg,()=>[window.__osp.S().north,document.querySelector('#north').getAttribute('aria-valuenow')].join());await pg.keyboard.press('Home');
        await ev(pg,()=>document.querySelector('#status').focus());await pg.keyboard.press('Enter');await pg.waitForTimeout(200);r.savePanel=await ev(pg,()=>!document.querySelector('#pop-save').hidden);await pg.keyboard.press('Escape');await pg.waitForTimeout(200);
        const sel=()=>ev(pg,()=>{const o=window.__osp;return o.S().objs.filter(x=>o.isSel(x.id)).map(x=>x.id).join()});await ev(pg,()=>document.querySelector('#plan').focus());await pg.keyboard.press(']');const a=await sel();await pg.keyboard.press(']');const b2=await sel();await pg.keyboard.press('[');const c=await sel();
        r.step=!!a&&!a.includes(',')&&!!b2&&a!==b2&&c===a&&await ev(pg,()=>window.__osp.tool())==='select';
        /* after a click on the plan, Tab still switches the view */
        const p=await C(pg,0.5,0.3);await pg.mouse.click(p[0],p[1]);await pg.keyboard.press('Tab');await pg.waitForTimeout(700);r.tabSwitches=await ev(pg,()=>window.__osp.is3D());r.errs=pg.errs.slice(0,3)}catch(e){r.err=String(e).slice(0,200)}finally{await pg.ctx.close()}d[hash]=r}
    add(R,'s-plan-keys','Keyboard, StoreyBook and SketchUp keys: the plan is an application region that can hold the focus; after F6, Tab reaches the save status, the plan and the compass without switching the view; the arrow keys turn the compass (two presses: 10°); Enter on the save status opens its panel; ] and [ step the selection one object at a time and start no tool; after a click on the plan Tab switches to 3D as before',
      Object.values(d).length===2&&Object.values(d).every(r=>!r.err&&r.roles==='application,0,button,0,slider,0'&&r.reached&&r.north==='10,10'&&r.savePanel&&r.step&&r.tabSwitches===true&&!r.errs.length),d)}
  return R}},
  /* 8. A10, U14: header buttons and rows on touch screens */
{id:'s-header-touch',open:false,
 run:async(_,{b,add})=>{const R=[];const {base,open,TAB,PHONE,LIB}=helpers(b);
  {const d={};try{const hd=()=>{const h=document.querySelector('header.top').getBoundingClientRect(),bs=[...document.querySelectorAll('header.top button')].filter(x=>x.getClientRects().length).map(x=>x.getBoundingClientRect());return {h:Math.round(h.height),rows:new Set(bs.map(r=>Math.round((r.top+r.height/2)/8))).size,min:Math.round(Math.min(...bs.map(r=>Math.min(r.width,r.height))))}};
      for(const [k,vp,two] of [['ipad1024',[1024,1366],0],['ipadWide',[1194,834],0],['ipad834two',[834,1194],1],['phone390',[390,664],0],['phone320',[320,568],0]]){const pg=await open(vp[0]<821?{viewport:{width:vp[0],height:vp[1]},deviceScaleFactor:2,isMobile:ENGINE==='chromium',hasTouch:true}:TAB(vp));
        if(two){await ev(pg,()=>{const o=window.__osp;o.newTab(o.blankPlan())});await pg.waitForTimeout(400)}d[k]=await ev(pg,hd);if(two)d[k].campus=await ev(pg,()=>document.querySelector('#vcamp').getClientRects().length>0);await pg.ctx.close()}}catch(e){d.err=String(e).slice(0,200)}
    add(R,'s-header-touch','Touch screens: header buttons are at least 44 px on an iPad 1024 px wide and wider, on one row; an iPad upright with two plans open keeps Save on the same row as the Campus button; a phone header stays two rows of 40 px buttons (44 px wraps it onto a third row at 390 and 320 px)',
      !d.err&&d.ipad1024.min>=44&&d.ipad1024.rows===1&&d.ipadWide.min>=44&&d.ipadWide.rows===1&&d.ipad834two.campus&&d.ipad834two.rows===1&&d.ipad834two.min>=40&&d.phone390.rows===2&&d.phone390.min>=40&&d.phone390.h<=112&&d.phone320.rows===2&&d.phone320.min>=40&&d.phone320.h<=112,d)}
  return R}},
];
