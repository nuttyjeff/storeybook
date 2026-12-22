/* The new Central Manpower Base (CMPB, 91 Hillview Link, Singapore; DP Architects, 2025), from outside, as StoreyBook commands.
     node test/tools/cmpb-2026.mjs                      writes docs/film/cmpb-2026.json
     node test/tools/cmpb-2026.mjs render <out folder>  builds that file in the dev build and photographs it from the two viewpoints below (needs SB_OUT and SB_TOOLS)
   Exterior only: it is a defence building, so the floors are plain blocks and nothing inside is drawn or guessed. The State Crest on the real front block is left out.
   Published: 68 tapered concrete fins about 32 m tall, each at its own angle (BCA); 90 prefabricated panels on the front block; 66,132 m2 floor area.
   Everything else is an ESTIMATE measured off two published photographs by perspective (camera height 1.6 m, people 1.7 m): see docs/film/README.md.
   Plan axes: x along the front, 0 on the axis of the entrance; y toward the street. The eaves of the long bar are at y 0. mm. */
import fs from 'node:fs';import path from 'node:path';import {createRequire} from 'node:module';import {fileURLToPath} from 'node:url';
const here=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../..'),FILE=path.join(here,'docs/film/cmpb-2026.json');
export function cmpbCommands(){
  const C=[],m=v=>Math.round(v*1000),FIN='#eceae4',SAND='#dbbd98',PALE='#efe0c4',DARK='#6d757c',CHAR='#33393e',STONE='#747273',PAVE='#a3a2a1';
  const room=(name,x0,y0,x1,y1,floors,o)=>C.push(Object.assign({do:'room',name,x:m(x0),y:m(y0),w:m(x1-x0),h:m(y1-y0),floors},o||{}));
  /* a part by its edges: x0 y0 x1 y1, height, height above the ground */
  const part=(p,x0,y0,x1,y1,h,z,o)=>{o=o||{};const r=o.rotation||0,t=Math.abs(r%180)===90,w=m(x1-x0),d=m(y1-y0);C.push(Object.assign({do:'outside',part:p,x:m((x0+x1)/2),y:m((y0+y1)/2),w:t?d:w,d:t?w:d,h:m(h)},z?{z:m(z)}:{},o))};
  C.push({do:'plan',name:'Central Manpower Base (exterior)'},{do:'add_floor',total:7},{do:'building',facade:'glass',roof:'flat0',terrace:'none',terrace_top:'none',facade_options:{glass:{gt:1,clear:10,pw:1800,fb:1},metal:{sp:400}}});
  [5300,6300,3100,4730,4730,4740,5200].forEach((v,i)=>C.push({do:'floor',floor:'L'+(i+1),unique:true,floor_to_floor:v}));
  const metal={facade:'metal',facade_colour:11};
  /* the long bar: glass behind the fins in front, dark metal at the back */
  room('Main bar front',-99,-13,-15,-3.2,'L1-L6');room('Main bar front',15,-13,99,-3.2,'L1-L6');room('Entrance recess',-15,-34,15,-27,'L1-L3',metal);room('Main bar front',-15,-13,15,-3.2,'L4-L6');room('Main bar back',-99,-34,-15,-13,'L1-L6',metal);room('Main bar back',15,-34,99,-13,'L1-L6',metal);room('Main bar back',-15,-34,15,-13,'L4-L6',metal);
  /* the feature block stands forward of the bar, above the open landing */
  room('Feature block',-15,-3.2,15,12.2,'L4-L6');room('Feature block',-15,-3.2,15,12.2,'L7-L7');room('Feature block back',-15,-32,15,-3.2,'L7-L7',metal);
  /* front wings: upper floor glazed, ground floor set back under it */
  room('Left wing',-150,24,-23,46,'L2-L2');room('Left wing front',-23,24,-17,57.5,'L2-L2');room('Left wing base',-148,26,-24,42,'L1-L1');
  room('Right wing',17,24,62,42.4,'L2-L2');room('Right wing base',21,26,60,37,'L1-L1');
  C.push({do:'go_floor',floor:'L1'});
  /* roofs */
  part('roof_plate',-101.5,-36.5,101.5,0,.8,29.1,{name:'Bar roof',color:DARK,options:{lip:330,cut:1300}});
  part('roof_plate',-157,22,-24.5,57,1,11.5,{name:'Left wing roof',color:DARK,options:{lip:500,cut:2600,posts:12}});
  part('roof_plate',-25.5,22,-15.9,60,1,13.85,{name:'Left front roof',color:DARK,options:{lip:600,cut:900,trim:1,fall:3200}});
  part('roof_plate',15.9,22,66,44.6,1,12.1,{name:'Right wing roof',color:DARK,options:{lip:600,cut:1400,trim:1,fall:1450}});
  part('roof_plate',-34,-3,34,24,1,13.2,{name:'Entrance canopy',color:'#3a3f44',options:{lip:450,cut:200,glz:5200,rib:24}});
  /* fins: 30 to a side of the axis and 4 on each end return, 68 in all; the angle turns along the front */
  part('tall_fins',-98.5,-3.1,-16.5,-.7,29,0,{name:'Fins left',color:FIN,options:{n:30,th:330,tap:82,var:4,a0:80,a1:5}});
  part('tall_fins',16.5,-3.1,98.5,-.7,29,0,{name:'Fins right',color:FIN,options:{n:30,th:330,tap:82,var:4,a0:-5,a1:-80}});
  part('tall_fins',-101,-12,-99.2,-1,28.7,0,{name:'Fins left end',color:FIN,rotation:90,options:{n:4,th:330,tap:82,a0:-46,a1:-40}});
  part('tall_fins',99.2,-12,101,-1,28.7,0,{name:'Fins right end',color:FIN,rotation:-90,options:{n:4,th:330,tap:82,a0:40,a1:46}});
  /* the patterned wall on the front block, plain in the middle (no crest) */
  part('patterned_screen',-15.25,12.2,15.25,13.2,21.4,14.6,{name:'Patterned front',color:SAND,options:{mid:46,cell:480}});
  /* the block's glazed sides, with their dark uprights up to a dark frame at the top */
  part('roof_plate',-15.05,-3.3,15.05,12.1,.45,35.2,{name:'Block top frame',color:CHAR,options:{lip:430,cut:0}});
  part('tall_fins',-15.25,-3,-14.9,12,20.6,14.6,{name:'Block side uprights',color:'#8d99a1',rotation:90,options:{n:5,th:350}});part('tall_fins',14.9,-3,15.25,12,20.6,14.6,{name:'Block side uprights',color:'#8d99a1',rotation:90,options:{n:5,th:350}});
  /* the landing, the stair and its planting */
  part('paving',-15,-27,15,-3.2,5.3,0,{name:'Landing under the block',color:'#4d4d50'});part('roof_plate',-15,-27,15,-3.2,.5,14,{name:'Landing ceiling',color:'#2c2e31',options:{lip:300,cut:0,rib:10}});
  part('paving',-30,-3.2,30,29,5.3,0,{name:'Landing',color:'#77777a'});
  part('grand_stair',-4.25,29,4.25,45,5.3,0,{name:'Grand stair',color:STONE,options:{bw:46,land:3,rail:0}});
  [-1,1].forEach(s=>{const a=(p,x0,y0,x1,y1,h,z,o)=>part(p,Math.min(s*x0,s*x1),y0,Math.max(s*x0,s*x1),y1,h,z,o);
    a('planted_terraces',2.0,29,10,45,5.3,0,{name:'Terraces',options:{n:5,tw:71,hand:s<0?0:1,hedge:400}});
    a('grand_stair',9.8,29,12,45,5.3,0,{name:'Side stair',color:STONE,options:{bw:100,land:2,rail:1}});
    [[9.7,36.8,3,9.9],[8.3,33.6,2.8,10.4]].forEach((t,i)=>part('leafy_tree',s*t[0]-t[2]/2,t[1]-t[2]/2,s*t[0]+t[2]/2,t[1]+t[2]/2,t[3]-1.2-i*1.2,1.2+i*1.2,{name:'Tree',color:'#7cb02b',options:{form:1,stem:12,leaf:1}}))});
  /* the folded ends of the wings, facing each other across the stair. The left one runs on forward to the street */
  part('folded_wall',-16,22.5,-11.8,60,15,0,{name:'Folded wall left',color:PALE,rotation:-90,options:{prow:15800,knee:40,hand:1,bev:700,rise:3200}});
  part('folded_wall',11.8,22.5,16,44.5,13.2,0,{name:'Folded wall right',color:PALE,rotation:90,options:{prow:0,knee:37,hand:0,bev:600,rise:1400}});
  /* dark uprights on the wings' upper glass */
  part('paving',-23.1,44,-16.95,57.55,1.9,11.5,{name:'Wall head',color:'#22262a',options:{joint:0}});
  part('tall_fins',-23,57.5,-17,58.1,8.7,5,{name:'Front uprights',color:CHAR,options:{n:5,th:180}});
  part('tall_fins',-17,27,-16.4,57.5,7,5,{name:'Side uprights',color:CHAR,rotation:90,options:{n:17,th:180}});
  part('tall_fins',16.4,24,17,42.4,7,5,{name:'Side uprights',color:CHAR,rotation:90,options:{n:11,th:180}});
  part('tall_fins',17,42.4,62,43.1,7,5,{name:'Right uprights',color:CHAR,options:{n:22,th:180}});
  /* the long terrace in front of the left wing, with its planted edge */
  part('roof_plate',-155,45.8,-25,55.5,2.1,4.4,{name:'Terrace deck',color:'#7e8285',options:{lip:1500,cut:300}});
  part('hedge',-155,54.4,-25,55.2,.9,6.5,{name:'Terrace planting',color:'#4c6a2c'});
  /* street */
  part('paving',-60,23,70,57,.1,0,{name:'Forecourt',color:PAVE,options:{joint:1500}});
  part('paving',-31,57,70,100,.04,0,{name:'Drop-off',color:'#b0afad',options:{joint:0}});
  part('bollards',-14.8,53.4,12.8,53.64,.95,.1,{options:{n:17}});
  part('hedge',-175,63,-27,65,1,0,{name:'Hedge',color:'#8a8a2e'});part('hedge',44,60,95,62,1.2,0,{name:'Hedge',color:'#5f8a2e'});
  const row=(x0,x1,sp,y,w,h,o)=>{const at=[];for(let x=x0+sp;x<=x1;x+=sp)at.push([m(x),m(y+((x*7)%5)/4)]);C.push(Object.assign({do:'outside',part:'leafy_tree',x:m(x0),y:m(y),w:m(w),d:m(w),h:m(h),at},o))};
  row(-172,-32,13,62,7.6,5.6,{name:'Street tree',color:'#aeb528',options:{form:2,stem:22}});row(-165,-34,17,61,5.6,4.6,{name:'Street tree',color:'#c9be2a',options:{form:0,stem:24}});row(-160,-36,23,63,6.4,4,{name:'Street tree',color:'#8fa52c',options:{form:2,stem:18}});row(-168,-36,19,60.5,2.6,8,{name:'Street tree',color:'#50693a',options:{form:1,stem:12}});row(46,96,11,63,6,7,{name:'Street tree',color:'#5f8433',options:{form:0,stem:25}});
  part('paving',-260,72,-34,215,.03,0,{name:'Field',color:'#28682a'});
  return C}
