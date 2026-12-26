/* a big building for the speed checks: storeys (20) of 50 x 30 m, each with 24 rooms, doors, windows and columns from the typical floor, and its own desks, chairs,
   lights, sprinklers and heads, supply air with diffusers, cable tray and labels: 10,000 or more objects in all. Made in the page from the library's own items, so
   every object has the fields the app gives it. Then the times a person waits for: open, draw, pan, zoom, a click, a move, Undo, autosave, clash check, 3D, Building view */
export const MAKE=storeys=>{const o=window.__osp;o.newTab(o.blankPlan());const run=c=>{const r=o.aiRun(c);if(r&&r.err&&r.err.length)throw new Error('big plan: '+JSON.stringify(r.err.slice(0,3)))};
  const rooms=[['Corridor',0,14000,50000,2000]];for(let i=0;i<10;i++){rooms.push(['North '+(i+1),i*5000,0,5000,14000]);rooms.push(['South '+(i+1),i*5000,16000,5000,14000])}
  run(rooms.map(([name,x,y,w,h])=>({do:'room',name,x,y,w,h})));
  const lib=(c,x,y,r)=>{const i=o.devFromLib(c,x,y);if(!i)throw new Error('no library item '+c);i.r=r||0;return i};const A=(...a)=>o.addObjs(a.flat(),false);
  
  for(let i=0;i<10;i++)A(lib('DR900',i*5000+2500,14000),lib('DR900',i*5000+2500,16000));
  for(let i=0;i<10;i++)A(lib('WN1800',i*5000+1500,0),lib('WN1800',i*5000+3700,0),lib('WN1800',i*5000+1500,30000),lib('WN1800',i*5000+3700,30000));
  for(let i=0;i<=8;i++)for(const y of [200,29800])A(lib('C600',i*6000+300,y));
  const F=[];for(let i=0;i<10;i++)for(const y0 of [0,16000])for(let r=0;r<5;r++)for(let c=0;c<2;c++){const x=i*5000+1300+c*2300,y=y0+1500+r*2400;F.push(lib('WS1470',x,y),lib('CH-MTG',x,y+800))}
  for(let i=0;i<10;i++)for(const y of [3000,8000,19000,24000]){F.push(lib('SPRH',i*5000+1000,y),lib('SPRH',i*5000+4000,y))}
  const R=(k,a,b)=>F.push(o.svcNew([a,b],k));
  R('sa',[500,14500],[49500,14500]);R('spm',[500,15000],[49500,15000]);R('ct',[500,15600],[49500,15600]);
  for(let i=0;i<10;i++){R('sa',[i*5000+2500,14500],[i*5000+2500,3000]);R('sa',[i*5000+2500,14500],[i*5000+2500,26000]);R('spb',[i*5000+1000,15000],[i*5000+1000,2000]);R('spb',[i*5000+1000,15000],[i*5000+1000,27000]);F.push(lib('DIFS',i*5000+2500,3000),lib('DIFS',i*5000+2500,26000))}
  for(let i=0;i<10;i++)F.push({t:'text',x:i*5000+800,y:13000,text:'Zone '+(i+1),size:250,gid:null});
  F.forEach((x,i)=>{x.id='f'+i});A(F);
  const P=JSON.parse(o.planJSON()),L=P.bld.levels[0];const fit=L.fit;P.bld.levels=Array.from({length:storeys},(_,k)=>({id:'S'+k,kind:'L',unique:false,names:{},fit:fit.map(x=>Object.assign({},x,{id:'s'+k+x.id}))}));P.bld.active='S0';P.name='Big building';delete P.pid;
  P.objs=P.bld.typical.concat(P.bld.levels[0].fit);const n=P.bld.typical.length+P.bld.levels.reduce((a,l)=>a+l.fit.length,0);o.closeTab(o.curTab());return{n,floor:P.objs.length,txt:JSON.stringify(P)}};
