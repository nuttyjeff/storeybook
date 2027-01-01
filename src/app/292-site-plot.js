/* ================= site plot (owner's approval, 15 Dec 2026) =================
   A map or site plan with the plot drawn round in one strong colour becomes the plan's site: the picture goes under the plan as its underlay, at a
   scale the user gives (a scale bar the AI reads and the user confirms, a side the user measures and types, or the plot's area; never a guess), and
   the outline becomes a Site boundary: a closed outline on the ground floor's Site layer (not a fence), with an optional setback the user types.
   Its area goes to the Schedule tab and the gross plot ratio (ARC-32); rooms outside it, or inside its setback, are flagged on the plan and to the AI.
   A boundary is a wall with site:'boundary', so it is selected, edited, saved and kept on the ground floor exactly as a fence or road is. */
(()=>{const st=document.createElement('style');st.textContent=`
.sbnd{fill:none;stroke:#2e8b57;stroke-width:2.5px;vector-effect:non-scaling-stroke;stroke-dasharray:18 5 4 5;stroke-linejoin:round;cursor:pointer}.sbnd.sel{stroke:var(--accent)}
.sbnd-sb{fill:none;stroke:#2e8b57;stroke-width:1.5px;vector-effect:non-scaling-stroke;stroke-dasharray:7 6;pointer-events:none}
.sbnd-lab{fill:#2e8b57;font-weight:600;pointer-events:none;paint-order:stroke;stroke:var(--paper);stroke-width:3px;stroke-linejoin:round;vector-effect:non-scaling-stroke}
.sbnd-bad{fill:#d62d20;fill-opacity:.12;stroke:#d62d20;stroke-width:2px;vector-effect:non-scaling-stroke;stroke-dasharray:5 4;pointer-events:none}
#sp-modal,#sp-ask{z-index:72}#sp-modal .keys-card{max-width:1120px;width:100%;height:min(92vh,840px);display:flex;flex-direction:column}
.sp-body{flex:1;min-height:0;display:flex}.sp-stage{flex:1;min-width:0;position:relative;background:#dcdcdc;touch-action:none;overflow:hidden}.sp-stage svg{width:100%;height:100%;display:block;user-select:none;-webkit-user-select:none}
.sp-side{width:330px;flex:none;overflow:auto;padding:10px 14px 14px;border-left:1px solid var(--line);font-size:13px}.sp-side .sec{margin-top:12px}.sp-side .row{flex-wrap:wrap;gap:6px}
.sp-poly{fill:rgba(31,111,235,.10);stroke:#1f6feb;stroke-width:2.5px;vector-effect:non-scaling-stroke;pointer-events:none}.sp-edge{fill:none;stroke:transparent;stroke-width:16px;vector-effect:non-scaling-stroke;cursor:copy}
.sp-h{fill:#fff;stroke:#1f6feb;stroke-width:2px;vector-effect:non-scaling-stroke;cursor:grab}.sp-h:hover{fill:#1f6feb}.sp-lab{fill:#1f6feb;font-weight:700;pointer-events:none;paint-order:stroke;stroke:#fff;stroke-width:3px;vector-effect:non-scaling-stroke}
.sp-ms{stroke:#ff7a00;stroke-width:3px;vector-effect:non-scaling-stroke;pointer-events:none}.sp-msp{fill:#ff7a00;pointer-events:none}.sp-stage.measure{cursor:crosshair}
.sp-note{background:rgba(255,183,3,.16);border-radius:var(--r-m);padding:6px 8px;margin:6px 0}.sp-ok{color:var(--ok)}.sp-need{color:var(--warn-text,#b7791f);font-weight:600}
.sp-sides{display:grid;grid-template-columns:auto 1fr;gap:2px 10px;font-variant-numeric:tabular-nums}
@media (max-width:820px),(pointer:coarse) and (max-height:500px){#sp-modal{padding:0}#sp-modal .keys-card{height:100%;max-height:none;border-radius:0}.sp-body{flex-direction:column}.sp-stage{flex:none;height:44vh}.sp-side{width:auto;border-left:0;border-top:1px solid var(--line)}}`;document.head.appendChild(st)})();
const isBnd=o=>!!o&&o.t==='wall'&&o.site==='boundary';
/* the plan's site boundary, whichever floor is open (it is kept with the ground floor) */
function siteBnd(){const here=S.objs.find(isBnd);if(here)return here;const b=S.bld;if(!b)return null;let gnd=false;try{gnd=!roofMode&&b.levels.indexOf(bldLevel(S))===groundI(b)}catch(e){}return gnd?null:(b.cores||[]).find(isBnd)||null}
const spArea=o=>Math.abs(polyArea(o.pts))/1e6;
/* the line the setback leaves: the boundary moved in by the setback on every side */
function spSetback(o){const d=+o.setback;if(!(d>0)||!o.pts||o.pts.length<3)return null;try{return plotInset(o.pts,d)}catch(e){return null}}
/* rooms reaching outside the boundary, or into its setback: points along every edge are tested, so a room that crosses a notch in the boundary is caught too */
function spRoomCheck(rooms,B){if(!B||!B.pts||B.pts.length<3)return[];const P=B.pts,SB=spSetback(B),out=[],dEdge=(x,y,poly)=>{let m=1e18;for(let i=0;i<poly.length;i++){const v=segDist(x,y,poly[i],poly[(i+1)%poly.length]);if(v<m)m=v}return m};
  rooms.forEach(r=>{if(!r.pts||r.pts.length<3)return;let worst=null;for(let i=0;i<r.pts.length;i++){const a=r.pts[i],c=r.pts[(i+1)%r.pts.length],L=Math.hypot(c[0]-a[0],c[1]-a[1]),n=Math.max(1,Math.ceil(L/2000));
      for(let k=0;k<n;k++){const x=a[0]+(c[0]-a[0])*k/n,y=a[1]+(c[1]-a[1])*k/n;if(!pointInPoly(x,y,P)){const d=dEdge(x,y,P);if(d>50&&(!worst||worst.kind!=='out'||d>worst.by))worst={kind:'out',by:d,x,y}}
        else if(SB&&!pointInPoly(x,y,SB)&&(!worst||worst.kind==='setback')){const d=dEdge(x,y,SB);if(d>50&&(!worst||d>worst.by))worst={kind:'setback',by:d,x,y}}}}
    if(worst)out.push(Object.assign({room:r},worst))});return out}
/* drawn on the plan over the rooms the check finds */
function siteBadSVG(){if(!LY('site')||!LY('walls'))return'';const B=siteBnd();if(!B)return'';return spRoomCheck(S.objs.filter(o=>o.t==='room'&&visible(o)),B).map(v=>`<path class="sbnd-bad" d="M${v.room.pts.map(p=>p[0]+' '+p[1]).join('L')}Z"><title>${esc(v.room.name||'Room')}: ${v.kind==='out'?'outside the site boundary':'inside the setback'}</title></path>`).join('')}
function siteBndSVG(o,on){const d='M'+o.pts.map(p=>p[0]+' '+p[1]).join('L')+'Z',lv=typeof ivSbLive==='function'?ivSbLive(o):null,sb=spSetback(lv==null?o:{pts:o.pts,setback:lv}),c=centroid(o.pts);
  return`<path data-id="${o.id}" class="site-hit" d="${d}" stroke-width="${fs(14)}"/><path data-id="${o.id}" class="sbnd${on}" d="${d}"${o.col?` style="stroke:${o.col}"`:''}/>${sb?`<path class="sbnd-sb" d="M${sb.map(p=>p[0]+' '+p[1]).join('L')}Z"/>`:''}${LY('areas')||LY('labels')?`<text class="sbnd-lab" x="${c[0]}" y="${c[1]}" font-size="${fs(12)}" text-anchor="middle">Site ${sqm(spArea(o))} m²${sb||lv===0?'':(lv||+o.setback)>0?' · setback leaves no room':' · setback not set'}</text>`:''}`}