/* the two photographs' cameras, worked out from their perspective: at, a point it looks at (level), the lens as pixels for the picture's width, and where the horizon is (the lens was shifted) */
export const VIEWS={
  front:{w:1920,h:1080,f:1200,at:[0,1.65,72],yaw:0,hx:965,hy:890},
  'front-tall':{w:1080,h:1920,f:830,at:[0,1.65,72],yaw:0,hx:540,hy:1230},
  'field-wide':{w:1920,h:1080,f:2058,at:[-188,1.6,154],yaw:46.3,hx:960,hy:731},
  'field-tall':{w:1080,h:1920,f:1150,at:[-188,1.6,154],yaw:46.3,hx:560,hy:1130},
  field:{w:1289,h:750,f:1382,at:[-188,1.6,154],yaw:46.3,hx:644,hy:503}};
if(process.argv[1]&&path.resolve(process.argv[1])===fileURLToPath(import.meta.url)){
  if(process.argv[2]!=='render'){const C=cmpbCommands();fs.writeFileSync(FILE,'[\n'+C.map(c=>JSON.stringify(c)).join(',\n')+'\n]\n');console.log(FILE,C.length,'commands')}
  else{const dir=path.resolve(process.argv[3]||'.');fs.mkdirSync(dir,{recursive:true});const req=createRequire(path.join(process.env.SB_TOOLS||path.join(here,'node_modules'),'x.js')),{chromium}=req('playwright'),od=process.env.SB_OUT||path.join(here,'out'),app=path.join(od,fs.readdirSync(od).find(f=>/^StoreyBook v[\d.]+\.html$/.test(f)));
    const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']}),pg=await(await b.newContext({viewport:{width:1500,height:900}})).newPage(),errs=[];pg.on('pageerror',e=>errs.push(e.message));
    await pg.goto('file://'+app+'#osp-debug');await pg.waitForFunction(()=>window.__osp&&window.__osp.S);await pg.waitForTimeout(600);
    const cmds=JSON.parse(fs.readFileSync(FILE,'utf8'));const r=await pg.evaluate(c=>{const o=window.__osp;o.outLite(false);o.newTab(o.blankPlan());const t=performance.now(),q=o.aiRun(c);return{err:q.err,ms:Math.round(performance.now()-t)}},cmds);await pg.click('#vbld');await pg.waitForTimeout(3000);
    const list=(process.argv[4]||Object.keys(VIEWS).join()).split(',');
    for(const k of list){const url=await pg.evaluate(async V=>{const T=window.__osp.T3(),TH=window.THREE,R=T.renderer,cam=new TH.PerspectiveCamera(2*Math.atan(V.h/2/V.f)*180/Math.PI,V.w/V.h,0.5,900);cam.position.set(...V.at);const a=V.yaw*Math.PI/180;cam.lookAt(V.at[0]+Math.sin(a)*10,V.at[1],V.at[2]-Math.cos(a)*10);cam.setViewOffset(V.w,V.h,V.w/2-V.hx,V.h/2-V.hy,V.w,V.h);cam.updateMatrixWorld(true);
        /* the sun, high and from the left behind the camera; a plain sky */const keep={bg:T.scene.background,di:T.dir.intensity,hi:T.hemi.intensity,p:T.dir.position.clone(),t:T.dir.target.position.clone()},c=document.createElement('canvas');c.width=8;c.height=512;const x=c.getContext('2d'),g=x.createLinearGradient(0,0,0,512);g.addColorStop(0,'#3f86cf');g.addColorStop(0.6,'#8dbbe6');g.addColorStop(1,'#dfeaf3');x.fillStyle=g;x.fillRect(0,0,8,512);const bg=new TH.CanvasTexture(c);bg.encoding=TH.sRGBEncoding;T.scene.background=bg;
        T.dir.target.position.set(-20,8,20);T.dir.position.set(-20+(V.sun||[22,120,115])[0],8+(V.sun||[22,120,115])[1],20+(V.sun||[22,120,115])[2]);T.dir.target.updateMatrixWorld();T.dir.intensity=1.05;T.hemi.intensity=0.62;const sc=T.dir.shadow.camera;sc.left=-140;sc.right=140;sc.top=110;sc.bottom=-110;sc.near=1;sc.far=420;sc.updateProjectionMatrix();T.dir.shadow.mapSize.set(4096,4096);if(T.dir.shadow.map){T.dir.shadow.map.dispose();T.dir.shadow.map=null}T.dir.shadow.bias=-0.0006;T.dir.shadow.needsUpdate=true;R.shadowMap.needsUpdate=true;
        /* the app's own small ground stops short of the horizon: a wide one for the picture */const gr=new TH.Mesh(new TH.PlaneGeometry(1600,1600),new TH.MeshStandardMaterial({color:new TH.Color('#8f9a78').convertSRGBToLinear(),roughness:1}));gr.rotation.x=-Math.PI/2;gr.position.y=-0.03;gr.receiveShadow=true;T.scene.add(gr);T.controls.enabled=false;
        const pr=R.getPixelRatio(),sz=R.getSize(new TH.Vector2());R.setPixelRatio(1);R.setSize(V.w,V.h,false);R.render(T.scene,cam);const u=R.domElement.toDataURL('image/png'),info={calls:R.info.render.calls,tris:R.info.render.triangles};R.setPixelRatio(pr);R.setSize(sz.x,sz.y,false);T.scene.remove(gr);T.scene.background=keep.bg;T.dir.intensity=keep.di;T.hemi.intensity=keep.hi;return{u,info}},VIEWS[k]);
      const f=path.join(dir,'sb-'+k+'.png');fs.writeFileSync(f,Buffer.from(url.u.split(',')[1],'base64'));console.log(f,JSON.stringify(url.info))}
    console.log(JSON.stringify({...r,errs:errs.slice(0,3)}));await b.close()}}
