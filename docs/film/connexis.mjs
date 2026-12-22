/* Fusionopolis One, Singapore (Connexis North, Connexis South and Symbiosis; Kisho Kurokawa, 2008), as a list of StoreyBook's own commands. Exterior from public
   sources only: no internal layout. One script makes the list and the pictures again:
     node docs/film/connexis.mjs                      writes docs/film/connexis.json
     node docs/film/connexis.mjs shots <out dir>      draws it in the built app (node build.js first) from the places three public photographs were taken from
     node docs/film/connexis.mjs before <out dir>     the same with only what the app had before this work: the honest first test (22 Dec 2026)
   Sources. Plan shape, names and which tower is which: OpenStreetMap ways 173033567 (Symbiosis), 173033568 (Connexis North) and 173033570 (Connexis South),
   (c) OpenStreetMap contributors, ODbL; the signs on the towers in JTC's own photographs (jtc.gov.sg/find-space/fusionopolis-one) agree. Heights 134, 122.5 and
   134 m: Skyscraper Center. The theatre pod between the 5th and 10th storeys on a single column, the expressed megatrusses at the sky bridges, the curved roofs that peel back
   down the facade: Trends, "Power house", 2009. Storey heights and where the belts are: worked out from photographs by finding where each was taken from; they are
   estimates. So are the theatre's place and size (worked out from the front and the south-west photographs together: about 41 m by 24 m, 22 m high) and how far the storeys beside it are cut back. The
   outlines are OpenStreetMap's, not moved: the photographs would fit better with the towers some 5 or 6 m further apart, so the gaps between them read a little narrow. The photographs themselves are other people's and are not kept here. */
import fs from 'fs';import path from 'path';import {createRequire} from 'module';import {fileURLToPath} from 'url';
const here=path.dirname(fileURLToPath(import.meta.url)),root=path.resolve(here,'../..'),[,,mode,outArg]=process.argv;
/* ---- plan shape: metres east and north of 1.2990 N 103.7875 E. A tower is a ring of sides, each a list of points; within a side the line is a smooth curve, and sides meet at sharp corners */
const SIDES={
  sym:[[[-7,-19],[27,-32],[36,-36],[43,-36],[49,-33],[55,-28],[62,-13]],[[62,-13],[54,-7],[47,1],[41,8],[34,22]],[[34,22],[25,20],[20,18],[13,13],[7,8],[2,-1],[-7,-19]]],
  north:[[[28,41],[28,54],[29,66],[31,75],[34,83]],[[34,83],[25,88],[16,90],[9,89],[2,86],[-4,83],[-8,78],[-10,74],[-12,60],[-9,51],[3,27]],[[3,27],[8,32],[14,36],[18,38],[22,39],[28,41]]],
  south:[[[-45,-3],[-22,-13]],[[-22,-13],[-11,11],[-9,28],[-13,41],[-20,54]],[[-20,54],[-43,13],[-46,3],[-45,-3]]]};
/* a smooth line through a side's points (Catmull-Rom by chord length), a corner about every 2.5 m */
function smooth(P){if(P.length<3)return P;const o=[],d=(a,b)=>Math.sqrt(Math.hypot(a[0]-b[0],a[1]-b[1]))||1e-6;for(let i=0;i+1<P.length;i++){const p1=P[i],p2=P[i+1],p0=P[i-1]||[2*p1[0]-p2[0],2*p1[1]-p2[1]],p3=P[i+2]||[2*p2[0]-p1[0],2*p2[1]-p1[1]],t0=0,t1=d(p0,p1),t2=t1+d(p1,p2),t3=t2+d(p2,p3),n=Math.max(1,Math.round(Math.hypot(p2[0]-p1[0],p2[1]-p1[1])/2.5));
    for(let k=0;k<n;k++){const t=t1+(t2-t1)*k/n,L=(a,b,u,v)=>a.map((x,j)=>x*(v-t)/(v-u)+b[j]*(t-u)/(v-u)),A=L(p0,p1,t0,t1),B=L(p1,p2,t1,t2),C=L(p2,p3,t2,t3),D=L(A,B,t0,t2),E=L(B,C,t1,t3);o.push(L(D,E,t1,t2))}}o.push(P[P.length-1]);return o}