/* the AI's checks: every floor's rooms against the boundary and its setback */
function spAIIssues(F,rooms,B,say){spRoomCheck(rooms,B).filter(v=>!cellarMayPass(F,v)).forEach(v=>say('sb'+v.kind+v.room.id,`${F}: room "${v.room.name}" (id ${v.room.id}) ${v.kind==='out'?'reaches outside the site boundary':`reaches into the ${fmt(+B.setback)} mm setback`} by up to ${Math.round(v.by)} mm, near (${Math.round(v.x)},${Math.round(v.y)}). Every block must stay inside the site boundary${+B.setback>0?' and its setback':''}: move it in or make it smaller.`))}
/* the site as the AI sees it in the plan summary */
function spAISummary(){const B=siteBnd();if(!B)return undefined;const SB=spSetback(B),r=p=>p.map(q=>[Math.round(q[0]),Math.round(q[1])]);
  return{boundary:r(B.pts),area_m2:Math.round(spArea(B)),setback_mm:+B.setback>0?+B.setback:null,buildable:SB?r(SB):undefined,north_deg:num(S.north,0),
    note:'The plot outline from the user\'s map, at the scale the user confirmed. Keep every block on every floor inside it'+(SB?' and inside buildable (the setback line).':'. setback_mm is null: the setback is not set, so do not choose one; say "setback not set" in your reply.')}}
/* Schedule tab: site area and gross plot ratio (ARC-32: GFA divided by site area). No allowed plot ratio is assumed: that is the site's own, from the Master Plan */
function spSchedRows(BS){const B=siteBnd();if(!B)return null;const A=spArea(B);let g=0;try{g=S.blocks?slGfaAll():gfaMeasured(BS,'mid').ura}catch(e){}const bad=[];try{(S.bld&&S.bld.levels||[]).forEach(l=>{const objs=floorObjsOf(S,l.id)||[];bad.push(...spRoomCheck(objs.filter(o=>o.t==='room'),B))})}catch(e){}
  return{A,gfa:g,blocks:S.blocks?blkPlaced(S).length:0,gpr:A>0?g/A:0,setback:+B.setback>0?+B.setback:null,out:bad.filter(v=>v.kind==='out').length,inSb:bad.filter(v=>v.kind==='setback').length}}
function spSchedHTML(BS){const r=spSchedRows(BS);if(!r)return'';return`<div class="sec">Site</div><table class="sch"><tbody><tr><td>Site area (inside the boundary)</td><td class="n">${sqm(r.A)} m²</td></tr><tr><td>GFA (URA, middle of wall${r.blocks?`, all ${r.blocks} blocks`:''})</td><td class="n">${sqm(r.gfa)} m²</td></tr><tr><td><b>Gross plot ratio</b> <span class="muted">GFA ÷ site area (ARC-32)</span></td><td class="n"><b>${r.gpr.toFixed(2)}</b></td></tr><tr><td>Setback</td><td class="n">${r.setback?fmt(r.setback)+' mm':'not set'}</td></tr>${r.out||r.inSb?`<tr><td colspan="2" style="color:#c0392b">${[r.out?`${r.out} room${r.out>1?'s':''} outside the site boundary`:'',r.inSb?`${r.inSb} room${r.inSb>1?'s':''} inside the setback`:''].filter(Boolean).join(' · ')}</td></tr>`:''}</tbody></table><p class="muted" style="font-size:11.5px">The plot ratio this site may have is set by the Master Plan and is not in StoreyBook: compare it yourself.</p>`}
function spFind(id,opt){opt=opt||{};const W=id.width,H=id.height,d=id.data,N=W*H;if(N<400)return null;
  const hue=new Int16Array(N).fill(-1),hist=new Float64Array(36);
  for(let i=0,p=0;i<N;i++,p+=4){const r=d[p],g=d[p+1],b=d[p+2],mx=r>g?(r>b?r:b):(g>b?g:b),mn=r<g?(r<b?r:b):(g<b?g:b),c=mx-mn;if(mx<70||c<70||c<mx*0.45||d[p+3]<128)continue;
    let h=mx===r?((g-b)/c+6)%6:mx===g?(b-r)/c+2:(r-g)/c+4;h=Math.floor(h*60)%360;hue[i]=h;hist[Math.floor(h/10)]++}
  const sc=k=>{let s=0;for(let j=-1;j<=1;j++)s+=hist[(k+j+36)%36];return s*(k<=1||k>=35?1.5:1)},peaks=[];
  for(const k of [...Array(36).keys()].sort((a,b)=>sc(b)-sc(a))){if(sc(k)<Math.max(150,N*0.0008)||peaks.length>=4)break;if(peaks.every(q=>Math.min(Math.abs(q-k),36-Math.abs(q-k))>=4))peaks.push(k)}
  const gap=opt.gap||Math.max(3,Math.round(Math.min(W,H)*0.005));let best=null;
  for(const k of peaks){const h0=k*10+5,M=new Uint8Array(N);let n=0;for(let i=0;i<N;i++){const h=hue[i];if(h<0)continue;const dh=Math.abs(h-h0);if(Math.min(dh,360-dh)<=22){M[i]=1;n++}}
    let r=null;for(const g of opt.gap?[opt.gap]:[gap,gap*2,gap*3]){r=spOutline(M,W,H,g);if(r)break}if(r){let cr=0,cg=0,cb=0,cn=0;for(let i=0;i<N&&cn<4000;i++)if(M[i]){cr+=d[i*4];cg+=d[i*4+1];cb+=d[i*4+2];cn++}r.colour='#'+[cr,cg,cb].map(v=>Math.round(v/cn).toString(16).padStart(2,'0')).join('');{const R=cr/cn,G=cg/cn,B=cb/cn,mx=Math.max(R,G,B),c=mx-Math.min(R,G,B)||1;r.hue=Math.round((mx===R?((G-B)/c+6)%6:mx===G?(B-R)/c+2:(R-G)/c+4)*60)%360}r.px=n;
      if(!best||r.area>best.area*1.5){best=r}if(k<=1||k>=35)break}}
  return best}
