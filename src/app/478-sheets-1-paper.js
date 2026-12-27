/* ================= drawing sheets: the paper ================= */
/* Stage 1 and stage 2 deliverables (22 Dec 2026). A sheet is a list of marks in PAPER MILLIMETRES (x right, y down, 0,0 the top-left corner of the sheet),
   made once and written out two ways: as SVG for the Sheets view, and as a PDF made here in the browser (nothing is uploaded, no library).
   In both a line is a line and a word is a word: nothing is a picture of the screen. The one exception is a word the PDF's built-in Helvetica has no
   letters for (Chinese, Tamil, Thai): it is written as a small black-and-white image of that word at 24 dots per mm, so it is not lost.
   Marks
     {k:'p',d,s,f,w,da,o}   a path: d is flat, 'M',x,y,'L',x,y,'C',x1,y1,x2,y2,x,y,'Z'; s line colour, f fill, w line width mm, da dashes mm, o see-through 0 to 1
     {k:'t',x,y,t,sz,b,a,r,c,h}   text: sz the size in mm, b bold, a start/middle/end, r turned clockwise in degrees, h a white halo
     {k:'i',x,y,w,h,src,pw,ph}   a JPEG picture: the map on the site plan (296), the only one there is
     {k:'c',x,y,w,h} and {k:'e'}   what follows is cut to a box, until 'e'
   Files: 478-sheets-1-paper (this), -2-plans (floors), -3-solid (elevations, sections, the 3D view), -4-set (the drawing list and the title block),
   479-sheets-1-report, -2-view (the Sheets view), -3-cad (DXF and IFC). */
const SH_INK='#1b2026',SH_GREY='#aeb4ba',SH_MUTE='#5d666f',SH_MM=72/25.4;
const shNew=(w,h)=>({w,h,ops:[]});
/* 'none' is no paint. In the PDF it was written as a colour, and a reader drew nothing more of that page */
function shP(C,d,o){if(!d||!d.length)return;const p=Object.assign({k:'p',d,s:null,f:null,w:0.18},o);p.f=shCol(p.f);p.s=shCol(p.s);C.ops.push(p)}
function shLine(C,x1,y1,x2,y2,w,s,da){shP(C,['M',x1,y1,'L',x2,y2],{s:s||SH_INK,w:w||0.18,da:da||null})}
function shRect(C,x,y,w,h,o){shP(C,['M',x,y,'L',x+w,y,'L',x+w,y+h,'L',x,y+h,'Z'],o)}
const shPolyD=(p,cl)=>{const d=[];p.forEach((q,i)=>d.push(i?'L':'M',q[0],q[1]));if(cl)d.push('Z');return d};
const SH_K=0.5522847498;
const shEllD=(x,y,rx,ry)=>{const a=rx*SH_K,b=ry*SH_K;return['M',x+rx,y,'C',x+rx,y+b,x+a,y+ry,x,y+ry,'C',x-a,y+ry,x-rx,y+b,x-rx,y,'C',x-rx,y-b,x-a,y-ry,x,y-ry,'C',x+a,y-ry,x+rx,y-b,x+rx,y,'Z']};
/* v 'c': y is the middle of the letters' height, not the line they stand on */
function shT(C,x,y,t,sz,o){t=String(t==null?'':t);if(!t.trim())return;o=o||{};const r=o.r||0;if(o.v==='c'){const g=r*Math.PI/180,k=sz*0.36;x-=Math.sin(g)*k;y+=Math.cos(g)*k}
  C.ops.push({k:'t',x,y,t,sz,b:!!o.b,a:o.a||'start',r,c:o.c||SH_INK,h:!!o.h})}
