/* ================= car park lots that keep clear, and accessible ones (26 Dec 2026) =================
   A row of lots leaves out the ones that would stand on a lift, a stair, a shaft, a column, a ramp or in a pool, and says how many. An accessible lot is wider (3600 x 4800, SP_RULE.acc), blue, and
   carries the wheelchair sign; how many there should be is rule ARC-59 (siteAccLots). */
const LOT_GAP=30/* mm: two things that only touch do not count */;
const lotAcc=o=>isLot(o)&&(o.code==='PARKA'||o.acc===1);
/* what a lot may not stand on, of one floor. below: the site things of the floor under it, whose ramps come up through this one */
function lotBars(objs,below,st){const L=[];objs.forEach(o=>{if(o.t!=='item'||isLot(o))return;const p=k=>L.push({k,o,q:toW(o,rectP(-o.w/2,-o.d/2,o.w/2,o.d/2))});if(isCore(o))p(o.shape==='lift'?'lift':o.shape==='stair'?'stair':'shaft');else if(isCol(o))p('column');else if(isRiser(o))p('riser');else if(o.shape==='xramp')rampCells(o).forEach(q=>L.push({k:'ramp',o,q:toW(o,q)}));else if(o.shape==='xpool')deckTris(toW(o,poolRing(o))).forEach(q=>L.push({k:'pool',o,q}))});
  (below||[]).forEach(o=>{if(o.shape==='xramp')rampOpening(o,st).forEach(q=>L.push({k:'ramp',o,q:toW(o,q)}))});return L}
/* the same for the open floor */
function lotBarsHere(){const b=S.bld;if(!b||roofMode)return lotBars(S.objs);const i=b.levels.indexOf(bldLevel(S)),F=i>0?deckFloors(true)[i-1]:null;return lotBars(S.objs,F&&F.objs,i>0?levelStack(b)[i-1]:null)}
const lotHits=(o,bars)=>{const q=toW(o,rectP(-o.w/2,-o.d/2,o.w/2,o.d/2));return bars.find(z=>deckHit(q,z.q,LOT_GAP))||null};
const lotWhy=m=>{const n={};m.forEach(k=>{n[k]=(n[k]||0)+1});return Object.keys(n).map(k=>`${n[k]} on a ${k}`).join(', ')};
/* a row or a block of lots, without the ones that stand on something. out: {keep, lost:[what each stood on]} */
function lotClear(list){if(!list.length||!list.every(isLot))return{keep:list,lost:[]};const bars=lotBarsHere(),lost=[],keep=list.filter(o=>{const h=lotHits(o,bars);if(h)lost.push(h.k);return!h});return{keep,lost}}
const lotSay=lost=>lost.length?`${lost.length} ${lost.length===1?'lot was':'lots were'} left out: ${lotWhy(lost)}.`:'';
/* an array made or edited by hand */
{const f=buildArray;buildArray=function(t,def,id){const L=f(t,def,id);if(L.length<2||!L.every(isLot))return L;const r=lotClear(L);if(!r.lost.length)return L;if(!r.keep.length){lotLast=[];return L}lotLast=r.lost;return r.keep}}
let lotLast=[];
{const f=makeColArray;makeColArray=function(...a){lotLast=[];const r=f(...a);if(lotLast.length)toast(lotSay(lotLast));lotLast=[];return r}}
{const f=editArray;editArray=function(...a){lotLast=[];const r=f(...a);if(lotLast.length)toast(lotSay(lotLast));lotLast=[];return r}}
/* lots a command has just put down (place, array): the open floor's objects from number n on */
function lotAfter(n,info){const L=S.objs.slice(n);if(!L.length||!L.every(isLot)){lotLast=[];return}const r=lotClear(L),lost=lotLast.concat(r.lost);lotLast=[];if(r.lost.length){const k=new Set(r.keep);S.objs=S.objs.filter((o,i)=>i<n||k.has(o))}if(lost.length&&info)info.push(lotSay(lost))}
/* ---- how an accessible lot is drawn ---- */
{const f=shapeSVG;shapeSVG=function(o){if(!lotAcc(o))return f(o);const w=o.w,d=o.d;return`<rect class="b park" style="fill:#2f6fc4;fill-opacity:.35" x="${-w/2}" y="${-d/2}" width="${w}" height="${d}"/><path class="d" d="M${-w/2} ${-d/2}V${d/2}M${w/2} ${-d/2}V${d/2}M${-w/2} ${d/2}H${w/2}"/>`+siteSign(0,0,Math.min(w,d)*0.5,0)}}
{const f=furnitureModel;furnitureModel=function(o,g,K){const r=f(o,g,K);if(!lotAcc(o))return r;const T=K.THREE,B=outBuf(),W=outBuf(),z=Math.min(o.w,o.d)*0.3,b=(x0,z0,x1,z1)=>W.box(x0*z,z0*z,x1*z,z1*z,24,27);B.box(-z,-z,z,z,17,23);/* the sign in boxes: a head, a back, a seat, a leg and the wheel */b(-0.22,-0.85,0.02,-0.62);b(-0.2,-0.55,0.0,0.15);b(-0.2,-0.02,0.4,0.15);b(0.26,0.15,0.42,0.62);b(-0.2,-0.32,0.3,-0.18);for(let i=0;i<14;i++){const a=1.75*Math.PI*i/14+0.45*Math.PI,a2=1.75*Math.PI*(i+1)/14+0.45*Math.PI,p=(q,k)=>[(-0.08+Math.cos(q)*k)*z,27,(0.28+Math.sin(q)*k)*z];if(Math.sin(a)<-0.75)continue;W.quad(p(a,0.52),p(a2,0.52),p(a2,0.4),p(a,0.4),null,[0,1,0])}
    B.mesh(g,K.mat('#2f6fc4',{side:T.DoubleSide,__hl:0.3}),{noShadow:true});W.mesh(g,K.mat('#f2f2ee',{side:T.DoubleSide}),{noShadow:true});return r}}