/* the largest closed space a line mask M draws round, as a clean polygon on the middle of the line */
function spOutline(M,W,H,gap){const N=W*H,D=spDilate(M,W,H,gap),O=new Uint8Array(N),q=new Int32Array(N);let qh=0,qt=0;
  const push=i=>{if(!D[i]&&!O[i]){O[i]=1;q[qt++]=i}};for(let x=0;x<W;x++){push(x);push((H-1)*W+x)}for(let y=0;y<H;y++){push(y*W);push(y*W+W-1)}
  while(qh<qt){const i=q[qh++],x=i%W;if(x>0)push(i-1);if(x<W-1)push(i+1);if(i>=W)push(i-W);if(i<N-W)push(i+W)}
  /* the spaces left are holes in the lines: keep the largest */
  const L=new Int32Array(N);let lab=0,bestA=0,bestL=0,bestS=-1;
  for(let s=0;s<N;s++){if(D[s]||O[s]||L[s])continue;lab++;let a=0;qh=qt=0;L[s]=lab;q[qt++]=s;while(qh<qt){const i=q[qh++];a++;const x=i%W;const nb=[x>0?i-1:-1,x<W-1?i+1:-1,i-W,i+W];for(const j of nb){if(j<0||j>=N||D[j]||O[j]||L[j])continue;L[j]=lab;q[qt++]=j}}
    if(a>bestA){bestA=a;bestL=lab;bestS=s}}
  if(bestA<N*0.004)return null;
  const R=new Uint8Array(N);for(let i=0;i<N;i++)if(L[i]===bestL)R[i]=1;
  const C=spTrace(R,W,H,bestS);if(C.length<12)return null;
  let per=0;for(let i=0;i<C.length;i++){const a=C[i],b=C[(i+1)%C.length];per+=Math.hypot(b[0]-a[0],b[1]-a[1])}
  let idx=spDPc(C,Math.max(3,per*0.012));idx=spMerge(C,idx,gap);if(idx.length<3)return null;
  const cx=C.reduce((s,p)=>s+p[0],0)/C.length,cy=C.reduce((s,p)=>s+p[1],0)/C.length,n=idx.length,sides=[];let hits=0,tries=0,wsum=0,wn=0;
  for(let k=0;k<n;k++){const a=idx[k],b=idx[(k+1)%n],seg=[];for(let i=a;i!==b;i=(i+1)%C.length)seg.push(C[i]);seg.push(C[b]);
    const A=C[a],B=C[b],len=Math.hypot(B[0]-A[0],B[1]-A[1]);if(len<1)continue;const ux=(B[0]-A[0])/len,uy=(B[1]-A[1])/len;
    const trim=Math.min(len*0.25,Math.max(len*0.06,gap*2+3)),mid=seg.filter(p=>{const t=(p[0]-A[0])*ux+(p[1]-A[1])*uy;return t>trim&&t<len-trim});
    const ln=spFit(mid.length>=4?mid:seg);if(!ln)continue;
    /* outward normal: away from the middle of the plot */let nx=-ln.uy,ny=ln.ux;if((ln.x-cx)*nx+(ln.y-cy)*ny<0){nx=-nx;ny=-ny}
    /* walk out across the drawn line at points along the side and take the middle of the line there */
    const cen=[],S=gap*3+40;for(let t=trim;t<=len-trim;t+=1.5){const bx=A[0]+ux*t,by=A[1]+uy*t,o=(bx-ln.x)*ln.ux+(by-ln.y)*ln.uy,px=ln.x+ln.ux*o,py=ln.y+ln.uy*o;tries++;
      let s0=null,s1=null;for(let s=-3;s<=S;s+=0.5){const X=Math.round(px+nx*s),Y=Math.round(py+ny*s);if(X<0||Y<0||X>=W||Y>=H)break;const m=M[Y*W+X];if(m&&s0==null)s0=s;if(m)s1=s;else if(s0!=null&&s>s1+1.5)break}
      if(s0!=null){cen.push([px+nx*(s0+s1)/2,py+ny*(s0+s1)/2]);hits++;wsum+=s1-s0+1;wn++}}
    sides.push({len,cen,c:C[a],ln:cen.length>=4?spFit(cen):Object.assign({},ln,{x:ln.x+nx*(gap+2),y:ln.y+ny*(gap+2)})})}
  /* a short piece between two sides (the end of a line that overshoots or turns in before it closes) is not a side of the plot */
  let SL=sides.filter(s=>s.len>=Math.max(gap*3,per*0.025));
  /* two sides in a row that run on in nearly the same line are one side */
  for(let ch=true;ch&&SL.length>3;){ch=false;for(let k=0;k<SL.length;k++){const a=SL[k],b=SL[(k+1)%SL.length],dot=Math.abs(a.ln.ux*b.ln.ux+a.ln.uy*b.ln.uy);if(dot>Math.cos(12*Math.PI/180)){const cen=a.cen.concat(b.cen);const m={len:a.len+b.len,cen,c:a.c,ln:cen.length>=4?spFit(cen):a.ln};SL.splice(k,1,m);SL.splice((k+1)%(SL.length),1);ch=true;break}}}
  if(SL.length<3)return null;
  const pts=SL.map((s,k)=>{const l0=SL[(k+SL.length-1)%SL.length].ln,l1=s.ln,den=l0.ux*l1.uy-l0.uy*l1.ux;const t=((l1.x-l0.x)*l1.uy-(l1.y-l0.y)*l1.ux)/den;return[Math.round((l0.x+l0.ux*t)*10)/10,Math.round((l0.y+l0.uy*t)*10)/10]});
  if(pts.some(p=>!isFinite(p[0])||!isFinite(p[1])||p[0]<-W*0.1||p[1]<-H*0.1||p[0]>W*1.1||p[1]>H*1.1))return null;
  let area=0;for(let i=0;i<pts.length;i++){const a=pts[i],b=pts[(i+1)%pts.length];area+=a[0]*b[1]-b[0]*a[1]}
  return{pts,area:Math.abs(area)/2,width:wn?wsum/wn:0,sure:tries?hits/tries:0,corners:pts.length}}
function spDilate(M,W,H,r){const N=W*H,T=new Uint8Array(N),D=new Uint8Array(N);
  for(let y=0;y<H;y++){let c=0;const o=y*W;for(let x=0;x<W+r;x++){if(x<W&&M[o+x])c++;if(x-2*r-1>=0&&M[o+x-2*r-1])c--;const X=x-r;if(X>=0&&X<W&&c>0)T[o+X]=1}}
  for(let x=0;x<W;x++){let c=0;for(let y=0;y<H+r;y++){if(y<H&&T[y*W+x])c++;if(y-2*r-1>=0&&T[(y-2*r-1)*W+x])c--;const Y=y-r;if(Y>=0&&Y<H&&c>0)D[Y*W+x]=1}}
  /* round off the square: a corner pixel further than r from every line pixel is dropped only in the diagonal reach, which the side fit ignores anyway */
  return D}
/* the region's edge as an ordered ring of pixels (Moore neighbour tracing) */
function spTrace(R,W,H,s){const dx=[1,1,0,-1,-1,-1,0,1],dy=[0,1,1,1,0,-1,-1,-1],inR=(x,y)=>x>=0&&y>=0&&x<W&&y<H&&R[y*W+x]===1,dirOf=(ax,ay)=>{for(let k=0;k<8;k++)if(dx[k]===ax&&dy[k]===ay)return k;return 4};
  let x=s%W,y=(s/W)|0,bd=4;const sx=x,sy=y,out=[[x,y]];let guard=W*H*2;
  while(guard-->0){let found=false;for(let i=1;i<=8;i++){const k=(bd+i)%8,nx=x+dx[k],ny=y+dy[k];if(inR(nx,ny)){const pk=(bd+i-1)%8,px=x+dx[pk],py=y+dy[pk];x=nx;y=ny;bd=dirOf(px-x,py-y);found=true;break}}
    if(!found)break;if(x===sx&&y===sy)break;out.push([x,y])}
  return out}
