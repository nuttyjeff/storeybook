/* The book landing page (web build only; owner's decisions, 12 Dec 2026).
   An architect's folio on a round walnut table over a sand-coloured rug (owner, 13 Dec 2026), drawn with WebGL; the cover, endpaper, tracing sheet,
   bolt plate engraving, title strip and the app page are live
   HTML elements drawn onto the 3D surfaces with HTML-in-Canvas (gl.texElementSubImage2D), with a CSS 3D book for browsers without it.
   It is a layer over the real app: the app loads underneath while the book plays. At the hand-over the camera ends with the app page filling the
   screen, then the layer fades to the real app and is removed (loop stopped, WebGL context released, DOM dropped).
   index.html's loader decides whether to show it (see src/landing/loader.js) and loads this file. build.js wraps it in one function with CSS and HTML
   (book.css, book.html with the drawings from drawings.js) and FONTCSS, the @font-face rules for the book's own fonts. The only global is window.sbLanding. The only storage key it writes is
   storeybook.openStraightAway ("Open StoreyBook straight away next time"); the app's Settings has the same switch. */
var D=document,HTMLEL=D.documentElement;
/* the loader marks the page while it waits for this file; if it gave up (slow network), the app is already showing and the book stays away */
if(!HTMLEL.classList.contains('sbbk')){return;}
var KEY='storeybook.openStraightAway';
var API=window.sbLanding={gone:false,state:null,marks:{start:performance.now()}}; /* marks: when the book's stages happened (for timing) */
function start(){
'use strict';
if(!HTMLEL.classList.contains('sbbk')){return;}
/* ---------- the layer: one root element, its own styles inside it, fonts only now that the book shows ---------- */
var root=D.createElement('div');root.id='sbl-root';root.tabIndex=-1;root.setAttribute('role','dialog');root.setAttribute('aria-modal','true');root.setAttribute('aria-label','StoreyBook');
root.style.outline='none';
root.innerHTML='<style>'+CSS+'</style>'+HTML;
D.body.appendChild(root);
/* the book's fonts are served by StoreyBook's own site (fonts/, put there by build.js; owner's decision, 12 Dec 2026): nothing is asked of Google */
var fontLink=D.createElement('style');fontLink.id='sbl-fonts';fontLink.textContent=FONTCSS;(D.head||HTMLEL).appendChild(fontLink);
/* the loader's plain cover has done its job: the layer has the same background */
HTMLEL.classList.remove('sbbk');
try{root.focus({preventScroll:true});}catch(e){}

var $=function(id){return D.getElementById('sbl-'+id);};
var stage=$('stage'),canvas=$('scene'),app=$('app'),hintEl=$('hint'),latchBtn=$('latchButton'),lampBtn=$('lampButton'),openBtn=$('openButton'),
    techLine=$('techLine'),skipBtn=$('skip'),skipBox=$('straight'),
    texCover=$('texCover'),texEnd=$('texEndpaper'),texTissue=$('texTissue'),texLatch=$('texLatch'),texStrip=$('texStrip');
var REDUCED=!!(window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches);
/* the still picture of the shut book (build.js: POSTER, one for wide screens and one for tall ones; the loader has already asked for it): shown at
   once, the scene starting behind it; it fades out when the scene's first whole frame is drawn, the scene then already in full light */
var poster=$('poster'),posterSt=null;
if(poster&&typeof POSTER!=='undefined'&&POSTER.d&&!window.__SB_NOPOSTER){poster.src=(window.innerWidth>=window.innerHeight?POSTER.d:POSTER.p);poster.hidden=false;posterSt='on';API.poster=poster.src;
  var shown=function(){API.marks.poster=performance.now();};if(poster.complete&&poster.naturalWidth){shown();}else{poster.addEventListener('load',shown,{once:true});}}
function posterOn(){return posterSt==='on';}
function posterDone(){if(posterSt!=='on'){return;}posterSt='done';if(S){S.fade=1;}API.marks.scene=performance.now();poster.classList.add('is-off');window.setTimeout(function(){if(poster.parentNode){poster.parentNode.removeChild(poster);}},700);}
/* the rug's two pictures (450 KB) wait until the app's main script is in, so that they do not share a slow line with it (29 Dec 2026; SB_IN: wait.js) */
function bigPics(f){(window.SB_IN||Promise.resolve()).then(function(){if(!API.gone){API.marks.pics=API.marks.pics||performance.now();f();}});}
var DEG=Math.PI/180;
function clamp(x,a,b){return x<a?a:x>b?b:x;}
function lerp(a,b,t){return a+(b-a)*t;}
function smooth(a,b,x){var t=clamp((x-a)/(b-a),0,1);return t*t*(3-2*t);}
function ease(t){t=clamp(t,0,1);return t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2;}

/* ---------- the saved setting: storage that throws simply means nothing is saved ---------- */
function saveSkip(v){try{if(v){window.localStorage.setItem(KEY,'1');}else{window.localStorage.removeItem(KEY);}}catch(e){}}

/* ---------- how this browser draws the book ----------
   "hic": WebGL with HTML-in-Canvas (Chrome): the texture elements are drawn straight into the 3D surfaces.
   "raster": WebGL without HTML-in-Canvas (Safari, so every iPhone and iPad browser, and Firefox): the same scene, its textures painted into 2D
   canvases by the painter (book-raster.js) and uploaded the ordinary way.
   "css": no WebGL 2 at all: the CSS 3D book.
   Test-only switches: window.__SB_FORCE_RASTER = true uses "raster" even where HTML-in-Canvas exists; window.__SB_FORCE_FALLBACK = true uses "css" */
var gl=null;
function detectMode(){
  if(window.__SB_FORCE_FALLBACK){return 'css';}
  var hic=false;
  try{hic=!window.__SB_FORCE_RASTER&&typeof canvas.requestPaint==='function'&&('onpaint' in canvas)&&typeof WebGL2RenderingContext!=='undefined'&&typeof WebGL2RenderingContext.prototype.texElementSubImage2D==='function';}catch(e){hic=false;}
  try{if(typeof WebGL2RenderingContext==='undefined'){return 'css';}gl=canvas.getContext('webgl2',{alpha:false,antialias:true,powerPreference:'high-performance'});}catch(e){gl=null;}
  return gl?(hic?'hic':'raster'):'css';
}
var MODE=detectMode(),HIC=MODE==='hic',RASTER=MODE==='raster';
/* a software renderer (SwiftShader, llvmpipe, Windows' Basic Render Driver...): there each frame is drawn on the page's main thread and blocks
   input for a long moment, so the book draws only when something changes, at most about 15 times a second, with the plain shading and no
   ambience (13 Dec 2026: GitHub's test machines, and visitors without a graphics card). Also set if the first frames come slowly (book-gl.js) */
var SOFTGL=false;
try{if(gl){var dri=gl.getExtension('WEBGL_debug_renderer_info'),rn=String(gl.getParameter(dri?dri.UNMASKED_RENDERER_WEBGL:gl.RENDERER)||'');
  SOFTGL=/swiftshader|llvmpipe|softpipe|basic render|software|microsoft basic/i.test(rn)&&!window.__SB_FAKE_MS; /* (the quality test fakes its frame times) */API.renderer=rn;}}catch(e){}
API.soft=function(){return SOFTGL;};
/* ---------- the device's profile (owner, 14 Dec 2026: "it takes forever to load on a PC with no GPU or integrated GPU") ----------
   "lite": no graphics card worth the name (a software renderer, or a very slow test draw): no WebGL at all, the still picture and then the CSS book.
   "medium": an integrated graphics chip, few cores or little memory, or Save-Data: the plain 3D scene at a lower render scale.
   "high": a proper graphics card: the full scene. The person's choice in Settings (storeybook.bookGraphics: auto, high, medium, low) wins; otherwise
   the profile measured last time (storeybook.bookProfile, with a version) is used at once; otherwise it is measured now: the renderer's name, the
   cores, memory and screen, Save-Data, and a tiny test draw of about 50 ms at most. Test hooks: window.__SB_PROFILE, window.__SB_FAKE_RENDERER */
var GFXKEY='storeybook.bookGraphics',PROFKEY='storeybook.bookProfile',PROF_V=1;
function lsGet(k){try{return window.localStorage.getItem(k);}catch(e){return null;}}
function gpuBench(){
  if(!gl){return 999;}
  try{var t0=performance.now(),c=function(t,src){var x=gl.createShader(t);gl.shaderSource(x,src);gl.compileShader(x);return x;},p=gl.createProgram();
    gl.attachShader(p,c(gl.VERTEX_SHADER,'#version 300 es\nvoid main(){vec2 p=vec2(float((gl_VertexID<<1)&2),float(gl_VertexID&2));gl_Position=vec4(p*2.-1.,0.,1.);}'));
    gl.attachShader(p,c(gl.FRAGMENT_SHADER,'#version 300 es\nprecision highp float;out vec4 o;void main(){vec2 q=gl_FragCoord.xy;float a=0.;for(int i=0;i<24;i++){a+=sin(q.x*.01*float(i)+a)*cos(q.y*.013+a);}o=vec4(a);}'));
    gl.linkProgram(p);gl.useProgram(p);gl.viewport(0,0,256,128);var px=new Uint8Array(4);
    for(var i=0;i<3;i++){gl.drawArrays(gl.TRIANGLES,0,3);gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,px);}
    gl.useProgram(null);gl.deleteProgram(p);return performance.now()-t0;}catch(e){return 999;}
}
function pickProfile(){
  var set=lsGet(GFXKEY);
  if(set==='high'||set==='medium'){return {p:set,why:'setting'};}if(set==='low'){return {p:'lite',why:'setting'};}
  if(window.__SB_PROFILE){return {p:window.__SB_PROFILE,why:'test'};}
  if(!gl){return {p:'lite',why:'no WebGL 2'};}
  var rn=window.__SB_FAKE_RENDERER||API.renderer||'',fake=!!window.__SB_FAKE_RENDERER;
  if(!fake){try{var m=JSON.parse(lsGet(PROFKEY)||'null');if(m&&m.v===PROF_V&&/^(lite|medium|high)$/.test(m.p)){return {p:m.p,why:'remembered'};}}catch(e){}}
  var r={why:'measured',rn:rn},soft=/swiftshader|llvmpipe|softpipe|basic render|software|microsoft basic/i.test(rn);
  var cores=navigator.hardwareConcurrency||4,mem=navigator.deviceMemory||8,save=!!(navigator.connection&&navigator.connection.saveData);
  var integ=/intel|uhd|iris|mali|adreno|powervr|videocore|vivante|mesa/i.test(rn)&&!/arc /i.test(rn);
  r.bench=fake?0:Math.round(gpuBench());
  r.p=soft||r.bench>80?'lite':integ||cores<=4||mem<=4||save||r.bench>20?'medium':'high';
  /* lite is never remembered: a machine whose graphics come back (a driver fixed) should get the book again */
  if(!fake&&r.p!=='lite'){try{window.localStorage.setItem(PROFKEY,JSON.stringify({v:PROF_V,p:r.p}));}catch(e){}}
  return r;
}
var PROF=pickProfile();API.profile=function(){return PROF;};
/* the lite profile draws no WebGL at all: the context made to look at the renderer is let go */
if(PROF.p==='lite'&&MODE!=='css'){try{var lc=gl.getExtension('WEBGL_lose_context');if(lc){lc.loseContext();}}catch(e){}gl=null;MODE='css';HIC=RASTER=false;}