/* ---- {"do":"bays"} ---- one row of lots, side by side from its first corner */
function baysCmd(c,x){return deckOnFloor(c.floor,()=>{if(roofMode)throw new Error('open a floor first');const P=aiPts(c.along);let a=P[0],ang=((aiNum(c.rotation,0)%360)+360)%360,len=null;if(P.length>1){len=Math.hypot(P[1][0]-P[0][0],P[1][1]-P[0][1]);ang=Math.atan2(P[1][1]-P[0][1],P[1][0]-P[0][0])*180/Math.PI}else{a=[aiNum(c.x,NaN),aiNum(c.y,NaN)];if(!a.every(isFinite))throw new Error('bays needs "along":[[x,y],[x,y]], or x, y (the first corner), "count" and "rotation"')}
  const acc0=c.accessible===true?1:Math.max(0,Math.min(200,aiNum(c.accessible,0)|0)),lot=aiLib(c.code||'PARK25'),A=aiLib('PARKA');if(!lot||lot.shape!=='parking'||!A)throw new Error('code must be a car park lot, such as PARK25');const n0=Math.max(0,Math.min(400,aiNum(c.count,0)|0));if(!n0&&len==null)throw new Error('bays needs "count", or "along" with two points');
  const side=/left|up|other/i.test(String(c.side||''))?-1:1,q=ang*Math.PI/180,u=[Math.cos(q),Math.sin(q)],v=[-u[1]*side,u[0]*side],bars=lotBarsHere(),lost=[];let t=0,acc=acc0,made=0,madeA=0,places=0;
  /* the accessible lots come first, at the start of the row: put the start nearest the lift */while(places<400){const l=acc>0?A:lot;if(len!=null&&t+l.w>len+1)break;if(n0&&places>=n0)break;places++;const o=x.item(l,0,0,0)[0],d=l.d;o.x=Math.round(a[0]+u[0]*(t+l.w/2)+v[0]*d/2);o.y=Math.round(a[1]+u[1]*(t+l.w/2)+v[1]*d/2);o.r=((Math.round(ang*100)/100+(side<0?180:0))%360+360)%360;t+=l.w;const h=lotHits(o,bars);if(h){lost.push(h.k);S.objs=S.objs.filter(z=>z!==o);continue}made++;if(acc>0){acc--;madeA++}}
  if(!made)throw new Error('no lot fits there'+(lost.length?': '+lotWhy(lost):''));if(lost.length)x.info.push(lotSay(lost));if(acc>0&&acc0)x.info.push(`Only ${madeA} of ${acc0} accessible lots fitted in this row.`);return`${made} lots${madeA?`, ${madeA} of them accessible`:''}`})}
