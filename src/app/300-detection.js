/* ================= wall and room detection =================
   Runs entirely in the browser on the underlay image.
   1. Ink mask: Otsu threshold on luminance.
   2. Long straight runs across rows (horizontal walls) and down columns (vertical walls), stacked into bands.
   3. Bands as thick as a wall are solid-fill walls. Thin bands are lines: two parallel lines a wall-thickness apart make a double-line wall.
   4. Touching bands merge, ends snap to the centreline of the wall they meet.
   5. Rooms: walls are rasterised, door openings bridged, the outside flood-filled, and each enclosed space traced to a polygon. */
function otsu(lum,n){const h=new Array(256).fill(0);for(let i=0;i<n;i++)h[lum[i]]++;let sum=0;for(let i=0;i<256;i++)sum+=i*h[i];let sB=0,wB=0,best=-1,thr=128;for(let t=0;t<256;t++){wB+=h[t];if(!wB)continue;const wF=n-wB;if(!wF)break;sB+=t*h[t];const mB=sB/wB,mF=(sum-sB)/wF,v=wB*wF*(mB-mF)*(mB-mF);if(v>best){best=v;thr=t}}return thr}
function findBands(bin,W,H,minLen,horiz){
  const N=horiz?H:W,M=horiz?W:H;let active=[];const done=[];const line=new Uint8Array(M);
  for(let i=0;i<N;i++){
    if(horiz)line.set(bin.subarray(i*W,i*W+W));else for(let j=0;j<H;j++)line[j]=bin[j*W+i];
    const runs=[];let j=0;while(j<M){if(line[j]){let k=j;while(k<M&&line[k])k++;if(k-j>=minLen)runs.push([j,k-1]);j=k}else j++}
    const next=[];
    runs.forEach(([a,b])=>{let m=null;for(const bd of active){if(bd.used===i)continue;const ov=Math.min(b,bd.b)-Math.max(a,bd.a),la=b-a,lb=bd.b-bd.a;if(ov>=0.6*Math.min(la,lb)&&la<=lb*1.8+4&&lb<=la*1.8+4){m=bd;break}}
      if(m){m.used=i;m.i1=i;m.a=a;m.b=b;m.as.push(a);m.bs.push(b);next.push(m)}else next.push({i0:i,i1:i,a,b,as:[a],bs:[b],used:i})});
    active.forEach(bd=>{if(bd.used!==i)done.push(bd)});active=next;
  }
  done.push(...active);
  const med=arr=>{const s=arr.slice().sort((x,y)=>x-y);return s[s.length>>1]};
  return done.map(bd=>({c:(bd.i0+bd.i1+1)/2,t:bd.i1-bd.i0+1,a0:med(bd.as),a1:med(bd.bs)+1}));
}
function subtractIv(iv,used){let out=[iv];used.forEach(([u0,u1])=>{const n=[];out.forEach(([a,b])=>{if(u1<=a||u0>=b){n.push([a,b]);return}if(u0>a)n.push([a,u0]);if(u1<b)n.push([u1,b])});out=n});return out}
function traceWalls(bin,W,H,ps,D){
  const minT=D.tmin/ps,maxT=D.tmax/ps,minLen=Math.max(6,Math.round(Math.max(450,D.tmax*1.3)/ps)),thinLen=Math.max(5,Math.round(150/ps));
  const walls=[],wins=[],cols=D._cols||[];
  const inkAt=(x,y)=>x>=0&&y>=0&&x<W&&y<H&&bin[y*W+x];
  const allBands=[findBands(bin,W,H,thinLen,true),findBands(bin,W,H,thinLen,false)];
  /* the drawing's own wall weight: walls drawn heavier than the limit (small pictures, estate agents' plans) are
     taken up to a quarter beyond the heaviest common band, so long and short pieces are read alike */
  let maxS=maxT;{const hist=new Map();allBands.forEach(bs=>bs.forEach(b=>{const L=b.a1-b.a0;if(b.t<minT*0.85||b.t>3*maxT||L<2*minLen||L<4*b.t)return;const k=Math.round(b.t);hist.set(k,(hist.get(k)||0)+L)}));
    /* the heavy end of the drawing's walls: the 95th percentile of band thickness, weighted by length */
    const ks=[...hist.keys()].sort((a,b)=>a-b),tot=ks.reduce((a,k)=>a+hist.get(k),0);let acc=0,p90=0;for(const k of ks){acc+=hist.get(k);if(acc>=0.95*tot){p90=k;break}}
    if(p90>0.6*maxT)maxS=Math.max(maxT,Math.min(3*maxT,1.25*p90));if(D._dbg)D._dbg.push(['maxS',[{o:'-',c:maxS,t:p90,a0:maxT,a1:minT,k:JSON.stringify([...hist])}]])}
  [true,false].forEach((horiz,hi)=>{
    const o=horiz?'h':'v';const bands=allBands[hi];const thin=[];
    bands.forEach(b=>{const L=b.a1-b.a0;if(b.t>=minT*0.85&&b.t<=maxS){if(L>=minLen)walls.push({o,c:b.c,t:b.t,a0:b.a0,a1:b.a1,k:'solid'})}else if(b.t<minT*0.85)thin.push(Object.assign(b,{up:[],dn:[]}))});
    /* ink running across the line at a position along it: a wall meeting this line there */
    const junction=(c,a)=>{const ci=Math.round(c),ai=Math.round(a),need=Math.max(6,Math.round(minT*0.6));
      for(const da of [0,-1,1])for(const side of [-1,1]){let run=0,gap=0;for(let d=2;d<=need+4;d++){const q=ci+side*d;if(horiz?inkAt(ai+da,q):inkAt(q,ai+da)){run++;gap=0;if(run>=need)return true}else if(++gap>1)break}}return false};
    /* ink crossing the whole space between two lines, away from the ends: a wall drawn as two faces has none (furniture and door leaves do) */
    /* a line of text reads as two lines (tops and bottoms of the letters) with a lot of ink between: a wall is mostly empty or hatched */
    const dense=(cA,cB,a,b)=>{const i0=Math.round(cA)+2,i1=Math.round(cB)-2,wd=i1-i0+1;if(wd<5)return false;let ink=0,n=0,tall=0,cols=0;
      for(let p=Math.round(a);p<=Math.round(b);p+=2){let k=0;for(let q=i0;q<=i1;q++){n++;if(horiz?inkAt(p,q):inkAt(q,p)){ink++;k++}}cols++;if(k>=0.6*wd)tall++}
      /* a centreline or hatch leaves most of the space empty; letters fill it and stand across it */
      return n>0&&(ink/n>0.45||tall/cols>0.3)};
    const crossed=(cA,cB,a,b)=>{const i0=Math.round(cA)+2,i1=Math.round(cB)-2;if(i1-i0<2)return false;const T=cB-cA,m=Math.max(6,Math.round(T*0.6));const I=(p,q)=>horiz?inkAt(p,q):inkAt(q,p);
      /* window jambs cross the wall too: skip the windows already found on this wall */
      const skip=wins.filter(w=>w.o===o&&Math.abs(w.c-(cA+cB)/2)<=T).map(w=>[w.a0-8,w.a1+8]);
      const full=p=>{for(let q=i0;q<=i1;q++)if(!I(p,q))return false;return true};
      /* a line running straight through both faces (a gridline, a wall met end on) is not furniture */
      const thru=p=>(I(p,i0-6)||I(p,i0-7))&&(I(p,i1+6)||I(p,i1+7));
      let n=0,prev=false;const a0=Math.round(a),b0=Math.round(b);
      for(let p=a0+m;p<b0-m;p++){if(skip.some(([s0,s1])=>p>=s0&&p<=s1)){prev=false;continue}const f=full(p)&&!thru(p);if(f&&!prev)n++;prev=f}
      if(n>=(b-a>3000/ps?3:1))return true;
      /* a box: an edge across at each end, with a line running on past the end (a door leaf beside a fitting, a counter against a face) */
      const A=Math.round(cA),B=Math.round(cB);
      const boxed=(e,dir)=>{let cross=false;for(let d=0;d<=m&&!cross;d++){const p=e+dir*d;if(full(p)&&!thru(p))cross=true}if(!cross)return 0;
        for(let k=3;k<=6;k++){const p=e-dir*k;if(I(p,A)||I(p,B))return 2}return 1};
      const ba=boxed(a0,1),bb=boxed(b0,-1);if(ba===2&&bb===2)return true;
      /* closed at both ends by a line across (a box): kept only if it later proves to lie on a wall line */
      return ba&&bb?'box':false};
    /* dashed lines (grids, hidden edges) are chains of short pieces on one line with empty gaps: never walls or glass.
       A face line broken by the walls that meet it has ink across every break, so it stays */
    {const byC=thin.slice().sort((p,q)=>p.c-q.c||p.a0-q.a0);const dashed=new Set();const gapMax=Math.max(4,Math.round(350/ps)),dashMax=2500/ps;
      for(let i=0;i<byC.length;){let j=i;while(j+1<byC.length&&Math.abs(byC[j+1].c-byC[i].c)<=1.2)j++;
        const grp=byC.slice(i,j+1).sort((p,q)=>p.a0-q.a0);let run=[grp[0]];
        const flush=()=>{if(run.length<3)return;let empty=0;for(let k=1;k<run.length;k++){if(!junction(run[k-1].c,run[k-1].a1)&&!junction(run[k].c,run[k].a0))empty++}if(empty<0.6*(run.length-1))return;
          const ls=run.map(b=>b.a1-b.a0).sort((p,q)=>p-q),md=ls[Math.floor(ls.length*0.25)];run.forEach(b=>{if(b.a1-b.a0<Math.min(dashMax,md*2.2))dashed.add(b)})};
        for(let k=1;k<grp.length;k++){const prev=run[run.length-1],g=grp[k].a0-prev.a1;/* a dash gap is about as long as the dashes */if(g>=0&&g<=Math.max(gapMax,1.3*Math.min(prev.a1-prev.a0,grp[k].a1-grp[k].a0)))run.push(grp[k]);else{flush();run=[grp[k]]}}flush();i=j+1}
      for(let i=thin.length-1;i>=0;i--)if(dashed.has(thin[i]))thin.splice(i,1)}
    thin.sort((p,q)=>p.c-q.c);
    /* a sketch: every long line is a wall of the thinnest thickness */
    if(D._single){thin.forEach(b=>{if(b.a1-b.a0>=Math.max(2*thinLen,300/ps))walls.push({o,c:b.c,t:Math.max(minT,100/ps),a0:b.a0,a1:b.a1,k:'line'})});return}
    /* a window is drawn as the two wall faces running on, with one or two glass lines between them.
       Glass lines are taken out (and remembered as windows) so the faces pair up into one continuous wall */
    const glass=new Set();
    thin.forEach(M=>{if(M.a1-M.a0<Math.max(thinLen,600/ps))return;for(const A of thin){if(A.c>=M.c-0.5||M.c-A.c>maxT)continue;for(const B of thin){if(B.c<=M.c+0.5)continue;const T=B.c-A.c;if(T<minT||T>maxT)continue;
      if(Math.abs(M.c-(A.c+B.c)/2)>0.34*T)continue;const lo=Math.max(A.a0,B.a0)-3,hi=Math.min(A.a1,B.a1)+3;if(M.a0<lo||M.a1>hi)continue;
      if(!glass.has(M)){glass.add(M);wins.push({o,c:(A.c+B.c)/2,t:T,a0:M.a0,a1:M.a1})}return}}});
    for(let i=thin.length-1;i>=0;i--)if(glass.has(thin[i]))thin.splice(i,1);
    /* two parallel lines a wall thickness apart are a double-line wall. A line is one face of one wall only:
       the near side of a wall never doubles as the far side of another */
    const cand=[];
    /* four or more lines at one spacing are a pattern (tiles, stair treads, hatching), not wall faces */
    const series=(A,B,T,lo,hi)=>{const at=c=>thin.some(X=>Math.abs(X.c-c)<=Math.max(1.5,0.12*T)&&Math.min(X.a1,hi)-Math.max(X.a0,lo)>=0.5*(hi-lo));
      let n=2;if(at(A.c-T))n++;if(at(B.c+T))n++;if(n>=4)return true;if(at(A.c-T)&&at(A.c-2*T))return true;if(at(B.c+T)&&at(B.c+2*T))return true;return false};
    for(let i=0;i<thin.length;i++){const A=thin[i];
      for(let j=i+1;j<thin.length;j++){const B=thin[j];const T=B.c-A.c;if(T>maxT)break;if(T<minT)continue;
        const lo=Math.max(A.a0,B.a0),hi=Math.min(A.a1,B.a1),need=Math.max(Math.round(minLen*0.5),Math.round(1.2*T),thinLen);if(hi-lo<need)continue;if(series(A,B,T,lo,hi))continue;cand.push({A,B,T,lo,hi,need})}}
    /* longest overlaps first: a door leaf beside a partition loses to the partition's own faces */
    cand.sort((p,q)=>(q.hi-q.lo)-(p.hi-p.lo)).forEach(({A,B,T,lo,hi,need})=>{
      let pcs=subtractIv([lo,hi],A.up.concat(A.dn));pcs=pcs.flatMap(p=>subtractIv(p,B.dn.concat(B.up))).filter(([a,b])=>b-a>=need);
      pcs.forEach(([a,b])=>{const cr=crossed(A.c,B.c,a,b);if(cr===true||dense(A.c,B.c,a,b))return;walls.push({o,c:(A.c+B.c)/2,t:T,a0:a,a1:b,k:'pair',box:cr==='box'});A.up.push([a,b]);B.dn.push([a,b])})});
  });
  /* a run of four or more parallel solid bands at one spacing is a pattern (floor tiles, stair treads, louvres), not walls */
  {const drop=new Set();walls.forEach(w=>{if(w.k!=='solid'||w.t>minT*1.5)return;const near=walls.filter(q=>q!==w&&q.o===w.o&&q.k==='solid'&&Math.abs(q.c-w.c)<=3*maxT&&Math.min(q.a1,w.a1)-Math.max(q.a0,w.a0)>=0.5*Math.min(q.a1-q.a0,w.a1-w.a0));
      if(near.length<3)return;const ds=near.map(q=>Math.abs(q.c-w.c)).sort((a,b)=>a-b);const d0=ds[0];if(d0<2)return;let n=1;ds.slice(1).forEach(d=>{const r=d/d0;if(Math.abs(r-Math.round(r))<=0.15*Math.round(r)&&Math.round(r)<=4)n++});if(n>=3)drop.add(w)});
    if(drop.size)for(let i=walls.length-1;i>=0;i--)if(drop.has(walls[i]))walls.splice(i,1)}
  if(D._dbg)D._dbg.push(['raw',walls.map(w=>Object.assign({},w))]);
  /* merge bands that touch side by side, or meet end to end with a hairline gap */
  let changed=true,guard=0;
  while(changed&&guard++<200){changed=false;
    for(let i=0;i<walls.length;i++)for(let j=i+1;j<walls.length;j++){const a=walls[i],b=walls[j];if(a.o!==b.o)continue;
      const ov=Math.min(a.a1,b.a1)-Math.max(a.a0,b.a0);if(ov<-3)continue;
      const lo=Math.min(a.c-a.t/2,b.c-b.t/2),hi=Math.max(a.c+a.t/2,b.c+b.t/2);
      if(Math.abs(a.c-b.c)>(a.t+b.t)/2+1.5)continue;if(hi-lo>maxS*1.3)continue;
      /* end to end: only pieces of the same wall, lined up and alike in thickness */
      if(ov<Math.min(a.a1-a.a0,b.a1-b.a0)*0.3&&(Math.abs(a.c-b.c)>Math.max(1.5,Math.min(a.t,b.t)*0.2)||Math.abs(a.t-b.t)>Math.max(2,0.35*Math.max(a.t,b.t))))continue;
      walls[i]={o:a.o,c:(lo+hi)/2,t:hi-lo,a0:Math.min(a.a0,b.a0),a1:Math.max(a.a1,b.a1),k:a.k==='solid'||b.k==='solid'?'solid':'pair',box:a.box&&b.box};walls.splice(j,1);changed=true;j--}}
  if(D._dbg)D._dbg.push(['m1',walls.map(w=>Object.assign({},w))]);
  /* a double-line wall runs on past the wall that meets it: the far face is unbroken, the near face has a gap as wide as the crossing wall */
  {let ch=true,g2=0;while(ch&&g2++<60){ch=false;
    for(let i=0;i<walls.length&&!ch;i++)for(let j=0;j<walls.length;j++){if(i===j)continue;const a=walls[i],b=walls[j];if(a.o!==b.o||a.k!=='pair'||b.k!=='pair')continue;
      if(Math.abs(a.c-b.c)>Math.max(1.5,0.2*a.t)||Math.abs(a.t-b.t)>Math.max(2,0.25*a.t))continue;const g=b.a0-a.a1;if(g<0||g>maxT*1.3+2)continue;
      /* unbroken ink on one face across the gap */
      const faces=[a.c-a.t/2,a.c+a.t/2].map(f=>{let hit=0,n=0;for(let p=Math.round(a.a1);p<=Math.round(b.a0);p++){n++;const f0=Math.round(f);if(a.o==='h'?(inkAt(p,f0)||inkAt(p,f0-1)||inkAt(p,f0+1)):(inkAt(f0,p)||inkAt(f0-1,p)||inkAt(f0+1,p)))hit++}return n?hit/n:0});
      if(Math.max(faces[0],faces[1])<0.85)continue;
      walls[i]={o:a.o,c:(a.c*(a.a1-a.a0)+b.c*(b.a1-b.a0))/((a.a1-a.a0)+(b.a1-b.a0)),t:Math.max(a.t,b.t),a0:a.a0,a1:b.a1,k:'pair'};walls.splice(j,1);ch=true;break}}}
  if(D._dbg)D._dbg.push(['m2',walls.map(w=>Object.assign({},w))]);
  /* a double-line wall ends where its faces end, even when the near face was broken by a wall meeting it just before:
     follow the unbroken face past the end (no further than a wall thickness and a half) */
  walls.forEach(w=>{if(w.k!=='pair')return;const f=[Math.round(w.c-w.t/2),Math.round(w.c+w.t/2)];const faceInk=(p,q)=>w.o==='h'?(inkAt(p,q)||inkAt(p,q-1)||inkAt(p,q+1)):(inkAt(q,p)||inkAt(q-1,p)||inkAt(q+1,p));
    [['a1',1],['a0',-1]].forEach(([end,dir])=>{const e=Math.round(w[end]);let last=e,blank=0;const lim=Math.round(maxT*1.5);
      for(let d=1;d<=lim;d++){const p=e+dir*d;if(faceInk(p,f[0])||faceInk(p,f[1])){last=p;blank=0}else if(++blank>2)break}
      /* the run must end on something: a line across (jamb), or simply the end of the drawn face */
      if(Math.abs(last-e)>=2)w[end]=last})});
  if(D._dbg)D._dbg.push(['m3',walls.map(w=>Object.assign({},w))]);
  /* a wall interrupted by a column carries on through it */
  if(cols.length){let ch=true,g2=0;while(ch&&g2++<50){ch=false;
    for(let i=0;i<walls.length&&!ch;i++)for(let j=0;j<walls.length;j++){if(i===j)continue;const a=walls[i],b=walls[j];if(a.o!==b.o||b.a0<a.a1-2)continue;
      if(Math.abs(a.c-b.c)>Math.max(2,0.3*Math.min(a.t,b.t))||Math.abs(a.t-b.t)>Math.max(3,0.35*Math.max(a.t,b.t)))continue;const g0=a.a1,g1=b.a0;
      const col=cols.find(q=>{const along=a.o==='h'?q.x:q.y,acr=a.o==='h'?q.y:q.x,ha=(a.o==='h'?q.w:q.h)/2,hc=(a.o==='h'?q.h:q.w)/2;return Math.abs(acr-a.c)<=hc+2&&along-ha<=g0+3&&along+ha>=g1-3});
      if(!col)continue;walls[i]={o:a.o,c:(a.c*(a.a1-a.a0)+b.c*(b.a1-b.a0))/((a.a1-a.a0)+(b.a1-b.a0)),t:Math.max(a.t,b.t),a0:a.a0,a1:b.a1,k:a.k};walls.splice(j,1);ch=true;break}}}
  /* two lines inside or continuing the band of a solid wall (the window symbol drawn in it) are not a wall of their own */
  for(let i=walls.length-1;i>=0;i--){const p=walls[i];if(p.k!=='pair')continue;
    if(walls.some(w=>w!==p&&w.k==='solid'&&w.o===p.o&&Math.abs(p.c-w.c)<=w.t/2&&p.t<=0.8*w.t&&p.a1>=w.a0-2*p.t&&p.a0<=w.a1+2*p.t))walls.splice(i,1)}
  if(D._dbg)D._dbg.push(['merged',walls.map(w=>Object.assign({},w))]);
  /* to millimetres */
  const mm=walls.map(w=>({o:w.o,c:w.c*ps,t:w.t*ps,a0:w.a0*ps,a1:w.a1*ps,k:w.k,box:w.box}));
  /* ends: a wall that runs into another ends on its centreline. Only ends already inside that wall's band are moved,
     so a door jamb just past a corner stays where the drawing has it */
  const slack=Math.max(35,2.5*ps);
  const fix=(A,B)=>A.forEach(w=>['a0','a1'].forEach(end=>{const e=w[end];let best=null;
    B.forEach(q=>{const d=Math.abs(q.c-e);if(d>q.t/2+slack)return;if(w.c<q.a0-w.t/2-slack||w.c>q.a1+w.t/2+slack)return;if(!best||d<best.d)best={d,q}});
    if(best){w[end]=best.q.c;const q=best.q;if(w.c<q.a0)q.a0=w.c;if(w.c>q.a1)q.a1=w.c}}));
  const Hs=mm.filter(w=>w.o==='h'),Vs=mm.filter(w=>w.o==='v');fix(Hs,Vs);fix(Vs,Hs);fix(Hs,Vs);
  const r5=v=>Math.round(v/5)*5;
  /* short pieces touching nothing at either end are furniture or symbols, not walls */
  const colsMM=cols.map(q=>({x0:(q.x-q.w/2)*ps,x1:(q.x+q.w/2)*ps,y0:(q.y-q.h/2)*ps,y1:(q.y+q.h/2)*ps}));
  /* an end is free unless it runs into a wall across it or continues into one on the same line (a parallel neighbour is not a junction) */
  const endFree=(w,e)=>{const p=w.o==='h'?[e,w.c]:[w.c,e];const near=mm.some(q=>{if(q===w)return false;if(q.o===w.o&&Math.abs(q.c-w.c)>Math.max(q.t,w.t)/2)return false;const sa=q.o==='h'?[q.a0,q.c]:[q.c,q.a0],sb=q.o==='h'?[q.a1,q.c]:[q.c,q.a1];return segDist(p[0],p[1],sa,sb)<=q.t/2+w.t/2+150});
    return!near&&!colsMM.some(c=>p[0]>=c.x0-200&&p[0]<=c.x1+200&&p[1]>=c.y0-200&&p[1]<=c.y1+200)};
  /* a piece on the same line as a longer wall nearby (the stretch of partition between two doors) is wall */
  const collinear=w=>mm.some(q=>q!==w&&q.o===w.o&&Math.abs(q.c-w.c)<=Math.max(q.t,w.t)/2&&q.a1-q.a0>=1000&&(q.a0-w.a1<=D.gap+300&&w.a0-q.a1<=D.gap+300));
  const keep=mm.filter(w=>{const L=w.a1-w.a0;if(L<Math.max(200,D.tmin*2))return false;const f0=endFree(w,w.a0),f1=endFree(w,w.a1);
    if(f0&&f1&&L<(w.k==='pair'?2500:1500)&&!collinear(w))return false;
    /* a box of lines (a sofa, a counter, a bed) that is not on any wall line */
    if(w.box&&L<3500&&!collinear(w))return false;
    /* a stub of two lines hanging off a wall is a door leaf or a fitting beside it; in a sketch a short free line is a door leaf */
    if(w.k==='pair'&&(f0||f1)&&L<2.5*w.t)return false;if(w.k==='line'&&(f0||f1)&&L<1200&&!collinear(w))return false;return true});
  const out=keep.map(w=>({o:w.o,c:r5(w.c),t:Math.max(50,Math.round(w.t/10)*10),a0:r5(w.a0),a1:r5(w.a1),k:w.k}));
  if(D._dbg)D._dbg.push(['keep',out.map(w=>({o:w.o,c:w.c/ps,t:w.t/ps,a0:w.a0/ps,a1:w.a1/ps,k:w.k}))]);
  /* windows: one per opening (two glass lines are one window), in millimetres */
  const wmm=wins.map(w=>({o:w.o,c:w.c*ps,t:w.t*ps,a0:w.a0*ps,a1:w.a1*ps})).filter(w=>w.a1-w.a0>=600).sort((p,q)=>p.a0-q.a0);
  const wout=[];wmm.forEach(w=>{const m=wout.find(q=>q.o===w.o&&Math.abs(q.c-w.c)<=Math.max(q.t,w.t)&&Math.min(q.a1,w.a1)-Math.max(q.a0,w.a0)>-100);if(m){m.a0=Math.min(m.a0,w.a0);m.a1=Math.max(m.a1,w.a1);m.c=(m.c+w.c)/2}else wout.push(w)});
  /* a gap in a solid wall that thin lines run across is a window too */
  gapWindows(out,bin,W,H,ps,D).forEach(w=>{if(!wout.some(q=>q.o===w.o&&Math.abs(q.c-w.c)<=Math.max(q.t,w.t)&&Math.min(q.a1,w.a1)-Math.max(q.a0,w.a0)>0))wout.push(w)});
  /* the wall carries on under a window: join the two pieces either side of it */
  wout.forEach(w=>{const a=out.find(q=>q.o===w.o&&Math.abs(q.c-w.c)<=q.t&&Math.abs(q.a1-w.a0)<=60),b=out.find(q=>q.o===w.o&&Math.abs(q.c-w.c)<=q.t&&Math.abs(q.a0-w.a1)<=60);
    if(a&&b&&a!==b){a.a1=b.a1;a.c=r5((a.c+b.c)/2);a.t=Math.max(a.t,b.t);out.splice(out.indexOf(b),1)}});
  out.windows=wout.map(w=>({o:w.o,c:r5(w.c),t:Math.max(50,Math.round(w.t/10)*10),a0:r5(w.a0),a1:r5(w.a1)}));
  return out;
}
/* windows in solid-fill drawings: the wall stops, one to three thin lines span the opening along the wall, the wall resumes.
   The opening is either a gap between two pieces, or a hollow stretch inside one piece when the lines made the band read as continuous */