const mm=p=>[Math.round(p[0]*1000),Math.round(-p[1]*1000)],ring=k=>SIDES[k].flatMap(s=>smooth(s).slice(0,-1)),OUT=Object.fromEntries(Object.keys(SIDES).map(k=>[k,ring(k).map(mm)]));
/* the part of an outline where f(point) >= 0 */
function cut(P,f){const o=[];P.forEach((a,i)=>{const b=P[(i+1)%P.length],fa=f(a),fb=f(b);if(fa>=0)o.push(a);if(fa>=0!==fb>=0){const t=fa/(fa-fb);o.push([Math.round(a[0]+(b[0]-a[0])*t),Math.round(a[1]+(b[1]-a[1])*t)])}});return o}
/* ---- storeys, mm: podium, belt, 6 office, belt, 7 office, belt, 6 residential, belt, open roof garden, 4 */
const H=[4500,4000,4000,7500,...Array(6).fill(4600),4800,...Array(7).fill(4350),4800,...Array(6).fill(3250),5200,4900,...Array(4).fill(4000)],BELTS=[4,11,19,26],TOP=H.length,SOUTH=28,run=(a,b)=>a===b?'L'+a:`L${a}-L${b}`;
const base=n=>[{do:'plan',name:'Connexis'},n,{do:'add_floor',total:TOP},...H.map((h,i)=>({do:'floor',floor:'L'+(i+1),unique:true,floor_to_floor:h}))];
const PODIUM=[[-13,60],[-4,80],[12,86],[27,80],[23,50],[30,30],[36,12],[54,-12],[48,-28],[40,-31],[24,-26],[-22,-8],[-38,-2],[-39,8],[-20,45]].map(mm);
const BACK={facade:'glass',facade_colour:11};
const GARDENS=[
  ['sym',62,-13,20,25,9000,4000,2],['sym',47.5,.5,20,25,17000,7000,6],['sym',39,11.9,20,25,5200,4000,2],['sym',34,22,20,25,5500,3000,2],['sym',34,22,18,18,9000,4000,1],['sym',34,22,5,6,19000,5000,2],
  ['sym',-7,-19,20,25,13000,4000,2],['sym',8.3,-24.8,20,25,6600,4000,2],['sym',18.8,-28.9,20,25,6000,4000,2],['sym',30.2,-33.4,20,25,5500,4000,2],['sym',39.5,-36,20,25,5500,4000,2],['sym',-7,-19,12,13,20000,5000,2],['sym',-3,-20.5,5,6,20000,5000,2],['sym',7,8,20,25,11000,4000,2],
  ['north',28,41,20,25,15000,4000,3],['north',28.4,58.2,20,25,5100,4000,3],['north',29.6,68.8,20,25,5000,4000,3],['north',34,83,20,25,11000,4000,3],['north',28.2,53.8,29,31,9500,5000,3],['north',28,41,5,6,17000,5000,2],
  ['south',-22,-13,26,28,8000,3500,3],['south',-22,-13,5,6,9500,4000,2],['south',-22,-13,12,13,5000,3500,2],['south',-37.5,22.6,23,25,14000,4000,3],['south',-37.5,22.6,21,22,14000,4000,2],['south',-37.5,22.6,12,14,14000,4000,3]];
