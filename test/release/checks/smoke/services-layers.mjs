/* smoke checks: the Services layer, each system shown or hidden on its own, and the legend (goal step G1, slice 4, 19 Dec 2026).
   Each check gets its own fresh page (see the folder runner in ../smoke.mjs). Every check fails on the code before this work: services were on the
   Ceiling layer, no system could be hidden on its own, and the plan had no services legend, on screen or in the PNG. */
import {ev,to3D} from './_lib.mjs';
const w=(pg,ms)=>pg.waitForTimeout(ms);
const ROOMS=[{id:'r1',t:'room',name:'Office',pts:[[0,0],[9000,0],[9000,6000],[0,6000]],gid:null}];
const plan=async pg=>{await ev(pg,R=>{const o=window.__osp;o.newTab(o.blankPlan());o.addObjs(JSON.parse(JSON.stringify(R)),false);o.fit()},ROOMS);await w(pg,350)};
const scr=(pg,x,y)=>ev(pg,([x,y])=>{const v=window.__osp.view(),r=document.querySelector('#plan').getBoundingClientRect();return [r.left+(x-v.x)*v.k,r.top+(y-v.y)*v.k]},[x,y]);
/* a supply duct with a riser and a diffuser on it, a return duct with a grille, a sprinkler branch with a head, a drain pipe with a floor trap
   beside it, old cable trunking with no system, and a ceiling light (a Ceiling item, not a service) */
const put=pg=>ev(pg,()=>{const o=window.__osp,L=[],R=(id,sys,a,b)=>{const r=o.svcNew([a,b],sys);r.id=id;L.push(r)},D=(id,c,x,y)=>{const q=o.devFromLib(c,x,y);if(!q)throw new Error('no library item '+c);q.id=id;L.push(q)};
  R('sa1','sa',[500,1000],[8500,1000]);R('ra1','ra',[500,2000],[8500,2000]);R('spb1','spb',[500,3000],[8500,3000]);R('dr1','dr',[500,5000],[8500,5000]);
  const rs=o.svcRiserNew([8000,500],'sa');rs.id='rs1';L.push(rs);D('f1','DIFS',3000,1000);D('g1','GRLR',3000,2000);D('h1','SPRH',3000,3000);D('t1','FTRP',6000,5600);
  L.push({id:'tr0',t:'trunk',pts:[[500,4000],[8500,4000]],w:150,h:100,drop:30,gid:null});
  const lt=o.LIB().find(l=>l.cat==='Ceiling'&&/panel|dl|linear/.test(l.shape||''));const li=o.devFromLib(lt.code,1500,5500);li.id='lt1';L.push(li);
  o.addObjs(L,false);o.selectIds([]);o.draw();return lt.code});