function gapWindows(walls,bin,W,H,ps,D){
  const out=[];const inkAt=(x,y)=>{x=Math.round(x);y=Math.round(y);return x>=0&&y>=0&&x<W&&y<H&&bin[y*W+x]};
  const I=(o,p,q)=>o==='h'?inkAt(p/ps,q/ps):inkAt(q/ps,p/ps);
  /* lines along the opening: fraction covered on several offsets across the wall */
  const lined=(o,c,t,p0,p1)=>{let best=0;[-t/2,-t/3,-t/6,0,t/6,t/3,t/2].forEach(off=>{let hit=0,n=0;for(let p=p0;p<=p1;p+=ps){n++;const q=c+off;if(I(o,p,q)||I(o,p,q-ps)||I(o,p,q+ps))hit++}const cov=n?hit/n:0;if(cov>best)best=cov});return best};
  /* ink across the band at one position along it */
  const across=(o,c,t,p)=>{let k=0,n=0;for(let q=c-t/2+ps;q<=c+t/2-ps;q+=ps){n++;if(I(o,p,q))k++}return n?k/n:1};
  const add=(o,c,t,p0,p1)=>{if(p1-p0<500)return;if(lined(o,c,t,p0+t/2,p1-t/2)<0.7)return;
    let solid=0,n=0;for(let p=p0+t/4;p<=p1-t/4;p+=ps){n++;if(across(o,c,t,p)>=0.8)solid++}if(n&&solid/n>0.6)return;
    out.push({o,c,t,a0:p0,a1:p1})};
  walls.forEach(a=>walls.forEach(b=>{if(a===b||a.o!==b.o||b.a0<a.a1)return;const g=b.a0-a.a1;if(g<300||g>4000)return;if(Math.abs(a.c-b.c)>Math.max(a.t,b.t)/2)return;
    if(walls.some(q=>q!==a&&q!==b&&q.o===a.o&&Math.abs(q.c-a.c)<=Math.max(a.t,q.t)&&q.a0<b.a0&&q.a1>a.a1))return; /* something else already in the gap */
    add(a.o,(a.c+b.c)/2,Math.min(a.t,b.t),a.a1,b.a0)}));
  walls.forEach(w=>{if(w.k!=='solid'||w.t<4*ps)return;let run=null;
    for(let p=w.a0+w.t/2;p<=w.a1-w.t/2;p+=ps){const hollow=across(w.o,w.c,w.t,p)<=0.5;
      if(hollow){if(!run)run=[p,p];else run[1]=p}else if(run){if(run[1]-run[0]>=500-ps)add(w.o,w.c,w.t,run[0]-ps/2,run[1]+ps/2);run=null}}
    if(run&&run[1]-run[0]>=500-ps)add(w.o,w.c,w.t,run[0]-ps/2,run[1]+ps/2)});
  return out}