/* ---------- book dimensions (world units; the book lies on the table, y is up) ---------- */
var W=1.5,HC=2.06,TC=0.035,HY=0.256,TMAX=188*DEG;
var PAGE_X=0.03,PAGE_W=1.41,PAGE_D=1.94,PAGE_Y=0.2535,MARGIN=0.05;
var TIS_L=1.39;
/* the brass door bolt (owner, 13 Dec 2026, from the shophouse prototype): a plate on the cover, a rod that slides out of it across the fore edge
   into a keeper fixed to the edge of the book. BOLT_A..BOLT_B is the plate along the cover, BOLT_RUN how far the rod slides back */
var BOLT_A=1.27,BOLT_B=1.47,BOLT_RUN=0.095,BOLT_Y=TC+0.03;
/* zoom (owner, 13 Dec 2026): a little in and out, as in SketchUp: the scroll wheel zooms towards the pointer, a pinch on touch, + and - keys */
var ZMIN=.82,ZMAX=1.3; /* camera distance: the book then looks about 0.8 to 1.4 times its usual size */
var FOV=32*DEG;

/* ---------- state ---------- */
/* hasp: how far the bolt has slid back (0 shut, 1 free; the name kept from the earlier hasp) */
var S={pageHover:0,pageHoverT:0,phase:'closed',latchOpen:false,latchT:0,hasp:0,hover:0,hoverT:0,strain:0,strainT:0,
       theta:0,vel:0,target:0,flex:0,dragging:false,script:null,openT:0,hand:0,handT:0,t:0,fade:0,
       px:0,py:0,sx:0,sy:0,lastMove:-10,nagged:false,inside:false,pressN:0,z:1,zT:1,zAx:0,zAy:0,
       lamp:1,lampK:1,lampPress:0,
       ob:{y:0,e:0,x:0,z:0},ov:{y:0,e:0,x:0,z:0}}; /* the view turned round the book and moved: where it is going (ob), where it is (ov) */ /* the table lamp: on (1) or off (0), its light now (fading between them), the knob's dip */