/* ---- the first test: only what the app had before 22 Dec 2026 */
function before(){const c=base({do:'building',ceiling:3000,void:700,slab:250,parapet:600,facade:'glass',facade_options:{glass:{pw:1500,clear:15},fins:{sp:4000,fw:900,fd:300,pw:3000}},roof:'flat0',terrace_top:'none'});
  c.push({do:'room',name:'Podium',pts:PODIUM,floors:'L1-L3'});
  const room=(k,name,a,b,x)=>c.push(Object.assign({do:'room',name,pts:OUT[k],floors:run(a,b)},x||{}));
  /* the nearest thing to a truss belt: a floor in white fins; the nearest to a curved roof: each floor cut further back than the one below */
  const f={sym:p=>[p[0]/1000,-p[1]/1000]},fold={south:[-0.75,-0.66,122.5,87.6,26],sym:[0.88,0.47,134,112.3,26],north:[0.25,0.97,134,112.3,24]};
  const N={sym:'Symbiosis',north:'Connexis North',south:'Connexis South'};let y=0;const Y=H.map(h=>(y+=h)-h);
  for(const k of ['north','south','sym']){const last=k==='south'?SOUTH:TOP,[dx,dy,top,low,R]=fold[k],P=OUT[k],mx=Math.max(...P.map(p=>dx*p[0]-dy*p[1]))/1000;
    for(let i=4;i<=last;i++){const mid=(Y[i-1]+H[i-1])/1000;let pts=P;if(mid>low){const u=Math.min(1,(mid-low)/(top-low)),t=R*(1-Math.sqrt(1-u*u));pts=cut(P,p=>mx-t-(dx*p[0]-dy*p[1])/1000)}if(pts.length>2&&(k!=='south'||i!==26))c.push({do:'room',name:N[k],pts,floors:'L'+i,...(BELTS.includes(i)?{facade:'fins'}:{})})}}
  if(1){c.push({do:'room',name:N.south,pts:OUT.south,floors:'L26'})}
  /* sky bridges: open decks, the only kind there was; the theatre: a round tower that swells */
  for(const F of [18,26])c.push({do:'room',name:'Sky bridge',pts:[[34,22],[30,20.5],[24.5,39.6],[28,41]].map(mm),floors:'L'+F,bridge:true,walls:false});
  c.push({do:'room',name:'Theatre',shape:'circle',cx:4000,cy:-8000,r:6500,floors:'L5-L9',taper:{top:1,shape:'bulge',swell:0.9},facade:'acp'});return c}