const ALL=['sa1','ra1','spb1','dr1','tr0','rs1','f1','g1','h1','t1','lt1'];
/* what the plan draws, by id */
const drawn=pg=>ev(pg,ids=>{const r={};ids.forEach(id=>{r[id]=!!document.querySelector(`#plan [data-id="${id}"]`)});return r},ALL);
const on=(m,ids)=>ids.every(id=>m[id]),off=(m,ids)=>ids.every(id=>!m[id]);
/* what the 3D view has built, by id */
const built=pg=>ev(pg,ids=>{const T=window.__osp.T3(),s=new Set();T.scene.traverse(m=>{if(m.userData&&m.userData.id)s.add(m.userData.id)});const r={};ids.forEach(id=>{r[id]=s.has(id)});return r},ALL);
const lay=(pg,k,v)=>ev(pg,([k,v])=>{const o=window.__osp,P=o.P();if(v)delete P.layers[k];else P.layers[k]=false;localStorage.setItem('osk-prefs',JSON.stringify(P));o.draw()},[k,v]);
const openLayers=async pg=>{await ev(pg,()=>{const p=document.querySelector('#pop-layers');if(!p.hidden)return;document.querySelector('#t-layers').click()});await w(pg,250)};
const legend=pg=>ev(pg,()=>{const e=document.querySelector('#svc-legend');if(!e||e.hidden||!e.getClientRects().length)return null;const r=e.getBoundingClientRect();return{rows:[...e.querySelectorAll('li')].map(li=>li.querySelector('b').textContent+' '+li.querySelector('span').textContent),sw:[...e.querySelectorAll('li i')].map(i=>getComputedStyle(i).backgroundColor),r:[r.left,r.top,r.right,r.bottom].map(Math.round),open:e.querySelector('.svl-h').getAttribute('aria-expanded'),text:e.textContent}});
export const checks=[
{id:'s-s4-layer',name:'Services have a layer of their own: Layers lists Services under Ceiling items; hiding Ceiling items hides the ceiling light and no service; hiding Services hides every run (old trunking too), riser and device, the floor trap included, on the plan and in 3D, and leaves the ceiling light; drawing a run while Services is hidden says so',
 open:{sample:false,viewport:{width:1400,height:900}},timeout:150000,
 run:async(pg)=>{const d={};try{await plan(pg);await put(pg);await openLayers(pg);
   const rows=await ev(pg,()=>[...document.querySelectorAll('#ly-list > .ly:not(.sub) > span')].map(s=>s.textContent));const ci=rows.indexOf('Ceiling items');d.rows=rows;const ok0=ci>=0&&rows[ci+1]==='Services';
   const m0=await drawn(pg);await lay(pg,'ceil',false);const m1=await drawn(pg);await lay(pg,'ceil',true);await lay(pg,'svc',false);const m2=await drawn(pg);d.m=[m0,m1,m2];
   const SV=ALL.filter(x=>x!=='lt1');const ok1=on(m0,ALL)&&on(m1,SV)&&!m1.lt1&&off(m2,SV)&&m2.lt1;
   await ev(pg,()=>window.__osp.toastOff());await ev(pg,()=>{const o=window.__osp;o.setTool('trunk')});await w(pg,150);const a=await scr(pg,500,5800),b=await scr(pg,4000,5800);await pg.mouse.click(a[0],a[1]);await w(pg,80);await pg.mouse.dblclick(b[0],b[1]);await w(pg,300);
   const say=await ev(pg,()=>{const t=window.__osp.toasts();return t.length?String(t[t.length-1].m):''});await pg.keyboard.press('Escape');await ev(pg,()=>window.__osp.setTool('select'));d.say=say;const ok2=/Services are hidden/.test(say);
   await lay(pg,'svc',true);await to3D(pg);await w(pg,600);const t0=await built(pg);await lay(pg,'svc',false);await w(pg,900);const t1=await built(pg);await lay(pg,'ceil',false);await lay(pg,'svc',true);await w(pg,900);const t2=await built(pg);d.t=[t0,t1,t2];
   const S3=['sa1','ra1','spb1','dr1','tr0','rs1','f1','g1','h1','t1'];const ok3=on(t0,S3)&&off(t1,S3)&&on(t2,S3);
   d.errs=pg.errs.slice(0,3);d.ok=[ok0,ok1,ok2,ok3];return{pass:d.ok.every(Boolean)&&!pg.errs.length,detail:d}}catch(e){d.err=String(e).slice(0,300);return{pass:false,detail:d}}}},
{id:'s-s4-systems',name:'Each service system is shown or hidden on its own in Layers: under Services the systems are listed with their colour, code and name; hiding Supply air hides its duct, its riser and the diffuser on it, on the plan and in 3D, and nothing else; old trunking goes with Cable trunking; All off hides every system and All on brings them back; the choice is kept with the other layer settings and is still there after the page is opened again',
 open:{sample:false,viewport:{width:1400,height:900}},timeout:150000,
 run:async(pg)=>{const d={};try{await plan(pg);await put(pg);await openLayers(pg);await ev(pg,()=>document.querySelector('#ly-list [data-lysx]').click());await w(pg,150);
   const L=await ev(pg,()=>[...document.querySelectorAll('#ly-list .ly.sv')].map(r=>({t:r.querySelector('span').textContent,c:getComputedStyle(r.querySelector('.svsw')).backgroundColor,b:r.querySelector('[data-ly]').dataset.ly})));d.L=L.length;
   const ok0=L.length===13&&L.map(x=>x.t).join('|')==='SASupply air duct|RAReturn air duct|EAExhaust air duct|CHWChilled water pipe|SPMSprinkler main|SPBSprinkler branch|DRMDry rising main|WRMWet rising main|DWDomestic water pipe|DRDrainage pipe|CTCable tray|TRCable trunking|DTData cable tray'&&L[0].c==='rgb(27, 154, 170)'&&L[0].b==='sv_sa';
   await pg.click('#ly-list [data-ly="sv_sa"]');await w(pg,250);const m1=await drawn(pg);const st=await ev(pg,()=>({P:window.__osp.P().layers.sv_sa,saved:JSON.parse(localStorage.getItem('osk-prefs')).layers.sv_sa,row:document.querySelector('#ly-list [data-ly="sv_sa"]').closest('.ly').classList.contains('off')}));d.m1=[m1,st];
   const ok1=off(m1,['sa1','rs1','f1'])&&on(m1,['ra1','spb1','dr1','tr0','g1','h1','t1','lt1'])&&st.P===false&&st.saved===false&&st.row;
   await pg.click('#ly-list [data-ly="sv_tr"]');await w(pg,200);const m2=await drawn(pg);await pg.click('#ly-list [data-ly="sv_tr"]');await w(pg,200);const ok2=!m2.tr0&&on(m2,['ra1','dr1']);
   await pg.click('#ly-list [data-svall="0"]');await w(pg,200);const m3=await drawn(pg);await pg.click('#ly-list [data-svall="1"]');await w(pg,200);const m4=await drawn(pg);await pg.click('#ly-list [data-ly="sv_sa"]');await w(pg,150);await pg.click('#ly-list [data-ly="sv_sa"]');await w(pg,150);
   d.m34=[off(m3,ALL.filter(x=>x!=="lt1")),on(m4,ALL)];const SV=ALL.filter(x=>x!=='lt1');const ok3=off(m3,SV)&&m3.lt1&&on(m4,ALL);
   /* 3D, with Supply air hidden */
   await ev(pg,()=>document.querySelector('#pop-layers').hidden=true);await to3D(pg);await w(pg,500);const t0=await built(pg);await lay(pg,'sv_sa',false);await w(pg,900);const t1=await built(pg);d.t=[t0,t1];
   const ok4=on(t0,['sa1','rs1','f1','ra1','g1'])&&off(t1,['sa1','rs1','f1'])&&on(t1,['ra1','g1','spb1','h1','dr1','t1','tr0']);
   /* opened again: the hidden system is still hidden */
   await pg.reload({waitUntil:'load'});await pg.waitForFunction(()=>window.__osp&&window.__osp.S,{timeout:20000});await w(pg,600);await plan(pg);await put(pg);const m5=await drawn(pg),p5=await ev(pg,()=>window.__osp.P().layers.sv_sa);d.m5=[m5,p5];
   const ok5=p5===false&&off(m5,['sa1','rs1','f1'])&&on(m5,['ra1','g1','dr1']);
   d.errs=pg.errs.slice(0,3);d.ok=[ok0,ok1,ok2,ok3,ok4,ok5];return{pass:d.ok.every(Boolean)&&!pg.errs.length,detail:d}}catch(e){d.err=String(e).slice(0,300);return{pass:false,detail:d}}}},
{id:'s-s4-pick',name:'A hidden system cannot be picked or snapped to: a click where a hidden supply duct runs selects the room, not the duct; a drag box and Select all leave it out; a diffuser placed beside the hidden duct stays off any run, and lands on the duct once Supply air is shown',
 open:{sample:false,viewport:{width:1400,height:900}},timeout:150000,
 run:async(pg)=>{const d={};try{await plan(pg);await put(pg);await lay(pg,'sv_sa',false);await ev(pg,()=>window.__osp.setTool('select'));
   const p=await scr(pg,6000,1000);await pg.mouse.click(p[0],p[1]);await w(pg,250);const s1=await ev(pg,()=>window.__osp.sel());
   await pg.keyboard.press('Escape');const a=await scr(pg,4000,700),b=await scr(pg,7000,1300);await pg.mouse.move(a[0],a[1]);await pg.mouse.down();for(let i=1;i<=8;i++){await pg.mouse.move(a[0]+(b[0]-a[0])*i/8,a[1]+(b[1]-a[1])*i/8);await w(pg,16)}await pg.mouse.up();await w(pg,250);const s2=await ev(pg,()=>window.__osp.sel());
   await pg.keyboard.press('Escape');await ev(pg,()=>{if(document.activeElement)document.activeElement.blur()});await pg.mouse.move(p[0],p[1]);await pg.keyboard.press('Control+a');await w(pg,200);const s3=await ev(pg,()=>window.__osp.sel());await pg.keyboard.press('Escape');d.s=[s1,s2,s3];
   const ok1=!s1.includes('sa1')&&!s2.includes('sa1')&&!s3.includes('sa1')&&!s3.includes('rs1')&&!s3.includes('f1')&&s3.includes('ra1');
   const q=await ev(pg,()=>{const o=window.__osp,x=o.devFromLib('DIFS',5000,1150);x.id='f2';o.addObjs([x],false);o.selectIds([]);o.draw();const y=o.byId('f2');return{on:y.on||null,y:y.y}});
   await lay(pg,'sv_sa',true);const q2=await ev(pg,()=>{const o=window.__osp,x=o.byId('f2');x.x=5000;x.y=1160;o.draw();const y=o.byId('f2');return{on:y.on||null,y:y.y}});d.q=[q,q2];
   const ok2=q.on===null&&q.y===1150&&q2.on==='sa1'&&q2.y===1000;
   d.errs=pg.errs.slice(0,3);d.ok=[ok1,ok2];return{pass:d.ok.every(Boolean)&&!pg.errs.length,detail:d}}catch(e){d.err=String(e).slice(0,300);return{pass:false,detail:d}}}},
{id:'s-s4-legend',name:'The legend on the plan lists the systems drawn on the floor and on show, each with its colour, code and name; it follows a system hidden or added, goes when Services is hidden or the floor has none, folds to its title and stays folded, is not shown in 3D, and keeps clear of the Library, Details and the tool\'s hint',
 open:{sample:false,viewport:{width:1400,height:900}},timeout:150000,
 run:async(pg)=>{const d={};try{await plan(pg);const e0=await legend(pg);await put(pg);const L1=await legend(pg);
   await lay(pg,'sv_ra',false);const L2=await legend(pg);await lay(pg,'sv_ra',true);await ev(pg,()=>{const o=window.__osp,r=o.svcNew([[500,5800],[8500,5800]],'chw');o.addObjs([r],false);o.draw()});const L3=await legend(pg);
   await lay(pg,'svc',false);const L4=await legend(pg);await lay(pg,'svc',true);d.L=[e0,L1&&L1.rows.length,L2&&L2.rows.length,L3&&L3.rows.length,L4];
   const ok1=e0===null&&!!L1&&L1.rows.join('|')==='SA Supply air duct|RA Return air duct|SPB Sprinkler branch|DR Drainage pipe|TR Cable trunking'&&L1.sw[0]==='rgb(27, 154, 170)'&&!!L2&&!L2.rows.some(r=>/^RA/.test(r))&&L2.rows.length===4&&!!L3&&L3.rows.includes('CHW Chilled water pipe')&&L3.rows.length===6&&L4===null;
   /* placement: inside the plan, clear of the open Library and Details */
   const box=await ev(pg,()=>{const g=q=>{const e=document.querySelector(q);if(!e||e.hidden||!e.getClientRects().length)return null;const r=e.getBoundingClientRect();return[r.left,r.top,r.right,r.bottom]};return{lib:g('#d-lib'),insp:g('#d-insp'),main:g('#main'),leg:g('#svc-legend')}});d.box=box;
   const clear=(a,b)=>!b||a[2]<=b[0]||a[0]>=b[2]||a[3]<=b[1]||a[1]>=b[3];const ok2=!!box.leg&&clear(box.leg,box.lib)&&clear(box.leg,box.insp)&&box.leg[0]>=box.main[0]&&box.leg[1]>=box.main[1]&&box.leg[3]<=box.main[3];
   /* and clear of the tool's hint at the top of the plan, with the Services tool on */
   await ev(pg,()=>window.__osp.setTool('trunk'));await w(pg,200);const hb=await ev(pg,()=>{const g=q=>{const e=document.querySelector(q);if(!e||e.hidden||!e.getClientRects().length)return null;const r=e.getBoundingClientRect();return[r.left,r.top,r.right,r.bottom]};return{hint:g('#hint'),leg:g('#svc-legend')}});await ev(pg,()=>window.__osp.setTool('select'));d.hb=hb;
   const ok2b=!!hb.hint&&!!hb.leg&&clear(hb.leg,hb.hint);
   await pg.click('#svc-legend .svl-h');await w(pg,150);const F=await legend(pg);await ev(pg,()=>window.__osp.draw());const F2=await legend(pg);await pg.click('#svc-legend .svl-h');await w(pg,150);const U=await legend(pg);d.F=[F,F2,U];
   const ok3=!!F&&F.open==='false'&&F.rows.length===0&&/Services/.test(F.text)&&F2.open==='false'&&!!U&&U.open==='true'&&U.rows.length===6;
   await to3D(pg);await w(pg,300);const L5=await legend(pg);d.L5=L5;const ok4=L5===null;
   d.errs=pg.errs.slice(0,3);d.ok=[ok1,ok2,ok2b,ok3,ok4];return{pass:d.ok.every(Boolean)&&!pg.errs.length,detail:d}}catch(e){d.err=String(e).slice(0,300);return{pass:false,detail:d}}}},
{id:'s-s4-png',name:'Plan as PNG image carries the services legend in a column beside the drawing, with the systems on show only, and the picture is wider for it; the runs in the picture are see-through as on screen (the colour of the legend at 60 percent), the legend swatches solid; a plan with no services has no legend and the same width as before',
 open:{sample:false,viewport:{width:1400,height:900}},timeout:150000,
 run:async(pg)=>{const d={};try{
   const shot=async()=>{await ev(pg,()=>{window.__pngs=[];if(!window.__pngHook){window.__pngHook=1;const di=CanvasRenderingContext2D.prototype.drawImage;CanvasRenderingContext2D.prototype.drawImage=function(img,...a){try{if(img&&img.src&&/^data:image\/svg/.test(img.src))window.__pngs.push({svg:decodeURIComponent(img.src.split(',')[1]),cv:this.canvas})}catch(e){}return di.call(this,img,...a)}}});
     const dl=pg.waitForEvent('download',{timeout:20000});await ev(pg,()=>{document.querySelector('#b-more').click()});await w(pg,150);await ev(pg,()=>document.querySelector('#m-png').click());await dl;await w(pg,200);
     return ev(pg,()=>{const x=window.__pngs[window.__pngs.length-1];if(!x)return null;const vb=(x.svg.match(/viewBox="([^"]+)"/)||[])[1].split(' ').map(Number),g=(x.svg.match(/<g class="svc-legend-x"[\s\S]*?<\/g>/)||[''])[0],codes=[...g.matchAll(/font-weight="700"[^>]*>([A-Z]+)</g)].map(m=>m[1]);
       /* the legend's Supply air swatch in the picture itself */const cv=x.cv,c=cv.getContext('2d'),dat=c.getImageData(0,0,cv.width,cv.height).data;let sa=0,run=0;const x0=Math.round(cv.width*0.7);for(let y=0;y<cv.height;y+=2)for(let i=0;i<cv.width;i+=2){const k=(y*cv.width+i)*4;if(Math.abs(dat[k]-27)<12&&Math.abs(dat[k+1]-154)<12&&Math.abs(dat[k+2]-170)<12){if(i>=x0)sa++}else if(i<x0&&Math.abs(dat[k]-141)<14&&Math.abs(dat[k+1]-205)<14&&Math.abs(dat[k+2]-213)<14)run++}
       return{vb,w:cv.width,h:cv.height,has:!!g,codes,sa,run}})};
   await plan(pg);const A=await shot();await put(pg);await lay(pg,'sv_ra',false);const B=await shot();d.AB=[A,B];
   /* the drawing's own width: the room is 9,000 wide, plus 1,000 each side; the services stay inside the room */
   const ok1=!!A&&!A.has&&A.vb[2]===11000&&!!B&&B.has&&B.codes.join()==='SA,SPB,DR,TR'&&B.vb[2]>11000+1500&&B.w>A.w&&B.sa>4&&/* the duct itself is drawn see-through, as on screen (owner's review, 20 Dec 2026): the legend's colour at 50 percent over white (owner, 20 Dec 2026: 50) */B.run>200;
   d.errs=pg.errs.slice(0,3);d.ok=[ok1];return{pass:d.ok.every(Boolean)&&!pg.errs.length,detail:d}}catch(e){d.err=String(e).slice(0,300);return{pass:false,detail:d}}}},
{id:'s-s4-old',name:'Tag settings saved before Services had a tag of its own still load: someone who had Ceiling items hidden finds Services shown (owner, 19 Dec: always start shown), their ceiling items still hidden, and this holds after the page is opened again; settings with other tags hidden load as they were and leave Services on',
 open:{sample:false,viewport:{width:1400,height:900}},timeout:150000,
 run:async(pg)=>{const d={};try{
   const reopen=async()=>{await pg.reload({waitUntil:'load'});await pg.waitForFunction(()=>window.__osp&&window.__osp.S,{timeout:20000});await w(pg,500);await plan(pg);await put(pg);return{m:await drawn(pg),L:await ev(pg,()=>JSON.parse(JSON.stringify(window.__osp.P().layers)))}};
   const start=async prefs=>{await ev(pg,p=>{localStorage.setItem('osk-prefs',JSON.stringify(p))},prefs);return reopen()};
   const A=await start({grid:1000,layers:{ceil:false,furn:false},hideCats:[]});const ok1=A.L.svc!==false&&A.L.ceil===false&&A.L.furn===false&&on(A.m,['sa1','rs1','f1','t1','tr0'])&&!A.m.lt1;
   const A2=await reopen();const ok2=A2.L.svc!==false&&A2.L.ceil===false&&on(A2.m,['sa1','rs1','f1','t1','tr0'])&&!A2.m.lt1;
   const B=await start({grid:1000,layers:{walldims:false,texts:false},hideCats:['Chair']});const ok3=B.L.svc!==false&&B.L.walldims===false&&B.L.texts===false&&on(B.m,ALL);d.r=[A,A2,B];
   d.errs=pg.errs.slice(0,3);d.ok=[ok1,ok2,ok3];return{pass:d.ok.every(Boolean)&&!pg.errs.length,detail:d}}catch(e){d.err=String(e).slice(0,300);return{pass:false,detail:d}}}},
{id:'p-s4-phone',name:'Phone: More, Layers reaches the Services layer and each system, a tap hides one and its run leaves the plan and the legend; the legend fits an iPhone 13 beside the plan, under the top bar and clear of the bottom bar, its words whole, and folds with a tap; it is not over an open drawer such as Details',
 open:{phone:true,sample:false},timeout:150000,
 run:async(pg)=>{const d={};try{await plan(pg);await put(pg);
   const L0=await legend(pg);const fit=await ev(pg,()=>{const e=document.querySelector('#svc-legend'),r=e.getBoundingClientRect(),bar=document.querySelector('#mbar').getBoundingClientRect(),m=document.querySelector('#main').getBoundingClientRect();return{r:[r.left,r.top,r.right,r.bottom],vw:innerWidth,bar:bar.top,mt:m.top,cut:[...e.querySelectorAll('li span')].some(s=>s.scrollWidth>s.clientWidth+1),sw:e.scrollWidth-e.clientWidth}});d.fit=[L0,fit];
   const ok1=!!L0&&L0.rows.length===5&&fit.r[0]>=0&&fit.r[2]<=fit.vw&&fit.r[1]>=fit.mt&&fit.r[3]<fit.bar&&!fit.cut&&fit.sw<=1&&fit.vw<=400&&(fit.r[2]-fit.r[0])<fit.vw*0.6;
   await pg.tap('#mbar [data-m=more]');await w(pg,300);await pg.tap('#msheet [data-pm="t-layers"]');await w(pg,300);const vis=await ev(pg,()=>{const p=document.querySelector('#pop-layers');return!p.hidden&&!!document.querySelector('#ly-list [data-lysx]')});
   await ev(pg,()=>document.querySelector('#ly-list [data-lysx]').scrollIntoView({block:'center'}));await pg.tap('#ly-list [data-lysx]');await w(pg,200);
   const row=await ev(pg,()=>{const b=document.querySelector('#ly-list [data-ly="sv_ra"]');b.scrollIntoView({block:'center'});const r=b.getBoundingClientRect(),p=document.querySelector('#pop-layers').getBoundingClientRect();return{r:[r.left,r.top,r.right,r.bottom],p:[p.left,p.top,p.right,p.bottom],vw:innerWidth,h:r.height}});await w(pg,150);
   await pg.tap('#ly-list [data-ly="sv_ra"]');await w(pg,250);const after=await ev(pg,()=>({P:window.__osp.P().layers.sv_ra,ra:!!document.querySelector('#plan [data-id="ra1"]')}));
   await ev(pg,()=>document.querySelector('#pop-layers').hidden=true);await w(pg,150);const L1=await legend(pg);await pg.tap('#svc-legend .svl-h');await w(pg,200);const L2=await legend(pg);await pg.tap('#svc-legend .svl-h');await w(pg,150);await pg.tap('#mbar [data-m=insp]');await w(pg,400);const L3=await legend(pg),dr=await ev(pg,()=>!!document.querySelector('.drawer:not([hidden])'));d.ph=[vis,row,after,L1,L2,L3,dr];
   const ok2=vis&&row.r[0]>=row.p[0]&&row.r[2]<=row.p[2]&&row.r[2]<=row.vw&&row.h>=28&&after.P===false&&!after.ra&&!!L1&&L1.rows.length===4&&!L1.rows.some(r=>/^RA/.test(r))&&!!L2&&L2.open==='false'&&(L2.r[2]-L2.r[0])<=160&&dr&&L3===null;
   d.errs=pg.errs.slice(0,3);d.ok=[ok1,ok2];return{pass:d.ok.every(Boolean)&&!pg.errs.length,detail:d}}catch(e){d.err=String(e).slice(0,300);return{pass:false,detail:d}}}},
{id:'s-s4-legend-through',name:'Clicks pass through the services legend to the plan below it, except on its title, which still folds it (backlog, 20 Dec 2026: the first click of a run drawn under the legend was lost)',
 open:{sample:false,viewport:{width:1400,height:900}},timeout:120000,
 run:async(pg)=>{const d={};try{await plan(pg);await put(pg);await w(pg,300);
   d.r=await ev(pg,()=>{const L=document.querySelector('.svc-legend');if(!L||L.hidden)return null;const b=L.getBoundingClientRect(),li=L.querySelector('li').getBoundingClientRect(),h=L.querySelector('.svl-h').getBoundingClientRect();
     const at=(x,y)=>{const e=document.elementFromPoint(x,y);return e?(e.closest('.svc-legend')?(e.closest('.svl-h')?'title':'legend'):(e.closest('#plan')?'plan':e.tagName)):null};
     return{body:at(li.left+li.width/2,li.top+li.height/2),title:at(h.left+h.width/2,h.top+h.height/2)}});
   d.errs=pg.errs.slice(0,3);return{pass:!!d.r&&d.r.body==='plan'&&d.r.title==='title'&&!pg.errs.length,detail:d}}catch(e){d.err=String(e).slice(0,300);return{pass:false,detail:d}}}},
];