API.state=S;
var vw=1,vh=1,ratio=1,running=false,lastNow=0,coverPx=400,handRect=null,handFrom=null,appTimer=0,leaving=false;
/* the hand-over: the camera is moving onto the page (handover), then the page fills the screen while the layer fades (filled) */
function handing(){return S.phase==='handover'||S.phase==='filled';}

function bookAppSize(){return vw<700?[390,536]:[580,798];}

/* ---------- copy ---------- */
var hintNow='';
function setHint(s){if(s===hintNow){return;}hintNow=s;hintEl.textContent='';if(s){var sp=D.createElement('span');sp.textContent=s;hintEl.appendChild(sp);}}

/* ---------- sound: made with WebAudio, no files; silent if anything fails ---------- */
var AC=null;
/* (owner's report, 13 Dec 2026: no sound until a later click) the audio context is made and resumed only inside a real user gesture: the first
   press, touch or key anywhere on the book (capture phase), with a silent buffer played at once to unlock iOS Safari as well. Until then sounds
   are skipped; a sound asked for in the same gesture is scheduled and plays as soon as the context runs */
function audio(){if(AC){return AC;}try{var C=window.AudioContext||window.webkitAudioContext;if(C){AC=new C();}}catch(e){AC=null;}return AC;}
function unlockAudio(){
  if(AC&&AC.state==='running'){return;}
  var a=audio();if(!a){return;}
  try{var r=a.resume();if(r&&r.catch){r.catch(function(){});}}catch(e){}
  try{var b=a.createBuffer(1,1,22050),s=a.createBufferSource();s.buffer=b;s.connect(a.destination);s.start(0);}catch(e){}
}
API.audioState=function(){return AC?AC.state:'none';};API.sounds=0;
function burst(t,freq,dur,vol,q){
  var a=AC,n=Math.floor(a.sampleRate*dur),b=a.createBuffer(1,n,a.sampleRate),d=b.getChannelData(0),i;
  for(i=0;i<n;i++){d[i]=(Math.random()*2-1)*Math.pow(1-i/n,2.5);}
  var s=a.createBufferSource();s.buffer=b;var f=a.createBiquadFilter();f.type='bandpass';f.frequency.value=freq;f.Q.value=q||3;
  var g=a.createGain();g.gain.value=vol;s.connect(f);f.connect(g);g.connect(a.destination);s.start(t);
}
/* a soft rustle: filtered noise whose band drifts from f0 to f1, faded in and out (paper and leather moving, owner 15 Dec 2026: "soft", not a chest) */
function swish(t,dur,vol,f0,f1){
  var a=AC,n=Math.floor(a.sampleRate*dur),b=a.createBuffer(1,n,a.sampleRate),d=b.getChannelData(0),i;
  for(i=0;i<n;i++){var x=i/n;d[i]=(Math.random()*2-1)*Math.sin(Math.PI*x)*(.6+.4*Math.random());}
  var s=a.createBufferSource();s.buffer=b;var f=a.createBiquadFilter();f.type='bandpass';f.Q.value=.7;f.frequency.setValueAtTime(f0,t);f.frequency.linearRampToValueAtTime(f1,t+dur);
  var h=a.createBiquadFilter();h.type='lowpass';h.frequency.value=5200;var g=a.createGain();g.gain.value=vol;s.connect(f);f.connect(h);h.connect(g);g.connect(a.destination);s.start(t);
}
function ping(t,freq,dur,vol){
  var a=AC,o=a.createOscillator(),g=a.createGain();o.type='sine';o.frequency.value=freq;
  g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(0.0001,t+dur);o.connect(g);g.connect(a.destination);o.start(t);o.stop(t+dur+.02);
}
function sound(kind){
  try{
    var a=AC;if(!a||a.state==='closed'){return;}API.sounds++;
    var t=a.currentTime+.005;
    /* the bolt: a tick as it unsticks, the rod running in its guides, the knock against its stop */
    if(kind==='latch'){burst(t,2600,.03,.2,4);burst(t+.11,1100,.3,.03,1.4);burst(t+.42,1900,.05,.22,3);ping(t+.42,2350,.12,.012);}
    else if(kind==='rattle'){burst(t,2400,.03,.16,5);burst(t+.05,1900,.03,.1,5);}
    /* the bolt slid home: it unsticks, runs, and clicks into the keeper */
    else if(kind==='relatch'){burst(t,2200,.03,.18,4);burst(t+.1,1000,.28,.03,1.4);burst(t+.4,2900,.04,.28,4);ping(t+.4,3100,.1,.014);}
    /* the lamp's push switch: a soft two-part click, the press and the release */
    else if(kind==='lamp'){burst(t,3200,.018,.22,6);ping(t,2100,.05,.02);burst(t+.07,2600,.015,.12,6);}
    /* the cover coming to rest: a soft leather flap, not a knock */
    else if(kind==='thud'){burst(t,210,.12,.16,.6);swish(t,.14,.035,2600,1800);}
    /* the cover lifting or settling: leather and the tissue sheet brushing past */
    else if(kind==='rustle'){swish(t,.55,.045,1600,3400);swish(t+.12,.4,.025,3800,2600);}
  }catch(e){}
}

/* =====================================================================================
   The live stand-in of the app on the right-hand page: a room being drawn, the clock running
   ===================================================================================== */
