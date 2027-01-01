/* ================= 3D view ================= */
let is3D=false,T3=null,t3Timer=null;
/* how many times the whole 3D scene has been built (read by the test hook; a plain counter) */
var B3N=0;
/* ask the 3D loop for a frame (render on demand) */
function kick3D(){if(T3){T3.need=true;T3.sh=true;T3.last=performance.now()}}
/* the same when nothing that throws a shadow has changed (a hover, the end of a turn): the shadow pass goes over every piece of the building, so it is not asked for */
function kickLook(){if(T3){if(!T3.need)T3.camNeed=true;T3.need=true;T3.last=performance.now()}}
/* the light 3D mode: half sharpness, shadows left as they are. Used for big plans and whenever frames come slowly */
function lightMode(){if(!T3||T3.slow)return;T3.slow=true;T3.renderer.setPixelRatio(T3.fullDpr*0.5);T3.need=true;if(!T3.slowTold){T3.slowTold=true;/* after the message on screen, not in its place (499-ease-ux.js) */toastSoon(T3.slowBig?"Large plan: the 3D view is drawn softer and without fresh shadows to keep it moving":"The 3D view is drawn softer here to keep it moving")}}
function cssColor(v){if(cssHeld&&cssHeld.has(v))return cssHeld.get(v);const c=getComputedStyle(document.documentElement).getPropertyValue(v).trim()||'#888888';if(cssHeld)cssHeld.set(v,c);return c}
/* the near clipping plane follows the distance to what the camera looks at (15 Dec 2026): it was set once, for the whole building, so seen from a long way off the depth buffer
   could not tell a window from the wall 14 mm behind it and the two flickered into slanted dashes. Orbit views only: Walk sets its own */
function nearFit3D(){if(!T3||WALK.on||!T3.controls)return;const c=T3.camera,d=c.position.distanceTo(T3.controls.target),n=cvNear(c,d);if(Math.abs(n-c.near)>n*0.05){c.near=n;c.updateProjectionMatrix()}}
function isDark(){const th=document.documentElement.dataset.theme;return th==='dark'||(th!=='light'&&matchMedia('(prefers-color-scheme: dark)').matches)}
/* the 3D and PDF libraries are separate files on the website and load the first time they are needed; in the single-file build they are already on the page */
const VEND=window.SB_VENDOR||{};const vendLoaded={};
function loadScript(src){return vendLoaded[src]||(vendLoaded[src]=new Promise((ok,bad)=>{const sc=document.createElement('script');sc.src=src;sc.onload=()=>ok();sc.onerror=()=>{delete vendLoaded[src];bad(new Error('could not load '+src))};document.head.appendChild(sc)}))}
const threeHere=()=>!!(window.THREE&&window.THREE.OrbitControls)&&partHere('three');
/* the library and the app's own 3D part, both at once */
function ensureThree(){if(threeHere())return Promise.resolve();return Promise.all([window.THREE&&window.THREE.OrbitControls?0:VEND.three?loadScript(VEND.three):Promise.reject(new Error('the 3D library is missing')),partGet('three')]).then(([,ok])=>{if(!ok||!threeHere())throw Object.assign(new Error('it could not be loaded. Check the connection and try again'),{part:'three'})})}
/* somebody pressed for 3D and it could not be fetched: with parts, the message that has Try again; else as it always was */
const threeNo=(e,again)=>partSt().all&&(e.part||/could not load/.test(e.message))?partNo('three',again):toast('3D view is not available: '+e.message);
function ensurePdf(){return (window.pdfjsLib||window['pdfjs-dist/build/pdf'])?Promise.resolve():(VEND.pdf?loadScript(VEND.pdf):Promise.reject(new Error('the PDF reader is missing')))}
/* phones draw 3D with the simpler Lambert material: far quicker for a phone's graphics chip to prepare and to draw than the physically based one
   (opening 3D on an iPhone was slow, 27 Nov 2026). iPads and computers keep the standard material */
var LITE3D=false;
/* o.__hl marks a material that glows when its object is selected: a number is the strength of the accent glow, [colour, strength] a glow of its own colour. It is not baked in: sel3DApply swaps in a glowing copy, so picking needs no rebuild */
function stdMat(o){const T=window.THREE;let hl=null;if(o&&o.__hl!=null){hl=o.__hl;o=Object.assign({},o);delete o.__hl}let m;if(LITE3D){const p=Object.assign({},o);delete p.roughness;delete p.metalness;delete p.envMapIntensity;m=new T.MeshLambertMaterial(p)}else m=new T.MeshStandardMaterial(o);if(hl!=null)m.userData.hl=hl;return m}
/* a material drawn mm lower than its shape stands. A floor, the plate under it and the slab under that lie half a millimetre apart: from close by, where the depth buffer starts just before the camera,
   it cannot tell them apart, and a row of windows showed grey concrete for a floor in one picture and not in the next (25 Dec 2026). Only the picture moves: the shapes stay where they are, so heights, STL, sheets, sections and picking are as they were */
