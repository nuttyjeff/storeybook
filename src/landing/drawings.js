/* The book landing page's measured drawings (cover, endpaper, tracing sheet), drawn as SVG into book.html by build.js --web.
   Drawing scale on the cover: 1 px = 60 mm, so 5 m = 83.33 px; cover is 360 x 480 mm, a folio for A3 sheets. */
const r=(n)=>+n.toFixed(2);
let c='';
// sheet border
c+=`<rect x="20" y="20" width="560" height="760" class="f-s" stroke-width="2.6"/><rect x="28" y="28" width="544" height="744" class="f-s" stroke-width=".9"/>`;
// sheet title
c+=`<text x="46" y="108" class="c-title" textLength="508" lengthAdjust="spacing">STOREYBOOK</text>`;
c+=`<path class="f-s" stroke-width="3" d="M46 124H554"/><path class="f-s" stroke-width=".9" d="M46 130H554"/>`;
c+=`<text x="46" y="151" class="c-sub">FLOOR PLANS AND BUILDINGS, ONE STOREY AT A TIME</text><text x="554" y="151" class="c-sub" text-anchor="end">VOL. 01</text>`;
// grid lines and bubbles
const GX=[110,210,310,410],GL=['A','B','C','D'];
GX.forEach((x,i)=>{c+=`<path class="f-s" stroke-width=".8" stroke-dasharray="16 3 2 3" d="M${x} 209V612"/><circle class="f-s" stroke-width="1.3" cx="${x}" cy="196" r="13"/><text class="c-bub" x="${x}" y="201" text-anchor="middle">${GL[i]}</text>`;});
// levels (FFL in y): ground 530, +3600 per storey
const LV=[[530,'1ST STOREY','FFL ±0.000'],[470,'2ND STOREY','FFL +3.600'],[410,'3RD STOREY','FFL +7.200'],[350,'4TH STOREY','FFL +10.800'],[290,'ROOF','TOS +14.400']];
let fill='';
const rect=(x0,y0,x1,y1)=>{fill+=`M${r(x0)} ${r(y0)}H${r(x1)}V${r(y1)}H${r(x0)}Z`;};
LV.forEach(([y],i)=>{
  const t=i===0?5:4;
  if(y===470||y===410||y===350){rect(106,y,228,y+t);rect(276,y,414,y+t);}else{rect(106,y,414,y+t);}
});
// external walls at A and D, with window openings (sill +900, head +2700)
[530,470,410,350].forEach(F=>{[106,410].forEach(x=>{rect(x,F-56,x+4,F-45);rect(x,F-15,x+4,F);});});
// parapets and coping
[106,410].forEach(x=>{rect(x,273,x+4,290);rect(x-2,270.5,x+6,273.5);});
// downstand beams at B and C
[470,410,350,290].forEach(L=>{[210,310].forEach(x=>rect(x-3,L+4,x+3,L+11));});
// stair landings
[530,470,410].forEach(F=>rect(276,F-30,300,F-27));
// footings
GX.forEach(x=>{rect(x-3,535,x+3,548);rect(x-11,548,x+11,555);});
c+=`<path class="f-f" d="${fill}"/>`;
let thin='';
[530,470,410,350].forEach(F=>{
  thin+=`M108 ${F-45}V${F-15}M412 ${F-45}V${F-15}`; // glazing
  [210,310].forEach(x=>{thin+=`M${x-2.5} ${F-49}V${F}M${x+2.5} ${F-49}V${F}`;}); // columns beyond
});
[530,470,410].forEach(F=>{
  thin+=`M276 ${F-30}L226 ${F-60}`; // second flight, beyond
  thin+=`M232 ${F}L276 ${F-25}`; // waist of the cut flight
});
c+=`<path class="f-s" stroke-width=".8" d="${thin}"/>`;
let st='';[530,470,410].forEach(F=>{st+=`M226 ${F}`+'v-3h5'.repeat(10);});
c+=`<path class="f-s" stroke-width="1.3" stroke-linejoin="miter" d="${st}"/>`;
// ground and earth hatch
c+=`<rect x="40" y="535" width="438" height="13" fill="url(#sbl-earth)"/>`;
c+=`<path class="f-s" stroke-width="1.8" d="M40 533H106M414 533H478"/>`;
// level datums on the left
LV.forEach(([y,n,v])=>{c+=`<path class="f-s" stroke-width=".7" d="M34 ${y}H104"/><path class="f-f" d="M91 ${y-9}H103L97 ${y}Z"/><text class="c-lvn" x="34" y="${y-17}">${n}</text><text class="c-lv" x="34" y="${y-5}">${v}</text>`;});
// dimension chains
let dm='M104 582H416M104 604H416';GX.forEach(x=>{dm+=`M${x-4} 586L${x+4} 578`;});dm+='M106 608L114 600M406 608L414 600';
c+=`<path class="f-s" stroke-width=".8" d="M104 582H416M104 604H416"/><path class="f-s" stroke-width="1.6" d="${dm.replace('M104 582H416M104 604H416','')}"/>`;
[160,260,360].forEach(x=>{c+=`<text class="c-dim" x="${x}" y="577" text-anchor="middle">6000</text>`;});
c+=`<text class="c-dim" x="260" y="599" text-anchor="middle">18000</text>`;
// drawing title
c+=`<circle class="f-s" stroke-width="1.3" cx="62" cy="646" r="17"/><path class="f-s" stroke-width="1" d="M45 646H79"/><text class="c-bub" x="62" y="641" text-anchor="middle" style="font-size:11px">1</text><text class="c-lab" x="62" y="658" text-anchor="middle" style="font-size:8px">A-301</text>`;
c+=`<text class="c-dt" x="90" y="644">SECTION A-A</text><path class="f-s" stroke-width="2.2" d="M90 651H300"/><text class="c-lv" x="90" y="667">SCALE 1:100</text>`;
// key plan with section line, looking north
c+=`<rect class="f-s" stroke-width="1.2" x="50" y="694" width="90" height="60"/><path class="f-s" stroke-width=".7" d="M50 688V694M80 688V694M110 688V694M140 688V694"/>`;
c+=`<path class="f-s" stroke-width="2.4" d="M38 724H50M140 724H152"/><path class="f-s" stroke-width=".7" stroke-dasharray="8 2 2 2" d="M50 724H140"/>`;
c+=`<path class="f-f" d="M39 721L44 711L49 721ZM141 721L146 711L151 721Z"/><text class="c-lab" x="44" y="737" text-anchor="middle" style="font-size:9px">A</text><text class="c-lab" x="146" y="737" text-anchor="middle" style="font-size:9px">A</text>`;
c+=`<text class="c-lab" x="50" y="768">KEY PLAN</text>`;
// north point
c+=`<circle class="f-s" stroke-width="1" cx="185" cy="730" r="15"/><path class="f-f" d="M185 711L191 742L185 737L179 742Z"/><text class="c-bub" x="185" y="707" text-anchor="middle" style="font-size:10px">N</text>`;
// scale bar: 5 m at 1:100 = 83.33 px
const m1=83.333/5;let sb=`<rect class="f-s" stroke-width=".8" x="222" y="722" width="83.33" height="6"/>`;
[0,2,4].forEach(i=>{sb+=`<rect class="f-f" x="${r(222+i*m1)}" y="722" width="${r(m1)}" height="6"/>`;});
for(let i=0;i<=5;i++){sb+=`<text class="c-lab" x="${r(222+i*m1)}" y="740" text-anchor="middle" style="font-size:8.5px">${i}</text>`;}
sb+=`<text class="c-lab" x="311" y="740" style="font-size:8.5px">m</text><text class="c-lab" x="222" y="715">SCALE 1:100 @ A3</text>`;
c+=sb;
// title block: the app's version and the day it was released come from the build (APP_VERSION and APP_RELEASED; owner, 13 Dec 2026)
const MON=['JAN','FEB','MAR','APR','MAY','JUN','JUL','AUG','SEP','OCT','NOV','DEC'];
const tb=(x,y,l,v,cls,sz,id)=>`<text class="c-lab" x="${x}" y="${y}">${l}</text><text class="${cls||'c-tv'}" x="${x}" y="${y+(sz||15)}"${id?` id="${id}"`:''}>${v}</text>`;
function titleBlock(info){
  const m=/^(\d{4})-(\d{2})-(\d{2})$/.exec(info&&info.released||'');if(!m||!info.version)throw new Error('drawings.js: the cover needs the version and its release date');
  const rel=`${+m[3]} ${MON[+m[2]-1]} ${m[1]}`;
  let t=`<rect class="f-s" stroke-width="1.4" x="350" y="612" width="222" height="160"/><path class="f-s" stroke-width=".8" d="M350 652H572M350 684H572M350 712H572M350 740H572M426 684V712M490 712V740M500 740V772"/>`;
  t+=tb(358,623,'PROJECT','STOREYBOOK','c-tbt',22);
  t+=tb(358,663,'DRAWING TITLE','SECTION A-A');
  /* the release date in the largest lettering the cell takes, so it reads on a phone; the scale beside it gives up some width */
  t+=tb(356,694,'SCALE','1:100 @ A3','c-tvs',14)+tb(432,694,'RELEASED',rel,'c-rel',17,'sbl-cvReleased');
  t+=tb(358,722,'DESIGNED BY','Jeff Ying, BI',null,14)+tb(498,722,'VERSION',info.version,'c-date',15,'sbl-cvVersion');
  t+=tb(358,750,'DRAWING NO.','SB-A-301','c-tvb',18)+tb(508,750,'REV','A','c-tvb',18);
  return t;
}