function startApp(){
  var live=$('liveRoom'),cur=$('liveCursor'),lw=$('liveW'),lh=$('liveH'),ln=$('liveName'),la=$('liveArea'),meas=$('appMeas'),clock=$('appClock');
  var X0=12000,Y0=5200,X1=15600,Y1=8000,t0=performance.now(),lastClock='';
  function two(n){return(n<10?'0':'')+n;}
  function vis(el,on){el.setAttribute('visibility',on?'visible':'hidden');}
  function setMeas(s){if(meas.textContent!==s){meas.textContent=s;}}
  function step(){
    var d=new Date(),c=two(d.getHours())+':'+two(d.getMinutes())+':'+two(d.getSeconds());
    if(c!==lastClock){lastClock=c;clock.textContent=c;}
    /* under a shut cover nobody sees the page: leave its drawing still, so the page is not re-drawn for nothing */
    if(S.theta<.002&&S.phase!=='handover'&&S.phase!=='filled'&&!REDUCED&&lastClock&&cur.getAttribute('transform')){return;}
    var t=((performance.now()-t0)/1000)%10.5,cx,cy,e;
    if(REDUCED){t=6;}
    if(t<1.4){
      e=ease(t/1.4);cx=lerp(13200,X0,e);cy=lerp(3000,Y0,e);
      vis(live,false);vis(lw,false);vis(lh,false);vis(ln,false);vis(la,false);live.setAttribute('opacity','1');
      live.setAttribute('class','p-live');setMeas('0, 0');
    }else if(t<4.4){
      e=ease((t-1.4)/3);cx=lerp(X0,X1,e);cy=lerp(Y0,Y1,e);
      var w=Math.round((cx-X0)/20)*20,h=Math.round((cy-Y0)/20)*20;
      live.setAttribute('class','p-live');live.setAttribute('x',X0);live.setAttribute('y',Y0);live.setAttribute('width',Math.max(w,1));live.setAttribute('height',Math.max(h,1));
      vis(live,true);vis(lw,true);vis(lh,true);vis(ln,false);vis(la,false);
      lw.textContent=w;lw.setAttribute('x',X0+w/2);lw.setAttribute('y',Y0+h+430);
      lh.textContent=h;lh.setAttribute('transform','translate('+(X0+w+330)+' '+(Y0+h/2)+') rotate(90)');
      setMeas(w+', '+h);
    }else{
      e=ease((t-4.4)/1.6);cx=lerp(X1,16300,e);cy=lerp(Y1,3600,e);
      live.setAttribute('class','p-live done');live.setAttribute('width',X1-X0);live.setAttribute('height',Y1-Y0);
      vis(live,true);vis(lw,false);vis(lh,false);vis(ln,true);vis(la,true);
      var op=t>9.6?String(Math.max(0,1-(t-9.6)/.8).toFixed(2)):'1';
      live.setAttribute('opacity',op);ln.setAttribute('opacity',op);la.setAttribute('opacity',op);
      setMeas('3600, 2800');
    }
    cur.setAttribute('transform','translate('+Math.round(cx)+' '+Math.round(cy)+')');
    if(REDUCED){vis(cur,false);}
  }
  step();
  appTimer=window.setInterval(step,REDUCED?1000:66);
}

/* =====================================================================================
   Shared behaviour: latch, cover, hand-over. The two renderers only draw this state.
   ===================================================================================== */
/* how far the bolt has slid back, 0 shut to 1 free (S.hasp): it sticks, gives, runs and knocks against its stop */
function boltAt(t){
  if(t<.1){return -.05*Math.sin(t/.1*Math.PI);}
  if(t<.42){var u=(t-.1)/.32;return u*u*(3-2*u);}
  var v=t-.42;return 1-.06*Math.exp(-v*9)*Math.sin(v*34);
}
function undoLatch(){
  if(S.latchOpen||S.phase!=='closed'){return;}
  S.latchOpen=true;S.latchT=0;S.strainT=0;sound('latch');
  latchBtn.hidden=true;
  if(REDUCED){S.latchT=5;S.phase='unlatched';setHint('Open the book');openBtn.hidden=false;openBtn.focus();kick();return;}
  window.setTimeout(function(){if(S.phase==='closed'){S.phase='unlatched';setHint('Pull the cover to the left, or slide the bolt back');canvas.classList.add('can-pull');}},620);
  if(D.activeElement===latchBtn||D.activeElement===D.body||D.activeElement===root){try{canvas.focus({preventScroll:true});}catch(e){}}
}
/* closing and bolting again (owner, 13 Dec 2026): the cover can be pulled back to the right and shut at any time before the hand-over; once it
   rests shut, the bolt slides home again (its motion reversed, a click) by a click or tap on it, or Enter, and the book is as it began */