/* every figure is the middle of a few tries, in ms */
export async function measure(pg,txt,{three=true}={}){const m={};
  const med=a=>+a.sort((x,y)=>x-y)[a.length>>1].toFixed(1);const w=ms=>pg.waitForTimeout(ms);
  m.open=await pg.evaluate(async t=>{const o=window.__osp,s=performance.now();o.openPlanText(t,'big.json');await new Promise(r=>requestAnimationFrame(()=>setTimeout(r,0)));return+(performance.now()-s).toFixed(1)},txt);await w(2500);
  Object.assign(m,await pg.evaluate(async()=>{const o=window.__osp,out={};const med=(n,f)=>{const a=[];for(let i=0;i<n;i++){const t=performance.now();f(i);document.body.offsetHeight;a.push(performance.now()-t)}a.sort((x,y)=>x-y);return+a[n>>1].toFixed(1)};
    const frame=()=>new Promise(r=>requestAnimationFrame(()=>setTimeout(r,0)));
    out.draw=med(5,()=>o.draw());
    const ids=o.S().objs.filter(x=>x.t==='item'&&x.code==='WS1470').map(x=>x.id);
    out.select=med(5,i=>{o.setSel([ids[i]]);o.draw()});
    out.clash2d=med(3,()=>o.computeClash());
    out.edit=med(5,i=>{o.addObjs([{id:'e'+i,t:'text',x:100,y:100,text:'a',size:250,gid:null}],false);o.draw()});
    out.undo=med(5,()=>{o.undo();o.draw()});out.redo=med(5,()=>{o.redo();o.draw()});
    out.svcFloor=med(3,()=>{o.svcClashFloor()});
    out.svcAll=(()=>{const t=performance.now();o.markDirty();o.svcClashAll();return+(performance.now()-t).toFixed(1)})();
    out.save=med(3,()=>{o.planJSON()});return out}));await w(1500);
  /* autosave: the longest the page stops for in the 4 s after an edit */
  m.autosaveStall=await pg.evaluate(async()=>{const o=window.__osp;o.addObjs([{id:'ez',t:'text',x:100,y:100,text:'z',size:250,gid:null}],false);let worst=0,last=performance.now();const t0=last;await new Promise(r=>setTimeout(r,120));last=performance.now();while(performance.now()-t0<4000){await new Promise(r=>setTimeout(r,0));const n=performance.now();worst=Math.max(worst,n-last);last=n}return+worst.toFixed(1)});
  /* pan with the middle button and zoom with the wheel: the slowest frames of a real gesture */
  const gest=async fn=>{await pg.evaluate(()=>{window.__fr=[];let l=performance.now();window.__frOn=true;const g=()=>{const n=performance.now();window.__fr.push(n-l);l=n;if(window.__frOn)requestAnimationFrame(g)};requestAnimationFrame(g)});await fn();return pg.evaluate(()=>{window.__frOn=false;const a=window.__fr.slice(2).sort((x,y)=>x-y);return+(a[Math.floor(a.length*0.9)]||0).toFixed(1)})};
  m.pan=await gest(async()=>{await pg.mouse.move(700,450);await pg.mouse.down({button:'middle'});for(let i=0;i<25;i++)await pg.mouse.move(700+i*8,450+i*4);await pg.mouse.up({button:'middle'})});
  m.zoom=await gest(async()=>{for(let i=0;i<16;i++){await pg.mouse.wheel(0,i<8?-120:120);await w(20)}});
  await pg.evaluate(()=>window.__osp.fit());await w(200);
  /* drag a desk */
  const p=await pg.evaluate(()=>{const o=window.__osp,V=o.V,r=document.querySelector('#plan').getBoundingClientRect();o.setSel([]);const d=o.S().objs.filter(x=>x.code==='WS1470').map(x=>[r.left+(x.x-V.x)*V.k,r.top+(x.y-V.y)*V.k]).filter(q=>q[0]>r.left+320&&q[0]<r.right-340&&q[1]>r.top+60&&q[1]<r.bottom-140);return d[d.length>>1]});
  if(p){await pg.mouse.click(p[0],p[1]);await w(300);/* the best of three drags: one drag's slowest frames are as much the machine's other work as the app's (the same build read 203 and 237 ms minutes apart on a shared machine, 23 Dec 2026); a build that is slow is slow all three times */const D=[];for(let n=0;n<3;n++){D.push(await gest(async()=>{await pg.mouse.move(p[0],p[1]);await pg.mouse.down();for(let i=0;i<20;i++)await pg.mouse.move(p[0]+i*2,p[1]+i);await pg.mouse.up()}));await w(300);await pg.keyboard.press('Control+z').catch(()=>{});await w(200)}m.drag=Math.min(...D);m.dragAll=D}
  m.floor=await pg.evaluate(async()=>{const o=window.__osp,t=performance.now();o.switchFloor('S5');await new Promise(r=>requestAnimationFrame(()=>setTimeout(r,0)));return+(performance.now()-t).toFixed(1)});
  if(three){const click=s=>pg.evaluate(async s=>{const t=performance.now();document.querySelector(s).click();while(!(window.__osp.T3()&&window.__osp.T3().renderer&&window.__osp.T3().group&&window.__osp.T3().group.children.length))await new Promise(r=>setTimeout(r,5));await new Promise(r=>requestAnimationFrame(()=>setTimeout(r,0)));return+(performance.now()-t).toFixed(1)},s);
    m.v3d=await click('#v3d');await w(1500);const re=()=>pg.evaluate(async()=>{const o=window.__osp,a=[];for(let i=0;i<3;i++){const t=performance.now();o.build3D();const T=o.T3();T.renderer.render(T.scene,T.camera);T.renderer.getContext().finish();a.push(performance.now()-t);await new Promise(r=>setTimeout(r,60))}return+a.sort((x,y)=>x-y)[1].toFixed(1)});m.v3dEdit=await re();m.v3dGeos=await pg.evaluate(()=>window.__osp.T3().renderer.info.memory.geometries);/* programs the graphics card has to compile again for a rebuild of the same scene */m.v3dRelinks=await pg.evaluate(()=>{const T=window.__osp.T3(),gl=T.renderer.getContext();let n=0;const f=gl.linkProgram;gl.linkProgram=function(p){n++;return f.call(gl,p)};window.__osp.build3D();T.renderer.render(T.scene,T.camera);gl.linkProgram=f;return n});m.bld=await pg.evaluate(async()=>{const o=window.__osp,t=performance.now();document.querySelector('#vbld').click();while(!o.bldView())await new Promise(r=>setTimeout(r,5));await new Promise(r=>requestAnimationFrame(()=>setTimeout(r,0)));return+(performance.now()-t).toFixed(1)});await w(1500);
    Object.assign(m,await pg.evaluate(async()=>{const T=window.__osp.T3(),i=T.renderer.info.render;let tris=0;const t=[];for(let k=0;k<5;k++){const a=performance.now();T.renderer.render(T.scene,T.camera);T.renderer.getContext().finish();t.push(performance.now()-a)}return{bldCalls:i.calls,bldTris:i.triangles,bldFrame:+t.sort((a,b)=>a-b)[2].toFixed(1)}}));
    m.bldEdit=await re()}
  return m}