/* columns: solid squares and circles (or crossed / hatched outlines) clearly thicker than the walls.
   Outlines are filled first, then a distance map finds compact thick cores at a few depths. Returns pixel boxes. */
function detectColumns(bin,W,H,ps,D){
  const N=W*H,minC=Math.max(D.cmin||250,(D.tmax||350)*0.9)/ps,maxC=(D.cmax||1500)/ps;
  /* fill small enclosed white areas, so outlined columns become solid */
  const out=new Uint8Array(N),st=[];const push=k=>{if(bin[k]||out[k])return;out[k]=1;st.push(k)};
  for(let i=0;i<W;i++){push(i);push((H-1)*W+i)}for(let j=0;j<H;j++){push(j*W);push(j*W+W-1)}
  while(st.length){const k=st.pop(),i=k%W;if(i>0)push(k-1);if(i<W-1)push(k+1);if(k>=W)push(k-W);if(k<N-W)push(k+W)}
  const fil=bin.slice();const lab=new Int32Array(N);let id=0;
  for(let k0=0;k0<N;k0++){if(bin[k0]||out[k0]||lab[k0])continue;id++;const cells=[k0];lab[k0]=id;let x0=1e9,x1=-1,y0=1e9,y1=-1,big=false;
    for(let q=0;q<cells.length;q++){const k=cells[q],i=k%W,j=(k/W)|0;if(i<x0)x0=i;if(i>x1)x1=i;if(j<y0)y0=j;if(j>y1)y1=j;if(x1-x0>maxC||y1-y0>maxC){big=true}
      if(cells.length>maxC*maxC*1.2){big=true;break}
      [k-1,k+1,k-W,k+W].forEach(n=>{if(n<0||n>=N||bin[n]||out[n]||lab[n])return;if((n%W===0&&k%W===W-1)||(k%W===0&&n%W===W-1))return;lab[n]=id;cells.push(n)})}
    /* only compact pockets (a crossed or hatched column splits into small triangles); long wall interiors stay open */
    const bw=x1-x0+1,bh=y1-y0+1;if(!big&&Math.max(bw,bh)<=2.2*Math.min(bw,bh)+2)cells.forEach(k=>fil[k]=1)}
  const cols=[];const taken=new Uint8Array(N);
  /* pass 1 finds solid columns on the drawing as it is; pass 2 finds crossed or hatched outlines on the filled copy */
  const scan=(img,want)=>{
  /* chamfer distance to white, in pixels */
  const Dt=new Float32Array(N);for(let k=0;k<N;k++)Dt[k]=img[k]?1e6:0;
  for(let j=0;j<H;j++)for(let i=0;i<W;i++){const k=j*W+i;if(!Dt[k])continue;let v=Dt[k];if(i>0)v=Math.min(v,Dt[k-1]+1);if(j>0){v=Math.min(v,Dt[k-W]+1);if(i>0)v=Math.min(v,Dt[k-W-1]+1.414);if(i<W-1)v=Math.min(v,Dt[k-W+1]+1.414)}else v=Math.min(v,1);if(i===0)v=Math.min(v,1);Dt[k]=v}
  for(let j=H-1;j>=0;j--)for(let i=W-1;i>=0;i--){const k=j*W+i;if(!Dt[k])continue;let v=Dt[k];if(i<W-1)v=Math.min(v,Dt[k+1]+1);if(j<H-1){v=Math.min(v,Dt[k+W]+1);if(i<W-1)v=Math.min(v,Dt[k+W+1]+1.414);if(i>0)v=Math.min(v,Dt[k+W-1]+1.414)}else v=Math.min(v,1);if(i===W-1)v=Math.min(v,1);Dt[k]=v}
  [1.4,1,0.7,0.5,0.36].map(f=>f*(D.tmax||350)/ps/2).filter(t=>t>=1.5&&t*2<maxC).forEach(t=>{
    const L=new Int32Array(N);let n=0;
    for(let k0=0;k0<N;k0++){if(Dt[k0]<t||L[k0]||taken[k0])continue;n++;const cells=[k0];L[k0]=n;let x0=1e9,x1=-1,y0=1e9,y1=-1,stop=false,peak=0;
      for(let q=0;q<cells.length;q++){const k=cells[q],i=k%W,j=(k/W)|0;if(Dt[k]>peak)peak=Dt[k];if(i<x0)x0=i;if(i>x1)x1=i;if(j<y0)y0=j;if(j>y1)y1=j;
        for(let dj=-1;dj<=1;dj++)for(let di=-1;di<=1;di++){const ii=i+di,jj=j+dj;if(ii<0||jj<0||ii>=W||jj>=H)continue;const m=jj*W+ii;if(L[m]||Dt[m]<t)continue;L[m]=n;cells.push(m)}
        if(x1-x0>maxC||y1-y0>maxC)stop=true}
      if(stop)continue;const w=x1-x0+1+2*t,h=y1-y0+1+2*t;if(w<minC||h<minC||w>maxC||h>maxC)continue;if(Math.max(w,h)/Math.min(w,h)>1.6)continue;/* genuinely thick all the way through, not a short wall piece made to look square */if(peak<0.38*Math.min(w,h))continue;
      const cx=(x0+x1+1)/2,cy=(y0+y1+1)/2;if(cols.some(c=>Math.abs(c.x-cx)<(c.w+w)/2&&Math.abs(c.y-cy)<(c.h+h)/2))continue;
      /* how full the original drawing is: solid fill, or an outline that needs a cross or hatching to count */
      let ink=0,tot=0;const bx0=Math.round(cx-w/2),bx1=Math.round(cx+w/2),by0=Math.round(cy-h/2),by1=Math.round(cy+h/2),br=Math.max(2,Math.round(Math.min(w,h)*0.15));
      const rowHit=new Set(),colHit=new Set();let inn=0,innInk=0;
      let dg=0;const B=(i,j)=>i>=0&&j>=0&&i<W&&j<H&&bin[j*W+i];
      for(let j=Math.max(0,by0);j<Math.min(H,by1);j++)for(let i=Math.max(0,bx0);i<Math.min(W,bx1);i++){const v=bin[j*W+i];tot++;ink+=v;if(i>bx0+br&&i<bx1-br&&j>by0+br&&j<by1-br){inn++;if(v){innInk++;rowHit.add(j);colHit.add(i);/* a pixel on a slanted line: diagonal neighbours only */if(!B(i-1,j)&&!B(i+1,j)&&!B(i,j-1)&&!B(i,j+1)&&(B(i-1,j-1)||B(i+1,j+1)||B(i+1,j-1)||B(i-1,j+1)))dg++}}}
      const ir=Math.max(1,by1-by0-2*br-1),ic=Math.max(1,bx1-bx0-2*br-1);
      const solid=ink/Math.max(1,tot)>0.75,hatched=!solid&&innInk/Math.max(1,inn)>0.05&&rowHit.size>=0.6*ir&&colHit.size>=0.6*ic&&dg>=Math.max(0.15*innInk,0.6*Math.min(ir,ic));if(want==='solid'?!solid:!hatched)continue;
      /* round when the corners of its box are empty */
      const cor=[[-1,-1],[1,-1],[1,1],[-1,1]].filter(([a,b])=>{const i=Math.round(cx+a*w*0.42),j=Math.round(cy+b*h*0.42);return i<0||j<0||i>=W||j>=H||!img[j*W+i]}).length;
      cols.push({x:cx,y:cy,w,h,round:cor>=3,solid});cells.forEach(k=>taken[k]=1);continue;
      cells.forEach(k=>taken[k]=1)}
  });
  };
  scan(bin,'solid');scan(fil,'hatched');
  return cols;
}
/* erase found columns from the ink so they do not turn into short wall pieces */
function eraseColumns(bin,W,H,cols){cols.forEach(c=>{const x0=Math.max(0,Math.floor(c.x-c.w/2-1)),x1=Math.min(W-1,Math.ceil(c.x+c.w/2+1)),y0=Math.max(0,Math.floor(c.y-c.h/2-1)),y1=Math.min(H-1,Math.ceil(c.y+c.h/2+1));for(let j=y0;j<=y1;j++)for(let i=x0;i<=x1;i++)bin[j*W+i]=0})}
/* one-pixel skeleton of a mask (Zhang-Suen) */
function thinMask(src,w,h){const m=src.slice();const get=(x,y)=>x>=0&&y>=0&&x<w&&y<h?m[y*w+x]:0;let any=true,it=0;
  while(any&&it++<60){any=false;for(let pass=0;pass<2;pass++){const del=[];
    for(let y=1;y<h-1;y++)for(let x=1;x<w-1;x++){if(!m[y*w+x])continue;const p2=get(x,y-1),p3=get(x+1,y-1),p4=get(x+1,y),p5=get(x+1,y+1),p6=get(x,y+1),p7=get(x-1,y+1),p8=get(x-1,y),p9=get(x-1,y-1);
      const B=p2+p3+p4+p5+p6+p7+p8+p9;if(B<2||B>6)continue;let A=0;const q=[p2,p3,p4,p5,p6,p7,p8,p9,p2];for(let i=0;i<8;i++)if(!q[i]&&q[i+1])A++;if(A!==1)continue;
      if(pass===0){if(p2*p4*p6||p4*p6*p8)continue}else{if(p2*p4*p8||p2*p6*p8)continue}del.push(y*w+x)}
    del.forEach(k=>m[k]=0);if(del.length)any=true}}
  return m}
