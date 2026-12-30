/* smoke checks: faults of the drawing tools found on 30 Dec 2026 (Push/Pull, Move, Rotate, corners, arrows, Eraser, roads, paving). A real mouse and real keys, in SketchUp keys and StoreyBook keys, with Undo and Redo after each. No AI and no network. Each fails on the code before. FIX_SHOTS=<folder> keeps pictures */
import fs from 'node:fs';import {ev} from './_lib.mjs';
const shot=async(pg,n)=>{const SHOT=process.env.FIX_SHOTS;if(SHOT){fs.mkdirSync(SHOT,{recursive:true});await pg.screenshot({path:`${SHOT}/${n}.png`})}};
const w=(pg,ms)=>pg.waitForTimeout(ms),DESK={sample:false,viewport:{width:1600,height:950}};
/* each check runs twice, once in each set of keys */
const T=(id,name,fn)=>({id,name,open:DESK,timeout:300000,run:async pg=>{const d={su:{},sb:{}},all=[];let r;try{for(const su of[true,false])all.push(...(await fn(pg,su?d.su:d.sb,su)).map((v,i)=>[su?'su':'sb',i,!!v]));d.errs=pg.errs.slice(0,3);d.failed=all.filter(x=>!x[2]).map(x=>x[0]+x[1]).join(' ');r={pass:!d.failed&&!pg.errs.length,detail:d}}catch(e){d.err=String(e&&e.stack||e).slice(0,500);r={pass:false,detail:d}}return r}});
/* an empty plan, 26 m across, with 0,0 a little in from the top left */
const fresh=async(pg,su,objs=[])=>{await ev(pg,([su,objs])=>{const o=window.__osp;if(o.is3D())o.set3D(false);o.newTab(o.blankPlan());o.P().suKeys=su;o.setTool('select');if(objs.length)o.addObjs(objs);o.setSel([]);document.querySelectorAll('.keys-modal').forEach(m=>m.hidden=true);if(document.activeElement)document.activeElement.blur();const r=document.querySelector('#plan').getBoundingClientRect(),V=o.V;V.k=r.width/26000;V.x=-7000;V.y=-1800;o.zoomAt(1,1,1);o.render();o.toastOff()},[su,objs]);await w(pg,200)};
const at=(pg,x,y)=>ev(pg,([x,y])=>{const V=window.__osp.view(),r=document.querySelector('#plan').getBoundingClientRect();return[r.left+(x-V.x)*V.k,r.top+(y-V.y)*V.k]},[x,y]);
const move=async(pg,x,y,steps=5)=>{const p=await at(pg,x,y);await pg.mouse.move(p[0],p[1],{steps});await w(pg,30)};
const tap=async(pg,x,y)=>{await move(pg,x,y);await pg.mouse.down();await pg.mouse.up();await w(pg,330)};
/* a slow hand: many small steps, each drawn */
const drag=async(pg,a,b)=>{const p=await at(pg,...a),q=await at(pg,...b);await pg.mouse.move(p[0],p[1]);await pg.mouse.down();for(let i=1;i<=24;i++){await pg.mouse.move(p[0]+(q[0]-p[0])*i/24,p[1]+(q[1]-p[1])*i/24);await w(pg,14)}await pg.mouse.up();await w(pg,330)};
const type=async(pg,s)=>{for(const c of s)await pg.keyboard.press(c===' '?'Space':c);await pg.keyboard.press('Enter');await w(pg,120)};
const tool=(pg,t)=>ev(pg,t=>window.__osp.setTool(t),t);
const st=pg=>ev(pg,()=>{const o=window.__osp,t=document.querySelector('#toast');return{tool:o.tool(),past:o.past(),is3D:o.is3D(),n:o.S().objs.length,toast:t&&!t.hidden?t.innerText:''}});
const objs=pg=>ev(pg,()=>JSON.parse(JSON.stringify(window.__osp.S().objs)));
/* Undo takes the plan back to what it was in that many steps, and Redo puts it on again */
const back=async(pg,a,n=1)=>{const b=JSON.stringify(await objs(pg));for(let i=0;i<n;i++){await pg.keyboard.press('Control+z');await w(pg,80)}const u=JSON.stringify(await objs(pg))===JSON.stringify(a);for(let i=0;i<n;i++){await pg.keyboard.press('Control+y');await w(pg,80)}return u&&JSON.stringify(await objs(pg))===b};
const SOFA=(id,x,y,o={})=>Object.assign({id,t:'item',name:'Sofa',code:'SF',cat:'Seating',shape:'rect',x,y,w:2000,d:900,h:800,r:0,a:0,seats:0,cf:0,cb:0,gid:null},o),
  WALL=(id,pts,o={})=>Object.assign({id,t:'wall',pts,th:100,closed:false,gid:null},o),
  DOOR=(id,x,y)=>({id,t:'item',name:'Door',code:'D1',cat:'Door',shape:'door',x,y,w:900,d:100,h:2100,r:0,a:0,seats:0,cf:0,cb:0,gid:null}),
  WIN=(id,x,y)=>({id,t:'item',name:'Window',code:'W1',cat:'Window',shape:'window',x,y,w:1200,d:100,h:1200,r:0,a:0,seats:0,cf:0,cb:0,gid:null});
