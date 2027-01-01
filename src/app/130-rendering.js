/* ================= rendering ================= */
let renderQ=false;
function render(){try{syncLinkedRooms()}catch(e){console.error(e)}try{rsPending()}catch(e){console.error(e)}if(renderQ)return;renderQ=true;requestAnimationFrame(()=>{renderQ=false;draw()})}
let clashCache={bad:new Set(),zbad:new Set()},clashDirty=true;
/* two items that overlap on the plan do not clash when one is wholly above the other: a display on the wall over a credenza, a soundbar under a display,
   a microphone on a table. Only asked when one of them is lifted off the floor (o.z), so items standing on the floor are tested as before */
const zApart=(a,b)=>{const za=+a.z||0,zb=+b.z||0;if(!za&&!zb)return false;return za>=zb+Math.max(30,+b.h||750)-1||zb>=za+Math.max(30,+a.h||750)-1};
/* clashes are kept as pairs, so while objects are being dragged only the pairs that involve them are re-tested (moving = Set of ids); otherwise everything is tested */
function computeClash(moving){svcClashDirty=true;
  /* service risers are drawing only: they are not part of the furniture overlap check */
  const items=S.objs.filter(o=>o.t==='item'&&!o.nests&&!isCeil(o)&&!isRiser(o)&&!isDev(o)&&!isBeam(o));
  const info=items.map(o=>{const b=envLocal(o).map(p=>toW(o,p)),z=zoneLocal(o).map(p=>toW(o,p));return{o,b,z,bb:bboxPts([].concat(...b)),zb:z.length?bboxPts([].concat(...z)):null}});
  /* a stair is taken 150 wider than it is, for what is set beside it. A column or a window stands in the wall round the stair and is not on the stair: against one the stair is what it is */const clr=(A,B)=>A.o.shape==='stair'&&(isCol(B.o)||isWin(B.o))&&!bodyLocal(A.o).some(p=>B.b.some(q=>polysHit(toW(A.o,p),q)));
  const alive=new Set(items.map(o=>o.id)),/* a large moving set (every opening counts as moving during a drag) is quicker done whole: 40 to 66 ms a move against 4.6 ms at 2,000 objects (audit P7) */full=!moving||!clashCache.pairs||moving.size>16;
  const pairs=new Set(),zpairs=new Set();
  if(!full){clashCache.pairs.forEach(k=>{const[a,b]=k.split('|');if(alive.has(a)&&alive.has(b)&&!moving.has(a)&&!moving.has(b))pairs.add(k)});
    clashCache.zpairs.forEach(k=>{const[a,b]=k.split('|'),ai=a.split(':')[0];if(alive.has(ai)&&alive.has(b)&&!moving.has(ai)&&!moving.has(b))zpairs.add(k)})}
  const test=(A,B)=>{if(zApart(A.o,B.o)||carpPair(A.o,B.o)||hmBuiltIn(A.o,B.o))return;if(boxHit(A.bb,B.bb)&&A.b.some(p=>B.b.some(q=>polysHit(p,q)))&&!clr(A,B)&&!clr(B,A))pairs.add(A.o.id<B.o.id?A.o.id+'|'+B.o.id:B.o.id+'|'+A.o.id)};
  const ztest=(A,B)=>{if(!A.zb||zApart(A.o,B.o)||!boxHit(A.zb,B.bb))return;A.z.forEach((zp,zi)=>{if(boxHit(bboxPts(zp),B.bb)&&B.b.some(q=>polysHit(zp,q)))zpairs.add(A.o.id+':'+zi+'|'+B.o.id)})};
  if(full){/* a grid finds the neighbours, so a plan with tens of thousands of items is not tested pair by pair */
    const CS=4000,grid=new Map(),big=[],cx=v=>Math.floor(v/CS);const three=(A,B)=>{test(A,B);ztest(A,B);ztest(B,A)};
    info.forEach((A,i)=>{const u=A.u=A.zb?{x0:Math.min(A.bb.x0,A.zb.x0),y0:Math.min(A.bb.y0,A.zb.y0),x1:Math.max(A.bb.x1,A.zb.x1),y1:Math.max(A.bb.y1,A.zb.y1)}:A.bb;A.i=i;
      if((cx(u.x1)-cx(u.x0)+1)*(cx(u.y1)-cx(u.y0)+1)>400){big.push(A);return}
      for(let x=cx(u.x0);x<=cx(u.x1);x++)for(let y=cx(u.y0);y<=cx(u.y1);y++){const k=x+','+y;let c=grid.get(k);if(!c)grid.set(k,c=[]);c.push(A)}});
    grid.forEach((c,k)=>{if(c.length<2)return;const[gx,gy]=k.split(',').map(Number);for(let i=0;i<c.length;i++)for(let j=i+1;j<c.length;j++){const A=c[i],B=c[j];if(!boxHit(A.u,B.u))continue;/* each pair once: in the cell where their overlap starts */if(cx(Math.max(A.u.x0,B.u.x0))!==gx||cx(Math.max(A.u.y0,B.u.y0))!==gy)continue;three(A.i<B.i?A:B,A.i<B.i?B:A)}});
    big.forEach(A=>info.forEach(B=>{if(B===A||(B.u&&big.includes(B)&&B.i<A.i))return;three(A,B)}))}
  else{const mv=info.filter(x=>moving.has(x.o.id));mv.forEach(A=>info.forEach(B=>{if(B===A)return;if(moving.has(B.o.id)&&B.o.id<A.o.id)return;test(A,B);ztest(A,B);ztest(B,A)}))}
  const bad=new Set(),zbad=new Set();pairs.forEach(k=>{const[a,b]=k.split('|');bad.add(a);bad.add(b)});zpairs.forEach(k=>zbad.add(k.split('|')[0]));
  clashCache={bad,zbad,pairs,zpairs};clashDirty=false;
}
const fs=px=>px/V.k;
/* a road ends flat where it was clicked, as in 3D. An end that lies on another road is rounded off, so that no notch shows where the two meet */
function roadEnds(o,P,roads,on){if(o.closed||o.sp)return'';const r=(o.th||6000)/2;return[[P[0],P[1]],[P[P.length-1],P[P.length-2]]].map(([p,q])=>{if(!roads.some(([x,S])=>x!==o&&S.some(([a,b])=>segDist(p[0],p[1],a,b)<=(x.th||6000)/2)))return'';
  const L=Math.hypot(p[0]-q[0],p[1]-q[1]);if(!L)return'';const nx=-(p[1]-q[1])/L*r,ny=(p[0]-q[0])/L*r;return`<path data-id="${o.id}" class="road${on}" d="M${p[0]-nx} ${p[1]-ny}A${r} ${r} 0 0 1 ${p[0]+nx} ${p[1]+ny}Z" style="stroke:none;fill:${o.col||(on?'var(--accent)':'#8a9097')}"/>`}).join('')}