const cmds=mode==='before'?before():after();
if(!mode){fs.writeFileSync(path.join(here,'connexis.json'),'[\n'+cmds.map(c=>JSON.stringify(c)).join(',\n')+'\n]\n');console.log(cmds.length+' commands')}
else await shots(cmds,outArg||'out/connexis',mode);
function after(){const c=base({do:'building',ceiling:3000,void:700,slab:250,parapet:600,facade:'bands',facade_options:{bands:{pw:1500,strip:26,dots:1},truss:{bay:2900,mw:600,md:450,col:1},glass:{pw:1500,clear:20}},roof:'flat0',terrace_top:'none'});
  const N={sym:'Symbiosis',north:'Connexis North',south:'Connexis South'},room=(name,pts,a,b,x)=>c.push(Object.assign({do:'room',name,pts,floors:run(a,b)},x||{}));
  /* the podium: two storeys, then a third set in under the towers' base belts, and a glass vault over the concourse between Symbiosis and Connexis North */
  const shrink=(P,k)=>{const x=P.reduce((a,p)=>a+p[0],0)/P.length,y=P.reduce((a,p)=>a+p[1],0)/P.length;return P.map(p=>[Math.round(x+(p[0]-x)*k),Math.round(y+(p[1]-y)*k)])};
  room('Podium',PODIUM,1,2,{facade:'glass'});for(const k of ['north','south','sym'])room('Podium',shrink(OUT[k],0.9),3,3,{facade:'glass'});
  room('Concourse',[[36,24],[30.4,41.5],[9,34.6],[14.6,17.1]].map(mm),2,2,{facade:'glass',top:{kind:'vault',rise:8500}});
  /* which way each roof folds down (degrees on the plan, 0 east, 90 south, 180 west), and by how much it comes down */
  const TOPS={south:{kind:'shell',side:166,drop:34800,run:24000,rise:1200,fall:0,reach:0},sym:{kind:'shell',side:6,drop:22400,run:19000,rise:1500,fall:4000,reach:9500,hang:19000},north:{kind:'shell',side:307,drop:22400,run:30000,rise:1500,fall:0,reach:0}};
  /* the block over the roof garden of Symbiosis stops short of the tower's north-west end, and the storey under it further back still */
  const symCut=m=>cut(OUT.sym,p=>(p[0]+p[1])*0.7071-m*1000);
  /* its end wall is curved in plan, as the lattice in front of it is: the straight cut swelled out by 7 m at its middle */
  const symTop=(()=>{const C=symCut(14),on=C.map((p,i)=>i).filter(i=>Math.abs((C[i][0]+C[i][1])*0.7071-14000)<20),[i,j]=on[1]===on[0]+1?on:[on[1],on[0]],a=C[i],b=C[j],o=[];for(let k=1;k<14;k++){const t=k/14,w=7000*Math.sin(Math.PI*t)*0.7071;o.push([Math.round(a[0]+(b[0]-a[0])*t-w),Math.round(a[1]+(b[1]-a[1])*t-w)])}return i<j?[...C.slice(0,i+1),...o,...C.slice(j)]:[...C.slice(0,i+1),...o]})();
  /* below the second belt the towers are cut back round the theatre, under the belt's overhang: seen in both the front and the south-west photographs; how far is an estimate */
  const inner=(P,a,b)=>{const[p,q]=[a,b].map(mm),sd=v=>(q[0]-p[0])*(v[1]-p[1])-(q[1]-p[1])*(v[0]-p[0]),c=P.reduce((s,v)=>[s[0]+v[0]/P.length,s[1]+v[1]/P.length],[0,0]),g=Math.sign(sd(c))/Math.hypot(q[0]-p[0],q[1]-p[1]);return cut(P,v=>sd(v)*g)},
    LOW={sym:inner(OUT.sym,[-6,-15.5],[31,20]),north:inner(OUT.north,[17,37.5],[-9,51]),south:inner(OUT.south,[-21.5,-12],[-14.5,40])};
  for(const k of ['north','south','sym']){const last=k==='south'?SOUTH:TOP,P=OUT[k],kind=j=>BELTS.includes(j)&&!(k==='south'&&j===26)?'truss':k==='sym'&&j===27?'open':k==='sym'&&j>27?'top':j<11?'low':'bands';let a=4;for(let i=4;i<=last+1;i++)if(i>last||kind(i)!==kind(a)){const q=kind(a),b=i-1,pts=q==='top'?symTop:q==='low'?LOW[k]:P,x=q==='truss'?{facade:'truss'}:{};
        if(q==='open'){room(N[k],symCut(37),a,b);room('Roof garden',cut(symCut(14),p=>37000-(p[0]+p[1])*0.7071),a,b,{garden:{sp:6000,rails:0,d:700},walls:false})}
        else if(b===last){if(b>a)room(N[k],pts,a,b-1,x);room(N[k],pts,b,b,Object.assign({top:TOPS[k]},x))}else room(N[k],pts,a,b,x);a=i}}
  c.push({do:'floor',floor:'L26',terrace_top:'green',terrace:'rail'});
  /* sky gardens: [block, metres east, north of a point on the face, floors, width, depth, floors to each opening] */
  for(const[k,x,y,a,b,w,d,n]of GARDENS)c.push({do:'sky_garden',room:N[k],x:x*1000,y:-y*1000,floors:run(a,b),width:w,depth:d,open_floors:n,column_spacing:Math.max(3000,Math.min(5600,w/2)),rails:1,size:600,...BACK});
  c.push({do:'sky_garden',room:N.north,x:28200,y:-50700,floors:'L27',width:16200,depth:6000,column_spacing:3600,rails:0,size:700,...BACK});
  for(const F of [5,18,26])c.push({do:'room',name:'Sky bridge',pts:[[34,22],[29,20.7],[23.5,39.4],[28,41]].map(mm),floors:'L'+F,bridge:'truss',walls:false});
  c.push({do:'room',name:'Theatre',pts:[[-19.7,-1.3],[-19.7,22.3],[19.7,22.3],[19.7,-1.3]].map(p=>mm([p[0]-3,p[1]-1.9])),floors:'L6',walls:false,top:{kind:'pod',h:22400,turn:76}});return c}