var RELOCK='Slide the bolt to lock';
function latchLabel(t){if(latchBtn.getAttribute('aria-label')!==t){latchBtn.setAttribute('aria-label',t);latchBtn.textContent=t;}}
function canRelock(){return S.phase==='unlatched'&&S.latchOpen&&S.theta<.003&&!S.dragging&&!S.script&&Math.abs(S.vel)<.05;}
function relatch(){
  if(!canRelock()){return;}
  S.latchOpen=false;S.relatchT=0;S.phase='closed';S.wasOpen=false;latchBtn.hidden=false;S.strainT=0;sound('relatch');
  canvas.classList.remove('can-pull');openBtn.hidden=true;latchLabel('Undo the bolt');setHint('Undo the bolt');
  if(REDUCED){S.relatchT=5;}
  kick();
}
function toggleBolt(){if(boltPress&&boltPress.moved){boltPress=null;return;}boltPress=null;if(S.phase==='closed'&&!S.latchOpen){undoLatch();}else{relatch();}kick();}
var boltPress=null;
var START=(window.matchMedia&&window.matchMedia('(pointer: coarse)').matches)?'Tap the page to start':'Click the page to start';
/* a click, a tap or Enter on the open book's page: the page grows into the real app (once the view is back at its usual zoom) */
function startApp2(){if(S.phase==='open'&&!S.wantApp){S.wantApp=true;S.wantT=0;S.zT=1;setHint('');canvas.classList.remove('can-start');kick();}}
API.startApp=startApp2;
function nag(){setHint('Undo the bolt first');if(!S.nagged){S.nagged=true;sound('rattle');}}
function scriptTo(target,dur){S.script={a:S.theta,b:target,t:0,dur:dur};S.dragging=false;kick();}
function update(dt){
  S.t+=dt;
  S.fade=posterSt==='on'?0:Math.min(1,S.fade+dt/1.4);
  S.sx+=(S.px-S.sx)*(1-Math.exp(-dt*3));S.sy+=(S.py-S.sy)*(1-Math.exp(-dt*3));
  S.hover+=(S.hoverT-S.hover)*(1-Math.exp(-dt*8));if(S.phase!=='open'){S.pageHoverT=0;}S.pageHover+=(S.pageHoverT-S.pageHover)*(1-Math.exp(-dt*8));
  S.strain+=(S.strainT-S.strain)*(1-Math.exp(-dt*(S.strainT>S.strain?16:7)));
  if(S.lampK!==S.lamp){S.lampK=S.lamp>S.lampK?Math.min(S.lamp,S.lampK+dt/.25):Math.max(S.lamp,S.lampK-dt/.25);}S.lampPress=Math.max(0,S.lampPress-dt/.18);
  if(S.latchOpen){S.latchT+=dt;S.hasp=boltAt(S.latchT);}
  else{var home=0;if(S.relatchT!==undefined&&S.relatchT<2){S.relatchT+=dt;home=1-boltAt(S.relatchT);}S.hasp=home-S.strain*.05*(1+.4*Math.sin(S.t*60));}
  /* the bolt's button: there to undo the bolt, and again (to slide it home) whenever the unbolted cover rests shut */
  var relock=canRelock();
  /* (owner, 13 Dec 2026: also straight after undoing it. The button covers only the bolt; a press on it that moves is a pull of the cover) */
  if(S.phase==='unlatched'){if(relock&&latchBtn.hidden){latchLabel(RELOCK);latchBtn.hidden=false;}else if(!relock&&!latchBtn.hidden){latchBtn.hidden=true;}}
  /* zoom eases to its target; once the book is open it eases back to the usual view before the hand-over */
  if(S.phase!=='closed'&&S.phase!=='unlatched'){S.zT=1;S.ob.y=S.ob.e=S.ob.x=S.ob.z=0;}
  /* the view eases after the pointer (smoothly damped); with reduced motion it goes at once */
  ['y','e','x','z'].forEach(function(k){if(REDUCED){S.ov[k]=S.ob[k];return;}spring(S.ov,k,S.ob[k],dt);if(Math.abs(S.ov[k]-S.ob[k])<1e-5&&Math.abs(S.ov[k+'v'])<1e-4){S.ov[k]=S.ob[k];S.ov[k+'v']=0;}});
  if(orbitMoving()||Math.abs(S.z-S.zT)>1e-4||orb||pinch){S.camT=S.t;}
  /* zoom: a critically damped spring towards the wheel's target (smooth at any frame rate, no step per wheel event) */
  if(REDUCED){S.z=S.zT;S.zv=0;}else{spring(S,'z',S.zT,dt);}if(Math.abs(S.z-S.zT)<1e-4&&Math.abs(S.zv||0)<1e-3){S.z=S.zT;S.zv=0;}
  if(S.phase==='unlatched'){
    var acc;
    if(S.script){
      S.script.t+=dt;var u=S.script.t/S.script.dur;S.target=lerp(S.script.a,S.script.b,ease(u));
      if(u>=1){S.script=null;}
    }
    if(S.dragging||S.script){acc=240*(S.target-S.theta)-25*S.vel;}
    else{acc=-34*Math.cos(S.theta)+(S.target>S.theta?7:-7)-2.4*S.vel;}
    S.vel+=acc*dt;S.theta+=S.vel*dt;
    if(S.theta<=0){S.theta=0;if(S.vel<-2.4){sound('thud');}S.vel=S.vel<-2.4?-S.vel*.22:0;}
    if(S.theta>=TMAX){S.theta=TMAX;if(S.vel>2.4){sound('thud');}S.vel=S.vel>2.4?-S.vel*.22:0;}
    S.flex+=(clamp(S.vel*.05,-.2,.2)-S.flex)*(1-Math.exp(-dt*10));
    if(S.theta>.3){S.wasOpen=true;}
    /* a soft rustle as the cover first lifts, once per opening */
    if(S.theta>.06&&!S.rustled){S.rustled=true;sound('rustle');}else if(S.theta<.015){S.rustled=false;}
    /* shut again after being opened: the hint offers both ways on */
    if(S.wasOpen&&relock){S.wasOpen=false;setHint(REDUCED?'Open the book':'Pull the cover to the left, or slide the bolt back');canvas.classList.add('can-pull');}
    /* the hand-over starts only from a deliberate full open: the cover let go and come to rest wide open */
    if(!S.dragging&&!S.script&&S.theta>=TMAX&&S.vel===0){
      S.phase='open';S.openT=0;S.wantApp=false;canvas.classList.remove('can-pull');setHint(START);
    }
  }else if(S.phase==='open'){
    /* (owner, 13 Dec 2026) the app starts only when the page is clicked or tapped (or Enter): the open book waits, and can still be closed */
    S.flex*=Math.exp(-dt*10);S.openT+=dt;
    if(S.wantApp){S.wantT=(S.wantT||0)+dt;if((Math.abs(S.z-1)<.004&&orbitNear())||S.wantT>1.5){S.z=S.zT=1;S.wantApp=false;if(REDUCED){crossToApp();}else{beginHandover();}}}
  }else if(S.phase==='handover'){
    S.handT+=dt;S.hand=clamp(S.handT/2.5,0,1);
    /* the page now fills the screen, drawn in the canvas: only now does the layer fade to the real app */
    /* in the raster mode the last picture of the full-screen page may still be painting: wait for it (at most a second) */
    if(S.hand>=1&&(!R.settled||R.settled()||S.handT>3.5)){S.phase='filled';finish(650);}
  }
}
/* the time since the last frame, in steps of at most 20 ms, so the cover's spring stays steady and a slow screen still sees the book move at its
   real pace (up to a quarter of a second a frame) rather than in slow motion */
function advance(total){var n=Math.max(1,Math.ceil(total/.02)),h=total/n;for(var i=0;i<n&&!API.gone&&!leaving;i++){update(h);}}
function beginHandover(){API.zAtHandover=S.z; /* (test hook: the zoom as the hand-over begins) */
  S.phase='handover';S.handT=0;S.hand=0;
  stage.classList.add('is-quiet');
  /* the page ends filling the whole screen, where the real app is */
  handRect={x:0,y:0,w:vw,h:vh};
  handFrom=bookAppSize();
  if(MODE==='css'){R.handover();}
}
function crossToApp(){ /* reduced motion: no camera move, a plain cross-fade to the app */
  S.phase='fading';finish(450);
}