/* Douglas-Peucker on a closed ring: indices of the corners kept */
function spDPc(C,eps){const n=C.length,cx=C.reduce((s,p)=>s+p[0],0)/n,cy=C.reduce((s,p)=>s+p[1],0)/n;let i0=0,dm=-1;C.forEach((p,i)=>{const d=Math.hypot(p[0]-cx,p[1]-cy);if(d>dm){dm=d;i0=i}});
  let i1=i0;dm=-1;C.forEach((p,i)=>{const d=Math.hypot(p[0]-C[i0][0],p[1]-C[i0][1]);if(d>dm){dm=d;i1=i}});
  const keep=new Set([i0,i1]),go=(a,b)=>{/* a to b going forward round the ring */const A=C[a],B=C[b],L=Math.hypot(B[0]-A[0],B[1]-A[1])||1;let far=-1,fi=-1;for(let i=(a+1)%n;i!==b;i=(i+1)%n){const p=C[i],d=Math.abs((B[0]-A[0])*(A[1]-p[1])-(A[0]-p[0])*(B[1]-A[1]))/L;if(d>far){far=d;fi=i}}if(far>eps){keep.add(fi);go(a,fi);go(fi,b)}};
  go(i0,i1);go(i1,i0);return[...keep].sort((a,b)=>a-b)}
/* corners that barely turn, or sit closer together than the gap closing could explain, are not corners */
function spMerge(C,idx,gap){let ch=true;while(ch&&idx.length>3){ch=false;const n=idx.length;for(let k=0;k<n;k++){const a=C[idx[(k+n-1)%n]],b=C[idx[k]],c=C[idx[(k+1)%n]],v1=[b[0]-a[0],b[1]-a[1]],v2=[c[0]-b[0],c[1]-b[1]],l1=Math.hypot(...v1),l2=Math.hypot(...v2);
    const turn=Math.acos(Math.max(-1,Math.min(1,(v1[0]*v2[0]+v1[1]*v2[1])/((l1*l2)||1))))*180/Math.PI;if(turn<8){idx.splice(k,1);ch=true;break}}}return idx}
/* straight line through points (total least squares) */
function spFit(P){const n=P.length;if(n<2)return null;let mx=0,my=0;P.forEach(p=>{mx+=p[0];my+=p[1]});mx/=n;my/=n;let sxx=0,syy=0,sxy=0;P.forEach(p=>{const a=p[0]-mx,b=p[1]-my;sxx+=a*a;syy+=b*b;sxy+=a*b});
  const th=0.5*Math.atan2(2*sxy,sxx-syy);return{x:mx,y:my,ux:Math.cos(th),uy:Math.sin(th)}}
/* a picture's pixels at up to 2400 px on its long side; the outline found comes back in the picture's own pixels */
const SP_LINE_MAX=20,SP_AREA_MIN=0.02;
async function spFindURL(src){const im=await loadImg(src),w=im.naturalWidth,h=im.naturalHeight;if(!w||!h)return null;const k=Math.min(1,2400/Math.max(w,h)),cv=document.createElement('canvas');cv.width=Math.max(1,Math.round(w*k));cv.height=Math.max(1,Math.round(h*k));
  const cx=cv.getContext('2d',{willReadFrequently:true});cx.fillStyle='#fff';cx.fillRect(0,0,cv.width,cv.height);cx.drawImage(im,0,0,cv.width,cv.height);let r=null;try{const id=cx.getImageData(0,0,cv.width,cv.height);r=spFind(id);/* a photograph is no site plan (15 Dec 2026: a painted shophouse front asked "Is this a site plan?"): a plot is drawn as a thin line round a sizeable
     area. Measured: maps 6 to 8 px of line per px of outline, enclosing about a tenth of the picture; the photos that tripped it 33 and 437, enclosing under 3%.
     Flat colour is no test, as a satellite view is a photograph too */if(r){let per=0;for(let i=0;i<r.pts.length;i++){const p=r.pts[i],q=r.pts[(i+1)%r.pts.length];per+=Math.hypot(q[0]-p[0],q[1]-p[1])}if(!(per>0&&r.px/per<=SP_LINE_MAX&&r.area>=SP_AREA_MIN*id.width*id.height))r=null}}catch(e){console.error(e)}
  if(r){r.pts=r.pts.map(p=>[p[0]/k,p[1]/k]);r.area/=k*k;r.width/=k}return{w,h,find:r}}
const spHueName=h=>h==null?'coloured':h<15||h>=340?'red':h<45?'orange':h<70?'yellow':h<165?'green':h<255?'blue':h<290?'purple':'pink';
const SP={};
function spModal(id,label){let m=$('#'+id);if(!m){m=document.createElement('div');m.id=id;m.className='keys-modal';m.hidden=true;m.setAttribute('data-keep','');m.setAttribute('role','dialog');m.setAttribute('aria-modal','true');m.setAttribute('aria-label',label);document.body.appendChild(m)}return m}
const spPolySVG=(pts,cls)=>`<polygon class="${cls}" points="${pts.map(p=>p[0].toFixed(1)+','+p[1].toFixed(1)).join(' ')}"/>`;
/* "Is this a site plan?": asked whenever a picture brought in has a closed outline in one strong colour */
function spAsk(img,find,noLabel){return new Promise(res=>{const m=spModal('sp-ask','Is this a site plan?');
  m.innerHTML=`<div class="keys-card" style="height:auto;max-width:480px"><div class="keys-head"><h3>Is this a site plan?</h3></div><div style="padding:12px 14px"><svg viewBox="0 0 ${img.w} ${img.h}" style="width:100%;max-height:34vh;background:#ddd;border-radius:var(--r-m)" preserveAspectRatio="xMidYMid meet"><image href="${img.src}" width="${img.w}" height="${img.h}"/>${spPolySVG(find.pts,'sp-poly')}</svg>
  <p style="margin:10px 0 4px">This picture has a closed ${spHueName(find.hue)} outline, like a plot marked on a map.</p><p class="muted">A site plan goes under the plan as a map at the scale you give, and its outline becomes the site boundary. A floor plan is traced into walls and rooms instead.</p>
  <div class="row" style="margin-top:10px"><button class="btn sm primary" type="button" data-spa="yes">Yes, a site plan</button><button class="btn sm" type="button" data-spa="no">${noLabel||'No, a floor plan'}</button></div></div></div>`;
  m.hidden=false;const done=v=>{m.hidden=true;m.onclick=null;m.onkeydown=null;res(v)};m.onclick=e=>{const b=e.target.closest('[data-spa]');if(b)done(b.dataset.spa==='yes')};m.onkeydown=e=>{if(e.key==='Escape'){e.stopPropagation();done(false)}};setTimeout(()=>{const b=m.querySelector('[data-spa=yes]');if(b)b.focus()},0)})}
