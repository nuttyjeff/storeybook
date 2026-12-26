/* smoke checks: faults of the 3D view and the site found on 26 Dec 2026. No AI and no network. Each fails on the code before. MEND_SHOTS=<folder> keeps pictures */
import fs from 'node:fs';import {ev} from './_lib.mjs';
const SHOT=process.env.MEND_SHOTS,shot=async(pg,n)=>{if(SHOT){fs.mkdirSync(SHOT,{recursive:true});await pg.screenshot({path:`${SHOT}/${n}.png`})}};
const w=(pg,ms)=>pg.waitForTimeout(ms),DESK={sample:false,viewport:{width:1440,height:900}};
const T=(id,name,fn,open)=>({id,name,open:open||DESK,timeout:120000,run:async pg=>{const d={};let r;try{const ok=await fn(pg,d);d.errs=pg.errs.slice(0,3);d.ok=ok;r={pass:ok.every(Boolean)&&!pg.errs.length,detail:d}}catch(e){d.err=String(e&&e.stack||e).slice(0,500);r={pass:false,detail:d}}return r}});
/* a plan of n floors, each its own, each one room with its name and what `fit` adds */
const plan=(pg,o={})=>ev(pg,o=>{const _=window.__osp,p=_.blankPlan(),room=(id,name,x,y,W,D,q)=>Object.assign({id,t:'room',name,pts:[[x,y],[x+W,y],[x+W,y+D],[x,y+D]],gid:null},q);
  const L=(o.names||['Ground hall','Upper room']).map((n,i)=>({id:'f'+(i+1),name:'',kind:'L',unique:true,base:[room('r'+(i+1),n,0,0,12000,9000)],fit:[],names:{}}));
  p.name=o.name||'Mend';p.bld=Object.assign({},p.bld||{},{levels:L,typical:[],cores:o.cores||[],active:'f1',ceiling:2800,void:800,slab:250,parapet:1000},o.bld||{});p.objs=JSON.parse(JSON.stringify(L[0].base)).concat(o.objs||[],o.cores||[]);if(o.site)p.site=o.site;_.newTab(p);if(o.objs)_.mendDraw()},o);