/* site: grass inside a closed fence, roads with a centre line, fences with posts */
function siteSVG(){if(!LY('site'))return'';let g='',r='',f='';const roads=S.objs.filter(o=>o.t==='wall'&&o.site==='road'&&o.pts&&o.pts.length>1).map(o=>[o,wallSegs(o)]);
  S.objs.filter(o=>o.t==='wall'&&o.site&&!isPaving(o)&&o.pts&&o.pts.length>=2).forEach(o=>{const P=wallPathPts(o),d='M'+P.map(p=>p[0]+' '+p[1]).join('L')+(o.closed?'Z':''),on=sel.has(o.id)?' sel':'';
    if(o.site==='boundary'){if(o.pts.length>=3)f+=siteBndSVG(o,on);return}
    if(o.site==='road'){r+=`<path data-id="${o.id}" class="road${on}" d="${d}" stroke-width="${o.th||6000}" style="${o.col?`stroke:${o.col};`:''}stroke-linecap:butt"/>${roadEnds(o,P,roads,on)}<path class="road-cl" d="${d}" style="pointer-events:none"/>`}
    else{if(o.closed)g+=`<path class="grass" d="${d}" style="pointer-events:none"/>`;f+=`<path data-id="${o.id}" class="site-hit" d="${d}" stroke-width="${fs(14)}"/><path data-id="${o.id}" class="fence${on}" d="${d}" stroke-width="${Math.max(o.th||150,fs(2.5))}"${o.col?` style="stroke:${o.col}"`:''}/><path class="fence-post" d="${d}" style="pointer-events:none" stroke-width="${fs(6)}"/>`}});
  /* paths and paved areas lie on the grass and under the roads (471-paths.js) */return g+pvSVG(false)+r+f}
