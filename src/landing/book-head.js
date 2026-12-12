/* The book landing page (web build only; owner's decisions, 12 Dec 2026).
   An architect's folio on a coffee table, drawn with WebGL; the cover, endpaper, tracing sheet, hasp engraving, title strip and the app page are live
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
var API=window.sbLanding={gone:false,state:null};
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
var stage=$('stage'),canvas=$('scene'),app=$('app'),hintEl=$('hint'),latchBtn=$('latchButton'),openBtn=$('openButton'),
    techLine=$('techLine'),skipBtn=$('skip'),skipBox=$('straight'),
    texCover=$('texCover'),texEnd=$('texEndpaper'),texTissue=$('texTissue'),texLatch=$('texLatch'),texStrip=$('texStrip');
var REDUCED=!!(window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches);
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

/* ---------- book dimensions (world units; the book lies on the table, y is up) ---------- */
var W=1.5,HC=2.06,TC=0.035,HY=0.256,TMAX=188*DEG;
var PAGE_X=0.03,PAGE_W=1.41,PAGE_D=1.94,PAGE_Y=0.2535,MARGIN=0.05;
var TIS_L=1.39,HASP_X=1.53,HASP_Y=0.305,HASP_L=0.47,HASP_REST=217*DEG;
var FOV=32*DEG;