/* ---- endpaper: cyanotype site plan, white line on blue ---- */
let e='';
e+=`<rect x="0" y="0" width="456" height="656" fill="url(#sbl-cyGrid)"/>`;
e+=`<g class="cy-s"><path stroke-width="1.6" d="M0 586H456M0 646H456"/><path stroke-width="1" stroke-dasharray="18 12" d="M0 616H456"/></g>`;
e+=`<text class="cy-t" x="228" y="621" text-anchor="middle" style="font-size:10px;letter-spacing:.3em">ACCESS ROAD</text>`;
e+=`<path class="cy-s" stroke-width="1.4" stroke-dasharray="14 4 3 4" d="M54 96L414 78L436 548L44 560Z"/>`;
e+=`<text class="cy-t" x="62" y="86" transform="rotate(-2.9 62 86)" style="font-size:9px">PLOT BOUNDARY</text>`;
e+=`<rect class="cy-s" stroke-width="1.8" x="124" y="196" width="220" height="160" fill="url(#sbl-cyHatch)"/>`;
e+=`<path class="cy-s" stroke-width="1" d="M234 356V420M234 420H252M216 420H234" />`;
e+=`<text class="cy-t" x="234" y="182" text-anchor="middle" style="font-size:11px;letter-spacing:.18em">PROPOSED HOUSE</text>`;
[[94,150,20],[392,170,16],[396,470,22],[92,470,18],[150,520,14]].forEach(([x,y,rr])=>{e+=`<circle class="cy-s" stroke-width="1" cx="${x}" cy="${y}" r="${rr}"/><path class="cy-s" stroke-width=".8" d="M${x-rr*.6} ${y}H${x+rr*.6}M${x} ${y-rr*.6}V${y+rr*.6}"/>`;});
e+=`<path class="cy-s" stroke-width=".8" opacity=".55" d="M0 40C120 60 220 20 320 44S440 30 456 36M0 266C60 250 90 300 70 380S20 520 0 540"/>`;
e+=`<g transform="translate(404 34)"><circle class="cy-s" stroke-width="1" cx="0" cy="12" r="12"/><path fill="#eef6ff" d="M0 -2L5 22L0 18L-5 22Z"/></g>`;
e+=`<text class="cy-t" x="12" y="28" style="font-size:15px;letter-spacing:.2em">SITE PLAN</text><text class="cy-t" x="12" y="44" style="font-size:10px;letter-spacing:.2em">SCALE 1:500</text>`;