function shapeSVG(o){if(outShape(o.shape))return outSVG(o);/* 492-cmpb-outside.js */{const k=kitSVG(o);if(k)return k}/* 495-office-kit.js */
  const w=o.w,d=o.d,hw=w/2,hd=d/2;let s='';if(/^door/.test(o.shape)&&(doorLeaf(o)||doorOf(o)))return doorSVG(o);/* 496-openings.js */
  if(FEAT.shapes[o.shape])return FEAT.shapes[o.shape].plan(o);switch(o.shape){
    case 'round':s=`<ellipse class="b" rx="${hw}" ry="${hd}"/>`;break;
    case 'tree':s=`<ellipse class="b tree" rx="${hw}" ry="${hd}"/><ellipse class="d" rx="${hw*0.55}" ry="${hd*0.55}" style="stroke-dasharray:${hw*0.2} ${hw*0.15}"/><circle class="d" r="${Math.min(hw,hd)*0.08}"/>`;break;
    case 'parking':s=`<rect class="b park" x="${-hw}" y="${-hd}" width="${w}" height="${d}"/><path class="d" d="M${-hw} ${-hd}V${hd}M${hw} ${-hd}V${hd}M${-hw} ${hd}H${hw}"/>`;break;
    case 'gate':s=`<rect class="b" x="${-hw}" y="${-hd}" width="${w}" height="${d}"/><path class="d" d="${Array.from({length:Math.max(1,Math.round(w/600))},(_,i)=>{const x=-hw+i*w/Math.max(1,Math.round(w/600));return`M${x} ${-hd}L${x+w/Math.max(1,Math.round(w/600))} ${hd}`}).join('')}"/>`;break;
    case 'boom':s=`<rect class="b" x="${-hw}" y="${-hd}" width="${Math.min(w,400)}" height="${d}"/>${/* the arm in pieces. It was one dashed line, but every line of a symbol keeps its width on the screen, so 105 mm of arm became a black band 105 pixels wide (26 Dec 2026) */(()=>{const x0=-hw+Math.min(w,400),L=hw-x0,n=Math.max(2,Math.round(L/500));return Array.from({length:L>1?n:0},(_,i)=>`<rect class="b" style="fill:${i%2?'#f4f4f0':'#d2402f'}" x="${x0+i*L/n}" y="${-d*0.18}" width="${L/n}" height="${d*0.36}"/>`).join('')})()}`;break;
    case 'L':{const a=Math.min(o.a||Math.min(w,d)/2,w,d);s=`<path class="b" d="M${-hw} ${-hd}H${hw}V${-hd+a}H${-hw+a}V${hd}H${-hw}Z"/>`;break}
    case 'chair':{const rr=Math.min(w,d)*0.22;s=`<rect class="b" x="${-hw}" y="${-hd}" width="${w}" height="${d}" rx="${rr}"/><path class="d" d="M${-hw*0.8} ${-hd+d*0.2}H${hw*0.8}"/>`;
      if(hasArms(o)){const aw=w*0.13;s+=`<rect class="d" x="${-hw+w*0.04}" y="${-hd+d*0.2}" width="${aw}" height="${d*0.6}" rx="${aw/2}"/><rect class="d" x="${hw-w*0.04-aw}" y="${-hd+d*0.2}" width="${aw}" height="${d*0.6}" rx="${aw/2}"/>`}break}
    case 'sofa':{const bk=d*0.25,ar=Math.min(w*0.12,180);s=`<rect class="b" x="${-hw}" y="${-hd}" width="${w}" height="${d}" rx="${Math.min(60,d*0.1)}"/><path class="d" d="M${-hw} ${-hd+bk}H${hw}M${-hw+ar} ${-hd+bk}V${hd}M${hw-ar} ${-hd+bk}V${hd}"/>`;break}
    case 'rack':s=`<rect class="b" x="${-hw}" y="${-hd}" width="${w}" height="${d}"/><path class="d" d="M${-hw} ${-hd}L${hw} ${hd}M${hw} ${-hd}L${-hw} ${hd}M${-hw} ${hd-d*0.08}H${hw}"/>`;break;
    case 'sink':s=`<rect class="b" x="${-hw}" y="${-hd}" width="${w}" height="${d}"/><rect class="d" x="${-w*0.3}" y="${-d*0.3}" width="${w*0.6}" height="${d*0.55}" rx="${d*0.1}"/>`;break;
    /* sanitary fittings: the wall side is the top edge (-d/2), as the sink unit's */
    case 'wc':{if(isCubicle(o)){s=cubicleSVG(o);break}const t=d*0.26;s=`<rect class="b" x="${-hw}" y="${-hd}" width="${w}" height="${t}" rx="${t*0.2}"/><ellipse class="b" cx="0" cy="${-hd+t+(d-t)/2}" rx="${hw*0.88}" ry="${(d-t)/2}"/><ellipse class="d" cx="0" cy="${-hd+t+(d-t)*0.52}" rx="${hw*0.55}" ry="${(d-t)*0.32}"/>`;break}
    case 'basin':s=`<rect class="b" x="${-hw}" y="${-hd}" width="${w}" height="${d}" rx="${Math.min(w,d)*0.12}"/><ellipse class="d" cx="0" cy="${d*0.06}" rx="${w*0.32}" ry="${d*0.3}"/>`;break;
    case 'urinal':s=`<path class="b" d="M${-hw} ${-hd}H${hw}V${hd-hw}A${hw} ${hw} 0 0 1 ${-hw} ${hd-hw}Z"/><path class="d" d="M${-hw*0.6} ${-hd+d*0.15}V${hd-hw}A${hw*0.6} ${hw*0.6} 0 0 0 ${hw*0.6} ${hd-hw}V${-hd+d*0.15}"/>`;break;
    case 'door':s=`<rect class="b" x="${-hw}" y="${-hd}" width="${w}" height="${d}"/><path class="d" d="M${-hw} ${hd}V${hd+w}M${hw} ${hd}A${w} ${w} 0 0 1 ${-hw} ${hd+w}"/>`;break;
    case 'door2':if(o.wide){const[a,b]=doorParts(o),m=-hw+a;s=`<rect class="b" x="${-hw}" y="${-hd}" width="${w}" height="${d}"/><path class="d" d="M${-hw} ${hd}V${hd+a}M${m} ${hd}A${a} ${a} 0 0 1 ${-hw} ${hd+a}M${hw} ${hd}V${hd+b}M${m} ${hd}A${b} ${b} 0 0 0 ${hw} ${hd+b}"/>`;break}s=`<rect class="b" x="${-hw}" y="${-hd}" width="${w}" height="${d}"/><path class="d" d="M${-hw} ${hd}V${hd+hw}M0 ${hd}A${hw} ${hw} 0 0 1 ${-hw} ${hd+hw}M${hw} ${hd}V${hd+hw}M0 ${hd}A${hw} ${hw} 0 0 0 ${hw} ${hd+hw}"/>`;break;
    case 'doorv':s=vehDoorSVG(o);break;
    case 'col':s=`<rect class="b" x="${-hw}" y="${-hd}" width="${w}" height="${d}"/><path class="d" d="M${-hw} ${-hd}L${hw} ${hd}M${hw} ${-hd}L${-hw} ${hd}"/>`;break;
    case 'colr':s=`<ellipse class="b" rx="${hw}" ry="${hd}"/><path class="d" d="M${-hw*0.7} ${-hd*0.7}L${hw*0.7} ${hd*0.7}M${hw*0.7} ${-hd*0.7}L${-hw*0.7} ${hd*0.7}"/>`;break;
    case 'stair':{const g=100,fw=(w-g)/2,Ld=Math.min(fw,d*0.4),y0=-hd+Ld;let t='';for(let y=y0;y<hd-1;y+=280)t+=`M${-hw} ${y}H${-g/2}M${g/2} ${y}H${hw}`;
      const xl=-g/2-fw/2,xr=g/2+fw/2;s=`<rect class="b" x="${-hw}" y="${-hd}" width="${w}" height="${d}"/><path class="d" d="${t}M${-g/2} ${y0}V${hd}M${g/2} ${y0}V${hd}"/><path class="d" style="stroke-width:1.6px" d="M${xl} ${hd-150}V${-hd+Ld/2}H${xr}V${hd-350}M${xr-120} ${hd-560}L${xr} ${hd-350}L${xr+120} ${hd-560}"/>`;break}
    case 'lift':s=`<rect class="b" x="${-hw}" y="${-hd}" width="${w}" height="${d}"/><rect class="d" x="${-hw+150}" y="${-hd+150}" width="${w-300}" height="${d-400}" style="fill:none"/><path class="d" d="M${-hw+150} ${-hd+150}L${hw-150} ${hd-250}M${hw-150} ${-hd+150}L${-hw+150} ${hd-250}M${-550} ${hd}H${550}"/>`;break;
    case 'shaft':s=`<rect class="b" x="${-hw}" y="${-hd}" width="${w}" height="${d}"/><path class="d" d="M${-hw} ${-hd}L${hw} ${hd}M${hw} ${-hd}L${-hw} ${hd}"/>`;break;
    case 'cctv':s=`<circle class="b" r="${hw}"/><circle class="d" r="${hw*0.45}"/><path class="d" d="M0 0V${hd*1.9}"/>`;break;
    case 'cctvb':s=`<rect class="b" x="${-hw}" y="${-hd}" width="${w}" height="${d}" rx="${hw*0.4}"/><path class="d" d="M0 ${hd*0.2}V${hd*1.6}"/>`;break;
    case 'fan':{const r=hw;s=`<circle class="b" r="${r}" style="fill-opacity:.18"/><circle class="d" r="${r*0.12}"/>`+[0,120,240].map(a=>`<path class="d" transform="rotate(${a})" d="M0 ${-r*0.12}L${-r*0.1} ${-r*0.95}L${r*0.1} ${-r*0.95}Z"/>`).join('');break}
    case 'fcuw':s=`<rect class="b" x="${-hw}" y="${-hd}" width="${w}" height="${d}" rx="${Math.min(hd,40)}"/><path class="d" d="M${-hw*0.85} ${hd*0.45}H${hw*0.85}M0 ${hd}V${hd+380}M${-90} ${hd+260}L0 ${hd+380}L90 ${hd+260}"/>`;break;
    case 'fcu':s=`<rect class="b" x="${-hw}" y="${-hd}" width="${w}" height="${d}"/><rect class="d" x="${-hw*0.6}" y="${-hd*0.6}" width="${w*0.6}" height="${d*0.6}"/><path class="d" d="M${-hw*0.85} ${-hd*0.75}V${hd*0.75}M${hw*0.85} ${-hd*0.75}V${hd*0.75}M${-hw*0.75} ${-hd*0.85}H${hw*0.75}M${-hw*0.75} ${hd*0.85}H${hw*0.75}"/>`;break;
    case 'grille':s=`<rect class="b" x="${-hw}" y="${-hd}" width="${w}" height="${d}"/><path class="d" d="M${-hw} ${-hd}L${hw} ${hd}M${hw} ${-hd}L${-hw} ${hd}"/>`;break;
    case 'grillr':s=`<rect class="b" x="${-hw}" y="${-hd}" width="${w}" height="${d}"/><path class="d" d="${[-0.5,-0.17,0.17,0.5].map(f=>`M${-hw} ${f*d}H${hw}`).join('')}"/>`;break;
    case 'det':case 'spk':case 'wap':case 'pir':s=`<circle class="b" r="${hw}"/><circle class="d" r="${hw*0.5}"/>`;break;
    case 'spr':s=`<circle class="b" r="${hw}"/><path class="d" d="M${-hw} 0H${hw}M0 ${-hw}V${hw}"/>`;break;
    case 'dl':case 'pend':s=`<circle class="b" r="${hw}"/><circle class="d" r="${hw*0.35}"/>`;break;
    case 'panel':s=`<rect class="b" x="${-hw}" y="${-hd}" width="${w}" height="${d}"/><path class="d" d="M${-hw} ${-hd}L${hw} ${hd}M${hw} ${-hd}L${-hw} ${hd}"/>`;break;
    case 'linear':s=`<rect class="b" x="${-hw}" y="${-hd}" width="${w}" height="${d}"/><path class="d" d="M${-hw*0.9} 0H${hw*0.9}"/>`;break;
    case 'acp':case 'baffle':s=`<rect class="b" x="${-hw}" y="${-hd}" width="${w}" height="${d}"/><rect class="d" x="${-hw*0.85}" y="${-hd*0.85}" width="${w*0.85}" height="${d*0.85}" style="fill:none"/>`;break;
    case 'window':{const g=Math.max(8,d*0.14);s=`<rect class="b" x="${-hw}" y="${-hd}" width="${w}" height="${d}"/><path class="d" d="M${-hw} ${-g}H${hw}M${-hw} ${g}H${hw}"/>`;break}
    case 'poly':s=`<path class="b" d="M${(o.pts||[]).map(p=>p[0]+' '+p[1]).join('L')}Z"/>`;break;
    case 'carp':s=carpSVG(o);break;
    case 'riser':s=svcRiserSVG(o);break;
    case 'beam':s=beamSVG(o);break;
    case 'dsp':case 'ddf':case 'drg':case 'deg':case 'dvl':case 'dco':case 'dft':s=devSVG(o);break;
    case 'fhr':case 'fex':case 'fcp':case 'fbl':case 'fsd':case 'fap':case 'flv':case 'fbi':s=fireSVG(o);break;
    case 'esk':case 'edt':case 'erd':case 'edc':s=elecSVG(o);break;
    default:s=avSVG(o)||`<rect class="b" x="${-hw}" y="${-hd}" width="${w}" height="${d}"/>`;
  }
  return s;
}
function itemLabel(o){
  /* a riser's code is written beside it (svcRiserLabels) */if(isRiser(o)||isDev(o))return'';/* outlets show their symbol, and a label only if the user gave one */if(isElecPt(o)||fireItem(o)||kitQuiet(o)||/* a cubicle shows its WC, and its name would lie over it */isCubicle(o))return o.label||'';if(isBeam(o))return'';
  /* tanks and pumps the plant step drew: the room's short name says what they are (465-mech-plant.js) */if(typeof plantQuiet==='function'&&plantQuiet(o))return'';if(o.label)return o.label;if(P.lbl==='none')return'';return P.lbl==='code'?o.code||'':o.name||'';
}
let DRAW_ALL=false;
function draw(){
  /* devices on service runs follow their run before anything is drawn */devSync();/* a run end that came to lie over a unit it serves drops to it (457-services-drops.js) */svcDropWatch();
  if(clashDirty)svcClashDirty=true;
  if(clashDirty&&P.clash){const mv=(drag&&drag.m==='move'&&drag.moved&&drag.orig)?new Set(drag.orig.map(x=>x[0]).concat(S.objs.filter(isOpening).map(o=>o.id))):null;computeClash(mv)}
  const k=V.k;
  document.body.classList.toggle('fill-outline',P.fill==='outline');document.body.classList.toggle('rcp',!!P.rcp);
  svg.classList.toggle('has-under',!!(S.underlay&&S.underlay.src&&S.underlay.visible!==false));
  // grid
  $('#gp-minor').setAttribute('width',P.grid);$('#gp-minor').setAttribute('height',P.grid);$('#gp-minor path').setAttribute('d',`M${P.grid} 0H0V${P.grid}`);
  const mg=P.grid*5;$('#gp-major').setAttribute('width',mg);$('#gp-major').setAttribute('height',mg);$('#gp-major path').setAttribute('d',`M${mg} 0H0V${mg}`);
  $('#gr-minor').style.display=P.grid*k<6?'none':'';$('#L-grid').style.display=LY('grid')?'':'none';
  /* the axes, as SketchUp draws them (Jeff, 8 Dec 2026): a red line and a green line right across the plan through the origin, solid on one side and dotted on the other. Red is solid to the right. Green is solid up the screen, as in SketchUp's top view, although StoreyBook's y grows down the screen */{let og=$('#L-origin');if(!og){og=document.createElementNS('http://www.w3.org/2000/svg','g');og.id='L-origin';og.setAttribute('pointer-events','none');$('#L-grid').appendChild(og)}const w=fs(1.6),da=`${fs(3)} ${fs(5)}`,E=200000;og.innerHTML=P.axes===false?'':`<line x1="0" y1="0" x2="${E}" y2="0" stroke="#e53935" stroke-width="${w}"/><line x1="0" y1="0" x2="${-E}" y2="0" stroke="#e53935" stroke-width="${w}" stroke-dasharray="${da}"/><line x1="0" y1="0" x2="0" y2="${-E}" stroke="#2e9e44" stroke-width="${w}"/><line x1="0" y1="0" x2="0" y2="${E}" stroke="#2e9e44" stroke-width="${w}" stroke-dasharray="${da}"/>`}
  /* the top bar's switch for the drawing underneath */{const ub=$('#b-under');if(ub){const u=S.underlay,has=!!(u&&u.src);ub.hidden=!has;if(has){const on=u.visible!==false;ub.setAttribute('aria-pressed',on);ub.title=on?'Hide the drawing underneath':'Show the drawing underneath';ub.setAttribute('aria-label',ub.title)}}}
  // rooms
  let rs='',an='',ro='',rp='';roomNetM.clear();roomLblPlace();
  const wallPx=P.wall>0?Math.max(1.5,P.wall*k):1.5;
  /* larger rooms first, so a room drawn round others never covers them: the smaller ones stay visible and are what a click inside them picks (found on an iPad, 26 Nov 2026) */
  S.objs.filter(o=>o.t==='room').map((o,i)=>[o,i,o.pts&&o.pts.length>2?Math.abs(polyArea(o.pts)):0]).sort((a,b)=>b[2]-a[2]||a[1]-b[1]).map(x=>x[0]).forEach(o=>{
    const d='M'+o.pts.map(p=>p[0]+' '+p[1]).join('L')+'Z';
    const fc=o.floorCol||(S.style&&S.style.floor);
    const mg=LY('mig')?migRoom(o):null;
    /* the fill here; the outline is drawn after every room's fill (ro), so no room ever hides another room's walls, however they overlap */
    if(LY('walls')){rs+=`<path data-id="${o.id}" class="room-f room-fill${sel.has(o.id)?' sel':''}${mg?' mig-'+mg.st:''}" d="${d}"${fc&&!sel.has(o.id)?` style="fill:${fc};fill-opacity:.6"`:''}/>`;
      /* the half of its wall that stands outside it can be pressed too. Under every room, so a press inside a room is still on that room (rp) */if(!o.nowall&&P.wall>0)rp+=`<path data-id="${o.id}" d="${d}" fill="none" stroke="none" stroke-width="${P.wall}" pointer-events="stroke"/>`;
      if(!o.nowall)ro+=`<path class="room-f room-o${sel.has(o.id)?' sel':''}${mg?' mig-'+mg.st:''}" d="${d}" stroke-width="${wallPx}" vector-effect="non-scaling-stroke"/>`}
    const c=roomLblC(o),area=Math.abs(polyArea(o.pts))/1e6,b=bboxPts(o.pts);
    const rt=roomTxtFit(o,c);if(rt||mg&&(b.x1-b.x0)*k>70&&(b.y1-b.y0)*k>36){let dy=rt?rt.next:0;/* the name and area, sized to the room (491-ease-roomtext.js) */if(rt)an+=roomTxtSVG(o,c,rt);
      /* a room whose ceiling differs from its floor's says so under its name */if(rt&&LY('labels')){const q=fcPlanLabel(o,c,fs(dy));if(q)dy+=13;an+=q}
      if(mg)an+=`<text class="mig-lbl mig-${mg.st}" x="${c[0]}" y="${c[1]+fs(dy)}" font-size="${fs(10.5)}" text-anchor="middle">MIG ${esc(mg.label)} · ${mg.ent} m²${mg.st==='ok'?' ✓':` · ${mg.diff>0?'+':''}${mg.diff.toFixed(1)} m²`}</text>`;
    }
    if(LY('walldims')&&(P.dims==='all'||sel.has(o.id)&&!homeWhole(o))){const ccw=polyArea(o.pts)<0;for(let i=0;i<o.pts.length;i++){const a=o.pts[i],e=o.pts[(i+1)%o.pts.length],L=Math.hypot(e[0]-a[0],e[1]-a[1]);if(L*k<40)continue;let nx=(e[1]-a[1])/L,ny=-(e[0]-a[0])/L;if(ccw){nx=-nx;ny=-ny}const off=fs(12)+(P.wall/2);const mx=(a[0]+e[0])/2+nx*off,my=(a[1]+e[1])/2+ny*off;let ang=Math.atan2(e[1]-a[1],e[0]-a[0])*180/Math.PI;if(ang>90)ang-=180;if(ang<-90)ang+=180;an+=`<text class="edge-lbl" font-size="${fs(10.5)}" text-anchor="middle" dominant-baseline="central" transform="translate(${mx} ${my}) rotate(${ang})">${fmt(L)}</text>`}}
  });
  rs=siteSVG()+rp+rs+(LY('site')?pvSVG(true):'')+ro+formSVG()+siteBadSVG();
  if(LY('walls'))S.objs.filter(o=>o.t==='wall'&&!o.site).forEach(o=>{
    if(!o.pts||o.pts.length<2)return;
    const d='M'+wallPathPts(o).map(p=>p[0]+' '+p[1]).join('L')+(o.closed?'Z':'');
    rs+=`<path data-id="${o.id}" class="wall-f${sel.has(o.id)?' sel':''}" d="${d}" stroke-width="${Math.max(o.th||100,fs(2))}"/>`;
    if(LY('walldims')&&(P.dims==='all'||sel.has(o.id)))rawSegs(o).forEach(([a,e,si])=>{const g=arcGeom(a,e,segBulge(o,si)),L=g.len;if(g.L*k<40)return;const sgn=g.straight||segBulge(o,si)>0?1:-1;const nx=g.n[0]*sgn,ny=g.n[1]*sgn,off=fs(12)+(o.th||0)/2;const mx=g.P[0]+nx*off,my=g.P[1]+ny*off;let ang=Math.atan2(e[1]-a[1],e[0]-a[0])*180/Math.PI;if(ang>90)ang-=180;if(ang<-90)ang+=180;an+=`<text class="edge-lbl" font-size="${fs(10.5)}" text-anchor="middle" dominant-baseline="central" transform="translate(${mx} ${my}) rotate(${ang})">${fmt(L)}</text>`});
  });
  /* wall types (499-wall-types-2-draw.js) */rs+=(S.bld&&S.bld.pgl&&!roofMode?shGlassSVG():wtSVG())+wtSideSVG();
  if(roofMode&&roofRefObjs.length){let rf='<g style="pointer-events:none">';roofRefObjs.forEach(o=>{if(!o.pts||o.pts.length<2)return;const d='M'+wallPathPts(o).map(p=>p[0]+' '+p[1]).join('L')+((o.t==='room'||o.closed)?'Z':'');rf+=o.t==='room'?`<path d="${d}" fill="#5f6b78" fill-opacity=".05" stroke="#5f6b78" stroke-opacity=".3" stroke-width="${fs(1.2)}" stroke-dasharray="${fs(6)} ${fs(5)}"/>`:`<path d="${d}" fill="none" stroke="#5f6b78" stroke-opacity=".4" stroke-width="${Math.max(o.th||100,fs(2))}"/>`});rs=rf+'</g>'+rs}
  $('#L-rooms').innerHTML=rs;
  /* a camera's view, live in Details while it moves or turns: how much floor it sees, walls taken off */
  {const el=document.getElementById('cctv-cov');if(el&&sel.size===1){const o=byId([...sel][0]);if(o&&isCCTV(o)){const A=Math.abs(polyArea(cctvPoly(o))),full=Math.PI*Math.pow(o.range||15000,2)*(o.fov||90)/360;el.textContent=`Sees about ${Math.round(A/1e6)} m² of floor${A<full*0.98?', the rest blocked by walls':''}`}}}
  // zones and items
  let zs='',is='';const rmBox=svcRoomLblBoxes();
  /* column grid: chain-dot lines with numbered and lettered bubbles */
  const GR=S.bld&&S.bld.grid;if(GR&&LY('cgrid')&&GR.X&&GR.X.length&&GR.Y&&GR.Y.length){const ext=2400,r=420,x0=GR.X[0]-ext,x1=GR.X.at(-1)+ext,y0=GR.Y[0]-ext,y1=GR.Y.at(-1)+ext;
    GR.X.forEach((x,i)=>{zs+=`<line class="cgl" x1="${x}" y1="${y0+r}" x2="${x}" y2="${y1}"/><circle class="cgb" cx="${x}" cy="${y0}" r="${r}"/><text class="cgt" x="${x}" y="${y0}" font-size="${r}">${i+1}</text>`});
    GR.Y.forEach((y,i)=>{zs+=`<line class="cgl" x1="${x0+r}" y1="${y}" x2="${x1}" y2="${y}"/><circle class="cgb" cx="${x0}" cy="${y}" r="${r}"/><text class="cgt" x="${x0}" y="${y}" font-size="${r}">${gridLetter(i)}</text>`})}
  const camWalls=LY('cover')&&S.objs.some(o=>isCCTV(o)&&visible(o))?wallRuns():null;
  /* fixed order: doors, windows and columns (the building's own parts), then furniture, then ceiling items. The list order of those parts changes when a floor is stored and brought back, so drawing by list order made a window jump under or over a desk after reopening */
  const zOf=o=>isBeam(o)?-1:isCeil(o)?2:isBaseObj(o)?0:flatLie(o);let devG='';
  /* furniture outside the view is not drawn (audit P8: every pan, zoom and drag frame rebuilt the whole plan, 121 ms a frame at 2,000 objects). The margin takes in
     clearance zones and labels; whatever is selected or being dragged is always drawn; a picture of the whole plan (DRAW_ALL) draws everything */
  const _cv=DRAW_ALL?null:(()=>{const r=svg.getBoundingClientRect();if(!r.width||!r.height)return null;const m=Math.max(3000,60/V.k);return{x0:V.x-m,y0:V.y-m,x1:V.x+r.width/V.k+m,y1:V.y+r.height/V.k+m}})();
  S.objs.filter(o=>{if(o.t!=='item'||!visible(o))return false;if(_cv&&!sel.has(o.id)&&!(drag&&drag.orig&&drag.orig.some&&drag.orig.some(q=>q&&(q.id===o.id||q[0]===o.id)))){let q;try{q=objBox(o)}catch(e){q=null}if(q&&(q.x1<_cv.x0||q.x0>_cv.x1||q.y1<_cv.y0||q.y0>_cv.y1))return false}return true}).sort((a,b)=>zOf(a)-zOf(b)).forEach(o=>{
    const tr=`translate(${o.x} ${o.y}) rotate(${o.r||0})${o.flip?' scale(-1 1)':''}`;
    if(isCeil(o)&&LY('cover')){if(isCCTV(o)){const cp=cctvPoly(o,camWalls);zs+=`<path class="cctv-fov${sel.has(o.id)?' on':''}" d="M${cp.map(p=>p[0]+' '+p[1]).join('L')}Z"/>`;}else if(o.cov>0)zs+=`<circle class="cov" cx="${o.x}" cy="${o.y}" r="${o.cov}"/>`}
    if(LY('zones')){zoneLocal(o).forEach((p,zi)=>{zs+=`<path class="zone${P.clash&&clashCache.zbad.has(o.id+':'+zi)?' bad':''}" transform="translate(${o.x} ${o.y}) rotate(${o.r||0})" d="M${p.map(q=>q[0]+' '+q[1]).join('L')}Z"/>`})}
    const cls=`it ${catCls(o.cat)}${isCeil(o)?' ceil':''}${o.col?' painted':''}${P.clash&&clashCache.bad.has(o.id)?' clash':''}`;
    {const gs=`<g data-id="${o.id}" class="${cls}" transform="${tr}"${o.col?` style="--pc:${o.col}"`:''}>${shapeSVG(o)}${isFaceMount(o)&&o.d*k<14?`<rect x="${-o.w/2}" y="${-o.d/2-fs(4)}" width="${o.w}" height="${o.d+fs(10)}" fill="#000" fill-opacity="0"/>`:''}${doorHit(o)}${(e=>e.grown?`<rect class="env" x="${e.x0}" y="${e.y0}" width="${e.x1-e.x0}" height="${e.y1-e.y0}"/>`:'')(envOf(o))}</g>`;/* a device is drawn after the service runs, so it is on top of its run and is what a click there picks */if(isDev(o)&&!isDevFloor(o))devG+=gs;else is+=gs}
    const lb=itemLabel(o);
    if(lb){const sw=Math.min(o.w,o.d)*k,lw=Math.max(o.w,o.d)*k;if(sw>14&&lw>34){const f=Math.min(11,sw*0.42),maxc=Math.floor(lw/(f*0.56));if(lb.length>maxc&&maxc<10){}else{const t=lb.length>maxc?lb.slice(0,Math.max(1,maxc-1))+'…':lb;const rot=((o.r||0)%180+180)%180;const vert=(o.w<o.d)!==(rot===90);if(!itemLblHidden(o,rmBox,o.x,o.y,t,fs(f),vert?90:0)){const[lx,ly]=siteLblAt(o);an+=`<text class="it-lbl" x="${lx}" y="${ly}" font-size="${fs(f)}" text-anchor="middle" dominant-baseline="central"${vert?` transform="rotate(-90 ${lx} ${ly})"`:''}>${esc(t)}</text>`}}}}
  });
  /* service runs, risers and devices are on the Services layer, each system shown or hidden on its own (visible) */if(LY('svc')){const sv=svcPlanAll(LY('labels'));is+=sv.is+devG;an+=sv.an;if(LY('labels'))an+=svcRiserLabels()+devLabels()}
  an+=strCoreSVG()+strPlanLabels();
  $('#L-zones').innerHTML=zs;$('#L-items').innerHTML=is;
  // texts and dims
  S.objs.forEach(o=>{
    if(!visible(o))return;
    if(o.t==='text')an+=`<text data-id="${o.id}" class="txt" x="${o.x}" y="${o.y}" font-size="${o.size}" text-anchor="middle" dominant-baseline="central" style="cursor:move"${o.r?` transform="rotate(${o.r} ${o.x} ${o.y})"`:''}>${esc(o.text)}</text>`;
    if(o.t==='dim')an+=dimSVG(o.a,o.b,o.id);
  });
  $('#L-anno').innerHTML=an;
  drawNorth();
  drawOverlay();
  {const le=$('#L-egress');if(le)le.innerHTML=zoneLayer()+egressLayer()+svcClashSVG()}svcClashPanel();svcEndsPanel();svcFallPanel();strPanel();drvLive();rvStrip();typWatch();zoneLegend();svcLegend();
  {const lp=$('#L-pins');if(lp)lp.innerHTML=pinsLayer()}
  updateUnderImg();/* the plan's own wall thickness, in Settings */wallTShow();
  if(!$('#p-sch').hidden)renderSchedule();if(!$('#p-secz').hidden)renderSecz();
  /* 3D is rebuilt only when what it shows has changed; a new selection is shown in place */if(is3D)plan3D();
}
function dimSVG(a,b,id){
  const L=Math.hypot(b[0]-a[0],b[1]-a[1]);if(L<1)return'';
  const nx=-(b[1]-a[1])/L,ny=(b[0]-a[0])/L,t=fs(5);
  let ang=Math.atan2(b[1]-a[1],b[0]-a[0])*180/Math.PI;if(ang>90)ang-=180;if(ang<-90)ang+=180;
  const mx=(a[0]+b[0])/2,my=(a[1]+b[1])/2;
  return `<g${id?` data-id="${id}" style="cursor:move"`:''}><line class="dimln" x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}"/><line class="dimln" x1="${a[0]-nx*t}" y1="${a[1]-ny*t}" x2="${a[0]+nx*t}" y2="${a[1]+ny*t}"/><line class="dimln" x1="${b[0]-nx*t}" y1="${b[1]-ny*t}" x2="${b[0]+nx*t}" y2="${b[1]+ny*t}"/><text class="dimtx" font-size="${fs(11)}" stroke-width="${fs(3)}" text-anchor="middle" transform="translate(${mx+nx*fs(9)} ${my+ny*fs(9)}) rotate(${ang})">${fmt(L)}</text>${id?`<line x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}" stroke="transparent" stroke-width="${fs(12)}"/>`:''}</g>`;
}
function drawOverlay(){
  let s='';const k=V.k;
  const list=[...sel].map(byId).filter(Boolean);
  list.forEach(o=>{
    if(o.t==='item')s+=`<g transform="translate(${o.x} ${o.y}) rotate(${o.r||0})"><rect class="selo" x="${-o.w/2}" y="${-o.d/2}" width="${o.w}" height="${o.d}"/></g>`;
    else if(o.t==='room'||o.t==='wall'){s+=`<path class="selo" d="M${(o.t==='wall'?wallPathPts(o):o.pts).map(p=>p[0]+' '+p[1]).join('L')}${o.t==='room'||o.closed?'Z':''}"/>`;
      if(o.t==='wall'&&list.length===1&&o.spline)s+=`<path class="ctrlpoly" d="M${o.pts.map(p=>p[0]+' '+p[1]).join('L')}${o.closed?'Z':''}"/>`;
      /* only Select takes hold of these: under any other tool they covered the wall, and the Eraser or Push/Pull did nothing at its middle */if(tool==='select'&&o.t==='wall'&&list.length===1&&!S.locked&&!o.spline)rawSegs(o).forEach(([a,b,i])=>{const P=arcGeom(a,b,segBulge(o,i)).P,r=fs(5.5);s+=`<rect class="bh" data-bh="${i}" x="${P[0]-r}" y="${P[1]-r}" width="${2*r}" height="${2*r}" transform="rotate(45 ${P[0]} ${P[1]})"><title>Drag to curve this wall · double-click to straighten</title></rect>`});if(tool==='select'&&list.length===1&&!S.locked&&!(o.t==='room'&&o.link))o.pts.forEach((p,i)=>{s+=`<circle class="vh" data-vh="${i}" cx="${p[0]}" cy="${p[1]}" r="${fs(6)}"/>`})}
    else{const b=objBox(o);s+=`<rect class="selo" x="${b.x0}" y="${b.y0}" width="${b.x1-b.x0}" height="${b.y1-b.y0}"/>`}
  });
  if(list.length===1&&isCCTV(list[0])){const o=list[0],a=((o.r||0)+90)*Math.PI/180,L=fs(70),hx=o.x+Math.cos(a)*L,hy=o.y+Math.sin(a)*L;s+=`<line class="aiml" x1="${o.x}" y1="${o.y}" x2="${hx}" y2="${hy}"/><circle class="aimh" data-aim="1" cx="${hx}" cy="${hy}" r="${fs(7)}"><title>Drag to aim the camera</title></circle>`}
  s+=rotGripSVG(list.filter(o=>!fixed(o)));s+=sizeGripSVG(list);
  if(list.length>1){const b=unionBox(list);const p=fs(6);s+=`<rect class="selbox" x="${b.x0-p}" y="${b.y0-p}" width="${b.x1-b.x0+2*p}" height="${b.y1-b.y0+2*p}"/>`}
  if(LY('gaps')&&list.length&&list.every(o=>o.t==='item'))s+=gapsSVG(list);
  if(list.length===1&&list[0].t==='item'){const o=list[0],b=objBox(o);s+=`<text class="dimtx" font-size="${fs(11)}" stroke-width="${fs(3)}" x="${(b.x0+b.x1)/2}" y="${b.y1+fs(16)}" text-anchor="middle">${fmt(o.w)} × ${fmt(o.d)}</text>`}
  s+=homesSVG()+liveSVG()+guideSVG+(typeof SU!=='undefined'&&SU?suSVG():'')+(typeof TUT!=='undefined'&&TUT&&TUT.on?tutSVG():'');try{tutCta()}catch(e){}try{discPick()}catch(e){}
  $('#L-over').innerHTML=s;
  {const lc=$('#L-cmp');if(lc)lc.innerHTML=cmp?cmpSVG():'';const lg=$('#cmp-legend');if(lg){lg.hidden=!cmp;if(cmp)lg.innerHTML=`<b>vs ${esc(cmp.name)}</b><span class="cmp-k"><span class="cl g"></span>added</span><span class="cmp-k"><span class="cl a"></span>changed</span><span class="cmp-k"><span class="cl r"></span>removed</span><button type="button" id="cmp-cl" class="cmp-cl${P.clouds?' on':''}" aria-pressed="${!!P.clouds}" title="Draw revision clouds round the changes">☁ Clouds${P.clouds?` △${cmpRevNo()}`:''}</button><button type="button" id="cmp-x" title="Exit compare">✕</button>`}}
}
/* gaps: rays from selection bbox to nearest walls or other items */
function segs(){
  const out=[];const ids=sel;
  S.objs.forEach(o=>{if(!visible(o))return;if(o.t==='room'){const p=o.pts,h=o.nowall?0:P.wall/2;for(let i=0;i<p.length;i++)out.push([p[i],p[(i+1)%p.length],h])}else if(o.t==='wall'){wallSegs(o).forEach(([a,b])=>out.push([a,b,(o.th||0)/2]))}else if(o.t==='item'&&!ids.has(o.id)&&!o.nests&&!isBeam(o)){const q=toW(o,rectP(-o.w/2,-o.d/2,o.w/2,o.d/2));for(let i=0;i<4;i++)out.push([q[i],q[(i+1)%4],0])}});
  return out;
}
function rayHit(ox,oy,dx,dy,S2){let best=Infinity;S2.forEach(([a,b,h])=>{const ex=b[0]-a[0],ey=b[1]-a[1];const den=dx*ey-dy*ex;if(Math.abs(den)<1e-9)return;const t=((a[0]-ox)*ey-(a[1]-oy)*ex)/den,u=((a[0]-ox)*dy-(a[1]-oy)*dx)/den;if(t>0.5&&u>=-1e-6&&u<=1+1e-6){const tt=t-h;if(tt<best)best=tt}});return best}
function gapsSVG(list){
  const b=unionBox(list),cx=(b.x0+b.x1)/2,cy=(b.y0+b.y1)/2,S2=segs();let s='<g class="gap">';
  const dirs=[[b.x0,cy,-1,0],[b.x1,cy,1,0],[cx,b.y0,0,-1],[cx,b.y1,0,1]];
  dirs.forEach(([ox,oy,dx,dy])=>{const t=rayHit(ox,oy,dx,dy,S2);if(!isFinite(t)||t<=1||t>30000)return;const ex=ox+dx*t,ey=oy+dy*t;s+=`<line x1="${ox}" y1="${oy}" x2="${ex}" y2="${ey}"/><text font-size="${fs(11)}" stroke-width="${fs(3)}" x="${(ox+ex)/2+(dy?fs(4):0)}" y="${(oy+ey)/2-(dx?fs(4):0)}" text-anchor="${dy?'start':'middle'}">${fmt(t)}</text>`});
  return s+'</g>';
}