/* ---------- leaving: wait for the app underneath (its script runs before DOMContentLoaded), fade, then remove everything ---------- */
function whenAppReady(cb){if(window.SB_IN||D.readyState!=='loading'){/* the page under the book says by itself that the app is on its way (wait.js) */cb();}else{D.addEventListener('DOMContentLoaded',function(){cb();},{once:true});}}
function finish(ms){
  if(leaving||API.gone){return;}leaving=true;
  whenAppReady(function(){
    root.style.transitionDuration=ms+'ms';
    /* one frame at full opacity with the new duration, then the fade */
    window.requestAnimationFrame(function(){root.classList.add('is-leaving');});
    window.setTimeout(destroy,ms+60);
  });
}
function skip(){if(!API.gone&&!leaving){S.phase=S.phase==='closed'||S.phase==='unlatched'||S.phase==='open'?'skipped':S.phase;stage.classList.add('is-quiet');finish(280);}}
var listeners=[];
function on(t,type,fn,opt){t.addEventListener(type,fn,opt);listeners.push([t,type,fn,opt]);}
['pointerdown','touchstart','keydown','click'].forEach(function(t){on(window,t,unlockAudio,true);});
function destroy(){
  if(API.gone){return;}
  API.gone=true;running=false;window.clearInterval(appTimer);
  if(R&&R.stop){try{R.stop();}catch(e){}}
  listeners.forEach(function(l){l[0].removeEventListener(l[1],l[2],l[3]);});listeners=[];
  try{if(AC&&AC.close){AC.close();}}catch(e){}
  if(root.parentNode){root.parentNode.removeChild(root);}
  if(fontLink.parentNode){fontLink.parentNode.removeChild(fontLink);}
  HTMLEL.classList.remove('sbbk');
  try{if(D.activeElement&&D.activeElement!==D.body&&D.activeElement.blur){D.activeElement.blur();}}catch(e){}
}
API.skip=skip;
API.latchRect=function(){return latchBtn.getBoundingClientRect();};
/* the table lamp's switch (owner, 13 Dec 2026): the knob on its shade turns it off and on, with a short warm fade (none with reduced motion) and a
   soft click; remembered only while the page is open */
function toggleLamp(){S.lamp=S.lamp?0:1;S.lampPress=1;if(REDUCED){S.lampK=S.lamp;}sound('lamp');
  var t=S.lamp?'Turn the lamp off':'Turn the lamp on';lampBtn.setAttribute('aria-label',t);lampBtn.textContent=t;lampBtn.setAttribute('aria-pressed',S.lamp?'true':'false');
  if(R&&R.lampChanged){R.lampChanged();}kick();}
API.lamp=function(on){if(on!==undefined&&!!on!==!!S.lamp){toggleLamp();}return{on:S.lamp,level:S.lampK};};
API.lampRect=function(){return lampBtn.getBoundingClientRect();};

/* ---------- input ---------- */
/* turning and moving the view (owner, 13 Dec 2026: "panning around the space a little"), with SketchUp's mouse: the middle button orbits,
   Shift and the middle button pans, the wheel zooms; the right button also orbits (for a mouse or trackpad without a middle button), and two
   fingers moved together orbit on a touch screen (a pinch still zooms). The left button stays for the cover, the bolt, the tassel and the
   lamp. Only while the book is shut or being opened; it stays where it is left, and goes back to the usual view before the hand-over or on a
   double click on the table or rug */
/* a critically damped spring (exact for the step, so the same at 30 or 144 frames a second): o[k] towards t, its speed in o[k+'v'] */
function spring(o,k,t,dt){var w=13,v=o[k+'v']||0,d=o[k]-t,e=Math.exp(-w*dt),q=(v+w*d)*dt;o[k]=t+(d+q)*e;o[k+'v']=(v-w*q)*e;}
/* the camera is moving, or was a moment ago (the scene then draws every frame: see the idle rule in book-gl.js) */
function camBusy(){return S.t-(S.camT||-9)<.5||orbitMoving()||Math.abs(S.z-S.zT)>1e-4||!!orb||!!pinch;}
function orbitMoving(){var o=S.ov,b=S.ob;return Math.abs(o.y-b.y)+Math.abs(o.e-b.e)+Math.abs(o.x-b.x)+Math.abs(o.z-b.z)>1e-4;}
function orbitNear(){var o=S.ov;return Math.abs(o.y)+Math.abs(o.e)+Math.abs(o.x)+Math.abs(o.z)<.01;}
var orb=null,OB_Y=.61*1.25,OB_P=.6*1.25;
function orbitBy(dx,dy,pan){var b=S.ob;S.camT=S.t;
  if(pan){var k=1.6/Math.max(320,stage.getBoundingClientRect().height)/Math.max(S.z,.5);b.x=clamp(b.x-dx*k,-OB_P,OB_P);b.z=clamp(b.z+dy*k,-OB_P,OB_P);}
  else{b.y=clamp(b.y-dx*.0028,-OB_Y,OB_Y);b.e=clamp(b.e+dy*.0028,-1,1);}
  kick();}
function resetView(){S.ob.y=S.ob.e=S.ob.x=S.ob.z=0;S.zT=1;kick();}
API.view=function(){return{yaw:S.ov.y,el:S.ov.e,x:S.ov.x,z:S.ov.z,target:{yaw:S.ob.y,el:S.ob.e,x:S.ob.x,z:S.ob.z}};};
API.resetView=resetView;
stage.addEventListener('contextmenu',function(e){if(grabTarget(e)){e.preventDefault();}});
stage.addEventListener('mousedown',function(e){if(e.button===1){e.preventDefault();}}); /* no autoscroll on the middle button */
stage.addEventListener('dblclick',function(e){if(!canZoom()||!grabTarget(e)){return;}
  var b=API.bookRect&&API.bookRect(),r=stage.getBoundingClientRect(),x=e.clientX-r.left,y=e.clientY-r.top;
  if(b&&x>b.left-10&&x<b.right+10&&y>b.top-10&&y<b.bottom+10){return;}resetView();});
var drag={on:false,id:0,x0:0,th0:0,tassel:false};
function ptr(e){var r=stage.getBoundingClientRect();S.px=clamp((e.clientX-r.left)/r.width*2-1,-1,1);S.py=clamp(1-(e.clientY-r.top)/r.height*2,-1,1);S.lastMove=S.t;}
/* zoom: only while the book is closed or being opened; the anchor is the point (in -1..1 screen units) that stays put, as SketchUp zooms
   towards the pointer. Reduced motion takes the new zoom at once */
