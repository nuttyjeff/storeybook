/* The page while the app's main script is still on its way (29 Dec 2026): build.js --web puts this, minified, in index.html before that script; the look is
   wait.css. The single-file build has nothing to wait for and does not have it.
   After 0.6 s a thin line says "Getting ready". The first press on one of the buttons named in SAFE is kept, and done when the app is there. Only that one, and it is
   the button that is kept, not the place on the screen: if it is then hidden, off, covered by something, or already on, nothing is pressed. SAFE names only what opens or
   chooses something. Nothing that saves, sends, deletes, undoes, locks or accepts may be added to it.
   window.SB_IN is a promise: the main script is there, or will not come. The book's large pictures wait for it (book-head.js, bigPics) */
(function(){
  var D=document,SAFE='#mbar button,.dock button,.top .seg button,#b-floor,#b-find,#b-set,#b-fb,#b-more',LATE=40000;
  var kept=null,line=null,over=false,inNow;
  window.SB_IN=new Promise(function(r){inNow=r});
  function say(t,reload){
    /* not over the book, nor under the loader's cover */
    if(!D.body||D.getElementById('sbl-root')||D.documentElement.classList.contains('sbbk')){setTimeout(function(){if(over!=='in'&&(reload||!over)&&!(line&&line.re))say(t,reload)},200);return}
    if(!line){line=D.createElement('div');line.id='sb-wait';line.innerHTML='<i></i><span role="status"></span><span aria-hidden="true"></span>';D.body.appendChild(line)}
    /* told to a screen reader once: the words go in after the empty line, and are not written again */
    var s=line.children;setTimeout(function(){if(s[1].textContent!==t)s[1].textContent=t},50);s[2].textContent=over||reload?'':then();
    if(reload&&!line.re){line.re=1;var b=D.createElement('button');b.type='button';b.className='btn primary';b.textContent='Reload';b.onclick=function(){location.reload()};line.appendChild(b)}
  }
  function then(){return kept?', then '+(kept.getAttribute('aria-label')||kept.textContent).replace(/[\s▾]+$/,'').trim():''}
  function press(e){
    if(window.SB_PART){/* the app is there and has this press itself */kept=null;return}
    var b=e.target.closest&&e.target.closest(SAFE);if(over||kept||!b||b.disabled)return;
    kept=b;b.setAttribute('data-next','')/* not a class: the app copies the classes of some buttons to new ones */;if(line&&!line.re)say('Getting ready')}
  function drop(){if(kept)kept.removeAttribute('data-next');removeEventListener('click',press,true)}
  function done(e){var t=e.target;if(!t||!t.defer||over)return;D.removeEventListener('load',done,true);D.removeEventListener('error',done,true);clearTimeout(t1);clearTimeout(t2);inNow();
    /* an error, or something else came in place of the script (a page of the site, half a file): the app's last line makes SB_PART */
    if(!window.SB_PART){over='no';drop();kept=null;say('StoreyBook could not be loaded. Check the connection.',1);return}
    over='in';if(line)line.remove();
    requestAnimationFrame(function(){var b=kept;drop();if(!b||!b.isConnected||b.disabled||b.classList.contains('on')||b.getAttribute('aria-pressed')==='true')return;
      var r=b.getBoundingClientRect(),h=r.width&&D.elementFromPoint(r.left+r.width/2,r.top+r.height/2);if(h&&b.contains(h))b.click()})}
  var t1=setTimeout(function(){say('Getting ready')},600),t2=setTimeout(function(){say('Still getting ready. The connection is slow.',1)},LATE);
  addEventListener('click',press,true);/* a script's load goes as far as the document, not the window */D.addEventListener('load',done,true);D.addEventListener('error',done,true);
})();
