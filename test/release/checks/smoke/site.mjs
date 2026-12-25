/* smoke checks: the site plot (owner's approval, 15 Dec 2026). A map with the plot drawn round in red becomes the plan's site: the outline finder,
   the scale (never a guess), the Site boundary object (draw, edit, save and open, area, gross plot ratio), the check that keeps rooms inside it and its
   setback, the AI's command and routing, and the controls on a desktop screen and an emulated phone.
   Test maps: ../../fixtures/site (made by mkmaps.py; truth.json: 4 px a metre; hexagon 11,028 m², rectangle 120 x 80 m, origin at pixel 520,320) */
import {fileURLToPath} from 'node:url';import {ev,fs} from './_lib.mjs';
const FX=f=>fileURLToPath(new URL('../../fixtures/site/'+f,import.meta.url)),URL64=f=>'data:image/png;base64,'+fs.readFileSync(FX(f)).toString('base64');
const TRUTH=JSON.parse(fs.readFileSync(FX('truth.json'),'utf8')),HEX=TRUTH.plot_hexagon_m.map(p=>[520+p[0]*4,320+p[1]*4]),RECT=[[0,0],[120,0],[120,80],[0,80]].map(p=>[520+p[0]*4,320+p[1]*4]);
const area=P=>Math.abs(P.reduce((a,p,i)=>{const q=P[(i+1)%P.length];return a+p[0]*q[1]-q[0]*p[1]},0))/2;
/* each true corner against the nearest corner found, as a share of the shorter side next to it */
function fitErr(found,truth){const n=truth.length;return truth.map((p,i)=>{const a=truth[(i+n-1)%n],b=truth[(i+1)%n],side=Math.min(Math.hypot(p[0]-a[0],p[1]-a[1]),Math.hypot(b[0]-p[0],b[1]-p[1]));const e=Math.min(...found.map(q=>Math.hypot(q[0]-p[0],q[1]-p[1])));return{px:+e.toFixed(2),pct:+(100*e/side).toFixed(2)}})}
/* open the site dialog for a test map through the plain Import route (the Underlay panel's file box), answering "Is this a site plan?" */
async function importSite(pg,f){await pg.setInputFiles('#f-under',FX(f));await pg.waitForSelector('#sp-ask:not([hidden])',{timeout:10000});await pg.click('[data-spa=yes]');await pg.waitForSelector('#sp-modal:not([hidden])',{timeout:5000});await pg.waitForTimeout(300)}
const stagePt=(pg,x,y)=>ev(pg,([x,y])=>{const s=document.querySelector('#sp-stage svg'),p=new DOMPoint(x,y).matrixTransform(s.getScreenCTM());return[p.x,p.y]},[x,y]);
export const checks=[
  /* 1. the outline finder on the three test maps, and a black-and-white floor plan it must leave alone */
{id:'s-site-find',also:['s-site-find-b','s-site-find-c','s-site-find-none','s-site-find-photo'],open:{sample:false},
 run:async(pg,{add})=>{const R=[];
  for(const [id,f,truth,n] of [['s-site-find','A-map-red-hexagon-scalebar.png',HEX,6],['s-site-find-b','B-map-red-rectangle-noscale.png',RECT,4],['s-site-find-c','C-map-red-handdrawn-noscale.png',HEX,6]]){
    const r=await ev(pg,async u=>{const t0=performance.now(),x=await window.__osp.spFindURL(u);return{pts:x&&x.find&&x.find.pts,corners:x&&x.find&&x.find.corners,colour:x&&x.find&&x.find.colour,ms:Math.round(performance.now()-t0)}},URL64(f));
    const e=r.pts?fitErr(r.pts,truth):[],worst=e.length?Math.max(...e.map(x=>x.pct)):99,aErr=r.pts?Math.abs(area(r.pts)-area(truth))/area(truth)*100:99,per=truth.reduce((a,p,i)=>{const q=truth[(i+1)%truth.length];return a+Math.hypot(q[0]-p[0],q[1]-p[1])},0),worstPx=e.length?Math.max(...e.map(x=>x.px)):99;
    if(id==='s-site-find-c')/* hand-drawn, wobbling ±2.2 m and not closed, with an overshoot: closed and simplified to 6 straight sides; the drawn line itself strays from the true sides, so a straight fit of it can be off by up to 2.8 m at a corner (worked out from mkmaps.py): each corner within 1% of the plot's perimeter, the area within 1.5% */
      add(R,id,`outline finder, C (hand-drawn red, wobbly, open, overshoot): ${r.corners} corners, area ${aErr.toFixed(2)}% off, worst corner ${(worstPx/4).toFixed(1)} m (${(100*worstPx/per).toFixed(2)}% of the perimeter)`,r.corners===n&&aErr<1.5&&worstPx<per*0.01&&r.ms<3000,{e,aErr,ms:r.ms,colour:r.colour});
    else add(R,id,`outline finder, ${f[0]}: ${r.corners} corners, every corner within 1% of its side (worst ${worst}%), area ${aErr.toFixed(2)}% off`,r.corners===n&&worst<1&&aErr<1&&r.ms<3000,{e,aErr,ms:r.ms,colour:r.colour})}
  {const r=await ev(pg,async()=>{const c=document.createElement('canvas');c.width=1200;c.height=800;const x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,1200,800);x.strokeStyle='#111';x.lineWidth=8;x.strokeRect(100,100,900,550);x.beginPath();x.moveTo(500,100);x.lineTo(500,650);x.stroke();x.fillStyle='#555';x.font='30px sans-serif';x.fillText('MEETING',200,300);const f=await window.__osp.spFindURL(c.toDataURL('image/png'));return!!(f&&f.find)});
   add(R,'s-site-find-none','a black-and-white floor plan has no coloured outline, so no "Is this a site plan?" question',r===false,{found:r})}
  /* a photograph is no site plan, even with a strong-coloured shape in it (15 Dec 2026: a painted shophouse front asked the question): every reference photo */
  {const ph=fs.readdirSync(fileURLToPath(new URL('../../../tools/refs/photos/',import.meta.url)),{withFileTypes:true}).filter(x=>x.isDirectory()).flatMap(x=>fs.readdirSync(fileURLToPath(new URL('../../../tools/refs/photos/'+x.name+'/',import.meta.url))).filter(f=>/\.jpe?g$/i.test(f)).map(f=>x.name+'/'+f));
   const hits=[];for(const f of ph){const u='data:image/jpeg;base64,'+fs.readFileSync(fileURLToPath(new URL('../../../tools/refs/photos/'+f,import.meta.url))).toString('base64');if(await ev(pg,async u=>{const x=await window.__osp.spFindURL(u);return!!(x&&x.find)},u))hits.push(f)}
   add(R,'s-site-find-photo',`no "Is this a site plan?" for a photograph: none of the ${ph.length} reference photos is taken for a site plan`,ph.length>=5&&!hits.length,{photos:ph.length,hits})}
  return R}},
  /* 2. the scale: never guessed; a side measured and typed, or the plot area */
{id:'s-site-scale',also:['s-site-scale-area'],open:{sample:false},
 run:async(pg,{add})=>{const R=[];await importSite(pg,'B-map-red-rectangle-noscale.png');
  const r0=await ev(pg,()=>({place:document.querySelector('[data-sp=place]').disabled,need:!!document.querySelector('#sp-side .sp-need'),scale:window.__osp.SP().scale}));
  /* side A–B, clicked like the Tape Measure (the points snap to the corners), 120 m typed */
  await pg.click('[data-sp=measure]');const P=await ev(pg,()=>window.__osp.SP().pts);for(const q of [P[0],P[1]]){const p=await stagePt(pg,q[0]+3,q[1]+2);await pg.mouse.click(p[0],p[1]);await pg.waitForTimeout(120)}
  await pg.fill('#sp-len','120');await pg.press('#sp-len','Enter');await pg.waitForTimeout(150);
  const r1=await ev(pg,()=>{const S=window.__osp.SP(),mm=S.scale&&S.scale.mpp,P=S.pts,A=Math.abs(window.__osp.polyArea(P))*mm*mm/1e6,b=P.reduce((a,p)=>[Math.min(a[0],p[0]),Math.min(a[1],p[1]),Math.max(a[2],p[0]),Math.max(a[3],p[1])],[1e9,1e9,-1e9,-1e9]);return{mm,A,w:(b[2]-b[0])*mm/1000,h:(b[3]-b[1])*mm/1000,place:document.querySelector('[data-sp=place]').disabled,txt:document.querySelector('#sp-side').textContent}});
  add(R,'s-site-scale','scale: none until given (Place greyed, "Scale not set"); a side measured by two clicks and typed as 120 m gives 120 × 80 m and 9,600 m² within 1%',r0.place&&r0.need&&!r0.scale&&Math.abs(r1.mm-250)/250<0.01&&Math.abs(r1.A-9600)/9600<0.01&&Math.abs(r1.w-120)<1.2&&Math.abs(r1.h-80)<0.8&&!r1.place&&/measured on the map by you/.test(r1.txt),{r0,r1:Object.assign({},r1,{txt:undefined})});
  await pg.fill('#sp-area','9600');await pg.click('[data-sp=setarea]');await pg.waitForTimeout(100);
  const r2=await ev(pg,()=>window.__osp.SP().scale);
  add(R,'s-site-scale-area','scale from the plot area: 9,600 m² typed gives 250 mm a pixel within 0.5%',Math.abs(r2.mpp-250)/250<0.005&&/plot area/.test(r2.how),r2);
  return R}},
  /* 3. Place site: the boundary object, the underlay, edit, save and open, undo, the Schedule's site area and gross plot ratio */
{id:'s-site-place',also:['s-site-edit','s-site-save','s-site-gpr','s-site-3d'],open:{sample:false},timeout:120000,
 run:async(pg,{add,to3D,to2D})=>{const R=[];await importSite(pg,'A-map-red-hexagon-scalebar.png');
  await pg.click('[data-sp=measure]');for(const q of [[1310,1040],[1510,1040]]){const p=await stagePt(pg,...q);await pg.mouse.click(p[0],p[1]);await pg.waitForTimeout(120)}
  await pg.fill('#sp-len','50');await pg.click('[data-sp=setlen]');await pg.fill('#sp-sb','5');await pg.fill('#sp-north','15');await pg.click('[data-sp=place]');await pg.waitForTimeout(500);
  const r=await ev(pg,()=>{const o=window.__osp,S=o.S(),B=o.siteBnd(),u=S.underlay;return{B:B&&{site:B.site,closed:B.closed,n:B.pts.length,sb:B.setback,th:B.th},A:B?Math.abs(o.polyArea(B.pts))/1e6:0,u:u&&{mpp:u.mpp,cal:u.calibrated,site:u.site,vis:u.visible},north:S.north,svg:document.querySelectorAll('#plan .sbnd').length,sb:document.querySelectorAll('#plan .sbnd-sb').length,insp:(document.querySelector('#p-sel')||{}).textContent||'',modal:document.querySelector('#sp-modal').hidden}});
  /* one undo takes the whole placing back, map and all; redo brings it again */
  const ud=await ev(pg,async()=>{const o=window.__osp,w=t=>new Promise(r=>setTimeout(r,t));o.undo();await w(100);const a={B:!!o.siteBnd(),u:!!o.S().underlay};o.redo();await w(100);o.selectIds([o.siteBnd().id]);await w(50);return{after:a,back:!!o.siteBnd()&&!!o.S().underlay}});
  r.undo=ud;
  add(R,'s-site-place','Place site: a closed Site boundary on L1 (11,028 m² within 1%), setback 5,000 mm drawn dashed, the map under the plan at 250 mm a pixel, north 15°, Details shows it; one undo takes it all back, redo brings it again',r.B&&r.B.site==='boundary'&&r.B.closed&&r.B.n===6&&r.B.sb===5000&&Math.abs(r.A-11028)/11028<0.01&&r.u&&Math.abs(r.u.mpp-250)<1&&r.u.cal&&r.north===15&&r.svg===1&&r.sb===1&&/Site boundary/.test(r.insp)&&/11,0\d\d m²/.test(r.insp)&&r.modal&&!r.undo.after.B&&!r.undo.after.u&&r.undo.back&&pg.errs.length===0,Object.assign(r,{insp:r.insp.slice(0,120),errs:pg.errs.slice(0,3)}));
  /* edit like any object: the setback in Details, a corner moved by the AI's move (the same edit a drag makes), undo */
  const e=await ev(pg,async()=>{const o=window.__osp,w=t=>new Promise(r=>setTimeout(r,t)),B=o.siteBnd(),i=document.querySelector('#p-sel [data-f=setback]');i.focus();i.value='8000';i.dispatchEvent(new Event('input',{bubbles:true}));i.dispatchEvent(new Event('change',{bubbles:true}));await w(100);const sb=o.siteBnd().setback;
    i.value='';i.dispatchEvent(new Event('input',{bubbles:true}));await w(50);const cleared=o.siteBnd().setback;/* the label is drawn on the next frame, which Safari's engine on a busy machine can take more than 50 ms to give: wait for it, up to 2 s */const labOf=()=>(document.querySelector('#plan .sbnd-lab')||{}).textContent||'';for(let k=0;k<40&&!/setback not set/.test(labOf());k++)await w(50);const lab=labOf();
    const x0=B.pts[0][0];o.aiRun([{do:'move',ids:[B.id],dx:1000,dy:0}]);await w(50);const moved=o.siteBnd().pts[0][0]-x0;o.aiRun([{do:'move',ids:[B.id],dx:-1000,dy:0}]);
    return{sb,cleared,lab,moved}});
  add(R,'s-site-edit','the boundary edits like other objects: setback typed in Details (8,000), cleared to "setback not set", moved',e.sb===8000&&e.cleared===undefined&&/setback not set/.test(e.lab)&&e.moved===1000,e);
  /* save and open: the boundary and its setback come back; the plan format is 7 */
  const s=await ev(pg,async()=>{const o=window.__osp,w=t=>new Promise(r=>setTimeout(r,t));o.aiRun([{do:'site_boundary',setback:5000}]);const j=o.planJSON(),p=JSON.parse(j);o.openPlanText(j,'site.json');await w(400);const B=o.siteBnd();return{v:p.v,inCores:(p.bld.cores||[]).filter(x=>x.site==='boundary').length,B:B&&{n:B.pts.length,sb:B.setback},u:!!o.S().underlay}});
  add(R,'s-site-save','save and open: the site boundary and its 5,000 mm setback come back with the map; plan format 8 (7 when the boundary came in; 8 since items carry a mounting)',s.v===8&&s.inCores===1&&s.B&&s.B.n===6&&s.B.sb===5000&&s.u,s);
  /* the Schedule: site area, GFA and gross plot ratio; a block across the boundary is flagged */
  const g=await ev(pg,async()=>{const o=window.__osp,w=t=>new Promise(r=>setTimeout(r,t)),B=o.siteBnd(),c=B.pts.reduce((a,p)=>[a[0]+p[0]/B.pts.length,a[1]+p[1]/B.pts.length],[0,0]);
    o.aiRun([{do:'room',name:'Block',x:Math.round(c[0]-20000),y:Math.round(c[1]-15000),w:40000,h:30000},{do:'add_floor',count:2}]);await w(100);const r1=o.spSched();
    o.aiRun([{do:'room',name:'Overhang',x:Math.round(c[0]+20000),y:Math.round(c[1]-5000),w:60000,h:8000}]);o.render();await w(100);const iss=o.aiIssues().join('\n');document.querySelector('[data-tab=sch],#t-sch,[data-pane=sch]')?.click();o.showTab&&o.showTab('sch');await w(200);
    const html=(document.querySelector('#p-sch')||{}).innerHTML||'';return{r1,iss,bad:document.querySelectorAll('#plan .sbnd-bad').length,html:/Gross plot ratio/.test(html)&&/Site area/.test(html),r2:o.spSched()}});
  add(R,'s-site-gpr','Schedule: site area 11,028 m², gross plot ratio = GFA ÷ site area (ARC-32); a room reaching past the boundary is outlined and goes to the AI as a problem',Math.abs(g.r1.A-11028)/11028<0.01&&g.r1.gfa>3000&&Math.abs(g.r1.gpr-g.r1.gfa/g.r1.A)<1e-9&&g.r1.out===0&&g.r2.out>=1&&g.bad>=1&&/outside the site boundary/.test(g.iss)&&g.html,{r1:g.r1,r2:g.r2,bad:g.bad,html:g.html,iss:g.iss.slice(0,300)});
  /* 3D: the boundary is a line on the ground, not a fence */
  const e0=pg.errs.length;await to3D(pg);await pg.waitForTimeout(800);await to2D(pg);
  add(R,'s-site-3d','3D view with a site boundary builds without errors',pg.errs.length===e0,pg.errs.slice(e0,e0+3));
  return R}},
  /* 4. the AI: the command, what it is told, the routing of a site picture, the building name it searches for */
{id:'s-site-ai',also:['s-site-route','s-site-refname'],open:{sample:false},
 run:async(pg,{add})=>{const R=[];
  const a=await ev(pg,()=>{const o=window.__osp;o.aiRun([{do:'site_boundary',pts:[[0,0],[120000,0],[120000,80000],[0,80000]]}]);const s1=o.aiPlanSummary().site;o.aiRun([{do:'add_floor',count:2},{do:'go_floor',floor:'L3'},{do:'site_boundary',setback:3000}]);const s2=o.aiPlanSummary().site,sys=o.aiSystem();
    o.aiRun([{do:'room',name:'Edge',x:1000,y:1000,w:20000,h:10000,floors:'L1-L3'}]);o.aiRun([{do:'add_floor',count:1,kind:'basement'},{do:'go_floor',floor:'B1'},{do:'room',name:'Carpark',x:1000,y:1000,w:20000,h:10000}]);const iss=o.aiIssues().join('\n');return{s1,s2,sys:/site_boundary/.test(sys)&&/setback not set/.test(sys),iss}});
  add(R,'s-site-ai','AI: site_boundary draws the plot (9,600 m², setback null with "do not choose one"), sets the setback from another floor; the plan summary carries it; rooms in the setback come back as problems on every floor, basements included (owner, 16 Dec)',a.s1&&a.s1.area_m2===9600&&a.s1.setback_mm===null&&/do not choose one/.test(a.s1.note)&&a.s2.setback_mm===3000&&a.s2.buildable&&a.sys&&/L1: room "Edge".*setback/.test(a.iss)&&/L3: room "Edge".*setback/.test(a.iss)&&/B1: room "Carpark".*setback/.test(a.iss),{s1:a.s1&&a.s1.area_m2,s2:a.s2&&a.s2.setback_mm,sys:a.sys,iss:a.iss.slice(0,300)});
  const rt=await ev(pg,()=>{const o=window.__osp,F=(name,extra)=>Object.assign({name,kind:'drawing',text:'',images:['data:image/jpeg;base64,AAA']},extra||{});
    return{plain:o.aiRoute('build a 6 storey office inside the red plot',[F('map.png')]),owner:o.aiRoute('Build me a building similar to the new CMPB building of Singapore bounded by this plot of land in red',[F('map.png')]),
      placed:o.aiRoute('build a 6 storey office',[F('map.png',{kind:'site',placed:true})]),drawing:o.aiRoute('build this floor plan, 3 storeys',[F('plan.png')]),said:o.aiRoute('build a 6 storey office inside the red plot',[F('plan.png',{notSite:true})])}});
  add(R,'s-site-route','routing: "build a 6 storey office inside the red plot" and the owner\'s sentence take the picture as a site (not import_drawing); the owner\'s is still a look-alike build; a floor plan drawing still imports',rt.plain.sites.length===1&&!rt.plain.importNow&&!rt.plain.ref&&rt.owner.sites.length===1&&!rt.owner.importNow&&rt.owner.ref&&rt.placed.sites.length===1&&!rt.placed.importNow&&rt.drawing.importNow&&!rt.drawing.sites.length&&rt.said.importNow,rt);
  const nm=await ev(pg,()=>{const o=window.__osp;return[o.aiRefName('Build me a building similar to the new CMPB building of Singapore bounded by this plot of land in red'),o.aiRefName('a tower like Capital Tower within this site'),o.aiRefName('identical to the Esplanade using the attached map'),o.aiRefName('similar to Marina Bay Sands.')]});
  add(R,'s-site-refname','the building name searched for photos stops at "bounded", "within", "using" and the like: "new CMPB building of Singapore"',nm[0]==='new CMPB building of Singapore'&&nm[1]==='Capital Tower'&&nm[2]==='Esplanade'&&nm[3]==='Marina Bay Sands',nm);
  return R}},
  /* 5. the AI panel's Attach: a map is asked about, confirmed in the site dialog, and goes as a SITE chip; sending before it is placed opens the dialog */
{id:'s-site-attach',open:{sample:false},timeout:90000,
 run:async(pg)=>{await ev(pg,()=>(document.querySelector('#ai-dot')||document.querySelector('#b-ai')).click());await pg.waitForTimeout(500);await pg.setInputFiles('#ai-file',FX('B-map-red-rectangle-noscale.png'));
  await pg.waitForSelector('#sp-ask:not([hidden])',{timeout:10000});const q=await ev(pg,()=>document.querySelector('#sp-ask').textContent);await pg.click('[data-spa=yes]');await pg.waitForSelector('#sp-modal:not([hidden])');
  const chip0=await ev(pg,()=>(document.querySelector('#ai-files')||{}).textContent||'');await pg.click('[data-sp=x]');await pg.waitForTimeout(150);
  await pg.fill('#ai-in','build a 6 storey office inside the red plot');await pg.click('#ai-send');await pg.waitForTimeout(300);const reopened=await ev(pg,()=>!document.querySelector('#sp-modal').hidden);
  await pg.fill('#sp-area','9600');await pg.click('[data-sp=setarea]');await ev(pg,()=>{const o=window.__osp;o.aiChatStub&&0;});
  /* placing resumes the send; with no AI connected the send stops at the connection, which is fine here */
  await pg.click('[data-sp=place]');await pg.waitForTimeout(600);const r=await ev(pg,()=>{const o=window.__osp,B=o.siteBnd();return{B:B&&Math.round(Math.abs(o.polyArea(B.pts))/1e6),chip:(document.querySelector('#ai-files')||{}).textContent||'',log:(document.querySelector('#ai-log')||{}).textContent||''}});
  return{pass:/Is this a site plan\?/.test(q)&&/SITE/.test(chip0)&&reopened&&r.B===9600&&pg.pe.length===0,detail:{q:q.slice(0,80),chip0,reopened,r:Object.assign(r,{log:r.log.slice(0,160)}),pe:pg.pe.slice(0,3)}}}},
  /* 6. an emulated phone: the dialog fits the screen, corners can be dragged with a finger, Place works */
{id:'s-site-phone',open:{phone:true,sample:false},timeout:90000,
 run:async(pg)=>{const r0=await ev(pg,()=>{/* the Underlay panel's file box is inside a sheet on a phone: the test sets the file straight onto it, as the browser does when a file is picked */return!!document.querySelector('#f-under')});
  await importSite(pg,'B-map-red-rectangle-noscale.png');
  const lay=await ev(pg,()=>{const m=document.querySelector('#sp-modal .keys-card').getBoundingClientRect(),s=document.querySelector('#sp-stage').getBoundingClientRect(),d=document.querySelector('#sp-side').getBoundingClientRect();return{vw:innerWidth,vh:innerHeight,card:[m.left,m.top,m.width,m.height],stage:[s.width,s.height],side:[d.top,d.height],over:document.documentElement.scrollWidth>innerWidth}});
  /* drag corner B 20 px to the right with a touch-sized pointer */
  const P=await ev(pg,()=>window.__osp.SP().pts.map(p=>p.slice()));const b0=await stagePt(pg,P[1][0],P[1][1]);
  await pg.touchscreen.tap(b0[0],b0[1]).catch(()=>{});await pg.mouse.move(b0[0],b0[1]);await pg.mouse.down();await pg.mouse.move(b0[0]+10,b0[1],{steps:3});await pg.mouse.move(b0[0]+20,b0[1],{steps:3});await pg.mouse.up();await pg.waitForTimeout(100);
  const P2=await ev(pg,()=>window.__osp.SP().pts.map(p=>p.slice()));const k=await ev(pg,()=>{const s=document.querySelector('#sp-stage svg');return s.getScreenCTM().a});
  await pg.fill('#sp-area','9600');await pg.tap('[data-sp=setarea]');await pg.waitForTimeout(100);await pg.locator('[data-sp=place]').scrollIntoViewIfNeeded();await pg.tap('[data-sp=place]');await pg.waitForTimeout(500);
  const B=await ev(pg,()=>{const B=window.__osp.siteBnd();return B&&B.pts.length});
  if(process.env.SB_SITE_SHOTS)await pg.screenshot({path:process.env.SB_SITE_SHOTS+'/phone-placed.png'}).catch(()=>{});
  const moved=(P2[1][0]-P[1][0])*k;
  return{pass:r0&&lay.card[2]<=lay.vw+1&&lay.stage[1]>150&&lay.side[1]>100&&!lay.over&&moved>12&&moved<28&&B===4&&pg.pe.length===0,detail:{lay,moved,B,pe:pg.pe.slice(0,3)}}}}
];