function canZoom(){return !API.gone&&!leaving&&(S.phase==='closed'||S.phase==='unlatched');}
function zoomTo(z,cx,cy){
  if(!canZoom()){return;}
  var r=stage.getBoundingClientRect();
  if(cx===undefined){S.zAx=0;S.zAy=0;}else{S.zAx=clamp((cx-r.left)/r.width*2-1,-1,1);S.zAy=clamp(1-(cy-r.top)/r.height*2,-1,1);}
  S.zT=clamp(z,ZMIN,ZMAX);S.camT=S.t;kick();
}
API.zoom=function(){return{z:S.z,target:S.zT,min:ZMIN,max:ZMAX};};
API.zoomTo=zoomTo;
/* the scroll wheel (and a trackpad pinch, which the browser sends as the wheel with Ctrl): scrolling up zooms in. The layer covers the whole
   window, so this takes no scrolling from anything else */
stage.addEventListener('wheel',function(e){
  if(API.gone){return;}e.preventDefault();
  var dy=e.deltaY*(e.deltaMode===1?16:e.deltaMode===2?400:1);dy=clamp(dy,-240,240);
  zoomTo(S.zT*Math.exp(-dy*(e.ctrlKey?.008:.0012)),e.clientX,e.clientY);
},{passive:false});
/* two fingers: a pinch zooms about the point between them; it ends any pull of the cover or the tassel the first finger began */
var touches={},pinch=null;
function touchN(){return Object.keys(touches).length;}
function pinchDist(){var k=Object.keys(touches),a=touches[k[0]],b=touches[k[1]];return{d:Math.max(1,Math.hypot(a.x-b.x,a.y-b.y)),x:(a.x+b.x)/2,y:(a.y+b.y)/2};}
/* is the pointer over the book? A mouse while it is in the window; a finger only while it presses */
stage.addEventListener('pointerleave',function(e){if(e.pointerType!=='touch'){S.inside=false;}});
var openPress=null;
stage.addEventListener('pointermove',function(e){
  if(e.pointerType!=='touch'||drag.on||orb||pinch){kick();} /* the scene may be resting (not drawing): the pointer's parallax and hover wake it */
  if(openPress&&e.pointerId===openPress.id&&Math.hypot(e.clientX-openPress.x,e.clientY-openPress.y)>6&&S.phase==='open'&&!REDUCED){
    S.phase='unlatched';canvas.classList.add('can-pull');canvas.classList.remove('can-start');drag.on=true;drag.tassel=false;drag.id=e.pointerId;drag.x0=openPress.x;drag.th0=S.theta;
    S.dragging=true;S.script=null;S.target=S.theta;canvas.classList.add('is-pulling');openPress=null;}
  /* the page shows it can be clicked while the pointer is over it */
  if(S.phase==='open'&&e.pointerType!=='touch'&&R.hitPage){var r2=stage.getBoundingClientRect(),hp=R.hitPage(e.clientX-r2.left,e.clientY-r2.top);S.pageHoverT=hp?1:0;canvas.classList.toggle('can-start',hp);}
  /* a press on the bolt that moves more than a few pixels pulls the cover instead */
  if(boltPress&&e.pointerId===boltPress.id&&!boltPress.moved&&Math.hypot(e.clientX-boltPress.x,e.clientY-boltPress.y)>6&&S.phase==='unlatched'&&!REDUCED){
    boltPress.moved=true;drag.on=true;drag.tassel=false;drag.id=e.pointerId;drag.x0=boltPress.x;drag.th0=S.theta;try{stage.setPointerCapture(e.pointerId);}catch(err){}
    S.dragging=true;S.script=null;S.target=S.theta;canvas.classList.add('is-pulling');}
  if(e.pointerType==='touch'&&touches[e.pointerId]){touches[e.pointerId]={x:e.clientX,y:e.clientY};}
  if(pinch){if(touchN()>=2){var q=pinchDist();zoomTo(pinch.z0*q.d/pinch.d0,q.x,q.y);if(canZoom()){orbitBy(q.x-pinch.mx,q.y-pinch.my,false);}pinch.mx=q.x;pinch.my=q.y;}return;}
  if(orb&&e.pointerId===orb.id){orbitBy(e.clientX-orb.x,e.clientY-orb.y,orb.pan||e.shiftKey&&orb.pan);orb.x=e.clientX;orb.y=e.clientY;return;}
  ptr(e);if(e.pointerType!=='touch'||drag.on){S.inside=true;}
  if(!drag.on||e.pointerId!==drag.id){return;}
  if(drag.tassel){var r=stage.getBoundingClientRect();if(R.grabMove){R.grabMove(e.clientX-r.left,e.clientY-r.top);}return;}
  var dx=drag.x0-e.clientX;
  if(S.phase==='closed'){
    if(S.latchOpen){return;}
    S.strainT=dx>0?1-Math.exp(-dx/70):0;if(dx>14){nag();}
  }else if(S.phase==='unlatched'){
    S.target=clamp(drag.th0+dx/coverPx*TMAX,0,TMAX);
  }
});
function grabTarget(e){return e.target===canvas||e.target===stage||(e.target.closest&&e.target.closest('#sbl-cssBook'));}
stage.addEventListener('pointerdown',function(e){
  kick();
  if(e.pointerType==='touch'){touches[e.pointerId]={x:e.clientX,y:e.clientY};
    if(touchN()>=2){if(drag.on){endDrag({pointerId:drag.id,pointerType:'touch'});}var q=pinchDist();pinch={d0:q.d,z0:S.zT,mx:q.x,my:q.y};try{stage.setPointerCapture(e.pointerId);}catch(err){}e.preventDefault();return;}}
  ptr(e);S.inside=true;S.pressN++;
  if((e.button===1||e.button===2)&&canZoom()&&grabTarget(e)){orb={id:e.pointerId,x:e.clientX,y:e.clientY,pan:e.button===1&&e.shiftKey};try{stage.setPointerCapture(e.pointerId);}catch(err){}e.preventDefault();return;}
  if(e.button!==undefined&&e.button!==0){return;}
  if(!grabTarget(e)){return;}
  /* on the open book: a press that stays put and is on the page starts the app; one that moves pulls the cover back (to close it) */
  if(S.phase==='open'){var rr=stage.getBoundingClientRect();openPress={id:e.pointerId,x:e.clientX,y:e.clientY,page:!!(R.hitPage&&R.hitPage(e.clientX-rr.left,e.clientY-rr.top))};try{stage.setPointerCapture(e.pointerId);}catch(err){}e.preventDefault();return;}
  if(S.phase!=='closed'&&S.phase!=='unlatched'){return;}
  /* the bookmark's tassel: a press that starts on it moves the tassel, not the cover */
  var r=stage.getBoundingClientRect();
  if(R.grab&&R.grab(e.clientX-r.left,e.clientY-r.top,e.pointerType)){
    drag.on=true;drag.tassel=true;drag.id=e.pointerId;try{stage.setPointerCapture(e.pointerId);}catch(err){}canvas.classList.add('is-pulling');e.preventDefault();return;}
  if(REDUCED&&S.phase==='closed'){return;}
  drag.on=true;drag.id=e.pointerId;drag.x0=e.clientX;drag.th0=S.theta;
  try{stage.setPointerCapture(e.pointerId);}catch(err){}
  if(S.phase==='unlatched'){S.dragging=true;S.script=null;S.target=S.theta;canvas.classList.add('is-pulling');}
  e.preventDefault();
});
function endDrag(e){
  /* a lifted finger points at nothing: the small light and the lean of the view that follow it go back to the middle (24 Dec 2026: after a tap on the lamp they
     stayed up there, so the cover was a third dimmer than before the tap) */
  if(e&&e.pointerType==='touch'){S.inside=false;if(!touchN()){S.px=S.py=0;S.lastMove=S.t;}}
  if(!drag.on||(e&&e.pointerId!==drag.id)){return;}
  drag.on=false;canvas.classList.remove('is-pulling');
  if(drag.tassel){drag.tassel=false;if(R.release){R.release();}return;}
  S.strainT=0;S.nagged=false;
  if(S.phase==='closed'&&!S.latchOpen){window.setTimeout(function(){if(S.phase==='closed'&&!S.latchOpen){setHint('Undo the bolt');}},1600);}
  if(S.phase==='unlatched'&&S.dragging){S.dragging=false;S.target=S.theta+S.vel*.12>TMAX/2?TMAX:0;}
}
function openUp(e){if(openPress&&e.pointerId===openPress.id){var pg=openPress.page;openPress=null;if(pg&&e.type==='pointerup'){startApp2();}}}
function liftTouch(e){if(e.pointerType==='touch'){delete touches[e.pointerId];if(touchN()<2){pinch=null;}}}
function endOrb(e){if(orb&&e.pointerId===orb.id){orb=null;}}
stage.addEventListener('pointerup',function(e){kick();endOrb(e);openUp(e);liftTouch(e);endDrag(e);});stage.addEventListener('pointercancel',function(e){endOrb(e);openUp(e);liftTouch(e);endDrag(e);});
latchBtn.addEventListener('click',toggleBolt);
lampBtn.addEventListener('click',toggleLamp);
latchBtn.addEventListener('pointerdown',function(e){boltPress=canRelock()?{id:e.pointerId,x:e.clientX,y:e.clientY,moved:false}:null;});
latchBtn.addEventListener('pointerenter',function(){S.hoverT=1;kick();});
latchBtn.addEventListener('pointerleave',function(){S.hoverT=0;kick();});
latchBtn.addEventListener('focus',function(){S.hoverT=1;kick();});
latchBtn.addEventListener('blur',function(){S.hoverT=0;kick();});
openBtn.addEventListener('click',function(){if(S.phase==='unlatched'){openBtn.hidden=true;S.theta=TMAX;S.vel=0;S.phase='open';S.openT=0;S.wantApp=false;setHint(START);kick();}});
skipBtn.addEventListener('click',skip);
/* measured as a machine without real graphics (owner, 15 Dec 2026): no book, straight to the app. Chosen by hand in Settings, it still shows */
if(PROF.p==='lite'&&PROF.why!=='setting'&&PROF.why!=='test'){skip();}
skipBox.addEventListener('change',function(){saveSkip(skipBox.checked);});
/* keys: while the book shows, the app underneath sees none of them (this listener is on the window, in the capture phase).
   Escape skips the book; Enter or Space undoes the bolt; Left opens, Right closes; + and - zoom in and out. Buttons and the checkbox keep their own Enter and Space */