/* directions, other than square, along which the drawing has long straight lines (slanted walls, bays, chamfers):
   run lengths along each angle on a small skeleton of the mask, where square walls shrink to lines that cannot leak into other angles */
function lineAngles(bin,W,H,minLenPx){
  const k=Math.max(1,Math.ceil(Math.max(W,H)/700)),w=Math.ceil(W/k),h=Math.ceil(H/k);const sm=new Uint8Array(w*h);
  for(let y=0;y<H;y++){const row=y*W,r2=((y/k)|0)*w;for(let x=0;x<W;x++)if(bin[row+x])sm[r2+((x/k)|0)]=1}
  const sk=thinMask(sm,w,h);const need=Math.max(7,Math.round(minLenPx/k));
  /* run lengths along the rows, riding over one- or two-pixel breaks left by turning a one-pixel line */
  const runs=R=>{let t=0;for(let y=0;y<h;y++){const row=y*w;let x=0;while(x<w){if(R[row+x]){let e=x,gap=0,last=x;while(e<w){if(R[row+e]){last=e;gap=0}else if(++gap>2)break;e++}if(last-x+1>=need)t+=last-x+1;x=last+1}else x++}}return t};
  const at=d=>runs(rotateBin(sk,w,h,d));
  const axis=at(0)+at(90);if(!axis)return[];
  const sc=new Map();for(let d=15;d<=165;d+=3){if(Math.abs(d-90)<15)continue;sc.set(d,at(d))}
  const out=[];sc.forEach((v,d)=>{if(v<0.012*axis||v<2*need)return;let peak=true;sc.forEach((v2,d2)=>{if(d2!==d&&Math.abs(d2-d)<=9&&v2>=v)peak=false});if(!peak)return;
    let bd=d,bv=v;for(let e=d-2;e<=d+2;e++){if(e===d||e<15||e>165||Math.abs(e-90)<15)continue;const ve=at(e);if(ve>bv){bv=ve;bd=e}}out.push({d:bd,v:bv})});
  return out.sort((a,b)=>b.v-a.v).slice(0,3).map(p=>p.d)}
/* walls along a direction that is not square to the picture: the mask is turned so they lie flat, read as bands, turned back.
   Returns segments in millimetres with their thickness */
function angledWalls(bin,W,H,ps,D,axisWalls){
  const out=[];const minT=D.tmin/ps,maxT=D.tmax/ps,thinLen=Math.max(5,Math.round(150/ps)),minLen=Math.max(8,Math.round(Math.max(600,D.tmax*1.7)/ps));
  const cx=W/2,cy=H/2;
  lineAngles(bin,W,H,minLen).forEach(deg=>{const a=deg*Math.PI/180,sn=Math.sin(a),cs=Math.cos(a);const R=rotateBin(bin,W,H,deg);
    const back=(x,y)=>[cx+cs*(x-cx)-sn*(y-cy),cy+sn*(x-cx)+cs*(y-cy)];
    findBands(R,W,H,thinLen,true).forEach(b=>{const L=b.a1-b.a0;if(b.t<minT*0.85||b.t>2*maxT||L<minLen||L<2.2*b.t)return;
      const p=back(b.a0,b.c),q=back(b.a1,b.c);
      /* not something the square pass already has */
      const dup=axisWalls.some(w=>{const A=w.o==='h'?[w.a0,w.c]:[w.c,w.a0],B=w.o==='h'?[w.a1,w.c]:[w.c,w.a1];return segDist(p[0]*ps,p[1]*ps,A,B)<=w.t&&segDist(q[0]*ps,q[1]*ps,A,B)<=w.t});
      if(dup)return;out.push({a:[p[0]*ps,p[1]*ps],b:[q[0]*ps,q[1]*ps],t:Math.max(50,Math.round(b.t*ps/10)*10),deg})})});
  /* ends that reach a square wall stop on its centreline */
  out.forEach(w=>{const dx=w.b[0]-w.a[0],dy=w.b[1]-w.a[1],L=Math.hypot(dx,dy)||1,ux=dx/L,uy=dy/L;
    [['a',-1],['b',1]].forEach(([k,dir])=>{const e=w[k];const hit=axisWalls.find(q=>{const acr=q.o==='h'?e[1]:e[0],along=q.o==='h'?e[0]:e[1];return Math.abs(acr-q.c)<=q.t/2+w.t/2+100&&along>=q.a0-q.t&&along<=q.a1+q.t});
      if(!hit)return;/* slide the end along the wall's own line to the centreline of the wall it meets */
      const den=hit.o==='h'?uy:ux;if(Math.abs(den)<0.2)return;const s=((hit.o==='h'?hit.c-e[1]:hit.c-e[0]))/den;if(Math.abs(s)>w.t+D.tmax)return;w[k]=[Math.round(e[0]+ux*s),Math.round(e[1]+uy*s)]})});
  return out}
function detectPlan(bin,W,H,ps,D){
  const first=traceWalls(bin,W,H,ps,Object.assign({},D,{_cols:[]}));
  const angled=D._single?[]:angledWalls(bin,W,H,ps,D,first);
  let cols=D.cols===false?[]:detectColumns(bin,W,H,ps,D);
  /* a candidate sitting on a slanted wall is a piece of that wall */
  if(cols.length&&angled.length)cols=cols.filter(c=>!angled.some(w=>segDist(c.x*ps,c.y*ps,w.a,w.b)<=w.t/2+Math.max(c.w,c.h)*ps*0.5));
  if(cols.length&&first.length){
    /* columns sit among the walls, and a square of wall is not a column: a candidate inside a wall band must be clearly thicker than it */
    const xs=first.flatMap(w=>w.o==='h'?[w.a0,w.a1]:[w.c]),ys=first.flatMap(w=>w.o==='v'?[w.a0,w.a1]:[w.c]);const m=D.tmax*1.5;
    const bx0=Math.min(...xs)-m,bx1=Math.max(...xs)+m,by0=Math.min(...ys)-m,by1=Math.max(...ys)+m;
    const inBand=(x,y)=>first.some(w=>{const acr=w.o==='h'?y:x,along=w.o==='h'?x:y;return Math.abs(acr-w.c)<=w.t/2+ps&&along>=w.a0-w.t/2-ps&&along<=w.a1+w.t/2+ps});
    cols=cols.filter(c=>{const cx=c.x*ps,cy=c.y*ps,cw=c.w*ps,ch=c.h*ps;if(cx<bx0||cx>bx1||cy<by0||cy>by1)return false;
      if(first.some(w=>{const acr=w.o==='h'?cy:cx,along=w.o==='h'?cx:cy,across=w.o==='h'?ch:cw;return Math.abs(acr-w.c)<=w.t/2+ps&&along>=w.a0-ps&&along<=w.a1+ps&&across<=1.3*w.t+2*ps}))return false;
      /* a block at a corner or beside a window that is nearly all wall band is wall */
      let inb=0,tot=0;for(let j=0;j<6;j++)for(let i=0;i<6;i++){tot++;if(inBand(cx-cw/2+cw*(i+0.5)/6,cy-ch/2+ch*(j+0.5)/6))inb++}
      return inb/tot<0.85})}
  let walls=first;if(cols.length){const b2=bin.slice();eraseColumns(b2,W,H,cols);walls=traceWalls(b2,W,H,ps,Object.assign({},D,{_cols:cols}))}
  return{walls,angled,windows:walls.windows||[],cols:cols.map(c=>({x:Math.round(c.x*ps),y:Math.round(c.y*ps),w:Math.round(c.w*ps/10)*10,d:Math.round(c.h*ps/10)*10,round:c.round}))}}