/* the site dialog: the outline over the map with corners to drag, the scale, north and the setback. Nothing is built until Place site */
function spOpen(o){Object.assign(SP,{src:o.src,w:o.w,h:o.h,name:o.name||'Site plan',pts:o.find?o.find.pts.map(p=>p.slice()):[],find:o.find||null,mode:o.find?'edit':'draw',ms:[],msLen:'',area:'',
    scale:o.mpp?{mpp:o.mpp,how:'the underlay\'s own calibration'}:null,north:num(S.north,0),northFrom:'',setback:'',note:'',busy:false,onPlace:o.onPlace||null,onNot:o.onNot||null,onCancel:o.onCancel||null});
  const m=spModal('sp-modal','Site plan');m.innerHTML=`<div class="keys-card"><div class="keys-head"><h3 id="sp-h">Site plan · ${esc(SP.name)}</h3><span style="flex:1"></span><button class="btn icon ghost sm" type="button" data-sp="x" aria-label="Close">✕</button></div><div class="sp-body"><div class="sp-stage" id="sp-stage"></div><div class="sp-side" id="sp-side"></div></div></div>`;
  m.hidden=false;spWire(m);spDraw();spSide();if(!SP.pts.length)SP.note='No outline was found on the picture. Click its corners in order on the map, or ask the AI to find it.';spSide();setTimeout(()=>{const b=m.querySelector('[data-sp=place]')||m.querySelector('button');try{(m.querySelector('.sp-side button')||b).focus({preventScroll:true})}catch(e){}},0)}
function spClose(){const m=$('#sp-modal');if(m)m.hidden=true}
function spStageScale(){const s=$('#sp-stage svg');if(!s)return 1;const c=s.getScreenCTM();return c?Math.abs(c.a)||1:1}
function spDraw(){const st=$('#sp-stage');if(!st)return;if(!st.firstChild){st.innerHTML=`<svg viewBox="0 0 ${SP.w} ${SP.h}" preserveAspectRatio="xMidYMid meet" aria-label="The map with the outline found on it"><image href="${SP.src}" width="${SP.w}" height="${SP.h}"/><g id="sp-g"></g></svg>`}
  st.classList.toggle('measure',SP.mode==='measure'||SP.mode==='draw');const k=spStageScale(),r=(html_touch()?12:7)/k,P=SP.pts,n=P.length;let g='';
  if(n>=2)g+=n>=3?spPolySVG(P,'sp-poly'):`<polyline class="sp-poly" points="${P.map(p=>p.join(',')).join(' ')}"/>`;
  if(n>=3&&SP.mode==='edit')g+=P.map((p,i)=>{const q=P[(i+1)%n];return`<line class="sp-edge" data-e="${i}" x1="${p[0]}" y1="${p[1]}" x2="${q[0]}" y2="${q[1]}"/>`}).join('');
  g+=P.map((p,i)=>`<circle class="sp-h" data-k="${i}" cx="${p[0]}" cy="${p[1]}" r="${r}"/><text class="sp-lab" x="${p[0]+r*1.3}" y="${p[1]-r*1.3}" font-size="${13/k}">${spLetter(i)}</text>`).join('');
  if(SP.ms.length){const a=SP.ms[0],b=SP.ms[1]||a;g+=`<line class="sp-ms" x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}"/>`+SP.ms.map(p=>`<circle class="sp-msp" cx="${p[0]}" cy="${p[1]}" r="${4/k}"/>`).join('')}
  $('#sp-g').innerHTML=g}
