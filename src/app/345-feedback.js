/* ================= feedback: a button in the top bar (owner's request, 16 Dec 2026) =================
   One link, FEEDBACK_URL. A desktop or tablet shows a small menu with the link as a QR code to scan or click; a phone, where the
   button lives in More, opens the form straight away (there is no scanning the phone in your hand). Nothing is sent or fetched until then.
   FEEDBACK_QR is the code for the link, made by test/tools/feedback-qr.mjs: one hex digit for every four squares, row by row.
   To change the link:  node test/tools/feedback-qr.mjs --write <new link>   (it rewrites both lines; the check s-fb-qr fails if they disagree) */
const FEEDBACK_URL='https://script.google.com/macros/s/AKfycbyivS9Rsmjq-w4_k_j1xV1vXsXQg-pFXPsBjT5Uw4HkX6rij3JIL64qULUCUiFAt2aj/exec';
const FEEDBACK_QR='fe60d2524bfc10d89c08906ea2c042b4bb75ccdeca35dbab93f9b7aec17f244e2107faaaaaaaafe011531f1800be30cf812be503b52e74c5dfb1eda99bd57a118332904c78df6c1240ee1a21814ebf9ce81e85e20e04a645b00df292fd917474e1171e70ebe8c5666804ecb2b7c9f12ae0fd16fa76fc1456dc734c7f6bb6aa396ac913ff1bc91f6f882fc33fdc4573fc5c225c937b8b0935d20797fba1c23b4d14562c4e59a46b810c6dd0dbe2c4821c6725fe6c42ee58654b5ee327ba38b1c2aff1502318f17fa137b4d9acfffc00ff004604470c77f9ebeb54ead055c31ffb1dba8cefa77fc5d743e670e1eeaf560b9f950455d69de14fef392e70b10';
/* the code as SVG: always black on white with a quiet zone of four squares, whatever the theme, so it scans */
function feedbackQR(px){const h=FEEDBACK_QR,N=Math.floor(Math.sqrt(h.length*4)),on=i=>parseInt(h[i>>2],16)>>(3-i%4)&1;let d='';
  for(let r=0;r<N;r++)for(let c=0;c<N;c++){if(!on(r*N+c))continue;let n=1;while(c+n<N&&on(r*N+c+n))n++;d+=`M${c+4} ${r+4}h${n}v1h-${n}z`;c+=n-1}
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${N+8} ${N+8}" width="${px}" height="${px}" shape-rendering="crispEdges" role="img" aria-label="QR code for the feedback form" style="display:block"><path fill="#fff" d="M0 0h${N+8}v${N+8}H0z"/><path fill="#000" d="${d}"/></svg>`}
function feedbackOpen(){window.open(FEEDBACK_URL,'_blank','noopener')}
(()=>{const b=$('#b-fb'),p=$('#pop-fb');if(!b||!p)return;const shown=()=>b.getClientRects().length>0;
  b.addEventListener('click',e=>{e.stopPropagation();
    /* the button is not in a phone's top bar (no room): More › Give feedback, the menu and Search come here, and the form opens at once */
    if(PHONE()&&!shown()){closePops();feedbackOpen();return}
    if(!p.firstChild){const a=`href="${esc(FEEDBACK_URL)}" target="_blank" rel="noopener"`;
      p.innerHTML=`<h3>Give feedback</h3><p style="margin:0 8px 8px;font-size:13px;color:var(--muted)">Scan with your phone, or click the code</p><a id="fb-qr" ${a} aria-label="Open the feedback form" style="display:block;width:182px;margin:0 auto 8px;border:1px solid var(--line);border-radius:7px;overflow:hidden">${feedbackQR(180)}</a><p style="margin:0 8px 6px;text-align:center;font-size:13.5px"><a id="fb-link" ${a} style="color:inherit;text-decoration:underline">Open the feedback form</a></p>`}
    togglePop('#pop-fb')});
  /* the form opens in its own tab; the menu has done its job */
  p.addEventListener('click',e=>{if(e.target.closest('a'))setTimeout(()=>closePops(),0)});
  /* always in the menu too, after Guide: the top bar has no room for the button at some widths (below) */
  const g=$('#m-guide');if(g){const m=document.createElement('button');m.type='button';m.className='mi';m.id='m-fb';m.innerHTML=b.querySelector('svg').outerHTML+'Give feedback';g.after(m);m.addEventListener('click',e=>{e.stopPropagation();closePops();b.click()})}
  /* the button never costs the top bar a row: where it would push the bar onto another row (measured: an iPad lying down at 1024 px, upright at 834 px,
     a window about 910 to 950 px wide, more with the Campus button showing) it steps aside and the menu's Give feedback is the way in.
     Measured, not a list of widths, so it holds for any font and any later button */
  /* nor does it cut the save status short: on a laptop about 1280 px wide the bar is full, and the button's 44 px would come out of the plan name's block.
     Judged against the two statuses of a plan not yet saved to a file (the longest that fit there today), not the one showing, so the button does not come and go as the status changes */
  const bar=$('header.top'),sp=$('#status span'),NEED=['Autosave on (this browser) · not saved to a file','Saving in this browser… · not saved to a file'];
  /* by how many px is the longer of the two cut short as the bar stands? (With wider fonts it is cut a little even with no button; the button steps aside if it makes that any worse.) Tried with the words themselves (the name block's width follows its words), then put back, all before the next paint */
  const cut=()=>{if(!sp||!sp.getClientRects().length)return 0;const t=sp.textContent;let c=0;for(const n of NEED){sp.textContent=n;c=Math.max(c,sp.scrollWidth-sp.clientWidth)}sp.textContent=t;return c};
  const fit=()=>{b.style.display='';if(!shown())return;const h=bar.offsetHeight,c=cut();b.style.display='none';if(bar.offsetHeight>=h&&c<=cut()+1)b.style.display=''};
  /* again whenever the bar or its row of buttons changes size, or one of its buttons appears, goes or changes (the Campus button, the floor's name, the touch sizes set at start-up) */
  const later=()=>requestAnimationFrame(fit);fit();addEventListener('load',later);addEventListener('resize',fit);if(window.ResizeObserver){const ro=new ResizeObserver(later);ro.observe(bar);ro.observe(b.parentElement)}
  new MutationObserver(rs=>{if(rs.some(r=>r.target!==b))fit()}).observe(bar,{subtree:true,attributes:true,attributeFilter:['hidden','style','class']})})();