const shClip=(C,x,y,w,h,fn)=>{C.ops.push({k:'c',x,y,w,h});try{fn()}finally{C.ops.push({k:'e'})}};
/* ---- how wide a word is: Helvetica's and Helvetica Bold's own letter widths (thousandths of the size), so the PDF and the view set text alike ---- */
const SH_WR='278 278 355 556 556 889 667 191 333 333 389 584 278 333 278 278 556 556 556 556 556 556 556 556 556 556 278 278 584 584 584 556 1015 667 667 722 722 667 611 778 722 278 500 667 556 833 722 778 667 778 722 667 611 722 667 944 667 667 611 278 278 278 469 556 333 556 556 500 556 556 278 556 556 222 222 500 222 833 556 556 556 556 333 500 278 556 500 722 500 500 500 334 260 334 584'.split(' ').map(Number);
const SH_WB='278 333 474 556 556 889 722 238 333 333 389 584 278 333 278 278 556 556 556 556 556 556 556 556 556 556 333 333 584 584 584 611 975 722 722 722 722 667 611 778 722 278 556 722 611 833 722 778 667 778 722 667 611 722 667 944 667 667 611 333 278 333 584 556 333 556 611 556 611 556 333 611 611 278 278 556 278 889 611 611 611 611 389 556 333 611 556 778 556 556 500 389 280 389 584'.split(' ').map(Number);
const SH_WX={'·':278,'°':400,'×':584,'²':333,'³':333,'—':1000,'…':1000,'•':350,'‘':222,'’':222,'“':333,'”':333,'ø':611};
/* letters Helvetica has not, written with ones it has */
const SH_SWAP={'≥':'>=','≤':'<=','→':'->','←':'<-','−':'-','▸':'>','✓':'yes','✗':'no','△':'','\u2009':' ','\u202f':' ','′':"'",'″':'"','⌀':'ø','Ø':'Ø'};
const shWords=t=>String(t).replace(/[\r\n\t]+/g,' ').replace(/[≥≤→←−▸✓✗△\u2009\u202f′″⌀]/g,c=>SH_SWAP[c]);
/* the letters above 127 that WinAnsi keeps somewhere else than Latin-1 */
const SH_CP={'€':128,'‚':130,'„':132,'…':133,'†':134,'‡':135,'‰':137,'Š':138,'Œ':140,'Ž':142,'‘':145,'’':146,'“':147,'”':148,'•':149,'–':150,'—':151,'™':153,'š':154,'œ':156,'ž':158,'Ÿ':159};
const shCode=c=>{const n=c.charCodeAt(0);return n>=32&&n<127?n:n>=160&&n<256?n:SH_CP[c]||0};
const shLatin=t=>{for(const c of t)if(!shCode(c))return false;return true};
let shMeasCv=null;
function shW(t,sz,b){t=shWords(t);if(!shLatin(t)){shMeasCv=shMeasCv||document.createElement('canvas').getContext('2d');shMeasCv.font=(b?'700 ':'')+'100px Helvetica,Arial,sans-serif';return shMeasCv.measureText(t).width/100*sz}
  const W=b?SH_WB:SH_WR;let n=0;for(const c of t){const k=c.charCodeAt(0);n+=k<127?W[k-32]:SH_WX[c]||556}return n*sz/1000}
/* the words cut into lines no wider than w */
function shWrap(t,w,sz,b){const out=[];String(t==null?'':t).split('\n').forEach(par=>{let ln='';shWords(par).split(/\s+/).forEach(wd=>{while(shW(wd,sz,b)>w&&wd.length>1){let n=wd.length-1;while(n>1&&shW(wd.slice(0,n),sz,b)>w)n--;if(ln){out.push(ln);ln=''}out.push(wd.slice(0,n));wd=wd.slice(n)}
    const tr=ln?ln+' '+wd:wd;if(ln&&shW(tr,sz,b)>w){out.push(ln);ln=wd}else ln=tr});out.push(ln)});return out}
const shFit=(t,w,sz,b)=>{t=shWords(t);if(shW(t,sz,b)<=w)return t;while(t.length>1&&shW(t+'…',sz,b)>w)t=t.slice(0,-1);return t+'…'};
/* ---- the plan's own symbols (SVG, in plan millimetres) onto the sheet. M is [a,b,c,d,e,f], plan to paper. css(classes) gives how a class is drawn on paper:
   {s,f,w,o}, w in paper mm; a stroke-width written on the shape itself is a real width and is scaled ---- */