const html_touch=()=>document.documentElement.classList.contains('touch')||matchMedia('(pointer:coarse)').matches;
const spLetter=i=>i<26?String.fromCharCode(65+i):'P'+(i+1);
function spSideLens(){const P=SP.pts,n=P.length,mm=SP.scale?SP.scale.mpp:0;return P.map((p,i)=>{const q=P[(i+1)%n];const L=Math.hypot(q[0]-p[0],q[1]-p[1]);return{lab:spLetter(i)+'–'+spLetter((i+1)%n),px:L,m:mm?L*mm/1000:0}})}
const spAreaPx=()=>SP.pts.length>=3?Math.abs(polyArea(SP.pts)):0;
function spAICan(){try{const c=aiCfg();if(aiIsP(c))return'Copy and paste mode cannot read pictures here';if(!aiModel(c))return'Connect the AI assistant first';if(aiIsC(c)&&aiCNeed(c))return aiCNeed(c);return whoHolds()}catch(e){return'Connect the AI assistant first'}}
function spSide(){const el=$('#sp-side');if(!el)return;const n=SP.pts.length,mm=SP.scale&&SP.scale.mpp,A=spAreaPx(),ai=spAICan(),f1=v=>v.toLocaleString('en-SG',{maximumFractionDigits:1}),knot=n>=3&&SP.mode!=='draw'&&plotKnot(SP.pts),ready=n>=3&&!!mm&&!knot;
  const L=n>=3?spSideLens():[];const bb=n?bboxPts(SP.pts):null;
  el.innerHTML=`${SP.note?`<div class="sp-note" role="status">${esc(SP.note)}</div>`:''}
  <div class="sec">Outline</div>${n>=3?`<p class="muted">${SP.find&&SP.mode!=='draw'?`Found ${SP.find.corners} corners on the ${spHueName(SP.find.hue)} line. `:''}${SP.mode==='draw'?'Click the plot\'s corners in order; click the first one, or press Done, to close it.':'Drag a corner to move it. Double-click a side to add a corner; double-click a corner to remove it.'}</p>`:`<p class="muted">Click the plot's corners in order on the map.</p>`}${knot?`<p class="sp-need" role="alert">${PLOT_KNOT}</p>`:''}
  <div class="row">${SP.mode==='draw'?`<button class="btn sm${n>=3?' primary':''}" type="button" data-sp="drawdone"${n>=3?'':' disabled'}>Done</button>`:''}<button class="btn sm" type="button" data-sp="redraw">${n?'Redraw by hand':'Draw by hand'}</button><button class="btn sm" type="button" data-sp="aioutline"${ai||SP.busy?' disabled':''} title="${esc(ai||'The AI looks at the picture and marks the plot\'s corners')}">Ask the AI to find it</button></div>${ai?`<p class="muted">The two AI buttons here are off. ${esc(ai)}${/[.]$/.test(ai)?'':'.'}</p>`:''}
  <div class="sec">Scale</div>${mm?`<p class="sp-ok">Scale set: 1 m is ${f1(1000/mm)} px on the map (${esc(SP.scale.how)}).</p>`:`<p class="sp-need">Scale not set. A map has no scale until you give one: StoreyBook never guesses it.</p>`}
  <div class="row"><button class="btn sm" type="button" data-sp="aibar"${ai||SP.busy?' disabled':''} title="${esc(ai||'The AI reads the scale bar and north arrow on the map; you check the value')}">${SP.busy?'Reading the map…':'Read the scale bar (AI)'}</button><button class="btn sm${SP.mode==='measure'?' on':''}" type="button" data-sp="measure" aria-pressed="${SP.mode==='measure'}">Measure on the map</button></div>
  ${SP.mode==='measure'?`<p class="muted">${SP.ms.length<2?`Click ${SP.ms.length?'the second':'the first'} point: the two ends of the scale bar, or two corners of a side you know (points snap to the corners).`:'Type the real length between the two points.'}</p>${SP.ms.length===2?`<div class="fld"><label>Length (m)<input type="number" id="sp-len" min="0" step="any" inputmode="decimal" value="${esc(SP.msLen)}" placeholder="e.g. 120"></label><label>&nbsp;<button class="btn sm primary" type="button" data-sp="setlen">Set scale</button></label></div><p class="muted">The line on the map reads ${f1(Math.hypot(SP.ms[1][0]-SP.ms[0][0],SP.ms[1][1]-SP.ms[0][1]))} px.</p>`:''}`:''}
  <div class="fld"><label>Or the plot area (m²)<input type="number" id="sp-area" min="0" step="any" inputmode="decimal" value="${esc(SP.area)}" placeholder="e.g. 9600"${n>=3?'':' disabled'}></label><label>&nbsp;<button class="btn sm" type="button" data-sp="setarea"${n>=3?'':' disabled'}>Set from area</button></label></div>
  ${ready?`<div class="sec">Plot</div><p><b>${f1(A*mm*mm/1e6)} m²</b> · ${f1((bb.x1-bb.x0)*mm/1000)} × ${f1((bb.y1-bb.y0)*mm/1000)} m · ${n} sides</p><div class="sp-sides">${L.map(s=>`<span class="muted">${s.lab}</span><span>${f1(s.m)} m</span>`).join('')}</div>`:''}
  <div class="sec">North</div><div class="fld"><label>North, degrees clockwise from up<input type="number" id="sp-north" step="1" value="${SP.north}"></label><span></span></div><p class="muted">${SP.northFrom?esc(SP.northFrom):'Map north is taken as straight up unless you change it.'}</p>
  <div class="sec">Setback</div><div class="fld"><label>Setback from the boundary (m)<input type="number" id="sp-sb" min="0" step="0.5" inputmode="decimal" value="${esc(SP.setback)}" placeholder="not set"></label><span></span></div><p class="muted">Optional. StoreyBook never picks a setback: type the one that applies to this site. Blank means not set.</p>
  <div class="row" style="margin-top:14px"><button class="btn primary" type="button" data-sp="place"${ready?'':' disabled'}>Place site</button><button class="btn" type="button" data-sp="not">Not a site plan</button><button class="btn ghost" type="button" data-sp="x">Cancel</button></div>${ready?'':`<p class="muted" style="margin-top:6px">${n<3?'Mark the outline first.':knot?'Untangle the outline first.':'Set the scale first.'}</p>`}`}
/* pointer work on the map: drag corners, add and remove them, measure, draw by hand */
function spWire(m){const st=$('#sp-stage');let drag=null;const toImg=e=>{const s=st.querySelector('svg'),p=new DOMPoint(e.clientX,e.clientY).matrixTransform(s.getScreenCTM().inverse());return[Math.max(0,Math.min(SP.w,p.x)),Math.max(0,Math.min(SP.h,p.y))]};
  const snap=p=>{const k=spStageScale(),lim=14/k;let b=null,bd=lim;SP.pts.forEach(q=>{const d=Math.hypot(q[0]-p[0],q[1]-p[1]);if(d<bd){bd=d;b=q}});return b?b.slice():p};
  st.addEventListener('pointerdown',e=>{if(e.button>0)return;const h=e.target.closest('[data-k]');const p=toImg(e);
    if(SP.mode==='measure'){if(SP.ms.length>=2)SP.ms=[];SP.ms.push(snap(p));spDraw();spSide();if(SP.ms.length===2)setTimeout(()=>{const i=$('#sp-len');if(i)i.focus()},0);return}
    if(SP.mode==='draw'){if(h&&+h.dataset.k===0&&SP.pts.length>=3){SP.mode='edit';SP.note='';spDraw();spSide();return}SP.pts.push(p);spDraw();spSide();return}
    if(h){drag={k:+h.dataset.k,id:e.pointerId};try{st.setPointerCapture(e.pointerId)}catch(x){}e.preventDefault()}});
  st.addEventListener('pointermove',e=>{if(!drag||e.pointerId!==drag.id)return;SP.pts[drag.k]=toImg(e);spDraw()});
  const up=e=>{if(!drag)return;drag=null;spSide()};st.addEventListener('pointerup',up);st.addEventListener('pointercancel',up);
  st.addEventListener('dblclick',e=>{if(SP.mode!=='edit')return;const h=e.target.closest('[data-k]'),ed=e.target.closest('[data-e]');if(h&&SP.pts.length>3){SP.pts.splice(+h.dataset.k,1)}else if(ed){SP.pts.splice(+ed.dataset.e+1,0,toImg(e))}else return;spDraw();spSide()});
  new ResizeObserver(()=>spDraw()).observe(st);
  m.onclick=e=>{const b=e.target.closest('[data-sp]');if(!b||b.disabled)return;const a=b.dataset.sp;
    if(a==='x'){spClose();if(SP.onCancel)SP.onCancel();return}
    if(a==='not'){spClose();if(SP.onNot)SP.onNot();return}
    if(a==='redraw'){SP.pts=[];SP.mode='draw';SP.ms=[];SP.note='';spDraw();spSide();return}
    if(a==='drawdone'){SP.mode='edit';spDraw();spSide();return}
    if(a==='measure'){SP.mode=SP.mode==='measure'?'edit':'measure';if(SP.mode!=='measure')SP.ms=[];spDraw();spSide();return}
    if(a==='setlen'){const v=num(($('#sp-len')||{}).value,0);SP.msLen=String(v||'');if(SP.ms.length<2)return;const px=Math.hypot(SP.ms[1][0]-SP.ms[0][0],SP.ms[1][1]-SP.ms[0][1]);if(!(v>0)||px<2){toast('Type the real length in metres');return}
      SP.scale={mpp:v*1000/px,how:`${v} m ${SP.barRead?'on the scale bar, read by the AI and confirmed by you':'measured on the map by you'}`};SP.mode='edit';SP.ms=[];SP.barRead=false;SP.note='';spDraw();spSide();return}
    if(a==='setarea'){const v=num(($('#sp-area')||{}).value,0);SP.area=String(v||'');if(plotKnot(SP.pts)){toast(PLOT_KNOT);return}const A=spAreaPx();if(!(v>0)||A<1){toast('Type the plot area in m²');return}SP.scale={mpp:Math.sqrt(v*1e6/A),how:`plot area ${v.toLocaleString('en-SG')} m², typed by you`};SP.note='';spSide();return}
    if(a==='aibar')return spAIRead(false);if(a==='aioutline')return spAIRead(true);
    if(a==='place'){const res=spPlace();if(res){spClose();if(SP.onPlace)SP.onPlace(res)}}};
  m.oninput=e=>{const t=e.target;if(t.id==='sp-north')SP.north=num(t.value,0);else if(t.id==='sp-sb')SP.setback=t.value;else if(t.id==='sp-len')SP.msLen=t.value;else if(t.id==='sp-area')SP.area=t.value};
  m.onkeydown=e=>{if(e.key==='Escape'){e.stopPropagation();if(SP.mode==='measure'&&SP.ms.length){SP.ms=[];spDraw();spSide();return}spClose();if(SP.onCancel)SP.onCancel()}
    else if(e.key==='Enter'&&e.target.id==='sp-len'){e.preventDefault();const b=m.querySelector('[data-sp=setlen]');if(b)b.click()}else if(e.key==='Enter'&&e.target.id==='sp-area'){e.preventDefault();m.querySelector('[data-sp=setarea]').click()}}}
/* the AI looks at the map: the scale bar (its value is shown for the user to confirm), the north arrow, and, only when asked, the plot's corners */
const SP_SCHEMA={type:'object',properties:{reply:{type:'string'},scale_bar:{type:'object',properties:{found:{type:'boolean'},label:{type:'string'},metres:{type:['number','null']},ends:{type:'array',items:{type:'number'}}}},north_deg:{type:['number','null']},outline:{type:'array',items:{type:'array',items:{type:'number'}}}},required:['reply','scale_bar']};
const spAISys=withOutline=>`You read a map or site plan picture. You do not design anything: you report what is on it.
Reply with one JSON object and no other text:
{"reply":"one sentence on what the picture shows","scale_bar":{"found":true,"label":"as written, e.g. 50 m","metres":50,"ends":[x0,y0,x1,y1]},"north_deg":null${withOutline?',"outline":[[x,y],...]':''}}
Coordinates are whole numbers from 0 to 1000: x is the fraction of the picture's width from its left edge, y the fraction of its height from its top edge.
scale_bar: the graphic scale bar, a short line or bar with a distance written beside it. ends are the two ends of the bar itself. metres is the distance the whole bar stands for, in metres. If the picture has no scale bar, found is false and metres null. Never work a scale out from building sizes, road widths or anything else.
north_deg: if the picture has a north arrow, its direction in degrees clockwise from straight up; otherwise null. Never guess it.${withOutline?'\noutline: the corners, in order round the plot, of the site outlined in a strong colour (usually red). Only the corners: no points along straight sides.':''}`;
async function spAIRead(withOutline){if(SP.busy)return;whoSettled();const why=spAICan();if(why){toast(why);return}SP.busy=true;SP.note=withOutline?'The AI is looking for the plot outline…':'The AI is reading the scale bar…';spSide();
  try{const img=(await aiImgScale(SP.src,1600)).split(',')[1];const out=await aiChat([{role:'system',content:spAISys(withOutline)},{role:'user',content:withOutline?'Find the plot outlined in colour, and read the scale bar and north arrow if there are any.':'Read the scale bar and the north arrow, if there are any.',images:[img]}],null,SP_SCHEMA);
    const j=aiParse(out),X=v=>Math.max(0,Math.min(1000,+v||0))/1000*SP.w,Y=v=>Math.max(0,Math.min(1000,+v||0))/1000*SP.h,notes=[];
    if(withOutline&&Array.isArray(j.outline)){const P=j.outline.filter(p=>Array.isArray(p)&&p.length>=2).map(p=>[X(p[0]),Y(p[1])]);if(P.length>=3){SP.pts=P;SP.mode='edit';notes.push(`The AI marked ${P.length} corners: check them against the line on the map and drag any that are off.`)}else notes.push('The AI could not find the outline. Click its corners on the map.')}
    const sb=j.scale_bar||{};if(sb.found&&+sb.metres>0&&Array.isArray(sb.ends)&&sb.ends.length>=4){let a=[X(sb.ends[0]),Y(sb.ends[1])],b=[X(sb.ends[2]),Y(sb.ends[3])];try{const r=await spRefineBar(a,b);if(r){a=r[0];b=r[1]}}catch(e){}
      SP.ms=[a,b];SP.msLen=String(+sb.metres);SP.mode='measure';SP.barRead=true;notes.push(`The AI read the scale bar as ${sb.label?`"${String(sb.label).slice(0,30)}"`:sb.metres+' m'}. Check the orange line spans the bar and the length is right, then press Set scale.`)}
    else if(!withOutline||!sb.found)notes.push('The AI found no scale bar on the map. Measure a side you know, or type the plot area.');
    if(j.north_deg!=null&&isFinite(+j.north_deg)){SP.north=((Math.round(+j.north_deg)%360)+360)%360;SP.northFrom=`Read from the map's north arrow by the AI (${SP.north}°). Change it if it is wrong.`}
    SP.note=notes.join(' ')}
  catch(e){SP.note='The AI could not read the map: '+aiErrText(e)}finally{SP.busy=false;spDraw();spSide()}}