function sinkMat(m,mm){/* from afar a few mm are less than the rounding of a corner to the screen, so it is drawn back too, by a part of a pixel that grows with mm */m.polygonOffset=true;m.polygonOffsetFactor=mm/15;m.polygonOffsetUnits=1;m.onBeforeCompile=q=>{q.vertexShader=q.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n transformed.y-='+(mm/1000).toFixed(4)+';')};m.customProgramCacheKey=()=>'sink'+mm;m.userData.sink=mm;return m}
/* the same for the concrete of a building, which has sides: only what faces up is drawn lower (more from afar, as in bxDown, 498-xray-a-scene.js), or higher when mm is below 0. The edge of a slab stands flush with
   the wall over and under it: lowered and drawn back with the rest it left a dotted line along the top of every wall (26 Dec 2026) */
/* where a point stands in the scene, also on a floor that is drawn once and repeated (494-scene-repeat.js) */const placeGL='\n#ifdef USE_INSTANCING\n vec4 sbW=modelMatrix*instanceMatrix*vec4(position,1.0);\n#else\n vec4 sbW=modelMatrix*vec4(position,1.0);\n#endif\n';
const footGL=d=>`if(abs(objectNormal.y)<0.5&&abs(sbW.y)<0.001)transformed.y-=${d.toFixed(3)};`;
function sinkTop(m,mm,foot){m.onBeforeCompile=q=>{q.vertexShader=q.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>${placeGL} if(objectNormal.y>0.5)transformed.y-=${(mm/1000).toFixed(4)}*${mm<0?'clamp(':'max(1.0,'}distance(cameraPosition,sbW.xyz)*0.12${mm<0?',1.0,24.0)/* raised: never as high as paving, a lawn or a pool on a deck, or they are gone from high above */':')'};${footGL(foot)}`)};m.customProgramCacheKey=()=>'sinktop'+mm+'|'+foot;m.userData.sink=Math.max(0,mm);return m}
/* the ground of the Building view lies 16 mm under the ground floor (460-facade-roof.js), so a wall that ends at the floor hung over it, and the edge of the floor and its slab looked out under it as a grey line. In the picture whatever
   stands at the ground reaches down through it, foot metres: the ground is drawn back by up to a pixel, which from afar is more than those 16 mm. The shapes stay as they are */
function footMats(root,foot){const seen=new Set();root.traverse(o=>{if(!o.isMesh||o.userData.noExport)return;(Array.isArray(o.material)?o.material:[o.material]).forEach(m=>{if(!m||seen.has(m))return;seen.add(m);if(!(m.isMeshStandardMaterial||m.isMeshLambertMaterial)||Object.prototype.hasOwnProperty.call(m,'onBeforeCompile'))return;
  m.onBeforeCompile=q=>{q.vertexShader=q.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>'+placeGL+footGL(foot))};m.customProgramCacheKey=()=>'foot'+foot;m.needsUpdate=true})})}
/* switching back to 3D reuses the scene when nothing that it shows has changed */
var PLAN_REV=0;const sig3D=()=>[PLAN_REV,P.wall3d,JSON.stringify(P.layers||{}),(P.hideCats||[]).join(','),isDark()?1:0,bldView?1:0,roofMode?1:0,S.bld?S.bld.active:'',curTab?curTab.id:'',P.rcp?1:0,LY('furn')?1:0,DISC_VIEW,/* walking draws the floor another way */WALK.on?(WALK.roof?2:1):0,/* what the Building view was asked to show */bldView?[BV.campus,BV.cut,BV.explode,BV.furn,BV.xray].join():'',typeof SU!=='undefined'&&SU?[...SU.hidden].join():''].join('|');
/* a whole scene is up: what it shows. Every build says so itself, whoever asked for it, so a scene is used again only while it is the right one (26 Dec 2026: 3D opened again showed the building, another floor or the last walk).
   One made behind the plan (a camera's own picture) has full walls and no view of its own: never used again */
const built3D=()=>{T3.csig=sig3C();T3.sig3d=is3D?sig3D():''};
/* what the 3D scene shows, read from the plan itself and the view settings (the selection is left out: it is shown in place). A redraw of the plan rebuilds 3D only when this has changed since the last build: lifting a finger or clicking used to rebuild the whole scene (about 2 s on the sample plan in the test browser) */
const sig3C=()=>{/* the open floor is copied into the building store first: autosave makes that copy a moment after an edit, and the late copy used to read as a change and rebuild the scene a second time */try{syncFloorOut(S)}catch(e){}let j;try{j=JSON.stringify(S,(k,v)=>typeof v==='string'&&v.length>256?v.length+':'+v.slice(0,64)+v.slice(-64):v)}catch(e){j=String(Math.random())}const ds=T3&&T3.doorState?Object.keys(T3.doorState).filter(k=>T3.doorState[k]&&T3.doorState[k].open).join(','):'',su=typeof SU!=='undefined'&&SU?[[...SU.hidden].join(','),SU.style,SU.secfill,SU.xray].join(';'):'';
  return [j,JSON.stringify(P),bldView?1:0,roofMode?1:0,curTab?curTab.id:'',planTabs().map(t=>t.id).join(','),isDark()?1:0,WALK.on?1:0,WALK.roof?1:0,WALK.third?1:0,JSON.stringify(Object.assign({},BV,{hover:null})),su,SUN.on?1:0,ds,DISC_VIEW].join('|')};
/* called at the end of every plan redraw */
function plan3D(){if(!T3)return schedule3D();if(T3.csig!==sig3C())schedule3D();else sel3DApply()}
function init3D(){LITE3D=TOUCH&&PHONE();
  const THREE=window.THREE;if(!THREE||!THREE.OrbitControls)throw new Error('the 3D library did not load');
  const cv=$('#v3c');
  /* no preserveDrawingBuffer: the PNG export and camera views render immediately before reading pixels, so the buffer never has to be kept */
  const renderer=new THREE.WebGLRenderer({canvas:cv,/* edge smoothing costs frame rate: off unless Settings > Smooth edges in 3D is on */antialias:!!P.aa3d,preserveDrawingBuffer:false});
  /* the browser can take the graphics away (driver reset, too many tabs): say so, and redraw when they come back */
  cv.addEventListener('webglcontextlost',e=>{e.preventDefault();toast('3D has stopped: the browser reset the graphics. It restarts by itself; if it does not, go to 2D and back')});cv.addEventListener('webglcontextrestored',()=>{try{build3D()}catch(e){}toast('3D is back')});
  /* phones and tablets: cap the pixel ratio at 1.5, use the cheaper shadow filter and smaller shadow maps; a 390-px phone at 1.5× is still sharp and renders about half the pixels of 2× */
  const LOW_GPU=TOUCH||(navigator.deviceMemory&&navigator.deviceMemory<=4);
  /* speed comes first in 3D: one screen pixel per point at most, even on a high-density screen (a phone or a Retina display used to draw up to four times the pixels) */const fullDpr=Math.min(1,window.devicePixelRatio||1);
  renderer.setPixelRatio(fullDpr);/* checking every shader for errors as it is built stalls on phone graphics chips; it is only useful while debugging */renderer.debug.checkShaderErrors=false;renderer.shadowMap.enabled=true;renderer.shadowMap.autoUpdate=false;renderer.shadowMap.type=LOW_GPU?THREE.PCFShadowMap:THREE.PCFSoftShadowMap;renderer.outputEncoding=THREE.sRGBEncoding;
  const scene=new THREE.Scene();scene.onBeforeRender=(r,s,cam)=>bldInside(cam);
  const camera=new THREE.PerspectiveCamera(45,1,0.05,1000);
  /* picks right after a rebuild can come before the next frame has placed the new meshes: bring matrices up to date before every ray */
  if(!THREE.Raycaster.prototype._sbFresh){const sf=THREE.Raycaster.prototype.setFromCamera;THREE.Raycaster.prototype.setFromCamera=function(c,cam){cam.updateMatrixWorld();if(T3&&T3.scene)T3.scene.updateMatrixWorld();return sf.call(this,c,cam)};THREE.Raycaster.prototype._sbFresh=true}
  const controls=new THREE.OrbitControls(camera,cv);controls.enableDamping=true;controls.dampingFactor=0.12;controls.maxPolarAngle=Math.PI/2-0.03;controls.screenSpacePanning=true;
  /* same mouse as the 2D plan: left orbits, middle and right pan, wheel zooms */
  controls.mouseButtons={LEFT:THREE.MOUSE.ROTATE,MIDDLE:THREE.MOUSE.PAN,RIGHT:THREE.MOUSE.PAN};
  /* SketchUp fork: the middle button orbits (Shift with it pans), as in SketchUp */if(suOn())controls.mouseButtons.MIDDLE=THREE.MOUSE.ROTATE;
  const hemi=new THREE.HemisphereLight(0xffffff,0x6f7884,0.8);scene.add(hemi);
  const dir=new THREE.DirectionalLight(0xffffff,0.7);dir.castShadow=true;dir.shadow.mapSize.set(LOW_GPU?1024:2048,LOW_GPU?1024:2048);dir.shadow.bias=-0.0006;scene.add(dir);scene.add(dir.target);
  const group=new THREE.Group();scene.add(group);
  T3={THREE,renderer,scene,camera,controls,dir,hemi,group,lowGPU:!!LOW_GPU,fullDpr,framed:false,raf:null,center:[0,0],span:10,doorState:{},doorPiv:{},liftPiv:{},need:true,last:0,lastRender:0,fullDpr};
  T3.sunGroup=new THREE.Group();T3.sunGroup.userData.noExport=true;scene.add(T3.sunGroup);
  /* render on demand: a frame is drawn when something changed (need), within 0.7 s of input, while walking or a door is moving,
     and once a second as a safety net. A still scene costs almost nothing. */
  T3.loop=()=>{if(!is3D){T3.raf=null;return}const now=performance.now();if(WALK.on)walkStep();else controls.update();const anim=doorsAnimate();bxTurn('frame');
    if(T3.lowDpr&&WALK.on&&T3.walkMoved&&now-T3.walkMoved>500&&!T3.orbiting){T3.lowDpr=false;renderer.setPixelRatio(T3.slow?fullDpr*0.5:fullDpr);T3.walkMoved=0}
    /* frames that keep coming slowly (under five a second, four in a row) switch the view to the light mode for good: half sharpness and no shadow pass */
    /* (not under the test hook: the release gate draws on a software renderer, which is always slow, and its pictures must not depend on when the switch happens) */if(!T3.slow&&T3.wasDrawn&&!TESTHOOK){if(now-T3.lastRender>200){if((T3.slowN=(T3.slowN||0)+1)>=4){T3.slowAuto=true;lightMode()}}else T3.slowN=0}
    
    /* in Walk mode the scene used to be redrawn every frame, standing still included, which kept the graphics card at full load. Now it is redrawn only while the view is changing (and once a second, as in orbit) */
    const cs=WALK.on?camera.position.x.toFixed(4)+','+camera.position.y.toFixed(4)+','+camera.position.z.toFixed(4)+','+camera.quaternion.x.toFixed(5)+','+camera.quaternion.y.toFixed(5)+','+camera.quaternion.w.toFixed(5):'';const walking=WALK.on&&cs!==T3.camSig;T3.camSig=cs;if(walking)T3.last=now;
    if(T3.orbiting||walking||anim||T3.need)drawNorth();
    if(walking||T3.need||anim||now-T3.last<700||now-T3.lastRender>1000){if(renderer.getContext().isContextLost()){T3.lastRender=now}else{if(bldView)bldLabelsMove();/* shadows are drawn again only when something in the scene changed, not when the camera moved: that pass goes over every triangle *//* a slow computer or a big plan keeps the shadows it has, but not those of another view or plan: they would lie over the whole ground */const shSig=[bldView?1:0,...dir.position.toArray(),dir.shadow.camera.right].join();if((!T3.slow&&(T3.sh||anim||(T3.need&&!T3.camNeed)||(walking&&WALK.third)))||shSig!==T3.shSig){renderer.shadowMap.needsUpdate=true;T3.shSig=shSig}T3.sh=false;T3.camNeed=false;nearFit3D();renderer.render(scene,camera);T3.need=false;T3.lastRender=now;T3.wasDrawn=true}}else T3.wasDrawn=false;
    T3.raf=requestAnimationFrame(T3.loop)};
  controls.addEventListener('change',()=>{bxTurn('change');if(!T3.need)T3.camNeed=true;T3.need=true;T3.last=performance.now()});
  /* orbiting at a lower pixel ratio on high-density screens; full quality returns when the hand lifts */
  controls.addEventListener('start',()=>{bxTurn('start');T3.last=performance.now();T3.orbiting=true;if(fullDpr>1&&!T3.lowDpr){T3.lowDpr=true;renderer.setPixelRatio(1)}});
  controls.addEventListener('end',()=>{T3.last=performance.now();T3.orbiting=false;if(T3.lowDpr){T3.lowDpr=false;renderer.setPixelRatio(fullDpr)}kickLook();drawNorth()});
  controls.addEventListener('change',()=>{if(!T3.orbiting)drawNorth()});
  ['pointerdown','pointermove','pointerup','wheel','keydown','keyup'].forEach(ev=>$('#v3').addEventListener(ev,()=>{T3.last=performance.now()},{passive:true}));
  // click to select
  let down=null;
  T3.ghost=new THREE.Group();scene.add(T3.ghost);
  cv.addEventListener('pointermove',e=>{if(WALK.on||tool!=='place'||!placeLib)return;const p=floorAt(e);if(!p)return;lastW=p;$('#coords').textContent=`${fmt(p[0])}, ${fmt(p[1])} mm`;ghost3D(ghostAt(p,e.altKey).objs)});
  /* two fingers turn the view: neither is a tap */cv.addEventListener('pointerdown',e=>{down=many(e)?null:[e.clientX,e.clientY]});
  cv.addEventListener('pointermove',e=>{if(!bldView||e.buttons)return;bldHover(bldPickAt(e))});
  cv.addEventListener('pointerleave',()=>{if(bldView)bldHover(null)});
  /* drag furniture across the floor in 3D. Listens on the wrapper in the capture phase so the orbit control never sees a drag that starts on furniture */
  let mv3=null;
  const itemAt=e=>{const r=cv.getBoundingClientRect();const rc=new THREE.Raycaster();rc.setFromCamera(new THREE.Vector2(((e.clientX-r.left)/r.width)*2-1,-((e.clientY-r.top)/r.height)*2+1),camera);
    const h=rc.intersectObjects(group.children,true).find(h=>{let o=h.object;while(o&&!o.userData.id)o=o.parent;return!!o});if(!h)return null;let o=h.object;while(o&&!o.userData.id)o=o.parent;return byId(o.userData.id)};
  const vhAt=e=>{const r=cv.getBoundingClientRect();const rc=new THREE.Raycaster();rc.setFromCamera(new THREE.Vector2(((e.clientX-r.left)/r.width)*2-1,-((e.clientY-r.top)/r.height)*2+1),camera);const h=rc.intersectObjects(group.children.filter(c=>c.userData.vh),false)[0];return h?h.object:null};
  let vh3=null;
  $('#v3').addEventListener('pointerdown',e=>{if(vh3&&many(e)){if(vh3.moved&&tapFar()){endVh(e);return}vh3=null;e.stopPropagation();tapBack();build3D();return}if(e.target!==cv||WALK.on||bldView||tool==='paint'||tool==='walltype'||d3Active()||e.button!==0)return;const hm=vhAt(e);if(!hm)return;e.stopPropagation();const o=byId(hm.userData.vh.id);if(!o)return;
    vh3={o,i:hm.userData.vh.i,hm,sx:e.clientX,sy:e.clientY,moved:false,alt:e.altKey,old:clone(o.pts),rect:e.altKey?null:rectFrame(o,hm.userData.vh.i)};try{capPtr(cv,e.pointerId)}catch(err){}},true);
  cv.addEventListener('pointermove',e=>{if(!vh3)return;if(!vh3.moved&&Math.hypot(e.clientX-vh3.sx,e.clientY-vh3.sy)<4)return;const p=floorAt(e);if(!p)return;
    if(!vh3.moved){vh3.moved=true;checkpoint()}const q=vh3.o.site?(P.snap?[snapV(p[0]),snapV(p[1])]:p):pointSnap(p,cornerSnap(vh3,e.altKey)).p;
    if(vh3.rect){const R=vh3.rect,a=(q[0]-R.C[0])*R.u[0]+(q[1]-R.C[1])*R.u[1],bb=(q[0]-R.C[0])*R.v[0]+(q[1]-R.C[1])*R.v[1],pt=(x,y)=>[Math.round(R.C[0]+R.u[0]*x+R.v[0]*y),Math.round(R.C[1]+R.u[1]*x+R.v[1]*y)];const P_=vh3.o.pts;P_[R.iB]=pt(a,0);P_[R.iD]=pt(0,bb);P_[vh3.i]=pt(a,bb)}
    else vh3.o.pts[vh3.i]=[Math.round(q[0]),Math.round(q[1])];vh3.hm.position.x=q[0]*0.001;vh3.hm.position.z=q[1]*0.001;e.stopPropagation();schedule3D()},true);
  const endVh=e=>{if(!vh3)return;const v=vh3;vh3=null;down=null;e.stopPropagation();
    if(v.moved&&!v.o.site)followWall(v.o,v.old);
    if(!v.moved&&v.alt){const o=v.o,min=(o.t==='room'||o.closed)?3:2;if(o.pts.length>min){checkpoint();o.pts.splice(v.i,1);if(Array.isArray(o.bulge)){o.bulge.splice(v.i,1);if(v.i>0)o.bulge[v.i-1]=0}}else toast(`A line needs at least ${min} points`)}
    markDirty();clashDirty=true;render();renderInspector();build3D()};
  cv.addEventListener('pointerup',endVh,true);cv.addEventListener('pointercancel',endVh,true);
  /* touch and pen: holding still for half a second opens the menu (iOS sends no contextmenu event) */
  {let lp3=null,lpLast=null;const lpClear=()=>{if(lp3){clearTimeout(lp3.t);lp3=null}};
    /* on #v3, ahead of the item handler that stops the event before it reaches the canvas */
    const v3el=$('#v3');v3el.addEventListener('pointerdown',e=>{if(e.target!==cv)return;lpClear();if(e.pointerType==='mouse'||WALK.on||d3Active()||tool==='place'||tool==='paint'&&!bldView||tool==='walltype')return;
      const ev={clientX:e.clientX,clientY:e.clientY,target:e.target,preventDefault(){}},pid=e.pointerId;
      const ts=e.timeStamp;lp3={pid,x:e.clientX,y:e.clientY,t:setTimeout(()=>{if(!lp3||lp3.pid!==pid)return;lp3=null;const bld=bldView;lpLast={pid,ts,item:bld||!!itemAt(ev)};
        if(mv3){mv3.orig.forEach(([id,o0])=>{const g=mv3.gs[id];if(g){g.position.set(o0.x*0.001,itemLift(o0)*0.001,o0.y*0.001);g.rotation.y=-(o0.r||0)*Math.PI/180}});mv3Rest(mv3,0,0);mv3=null}
        down=null;controls.enabled=false;setTimeout(()=>{controls.enabled=true},0);lpFired=true;lpMenuPid=pid;if(navigator.vibrate)navigator.vibrate(8);
        if(bld)frontMenu(ev);else ctxFrom3D(ev,itemAt(ev),floorAt(ev))},480)}},true);
    v3el.addEventListener('pointermove',e=>{if(lp3&&e.pointerId===lp3.pid&&Math.hypot(e.clientX-lp3.x,e.clientY-lp3.y)>10)lpClear();else if(lp3&&e.pointerId!==lp3.pid)lpClear()},true);
    ['pointerup','pointercancel'].forEach(t=>v3el.addEventListener(t,e=>{if(lp3&&e.pointerId===lp3.pid)lpClear();
      /* a busy 3D frame can run the long-press timer before a quick tap's lift is handled; the lift's own time stamp says when the finger really came up, so a tap shorter than the hold opens no menu and still clears the selection */
      else if(lpLast&&e.pointerId===lpLast.pid&&e.timeStamp-lpLast.ts<440){const L=lpLast;lpLast=null;$('#ctxmenu').hidden=true;lpFired=false;if(!L.item&&tool==='select'&&!multiMode&&(sel.size||pinSel)){sel.clear();pinSel=null;render();renderInspector()}}
      if(lpLast&&e.pointerId===lpLast.pid)lpLast=null},true))}
  $('#v3').addEventListener('contextmenu',e=>{/* a long-press or right-click on a control over the 3D view (the Sun bar's fields, say) is not a press on the model behind it */if(e.target!==$('#v3c')){if(!e.target.closest('input,textarea,select'))e.preventDefault();return}e.preventDefault();if(WALK.on)return;if(bldView){frontCtx(e);return}if(d3ClickPoly(tool)&&polyPts&&polyPts.length>=2){finishPoly(false);drawD3Overlay();return}if(d3Active()){setTool('select');return}const it=itemAt(e);const g=floorAt(e);ctxFrom3D(e,it,g)});
  /* ---- draw on the ground plane in 3D ---- */
  /* a second finger while a shape is being drawn: nothing is drawn, and the view waits until both have lifted */let d3two=false;const d3twoEnd=e=>{if(d3two&&!FNG.size){d3two=false;controls.enabled=true;e.stopPropagation()}};
  $('#v3').addEventListener('pointerdown',e=>{if(e.target!==cv||WALK.on||bldView||e.button!==0||!d3Active())return;if(many(e)){d3down=null;if(d3drag||d3two){d3drag=null;d3two=true;e.stopPropagation();drawD3Overlay()}return}d3two=false;const w=floorAt(e);if(!w)return;
    if(d3RectTool(tool)||tool==='measure'||tool==='section'){e.stopPropagation();controls.enabled=false;const a=(P.snap&&!altDown&&!ctrlDown&&tool!=='section')?[snapV(w[0]),snapV(w[1])]:[Math.round(w[0]),Math.round(w[1])];d3drag={mode:tool,a,b:a.slice()};try{capPtr(cv,e.pointerId)}catch(x){}drawD3Overlay();return}
    if(d3ClickPoly(tool)){d3down={x:e.clientX,y:e.clientY};/* decide click vs orbit on pointerup */}
  },true);
  $('#v3').addEventListener('pointermove',e=>{if(e.target===cv&&!WALK.on&&!bldView&&e.pointerType==='mouse'){const g=floorAt(e);if(g)lastW=[Math.round(g[0]),Math.round(g[1])]}if(!d3Active())return;const w=floorAt(e);if(w)lastW3=w;
    if(d3drag){e.stopPropagation();/* pointer off the ground (sky, or outside the view): keep the last point */if(!w){drawD3Overlay();return}d3drag.b=(tool==='measure'&&e.shiftKey)?(Math.abs(w[0]-d3drag.a[0])>Math.abs(w[1]-d3drag.a[1])?[Math.round(w[0]),d3drag.a[1]]:[d3drag.a[0],Math.round(w[1])]):((P.snap&&!altDown&&!ctrlDown&&tool!=='section')?[snapV(w[0]),snapV(w[1])]:[Math.round(w[0]),Math.round(w[1])]);drawD3Overlay();return}
    drawD3Overlay();
  },true);
  const d3Up=e=>{if(e.button!==0)return;
    if(d3drag){e.stopPropagation();const d=d3drag;d3drag=null;controls.enabled=true;
      if(d.mode==='measure'){if(Math.hypot(d.b[0]-d.a[0],d.b[1]-d.a[1])>10){addObjs([{id:uid(),t:'dim',a:d.a,b:d.b,gid:null}],false);build3D()}}
      else if(d.mode==='section'){if(Math.hypot(d.b[0]-d.a[0],d.b[1]-d.a[1])>200){const w=secPlace(d.a,d.b);sectionApply();sectionBar();if(w==='B')toast('Section B set: the drawing sheets cut B-B here. The 3D slice stays on section A')}}
      else d3FinishRect(d.mode,d.a,d.b);
      drawD3Overlay();return}
    if(d3down&&d3ClickPoly(tool)){const moved=Math.hypot(e.clientX-d3down.x,e.clientY-d3down.y)>5;d3down=null;if(moved)return;/* was an orbit */
      const w=floorAt(e);if(!w)return;
      if(tool==='trunk'&&svcKind()==='riser'){svcPlaceRiser(d3Next(w));drawD3Overlay();return}
      if(polyPts&&polyPts.length>=2){const p0=projG(polyPts[0][0],polyPts[0][1]),cur=[e.clientX-$('#v3c').getBoundingClientRect().left,e.clientY-$('#v3c').getBoundingClientRect().top];if(Math.hypot(p0[0]-cur[0],p0[1]-cur[1])<12){finishPoly(true);drawD3Overlay();return}}
      const np=d3Next(w);if(!polyPts)polyPts=[np];else polyPts.push(np);lastW3=w;drawD3Overlay();polyBar();escSync()}
  };
  cv.addEventListener('pointerup',d3Up,true);['pointerup','pointercancel'].forEach(t=>cv.addEventListener(t,d3twoEnd,true));
  controls.addEventListener('change',()=>{if(d3Active())drawD3Overlay()});
  $('#v3').addEventListener('dblclick',e=>{if(d3ClickPoly(tool)&&polyPts&&polyPts.length>=2){e.preventDefault();e.stopPropagation();finishPoly(tool==='shape-poly'&&polyPts.length>=3);drawD3Overlay();return}
    /* double-click a wall in 3D adds a corner where you clicked, as in 2D */
    if(tool==='select'&&!WALK.on){const r=cv.getBoundingClientRect();const rc=new THREE.Raycaster();rc.setFromCamera(new THREE.Vector2(((e.clientX-r.left)/r.width)*2-1,-((e.clientY-r.top)/r.height)*2+1),camera);
      const h=rc.intersectObjects(group.children,true).find(h=>{let o=h.object;while(o&&!o.userData.id)o=o.parent;return!!o});if(!h)return;let m=h.object;while(m&&!m.userData.id)m=m.parent;const o=byId(m.userData.id);/* a block of a site opens, as in 2D */if(isBlk(o)){blkEnter(o);return}
      if(o&&o.t==='wall'&&!o.site){/* where the ray crosses the wall's own vertical plane (the mesh hit point can be off for long extrusions) */
        const O=rc.ray.origin,D=rc.ray.direction,k=0.001,H=num(o.h,3000)*k+0.2;let best=null;const pp=o.pts.concat(o.closed?[o.pts[0]]:[]);
        for(let i=0;i<pp.length-1;i++){const ax=pp[i][0]*k,az=pp[i][1]*k,bx=pp[i+1][0]*k,bz=pp[i+1][1]*k,nx=-(bz-az),nz=bx-ax,den=nx*D.x+nz*D.z;if(Math.abs(den)<1e-9)continue;
          const t=(nx*(ax-O.x)+nz*(az-O.z))/den;if(t<=0)continue;const qx=O.x+D.x*t,qy=O.y+D.y*t,qz=O.z+D.z*t,L2=(bx-ax)**2+(bz-az)**2,u=((qx-ax)*(bx-ax)+(qz-az)*(bz-az))/L2;
          if(u<0||u>1||qy<-0.05||qy>H)continue;if(!best||t<best.t)best={t,p:[qx/k,qz/k]}}
        if(best&&insertCorner(o,best.p,Math.max(300,(o.th||100)))){e.preventDefault();e.stopPropagation();sel=new Set([o.id]);render();renderInspector();build3D();toast('Corner added. Drag the dot to move it.')}}}},true);
  $('#v3').addEventListener('pointerdown',e=>{if(mv3||e.target!==cv||WALK.on||bldView||tool==='place'||tool==='paint'||tool==='walltype'||d3Active()||e.button!==0)return;if(e.pointerType==='touch'&&PEN_SEEN)return;const it=itemAt(e);if(!it||it.t!=='item')return;const p=floorAt(e);if(!p)return;
    e.stopPropagation();const grp=e.altKey?[it]:groupOf(it);
    if(addMod(e)){grp.forEach(x=>sel.has(x.id)?sel.delete(x.id):sel.add(x.id));renderInspector();sel3DApply();return}
    if(!sel.has(it.id)){sel=new Set(grp.map(x=>x.id));renderInspector();sel3DApply()}
    /* the whole selection goes, as on the plan: a group's walls, rooms and labels too */const{list,held}=mv3List();if(!list.length)return;mv3=mv3Take(list,group.children,p,e.pointerId);mv3.held=held;mv3.seats=mv3Seats(mv3);try{capPtr(cv,e.pointerId)}catch(err){}},true);
  /* a second finger while a 3D move is under way locks it to one axis (as on the plan); it never reaches the orbit controls */
  cv.addEventListener('pointerdown',e=>{if(mv3&&e.pointerId!==mv3.pid&&e.pointerType!=='mouse'&&mv3.hold==null){mv3.hold=e.pointerId;e.stopPropagation();e.preventDefault();toast('Axis locked · lift the second finger to free')}},true);
  cv.addEventListener('pointermove',e=>{if(!mv3)return;if(e.pointerId!==mv3.pid){if(e.pointerId===mv3.hold)e.stopPropagation();return}const p=floorAt(e);if(!p)return;let dx=p[0]-mv3.p0[0],dy=p[1]-mv3.p0[1];
    if(!mv3.moved){if(Math.hypot(dx,dy)<30)return;mv3.moved=true;pushPast(snapState());future=[]}
    if(P.snap){dx=Math.round(dx/P.snapSize)*P.snapSize;dy=Math.round(dy/P.snapSize)*P.snapSize}
    if(P.osnap&&!e.altKey){const r=objSnap(mv3.orig,dx,dy);dx=r[0];dy=r[1]}
    if(e.shiftKey||mv3.hold!=null){if(Math.abs(dx)>=Math.abs(dy))dy=0;else dx=0}
    mv3.dx=dx;mv3.dy=dy;const s=0.001;mv3.orig.forEach(([id,o0])=>{const g=mv3.gs[id];if(!g)return;const o=byId(id);
      if(mv3.seats&&(isWallMount(o)||isDoorish(o))&&!e.altKey&&!carpRiding(o0,mv3.orig)){const t=clone(o0);if(seatWindow(t,[o0.x+dx,o0.y+dy],600,mv3.cur&&mv3.cur[id]!==undefined?mv3.cur[id]:((mv3.cur=mv3.cur||{})[id]=wallAt([o0.x,o0.y],60)))){g.position.set(t.x*s,mv3Lift(mv3,o0,t.x,t.y)*s,t.y*s);g.rotation.y=-(t.r||0)*Math.PI/180;mv3.seat=mv3.seat||{};mv3.seat[id]=t;return}}if(mv3.seat)delete mv3.seat[id];g.position.set((o0.x+dx)*s,mv3Lift(mv3,o0,o0.x+dx,o0.y+dy)*s,(o0.y+dy)*s)});mv3Rest(mv3,dx,dy);
    {const f=(mv3.orig.find(q=>q[0]===mv3.id)||mv3.orig[0])[1];$('#coords').textContent=`${fmt(f.x+dx)}, ${fmt(f.y+dy)} mm`}});
  const end3=e=>{if(!mv3)return;if(e&&e.pointerId!==mv3.pid){if(e.pointerId===mv3.hold){mv3.hold=null;e.stopPropagation()}return}const m=mv3;mv3=null;down=null;if(!m.moved)return;if(m.held)lockMsg();m.orig.forEach(([id,o0])=>{const o=byId(id);if(!o)return;moveObj(o,o0,m.dx,m.dy);const t=m.seat&&m.seat[id];if(t){o.x=t.x;o.y=t.y;o.r=t.r;o.d=t.d}});clashDirty=true;markDirty();render();renderInspector();build3D()};
  cv.addEventListener('pointerup',end3,true);cv.addEventListener('pointercancel',end3,true);
  /* placing in 3D with a mouse or Pencil: a click places one, press and drag lays out a row or grid (as on the plan). Runs on the wrapper so the orbit control never sees it */
  let arr3=null;const v3w=$('#v3');
  const arr3Off=()=>{if(!arr3)return;try{cv.releasePointerCapture(arr3.pid)}catch(err){}arr3=null;T3.controls.enabled=true;ghost3D(null)};
  v3w.addEventListener('pointerdown',e=>{if(e.target!==cv||tool!=='place'||!placeLib||WALK.on||bldView||e.button!==0)return;if(e.pointerType==='touch')return;
    if(placeLib.missing){e.stopPropagation();return toast('This set uses items that are not in the library.')}if(placeLib.shape==='window'||placeLib.shape==='fcuw')return;
    const p=floorAt(e);if(!p)return;e.stopPropagation();e.preventDefault();const gh=ghostAt(p,e.altKey);/* a wall item goes on one at a time, onto the wall nearest the click */if(libWall(placeLib)){addObjs(gh.objs,null);build3D();return}arr3={pid:e.pointerId,gh,a:p,b:p,sx:e.clientX,sy:e.clientY,moved:false};T3.controls.enabled=false;try{capPtr(cv,e.pointerId)}catch(err){}},true);
  v3w.addEventListener('pointermove',e=>{if(!arr3||e.pointerId!==arr3.pid)return;e.stopPropagation();const p=floorAt(e);if(!p)return;arr3.b=p;
    if(!arr3.moved&&Math.hypot(e.clientX-arr3.sx,e.clientY-arr3.sy)>6)arr3.moved=true;if(arr3.moved){const cs=arrCopies(arr3);ghost3D(cs.flat());$('#coords').textContent=`${cs.length} × ${placeLib.name}`}},true);
  v3w.addEventListener('pointerup',e=>{if(!arr3||e.pointerId!==arr3.pid)return;e.stopPropagation();const d=arr3;arr3Off();const list=d.moved?arrCopies(d).flat():d.gh.objs;addObjs(list,null);if(d.moved)toast(`Placed ${arrCopies(d).length} × ${placeLib?placeLib.name:'item'}`);build3D()},true);
  v3w.addEventListener('pointercancel',e=>{if(arr3&&e.pointerId===arr3.pid)arr3Off()},true);
  cv.addEventListener('pointerup',e=>{if(WALK.on){down=null;return}if(e.defaultPrevented)return;if(!down||Math.hypot(e.clientX-down[0],e.clientY-down[1])>4||e.button!==0)return;down=null;
    if(d3TapTool(tool)){const w=floorAt(e);if(!w)return;const p=[Math.round(w[0]),Math.round(w[1])];
      if(tool==='pin'){checkpoint();S.pins=S.pins||[];const pin=newPin(p[0],p[1]);S.pins.push(pin);markDirty();setTool('select');build3D();openPin(pin.id);/* said plainly: the pin is kept, and 3D does not draw pins yet */toast(`Pin ${Number(pinNo(pin))||''} is on the plan. Pins do not show in 3D yet.`);return}
      const sw=P.snap?[snapV(p[0]),snapV(p[1])]:p;const o={id:uid(),t:'text',x:sw[0],y:sw[1],text:'Label',size:250,gid:null};addObjs([o],true);setTool('select');showTab('sel');build3D();toast('Label added: type its text in Details. Labels show on the 2D plan and in exports');focusLabelText();return}
    if(tool==='walltype'){wtClick3D(e,cv,camera,group,THREE);return}
    if(tool==='paint'&&bldView){frontPress(e);return}
    if(tool==='paint'){const rr=cv.getBoundingClientRect();const rc=new THREE.Raycaster();rc.setFromCamera(new THREE.Vector2(((e.clientX-rr.left)/rr.width)*2-1,-((e.clientY-rr.top)/rr.height)*2+1),camera);
      const hits=rc.intersectObjects(group.children,true);let mesh=null,top=null,topHit=null;for(const h of hits){let m=h.object;while(m&&!m.userData.id&&!m.userData.paint)m=m.parent;if(m&&(m.userData.id||m.userData.paint)){mesh=m;top=h.object;topHit=h;break}}
      if(mesh&&P.paintFace&&top&&top.userData.fid!=null&&mesh.userData.id){const o=byId(mesh.userData.id),fi=fidAt(top,topHit);if(o){if(e.altKey){try{P.paintCol='#'+top.material.color.getHexString();savePrefs();renderInspector();updateHint();toast('Picked colour')}catch(err){}}else{checkpoint();o.faces=o.faces||{};o.faces[fi]=P.paintCol;markDirty();build3D();render();toast('Face painted')}}return}
      if(mesh){const kind=mesh.userData.paint,o=mesh.userData.id?byId(mesh.userData.id):null;
        if(e.altKey){let c=null;if(kind==='basefloor')c=planFloorCol();else if(o)c=kind==='wall'?((o.t==='wall'?o.col:o.wallCol)||planWallCol()):kind==='floor'?(o.floorCol||planFloorCol()):(o.col||cssColor('--c-'+(CATS[o.cat]||'custom')));if(c){P.paintCol=c;savePrefs();renderInspector();updateHint();toast('Picked colour')}}
        else{checkpoint();if(kind==='basefloor'){S.style=S.style||{};S.style.floor=P.paintCol}else if(o){if(kind==='wall'){if(o.t==='wall')o.col=P.paintCol;else o.wallCol=P.paintCol}else if(kind==='floor')o.floorCol=P.paintCol;else{o.col=P.paintCol;if(o.faces)delete o.faces}}markDirty();clashDirty=true;build3D();render()}}
      return}
    if(bldView){const id=bldPickAt(e);if(id){bldHover(null);/* the plan first: the building is not drawn once more on the way */setView('2d');switchFloor(id)}return}
    if(tool==='addpt'){const o=byId(addPtFor),p=floorAt(e);if(o&&p&&insertCorner(o,p,1500)){sel=new Set([o.id]);render();renderInspector();build3D();toast('Point added. Drag the dot to move it.')}else toast('Click on the line itself to add a point');return}
    if(tool==='place'&&placeLib){const p=floorAt(e);if(!p)return;if(placeLib.missing)return toast('This set uses items that are not in the library.');const gh=ghostAt(p,e.altKey);addObjs(gh.objs,null);return}
    const r=cv.getBoundingClientRect();const v=new THREE.Vector2(((e.clientX-r.left)/r.width)*2-1,-((e.clientY-r.top)/r.height)*2+1);const rc=new THREE.Raycaster();rc.setFromCamera(v,camera);
    const hit=rc.intersectObjects(group.children,true).find(h=>{let o=h.object;while(o&&!o.userData.id)o=o.parent;return!!o});
    if(hit){let o=hit.object;while(o&&!o.userData.id)o=o.parent;const it=byId(o.userData.id);if(it&&!fixed(it)){const g=e.altKey?[it]:groupOf(it);if(addMod(e))g.forEach(x=>sel.has(x.id)?sel.delete(x.id):sel.add(x.id));else sel=new Set(g.map(x=>x.id))}}
    else if(!e.shiftKey)sel.clear();
    /* the selection is shown in place: a click no longer rebuilds the scene */renderInspector();sel3DApply()});
}
/* where the mouse meets the floor, in plan millimetres */
function floorAt(e){const{THREE,camera}=T3;const r=$('#v3c').getBoundingClientRect();const rc=new THREE.Raycaster();rc.setFromCamera(new THREE.Vector2(((e.clientX-r.left)/r.width)*2-1,-((e.clientY-r.top)/r.height)*2+1),camera);
  const o=rc.ray.origin,d=rc.ray.direction;if(Math.abs(d.y)<1e-6)return null;const t=-o.y/d.y;if(t<0)return null;return[(o.x+d.x*t)/0.001,(o.z+d.z*t)/0.001]}
/* see-through preview of what the next click will place */
function ghost3D(objs){if(!T3||!T3.ghost)return;kick3D();const{THREE}=T3,G=T3.ghost,s=0.001;G.children.slice().forEach(c=>{c.geometry&&c.geometry.dispose();G.remove(c)});if(!objs)return;
  const m=T3.ghostMat||(T3.ghostMat=new THREE.MeshBasicMaterial({color:new THREE.Color(cssColor('--accent')),transparent:true,opacity:0.35,depthWrite:false}));
  objs.forEach(o=>{const h=Math.max(30,o.h||750);bodyLocal(o).forEach(p=>{const sh=new THREE.Shape(p.map(q=>new THREE.Vector2(q[0]*s,-q[1]*s)));const geo=new THREE.ExtrudeGeometry(sh,{depth:h*s,bevelEnabled:false});geo.rotateX(-Math.PI/2);const me=new THREE.Mesh(geo,m);me.position.set(o.x*s,(isCeil(o)?0:+o.z||0)*s,o.y*s);me.rotation.y=-(o.r||0)*Math.PI/180;G.add(me)})})}
function size3D(){if(!T3)return;const r=$('#v3').getBoundingClientRect();T3.renderer.setSize(Math.max(1,r.width),Math.max(1,r.height),false);T3.camera.aspect=r.width/Math.max(1,r.height);T3.camera.updateProjectionMatrix();kick3D()}
function schedule3D(){if(!is3D)return;clearTimeout(t3Timer);t3Timer=setTimeout(build3D,60)}
/* ---- the selection in 3D, shown in place ----
   A selected object's materials that are marked to glow (userData.hl, see stdMat) are swapped for a glowing copy, and a single selected wall or room
   gets its corner dots; deselecting puts the plain materials back and takes the dots away. Nothing is rebuilt, so a click costs a few milliseconds
   instead of a whole build (11 Dec 2026). Every build starts from the plain scene and ends by calling this. */
function hl3DReset(){if(!T3)return;(T3.hlOn||[]).forEach(([m,b])=>{m.material=b});T3.hlOn=[];if(T3.hlC){T3.hlC.forEach(c=>c.dispose());T3.hlC.clear()}}
function hlMat(b){const{THREE}=T3;let c=T3.hlC.get(b);if(!c){c=b.clone();T3.hlC.set(b,c)}
  /* follow what X-ray and the hidden-line style have done to the plain material since */const tr=c.transparent!==b.transparent;if(c.color&&b.color)c.color.copy(b.color);c.transparent=b.transparent;c.opacity=b.opacity;c.depthWrite=b.depthWrite;if(tr)c.needsUpdate=true;
  const H=b.userData.hl,two=Array.isArray(H);if(c.emissive){c.emissive.copy(new THREE.Color(two?H[0]:T3.hlAcc).convertSRGBToLinear());c.emissiveIntensity=two?H[1]:H}
  if(typeof suXmats!=='undefined'&&suXmats.has(b)&&!suXmats.has(c))suXmats.set(c,suXmats.get(b));if(typeof suStyleMats!=='undefined'&&suStyleMats.has(b)&&!suStyleMats.has(c))suStyleMats.set(c,suStyleMats.get(b));
  return c}
function sel3DApply(){if(!T3||!T3.group)return;const{THREE}=T3,G=T3.group,s=0.001;if(!T3.hlC)T3.hlC=new Map();
  (T3.hlOn||[]).forEach(([m,b])=>{if(m.material===T3.hlC.get(b))m.material=b});T3.hlOn=[];
  G.children.filter(c=>c.userData.selDot).forEach(c=>{G.remove(c);c.geometry.dispose();c.material.dispose()});
  if(sel.size){const on=[];let batched=bldNeedsOwn();
    const walk=(o,id)=>{if(o.userData.id)id=o.userData.id;if(id&&o.isMesh&&!o.userData.batch&&sel.has(id)){if(o.userData.batched)batched=true;const b=o.material;if(b&&!Array.isArray(b)&&b.userData&&b.userData.hl!=null)on.push([o,b])}for(const c of o.children)walk(c,id)};
    walk(G,null);
    /* a big plan draws furniture that is not selected as one batch: an item picked out of it needs a build that leaves it out */
    if(batched&&!T3.hlBuild){T3.hlBuild=true;try{build3D()}finally{T3.hlBuild=false}return}
    T3.hlAcc=cssColor('--accent');on.forEach(([m,b])=>{m.material=hlMat(b);T3.hlOn.push([m,b])});
    /* corner dots to drag, for one selected wall or room (not in Walk or the Building view) */
    if(sel.size===1&&!WALK.on&&!bldView&&T3.span){const o=byId([...sel][0]);
      const dot=(p,i,y,r)=>{const hm=new THREE.Mesh(new THREE.SphereGeometry(r,16,12),new THREE.MeshBasicMaterial({color:new THREE.Color(T3.hlAcc),depthTest:false}));hm.renderOrder=10;hm.position.set(p[0]*s,y*s,p[1]*s);hm.userData.vh={id:o.id,i};hm.userData.noExport=true;hm.userData.selDot=true;G.add(hm)};
      if(o&&o.t==='wall'&&o.site){if(LY('site')&&o.pts&&o.pts.length>=2)o.pts.forEach((p,i)=>dot(p,i,o.site==='fence'?(+o.h||2400)+300:300,Math.max(450*s,T3.span*0.008)))}
      else if(o&&(o.t==='room'||o.t==='wall')&&!fixed(o)&&!(o.t==='room'&&o.link)&&o.pts){const hy=Math.min(Math.max(T3.wallH||0,0),2800)+250;o.pts.forEach((p,i)=>dot(p,i,hy,Math.max(300*s,T3.span*0.006)))}}}
  T3.need=true;T3.last=performance.now()}
function clear3D(group){mat3Next();group.traverse(o=>{if(o.geometry)o.geometry.dispose();if(o.isInstancedMesh)o.dispose();if(o.material){const ms=Array.isArray(o.material)?o.material:[o.material];ms.forEach(m=>{if(m.map&&!(T3&&T3.uTex&&m.map===T3.uTex.tex))m.map.dispose();mat3Drop(m)})}});group.clear()}
/* tg/opts: the Building view builds each floor into its own group: no ground, grid, underlay or framing, walls up to the slab, furniture optional */
function build3D(tg,opts){/* while a batch of AI commands runs the drawing waits for its end (471-tower.js) */if(!tg&&T3HOLD){T3DUE=true;return}if(!tg&&d3Late())return;/* the building is being played (498-xray-c-play.js): the picture put aside comes back first */if(!tg&&BX.play)bxStop();if(!tg){B3N++;try{suStyleOff()}catch(e){}hl3DReset();/* the service pieces that clash are tinted red */try{svc3DIds=svcClashIdSet()}catch(e){svc3DIds=new Set()}}/* while the browser has taken the graphics away nothing can be built: three.js throws on a lost context. The scene is rebuilt when it comes back */if(T3&&T3.renderer&&T3.renderer.getContext().isContextLost()){T3.rebuildOnRestore=true;return}
  if(!T3)return;if(!tg)cssHold();if(bldView&&!tg){const r=/* X-ray (498-xray-a-scene.js) shows every trade, whatever the Tags hide */BV.xray?bxHold(buildBld3D):buildBld3D();/* Hidden line and Sketchy (390): X-ray has a look of its own */if(!BV.xray&&typeof SU!=='undefined'&&SU)try{suStyleApply()}catch(e){console.warn(e)}sel3DApply();built3D();bxKeyDraw();return r}if(!tg){/* one floor: no X-ray of the building, and no key to it */T3.bx=null;BX.lite=false;bxKeyDraw()}opts=opts||{};/* opts.xr: only the frame and the services of this floor, for X-ray in the Building view (498-xray-a-scene.js) */const xr=!!opts.xr,{dir,scene}=T3,THREE=xr?bxLow():T3.THREE;const group=tg||T3.group,sub=!!tg;const s=0.001;
  if(!sub&&!bldView)devSync();
  if(!sub){T3.cy=0;bldLabels(null)}
  if(!sub)mat3Next();if(!sub)group.traverse(o=>{if(o.geometry)o.geometry.dispose();if(o.isInstancedMesh)o.dispose();if(o.material){const ms=Array.isArray(o.material)?o.material:[o.material];ms.forEach(m=>{if(m.map&&!m.map.__keep&&!(T3.uTex&&m.map===T3.uTex.tex))m.map.dispose();mat3Drop(m)})}});
  /* shadow detail follows the sun study: 2048 for a study, 1024 for everyday depth cues (half the shadow-pass cost) */
  if(!sub){const want=T3.lowGPU?(SUN.on?1024:512):(SUN.on?2048:1024);if(dir.shadow.mapSize.x!==want){dir.shadow.mapSize.set(want,want);if(dir.shadow.map){dir.shadow.map.dispose();dir.shadow.map=null}}}
  if(!sub){group.clear();T3.cols=[];T3.doorPiv={};T3.liftPiv={}}
  const dark=isDark();scene.background=new THREE.Color(WALK.on&&!sub?(dark?'#22313f':'#cfe3f2'):cssColor('--paper')).convertSRGBToLinear();
  const cache=sub?(opts.cache||{}):{};
  const mat=(col,opt)=>{const k=col+'|'+(opt?JSON.stringify(opt):'');if(!cache[k]){const o=Object.assign({roughness:0.85,metalness:0.02},opt||{});o.color=new THREE.Color(col).convertSRGBToLinear();if(opt&&opt.emissive)o.emissive=new THREE.Color(opt.emissive).convertSRGBToLinear();cache[k]=stdMat(o)}return cache[k]};
  const wallCol=dark?'#56626f':'#e9ecef',floorCol=cssColor('--room'),legCol=dark?'#a7b2bd':'#3d4855',accent=cssColor('--accent');
  const pts=[];S.objs.forEach(o=>{if(visible(o)&&!lookFar(o)){const b=objBox(o);pts.push([b.x0,b.y0],[b.x1,b.y1])}});
  const u=S.underlay,showU=!!(u&&u.src&&u.visible!==false&&LY('under'));
  if(showU&&!(u.map&&pts.length))pts.push([u.x,u.y],[u.x+u.w*u.mpp,u.y+u.h*u.mpp]);
  const B=pts.length?bboxPts(pts):{x0:-5000,y0:-5000,x1:5000,y1:5000};
  const cx=(B.x0+B.x1)/2,cy=(B.y0+B.y1)/2,span=Math.max(B.x1-B.x0,B.y1-B.y0,4000);
  const gsz=span*1.6*s;
  const lvW=S.bld?S.bld.levels.indexOf(bldLevel(S)):0;const downs=(!sub&&WALK.on&&S.bld&&lvW>0)?S.objs.filter(c=>isCore(c)&&c.shape==='stair'&&coreUp(S.bld,c,lvW-1)):[];
  /* on an upper floor in Walk the ground lies as far below as the floor is high, so a window shows it from above; the 3D view of one floor keeps the floor standing on the lawn, as a drawing of that floor alone */const gDrop=!sub&&WALK.on&&!WALK.roof&&S.bld&&bldLevel(S).kind!=='B'?Math.max(0,(levelStack(S.bld)[lvW]||{}).ffl||0):0;
  if(!sub){const gq=Math.max((WALK.on?gsz*4:gsz)/s/2,gDrop?Math.min(450000,300000+gDrop*4):0),gpoly=[[cx-gq,cy-gq],[cx+gq,cy-gq],[cx+gq,cy+gq],[cx-gq,cy+gq]],gsh=new THREE.Shape(gpoly.map(p=>new THREE.Vector2((p[0]-cx)*s,-(p[1]-cy)*s)));if(downs.length)coreHoles(gsh,downs.map(c=>Object.assign({},c,{x:c.x-cx,y:c.y-cy})),gpoly.map(p=>[p[0]-cx,p[1]-cy]));const gg=new THREE.ShapeGeometry(gsh);gg.rotateX(-Math.PI/2);const ground=new THREE.Mesh(gg,mat(dark?'#3b4436':'#b9c4a4',LY('site')&&S.objs.some(o=>isPaving(o)&&!o.fl)?PV_GROUND:undefined));ground.position.set(cx*s,-0.03-gDrop*s,cy*s);ground.userData.ground=true;ground.receiveShadow=true;ground.userData.noExport=true;group.add(ground)}
  if(!sub&&LY('grid')&&!(LY('site')&&S.objs.some(isSite))&&!(WALK.on&&fxOn())){const n=Math.max(2,Math.min(400,Math.round(gsz/(P.grid*s))));const gh=new THREE.GridHelper(n*P.grid*s,n,new THREE.Color(cssColor('--grid-major')).convertSRGBToLinear(),new THREE.Color(cssColor('--grid')).convertSRGBToLinear());gh.position.set(cx*s,-0.02-gDrop*s,cy*s);group.add(gh);
    /* SketchUp's axes in 3D: red and green on the ground, blue straight up; solid on one side of the origin, dotted on the other */if(P.axes!==false){const E=200,ax=(to,col,dash)=>{const g=new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(0,0.01,0),new THREE.Vector3(to[0],to[1]+0.01,to[2])]),m=dash?new THREE.LineDashedMaterial({color:col,dashSize:0.25,gapSize:0.35}):new THREE.LineBasicMaterial({color:col});const l=new THREE.Line(g,m);if(dash)l.computeLineDistances();l.userData.axis=true;l.position.y=-gDrop*s;group.add(l)};
      ax([E,0,0],0xe53935);ax([-E,0,0],0xe53935,1);ax([0,0,-E],0x2e9e44);ax([0,0,E],0x2e9e44,1);ax([0,E,0],0x2f6fd0);ax([0,-E,0],0x2f6fd0,1)}}
  if(showU&&!sub){if(!T3.uTex||T3.uTex.src!==u.src){if(T3.uTex)T3.uTex.tex.dispose();const t=new THREE.TextureLoader().load(u.src,()=>kick3D());t.encoding=THREE.sRGBEncoding;T3.uTex={src:u.src,tex:t}}const tex=T3.uTex.tex;const m=new THREE.MeshBasicMaterial({map:tex,transparent:true,opacity:u.op==null?0.6:u.op,depthWrite:false});const w=u.w*u.mpp*s,h=u.h*u.mpp*s;const pl=new THREE.Mesh(new THREE.PlaneGeometry(w,h),m);pl.rotation.x=-Math.PI/2;if(u.rot)pl.rotation.z=-u.rot*Math.PI/180;pl.position.set(u.x*s+w/2,0.002,u.y*s+h/2);pl.renderOrder=1;pl.userData.noExport=true;group.add(pl)}
  const rooms=LY('walls')&&!xr?S.objs.filter(o=>o.t==='room'&&!(o.court&&opts.noCourt)):[],/* a court has a floor of its own on the ground only; from the floors above you look down into it */noFl=o=>o.hole||o.court&&!sub&&S.bld&&S.bld.levels.indexOf(bldLevel(S))>groundI(S.bld);
  /* floor slab under the whole building in the plan floor colour, so corridors, doorways and spaces that are not rooms are coloured too */
  const customFloor=!!(S.style&&S.style.floor);
  (xr?[]:floorPlate()).forEach(poly=>{const sh=new THREE.Shape(poly.map(p=>new THREE.Vector2(p[0]*s,-p[1]*s)));coreHoles(sh,downs,poly);/* the opening over a hall two storeys high has no floor (469-hall-height.js) */rooms.forEach(o=>{if(!o.hole||!o.pts)return;const c=o.pts.reduce((a,p)=>[a[0]+p[0]/o.pts.length,a[1]+p[1]/o.pts.length],[0,0]);if(pointInPoly(c[0],c[1],poly))sh.holes.push(new THREE.Path(o.pts.map(p=>{const v=[p[0]+Math.sign(c[0]-p[0])*30,p[1]+Math.sign(c[1]-p[1])*30];return new THREE.Vector2(v[0]*s,-v[1]*s)})))});const g=new THREE.ShapeGeometry(sh);g.rotateX(-Math.PI/2);const thin=showU&&!customFloor&&!sub,bc=!customFloor&&sub&&rooms.some(carFloor)?CAR_FLOOR:planFloorCol(),bk='baseplate|'+bc+'|'+thin,m=new THREE.Mesh(g,cache[bk]||(cache[bk]=sinkMat(stdMat(Object.assign({roughness:0.85,metalness:0.02,color:new THREE.Color(bc).convertSRGBToLinear()},thin?{transparent:true,opacity:0.3}:{})),3)));m.position.y=0.0005;m.receiveShadow=true;if(!sub)m.userData.paint='basefloor';group.add(m)});
  /* room floors on top; a chosen colour stays solid even with the drawing showing */
  /* a room inside a larger one: its floor sits a hair higher so the two never flicker, and the smaller one shows (26 Nov 2026) */
  const lift=floorRank(rooms);
  rooms.forEach(o=>{if(noFl(o))return;const zc=zoneVis(o)?ZONE_BY[o.zone][o.zone==='white'?2:3]:null;const custom=!!(zc||o.floorCol||customFloor);const sh=new THREE.Shape(o.pts.map(p=>new THREE.Vector2(p[0]*s,-p[1]*s)));coreHoles(sh,downs,o.pts);const g=new THREE.ShapeGeometry(sh);g.rotateX(-Math.PI/2);const ry=o.raise>0?o.raise:0;/* a room floor lies a millimetre over the floor slab: the graphics card is told to draw it in front (polygon offset), or the two flicker once the floor is painted another colour (iPad, 27 Nov 2026). Not the floor of a courtyard: seen from 40 m its grass was drawn over the paving and the beds that lie on it (25 Dec 2026) */const m=new THREE.Mesh(g,mat(zc||o.floorCol||(sub&&o.outdoor&&!customFloor?/* a deck or a balcony lies in the full sun of the Building view, where the plan's near white floor is only glare */'#cfcac0':sub&&!customFloor&&carFloor(o)?CAR_FLOOR:planFloorCol()),Object.assign({polygonOffset:true,polygonOffsetFactor:o.court&&!showU?0:-2,polygonOffsetUnits:-2-Math.min(40,lift.get(o.id)||0)},showU&&!custom&&!sub?{transparent:true,opacity:0.3}:{})));/* its finish: carpet, stone, tiles (495-finishes.js) */if((!sub||o.outdoor)&&!zc&&!(!showU&&fxFloor(o,m,cache,sub)))m.material=finFloor(o,m.material);m.position.y=ry*s+0.001+Math.min(40,lift.get(o.id)||0)*0.0003;m.receiveShadow=true;if(!sub){m.userData.id=o.id;m.userData.paint='floor'}group.add(m);if(ry>0){const sc=mat(o.floorCol||(dark?'#5a636c':'#aeb4bb'));for(let i=0;i<o.pts.length;i++){const a=o.pts[i],bq=o.pts[(i+1)%o.pts.length],L=Math.hypot(bq[0]-a[0],bq[1]-a[1]);if(L<1)continue;const sk=new THREE.Mesh(new THREE.BoxGeometry(L*s,ry*s,40*s),sc);sk.position.set((a[0]+bq[0])/2*s,ry/2*s,(a[1]+bq[1])/2*s);sk.rotation.y=-Math.atan2(bq[1]-a[1],bq[0]-a[0]);sk.castShadow=true;sk.receiveShadow=true;group.add(sk)}}});
  // walls, deduplicated, with door openings
  const doors=S.objs.filter(o=>isOpening(o)&&visible(o)).concat(portHoles(S.objs),!sub&&!homesOn()&&fxOn()?fwLiftWay():[]);
  const ceilH=opts.ceil!=null?opts.ceil:(S.bld?lvVal(S.bld,bldLevel(S),'ceiling'):2800);
  /* the slab soffit above this floor: its ceiling plus its ceiling void (the Building view passes both as its wall height) */
  const sofH=opts.ceil!=null&&opts.wallH!=null?Math.max(ceilH,opts.wallH):ceilH+Math.max(0,S.bld?lvVal(S.bld,bldLevel(S),'void'):BLD_DEF.void);
  /* a door or window head is capped at the floor's ceiling height, or at the slab soffit where the room on either side is open to it */
  const openV=d=>{const cap=fcCapAt(d.x,d.y,d.r,ceilH,sofH);if(!isWin(d))return[0,doorH(d,cap)];const s0=Math.max(0,d.sill||0);return[s0,d.h>0?Math.min(s0+d.h,cap):cap]};
  const segMap=new Map();const key=p=>Math.round(p[0])+','+Math.round(p[1]);
  const addSeg=(a,b,th,col,id,h)=>{const k1=key(a)+'|'+key(b),k2=key(b)+'|'+key(a),was=segMap.get(k1)||segMap.get(k2);if(was){if(was[8]!=null)was[8]=h>0?Math.max(was[8],h):null}else segMap.set(k1,[a,b,th,col,id,undefined,undefined,undefined,h>0?h:null])};
  const wsg=rooms.some(o=>o.sg)?rsWalls(S.objs).flatMap(w=>wallSegs(w)):[];
  rooms.forEach(o=>{if(o.nowall)return;for(let i=0;i<o.pts.length;i++){const a=o.pts[i],b=o.pts[(i+1)%o.pts.length];if(o.sg&&rsEdgeOnWall(a,b,wsg))continue;addSeg(a,b,Math.max(P.wall||0,60),o.wallCol,o.id)}});
  if(LY('walls')&&!xr)S.objs.filter(o=>o.t==='wall'&&!o.site).forEach(o=>wallSegs(o).forEach(([a,b])=>addSeg(a,b,Math.max(o.th||0,40),o.col,o.id,+o.h)));
  /* in Walk the third Walls choice is not Hidden (walking through a floor with no walls shows nothing): it keeps the walls and leaves out the ceiling and everything above it (Jeff, 8 Dec 2026) */{const wo=$('#v3-walls option[value=off]');if(wo)wo.textContent=WALK.on?'Hide ceiling and above':'Hidden'}
  const wallH=opts.wallH!=null?opts.wallH:(P.wall3d==='full'||(P.wall3d==='off'&&WALK.on&&!sub))&&S.bld?(WALK.on&&!sub?levelStack(S.bld)[S.bld.levels.indexOf(bldLevel(S))].ftf:lvVal(S.bld,bldLevel(S),'ceiling')):(P.wall3d==='half'?1200:(P.wall3d==='off'?0:2800));let wi=0;
  /* site: roads lie on the grass, fences stand on it */
  if(LY('site')&&!xr)pvModel(group,S.objs.filter(visible),{THREE,mat,s,dark},{id:!sub,sub,ways:S.objs.filter(o=>o.t==='wall'&&o.site),cols:sub?null:T3.cols});
  if(LY('site')&&!xr)S.objs.filter(o=>o.t==='wall'&&o.site&&!isPaving(o)&&o.pts&&o.pts.length>=2).forEach(o=>{const Pp=wallPathPts(o).slice();if(o.closed)Pp.push(Pp[0]);const em={__hl:0.35};
    const sg=new THREE.Group();sg.userData.id=o.id;group.add(sg);const put=(geo,m,x,y,z,ry)=>{const me=new THREE.Mesh(geo,m);me.position.set(x*s,y*s,z*s);if(ry)me.rotation.y=ry;me.receiveShadow=true;me.castShadow=o.site==='fence';sg.add(me);return me};
    if(o.site==='boundary'){if(sub&&landOn()&&!o.col)return;const bm=mat(o.col||'#2e8b57',em);spBnd3D(o,(L,w,x,z,ry)=>put(new THREE.BoxGeometry(L*s,30*s,w*s),bm,x,16,z,ry));return}
    if(o.site==='road'&&grndRoad(sg,o,S.objs,{THREE,mat,dark}))return;if(o.site==='fence'&&grndFence(sg,o,S.objs,{THREE,mat,dark},0,sub?null:T3.cols))return;if(o.site==='road'){const wd=o.th||6000,asp=mat(o.col||(dark?'#3a3f45':'#5b6168'),em),wl=mat('#f2f2ee');
      const crv=siteCurved(o);if(crv&&wd>=4500)roadDashes(o).forEach(([a,b])=>{const L=Math.hypot(b[0]-a[0],b[1]-a[1]);put(new THREE.BoxGeometry((L+10)*s,6*s,120*s),wl,(a[0]+b[0])/2,17,(a[1]+b[1])/2,-Math.atan2(b[1]-a[1],b[0]-a[0])).userData.dash=1});
      for(let i=0;i<Pp.length-1;i++){const a=Pp[i],b=Pp[i+1],L=Math.hypot(b[0]-a[0],b[1]-a[1]);if(L<1)continue;const ux=(b[0]-a[0])/L,uy=(b[1]-a[1])/L,ry=-Math.atan2(uy,ux);
        put(new THREE.BoxGeometry(L*s,25*s,wd*s),asp,(a[0]+b[0])/2,2.5,(a[1]+b[1])/2,ry);
        if(L>3000&&wd>=4500&&!crv)for(let t=1000;t+2500<L-500;t+=5000)put(new THREE.BoxGeometry(2500*s,6*s,120*s),wl,a[0]+ux*(t+1250),17,a[1]+uy*(t+1250),ry)}
      Pp.forEach((p,i)=>{if(i===0&&!o.closed||i===Pp.length-1)return;put(new THREE.CylinderGeometry(wd/2*s,wd/2*s,24*s,32),asp,p[0],2,p[1])})}
    else{const H=+o.h||2400,post=mat(o.col||(dark?'#5a6a5a':'#3f5545'),em),mesh=mat(o.col||(dark?'#6f8a77':'#4d6b57'),Object.assign({transparent:true,opacity:0.45,side:THREE.DoubleSide},em||{}));
      /* gates open a gap in the fence, like doors in a wall */
      const gates=S.objs.filter(g=>g.t==='item'&&g.shape==='gate'&&visible(g)),F=fencePath(o),Fp=F.P;
      for(let i=0;i<Fp.length-1;i++){const a=Fp[i],b=Fp[i+1],L=Math.hypot(b[0]-a[0],b[1]-a[1]);if(L<1)continue;const ux=(b[0]-a[0])/L,uy=(b[1]-a[1])/L,ry=-Math.atan2(uy,ux);
        const gaps=[];gates.forEach(g=>{const dx=g.x-a[0],dy=g.y-a[1],along=dx*ux+dy*uy,perp=Math.abs(-dx*uy+dy*ux),an=(g.r||0)*Math.PI/180,par=Math.abs(Math.cos(an)*ux+Math.sin(an)*uy);if(perp<(o.th||150)/2+(g.d||200)+300&&par>0.88&&along>-g.w/2&&along<L+g.w/2)gaps.push([Math.max(0,along-g.w/2),Math.min(L,along+g.w/2)])});
        gaps.sort((p,q)=>p[0]-q[0]);const spans=[];let cur=0;gaps.forEach(gp=>{if(gp[0]>cur+1)spans.push([cur,gp[0]]);cur=Math.max(cur,gp[1])});if(cur<L-1)spans.push([cur,L]);if(!gaps.length)spans.length=0,spans.push([0,L]);
        spans.forEach(([s0,s1])=>{const sl=s1-s0;if(sl<1)return;const mx=(s0+s1)/2,cx=a[0]+ux*mx,cz=a[1]+uy*mx,n=Math.max(1,Math.ceil(sl/2500));
          for(let k=0;k<=n;k++){const t=s0+k*sl/n;if(fencePost(F,i,t,L))put(new THREE.BoxGeometry(80*s,H*s,80*s),post,a[0]+ux*t,H/2,a[1]+uy*t,ry)}
          put(new THREE.BoxGeometry(sl*s,60*s,50*s),post,cx,H-30,cz,ry);put(new THREE.BoxGeometry(sl*s,50*s,50*s),post,cx,120,cz,ry);
          put(new THREE.PlaneGeometry(sl*s,(H-180)*s),mesh,cx,(H+60)/2,cz,ry);
          if(!sub)T3.cols.push({a:[a[0]+ux*s0,a[1]+uy*s0],b:[a[0]+ux*s1,a[1]+uy*s1],t:Math.max(o.th||150,120)})})}}});
  /* the corner dots of a selected wall or room are added by sel3DApply */
  /* the building's facade (Jeff, 10 Dec 2026): with a glass facade the outside walls are glass, so they are left out here and the facade's glass skin stands in their place */const fLv=S.bld?(opts.lvI!=null?S.bld.levels[opts.lvI]:bldLevel(S)):null,/* a basement has earth against its walls, so none of the building's outside. Asked only of homes and of the frame, so that older plans look as they did */fUnder=!!fLv&&fLv.kind==='B'&&(homesOn()||/^frame/.test(String(facadeAt(S.bld,fLv)))),fk=S.bld&&!fUnder?facadeAt(S.bld,fLv):'render',fRooms=!fUnder&&S.objs.some(o=>o.t==='room'&&o.facade),fCol=fLv&&+fLv.fcol>0&&FAC_COLS[+fLv.fcol]?+fLv.fcol:0,fPl=!fUnder&&(fk!=='render'||fRooms||fCol||facOpt('render','win')||facOpt('render','col')||facOpt('render','walk')||opts.noOut)&&wallH>0?skinPlate():[],fKindOf=id=>{const r=id&&byId(id);return r&&r.t==='room'&&FACADES.some(f=>f[0]===r.facade)?r.facade:fk};
  /* the facade's skin in the 3D and Walk views, as high as the walls are shown (the Building view adds its own, floor by floor, over the slabs too) */const fIn=!sub&&fPl.length?{hs:sofH+40,wins:[],fix:[]}:null;/* before the walls, which are cut where its windows are (460-facade-windows.js) */if(fIn){group.userData.facIn=fIn;const fc=T3.facCache=T3.facCache||{},gi=S.bld.levels.findIndex(x=>x.kind!=='B'),here=S.bld.levels.indexOf(bldLevel(S));const fOps=doorOps(doors,d=>openV(d)[1]);(WALK.on&&!WALK.roof&&fxOn()?(fxMeAt(),fPl.filter(p=>fxMine(cvLoops(p)[0]))):fPl).forEach(poly=>facSkin(group,poly,fOps,0,Math.max(wallH,1),fk+(fCol?'#'+fCol:''),fc,here===gi,S.objs));/* the floor, and in Walk the ceiling, go out to the skin */const cg=WALK.on&&!WALK.roof&&P.wall3d==='full'?[wallH-3].concat(S.oc!==1?[ceilH]:[]):[],cm=cg.length?mat(dark?'#3a4048':'#f3f4f5',{roughness:1,side:THREE.DoubleSide}):null;fPl.flatMap(cvLoops).forEach(q=>{facStrip(group,q,0.4,170,mat(planFloorCol()));cg.forEach(y=>facStrip(group,q,y,170,cm))})}
  /* the frame alone in the Building view (463-struct-e-scheme.js) */if(sub&&strFrameView())segMap.clear();
  const /* a home has its walls inside, and windows where the plan has them, whatever stands before them outside: on one floor and in Walk */fHome=!!fIn&&homesOn()?S.objs.filter(o=>o.t==='room'&&o.home).map(o=>({p:o.pts,b:bboxPts(o.pts)})):[],/* a club room on the same floor keeps the glass it has outside */atHome=(x,y)=>fHome.some(q=>x>q.b.x0-400&&x<q.b.x1+400&&y>q.b.y0-400&&y<q.b.y1+400&&(pointInPoly(x,y,q.p)||q.p.some((v,i)=>segDist(x,y,v,q.p[(i+1)%q.p.length])<330))),/* the wall itself shows in the sides of a doorway: beside finished rooms it is warm white, and not the blue grey of a plan with none. A colour a person chose stays */pwc=!sub&&!dark&&!(S.style&&S.style.wall)&&fxOn()?'#e9e4db':planWallCol(),/* X-ray tells the outside walls from the inside ones */bxPl=sub&&BV.xray&&!xr?skinPlate():null,/* the openings from left to right, so that a wall looks at those near it only */opX=doors.map((d,i)=>[d.x,i]).sort((p,q)=>p[0]-q[0]),opR=doors.reduce((m,d)=>Math.max(m,(+d.w||0)+(+d.d||0)),0),opNear=(x0,x1)=>{let l=0,h=opX.length;while(l<h){const m=l+h>>1;if(opX[m][0]<x0)l=m+1;else h=m}const o=[];for(;l<opX.length&&opX[l][0]<=x1;l++)o.push(opX[l][1]);return o.sort((p,q)=>p-q).map(i=>doors[i])};/* finished rooms have their own sheet on their side of each wall (495-fit-a-finish.js) */const fxW=!sub&&wallH>0&&rooms.some(o=>fxOf(o))?[]:null;if(!sub)T3.fxOn=!!fxW;/* the inside of offices and barracks: 495-work-b-room.js */if(!sub)T3.fw=fxW&&!homesOn()?{glass:[],out:[]}:null;wt3D(segMap).forEach(([a,b,t,wcol,wid,wtk,onA,onB,ownH])=>{
    const L=Math.hypot(b[0]-a[0],b[1]-a[1]);if(L<1)return;const ux=(b[0]-a[0])/L,uy=(b[1]-a[1])/L;
    /* walls shown to the ceiling: a wall of a room that is open to the soffit rises to the soffit *//* and a low wall no higher than it is */const low=lowWall(ownH,ceilH),wTop=low?Math.min(wallH,low):wallH>=ceilH-5&&wallH<sofH&&fcWallOpen(a,b,t,ceilH,sofH)?sofH:wallH;
    const ops=[];opNear(Math.min(a[0],b[0])-opR-t-40,Math.max(a[0],b[0])+opR+t+40).forEach(d=>{/* the facade has its own, larger opening there */if(fIn&&fIn.hide&&fIn.hide.has(d.id))return;const dx=d.x-a[0],dy=d.y-a[1];/* most doors of a floor are nowhere near this wall */{const R=L+d.w+d.d+t+30;if(Math.abs(dx)>R||Math.abs(dy)>R)return}const along=dx*ux+dy*uy,perp=Math.abs(-dx*uy+dy*ux);/* most openings are in another wall: told by the distance alone, before anything dearer */if(along<=-d.w/2||along>=L+d.w/2||perp>=t/2+(isWin(d)?d.d/2:d.d)+30)return;const an=(d.r||0)*Math.PI/180;const par=Math.abs(Math.cos(an)*ux+Math.sin(an)*uy);if(par>0.95){const v=openV(d);ops.push([Math.max(0,along-d.w/2),Math.min(L,along+d.w/2),v[0],v[1],isWin(d)])}});
    /* split the run at every opening edge; each slice keeps the wall that no opening covers */
    const cuts=[...new Set([0,L].concat(ops.flatMap(o=>[o[0],o[1]])))].sort((p,q)=>p-q);const pieces=[];
    for(let ci=0;ci+1<cuts.length;ci++){const p0=cuts[ci],p1=cuts[ci+1];if(p1-p0<1)continue;const mid=(p0+p1)/2;const hs=ops.filter(o=>o[0]<=mid&&o[1]>=mid).map(o=>[o[2],o[3]]).sort((p,q)=>p[0]-q[0]);
      let y=0;hs.forEach(([b0,b1])=>{if(b0>y)pieces.push([p0,p1,y,b0]);y=Math.max(y,b1)});if(y<Math.max(wTop,1))pieces.push([p0,p1,y,Math.max(wTop,1)])}
    if(!sub)ops.forEach(o=>{if(o[4])T3.cols.push({a:[a[0]+ux*o[0],a[1]+uy*o[0]],b:[a[0]+ux*o[1],a[1]+uy*o[1]],t})});
    /* merge slices that end up the same so walls stay single boxes */
    for(let pi=pieces.length-1;pi>0;pi--){const A=pieces[pi-1],B=pieces[pi];if(Math.abs(A[1]-B[0])<0.5&&A[2]===B[2]&&A[3]===B[3]){A[1]=B[1];pieces.splice(pi,1)}}
    const tt=t+(wi++%3)*1.5,fO=fHome.length&&atHome((a[0]+b[0])/2,(a[1]+b[1])/2)?0:fIn?facOpenKind(fKindOf(wid)):+/^(glass|fins)$/.test(fKindOf(wid)),fOut=fPl.length&&(opts.noOut||fO===1||fO===2&&!ops.some(o=>o[4]))&&runIsOutside({a,b,t,L},fPl),fW=fIn&&fIn.wins.length&&!fOut?facOnWall(fIn,a,ux,uy,L,t):[];if(fxW&&fOut&&T3.fw)T3.fw.out.push({a,b,ux,uy,L,t:tt,top:wTop,ops});if(fxW&&!fOut&&wtk!=='glass')fxW.push({a,b,t:tt,top:wTop,holes:ops.map(o=>o.slice(0,4)).concat(fW.map(w=>[w.u0,w.u1,w.y0,w.y1]))});
    pieces.forEach(([p0,p1,h0,h1])=>{if(p0<=0)p0=onA?0:-t/2;if(p1>=L)p1=onB?L:L+t/2;const len=p1-p0;if(len<1)return;if(h0===0&&!sub)T3.cols.push({a:[a[0]+ux*p0,a[1]+uy*p0],b:[a[0]+ux*p1,a[1]+uy*p1],t});if(wallH<=0||h1<=h0)return;if(fOut)return;h1=Math.min(h1,wTop);const fg=fW.length?facWallGeo(p0,p1,h0,h1,tt,fW):null;const m=new THREE.Mesh(fg||new THREE.BoxGeometry(len*s,(h1-h0)*s,tt*s),mat(wcol||wt3DCol(wtk,pwc),wt3DMat(wtk,!sub&&wid?{__hl:0.35}:null)));m.userData.wl=1;if(fg)m.userData.facCut=1;if(wtk)m.userData.wt=wtk;if(bxPl&&runIsOutside({a,b,t,L},bxPl))m.userData.out=1;if(wtk==='glass'){m.renderOrder=2;if(T3.fw)T3.fw.glass.push([a,ux,uy,p0,p1,h0,h1,tt])}if(!sub&&wid){m.userData.id=wid;m.userData.paint='wall'}const mid=(p0+p1)/2;m.position.set((a[0]+ux*mid)*s,((h0+h1)/2)*s,(a[1]+uy*mid)*s);m.rotation.y=-Math.atan2(uy,ux);m.castShadow=wtk!=='glass';m.receiveShadow=true;group.add(m)});
  });
  if(fxW){fxWalls(group,rooms,fxW,{cache,ceil:Math.min(ceilH,wallH),sof:Math.min(sofH,wallH),K:{THREE,mat,s,dark},walk:WALK.on&&!WALK.roof&&P.wall3d==='full',ups:S.bld?S.objs.filter(q=>isCore(q)&&q.shape==='stair'&&coreUp(S.bld,q,S.bld.levels.indexOf(bldLevel(S)))):[]});if(WALK.on&&LY('furn'))softFloor(group,[]);if(T3.fw)fwRooms(group,rooms,{THREE,mat,s,dark},{ceil:Math.min(ceilH,wallH),sof:Math.min(sofH,wallH),cH:ceilH,sH:sofH})}
  if(fIn){fIn.fix.forEach(f=>f());delete group.userData.facIn}
  /* windows in a wall that a glass outside stands in for are not drawn (460-facade-windows.js) */const noWin=fPl.length&&!xr?facGlassWins(S.bld,fLv,fPl,/* the homes facade puts its own window in front of each (498-outside-c-homes.js) */bldView?k=>facAllGlass(k)||isHomesFac(k):null):new Set();
  if(fHome.length)doors.forEach(d=>{if(noWin.has(d.id)&&atHome(d.x,d.y))noWin.delete(d.id)});if(fIn&&fIn.hide)fIn.hide.forEach(id=>noWin.add(id));
  if(gDrop&&LY('walls'))facBelow(group,gDrop,S.bld,lvW,mat);if(fxW&&WALK.on&&!WALK.roof&&LY('walls')){fxAround(group,S.bld,lvW,levelStack(S.bld)[lvW].ftf,mat);fxSky(group)}else if(!sub&&WALK.on&&!WALK.roof)fxSky(group);
  /* sky gardens and truss bridges (496) */if(!sub&&wallH>0&&hasOpen3D(S.objs))openRooms3D(group,S.objs.filter(visible),skinPlate(),T3.facCache=T3.facCache||{},wallH,S.bld?+S.bld.slab||200:200,fk);
  /* floor to floor here, and which floor this is, for cores */
  const lvI=opts.lvI!=null?opts.lvI:(S.bld?S.bld.levels.indexOf(bldLevel(S)):0);const stk=S.bld?levelStack(S.bld):null;const ftfH=opts.ftf!=null?opts.ftf:(stk&&stk[lvI]?stk[lvI].ftf:wallH+1150);
  /* the floor darkens where walls and furniture meet it */if(!sub&&LY('furn')&&wallH>0&&!WALK.on)softFloor(group,T3.cols.filter(c=>c.a));
  if(!sub)S.objs.forEach(o=>{if(o.t==='item'&&visible(o)&&!o.nests&&!isOpening(o)&&!isCeil(o)&&!isBeam(o)&&/* what hangs above head height (a wall speaker, a camera) does not block the walker */!((+o.z||0)>=2000)&&((o.h||0)>=300||/* a wash basin is thin, and hangs at waist height */o.shape==='basin'||isCol(o)||isCore(o)||(isCarp(o)&&carpH(o)>=300))){
    if(isCore(o)&&o.shape==='stair'){const G=stairGeo(o,ftfH);if(S.bld&&coreUp(S.bld,o,lvI)){const hw=G.hw,hd=G.hd,t=150;[rectP(-G.g0/2,-G.hd+G.Ld,G.g0/2,G.hd),rectP(-hw-t,-hd-t,hw+t,-hd),rectP(-hw-t,-hd,-hw,hd),rectP(hw,-hd,hw+t,hd)].forEach(r=>T3.cols.push({poly:toW(o,r)}))}
      /* a stair that comes up to this floor and goes no further: its opening stops the walker on every side but the one he comes up by and goes down by */else if(S.bld&&coreRange(S.bld,o)[0]<lvI)[rectP(-G.hw,-G.hd,G.g0/2,G.hd),rectP(-G.hw,-G.hd,G.hw,-G.hd+G.Ld),rectP(G.hw-20,-G.hd,G.hw,G.hd)].forEach(r=>T3.cols.push({poly:toW(o,r)}));return}
    if(isCore(o)&&o.shape==='lift'){const t=200,hw=o.w/2,hd=o.d/2,oh=Math.min(550,Math.max(60,(o.w-2*t-200)/2));[rectP(-hw,-hd,hw,-hd+t),rectP(-hw,-hd,-hw+t,hd),rectP(hw-t,-hd,hw,hd),rectP(-hw,hd-t,-oh,hd),rectP(oh,hd-t,hw,hd)].forEach(r=>T3.cols.push({poly:toW(o,r)}));return}
    /* trees: only the trunk blocks the walker, so you can walk under the canopy (shrubs under 1.5 m stay solid) */
    if(o.shape==='tree'&&(o.h||0)>=1500){const r=Math.max(60,Math.min(o.w,o.d)/2*0.05)+40;T3.cols.push({poly:toW(o,rectP(-r,-r,r,r))});return}
    /* a toilet cubicle is walked into (493-office-models.js) */(isCubicle(o)?cubicleBlocks(o):bodyLocal(o)).forEach(p=>T3.cols.push({poly:toW(o,p)}))}});
  // furniture
  const showCeil=wallH>=ceilH-5;
  /* walking: a ceiling overhead, open where a stair or lift goes up */
  if(!sub&&WALK.on&&!WALK.roof&&S.bld&&P.wall3d==='full'){const li=S.bld.levels.indexOf(bldLevel(S)),floorCeil=S.oc!==1;const ups=S.objs.filter(o=>isCore(o)&&coreUp(S.bld,o,li));if(!fxW)warmFloor(group,rooms,ups,ceilH,sofH,wallH);const cm=stdMat({color:new THREE.Color(dark?'#3a4048':'#f3f4f5').convertSRGBToLinear(),side:THREE.DoubleSide,roughness:1});
    floorPlate().forEach(poly=>{const sh=new THREE.Shape(poly.map(p=>new THREE.Vector2(p[0]*s,-p[1]*s)));coreHoles(sh,ups,poly);/* a room that is open to the soffit, or whose own false ceiling is higher, has no floor ceiling over it */fcHoles(sh,ceilH,sofH);const g=new THREE.ShapeGeometry(sh);g.rotateX(-Math.PI/2);const m=new THREE.Mesh(g,cm);m.position.y=ceilH*s;m.userData.noExport=true;/* a plan with open ceilings has no ceiling over the whole floor */if(floorCeil)group.add(m);
      /* the floor above, seen through a stair opening */const sh2=new THREE.Shape(poly.map(p=>new THREE.Vector2(p[0]*s,-p[1]*s)));coreHoles(sh2,ups,poly);const g2=new THREE.ShapeGeometry(sh2);g2.rotateX(-Math.PI/2);const m2=new THREE.Mesh(g2,cm);m2.position.y=(levelStack(S.bld)[li].ftf-2)*s;m2.userData.noExport=true;group.add(m2)})}
  /* sun study: an invisible ceiling that still casts a shadow, so the interior is lit only through window and door openings and not from an open top. Stair and lift shafts stay open to the sky. */
  if(!sub&&!bldView&&SUN.on&&!WALK.on&&wallH>0){const ups=S.bld?S.objs.filter(o=>isCore(o)&&coreUp(S.bld,o,lvI)):[];const inv=new THREE.MeshBasicMaterial({colorWrite:false,side:THREE.DoubleSide});const cyH=Math.min(ceilH,wallH);
    floorPlate().forEach(poly=>{const sh=new THREE.Shape(poly.map(p=>new THREE.Vector2(p[0]*s,-p[1]*s)));coreHoles(sh,ups,poly);const g=new THREE.ShapeGeometry(sh);g.rotateX(-Math.PI/2);const m=new THREE.Mesh(g,inv);m.position.y=cyH*s;m.castShadow=true;m.receiveShadow=false;m.userData.noExport=true;group.add(m)})}
  /* the Building view shows the building's outside: no service runs, risers or devices (owner, 20 Dec 2026: "building is mainly to show the facade"); the 3D and Walk views keep them */
  const rsd=raisedRooms();S.objs.filter(o=>o.t==='item'&&visible(o)&&!noWin.has(o.id)&&(xr?!!bxTrade(o):(!opts.noFurn||isOpening(o)||isBldObj(o)||isSite(o)||isCol(o))&&(!isCeil(o)||showCeil)&&!(sub&&(isDev(o)||isRiser(o)))&&(!isBeam(o)||(!sub&&showCeil)||(sub&&strFrameView()))&&!(sub&&isOpening(o)&&strFrameView())&&!(sub&&BV.xray&&bxTrade(o)))).forEach(o=>{
    const g=new THREE.Group();g.userData.id=o.id;g.position.set(o.x*s,((xr?+o.z||0:itemLift(o,null,null,rsd))+deckLift(o))*s,o.y*s);g.rotation.y=-(o.r||0)*Math.PI/180;
    /* a ceiling item hangs from the ceiling of the room it is in: that room's false ceiling, the floor's ceiling, or the soffit where the room is open */const cH=isCeil(o)?ceilAt(o.x,o.y,ceilH,sofH):ceilH;
    /* a column or a core with a service through it is red, as the service is */const hit=!sub&&(isCol(o)||isCore(o))&&svc3DIds.has(o.id),col=o.col||cssColor('--c-'+(CATS[o.cat]||'custom'));
    const m=mat(col,{__hl:0.45}),lm=mat(legCol,{__hl:0.45});
    const H=Math.max(30,o.h||750),w=o.w,d=o.d,hw=w/2,hd=d/2;
    const add=(geo,mm,x,y,z)=>{const me=new THREE.Mesh(geo,mm);me.position.set(x*s,y*s,z*s);me.castShadow=true;me.receiveShadow=true;g.add(me);return me};
    const box=(x0,z0,x1,z1,y0,y1,mm)=>add(new THREE.BoxGeometry(Math.max(1,x1-x0)*s,Math.max(1,y1-y0)*s,Math.max(1,z1-z0)*s),mm||m,(x0+x1)/2,(y0+y1)/2,(z0+z1)/2);
    const ext=(poly,y0,y1,mm)=>{const sh=new THREE.Shape(poly.map(p=>new THREE.Vector2(p[0]*s,-p[1]*s)));const geo=new THREE.ExtrudeGeometry(sh,{depth:Math.max(1,y1-y0)*s,bevelEnabled:false,curveSegments:24});geo.rotateX(-Math.PI/2);return add(geo,mm||m,0,y0,0)};
    const cyl=(r,y0,y1,x,z,mm,r2)=>add(new THREE.CylinderGeometry(r*s,(r2||r)*s,Math.max(1,y1-y0)*s,28),mm||m,x||0,(y0+y1)/2,z||0);
    const shp=o.shape,nm=(o.name||'').toLowerCase();
    if(isCore(o)){const cm=mat(hit?svcRed('#c4c7ca'):dark?'#8a9097':T3.fw&&!sub?'#d6d4cd':'#c4c7ca',{__hl:0.4}),full=sub?ftfH:Math.max(1,Math.min(ftfH,Math.max(wallH,1))-6);/* a hair under the walls beside it, and columns a hair over, so tops that meet do not flicker */
      if(shp==='stair'){const b=S.bld,up=b?coreUp(b,o,lvI):true,st=b?levelStack(b):null,walk=WALK.on&&!sub,t=150,rail=mat(dark?'#5d6670':T3.fw&&!sub?'#c4c7c4':'#9aa1a8'),wm=mat(S.style&&S.style.wall||(T3.fw&&!sub?'#e9e7e0':wallCol));/* a plan with its own wall colour has it in the stairs too; the enclosure stops a hair under the walls of the room round it, or the two tops flicker */
        /* one floor's dog-leg: flight up the left half, landing at the back, flight up the right half; yo lifts or drops it to another floor */
        const flights=(F,yo,cap,firstOnly)=>{const g0=100,fw=(w-g0)/2,Ld=Math.min(fw,d*0.4),R=d-Ld,n=Math.max(4,Math.round(F/170)),n1=Math.ceil(n/2),n2=n-n1,ri=F/n,go1=R/n1,go2=R/n2;
          for(let k=0;k<n1;k++){const tp=(k+1)*ri;if(tp>cap)break;box(-hw,hd-(k+1)*go1,-g0/2,hd-k*go1,yo+Math.max(0,tp-ri-180),yo+tp,cm)}
          if(firstOnly)return;const lt=n1*ri;if(lt<=cap)box(-hw,-hd,hw,-hd+Ld,yo+lt-180,yo+lt,cm);
          for(let k=0;k<n2;k++){const tp=(n1+k+1)*ri;if(tp>cap)break;box(g0/2,-hd+Ld+k*go2,hw,-hd+Ld+(k+1)*go2,yo+tp-ri-180,yo+tp,cm)}
          box(-g0/2,-hd+Ld,g0/2,hd,yo,yo+Math.min(cap,lt+1000),rail)};
        /* the stair enclosure: three walls, open on the entry side */
        const encl=(y0,y1)=>{if(y1<=y0)return;box(-hw-t,-hd-t,hw+t,-hd,y0,y1,wm);box(-hw-t,-hd,-hw,hd,y0,y1,wm);box(hw,-hd,hw+t,hd,y0,y1,wm)};
        if(up){flights(ftfH,0,sub?1e9:Math.max(wallH,1));if(!sub&&T3.fw)fwStair(o,g,{THREE,mat,s,dark},ftfH,Math.max(wallH,1));if(!sub)encl(0,walk?ftfH:Math.min(ftfH,Math.max(wallH,1))-6)}
        if(walk&&b){
          /* the next floor's first flight carries on above, so the stair reads as one shaft */
          if(up&&st[lvI+1]&&coreUp(b,o,lvI+1)){flights(st[lvI+1].ftf,ftfH,1e9,true);const tc=ftfH+st[lvI+1].ceiling;encl(ftfH,tc);box(-hw-t,-hd-t,hw+t,hd,tc,tc+150,wm)}
          /* and the floor below shows through the opening, with its own stair coming up */
          if(lvI>0&&st[lvI-1]&&coreUp(b,o,lvI-1)){const F=st[lvI-1].ftf;flights(F,-F,1e9);box(-hw,-hd,hw,hd,-F-20,-F,mat(planFloorCol()));encl(-F,0)}}}
      else{const t=shp==='lift'?200:150;box(-hw,-hd,hw,-hd+t,0,full,cm);box(-hw,-hd,-hw+t,hd,0,full,cm);box(hw-t,-hd,hw,hd,0,full,cm);
        if(shp==='lift'){const oh=Math.min(550,Math.max(60,(w-2*t-200)/2)),dh=Math.min(2100,full),pz=hd-t-16;
          box(-hw,hd-t,-oh,hd,0,full,cm);box(oh,hd-t,hw,hd,0,full,cm);if(full>dh)box(-oh,hd-t,oh,hd,dh,full,cm);
          if(!sub){box(-hw+t,-hd+t,hw-t,hd-t,-25,0,mat(dark?'#5a636c':'#aeb4bb'));box(-hw+t,-hd+t,hw-t,hd-t,dh-40,dh,mat(dark?'#6f7881':'#d9dcdf'));box(hw-t-45,-hd+t+150,hw-t,-hd+t+850,900,1550,mat('#8a9097',{metalness:0.5,roughness:0.4}))}
          const slide=Math.min(oh,Math.max(0,hw-t-oh)),dm=T3.fw&&!sub?mat('#b9c0c5',{metalness:0.08,roughness:0.35}):mat('#9ea7b0',{metalness:0.65,roughness:0.28});
          const left=add(new THREE.BoxGeometry(Math.max(1,oh)*s,dh*s,32*s),dm,-oh/2,dh/2,pz),right=add(new THREE.BoxGeometry(Math.max(1,oh)*s,dh*s,32*s),dm,oh/2,dh/2,pz);
          const ds0=T3.doorState[o.id],s0=ds0&&ds0.s!=null?ds0.s:(ds0&&ds0.open?1:0);
          left.position.x=(-oh/2-s0*slide)*s;right.position.x=(oh/2+s0*slide)*s;
          /* they slide: mergeItemGroup made one still piece of the two */left.userData.moves=right.userData.moves=1;T3.liftPiv[o.id]={left,right,lx:-oh/2,rx:oh/2,slide};if(!sub&&T3.fw)fwLift(o,g,{THREE,mat,s,dark},oh,dh)}
        else box(-hw,hd-t,hw,hd,0,full,cm)}}
    else if(isDev(o)){devModel(o,g,{THREE,mat,s,dark},ceilH,sofH)}
    else if(isRiser(o)){svcRiserModel(o,g,{THREE,mat,s,dark},sofH,sub?ftfH:null,lvI)}
    else if(isBeam(o)){beamModel(o,g,{THREE,mat,s,dark},sofH)}
    else if(isCarp(o)){carpModel(o,g,{THREE,mat,s,dark},ceilH,sofH)}
    else if(fireModel(o,g,{THREE,mat,s,dark})){}
    else if(avModel(o,g,{THREE,mat,s,dark},isCeil(o)?cH-(o.drop||0)-Math.max(10,o.h||50):0,cH)){}
    else if(isCeil(o)){const top=cH-(o.drop||0),hh=Math.max(10,o.h||50),bot=top-hh,white=mat(dark?'#d5d9dd':'#f4f5f6',{__hl:0.4}),grey=mat('#8c939a',{__hl:0.4}),
        dk=mat('#23282e',{__hl:0.4}),glow=mat('#fffbe8',{emissive:'#fff3c4',emissiveIntensity:0.9,__hl:['#fff3c4',0.5]});
      const hang=y0=>{if(o.drop>0)[[-1,-1],[1,-1],[1,1],[-1,1]].forEach(([a,b])=>cyl(3,y0,cH,a*hw*0.8,b*hd*0.8,grey))};
      if(shp==='cctv'){cyl(hw,top-25,top,0,0,white);const dm=new THREE.Mesh(new THREE.SphereGeometry(hw*0.8*s,20,10,0,Math.PI*2,Math.PI/2,Math.PI/2),dk);dm.position.y=(top-25)*s;g.add(dm);if(o.drop>0)cyl(15,top,cH,0,0,grey)}
      else if(shp==='cctvb'){cyl(30,top-60,cH,0,0,grey);const b=new THREE.Group();/* hinged at the top-back on its mount, so tilting swings the lens down and nothing rises into the ceiling */b.position.y=top*s;b.position.z=-d/2*s;b.rotation.x=(o.tilt||0)*Math.PI/180;g.add(b);const bm=new THREE.Mesh(new THREE.BoxGeometry(w*s,hh*s,(d-6)*s),white);bm.position.y=-hh/2*s;bm.position.z=(d/2-3)*s;b.add(bm);const ln=new THREE.Mesh(new THREE.CylinderGeometry(w*0.3*s,w*0.3*s,6*s,16),dk);ln.rotation.x=Math.PI/2;ln.position.y=-hh/2*s;ln.position.z=(d-3)*s;b.add(ln)}
      else if(shp==='fan'){cyl(12,top-hh+120,cH,0,0,grey);cyl(90,top-hh,top-hh+120,0,0,white);[0,120,240].forEach(a=>{const bl=new THREE.Mesh(new THREE.BoxGeometry(hw*0.85*s,8*s,130*s),white);const p=new THREE.Group();p.rotation.y=a*Math.PI/180;p.position.y=(top-hh+60)*s;bl.position.x=hw*0.5*s;bl.rotation.x=0.12;p.add(bl);g.add(p)})}
      else if(shp==='pend'&&/^PDG/.test(o.code||'')){/* a glass dome over a lamp */cyl(4,top-hh+hw*0.9,cH,0,0,dk);const dm=new THREE.Mesh(new THREE.SphereGeometry(hw*s,20,8,0,Math.PI*2,0,Math.PI/2),mat(o.col||'#4f8a62',{__hl:0.4,side:THREE.DoubleSide,roughness:0.35}));dm.position.y=(top-hh)*s;g.add(dm);cyl(hw*0.4,top-hh,top-hh+hw*0.3,0,0,glow)}
      else if(shp==='pend'){const pc=o.col?m:dk;cyl(4,top-hh+150,cH,0,0,dk);cyl(hw*0.25,top-hh,top-hh+150,0,0,pc,hw);cyl(hw*0.85,top-hh-2,top-hh,0,0,glow)}
      else if((shp==='panel'||shp==='linear'||shp==='dl')&&o.code!=='EXIT'){if(ROUND_SHAPES.includes(shp))cyl(hw,bot,top,0,0,white);else box(-hw,-hd,hw,hd,bot,top,white);if(ROUND_SHAPES.includes(shp))cyl(hw*0.85,bot-2,bot,0,0,glow);else box(-hw*0.92,-hd*0.92,hw*0.92,hd*0.92,bot-2,bot,glow)}
      else if(shp==='acp'||shp==='baffle'){box(-hw,-hd,hw,hd,bot,top,mat(dark?'#6e7782':'#7d8794',{__hl:0.4}));hang(top)}
      else if(shp==='fcuw'){box(-hw,-hd,hw,hd,bot,top,white);box(-hw*0.88,hd-40,hw*0.88,hd+3,bot+25,bot+70,dk)}
      else if(shp==='fcu'){box(-hw,-hd,hw,hd,bot,top,white);box(-hw*0.6,-hd*0.6,hw*0.6,hd*0.6,bot-3,bot,grey)}
      else if(shp==='grille'||shp==='grillr'){box(-hw,-hd,hw,hd,bot,top,grey)}
      else if(o.code==='EXIT'&&T3.fw&&!sub)fwExit(o,g,{THREE,mat,s,dark},bot,cH);
      else if(o.code==='EXIT'){box(-hw,-hd,hw,hd,bot,top,mat('#1f9d55',{emissive:'#1f9d55',emissiveIntensity:0.6}));cyl(4,top,cH,0,0,grey)}
      else if(ROUND_SHAPES.includes(shp))cyl(hw,bot,top,0,0,white);else box(-hw,-hd,hw,hd,bot,top,white)}
    else if(shp==='col'||shp==='colr'){const cm=mat(hit?svcRed('#b9bdc1'):dark?'#8a9097':T3.fw&&!sub?'#dcd9d1':'#b9bdc1',{__hl:0.4});const top=o.h>0?o.h:sub?Math.max(wallH,1):(t=>t===wallH?t+3:t)(strColTop(wallH,ceilH,sofH));if(shp==='colr')cyl(hw,0,top,0,0,cm);else box(-hw,-hd,hw,hd,0,top,cm)}
    else if(shp==='window'){const v=openV(o),fr=mat(dark?'#5d6670':'#3a434c',{__hl:0.4});
      const gl=mat('#a9d3ea',{transparent:true,opacity:0.32,roughness:0.08,metalness:0.1,depthWrite:false});const fw=45,y0=v[0],y1=v[1],dd=Math.min(d,90);
      if(y1-y0>20){const pane=new THREE.Mesh(new THREE.BoxGeometry(Math.max(1,w-2*fw)*s,Math.max(1,y1-y0-2*fw)*s,12*s),gl);pane.position.set(0,(y0+y1)/2*s,0);pane.renderOrder=2;g.add(pane);
        box(-hw,-dd/2,hw,dd/2,y0,y0+fw,fr);box(-hw,-dd/2,hw,dd/2,y1-fw,y1,fr);box(-hw,-dd/2,-hw+fw,dd/2,y0,y1,fr);box(hw-fw,-dd/2,hw,dd/2,y0,y1,fr);
        if(w>2000){const n=Math.ceil(w/1500);for(let k=1;k<n;k++){const x=-hw+k*w/n;box(x-fw/2,-dd/2,x+fw/2,dd/2,y0,y1,fr)}}}
    }else if(shp==='doorv'){vehDoor3D(o,g,{THREE,mat,s});
    }else if(/^door/.test(shp)&&doorLeaf(o)){/* sliding, pocket, folding, or no door at all: 496-openings.js */
      const ds=drState(o.id),piv=doorModel(o,{THREE,g,mat,s,dark,H:openV(o)[1]});piv.forEach(q=>q.mv(ds.a/(Math.PI/2)));T3.doorPiv[o.id]=piv;
    }else if(/^door/.test(shp)){
      /* each leaf hangs on a pivot at its hinge, so walkthrough can swing it open and shut */
      const dm=mat(o.col||(dark?'#b08a63':'#c9a37b'),{__hl:0.35});const leaves=shp==='door2'?(p=>[{hx:-hw,dir:1,len:p[0]},{hx:hw,dir:-1,len:p[1]}])(o.flip?doorParts(o).reverse():doorParts(o)):[o.flip?{hx:hw,dir:-1,len:w}:{hx:-hw,dir:1,len:w}];
      const ds=drState(o.id);const piv=[];
      leaves.forEach(L=>{const pv=new THREE.Group();pv.position.set(L.hx*s,0,(hd-20)*s);g.add(pv);const dh=o.full?openV(o)[1]-10:Math.max(600,num(o.h,2100)||2100);const me=new THREE.Mesh(new THREE.BoxGeometry(Math.max(1,L.len-10)*s,dh*s,40*s),dm);me.position.set(L.dir*L.len/2*s,dh/2*s,0);me.castShadow=true;me.receiveShadow=true;pv.add(me);if(isGlassDoor(o))glassLeaf(o,pv,me,L,dh,{THREE,mat,s,dark});pv.rotation.y=-L.dir*ds.a;piv.push({pv,dir:L.dir});if(T3.fw&&!sub)fwLeaf(o,pv,L,dh,{THREE,mat,s,dark})});if(T3.fw&&!sub)fwFrame(o,g,{THREE,mat,s,dark});
      T3.doorPiv[o.id]=piv;
    }else if(FEAT.shapes[shp])FEAT.shapes[shp].model(o,g,{THREE,mat,s,dark,accent});else furnitureShared(o,g,{THREE,mat,s,dark,accent},cache);
    if(!sub&&!isWallish(o)&&!g.children.some(m=>m.userData.fidRanges)){let fi=0;g.traverse(m=>{if(m.isMesh){m.userData.fid=fi;if(o.faces&&o.faces[fi]!=null)m.material=mat(o.faces[fi],{__hl:0.3});fi++}})}
    if(!/^door/.test(shp)&&!(sub&&T3.bldBig))mergeItemGroup(g,THREE);
    group.add(g);
  });
  /* with Show set to Structure, the walls round the stairs and lifts stand as structure, floor to floor (463-struct-e-scheme.js) */if(strFrameView())strCore3D(group,{THREE,mat,s,dark},sub?ftfH:sofH);
  if(LY('svc')&&(!sub||xr))svcModelAll(group,{THREE,mat,s,dark},ceilH,sub&&!xr,sofH);
  if(!xr)fcModel(group,{THREE,mat,s,dark,stdMat},ceilH,sofH,sub);
  if(sub)return{cx,cy,B};
  /* pools and car park ramps: the holes in this floor (492-deck.js) */if(LY('site')&&!xr)deckFloor3D(group,{THREE,mat,s,dark});
  try{batchItems(group,THREE);/* a big plan always uses the light mode; it goes back to normal with a smaller plan unless slow frames asked for it */if(T3.batched>=(T3.fxOn?BATCH_MIN*4:1)){T3.slowBig=true;lightMode()}else if(T3.slowBig){T3.slowBig=false;if(!T3.slowAuto){T3.slow=false;T3.renderer.setPixelRatio(T3.fullDpr)}}}catch(e){console.warn(e)}
  T3.sh=true;
  if(WALK.on&&WALK.roof&&S.bld)buildRoofWalk(group,{s,mat,dark});
  const R=span*s*0.8;dir.position.set(cx*s+R*0.6,R*1.3,cy*s+R*0.9);dir.target.position.set(cx*s,0,cy*s);const sc=dir.shadow.camera;sc.left=-R;sc.right=R;sc.top=R;sc.bottom=-R;sc.near=0.1;sc.far=R*5;sc.updateProjectionMatrix();
  T3.center=[cx*s,cy*s];T3.span=span*s;/* the box the camera frames: the plan by the height drawn, to the soffit where walls are full height (a room open to it has walls that high) */{const top=Math.max(P.wall3d==='full'||(WALK.on&&!sub)?sofH:wallH,1200);T3.box=[Math.max(B.x1-B.x0,2000)*s,top*s,Math.max(B.y1-B.y0,2000)*s];if(!sub)T3.cy=top/2*s}
  if(!T3.framed){frame3D('persp');T3.framed=true}
  try{sectionApply();sectionBar();if(!sub)applySun();sunBar();if(!sub)d3Sync()}catch(e){}
  if(!sub){T3.wallH=wallH;sel3DApply()}
  /* SketchUp fork: X-ray, styles and section fill are laid over each fresh build */if(!sub&&typeof SU!=='undefined'&&SU)try{suAfter3D()}catch(e){console.warn(e)}
  if(!sub)built3D()
}