const shMul=(m,n)=>[m[0]*n[0]+m[2]*n[1],m[1]*n[0]+m[3]*n[1],m[0]*n[2]+m[2]*n[3],m[1]*n[2]+m[3]*n[3],m[0]*n[4]+m[2]*n[5]+m[4],m[1]*n[4]+m[3]*n[5]+m[5]];
const shAp=(m,x,y)=>[m[0]*x+m[2]*y+m[4],m[1]*x+m[3]*y+m[5]];
function shTrf(m,t){const re=/(\w+)\(([^)]*)\)/g;let q;while((q=re.exec(t||''))){const v=q[2].split(/[\s,]+/).filter(Boolean).map(Number);
    if(q[1]==='translate')m=shMul(m,[1,0,0,1,v[0]||0,v[1]||0]);else if(q[1]==='scale')m=shMul(m,[v[0],0,0,v.length>1?v[1]:v[0],0,0]);
    else if(q[1]==='rotate'){const g=v[0]*Math.PI/180,c=Math.cos(g),s=Math.sin(g);if(v.length>2)m=shMul(m,[1,0,0,1,v[1],v[2]]);m=shMul(m,[c,s,-s,c,0,0]);if(v.length>2)m=shMul(m,[1,0,0,1,-v[1],-v[2]])}
    else if(q[1]==='matrix')m=shMul(m,v)}return m}
/* an SVG arc as Bézier curves */
function shArcTo(d,x1,y1,rx,ry,ph,fa,fs2,x2,y2){rx=Math.abs(rx);ry=Math.abs(ry);if(!rx||!ry||(x1===x2&&y1===y2)){d.push('L',x2,y2);return}
  const g=ph*Math.PI/180,c=Math.cos(g),s=Math.sin(g),dx=(x1-x2)/2,dy=(y1-y2)/2,xp=c*dx+s*dy,yp=-s*dx+c*dy,L=xp*xp/(rx*rx)+yp*yp/(ry*ry);if(L>1){rx*=Math.sqrt(L);ry*=Math.sqrt(L)}
  const n=Math.max(0,rx*rx*ry*ry-rx*rx*yp*yp-ry*ry*xp*xp),k=(fa!==fs2?1:-1)*Math.sqrt(n/(rx*rx*yp*yp+ry*ry*xp*xp||1)),cxp=k*rx*yp/ry,cyp=-k*ry*xp/rx,cx=c*cxp-s*cyp+(x1+x2)/2,cy=s*cxp+c*cyp+(y1+y2)/2;
  const t1=Math.atan2((yp-cyp)/ry,(xp-cxp)/rx);let dt=Math.atan2((-yp-cyp)/ry,(-xp-cxp)/rx)-t1;if(fs2&&dt<0)dt+=2*Math.PI;if(!fs2&&dt>0)dt-=2*Math.PI;
  const N=Math.max(1,Math.ceil(Math.abs(dt)/(Math.PI/2)-1e-9)),st=dt/N,al=4/3*Math.tan(st/4),pt=(a,b)=>[cx+c*rx*a-s*ry*b,cy+s*rx*a+c*ry*b];
  for(let i=0;i<N;i++){const a=t1+st*i,b=a+st,ca=Math.cos(a),sa=Math.sin(a),cb=Math.cos(b),sb=Math.sin(b);d.push('C',...pt(ca-al*sa,sa+al*ca),...pt(cb+al*sb,sb-al*cb),...(i===N-1?[x2,y2]:pt(cb,sb)))}}
function shPathD(txt){const d=[],tk=String(txt||'').match(/[a-zA-Z]|-?(?:\d+\.?\d*|\.\d+)(?:e[-+]?\d+)?/gi)||[];let i=0,c='',x=0,y=0,sx=0,sy=0;const n=()=>+tk[i++];
  while(i<tk.length){if(/[a-df-z]/i.test(tk[i])&&isNaN(+tk[i]))c=tk[i++];const U=c.toUpperCase(),rel=c!==U,ox=rel?x:0,oy=rel?y:0;
    if(U==='Z'){d.push('Z');x=sx;y=sy;if(i<tk.length&&!/[a-z]/i.test(tk[i]))break;continue}
    if(U==='M'){x=n()+ox;y=n()+oy;sx=x;sy=y;d.push('M',x,y);c=rel?'l':'L'}else if(U==='L'){x=n()+ox;y=n()+oy;d.push('L',x,y)}else if(U==='H'){x=n()+ox;d.push('L',x,y)}else if(U==='V'){y=n()+oy;d.push('L',x,y)}
    else if(U==='C'){const v=[n()+ox,n()+oy,n()+ox,n()+oy,n()+ox,n()+oy];d.push('C',...v);x=v[4];y=v[5]}
    else if(U==='Q'){const a=n()+ox,b=n()+oy,e=n()+ox,f=n()+oy;d.push('C',x+(a-x)*2/3,y+(b-y)*2/3,e+(a-e)*2/3,f+(b-f)*2/3,e,f);x=e;y=f}
    else if(U==='A'){const rx=n(),ry=n(),ph=n(),fa=n(),f2=n(),e=n()+ox,f=n()+oy;shArcTo(d,x,y,rx,ry,ph,!!fa,!!f2,e,f);x=e;y=f}else break}
  return d}