const it=(id,x,y,q)=>Object.assign({id,t:'item',name:id,cat:'Furniture',shape:'table',x,y,w:1200,d:600,h:750,r:0,a:0,seats:0,cf:0,cb:0,nests:false,rate:null,pts:null,gid:null,label:''},q);
const view=async(pg,v)=>{await ev(pg,v=>window.__osp.setView(v),v);if(v!=='2d')await pg.waitForFunction(()=>window.__osp.is3D()&&window.__osp.T3()&&window.__osp.T3().group.children.length>1,null,{timeout:30000});await w(pg,500)};
/* where a thing drawn in 3D is, m: its foot; and where a point is on the screen */
const foot=(pg,id)=>ev(pg,id=>{const T=window.__osp.T3();T.group.updateMatrixWorld(true);const g=T.group.children.find(c=>c.userData.id===id);if(!g)return null;const b=new T.THREE.Box3().setFromObject(g);return{x:+((b.min.x+b.max.x)/2).toFixed(3),y:+b.min.y.toFixed(3),z:+((b.min.z+b.max.z)/2).toFixed(3)}},id);
const at3=(pg,p)=>ev(pg,p=>{const T=window.__osp.T3(),r=T.renderer.domElement.getBoundingClientRect(),v=new T.THREE.Vector3(...p).project(T.camera);return[r.left+(v.x+1)/2*r.width,r.top+(1-v.y)/2*r.height]},p);
const near=(a,b,t=0.02)=>a!=null&&Math.abs(a-b)<=t;
export const checks=[
T('s-mend-3d-again','3D shows what is open now: after the Building view, after another floor and after a walk',async(pg,d)=>{
  await plan(pg);await view(pg,'3d');
  /* one after the other, with no pause: the checks that run in the quiet moments mark the plan as changed, and then a new scene was made by chance */
  Object.assign(d,await ev(pg,()=>{const o=window.__osp,G=()=>o.T3().group.children,see=()=>[[...new Set(G().map(c=>c.userData.id).filter(i=>/^r\d/.test(i)))].join(),G().length].join(' '),go=(...v)=>v.forEach(x=>o.setView(x)),high=()=>{let y=0;G().forEach(c=>{const v=new (o.T3().THREE.Box3)().setFromObject(c).max.y;if(v<50&&v>y)y=v});return Math.round(y*100)/100},d={};
    go('2d','3d');o.build3D();d.first=see();d.top=high();go('2d','3d','bld');d.bld=see();go('2d','3d');d.back=see();
    o.switchFloor('f2');d.up=see();go('2d');o.switchFloor('f1');go('3d');d.down=see();
    /* a walk draws whole walls and a ceiling; 3D after it is the open view again */const P=o.P(),w0=P.wall3d;P.wall3d='half';o.build3D();d.half=high();go('2d','3d');o.walkStart({pos:[3000,3000],yaw:0});d.walk=[o.WALK.on,high()];go('2d','3d');d.after=high();P.wall3d=w0;return d}));
  return[/^r1 /.test(d.first),d.bld!==d.first,d.back===d.first,/^r2 /.test(d.up),d.down===d.first,d.walk[0],d.walk[1]>d.half,d.after===d.half]}),
T('s-mend-raised','Furniture stands on a raised floor in 3D and follows it while dragged; a socket and a column do not lift',async(pg,d)=>{
  await plan(pg,{objs:[{id:'st',t:'room',name:'Stage',pts:[[12000,0],[20000,0],[20000,9000],[12000,9000]],raise:600,gid:null},it('on',15000,4500),it('z',18000,4500,{z:900}),it('off',4000,4500),it('col',18500,7500,{shape:'col',cat:'Column',w:400,d:400,h:0})]});
  await view(pg,'3d');for(const i of['on','z','off','col'])d[i]=(await foot(pg,i)||{}).y;await shot(pg,'raised');
  await ev(pg,()=>window.__osp.selectIds(['off']));await w(pg,150);const a=await at3(pg,[4,0.72,4.5]),b=await at3(pg,[14,0.72,2.5]);await pg.mouse.move(...a);await pg.mouse.down();for(let i=1;i<=8;i++){await pg.mouse.move(a[0]+(b[0]-a[0])*i/8,a[1]+(b[1]-a[1])*i/8);await w(pg,20)}
  await w(pg,200);d.held=await foot(pg,'off');await pg.mouse.up();await w(pg,500);d.dropped=await foot(pg,'off');
  return[near(d.on,0.6),near(d.z,1.5),near(d.off,0),near(d.col,0,0.06),d.held.x>12.3,near(d.held.y,0.6),near(d.dropped.y,0.6)]}),
T('s-mend-cutgone','Cut at a floor that has gone, or belongs to another plan: the whole building shows',async(pg,d)=>{
  await plan(pg);await view(pg,'bld');const n=()=>ev(pg,()=>window.__osp.T3().group.children.length);d.all=await n();await ev(pg,()=>{const o=window.__osp;o.BV().cut='not-here';o.build3D()});await w(pg,300);d.cut=await n();d.bv=await ev(pg,()=>window.__osp.BV().cut);return[d.all>4,d.cut===d.all,!d.bv]}),
T('s-mend-tile','A tiled roof over a building with a long curved side is built in under a second, with no gap in it',async(pg,d)=>{
  const ring=[];for(let i=0;i<=60;i++){const t=i/60*Math.PI*1.7;ring.push([30000+30000*Math.cos(t),30000+30000*Math.sin(t)])}for(let i=60;i>=0;i--){const t=i/60*Math.PI*1.7;ring.push([30000+16000*Math.cos(t),30000+16000*Math.sin(t)])}
  await plan(pg,{names:['A'],bld:{roof:'tile'}});await ev(pg,r=>{const o=window.__osp;o.byId('r1').pts=r;o.mendDraw()},ring);await view(pg,'bld');
  Object.assign(d,await ev(pg,()=>{const o=window.__osp,t0=performance.now();o.build3D();const ms=Math.round(performance.now()-t0);let n=0,open=0;o.T3().group.traverse(m=>{if(!m.userData.roofPitched)return;const p=m.geometry.attributes.position.array;n+=p.length/9;
    /* each side inside the roof belongs to two facets; the outline alone to one */const E={},k=i=>[p[i],p[i+1],p[i+2]].map(v=>Math.round(v*1e3)).join();for(let i=0;i<p.length;i+=9)[[0,3],[3,6],[6,0]].forEach(([a,b])=>{const u=[k(i+a),k(i+b)].sort().join('|');E[u]=(E[u]||0)+1});open=Object.keys(E).filter(u=>E[u]===1&&u.split('|').some(q=>+q.split(',')[1]>Math.min(...Object.keys(E).slice(0,400).map(z=>+z.split(',')[1]))+300)).length});return{ms,n,open}}));await shot(pg,'tile');
  return[d.n>2000,d.n<=60000,d.ms<2500,d.open===0]}),
T('s-mend-pitchwalk','A stair does not lead out onto a pitched roof, and still does onto a flat one',async(pg,d)=>{
  const st=[it('st',9000,5000,{name:'Stair',cat:'Core',shape:'stair',bldCore:true,w:3000,d:6000,h:0,from:null,to:null})];await plan(pg,{cores:st,bld:{roof:'tile'}});d.tile=await ev(pg,()=>window.__osp.mendUp());await plan(pg,{cores:st,bld:{roof:'flat'}});d.flat=await ev(pg,()=>window.__osp.mendUp());return[d.tile===false,d.flat===true]}),
T('s-mend-site','A curved road keeps its curve on the site plan sheet and its dashes in 3D; a curved fence has a post every 2.5 m',async(pg,d)=>{
  const pts=[[-20000,15000],[0,35000],[20000,15000],[40000,35000]],site=(q)=>Object.assign({t:'wall',pts,spline:1,closed:false,gid:null},q);await plan(pg,{objs:[site({id:'rd',site:'road',th:6000}),site({id:'fe',site:'fence',th:150,h:2400,pts:pts.map(p=>[p[0],p[1]+12000])})]});
  const S=await ev(pg,()=>{const o=window.__osp,q=o.mendSheet().q;return{q,path:o.wallPath?o.wallPath('rd'):null}});d.sheet=S.q.length;/* the farthest the drawn corners reach from the straight line between the points given: a curve bulges past it */
  const far=(p)=>Math.min(...pts.slice(1).map((b,i)=>{const a=pts[i],dx=b[0]-a[0],dy=b[1]-a[1],t=Math.max(0,Math.min(1,((p[0]-a[0])*dx+(p[1]-a[1])*dy)/(dx*dx+dy*dy)));return Math.hypot(p[0]-a[0]-dx*t,p[1]-a[1]-dy*t)}));d.bulge=Math.round(Math.max(...S.q.filter(p=>p[1]<40000).map(far)));
  await view(pg,'3d');Object.assign(d,await ev(pg,()=>{let posts=0,dash=0;const at=new Set();window.__osp.T3().group.traverse(c=>{if(!c.isMesh||c.geometry.type!=='BoxGeometry')return;const g=c.geometry.parameters;if(Math.abs(g.width-.08)<1e-6&&Math.abs(g.height-2.4)<1e-6){posts++;at.add(c.position.x.toFixed(2)+','+c.position.z.toFixed(2))}if(Math.abs(g.depth-.12)<1e-6&&g.height<.01)dash+=g.width});return{posts,at:at.size,dash:Math.round(dash)}}));await shot(pg,'site');
  return[d.sheet>200,d.bulge>4500,d.posts>=28&&d.posts<=48,d.at===d.posts,d.dash>25&&d.dash<70]}),
T('s-mend-group3d','Dragging a group in 3D takes its wall and its room along, while dragging and after; one undo puts all back',async(pg,d)=>{
  await plan(pg,{objs:[Object.assign(it('t1',16000,4500),{gid:'g1'}),{id:'wa',t:'wall',pts:[[15000,2500],[18000,2500]],th:120,gid:'g1'}]});await view(pg,'3d');await ev(pg,()=>window.__osp.selectIds(['t1','wa']));await w(pg,150);
  const w0=await foot(pg,'wa'),a=await at3(pg,[16,0.72,4.5]),b=await at3(pg,[20,0.72,2.5]);await pg.mouse.move(...a);await pg.mouse.down();for(let i=1;i<=8;i++){await pg.mouse.move(a[0]+(b[0]-a[0])*i/8,a[1]+(b[1]-a[1])*i/8);await w(pg,20)}await w(pg,200);
  const g1=await foot(pg,'t1'),h=await foot(pg,'wa');d.held=[+(g1.x-16).toFixed(2),+(h.x-w0.x).toFixed(2)];await pg.mouse.up();await w(pg,400);const pos=()=>ev(pg,()=>{const o=window.__osp;return[o.byId('t1').x-16000,o.byId('wa').pts[0][0]-15000,o.byId('wa').pts[0][1]-2500,o.byId('t1').y-4500].map(Math.round)});d.end=await pos();
  await pg.keyboard.press('Control+z');await w(pg,200);d.undo=await pos();return[d.held[0]>1,near(d.held[0],d.held[1],0.06),d.end[0]>1000,Math.abs(d.end[0]-d.end[1])<=1,Math.abs(d.end[2]-d.end[3])<=1,d.undo.every(v=>v===0)]}),
T('s-mend-links','Link bridges follow Pull floors apart and Cut, and a link whose floor was deleted says so and can be moved to the first floor',async(pg,d)=>{
  await plan(pg,{name:'South',names:['A','B','C','D']});await plan(pg,{name:'North',names:['A','B','C','D'],site:{x:30000,y:0,r:0,links:[{to:'South',from:'L4',w:3000}]}});await ev(pg,()=>{const B=window.__osp.BV();B.campus=true;B.explode=false;B.cut=''});await view(pg,'bld');
  const link=()=>ev(pg,()=>{const T=window.__osp.T3(),r=[];T.group.updateMatrixWorld(true);T.group.traverse(m=>{if(m.isMesh&&m.material&&m.userData.link)r.push(+m.position.y.toFixed(2))});return r}),set=q=>ev(pg,q=>{const o=window.__osp;Object.assign(o.BV(),q);o.build3D()},q);
  d.whole=await link();await shot(pg,'link');await set({explode:true});d.apart=await link();await shot(pg,'link-apart');await set({explode:false,cut:'f2'});d.cut=await link();await set({cut:'f4'});d.top=await link();await set({cut:''});
  await ev(pg,()=>{const o=window.__osp,b=o.S().bld;b.levels=b.levels.slice(0,2);o.build3D();o.campusOpen?o.campusOpen():document.querySelector('#v3-campus-open,[data-campus]').click()});await w(pg,300);
  d.dlg=await ev(pg,()=>{const s=document.querySelector('#campus-body select[data-cf=from]');return{v:s.value,t:s.selectedOptions[0].textContent,row:s.closest('tr').textContent}});await shot(pg,'link-dialog');await pg.selectOption('#campus-body select[data-cf=from]','L1');await w(pg,200);d.moved=await ev(pg,()=>window.__osp.S().site.links[0].from);
  return[d.whole.length===1,near(d.apart[0]-d.whole[0],10.5,0.05),d.cut.length===0,d.top.length===1,d.dlg.v==='L4',/not here now/.test(d.dlg.t),/No floor L4/.test(d.dlg.row),d.moved==='L1']}),
T('s-mend-secundo','Undo takes back the section on or off and its flip',async(pg,d)=>{
  await plan(pg);await view(pg,'3d');await ev(pg,()=>{window.__osp.mendSec({on:false,axis:'x',pos:6000,flip:false,a:[6000,0],b:[6000,9000]});window.__osp.markDirty&&window.__osp.markDirty()});const g=()=>ev(pg,()=>{const s=window.__osp.S().section;return s?[!!s.on,!!s.flip]:null}),hit=q=>ev(pg,q=>document.querySelector(q).click(),q);
  await hit('#v3-sec');d.on=await g();await hit('#v3-secflip');d.flip=await g();await ev(pg,()=>window.__osp.undo());d.u1=await g();await ev(pg,()=>window.__osp.undo());d.u2=await g();return[d.on&&d.on[0],d.flip&&d.flip[1],d.u1&&d.u1[0]&&!d.u1[1],d.u2&&!d.u2[0]]})
];