/* boxes [x0,y0,x1,y1] sorted into squares of the plan: gives, for a point, the numbers of those that may hold it, lowest first */
function boxesAt(B,cell){const C=cell||2000,G=new Map(),big=[],no=[];B.forEach((b,i)=>{const x0=Math.floor(b[0]/C),x1=Math.floor(b[2]/C),y0=Math.floor(b[1]/C),y1=Math.floor(b[3]/C);if(!((x1-x0+1)*(y1-y0+1)<=400)){big.push(i);return}for(let x=x0;x<=x1;x++)for(let y=y0;y<=y1;y++){const k=x+','+y,g=G.get(k);if(g)g.push(i);else G.set(k,[i])}});
  return(x,y)=>{const g=G.get(Math.floor(x/C)+','+Math.floor(y/C))||no;return big.length?g.concat(big).sort((p,q)=>p-q):g}}
/* a first look: could a point p be within m of a run, by the box round it */
function runNear(o,p,m){const x=p[0],y=p[1],P=o.pts;let a=0,b=0,c=0,d=0;for(let i=0;i<P.length;i++){const q=P[i],u=q[0],v=q[1];if(!(u>=x-m))a++;if(!(u<=x+m))b++;if(!(v>=y-m))c++;if(!(v<=y+m))d++}const n=P.length;return a<n&&b<n&&c<n&&d<n}
/* the least distance from a point to any of these lines [[a,b]], Infinity with none: a line whose box is already farther off is not measured */
function segsNear(x,y,L){let m=Infinity;for(let i=0;i<L.length;i++){const a=L[i][0],b=L[i][1],ax=a[0],bx=b[0],u=ax<bx?(x<ax?ax-x:x-bx):(x<bx?bx-x:x-ax);if(u>m+1)continue;const ay=a[1],by=b[1],v=ay<by?(y<ay?ay-y:y-by):(y<by?by-y:y-ay);if(v>m+1)continue;const d=segDist(x,y,a,b);if(d<m)m=d}return m}
function segDist(px,py,a,b){const dx=b[0]-a[0],dy=b[1]-a[1],L2=dx*dx+dy*dy;let t=L2?((px-a[0])*dx+(py-a[1])*dy)/L2:0;t=Math.max(0,Math.min(1,t));return Math.hypot(px-a[0]-t*dx,py-a[1]-t*dy)}
/* enclosed spaces between walls -> room polygons on the inner wall faces (net area, no overlap with the walls) */
function roomsFromWalls(walls,opt){
  opt=opt||{};const segsA=[];walls.forEach(o=>wallSegs(o).forEach(([a,b])=>segsA.push({a,b,th:o.th||100,o})));
  if(!segsA.length)return[];
  const allP=[];segsA.forEach(s=>{if(isFinite(s.a[0])&&isFinite(s.a[1])&&isFinite(s.b[0])&&isFinite(s.b[1]))allP.push(s.a,s.b)});if(!allP.length)return[];const B=bboxPts(allP);
  let c=50;const ar=(B.x1-B.x0+600)*(B.y1-B.y0+600);if(ar/(c*c)>4e6)c=Math.ceil(Math.sqrt(ar/4e6));
  const pad=3*c,gx0=B.x0-pad,gy0=B.y0-pad,GW=Math.ceil((B.x1-B.x0+2*pad)/c)+1,GH=Math.ceil((B.y1-B.y0+2*pad)/c)+1;
  const grid=new Uint8Array(GW*GH),hw=0.75*c,rad=th=>Math.max(th/2,hw);
  const paint=(a,b,r)=>{r=r||hw;const i0=Math.max(0,Math.floor((Math.min(a[0],b[0])-r-gx0)/c)),i1=Math.min(GW-1,Math.ceil((Math.max(a[0],b[0])+r-gx0)/c)),j0=Math.max(0,Math.floor((Math.min(a[1],b[1])-r-gy0)/c)),j1=Math.min(GH-1,Math.ceil((Math.max(a[1],b[1])+r-gy0)/c));
    for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){if(segDist(gx0+(i+0.5)*c,gy0+(j+0.5)*c,a,b)<=r)grid[j*GW+i]=1}};
  segsA.forEach(s=>paint(s.a,s.b,rad(s.th)));
  /* bridge door openings: a free wall end looks ahead along its line for the next wall */
  const maxGap=opt.gap||0;
  if(maxGap>0)walls.forEach(o=>{if(o.closed||!o.pts||o.pts.length<2)return;const p=o.pts;
    [[p[0],p[1]],[p[p.length-1],p[p.length-2]]].forEach(([e,prev])=>{
      const connected=segsA.some(s=>s.o!==o&&segDist(e[0],e[1],s.a,s.b)<=s.th/2+20);if(connected)return;
      const L=Math.hypot(e[0]-prev[0],e[1]-prev[1]);if(L<1)return;const ux=(e[0]-prev[0])/L,uy=(e[1]-prev[1])/L;
      const r0=rad(o.th||100);for(let d=r0+c;d<=maxGap+r0+c;d+=c/2){const x=e[0]+ux*d,y=e[1]+uy*d;const i=Math.floor((x-gx0)/c),j=Math.floor((y-gy0)/c);if(i<0||j<0||i>=GW||j>=GH)break;if(grid[j*GW+i]){paint(e,[x,y],r0);break}}
    })});
  /* outside */
  const lab=new Int32Array(GW*GH);const st=[];
  const push=(i,j)=>{if(i<0||j<0||i>=GW||j>=GH)return;const k=j*GW+i;if(grid[k]||lab[k])return;lab[k]=-1;st.push(k)};
  for(let i=0;i<GW;i++){push(i,0);push(i,GH-1)}for(let j=0;j<GH;j++){push(0,j);push(GW-1,j)}
  while(st.length){const k=st.pop(),i=k%GW,j=(k/GW)|0;push(i+1,j);push(i-1,j);push(i,j+1);push(i,j-1)}
  /* each enclosed space */
  /* snap targets: both faces of every straight wall */
  const vx=[],hy=[];segsA.forEach(s=>{const h=s.th/2;if(Math.abs(s.a[0]-s.b[0])<1){const y0=Math.min(s.a[1],s.b[1])-h,y1=Math.max(s.a[1],s.b[1])+h;vx.push({x:s.a[0]-h,y0,y1},{x:s.a[0]+h,y0,y1})}if(Math.abs(s.a[1]-s.b[1])<1){const x0=Math.min(s.a[0],s.b[0])-h,x1=Math.max(s.a[0],s.b[0])+h;hy.push({y:s.a[1]-h,x0,x1},{y:s.a[1]+h,x0,x1})}});
  const existing=(opt.keep||[]).filter(o=>o.t==='room');
  const rooms=[];let id=0;const minCells=Math.ceil((opt.minArea||1.0e6)/(c*c));
  for(let k0=0;k0<GW*GH;k0++){if(grid[k0]||lab[k0])continue;id++;const cells=[];st.push(k0);lab[k0]=id;
    while(st.length){const k=st.pop();cells.push(k);const i=k%GW,j=(k/GW)|0;[[i+1,j],[i-1,j],[i,j+1],[i,j-1]].forEach(([a,b])=>{if(a<0||b<0||a>=GW||b>=GH)return;const q=b*GW+a;if(grid[q]||lab[q])return;lab[q]=id;st.push(q)})}
    if(cells.length<minCells)continue;
    const out=new Map(),VW=GW+1;const add=(x0,y0,x1,y1)=>{const kk=y0*VW+x0;let a=out.get(kk);if(!a){a=[];out.set(kk,a)}a.push(y1*VW+x1)};
    cells.forEach(k=>{const i=k%GW,j=(k/GW)|0;
      if(j===0||lab[k-GW]!==id)add(i,j,i+1,j);if(i===GW-1||lab[k+1]!==id)add(i+1,j,i+1,j+1);
      if(j===GH-1||lab[k+GW]!==id)add(i+1,j+1,i,j+1);if(i===0||lab[k-1]!==id)add(i,j+1,i,j)});
    let bestLoop=null,bestA=0;
    while(out.size){const start=out.keys().next().value;let cur=start;const loop=[];let n=0;
      do{loop.push([cur%VW,(cur/VW)|0]);const arr=out.get(cur);if(!arr)break;const nx=arr.pop();if(!arr.length)out.delete(cur);cur=nx}while(cur!==start&&n++<1e6);
      const A=Math.abs(polyArea(loop));if(A>bestA){bestA=A;bestLoop=loop}}
    if(!bestLoop)continue;
    let poly=simplifyClosed(bestLoop,1.1).map(p=>[gx0+p[0]*c,gy0+p[1]*c]);
    /* snap edges onto the nearest wall face */
    const sn=2.2*c;
    poly=poly.map(([x,y])=>{let bx=null,by=null;vx.forEach(v=>{if(y<v.y0-sn||y>v.y1+sn)return;const d=Math.abs(v.x-x);if(d<=sn&&(bx===null||d<Math.abs(bx-x)))bx=v.x});hy.forEach(h=>{if(x<h.x0-sn||x>h.x1+sn)return;const d=Math.abs(h.y-y);if(d<=sn&&(by===null||d<Math.abs(by-y)))by=h.y});return[Math.round(bx===null?x:bx),Math.round(by===null?y:by)]});
    poly=dropCollinear(poly.filter((p,i,a)=>{const q=a[(i+1)%a.length];return Math.hypot(p[0]-q[0],p[1]-q[1])>1}));
    if(poly.length<3||Math.abs(polyArea(poly))<(opt.minArea||1.0e6))continue;
    const ce=centroid(poly);if(existing.some(r=>pointInPoly(ce[0],ce[1],r.pts)))continue;
    rooms.push(poly);
  }
  return rooms;
}
/* polygon moved inwards by d on every edge (mitred corners) */
function insetPoly(pts,d){
  const off=k=>{const n=pts.length,L=[];for(let i=0;i<n;i++){const a=pts[i],b=pts[(i+1)%n],dx=b[0]-a[0],dy=b[1]-a[1],l=Math.hypot(dx,dy)||1,nx=-dy/l*k,ny=dx/l*k;L.push([[a[0]+nx,a[1]+ny],[b[0]+nx,b[1]+ny]])}
    return L.map((l1,i)=>{const l0=L[(i+n-1)%n];const[p1,p2]=l0,[p3,p4]=l1;const den=(p1[0]-p2[0])*(p3[1]-p4[1])-(p1[1]-p2[1])*(p3[0]-p4[0]);if(Math.abs(den)<1e-9)return[Math.round(p3[0]),Math.round(p3[1])];
      const t=((p1[0]-p3[0])*(p3[1]-p4[1])-(p1[1]-p3[1])*(p3[0]-p4[0]))/den;return[Math.round(p1[0]+t*(p2[0]-p1[0])),Math.round(p1[1]+t*(p2[1]-p1[1]))]})};
  const A=off(d),B=off(-d);return Math.abs(polyArea(A))<Math.abs(polyArea(B))?A:B;
}
function dropCollinear(p){let ch=true;while(ch&&p.length>3){ch=false;for(let i=0;i<p.length;i++){const a=p[(i+p.length-1)%p.length],b=p[i],q=p[(i+1)%p.length];const cr=(b[0]-a[0])*(q[1]-b[1])-(b[1]-a[1])*(q[0]-b[0]);const L=Math.hypot(q[0]-a[0],q[1]-a[1])||1;if(Math.abs(cr)/L<0.5){p.splice(i,1);ch=true;break}}}return p}
function rdp(pts,eps){if(pts.length<3)return pts.slice();let dm=0,ix=0;const a=pts[0],b=pts[pts.length-1];for(let i=1;i<pts.length-1;i++){const d=segDist(pts[i][0],pts[i][1],a,b);if(d>dm){dm=d;ix=i}}if(dm>eps){const l=rdp(pts.slice(0,ix+1),eps),r=rdp(pts.slice(ix),eps);return l.slice(0,-1).concat(r)}return[a,b]}
function simplifyClosed(loop,eps){
  let p=dropCollinear(loop.slice());if(p.length<=4)return p;
  /* split at the two farthest-apart corners so the closed outline simplifies evenly */
  let ia=0,ib=0,best=0;for(let i=0;i<p.length;i++){const d=Math.hypot(p[i][0]-p[0][0],p[i][1]-p[0][1]);if(d>best){best=d;ib=i}}
  best=0;for(let i=0;i<p.length;i++){const d=Math.hypot(p[i][0]-p[ib][0],p[i][1]-p[ib][1]);if(d>best){best=d;ia=i}}
  const r=p.slice(ia).concat(p.slice(0,ia));const m=(ib-ia+p.length)%p.length;
  const s1=rdp(r.slice(0,m+1),eps),s2=rdp(r.slice(m).concat([r[0]]),eps);
  return dropCollinear(s1.slice(0,-1).concat(s2.slice(0,-1)));
}
/* doors: every gap between a wall end and the next wall is an opening. If the drawing has a swing arc in it, it is a door.
   Arcs are tested for a single leaf hinged at either end (or a double leaf), swinging to either side, hinged on the centreline or the face. */