const shMapD=(d,m)=>{const o=[];for(let i=0;i<d.length;){const c=d[i++];o.push(c);const n=c==='M'||c==='L'?1:c==='C'?3:0;for(let k=0;k<n;k++){const q=shAp(m,d[i],d[i+1]);o.push(q[0],q[1]);i+=2}}return o};
const SH_VARS={'--paper':'#ffffff','--panel':'#ffffff','--ink':SH_INK,'--wall':SH_INK,'--accent':'#c2410c'};
function shCol(c){if(!c)return null;c=String(c).trim();const m=/^var\((--[\w-]+)/.exec(c);if(m)return SH_VARS[m[1]]||SH_MUTE;if(c==='none'||c==='transparent')return null;if(/^#[0-9a-f]{3}$/i.test(c))return'#'+[...c.slice(1)].map(x=>x+x).join('');if(/^#[0-9a-f]{6}/i.test(c))return c.slice(0,7);return SH_INK}
/* a colour thinned with white: t 0 is white, 1 the colour. Runs are drawn in a solid tint, so pieces that overlap at a bend show no seam */
const shTint=(c,t)=>{c=shCol(c)||'#888888';return'#'+[1,3,5].map(i=>Math.round(255-(255-parseInt(c.slice(i,i+2),16))*t).toString(16).padStart(2,'0')).join('')};
function shSVG(C,txt,M,css,tint){if(!txt)return;const doc=new DOMParser().parseFromString('<!doctype html><body><svg>'+txt+'</svg>','text/html'),root=doc.querySelector('svg');if(!root)return;const sc=Math.hypot(M[0],M[1]);
  const walk=(el,m,cls,op)=>{for(const e of el.children){const tg=e.tagName.toLowerCase();if(tg==='title'||tg==='style')continue;const own=e.getAttribute('class')||'',cl=cls+' '+own,m2=shTrf(m,e.getAttribute('transform')),k2=Math.hypot(m2[0],m2[1]),o2=op*(e.hasAttribute('opacity')?+e.getAttribute('opacity'):1);
      if(tg==='g'){walk(e,m2,cl,o2);continue}
      const st={};(e.getAttribute('style')||'').split(';').forEach(p=>{const i=p.indexOf(':');if(i>0)st[p.slice(0,i).trim()]=p.slice(i+1).trim()});const at=k=>st[k]!=null?st[k]:e.getAttribute(k),D=css(own,cl,e);if(!D)continue;
      if(tg==='text'){const p=shAp(m2,+at('x')||0,+at('y')||0),r=Math.atan2(m2[1],m2[0])*180/Math.PI;shT(C,p[0],p[1],e.textContent,(+at('font-size')||10)*k2,{a:at('text-anchor')||D.a||'start',r,v:at('dominant-baseline')==='central'||D.v==='c'?'c':'',c:D.c||SH_INK,b:D.b,h:D.h!==false});continue}
      let d=null;const n=k=>+at(k)||0;
      if(tg==='path')d=shPathD(at('d'));else if(tg==='rect'){const x=n('x'),y=n('y'),w=n('width'),h=n('height');d=['M',x,y,'L',x+w,y,'L',x+w,y+h,'L',x,y+h,'Z']}else if(tg==='line')d=['M',n('x1'),n('y1'),'L',n('x2'),n('y2')];
      else if(tg==='circle')d=shEllD(n('cx'),n('cy'),n('r'),n('r'));else if(tg==='ellipse')d=shEllD(n('cx'),n('cy'),n('rx'),n('ry'));if(!d||!d.length)continue;
      /* the unseen patch a click lands on is not part of the drawing */if(at('fill-opacity')!=null&&+at('fill-opacity')===0&&at('stroke')==null&&!own.trim())continue;
      let f=at('fill')!=null?shCol(at('fill')):D.f===undefined?null:D.f,s=at('stroke')!=null?shCol(at('stroke')):D.s||null;if(at('fill-opacity')!=null&&+at('fill-opacity')===0)f=null;if(D.f===null&&at('fill')==null)f=null;if(D.lock){f=D.f||null;s=D.s||null}
      let w=D.w||0.18;const aw=parseFloat(at('stroke-width'));if(!D.lock&&isFinite(aw))w=Math.max(D.min||0,aw*(e.getAttribute('stroke-width')!=null&&!/px$/.test(at('stroke-width'))?k2:sc));
      if(o2<0.95&&tint){if(f)f=shTint(f,o2);if(s)s=shTint(s,o2)}
      if(f||s)shP(C,shMapD(d,m2),{s,f,w,da:D.da||null})}};walk(root,M,'',1)}
/* ---- the sheet as SVG, for the Sheets view ---- */
const shN=v=>{const r=Math.round(v*1000)/1000;return Object.is(r,-0)?'0':String(r)};
const shDs=d=>{let s='';for(let i=0;i<d.length;i++)s+=typeof d[i]==='string'?d[i]:shN(d[i])+' ';return s};
let shUid=0;
function shToSVG(C){let h='',depth=0,run=null;const pre='shc'+(++shUid)+'-';let n=0;const flush=()=>{if(!run)return;const p=run.p;h+=`<path d="${run.d}" fill="${p.f||'none'}"${p.s?` stroke="${p.s}" stroke-width="${shN(p.w)}"`:''}${p.da?` stroke-dasharray="${p.da.join(' ')}"`:''}/>`;run=null};
  C.ops.forEach(o=>{if(o.k==='p'){/* marks that look alike and carry no fill go in one path: fewer pieces for the browser */const key=o.f?null:[o.s,o.w,o.da&&o.da.join()].join('|');if(run&&key&&run.key===key){run.d+=shDs(o.d);return}flush();run={key,p:o,d:shDs(o.d)};return}flush();
    if(o.k==='t'){const y=shN(o.y),x=shN(o.x);h+=`<text x="${x}" y="${y}" font-size="${shN(o.sz)}"${o.b?' font-weight="700"':''}${o.a!=='start'?` text-anchor="${o.a}"`:''}${o.r?` transform="rotate(${shN(o.r)} ${x} ${y})"`:''} fill="${o.c}"${o.h?` stroke="#fff" stroke-width="${shN(o.sz*0.28)}" stroke-linejoin="round" paint-order="stroke"`:''}>${esc(shWords(o.t))}</text>`}
    else if(o.k==='i')h+=`<image href="${o.src}" x="${shN(o.x)}" y="${shN(o.y)}" width="${shN(o.w)}" height="${shN(o.h)}" preserveAspectRatio="none"/>`;
    else if(o.k==='c'){const id=pre+(++n);h+=`<clipPath id="${id}"><rect x="${shN(o.x)}" y="${shN(o.y)}" width="${shN(o.w)}" height="${shN(o.h)}"/></clipPath><g clip-path="url(#${id})">`;depth++}else if(o.k==='e'&&depth){h+='</g>';depth--}});flush();while(depth--)h+='</g>';
  return`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${shN(C.w)} ${shN(C.h)}" font-family="Helvetica,Arial,sans-serif" stroke-linecap="butt" stroke-linejoin="miter"><rect width="${shN(C.w)}" height="${shN(C.h)}" fill="#fff"/>${h}</svg>`}
/* ---- the PDF: every sheet a page of its own size, in true millimetres ---- */
const shRGB=c=>[1,3,5].map(i=>shN(parseInt(c.slice(i,i+2),16)/255)).join(' ');
const shHex=t=>{let s='';for(const c of t)s+=(shCode(c)||63).toString(16).padStart(2,'0');return'<'+s+'>'};
/* a title for the file's own list and bookmarks: any alphabet */
const shU16=t=>{let s='FEFF';for(let i=0;i<t.length;i++)s+=t.charCodeAt(i).toString(16).padStart(4,'0');return'<'+s+'>'};
async function shZip(u8){if(typeof CompressionStream==='undefined')return null;try{const st=new Blob([u8]).stream().pipeThrough(new CompressionStream('deflate'));return new Uint8Array(await new Response(st).arrayBuffer())}catch(e){return null}}
/* a word Helvetica cannot write, as a one-bit image: {w,h (mm), W,H (dots), bits} */
function shWordBits(t,sz,b){const H=Math.max(16,Math.min(400,Math.round(sz*1.4*24))),px=H/1.4,cv=document.createElement('canvas'),g=cv.getContext('2d',{willReadFrequently:true}),font=(b?'700 ':'')+px+'px Helvetica,Arial,sans-serif';g.font=font;const W=Math.max(1,Math.min(8000,Math.ceil(g.measureText(t).width)));cv.width=W;cv.height=H;g.fillStyle='#fff';g.fillRect(0,0,W,H);g.font=font;g.fillStyle='#000';g.fillText(t,0,px*1.05);
  const D=g.getImageData(0,0,W,H).data,row=Math.ceil(W/8),bits=new Uint8Array(row*H).fill(255);for(let y=0;y<H;y++)for(let x=0;x<W;x++)if(D[(y*W+x)*4]<140)bits[y*row+(x>>3)]&=~(128>>(x&7));return{W,H,w:W*sz/px,h:H*sz/px,up:sz*1.05,bits}}
function shStream(C,imgs){/* the page's scale in full: at three decimals every drawing would print 0.012% too large */const o=['1 j\n'+SH_MM.toFixed(8)+' 0 0 '+(-SH_MM).toFixed(8)+' 0 '+(C.h*SH_MM).toFixed(5)+' cm'];let s=null,f=null,w=null,da='',key='',buf='',end='';
  const flush=()=>{if(buf){o.push(buf+end);buf=''}key=''},fill=c=>{if(c!==f){flush();o.push(shRGB(c)+' rg');f=c}},stroke=c=>{if(c!==s){flush();o.push(shRGB(c)+' RG');s=c}},width=v=>{if(v!==w){flush();o.push(shN(v)+' w');w=v}},dash=v=>{const t=v?'['+v.map(shN).join(' ')+'] 0 d':'[] 0 d';if(t!==da){flush();o.push(t);da=t}};
  const dd=d=>{let t='';for(let i=0;i<d.length;){const c=d[i++];if(c==='Z'){t+='h ';continue}const n=c==='C'?6:2;for(let k=0;k<n;k++)t+=shN(d[i++])+' ';t+=(c==='M'?'m ':c==='L'?'l ':'c ')}return t};
  C.ops.forEach(p=>{if(p.k==='p'){if(p.f)fill(p.f);if(p.s){stroke(p.s);width(p.w);dash(p.da)}const e=p.f&&p.s?'B':p.f?'f':'S';/* lines alike share one stroke; a fill is painted by itself */if(e==='S'&&key==='S'){buf+=dd(p.d);return}flush();buf=dd(p.d);end=e;key=e==='S'?'S':'';if(!key)flush();return}
    flush();/* a picture (the map on the site plan) */if(p.k==='i'){const im={W:p.pw,H:p.ph,jpg:Uint8Array.from(atob(p.src.split(',')[1]),c=>c.charCodeAt(0))};imgs.push(im);im.name='I'+imgs.length;o.push(`q ${shN(p.w)} 0 0 ${shN(-p.h)} ${shN(p.x)} ${shN(p.y+p.h)} cm /${im.name} Do Q`);return}if(p.k==='c'){o.push('q '+[p.x,p.y,p.w,p.h].map(shN).join(' ')+' re W n');C._q=(C._q||[]);C._q.push([s,f,w,da]);return}if(p.k==='e'){o.push('Q');[s,f,w,da]=(C._q&&C._q.pop())||[null,null,null,''];return}
    const t=shWords(p.t),lat=shLatin(t),wd=shW(t,p.sz,p.b),g=p.r*Math.PI/180,c=Math.cos(g),n=Math.sin(g),dx=p.a==='middle'?-wd/2:p.a==='end'?-wd:0,x=p.x+c*dx,y=p.y+n*dx;
    if(!lat){const im=shWordBits(t,p.sz,p.b);imgs.push(im);im.name='I'+imgs.length;fill(p.c);o.push(`q ${shN(c*im.w)} ${shN(n*im.w)} ${shN(n*im.h)} ${shN(-c*im.h)} ${shN(x-n*(im.h-im.up))} ${shN(y+c*(im.h-im.up))} cm /${im.name} Do Q`);(C._im=C._im||[]).push(im);return}
    const tm=`BT /${p.b?'F2':'F1'} ${shN(p.sz)} Tf ${[c,n,n,-c,x,y].map(shN).join(' ')} Tm`;
    if(p.h){stroke('#ffffff');width(p.sz*0.28);dash(null);o.push(`${tm} 1 Tr ${shHex(t)} Tj 0 Tr ET`)}fill(p.c);o.push(`${tm} ${shHex(t)} Tj ET`)});flush();delete C._q;return o.join('\n')}
/* pages: [{C, title}]. Gives the bytes. tick(i) is called before each page, so the view can say how far it is and stay awake */
async function shPDF(pages,info,tick){const enc=new TextEncoder(),out=[],off=[];let len=0;const push=x=>{const u=typeof x==='string'?enc.encode(x):x;out.push(u);len+=u.length};
  const objs=[null];/* numbers are given first, bytes later */const add=()=>{objs.push(null);return objs.length-1},put=(n,dict,data)=>{off[n]=len;push(`${n} 0 obj\n`);if(data){push(`<<${dict}/Length ${data.length}>>\nstream\n`);push(data);push('\nendstream')}else push(dict);push('\nendobj\n')};
  push('%PDF-1.5\n');push(new Uint8Array([37,226,227,207,211,10]));const cat=add(),tree=add(),f1=add(),f2=add(),inf=add(),ol=add();
  put(f1,'<</Type/Font/Subtype/Type1/BaseFont/Helvetica/Encoding/WinAnsiEncoding>>');put(f2,'<</Type/Font/Subtype/Type1/BaseFont/Helvetica-Bold/Encoding/WinAnsiEncoding>>');
  const kids=[];for(let i=0;i<pages.length;i++){if(tick)await tick(i);const C=pages[i].C,imgs=[],txt=shStream(C,imgs);delete C._im;const pg=add(),cn=add(),raw=enc.encode(txt),z=await shZip(raw);put(cn,z?'/Filter/FlateDecode':'',z||raw);let xo='';
    for(const im of imgs){const n=add();if(im.jpg){put(n,`/Type/XObject/Subtype/Image/Width ${im.W}/Height ${im.H}/ColorSpace/DeviceRGB/BitsPerComponent 8/Filter/DCTDecode`,im.jpg);xo+=`/${im.name} ${n} 0 R`;continue}const zi=await shZip(im.bits);put(n,`/Type/XObject/Subtype/Image/Width ${im.W}/Height ${im.H}/ImageMask true/BitsPerComponent 1${zi?'/Filter/FlateDecode':''}`,zi||im.bits);xo+=`/${im.name} ${n} 0 R`}
    put(pg,`<</Type/Page/Parent ${tree} 0 R/MediaBox[0 0 ${shN(C.w*SH_MM)} ${shN(C.h*SH_MM)}]/Resources<</Font<</F1 ${f1} 0 R/F2 ${f2} 0 R>>${xo?`/XObject<<${xo}>>`:''}>>/Contents ${cn} 0 R>>`);kids.push(pg)}
  put(tree,`<</Type/Pages/Kids[${kids.map(k=>k+' 0 R').join(' ')}]/Count ${kids.length}>>`);
  const marks=pages.map(()=>add());marks.forEach((n,i)=>put(n,`<</Title ${shU16(pages[i].title||'Sheet '+(i+1))}/Parent ${ol} 0 R${i?`/Prev ${marks[i-1]} 0 R`:''}${i<marks.length-1?`/Next ${marks[i+1]} 0 R`:''}/Dest[${kids[i]} 0 R/Fit]>>`));
  put(ol,`<</Type/Outlines/First ${marks[0]} 0 R/Last ${marks[marks.length-1]} 0 R/Count ${marks.length}>>`);put(inf,`<</Title ${shU16(info||'Drawings')}/Producer ${shU16('StoreyBook')}>>`);put(cat,`<</Type/Catalog/Pages ${tree} 0 R/Outlines ${ol} 0 R/PageMode/UseOutlines>>`);
  const x0=len;push(`xref\n0 ${objs.length}\n0000000000 65535 f \n`);for(let i=1;i<objs.length;i++)push(String(off[i]).padStart(10,'0')+' 00000 n \n');push(`trailer\n<</Size ${objs.length}/Root ${cat} 0 R/Info ${inf} 0 R>>\nstartxref\n${x0}\n%%EOF\n`);
  const u=new Uint8Array(len);let p=0;out.forEach(b=>{u.set(b,p);p+=b.length});return u}

