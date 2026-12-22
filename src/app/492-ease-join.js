/* ================= services: a run drawn from or to another run joins it ================= */
/* With the Services tool on, a click near the end of a run of the same family (a sprinkler main and its branches are one, svcFam) lands on that end, and a click on its
   side lands on its centre line, marked as SketchUp marks an endpoint (a square) and an edge (a square on its corner). The line then takes the level of the
   run it joins, so the two meet; before, a new run always came in at its system's starting level. Alt turns the snap off, as it does for every other.
   Geometry only: where a branch may come off a main, and at what level, is not judged here. */
function svcJoinRuns(sys){const f=svcFam(sys);return S.objs.filter(o=>visible(o)&&(svcRun(o)&&svcHas(o.sys)?svcFam(o.sys)===f:isRiser(o)&&svcFam(svcSys(o))===f))}
const svcJoinMark=(p,end)=>{const r=fs(6);return end?`<rect class="snapv" data-join="end" x="${p[0]-r}" y="${p[1]-r}" width="${r*2}" height="${r*2}"/>`:`<path class="snapv" data-join="side" d="M${p[0]-r} ${p[1]}L${p[0]} ${p[1]-r}L${p[0]+r} ${p[1]}L${p[0]} ${p[1]+r}Z"/>`};
/* the place to snap to near w, or null. axis: the line being drawn is locked across ('x') or down ('y'), so only a place on that line will do */
function svcJoinSnap(w,opt){const tol=(TOUCH?20:10)/V.k,ax=opt&&opt.axis,L=svcJoinRuns(svcSpec().sys),near=p=>Math.hypot(p[0]-w[0],p[1]-w[1]),on=p=>!ax||Math.abs(p[ax==='x'?1:0]-w[ax==='x'?1:0])<0.6;let b=null;
  const last=polyPts&&polyPts.length?polyPts[polyPts.length-1]:null,own=p=>last&&Math.hypot(p[0]-last[0],p[1]-last[1])<1;
  L.forEach(o=>{(isRiser(o)?[[o.x,o.y]]:[o.pts[0],o.pts[o.pts.length-1]]).forEach(p=>{const d=near(p);if(d<tol&&on(p)&&!own(p)&&(!b||d<b.d))b={d,p}})});if(b)return{p:[b.p[0],b.p[1]],g:svcJoinMark(b.p,true)};
  L.forEach(o=>{if(isRiser(o))return;const reach=Math.max(tol,(+o.w||0)/2);for(let i=0;i<o.pts.length-1;i++){const A=o.pts[i],B=o.pts[i+1],dx=B[0]-A[0],dy=B[1]-A[1],L2=dx*dx+dy*dy;if(L2<1)continue;let t;
    if(ax){const k=ax==='x'?1:0,dk=k?dy:dx;if(Math.abs(dk)<1)continue;t=(w[k]-A[k])/dk}else t=((w[0]-A[0])*dx+(w[1]-A[1])*dy)/L2;if(t<0||t>1)continue;const p=[A[0]+dx*t,A[1]+dy*t],d=near(p);if(d<reach&&!own(p)&&(!b||d<b.d))b={d,p}}});
  /* whole millimetres where the run lies straight across or down, so nothing is left a fraction off it */return b?{p:b.p.map(v=>Math.round(v*1000)/1000),g:svcJoinMark(b.p,false)}:null}
/* the run a point stands on: {o, t along it, e the end it is on, or -1 for its side} */
function svcJoinAt(p,sys,not){let b=null;svcJoinRuns(sys).forEach(o=>{if(isRiser(o)||!svcPiece(o)||(not&&not.has(o.id)))return;const[A,B]=o.pts,dx=B[0]-A[0],dy=B[1]-A[1],L=Math.hypot(dx,dy);if(L<1)return;const t=((p[0]-A[0])*dx+(p[1]-A[1])*dy)/L/L,d=Math.abs((p[0]-A[0])*dy-(p[1]-A[1])*dx)/L;if(d>1||t*L<-1||t*L>L+1)return;
    const e=t*L<1?0:(1-t)*L<1?1:-1,r={o,t:Math.max(0,Math.min(1,t)),e,k:(e>=0?2:0)+(o.sys===sys?1:0)};if(!b||r.k>b.k)b=r});return b}
/* a drain falls toward its last point. Drawn outward from the side or the high end of another drain, the water runs the other way: the line is turned round */
function svcJoinTurn(out){if(!out.length||out[0].sys!=='dr')return out;const a=svcJoinAt(out[0].pts[0],'dr');if(!a)return out;const F=svcFall(a.o);if(a.e>=0&&!(F&&F.low!==a.e))return out;out.reverse().forEach(o=>o.pts.reverse());return out}
/* the level: the new line moves up or down as one so the joined end meets the run. Returns what was joined, for the message */
function svcJoinLevel(out){if(!out.length)return null;const n=out[0],m=out[out.length-1],ids=new Set(out.map(o=>o.id)),a=svcJoinAt(n.pts[0],n.sys,ids),b=svcJoinAt(m.pts[1],m.sys,ids);const J=n.sys==='dr'&&b&&!(a&&a.e>=0)?b:a||b;if(!J)return null;
  const want=(q,o,e)=>{const r=svcLvAt(q.o,q.t),l=svcLevel(o).e[e];/* end to end in one system: undersides meet, as a bend needs */if(q.e>=0&&q.o.sys===o.sys)return r.bot-l.bot;/* a branch: left alone where it already comes in within the depth of the run, else centre to centre */if(l.bot>=r.bot-0.5&&l.top<=r.top+0.5)return 0;return(r.bot+r.top-l.bot-l.top)/2};
  const d=J===a?want(a,n,0):want(b,m,1);if(Math.abs(d)>=0.5)out.forEach(o=>{const l=svcLevel(o);svcSetHi(o,Math.max(0,l.bot+d),l.by,l.sof)});
  const K=J===a?b:a,off=K&&!(K.e>=0&&K.o.sys===n.sys)?Math.abs(K===a?want(a,n,0):want(b,m,1)):0;return{o:J.o,d,off}}
function svcJoinSaid(j){if(j&&(Math.abs(j.d)>=0.5||j.off>=0.5))toast(`Joined to the ${svcRunName(j.o)}${Math.abs(j.d)>=0.5?', at its level':''}${j.off>=0.5?`. The other end meets a run ${fmt(j.off)} mm higher or lower: set its level in Details`:''}`)}