function detectDoors(walls,bin,W,H,ps,D){
  const ink=(x,y)=>{const px=Math.round(x/ps),py=Math.round(y/ps),r=Math.max(2,Math.round(50/ps));for(let j=-r;j<=r;j++)for(let i=-r;i<=r;i++){const X=px+i,Y=py+j;if(X>=0&&Y>=0&&X<W&&Y<H&&bin[Y*W+X])return true}return false};
  const opens=[];
  walls.forEach(w=>{[[w.a0,-1],[w.a1,1]].forEach(([e,dir])=>{
    const perp=walls.filter(q=>q.o!==w.o);
    if(perp.some(q=>Math.abs(q.c-e)<=q.t/2+25&&w.c>=q.a0-q.t/2-25&&w.c<=q.a1+q.t/2+25))return; /* end meets a wall */
    let g=Infinity;
    walls.forEach(q=>{if(q===w)return;
      if(q.o===w.o){if(Math.abs(q.c-w.c)>Math.max(q.t,w.t)/2)return;const d=dir>0?q.a0-e:e-q.a1;if(d>0&&d<g)g=d}
      else{if(w.c<q.a0-q.t/2-25||w.c>q.a1+q.t/2+25)return;const d=dir*(q.c-e)-q.t/2;if(d>0&&d<g)g=d}});
    if(!(g>=500&&g<=D.gap+150))return;
    const p0=Math.min(e,e+dir*g),p1=Math.max(e,e+dir*g);
    if(opens.some(q=>q.o===w.o&&Math.abs(q.c-w.c)<=Math.max(q.t,w.t)&&Math.min(q.p1,p1)-Math.max(q.p0,p0)>0.5*Math.min(q.p1-q.p0,p1-p0)))return;
    opens.push({o:w.o,c:w.c,t:w.t,p0,p1})})});
  const out=[];
  opens.forEach(op=>{
    const g=op.p1-op.p0,P=a=>op.o==='h'?[a,op.c]:[op.c,a],u=op.o==='h'?[1,0]:[0,1],nrm=op.o==='h'?[[0,1],[0,-1]]:[[1,0],[-1,0]];
    const arc1=(H0,dirO,n,R)=>{let hit=0,tot=0;for(let i=0;i<=12;i++){const t=(15+i*5)*Math.PI/180;tot++;if(ink(H0[0]+R*(Math.cos(t)*dirO[0]+Math.sin(t)*n[0]),H0[1]+R*(Math.cos(t)*dirO[1]+Math.sin(t)*n[1])))hit++}return hit/tot};
    const arc=(H0,dirO,n,R)=>Math.max(arc1(H0,dirO,n,R),arc1(H0,dirO,n,R*0.93),arc1(H0,dirO,n,R*1.07),arc1(H0,dirO,n,R-100),arc1(H0,dirO,n,R+100));
    let best=null;const consider=(sc,cfg)=>{if(!best||sc>best.sc)best=Object.assign({sc},cfg)};
    nrm.forEach(n=>[0,op.t/2].forEach(off=>{
      const A=P(op.p0),B=P(op.p1),Ah=[A[0]+n[0]*off,A[1]+n[1]*off],Bh=[B[0]+n[0]*off,B[1]+n[1]*off];
      consider(arc(Ah,u,n,g),{type:'single',hinge:'p0',n});
      consider(arc(Bh,[-u[0],-u[1]],n,g),{type:'single',hinge:'p1',n});
      if(g>=1100){const sc=(arc(Ah,u,n,g/2)+arc(Bh,[-u[0],-u[1]],n,g/2))/2;consider(sc+0.02,{type:'double',n})}}));
    /* no swing: two leaves that slide past each other, each a thin line or box over its own half of the gap, one in front of the other. A window's lines run the whole way, and a plain gap has none */
    if((!best||best.sc<0.55)&&g>=900){const px=(x,y)=>{const X=Math.round(x/ps),Y=Math.round(y/ps);return X>=0&&Y>=0&&X<W&&Y<H&&!!bin[Y*W+X]},A=P(op.p0),n=nrm[0],row=v=>{let a=0,b=0,m=0;for(let i=0;i<40;i++){const t=0.04+0.92*i/39,s=px(A[0]+u[0]*t*g+n[0]*v,A[1]+u[1]*t*g+n[1]*v);if(t<0.42)a+=s;else if(t>0.58)b+=s;else m+=s}return[a/17,b/17]};
      const Lf=[],Rt=[];for(let v=-op.t/2-30;v<=op.t/2+30;v+=Math.max(4,ps/2)){const q=row(v);if(q[0]>=0.85&&q[1]<=0.15)Lf.push(v);if(q[1]>=0.85&&q[0]<=0.15)Rt.push(v)}
      if(Lf.length&&Rt.length&&Math.abs(Lf.reduce((a,v)=>a+v,0)/Lf.length-Rt.reduce((a,v)=>a+v,0)/Rt.length)>=15)best={sc:0.6,type:'sliding',n}}
    if(!best||best.sc<0.55)return;
    out.push(Object.assign({},op,best,{w:g,cx:(P(op.p0)[0]+P(op.p1)[0])/2,cy:(P(op.p0)[1]+P(op.p1)[1])/2,u}));
  });
  return out;
}
function doorFromDetect(dd,ox,oy){
  const lib=LIB.filter(l=>l.shape===(dd.type==='double'?'door2':'door'));
  const li=lib.length?lib.reduce((a,b)=>Math.abs(b.w-dd.w)<Math.abs(a.w-dd.w)?b:a):{code:'DOOR',name:dd.type==='double'?'Double door':'Single door',cat:'Door',shape:dd.type==='double'?'door2':'door',w:dd.w,d:100,h:2100,a:0,seats:0,cf:0,cb:0,nests:false,rate:null};
  /* local +x runs from the hinge to the far jamb, local +y is the swing side */
  const ex=dd.type==='single'&&dd.hinge==='p1'?[-dd.u[0],-dd.u[1]]:dd.u;
  let r=Math.round(Math.atan2(ex[1],ex[0])*180/Math.PI),flip=false;
  const t=r*Math.PI/180,ey=[-Math.sin(t),Math.cos(t)];
  if(ey[0]*dd.n[0]+ey[1]*dd.n[1]<0){r+=180;flip=dd.type==='single'}
  const o=itemFromLib(li,Math.round(ox+dd.cx),Math.round(oy+dd.cy),((r%360)+360)%360);
  o.w=Math.round(dd.w);o.d=Math.max(50,Math.round(dd.t));if(dd.type==='sliding')doorMake(o,'sliding_double',Math.max(DOOR_KIND.sliding_double.lo,o.w),false),o.w=Math.round(dd.w);o.cf=0;o.flip=flip;o.det=true;return o;
}
/* ink mask: darker than the local background. The background is read per block (bright percentile) so grey scan paper,
   unevenly lit photos and anti-aliased hairlines all read the same way; soft:true also takes light-grey fills */
/* the strong grey levels of a picture made of flat fills, darkest first, the page colour left out. Empty for a line drawing or a scan, whose ink is a thin spread of greys, not a level */
function flatLevels(lum,n){const h=new Float64Array(256);for(let i=0;i<n;i++)h[lum[i]]++;const sm=new Float64Array(256);for(let v=0;v<256;v++){let a=0;for(let d=-3;d<=3;d++){const k=v+d;if(k>=0&&k<256)a+=h[k]}sm[v]=a}
  const peaks=[];for(let v=4;v<252;v++){let top=true;for(let d=-8;d<=8;d++){const k=v+d;if(k>=0&&k<256&&sm[k]>sm[v]){top=false;break}}if(top&&sm[v]/n>=0.012)peaks.push({v,share:sm[v]/n,tol:10})}
  if(!peaks.length)return[];const page=peaks.filter(p=>p.share>=0.08).reduce((a,p)=>Math.max(a,p.v),0)||peaks[peaks.length-1].v;
  return peaks.filter(p=>p.v<page-25).slice(0,5)}
/* the wall mask of a flat-colour picture: everything at the wall's grey level, plus thin strokes a little lighter than it. A wall one or two pixels wide is blended with the floor beside it by the picture's smoothing, so it never reaches the wall colour; a wide area of that lighter grey is a floor tint and is left out */
function flatMask(lum,W,H,L,thin){const n=W*H,m=new Uint8Array(n),lo=L-14,hi=L+10,hi2=L+48;for(let i=0;i<n;i++){const v=lum[i];if(v>=lo&&v<=hi)m[i]=1;else if(v<=hi2&&v>=lo-30)m[i]=2}
  /* a blended pixel stays only where its stroke is thin across or down */
  const run=new Uint16Array(n);for(let y=0;y<H;y++){let s=-1;for(let x=0;x<=W;x++){const on=x<W&&m[y*W+x];if(on&&s<0)s=x;if(!on&&s>=0){const len=Math.min(65535,x-s);for(let k=s;k<x;k++)run[y*W+k]=len;s=-1}}}
  const out=new Uint8Array(n);for(let x=0;x<W;x++){let s=-1;for(let y=0;y<=H;y++){const on=y<H&&m[y*W+x];if(on&&s<0)s=y;if(!on&&s>=0){const len=y-s;for(let k=s;k<y;k++){const i=k*W+x;out[i]=m[i]===1||(m[i]===2&&(len<=thin||run[i]<=thin))?1:0}s=-1}}}
  /* a wall drawn right at the picture's edge must not read as the picture's border */
  for(let x=0;x<W;x++){out[x]=out[W+x]=out[(H-1)*W+x]=out[(H-2)*W+x]=0}for(let y=0;y<H;y++){out[y*W]=out[y*W+1]=out[y*W+W-1]=out[y*W+W-2]=0}
  return out}