/* the AI places the bar's ends roughly; the dark bar itself, near there, gives them exactly */
async function spRefineBar(a,b){const im=await loadImg(SP.src),k=Math.min(1,4000/Math.max(SP.w,SP.h)),W=Math.round(SP.w*k),H=Math.round(SP.h*k),cv=document.createElement('canvas');cv.width=W;cv.height=H;const cx=cv.getContext('2d',{willReadFrequently:true});cx.drawImage(im,0,0,W,H);
  const x0=Math.max(0,Math.round(Math.min(a[0],b[0])*k-40)),x1=Math.min(W-1,Math.round(Math.max(a[0],b[0])*k+40)),y0=Math.max(0,Math.round(Math.min(a[1],b[1])*k-14)),y1=Math.min(H-1,Math.round(Math.max(a[1],b[1])*k+14));if(x1-x0<8||y1-y0<2)return null;
  const d=cx.getImageData(x0,y0,x1-x0+1,y1-y0+1).data,w=x1-x0+1;let best=null;
  for(let y=0;y<=y1-y0;y++){let run=0,st=0;for(let x=0;x<=w;x++){const i=(y*w+x)*4,dark=x<w&&(d[i]+d[i+1]+d[i+2])/3<110&&Math.max(d[i],d[i+1],d[i+2])-Math.min(d[i],d[i+1],d[i+2])<60;if(dark){if(!run)st=x;run++}else{if(run&&(!best||run>best.n))best={n:run,y,x:st};run=0}}}
  const want=Math.abs(b[0]-a[0])*k;if(!best||best.n<want*0.6||best.n>want*1.6)return null;const yy=(best.y+y0)/k;return[[(best.x+x0)/k,yy],[(best.x+x0+best.n-1)/k,yy]]}
/* Place site: the map goes under the plan at the scale given, the outline becomes the site boundary on the ground floor, north is set */
function spPlace(){const mpp=SP.scale&&SP.scale.mpp,PP=SP.pts;if(!mpp||PP.length<3)return null;if(plotKnot(PP)){toast(PLOT_KNOT);return null}const sb=num(SP.setback,0);
  const b0=bboxPts(PP);let ox=-b0.x0*mpp,oy=-b0.y0*mpp;
  /* a plan that already has a building: the site is centred on it, so the building starts inside the plot */
  {const own=[];S.objs.forEach(o=>{if(isSite(o))return;if(o.pts&&(o.t==='room'||o.t==='wall'))own.push(...o.pts)});if(own.length){const b=bboxPts(own),c=bboxPts(PP.map(p=>[p[0]*mpp+ox,p[1]*mpp+oy]));ox+=(b.x0+b.x1)/2-(c.x0+c.x1)/2;oy+=(b.y0+b.y1)/2-(c.y0+c.y1)/2}}
  ox=Math.round(ox);oy=Math.round(oy);const pts=PP.map(p=>[Math.round(p[0]*mpp+ox),Math.round(p[1]*mpp+oy)]);
  checkpoint();const id=uid();underCache[id]=SP.src;S.underlay={uid:id,src:SP.src,w:SP.w,h:SP.h,name:SP.name,page:0,sc:0,mpp,x:ox,y:oy,op:0.6,visible:true,calibrated:true,site:true};
  S.objs=S.objs.filter(o=>!isBnd(o));if(S.bld)S.bld.cores=(S.bld.cores||[]).filter(o=>!isBnd(o));
  const o={id:uid(),t:'wall',site:'boundary',closed:true,pts,th:300,gid:null};if(sb>0)o.setback=Math.round(sb*1000);S.objs.push(o);
  let gnd=true;try{if(S.bld&&!roofMode){gnd=S.bld.levels.indexOf(bldLevel(S))===groundI(S.bld);if(!gnd){syncFloorOut(S);syncFloorIn(S)}}}catch(e){}
  setNorth(SP.north,{quiet:true});if(!LY('site')){P.layers.site=true;try{savePrefs()}catch(e){}}
  clashDirty=true;markDirty();syncUnder();sel=new Set(gnd?[o.id]:[]);render();fit();renderInspector();if(gnd)showTab('sel');if(is3D)build3D();
  toast(`Site placed: ${sqm(spArea(o))} m²${o.setback?`, setback ${fmt(o.setback)} mm`:', setback not set'}.${gnd?'':' The site boundary is kept with the ground floor.'}`);return o}