function onKey(e){
  if(API.gone){return;}
  e.stopImmediatePropagation();
  if(e.type!=='keydown'){return;}
  kick(); /* a key may change the scene, which may be resting (not drawing) */
  if(e.key==='Escape'||e.key==='Esc'){e.preventDefault();skip();return;}
  if(e.altKey||e.ctrlKey||e.metaKey){return;}
  var t=e.target;
  if(t===skipBtn||t===skipBox||t===openBtn||t===lampBtn){return;}
  if((e.key==='Enter'||e.key===' ')&&t!==latchBtn&&((S.phase==='closed'&&!S.latchOpen)||canRelock())){e.preventDefault();toggleBolt();return;}
  if((e.key==='Enter'||e.key===' ')&&S.phase==='open'){e.preventDefault();startApp2();return;}
  if(e.key==='+'||e.key==='='){e.preventDefault();zoomTo(S.zT*1.12);return;}
  if(e.key==='-'||e.key==='_'){e.preventDefault();zoomTo(S.zT/1.12);return;}
  if(e.key==='ArrowLeft'){
    e.preventDefault();
    if(S.phase==='closed'&&!S.latchOpen){S.strainT=1;nag();window.setTimeout(function(){S.strainT=0;S.nagged=false;},380);}
    else if(S.phase==='unlatched'){if(REDUCED){openBtn.click();}else{scriptTo(TMAX,1.5);}}
  }else if(e.key==='ArrowRight'){
    e.preventDefault();if(S.phase==='open'&&!REDUCED){S.phase='unlatched';canvas.classList.add('can-pull');}if(S.phase==='unlatched'&&!REDUCED){scriptTo(0,1.1);}
  }
}
on(window,'keydown',onKey,true);on(window,'keyup',onKey,true);on(window,'keypress',onKey,true);
/* focus stays on the book while it shows (the app underneath may focus something as it loads) */
on(window,'focusin',function(e){if(!API.gone&&!leaving&&e.target&&!root.contains(e.target)){try{root.focus({preventScroll:true});}catch(x){}}},true);
