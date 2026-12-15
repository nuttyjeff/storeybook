/* The book's loader: build.js --web puts it, minified, in index.html before the app script (the single-file build has no book).
   It shows the book unless the person ticked "Open StoreyBook straight away next time" (storeybook.openStraightAway = "1"), or the browser is driven
   by a test (navigator.webdriver), so the test kit drives the app as before. A test that wants the book sets storeybook.forceBook = "1" first.
   Storage that throws means the book shows. When it shows, the page gets the class sbbk (a plain cover in the book's colour, so the empty app never
   flashes first) and the book's own script, loaded alongside the app script, never in its way. If that script fails, or has not arrived in 8 s,
   the cover goes and the app shows; the book script then stays away. */
(function(){
  var d=document.documentElement,f,k;
  try{var l=localStorage;f=l.getItem('storeybook.forceBook')=='1';k=l.getItem('storeybook.openStraightAway')=='1'}catch(e){}
  if(k||navigator.webdriver&&!f)return;
  /* no graphics card (owner, 15 Dec 2026: "on a pc with no GPU maybe just remove the entire landing page"): the browser refuses a WebGL context that
     would only run in software, so the app opens straight away. Book graphics set by hand (Settings) still show the book; tests force it */
  if(!f){var g;try{g=localStorage.getItem('storeybook.bookGraphics')}catch(e){}if(!g||g=='auto'){var c=document.createElement('canvas');try{if(!c.getContext('webgl2',{failIfMajorPerformanceCaveat:true}))return}catch(e){return}}}
  d.classList.add('sbbk');
  var s=document.createElement('script'),off=function(){d.classList.remove('sbbk')};
  /* the book's still picture (wide or tall screen), asked for now so it is there the moment the book's script shows it */
  var pp=innerWidth>=innerHeight?'__POSTER_D__':'__POSTER_P__';if(pp){var lk=document.createElement('link');lk.rel='preload';lk.as='image';lk.href=pp;document.head.appendChild(lk)}
  s.src='__LANDING__';s.onerror=off;setTimeout(off,8000);
  document.head.appendChild(s);
})();