/* a picture brought in: ask if it is a site plan when it has a closed coloured outline. Resolves true when the site dialog took it */
async function spMaybeSite(src,w,h,name,onNot){let r=null;try{r=await spFindURL(src)}catch(e){}if(!r||!r.find)return false;
  if(!await spAsk({src,w:r.w,h:r.h},r.find))return false;spOpen({src,w:r.w,h:r.h,name,find:r.find,onNot});return true}
/* the plain route: a site plan loaded on its own (Underlay panel), or the underlay already in the plan */
const spFileIn=(()=>{const i=document.createElement('input');i.type='file';i.accept='image/png,image/jpeg,image/webp,image/gif,image/bmp,.png,.jpg,.jpeg,.webp';i.hidden=true;document.body.appendChild(i);
  i.addEventListener('change',async()=>{const f=i.files[0];i.value='';if(!f)return;try{const src=await new Promise((res,rej)=>{const r=new FileReader();r.onload=()=>res(r.result);r.onerror=rej;r.readAsDataURL(f)});const r=await spFindURL(src);if(!r)throw new Error('the image has no size');
    spOpen({src,w:r.w,h:r.h,name:f.name,find:r.find,onNot:()=>setUnder(src,r.w,r.h,f.name||'Image',0,0)})}catch(e){toast(e&&e.message==='image failed'?'That picture is damaged or empty, so it cannot be shown. Open it in another program and save it again as PNG or JPEG.':'Could not read that picture: '+(e.message||e))}});return i})();
async function spFromUnderlay(){const u=S.underlay;if(!u||!u.src)return;let r=null;try{r=await spFindURL(u.src)}catch(e){}if(!r){toast('Could not read the underlay picture');return}
  spOpen({src:u.src,w:u.w||r.w,h:u.h||r.h,name:u.name,find:r.find,mpp:u.calibrated?u.mpp*(u.w&&r.w?u.w/r.w:1):0})}
$('#p-und').addEventListener('click',e=>{const b=e.target.closest('[data-u]');if(!b)return;if(b.dataset.u==='site')spFileIn.click();else if(b.dataset.u==='sitefind')spFromUnderlay()});
/* the AI panel: an attached picture with a plot outline is a site, not a floor plan to trace */
async function spAttachCheck(o,file){try{if(!o||o.kind!=='drawing')return;const src=/^image\//.test(file.type||'')||/\.(png|jpe?g|webp|gif|bmp)$/i.test(file.name||'')?await new Promise((res,rej)=>{const r=new FileReader();r.onload=()=>res(r.result);r.onerror=rej;r.readAsDataURL(file)}):o.hires;if(!src)return;
  const r=await spFindURL(src);if(!r||!r.find)return;o.spFound=true;aiState('');if(!await spAsk({src,w:r.w,h:r.h},r.find,'No, use it as a drawing')){o.notSite=true;return}
  o.kind='site';o.sp={src,w:r.w,h:r.h,find:r.find};aiFilesUI();spOpenFile(o)}catch(e){console.error(e)}}
function spOpenFile(o,then){const s=o.sp;if(!s)return;spOpen({src:s.src,w:s.w,h:s.h,name:o.name,find:s.find,onPlace:()=>{o.placed=true;aiFilesUI();if(then)then()},onNot:()=>{o.kind='drawing';o.notSite=true;aiFilesUI()}})}
/* what the AI is told about attached site plans */
const AI_SITE_WORDS=/\b(?:red|blue|green|orange|yellow|purple|pink|coloured|colored|outlined?|marked)\s+(?:plot|site|land|boundary|line|outline|lot|parcel|area)\b|\b(?:plot|parcel|lot)\s+of\s+land\b|\bsite\s+(?:boundary|outline|plan)\b|\bbounded\s+by\b|\b(?:inside|within|on)\s+(?:the|this)\s+(?:plot|site|lot|parcel)\b|\bmap\b/i;
function spAINote(sites){const B=siteBnd();if(!sites.length&&!B)return'';return`\n\n${sites.length?`Attached picture${sites.length>1?'s':''} ${sites.map(f=>`"${f.name}"`).join(', ')}: a site plan (a map), not a floor plan. Never call import_drawing for it and do not trace it. `:''}${B?`The plot outline is already in the plan as the site boundary (site in the plan, in mm, from the map at the scale the user confirmed): do not re-measure the map or redraw the boundary. Use the map to see the roads round the plot, and in your reply say which side of the plot faces the main road.`:''}`}
/* in 3D the boundary is a flat line on the ground, and the setback a dashed one: seg(length, width, x, z, turn) lays one strip */
function spBnd3D(o,seg){const run=(P,w,dash)=>{for(let i=0;i<P.length;i++){const a=P[i],b=P[(i+1)%P.length],L=Math.hypot(b[0]-a[0],b[1]-a[1]);if(L<1)continue;const ux=(b[0]-a[0])/L,uy=(b[1]-a[1])/L,ry=-Math.atan2(uy,ux);
    if(!dash){seg(L+w,w,(a[0]+b[0])/2,(a[1]+b[1])/2,ry);continue}for(let t=0;t<L;t+=dash*1.75){const l=Math.min(dash,L-t);seg(l,w,a[0]+ux*(t+l/2),a[1]+uy*(t+l/2),ry)}}};
  if(o.pts&&o.pts.length>=3){run(o.pts,350,0);const sb=spSetback(o);if(sb)run(sb,160,2000)}}
/* which attached pictures are site plans, which are drawings to import or trace, and whether the request is a look-alike of a real building */
function aiRoute(q,files){const sites=files.filter(f=>f.kind==='site'||(f.kind==='drawing'&&!f.notSite&&AI_SITE_WORDS.test(q)&&(f.images||[]).length)),qRef=sites.length?String(q||'').replace(/\b(site plan|map)\b/gi,''):String(q||''),drs=files.filter(f=>f.kind==='drawing'&&!sites.includes(f)&&(f.images||[]).length),ref=AI_REF_WORDS.test(qRef);
  return{sites,qRef,drs,ref,importNow:!!drs.length&&AI_IMPORT_WORDS.test(q)&&!ref}}