/* ---- pictures from where the photographs were taken: place (m, east, north, up), heading and pitch (radians), roll, focal length over picture width, picture size, shift of the middle, and how much taller than true the picture is (the front one is printed about 8% tall) */
async function shots(list,dir,tag){const req=createRequire(path.join(process.env.SB_TOOLS||path.join(root,'node_modules'),'x.js')),{chromium}=req('playwright');fs.mkdirSync(dir,{recursive:true});const od=process.env.SB_OUT||path.join(root,'out'),app=process.env.SB_APP||path.join(od,fs.readdirSync(od).find(f=>/^StoreyBook v[\d.]+\.html$/.test(f)));
  const VIEWS={sw:[-171.4305,-145.0198,-2.4061,0.6594,0.3104,0.0271,1.017,960,720,0.62,0.21],east:[121.18,100.03,1.19,-2.1310,0.7006,0.0543,1.0687,960,720,0,0],front:[159.3992,58.3769,8.083,-1.8292,-0.0101,0.0008,0.6929,1280,1567,16.54,599.55,1.0804],air:[150,-190,190,-0.62,-0.42,0,1.1,1200,900,0,0],roof:[-150,150,215,2.35,-0.6,0,1.1,1200,900,0,0],
    /* for the film: from 250 m east, 128 m north, 20 m up, looking at 12, 25, 65; lens 35 degrees up and down for a wide picture, 56 for a tall one */film:[250,128,20,-1.97923,0.17181,0,0.89201,1920,1080,0,0],filmtall:[250,128,20,-1.97923,0.17181,0,1.67176,1080,1920,0,0]};
  const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']}),pg=await(await b.newContext({viewport:{width:1400,height:900}})).newPage(),errs=[];pg.on('pageerror',e=>errs.push(e.message));
  await pg.goto('file://'+app+'#osp-debug');await pg.waitForFunction(()=>window.__osp&&window.__osp.S);await pg.waitForTimeout(700);
  const r=await pg.evaluate(c=>{const r=window.__osp.aiRun(c);return{err:r.err,n:r.log.length}},list);const t0=Date.now();await pg.click('#vbld');await pg.waitForTimeout(2500);console.log(JSON.stringify(r),errs,Date.now()-t0);
  const only=process.env.VIEWS?process.env.VIEWS.split(','):Object.keys(VIEWS);for(const k of only){const d=await pg.evaluate(v=>{const T=window.__osp.T3(),X=window.THREE,[x,n,z,yaw,pit,rol,f,W,H,sx,sy,tall]=v;T.scene.traverse(m=>{if(m.isGridHelper||m.type==='AxesHelper'||m.isLine)m.visible=false});const bg=T.scene.background;T.scene.background=new X.Color('#8fb6dd').convertSRGBToLinear();
      const R=new X.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});for(const q of ['outputEncoding','outputColorSpace','toneMapping','toneMappingExposure','physicallyCorrectLights'])if(q in T.renderer)R[q]=T.renderer[q];R.shadowMap.enabled=T.renderer.shadowMap.enabled;R.shadowMap.type=T.renderer.shadowMap.type;R.setSize(W,H);
      const c=new X.PerspectiveCamera(2*Math.atan(H/2/(f*W))*180/Math.PI,W/H,1,3000);c.position.set(x,z,-n);const q=[Math.sin(yaw)*Math.cos(pit),Math.sin(pit),-Math.cos(yaw)*Math.cos(pit)];c.lookAt(x+q[0],z+q[1],-n+q[2]);c.rotateZ(rol);if(sx||sy)c.setViewOffset(W,H,-sx,-sy,W,H);if(tall)c.projectionMatrix.elements[5]*=tall;c.updateMatrixWorld();R.render(T.scene,c);const o=R.domElement.toDataURL('image/jpeg',.92);R.dispose();T.scene.background=bg;return o},VIEWS[k]);fs.writeFileSync(path.join(dir,`${tag}-${k}.jpg`),Buffer.from(d.split(',')[1],'base64'))}
  await b.close()}