/* an outside wall drawn in pieces with windows between them. Each thick wall is followed along its line: where the wall colour stops but the strip still carries drawn lines (a window's frame and glass), the wall carries on and a window is noted; where the strip is plain floor (a real opening) it stops */
function flatBridge(plan,lum,mask,W,H,ps,L){const out=[],wins=plan.windows||(plan.windows=[]);const thick=plan.walls.filter(w=>w.t>=150),rest=plan.walls.filter(w=>w.t<150);const used=new Set();
  const band=(w,pos)=>{/* what the strip across the wall holds at one position along it: 2 wall, 1 drawn lines, 0 plain */const c0=Math.max(0,Math.round((w.c-w.t/2)/ps)),c1=Math.round((w.c+w.t/2)/ps),p=Math.round(pos/ps);let ink=0,mn=255,mx=0,cnt=0;for(let c=c0;c<=c1;c++){const x=w.o==='h'?p:c,y=w.o==='h'?c:p;if(x<0||y<0||x>=W||y>=H)continue;const i=y*W+x;cnt++;if(mask[i])ink++;const v=lum[i];if(v<mn)mn=v;if(v>mx)mx=v}
    if(!cnt)return 0;if(ink>=cnt*0.6)return 2;return mx-mn>=22||mn<=L+60?1:0};
  /* only an outside wall is followed: one with nothing drawn in the wall colour between it and the edge of the picture on one side. Inside the building a break in a wall is a doorway, not a window */
  const outer=w=>{const far=(w.o==='h'?H:W),c0=Math.round((w.c-w.t/2)/ps)-3,c1=Math.round((w.c+w.t/2)/ps)+3;return[-1,1].some(side=>{let clear=0;for(let k=1;k<=5;k++){const p=Math.round((w.a0+(w.a1-w.a0)*k/6)/ps);let hit=0;for(let c=side<0?c0:c1;c>=0&&c<far;c+=side){const x=w.o==='h'?p:c,y=w.o==='h'?c:p;if(x<0||y<0||x>=W||y>=H)break;if(mask[y*W+x])hit++}if(hit<=2)clear++}return clear>=4})};
  thick.sort((a,b)=>(b.a1-b.a0)-(a.a1-a.a0)).forEach(w=>{if(used.has(w))return;used.add(w);const n={o:w.o,c:w.c,t:w.t,a0:w.a0,a1:w.a1};if(!outer(w)){out.push(n);return}const lim=(w.o==='h'?W:H)*ps,step=ps;
    [1,-1].forEach(dir=>{let pos=dir>0?n.a1:n.a0,end=pos,plain=0,ws=null;while(pos>0&&pos<lim){pos+=dir*step;const k=band(n,pos);if(k===2){if(ws!=null){const a=Math.min(ws,pos),b=Math.max(ws,pos);if(b-a>=500&&b-a<=6500)wins.push({o:n.o,c:n.c,t:n.t,a0:a,a1:b});ws=null}end=pos;plain=0}else if(k===1){if(ws==null)ws=pos-dir*step;plain=0}else{plain+=step;if(plain>180)break}}
      if(dir>0)n.a1=end;else n.a0=end});
    /* pieces this wall now runs through are the same wall */
    thick.forEach(v=>{if(used.has(v)||v.o!==n.o||Math.abs(v.c-n.c)>Math.max(v.t,n.t)/2)return;if(v.a0>=n.a0-200&&v.a1<=n.a1+200)used.add(v)});out.push(n)});
  plan.walls=out.concat(rest);return plan}
/* how much a trace looks like the walls of a building: long thin runs count, and a trace made of a few fat blocks does not */
function planScore(p,ps){const W=(p.walls||[]).filter(w=>Math.abs(w.a1-w.a0)>=600);let s=0;
  W.forEach((w,i)=>{const L=w.a1-w.a0;/* a wall with another lying along its side is part of a filled block (a dark floor, a core shown solid), not a wall */let stacked=0;for(let k=0;k<W.length;k++){if(k===i)continue;const v=W[k];if(v.o!==w.o)continue;const gap=Math.abs(v.c-w.c)-(v.t+w.t)/2;if(gap>60)continue;const ov=Math.min(w.a1,v.a1)-Math.max(w.a0,v.a0);if(ov>0)stacked=Math.max(stacked,ov)}
    s+=(L-2*stacked)*Math.min(1,300/Math.max(60,w.t))});return s}
function binarize(lum,W,H,ps,D,opt){
  const n=W*H,B=Math.max(24,Math.min(128,Math.round(6*(D.tmax||350)/ps))),BW=Math.ceil(W/B),BH=Math.ceil(H/B);const bg=new Float32Array(BW*BH),hist=new Uint32Array(256);
  for(let bj=0;bj<BH;bj++)for(let bi=0;bi<BW;bi++){hist.fill(0);let cnt=0;const x0=bi*B,y0=bj*B,x1=Math.min(W,x0+B),y1=Math.min(H,y0+B);
    for(let y=y0;y<y1;y++){const row=y*W;for(let x=x0;x<x1;x++){hist[lum[row+x]]++;cnt++}}
    let acc=0,v=255;for(let k=255;k>=0;k--){acc+=hist[k];if(acc>=cnt*0.15){v=k;break}}bg[bj*BW+bi]=v}
  /* a block that is mostly ink takes the brightest of its neighbours */
  const bg2=new Float32Array(BW*BH);for(let bj=0;bj<BH;bj++)for(let bi=0;bi<BW;bi++){let m=0;for(let dj=-1;dj<=1;dj++)for(let di=-1;di<=1;di++){const i=bi+di,j=bj+dj;if(i<0||j<0||i>=BW||j>=BH)continue;m=Math.max(m,bg[j*BW+i])}bg2[bj*BW+bi]=m}
  const soft=opt&&opt.soft;const bin=new Uint8Array(n);
  const xi0=new Int32Array(W),xi1=new Int32Array(W),xt=new Float32Array(W);for(let x=0;x<W;x++){const fx=Math.max(0,Math.min(BW-1,(x+0.5)/B-0.5));xi0[x]=Math.floor(fx);xi1[x]=Math.min(BW-1,xi0[x]+1);xt[x]=fx-xi0[x]}
  for(let y=0;y<H;y++){const fy=Math.max(0,Math.min(BH-1,(y+0.5)/B-0.5)),j0=Math.floor(fy),j1=Math.min(BH-1,j0+1),ty=fy-j0;const r0=j0*BW,r1=j1*BW,row=y*W;
    for(let x=0;x<W;x++){const tx=xt[x],b=(bg2[r0+xi0[x]]*(1-tx)+bg2[r0+xi1[x]]*tx)*(1-ty)+(bg2[r1+xi0[x]]*(1-tx)+bg2[r1+xi1[x]]*tx)*ty;
      const thr=soft?b-Math.max(12,0.08*b):b-Math.max(28,0.3*b);bin[row+x]=lum[row+x]<thr?1:0}}
  return bin}
/* how far the drawing is turned from square, in degrees: the angle at which rows and columns of ink line up best */
function skewAngle(bin,W,H){
  const step=Math.max(1,Math.ceil(Math.max(W,H)/900));const xs=[],ys=[];for(let y=0;y<H;y+=step){const row=y*W;for(let x=0;x<W;x+=step)if(bin[row+x]){xs.push(x);ys.push(y)}}
  if(xs.length<200)return 0;const cx=W/2,cy=H/2,N=xs.length,bins=Math.ceil(Math.max(W,H)/step)+2;const hy=new Int32Array(bins*2),hx=new Int32Array(bins*2);
  const score=a=>{const s=Math.sin(a),c=Math.cos(a);hy.fill(0);hx.fill(0);for(let i=0;i<N;i++){const dx=xs[i]-cx,dy=ys[i]-cy;const y2=(-s*dx+c*dy)/step+bins,x2=(c*dx+s*dy)/step+bins;hy[y2|0]++;hx[x2|0]++}
    let v=0;for(let i=0;i<hy.length;i++)v+=hy[i]*hy[i]+hx[i]*hx[i];return v};
  let best=0,bv=-1;for(let d=-6;d<=6;d+=0.25){const v=score(d*Math.PI/180);if(v>bv){bv=v;best=d}}
  for(let d=best-0.25;d<=best+0.25;d+=0.05){const v=score(d*Math.PI/180);if(v>bv){bv=v;best=d}}
  /* only when it clearly beats square */
  return Math.abs(best)>=0.3&&bv>1.08*score(0)?best:0}
/* the ink mask turned by -deg about its centre, same size */
function rotateBin(bin,W,H,deg){const a=deg*Math.PI/180,s=Math.sin(a),c=Math.cos(a),cx=W/2,cy=H/2,out=new Uint8Array(W*H);
  for(let y=0;y<H;y++){const dy=y+0.5-cy;for(let x=0;x<W;x++){const dx=x+0.5-cx;const sx=Math.floor(c*dx-s*dy+cx),sy=Math.floor(s*dx+c*dy+cy);if(sx>=0&&sy>=0&&sx<W&&sy<H&&bin[sy*W+sx])out[y*W+x]=1}}return out}