const one=(L,id)=>L.find(o=>o.id===id);
export const checks=[
T('s-fix-pushunits','Push/Pull on the plan reads the unit of a typed height, by the keys and in its small box; Ctrl+Z then takes the height back and M starts Move',async(pg,d,su)=>{
  await fresh(pg,su,[SOFA('a',2000,2000)]);const a=await objs(pg);d.h=[];await tool(pg,'su-push');await tap(pg,2000,2000);
  for(const v of['3m','80cm','1.2m','900mm','900']){await type(pg,v);d.h.push(one(await objs(pg),'a').h)}await shot(pg,'push-'+su);
  d.ok=await back(pg,a);await pg.keyboard.press('Control+z');await w(pg,100);d.undo=one(await objs(pg),'a').h;d.chip=await ev(pg,()=>document.querySelector('#su-chip').hidden);
  if(su){await pg.keyboard.press('m');await w(pg,80)}d.tool=(await st(pg)).tool;
  /* by hand in the small box */await tool(pg,'su-push');await tap(pg,2000,2000);await pg.fill('#su-chip input','3m');await pg.click('#su-chip .primary');await w(pg,120);d.box=one(await objs(pg),'a').h;await pg.keyboard.press('Escape');
  return[d.h.join()==='3000,800,1200,900,900',d.ok,d.undo===800,d.chip,d.tool===(su?'su-move':'su-push'),d.box===3000]}),
T('s-fix-corner','A corner dragged slowly lands where the pointer is: a room, a many-sided room, a drawn wall, and a closed wall with the room that follows it. It still meets another object',async(pg,d,su)=>{
  const R=pts=>({id:'r',t:'room',name:'Hall',pts,gid:null}),sq=[[0,0],[6000,0],[6000,5000],[0,5000]];const go=async(L,id,i,to)=>{await fresh(pg,su,JSON.parse(JSON.stringify(L)));const a=await objs(pg),p=one(a,id).pts[i];await ev(pg,id=>window.__osp.setSel([id]),id);await w(pg,60);await drag(pg,p,to);const q=one(await objs(pg),id).pts[i];return[q.join(),await back(pg,a)]};
  d.r=[];for(const to of[[6500,5500],[5000,4000],[6300,5200]]){const q=await go([R(sq)],'r',2,to);d.r.push(q[0]===to.join()&&q[1]||q)}
  {const q=await go([R([[0,0],[6000,0],[6000,2000],[4000,2000],[4000,5000],[0,5000]])],'r',2,[7000,3000]);d.r.push(q[0]==='7000,3000'&&q[1]||q)}
  for(const to of[[4000,0],[2500,2000]]){const q=await go([WALL('w',[[0,0],[3000,0]])],'w',1,to);d.r.push(q[0]===to.join()&&q[1]||q)}
  /* a room that follows a closed wall */{const q=await go([WALL('w',sq,{closed:true}),Object.assign(R([[50,50],[5950,50],[5950,4950],[50,4950]]),{link:'w'})],'w',2,[6500,5500]);d.r.push(q[0]==='6500,5500'&&q[1]||q)}
  /* another wall's end is still caught */{const q=await go([R(sq),WALL('z',[[7030,6040],[9000,6040]])],'r',2,[7000,6000]);d.r.push(q[0]==='7030,6040'&&q[1]||q)}
  return d.r.map(x=>x===true)}),
T('s-fix-arrows','An arrow key pressed with a wall in hand does not move the wall drawn before it',async(pg,d,su)=>{
  await fresh(pg,su);await tool(pg,'poly');await tap(pg,0,0);await tap(pg,4000,0);await pg.keyboard.press('Enter');await w(pg,100);const a=await objs(pg),p0=(await st(pg)).past;await tap(pg,0,2000);await move(pg,2000,2000);for(const k of['ArrowRight','ArrowRight','ArrowDown'])await pg.keyboard.press(k);await tap(pg,4000,2000);await pg.keyboard.press('Enter');await w(pg,100);
  const b=await objs(pg);d.w=b.map(o=>o.pts.map(p=>p.join()).join(' '));d.steps=(await st(pg)).past-p0;d.ok=await back(pg,a);
  /* with nothing in hand they still nudge */await tool(pg,'select');await ev(pg,()=>window.__osp.setSel([window.__osp.S().objs[0].id]));await pg.keyboard.press('ArrowRight');d.nudge=(await objs(pg))[0].pts[0][0];
  return[d.w[0]==='0,0 4000,0',d.w[1]==='0,2000 4000,2000',d.steps===1,d.ok,d.nudge>0]}),
T('s-fix-turnway','A typed angle turns the way the pointer is turning, during the turn and straight after it, for a copy too; the box shows it without a sign, and a minus turns it the other way',async(pg,d,su)=>{
  const go=async(y,v,o={})=>{await fresh(pg,su,[SOFA('a',2000,2000)]);const a=await objs(pg);await ev(pg,()=>window.__osp.setSel(['a']));await tool(pg,'su-rotate');await tap(pg,2000,2000);await tap(pg,4000,2000);if(o.copy)await pg.keyboard.press('Control');await move(pg,3800,2000+y);const box=await ev(pg,()=>(document.querySelector('#vcb .v')||{}).textContent);if(o.after)await tap(pg,3800,2000+y);await type(pg,v);const L=await objs(pg);return{r:L.map(q=>((q.r||0)%360+360)%360).join(),box,ok:await back(pg,a)}};
  d.anti=await go(-1000,'30');d.clock=await go(1000,'30');d.minus=await go(-1000,'-30');d.after=await go(-1000,'45',{after:true});d.copy=await go(-1000,'30',{copy:true});
  return[d.anti.r==='330',d.clock.r==='30',d.minus.r==='30',d.after.r==='315',d.copy.r==='0,330',!su||/^\d/.test(d.anti.box)&&/°/.test(d.anti.box),[d.anti,d.clock,d.minus,d.after,d.copy].every(x=>x.ok)]}),
T('s-fix-missdigits','A number typed just after a measuring tool missed or refused a click does not open 3D or the Building view; a few seconds later, and with a tool only just picked, 3 opens 3D as it always did',async(pg,d,su)=>{
  await fresh(pg,su,[WALL('w',[[0,0],[4000,0]],{bulge:[800]})]);await tool(pg,'su-offset');await tap(pg,2000,await ev(pg,()=>{const b=window.__osp.S().objs[0].bulge[0];return -b}));d.a=await st(pg);await tap(pg,2000,3000);await type(pg,'300');d.b=await st(pg);await tool(pg,'su-move');await tap(pg,2000,5000);await type(pg,'1000');d.c=await st(pg);d.bld=await ev(pg,()=>window.__osp.bldView&&!!window.__osp.bldView());
  await tool(pg,'su-push');await pg.keyboard.press('3');await w(pg,600);d.d=(await st(pg)).is3D;await pg.keyboard.press('2');await w(pg,300);await tool(pg,'su-move');await tap(pg,2000,5000);await w(pg,4200);await pg.keyboard.press('3');await w(pg,600);d.e=(await st(pg)).is3D;await pg.keyboard.press('2');await w(pg,300);
  return[!d.b.is3D&&/Nothing to apply/.test(d.b.toast),!d.c.is3D&&!d.bld&&d.c.tool==='su-move',d.d,d.e]}),
T('s-fix-wallopenings','Erasing or deleting a wall takes its doors and windows and says so; one that also sits on a room or a wall that stays, stays, and so does everything when a room goes',async(pg,d,su)=>{
  const L=[WALL('w',[[0,0],[6000,0]]),DOOR('d',1500,0),WIN('n',4000,0)],ids=async()=>(await objs(pg)).map(o=>o.id).sort().join('');
  await fresh(pg,su,L);const a=await objs(pg);if(su)await pg.keyboard.press('e');else await tool(pg,'su-erase');await tap(pg,2800,0);d.e=[await ids(),(await st(pg)).toast];d.u1=await back(pg,a);
  await fresh(pg,su,L);const b=await objs(pg);await ev(pg,()=>window.__osp.setSel(['w']));await pg.keyboard.press('Delete');await w(pg,100);d.d=[await ids(),(await st(pg)).toast];d.u2=await back(pg,b);
  const R={id:'r',t:'room',name:'Hall',pts:[[0,0],[6000,0],[6000,4000],[0,4000]],gid:null};await fresh(pg,su,L.concat(R));await ev(pg,()=>window.__osp.setSel(['w']));await pg.keyboard.press('Delete');await w(pg,100);d.room=[await ids(),(await st(pg)).toast];
  await fresh(pg,su,[L[1],L[2],R]);await ev(pg,()=>window.__osp.setSel(['r']));await pg.keyboard.press('Delete');await w(pg,100);d.r=await ids();
  await fresh(pg,su,L.concat(WALL('v',[[0,0],[2500,0]])));await ev(pg,()=>window.__osp.setSel(['w']));await pg.keyboard.press('Delete');await w(pg,100);d.v=await ids();
  return[d.e[0]===''&&/Erased, with 1 door and 1 window/.test(d.e[1]),d.u1,d.d[0]===''&&/Deleted, with 1 door and 1 window/.test(d.d[1]),d.u2,d.room[0]==='dnr'&&/^Deleted$/.test(d.room[1].trim()),d.r==='dn',d.v==='dv']}),
T('s-fix-roadends','A road drawn by hand ends flat on the plan where it was clicked, as in 3D; an end that lies on another road is rounded off, so the corner has no notch',async(pg,d,su)=>{
  await fresh(pg,su);await tool(pg,'road');await tap(pg,1000,3000);await tap(pg,8000,3000);await pg.keyboard.press('Enter');await w(pg,150);const hit=(x,y)=>at(pg,x,y).then(p=>ev(pg,([x,y])=>{const e=document.elementFromPoint(x,y);return!!(e&&e.closest('.road'))},p));
  await tool(pg,'select');d.one=[await hit(4000,3000),await hit(-500,3000),await hit(9500,3000),await hit(7800,3000)];const a=await objs(pg);await tool(pg,'road');await tap(pg,8000,3000);await tap(pg,8000,9000);await pg.keyboard.press('Enter');await w(pg,150);await tool(pg,'select');d.ok=await back(pg,a);await shot(pg,'road-'+su);
  /* the outer corner of the two: rounded, and the free ends flat */d.two=[await hit(9800,1700),await hit(8000,10500),await hit(-500,3000),await hit(8000,8800)];d.n=await ev(pg,()=>document.querySelectorAll('#plan path.road').length);
  return[d.one.join()==='true,false,false,true',d.ok,d.two.join()==='true,false,false,true']}),
T('s-fix-pavedtyped','Paving typed as a width and depth straight after the first click goes right and down, as a typed room does; with the pointer moved left and up it goes there',async(pg,d,su)=>{
  d.r=[];for(const[x,y]of[[2000,1000],[9500,0],[-1000,3000],[3333,2777]]){await fresh(pg,su);await tool(pg,'paved');const p=await at(pg,x,y);await pg.mouse.move(p[0]-.6,p[1]-.6);await pg.mouse.down();await pg.mouse.up();await w(pg,100);const c=await ev(pg,()=>window.__osp.polyPts()[0].slice());await type(pg,'3000,2000');const q=(await objs(pg))[0];d.r.push([c.join(),q&&[Math.min(...q.pts.map(v=>v[0])),Math.min(...q.pts.map(v=>v[1])),Math.max(...q.pts.map(v=>v[0])),Math.max(...q.pts.map(v=>v[1]))].join(),[c[0],c[1],c[0]+3000,c[1]+2000].join()])}d.ok=await back(pg,[]);
  await fresh(pg,su);await tool(pg,'paved');await tap(pg,8000,4000);await move(pg,6000,3000);await type(pg,'3000,2000');d.left=(await objs(pg))[0].pts.map(v=>v[0]).sort((a,b)=>a-b)[0];
  return[...d.r.map(x=>x[1]===x[2]),d.ok,d.left===5000]}),
T('s-fix-liftheight','Push/Pull on a lift or a stair says that it runs from floor to floor and changes nothing',async(pg,d,su)=>{
  await fresh(pg,su,[SOFA('l',2000,2000,{name:'Lift',code:'LF',cat:'Core',shape:'lift',w:2000,d:2000,h:0})]);const a=await objs(pg),p=(await st(pg)).past;await tool(pg,'su-push');await tap(pg,2000,2000);d.a=await st(pg);await type(pg,'900');d.b=await st(pg);d.same=JSON.stringify(await objs(pg))===JSON.stringify(a);
  return[/floor to floor/.test(d.a.toast),d.same,d.b.past===p,!d.b.is3D]}),
T('s-fix-copyontop','Ctrl+Move and Ctrl+Rotate with no movement, or 0 typed, leave no unseen second copy and no empty step, and say so; a real copy still works',async(pg,d,su)=>{
  const go=async(t,f)=>{await fresh(pg,su,[SOFA('a',2000,2000)]);await ev(pg,()=>window.__osp.setSel(['a']));const p=(await st(pg)).past;await tool(pg,t);await tap(pg,2000,2000);if(t==='su-rotate')await tap(pg,4000,2000);await pg.keyboard.press('Control');await f();await w(pg,100);const s=await st(pg);return[s.n,s.past-p,s.toast]};
  d.m=await go('su-move',()=>tap(pg,2000,2000));d.z=await go('su-move',async()=>{await move(pg,5000,2000);await type(pg,'0')});d.r=await go('su-rotate',()=>tap(pg,4000,2000));d.y=await go('su-move',async()=>{await tap(pg,5000,2000);await type(pg,'0')});d.c=await go('su-move',async()=>{await move(pg,5000,2000);await type(pg,'3000')});d.ok=await back(pg,(await objs(pg)).slice(0,1));
  return[d.m[0]===1&&d.m[1]===0&&/no copy/.test(d.m[2]),d.z[0]===1&&d.z[1]===0,d.r[0]===1&&d.r[1]===0,d.y[0]===2,d.c[0]===2&&d.c[1]===1,d.ok]})
];