/* ---- tracing sheet: a pencil sketch of the plan that is live underneath ---- */
const s=.03,X=v=>r(80+v*s),Y=v=>r(260+v*s);
let tr='';
const ln=(x0,y0,x1,y1,ov)=>{ov=ov||7;const dx=x1-x0,dy=y1-y0,L=Math.hypot(dx,dy),ux=dx/L*ov,uy=dy/L*ov;return `M${r(x0-ux)} ${r(y0-uy)}L${r(x1+ux)} ${r(y1+uy)}`;};
let ow='';ow+=ln(X(0),Y(0),X(12000),Y(0))+ln(X(12000),Y(0),X(12000),Y(8400))+ln(X(12000),Y(8400),X(0),Y(8400))+ln(X(0),Y(8400),X(0),Y(0));
const i6=6;ow+=ln(X(0)+i6,Y(0)+i6,X(12000)-i6,Y(0)+i6,4)+ln(X(12000)-i6,Y(0)+i6,X(12000)-i6,Y(8400)-i6,4)+ln(X(12000)-i6,Y(8400)-i6,X(0)+i6,Y(8400)-i6,4)+ln(X(0)+i6,Y(8400)-i6,X(0)+i6,Y(0)+i6,4);
tr+=`<path class="tr-s" stroke-width="1.6" d="${ow}"/>`;
let iw=ln(X(5400),Y(0),X(5400),Y(4800),3)+ln(X(0),Y(4800),X(6600),Y(4800),3)+ln(X(5400),Y(3600),X(12000),Y(3600),3)+ln(X(6600),Y(4800),X(6600),Y(8400),3)+ln(X(4200),Y(4800),X(4200),Y(8400),3);
tr+=`<path class="tr-s" stroke-width="2.4" d="${iw}"/>`;
tr+=`<path class="tr-s" stroke-width="1.3" stroke-dasharray="7 5" d="M${X(12000)} ${Y(5200)}H${X(15600)}V${Y(8000)}H${X(12000)}"/>`;
[['Living',2700,2500],['Kitchen',8700,1900],['Bed 1',2100,6700],['Bath',5400,6700],['Bed 2',9300,6700]].forEach(([n,x,y])=>{tr+=`<text class="tr-t" x="${X(x)}" y="${Y(y)}" text-anchor="middle">${n}</text>`;});
tr+=`<text class="tr-t" x="${X(8700)}" y="${Y(4350)}" text-anchor="middle" style="font-size:14px">Hall</text>`;
tr+=`<text class="tr-t" x="${X(13800)}" y="${Y(6750)}" text-anchor="middle">Study?</text>`;
// dimensions
tr+=`<path class="tr-s" stroke-width="1" d="M${X(0)} 234H${X(12000)}M${X(0)-4} 238L${X(0)+4} 230M${X(12000)-4} 238L${X(12000)+4} 230M58 ${Y(0)}V${Y(8400)}M54 ${Y(0)+4}L62 ${Y(0)-4}M54 ${Y(8400)+4}L62 ${Y(8400)-4}"/>`;
tr+=`<text class="tr-t" x="${X(6000)}" y="228" text-anchor="middle" style="font-size:15px">12000</text><text class="tr-t" transform="translate(52 ${Y(4200)}) rotate(-90)" text-anchor="middle" style="font-size:15px">8400</text>`;
// note with leader to the study
tr+=`<path class="tr-s" stroke-width="1.3" d="M412 586C470 580 500 560 ${X(13800)} 514M${X(13800)-6} 524L${X(13800)} 514L${X(13800)+7} 522"/>`;
tr+=`<text class="tr-t" x="124" y="596" style="font-size:19px">Add a study here, 3.6 x 2.8 m</text>`;
// north arrow
tr+=`<g transform="translate(508 150)"><circle class="tr-s" stroke-width="1.2" cx="0" cy="0" r="17"/><path class="tr-s" stroke-width="1.6" d="M0 13V-24M-6 -15L0 -24L6 -15"/><text class="tr-t" x="0" y="-30" text-anchor="middle" style="font-size:14px">N</text></g>`;

module.exports=(html,info)=>html.replace('<!--COVER-->',()=>c+titleBlock(info)).replace('<!--SITE-->',()=>e).replace('<!--SKETCH-->',()=>tr);