async function runDetect(box){
  detBox=false;updateHint();render();
  const u=S.underlay;if(!u||!u.src)return toast('Load a floor plan first');
  const D=P.det;toast('Tracing walls…');await new Promise(r=>setTimeout(r,40));
  try{
    const img=await loadImg(u.src);const kx=img.naturalWidth/u.w;
    let ix0=0,iy0=0,ix1=u.w,iy1=u.h;
    if(box){ix0=Math.max(0,Math.floor((box.x0-u.x)/u.mpp));iy0=Math.max(0,Math.floor((box.y0-u.y)/u.mpp));ix1=Math.min(u.w,Math.ceil((box.x1-u.x)/u.mpp));iy1=Math.min(u.h,Math.ceil((box.y1-u.y)/u.mpp))}
    if(ix1-ix0<20||iy1-iy0<20)return toast('The box does not cover the floor plan');
    const cw=ix1-ix0,ch=iy1-iy0;
    /* working resolution: at least 8 px across the thinnest wall when the drawing can give it (a PDF is drawn again, sharper), at most 6000 px across */
    const MAXPX=6000;let f=Math.min(1,MAXPX/Math.max(cw,ch));
    const fromPdf=pdfDoc&&u.sc>0&&u.page>0&&u.name===pdfName+' · page '+u.page;
    if(fromPdf){const want=Math.max(4,D.tmin/8);f=Math.min(u.mpp/want,MAXPX/Math.max(cw,ch),Math.sqrt(2.4e7/(cw*ch)));if(f<1.15)f=Math.min(1,MAXPX/Math.max(cw,ch))}
    /* a small picture (a web floor plan) is enlarged so that thin walls are a few pixels wide */
    else if(u.mpp>=19){f=Math.min(3,u.mpp/12,MAXPX/Math.max(cw,ch),Math.sqrt(2.4e7/(cw*ch)));if(f<1.15)f=Math.min(1,MAXPX/Math.max(cw,ch))}
    const Wd=Math.max(1,Math.round(cw*f)),Hd=Math.max(1,Math.round(ch*f));
    const cv=document.createElement('canvas');cv.width=Wd;cv.height=Hd;const cx=cv.getContext('2d',{willReadFrequently:true});cx.fillStyle='#fff';cx.fillRect(0,0,Wd,Hd);
    if(fromPdf&&f>1){const page=await pdfDoc.getPage(u.page);const vp=page.getViewport({scale:u.sc*f,offsetX:-ix0*f,offsetY:-iy0*f});await page.render({canvasContext:cx,viewport:vp}).promise}
    else{if(f>1&&u.mpp>=24)cx.imageSmoothingEnabled=false;cx.drawImage(img,ix0*kx,iy0*kx,cw*kx,ch*kx,0,0,Wd,Hd)}
    const px=cx.getImageData(0,0,Wd,Hd).data,n=Wd*Hd,lum=new Uint8Array(n);
    for(let i=0,j=0;i<n;i++,j+=4)lum[i]=(px[j]*299+px[j+1]*587+px[j+2]*114)/1000;
    const ps=u.mpp/f,ox=u.x+ix0*u.mpp,oy=u.y+iy0*u.mpp;
    let bin=binarize(lum,Wd,Hd,ps,D);
    /* a scan or photo that is not quite square is straightened first; everything found is turned back at the end */
    const skew=skewAngle(bin,Wd,Hd);if(skew)bin=rotateBin(bin,Wd,Hd,skew);
    const sa=skew*Math.PI/180,rc=[ox+Wd/2*ps,oy+Hd/2*ps];
    const back=p=>{if(!skew)return p;const dx=p[0]-rc[0],dy=p[1]-rc[1];return[rc[0]+Math.cos(sa)*dx-Math.sin(sa)*dy,rc[1]+Math.sin(sa)*dx+Math.cos(sa)*dy]};
    let plan=detectPlan(bin,Wd,Hd,ps,D),single=false,soft=false;
    /* a rendered plan (flat colour fills: mid-grey walls on tinted floors) defeats a darker-than-the-background mask, because a dark floor tint reads as ink and a grey wall on a dark tint does not. For such a picture each strong grey level is tried as the wall colour and the trace that looks most like walls is kept */
    let flat=null;{const lv=flatLevels(lum,n);/*@dev-only*/if(window.__osp)window.__osp.flat=[];/*@end-dev-only*/
      if(lv.length){const base=planScore(plan,ps);let best=null;lv.forEach(L=>{const m=flatMask(lum,Wd,Hd,L.v,Math.max(2,Math.round(4*f)));const mm=skew?rotateBin(m,Wd,Hd,skew):m;const D2=Object.assign({},D,{tmax:Math.max(D.tmax||350,600),tmin:Math.min(D.tmin||75,50)});let p=detectPlan(mm,Wd,Hd,ps,D2);if(!skew&&p.walls.length>=4)p=flatBridge(p,lum,mm,Wd,Hd,ps,L.v);const sc=planScore(p,ps);/*@dev-only*/if(window.__osp)window.__osp.flat.push({level:L.v,share:+L.share.toFixed(3),walls:p.walls.length,score:Math.round(sc),base:Math.round(base)});/*@end-dev-only*/if(!best||sc>best.sc)best={p,sc,mm,L}});
        if(best&&best.sc>1.25*base&&best.p.walls.length>=4){plan=best.p;bin=best.mm;flat=best.L.v}}}
    /* nothing much: try light-grey ink, then walls drawn as single lines (a sketch) */
    if(plan.walls.length<3){const b2=binarize(lum,Wd,Hd,ps,D,{soft:true});const p2=detectPlan(skew?rotateBin(b2,Wd,Hd,skew):b2,Wd,Hd,ps,D);if(p2.walls.length>=3){plan=p2;bin=skew?rotateBin(b2,Wd,Hd,skew):b2;soft=true}}
    if(plan.walls.length<8){const p2=detectPlan(bin,Wd,Hd,ps,Object.assign({},D,{_single:true}));if(p2.walls.length>=Math.max(3,2*plan.walls.length)){plan=p2;single=true}}
    const found=plan.walls;/*@dev-only*/if(window.__osp)window.__osp.last={bin,lum,Wd,Hd,ps,ox,oy,skew,f,fromPdf,plan};/*@end-dev-only*/
    if(!found.length&&!plan.cols.length){toast('No walls found. Check the scale and the wall thickness range, or draw a tighter box.');return}
    let walls=found.map(w=>({id:uid(),t:'wall',det:true,closed:false,th:w.t,gid:null,pts:w.o==='h'?[[ox+w.a0,oy+w.c],[ox+w.a1,oy+w.c]]:[[ox+w.c,oy+w.a0],[ox+w.c,oy+w.a1]]}))
      .concat((plan.angled||[]).map(w=>({id:uid(),t:'wall',det:true,closed:false,th:w.t,gid:null,pts:[[ox+w.a[0],oy+w.a[1]],[ox+w.b[0],oy+w.b[1]]]})));
    /* running it again replaces the earlier trace in the same area, so walls and rooms never stack up */
    const inArea=o=>{if(!box)return true;const b=objBox(o),cx=(b.x0+b.x1)/2,cy=(b.y0+b.y1)/2;return cx>=box.x0&&cx<=box.x1&&cy>=box.y0&&cy<=box.y1};
    const keepObjs=S.objs.filter(o=>!(o.det&&inArea(o)));const replaced=S.objs.length-keepObjs.length;
    const doors=D.doors!==false?detectDoors(found,bin,Wd,Hd,ps,D).map(dd=>doorFromDetect(dd,ox,oy)):[];
    /* a small group of walls on its own with no door or window in it is a title block, a legend or a table, not a building */
    {const segs=walls.map(w=>({a:w.pts[0],b:w.pts[1],th:w.th}));const n=segs.length,par=segs.map((_,i)=>i);const find=i=>par[i]===i?i:(par[i]=find(par[i]));
      const touch=(p,q)=>{const r=(p.th+q.th)/2+100;if(segDist(p.a[0],p.a[1],q.a,q.b)<=r||segDist(p.b[0],p.b[1],q.a,q.b)<=r||segDist(q.a[0],q.a[1],p.a,p.b)<=r||segDist(q.b[0],q.b[1],p.a,p.b)<=r)return true;
        /* two pieces of one wall either side of an opening */
        const ph=Math.abs(p.a[1]-p.b[1])<1,qh=Math.abs(q.a[1]-q.b[1])<1;if(ph!==qh)return false;const pc=ph?p.a[1]:p.a[0],qc=qh?q.a[1]:q.a[0];if(Math.abs(pc-qc)>Math.max(p.th,q.th)/2)return false;
        const P=ph?[p.a[0],p.b[0]]:[p.a[1],p.b[1]],Q=qh?[q.a[0],q.b[0]]:[q.a[1],q.b[1]];const gap=Math.max(Math.min(...Q)-Math.max(...P),Math.min(...P)-Math.max(...Q));return gap<=D.gap+300};
      for(let i=0;i<n;i++)for(let j=i+1;j<n;j++)if(touch(segs[i],segs[j]))par[find(i)]=find(j);
      const len=new Map(),bb=new Map();segs.forEach((s,i)=>{const k=find(i);len.set(k,(len.get(k)||0)+Math.hypot(s.b[0]-s.a[0],s.b[1]-s.a[1]));const B=bb.get(k)||{x0:1e12,y0:1e12,x1:-1e12,y1:-1e12};[s.a,s.b].forEach(p=>{B.x0=Math.min(B.x0,p[0]);B.y0=Math.min(B.y0,p[1]);B.x1=Math.max(B.x1,p[0]);B.y1=Math.max(B.y1,p[1])});bb.set(k,B)});
      let big=0,bigK=null;len.forEach((v,k)=>{if(v>big){big=v;bigK=k}});const MB=bb.get(bigK);
      const hasOpening=k=>doors.concat(plan.windows.map(w=>({x:w.o==='h'?ox+(w.a0+w.a1)/2:ox+w.c,y:w.o==='h'?oy+w.c:oy+(w.a0+w.a1)/2}))).some(d=>segs.some((s,i)=>find(i)===k&&segDist(d.x,d.y,s.a,s.b)<=s.th+300));
      const inside=k=>{const B=bb.get(k),m=D.tmax;return MB&&B.x0>=MB.x0-m&&B.x1<=MB.x1+m&&B.y0>=MB.y0-m&&B.y1<=MB.y1+m};
      const drop=new Set([...len.keys()].filter(k=>k!==bigK&&len.get(k)<0.2*big&&!hasOpening(k)&&!inside(k)));
      if(drop.size)walls=walls.filter((w,i)=>!drop.has(find(i)))}
    const cols=plan.cols.map(c=>makeColumn(c.round,c.w,c.d,ox+c.x,oy+c.y,true));
    /* windows found in the drawing, skipping any that a detected door already fills */
    const wins=D.wins===false?[]:plan.windows.filter(w=>{const L=w.a1-w.a0,m=(w.a0+w.a1)/2,cx=w.o==='h'?ox+m:ox+w.c,cy=w.o==='h'?oy+w.c:oy+m;return!doors.some(d=>Math.hypot(d.x-cx,d.y-cy)<Math.max(d.w,L)/2)}).map(w=>{const m=(w.a0+w.a1)/2,o=makeWindow(Object.assign({},WIN_DEF,{w:w.a1-w.a0}),w.o==='h'?[ox+m,oy+w.c]:[ox+w.c,oy+m],w.o==='h'?0:90,w.t);o.det=true;return o});
    let rooms=[];
    if(D.rooms){let n2=keepObjs.filter(o=>o.t==='room').length;
      /* rooms are traced while the walls are still square, then turned with them */
      const own=keepObjs.filter(o=>o.t==='wall'&&!o.site);
      rooms=roomsFromWalls((skew?[]:own).concat(walls),{gap:D.gap,keep:skew?[]:keepObjs}).map(pts=>({id:uid(),t:'room',name:'Room '+(++n2),pts,nowall:true,det:true,gid:null}))}
    if(skew){const deg=skew;walls.forEach(w=>w.pts=w.pts.map(back));rooms.forEach(r=>r.pts=r.pts.map(back));
      cols.concat(doors,wins).forEach(o=>{const p=back([o.x,o.y]);o.x=p[0];o.y=p[1];o.r=((Math.round(num(o.r,0)+deg)%360)+360)%360})}
    walls.forEach(w=>w.pts=w.pts.map(p=>[Math.round(p[0]),Math.round(p[1])]));rooms.forEach(r=>r.pts=r.pts.map(p=>[Math.round(p[0]),Math.round(p[1])]));
    cols.concat(doors,wins).forEach(o=>{o.x=Math.round(o.x);o.y=Math.round(o.y)});
    /* skip walls you already drew yourself in the same place */
    const own=keepObjs.filter(o=>o.t==='wall'&&!o.site);
    walls=walls.filter(w=>{const[a,b]=w.pts;return!own.some(o=>wallSegs(o).some(([p,q])=>{if(segDist(a[0],a[1],p,q)>Math.max(o.th,w.th)/2||segDist(b[0],b[1],p,q)>Math.max(o.th,w.th)/2)return false;return true}))});
    /* a drawing that has been turned with the plan is traced square, then the result is turned to lie on it */if(u.rot){const ucx=u.x+u.w*u.mpp/2,ucy=u.y+u.h*u.mpp/2;[rooms,walls,cols,doors,wins].forEach(a=>a.forEach(o=>turnObj(o,ucx,ucy,u.rot)))}
    walls.forEach(w=>wtNew(w));checkpoint();S.objs=keepObjs.concat(rooms,walls,cols,doors,wins);sel.clear();clashDirty=true;
    if(LY('under')&&S.underlay.op>0.45){S.underlay.op=0.35;updateUnderImg()}
    render();renderInspector();renderUnderPanel();
    const notes=[];if(skew)notes.push(`drawing straightened by ${Math.abs(skew).toFixed(1)}°`);if(single)notes.push('walls read as single lines');if(flat!=null)notes.push('read as a colour plan: walls taken by their grey, outside walls followed through their windows; doors drawn as pale swings are not found');if(soft)notes.push('light ink');
    toast(`Traced ${walls.length} walls, ${cols.length} columns, ${doors.length} doors, ${wins.length} windows${D.rooms?` and ${rooms.length} rooms`:''}${replaced?' (replacing the earlier trace here)':''}${notes.length?' · '+notes.join(', '):''}. Check them against the drawing. Undo removes them.`);
  }catch(e){console.error(e);toast('Detection failed: '+(e.message||e))}
}