/* ---------- state ---------- */
var S={phase:'closed',latchOpen:false,latchT:0,hasp:0,hover:0,hoverT:0,strain:0,strainT:0,
       theta:0,vel:0,target:0,flex:0,dragging:false,script:null,openT:0,hand:0,handT:0,t:0,fade:0,
       px:0,py:0,sx:0,sy:0,lastMove:-10,nagged:false,inside:false,pressN:0};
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
function audio(){if(AC){return AC;}try{var C=window.AudioContext||window.webkitAudioContext;if(C){AC=new C();}}catch(e){AC=null;}return AC;}
function burst(t,freq,dur,vol,q){
  var a=AC,n=Math.floor(a.sampleRate*dur),b=a.createBuffer(1,n,a.sampleRate),d=b.getChannelData(0),i;
  for(i=0;i<n;i++){d[i]=(Math.random()*2-1)*Math.pow(1-i/n,2.5);}
  var s=a.createBufferSource();s.buffer=b;var f=a.createBiquadFilter();f.type='bandpass';f.frequency.value=freq;f.Q.value=q||3;
  var g=a.createGain();g.gain.value=vol;s.connect(f);f.connect(g);g.connect(a.destination);s.start(t);
}
function ping(t,freq,dur,vol){
  var a=AC,o=a.createOscillator(),g=a.createGain();o.type='sine';o.frequency.value=freq;
  g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(0.0001,t+dur);o.connect(g);g.connect(a.destination);o.start(t);o.stop(t+dur+.02);
}
function sound(kind){
  try{
    var a=audio();if(!a){return;}if(a.state==='suspended'){a.resume();}
    var t=a.currentTime+.005;
    if(kind==='latch'){burst(t,3200,.04,.5,4);ping(t,2750,.22,.035);ping(t,4120,.12,.02);burst(t+.09,1500,.06,.3,2);burst(t+.62,700,.09,.22,1.2);}
    else if(kind==='rattle'){burst(t,2400,.03,.16,5);burst(t+.05,1900,.03,.1,5);}
    else if(kind==='thud'){burst(t,140,.16,.7,.8);burst(t,900,.05,.08,1);}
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
function haspAngle(t){
  if(t<.09){return 11*DEG*(1-Math.pow(1-t/.09,2));}
  if(t<.24){return (11-1.5*Math.sin((t-.09)/.15*Math.PI))*DEG;}
  var u=(t-.24)/.5;
  if(u<1){return lerp(11*DEG,HASP_REST,u*u*(1.6-.6*u));}
  var v=(t-.74);
  return HASP_REST-13*DEG*Math.exp(-v*7)*Math.abs(Math.sin(v*13));
}
function undoLatch(){
  if(S.latchOpen||S.phase!=='closed'){return;}
  S.latchOpen=true;S.latchT=0;S.strainT=0;sound('latch');
  latchBtn.hidden=true;
  if(REDUCED){S.latchT=5;S.phase='unlatched';setHint('Open the book');openBtn.hidden=false;openBtn.focus();kick();return;}
  window.setTimeout(function(){if(S.phase==='closed'){S.phase='unlatched';setHint('Pull the cover to the left');canvas.classList.add('can-pull');}},620);
  if(D.activeElement===latchBtn||D.activeElement===D.body||D.activeElement===root){try{canvas.focus({preventScroll:true});}catch(e){}}
}
function nag(){setHint('Undo the latch first');if(!S.nagged){S.nagged=true;sound('rattle');}}
function scriptTo(target,dur){S.script={a:S.theta,b:target,t:0,dur:dur};S.dragging=false;}
function update(dt){
  S.t+=dt;
  S.fade=Math.min(1,S.fade+dt/1.4);
  S.sx+=(S.px-S.sx)*(1-Math.exp(-dt*3));S.sy+=(S.py-S.sy)*(1-Math.exp(-dt*3));
  S.hover+=(S.hoverT-S.hover)*(1-Math.exp(-dt*8));
  S.strain+=(S.strainT-S.strain)*(1-Math.exp(-dt*(S.strainT>S.strain?16:7)));
  if(S.latchOpen){S.latchT+=dt;S.hasp=haspAngle(S.latchT);}else{S.hasp=S.strain*3*DEG;}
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
    if(!S.dragging&&!S.script&&S.theta>=TMAX&&S.vel===0){
      S.phase='open';S.openT=0;canvas.classList.remove('can-pull');setHint('');
      if(REDUCED){crossToApp();}
    }
  }else if(S.phase==='open'){
    S.flex*=Math.exp(-dt*10);S.openT+=dt;
    if(S.openT>1.5){beginHandover();}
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
function beginHandover(){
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
function whenAppReady(cb){if(D.readyState!=='loading'){cb();}else{D.addEventListener('DOMContentLoaded',function(){cb();},{once:true});}}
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

/* ---------- input ---------- */
var drag={on:false,id:0,x0:0,th0:0};
function ptr(e){var r=stage.getBoundingClientRect();S.px=clamp((e.clientX-r.left)/r.width*2-1,-1,1);S.py=clamp(1-(e.clientY-r.top)/r.height*2,-1,1);S.lastMove=S.t;}
/* is the pointer over the book? A mouse while it is in the window; a finger only while it presses */
stage.addEventListener('pointerleave',function(e){if(e.pointerType!=='touch'){S.inside=false;}});
stage.addEventListener('pointermove',function(e){
  ptr(e);if(e.pointerType!=='touch'||drag.on){S.inside=true;}
  if(!drag.on||e.pointerId!==drag.id){return;}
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
  ptr(e);S.inside=true;S.pressN++;
  if(e.button!==undefined&&e.button!==0){return;}
  if(!grabTarget(e)){return;}
  if(S.phase!=='closed'&&S.phase!=='unlatched'){return;}
  if(REDUCED&&S.phase==='closed'){return;}
  drag.on=true;drag.id=e.pointerId;drag.x0=e.clientX;drag.th0=S.theta;
  try{stage.setPointerCapture(e.pointerId);}catch(err){}
  if(S.phase==='unlatched'){S.dragging=true;S.script=null;S.target=S.theta;canvas.classList.add('is-pulling');}
  e.preventDefault();
});
function endDrag(e){
  if(e&&e.pointerType==='touch'){S.inside=false;}
  if(!drag.on||(e&&e.pointerId!==drag.id)){return;}
  drag.on=false;S.strainT=0;S.nagged=false;canvas.classList.remove('is-pulling');
  if(S.phase==='closed'&&!S.latchOpen){window.setTimeout(function(){if(S.phase==='closed'&&!S.latchOpen){setHint('Undo the latch');}},1600);}
  if(S.phase==='unlatched'&&S.dragging){S.dragging=false;S.target=S.theta+S.vel*.12>TMAX/2?TMAX:0;}
}
stage.addEventListener('pointerup',endDrag);stage.addEventListener('pointercancel',endDrag);
latchBtn.addEventListener('click',undoLatch);
latchBtn.addEventListener('pointerenter',function(){S.hoverT=1;});
latchBtn.addEventListener('pointerleave',function(){S.hoverT=0;});
latchBtn.addEventListener('focus',function(){S.hoverT=1;});
latchBtn.addEventListener('blur',function(){S.hoverT=0;});
openBtn.addEventListener('click',function(){if(S.phase==='unlatched'){openBtn.hidden=true;setHint('');S.phase='open';crossToApp();}});
skipBtn.addEventListener('click',skip);
skipBox.addEventListener('change',function(){saveSkip(skipBox.checked);});
/* keys: while the book shows, the app underneath sees none of them (this listener is on the window, in the capture phase).
   Escape skips the book; Enter or Space undoes the latch; Left opens, Right closes. Buttons and the checkbox keep their own Enter and Space */
function onKey(e){
  if(API.gone){return;}
  e.stopImmediatePropagation();
  if(e.type!=='keydown'){return;}
  if(e.key==='Escape'||e.key==='Esc'){e.preventDefault();skip();return;}
  if(e.altKey||e.ctrlKey||e.metaKey){return;}
  var t=e.target;
  if(t===skipBtn||t===skipBox||t===openBtn){return;}
  if((e.key==='Enter'||e.key===' ')&&t!==latchBtn&&S.phase==='closed'&&!S.latchOpen){e.preventDefault();undoLatch();return;}
  if(e.key==='ArrowLeft'){
    e.preventDefault();
    if(S.phase==='closed'&&!S.latchOpen){S.strainT=1;nag();window.setTimeout(function(){S.strainT=0;S.nagged=false;},380);}
    else if(S.phase==='unlatched'){if(REDUCED){openBtn.click();}else{scriptTo(TMAX,1.5);}}
  }else if(e.key==='ArrowRight'){
    e.preventDefault();if(S.phase==='unlatched'&&!REDUCED){scriptTo(0,1.1);}
  }
}
on(window,'keydown',onKey,true);on(window,'keyup',onKey,true);on(window,'keypress',onKey,true);
/* focus stays on the book while it shows (the app underneath may focus something as it loads) */
on(window,'focusin',function(e){if(!API.gone&&!leaving&&e.target&&!root.contains(e.target)){try{root.focus({preventScroll:true});}catch(x){}}},true);
