/* ================= services: the router ================= */
/* Workstream mech, 22 Dec 2026. svcRouteFloor(opts) lays out ONE system on ONE floor from points alone: a main along the corridor or the longest clear
   line, and a branch from it to every point, all joined with tees. It is a plain function: it reads nothing from the plan, changes nothing, and knows no
   system, so any stream may call it (the electrical stream may use it for trays). All numbers are mm.

     svcRouteFloor({
       src:    [[x,y],...]                 where the system starts: risers or plant (one tree, joined to all of them)
       to:     [{x,y,q?,end?},...]         the points to reach. q: how much each needs, any unit (default 1). end: a run must END there (a drop to a fitting)
       w, bw:  width of the main and of a branch
       solids: [{x0,y0,x1,y1},...]         boxes at the system's level it must keep out of (columns, stairs, other systems' devices)
       runs:   [{a,b,w},...]               other systems' runs at the same level: crossing one is allowed but dear, running along inside one is not
       cost:   (x,y)=>n                    how dear a millimetre is there: 1 ordinary, below 1 preferred (a corridor), 30 or more avoid
       spine:  true                        look for a main line; false: only branches (short systems, drains)
       lines:  [{v:true|false,c},...]      preferred main lines, for example the centre lines of corridors (v: a vertical line x=c)
       turn:   300                         what a bend costs, as mm of run
       snap:   60                          points nearer than this to one line share it
       jog:    false                       true: no two branches meet a line from its two sides less than a width apart, no way steps aside by less than its
                                           own width, and none turns within two widths of where it joins what is laid (a wide duct would run into itself)
       aside:  false                       true: ways round a solid step aside by at least the run's width
       cross:  4000                        what crossing another system's run costs, as mm of run: more for a pipe that cannot dip under it (a drain)
       solid:  40000                       what a step through a solid costs, as mm of run
       fine:   false                       true: the cost is read close to both ends of every step too, so a step that ends just inside a dear room is seen
       clear:  0                           how far a turn keeps from another system's run (a dip under it needs the length); 1.2 widths at least
       snapTo: 60                          points nearer than this to a start's own line go onto it (default: snap)
       dev:    {h, solids}                 the device each point carries, half its size: a point is moved onto a line only where it stays clear of these
     }) -> { runs:[{a,b,main,load,d0,d1}], at:[[x,y]|null for each "to"], left:[index of each "to" not reached], spine:{v,c}|null, len }
       a run is one straight piece; load is the q it carries at its upstream end; d0 and d1 are how far its ends are from the start along the tree
       (a falling pipe takes its levels from them)

   How. The possible places are where the lines through the points, the starts, the preferred lines and the edges of the solids cross. Each point is
   joined by the cheapest path to what is already laid (Dijkstra from the point outwards, stopping at the first laid place), nearest points first, so
   branches share pipe. Solids and other systems are costs, not walls: where there is no way round, the run goes through and the clash check says so.
   DRAWING ONLY: the costs below are the app's own weights for a tidy layout, from no code. */
const SVC_RT={solid:40000,cross:4000,along:60,gap:25,pref:0.55,side:1.5};
/* one of the parts long work is done in, when it is (480-interview-g-breathe.js) */
const svcRouteFloor=o=>breathPart('route',()=>svcRouteOne(o));
function svcRouteOne(o){
  const w=o.w||100,bw=o.bw||w,turn=o.turn==null?300:o.turn,snap=o.snap||60,src=o.src||[],to=o.to||[],cost=o.cost||(()=>1),R=v=>Math.round(v),XC=o.cross||SVC_RT.cross,XS=o.solid||SVC_RT.solid;
  /* the lines: the starts and preferred lines first (never moved), then the points (near ones share), then ways round the solids */
  const axis=k=>{const L=[],near=(v,t)=>{let b=null;for(const q of L)if(Math.abs(q-v)<=t&&(b==null||Math.abs(q-v)<Math.abs(b-v)))b=q;return b},put=(v,t)=>{v=R(v);if(near(v,t)==null)L.push(v)};
    src.forEach(p=>put(p[k],0.5));(o.lines||[]).forEach(l=>{if((l.v?0:1)===k)put(l.c,snap)});/* a point nearly in line with the start goes in line with it: two branches side by side at one tee would run into each other */const ln=src.map(p=>R(p[k])),stp=o.snapTo||snap;/* unless the device it carries would then stand in a solid: then it keeps a line of its own */const dh=(x,y)=>!!o.dev&&o.dev.solids.some(s=>s.x0<x+o.dev.h&&s.x1>x-o.dev.h&&s.y0<y+o.dev.h&&s.y1>y-o.dev.h),bad=(q,u)=>q!=null&&(k?dh(u,q):dh(q,u));
    to.slice().sort((a,b)=>k?a.y-b.y:a.x-b.x).forEach(t=>{const v=k?t.y:t.x,u=k?t.x:t.y;if(o.dev&&!dh(t.x,t.y)&&(bad(ln.find(q=>Math.abs(q-v)<=stp),u)||bad(near(R(v),snap),u))){put(v,0.5);return}if(!ln.some(q=>Math.abs(q-v)<=stp))put(v,snap)});
    const m=Math.max(w,bw)/2+SVC_RT.gap+5;/* jog: a step aside narrower than the run is wide makes the two halves overlap, so the way round a solid lies at least a width off every line near it */
    const off=(v,d)=>{if(o.aside)for(let i=0;i<8;i++){const q=L.find(q=>Math.abs(q-v)>0.5&&Math.abs(q-v)<w+20);if(q==null)break;v=q+d*(w+21)}return v};
    (o.solids||[]).forEach(s=>{if(o.aside){put(off(R((k?s.y0:s.x0)-m),-1),0.5);put(off(R((k?s.y1:s.x1)+m),1),0.5);return}put((k?s.y0:s.x0)-m,Math.max(100,snap));put((k?s.y1:s.x1)+m,Math.max(100,snap))});
    return{L:L.sort((a,b)=>a-b),near}};
  const AX=axis(0),AY=axis(1),X=AX.L,Y=AY.L,nx=X.length,ny=Y.length,N=nx*ny,id=(i,j)=>j*nx+i,P=n=>[X[n%nx],Y[(n/nx)|0]];
  const nodeAt=(x,y,t)=>{const a=AX.near(R(x),t),b=AY.near(R(y),t);return a==null||b==null?-1:id(X.indexOf(a),Y.indexOf(b))};
  const S0=src.map(p=>nodeAt(p[0],p[1],1)),ST=o.snapTo||snap,LX=src.map(p=>R(p[0])),LY=src.map(p=>R(p[1])),pull=(v,L)=>{let b=v,d=ST+1;L.forEach(q=>{if(Math.abs(q-v)<d){d=Math.abs(q-v);b=q}});return b},dc=n=>{if(!o.dev||n<0)return true;const p=P(n),h=o.dev.h;return!o.dev.solids.some(s=>s.x0<p[0]+h&&s.x1>p[0]-h&&s.y0<p[1]+h&&s.y1>p[1]-h)},T=to.map(t=>{const a=pull(t.x,LX),b=pull(t.y,LY),c=[[a,b],[t.x,b],[a,t.y],[t.x,t.y]].map(([x,y])=>nodeAt(x,y,snap+1));return c.find(n=>n>=0&&dc(n))??c[0]});
  const inTree=new Uint8Array(N),adj=new Map(),own=[new Map(),new Map()],OW=Math.max(w,bw)+21/* the pieces laid, by strips across: only those near are looked at */,edges=new Map();/* edges: 'a|b' (a<b) -> main? */
  /* the price of the step from node n to its neighbour, for a pipe of width pw: kept, since the plan does not change while routing */
  /* what lies along the line of a step, in the order it was given: the same few are met by every step on that line */const near2=new Map(),byLine=(vert,c,g)=>{const k=(vert?'v':'h')+c+'|'+g;let L=near2.get(k);if(!L){const lo=c-g,hi=c+g;near2.set(k,L=[(o.solids||[]).filter(s=>vert?s.x0<hi&&s.x1>lo:s.y0<hi&&s.y1>lo),(o.runs||[]).filter(r=>{const i=vert?0:1;return Math.min(r.a[i],r.b[i])-r.w/2<hi&&Math.max(r.a[i],r.b[i])+r.w/2>lo})])}return L};
  /* a place for each step (to the right or up, wide or narrow), NaN until it is asked for: they are asked for millions of times */const memo=new Float64Array(N*4).fill(NaN);
  function price(n,m,pw){const lo=Math.min(n,m),hi=Math.max(n,m),k=(lo*2+(hi===lo+1?0:1))*2+(pw===w?1:0);let v=memo[k];if(v===v)return v;const a=P(lo),b=P(hi),L=Math.hypot(b[0]-a[0],b[1]-a[1]),vert=a[0]===b[0],g=pw/2+SVC_RT.gap;
    let f=0;const ns=o.fine?7:L>4000?5:L>800?3:1;for(let i=0;i<ns;i++){const t=o.fine?0.02+i*0.16:(i+0.5)/ns,x=a[0]+(b[0]-a[0])*t,y=a[1]+(b[1]-a[1])*t,e=pw/2;/* both edges, so a run on the line between two rooms counts the dearer */f+=Math.max(cost(x-(vert?e:0),y-(vert?0:e)),cost(x+(vert?e:0),y+(vert?0:e)))/ns}v=L*f;
    const x0=a[0]-(vert?g:0),x1=b[0]+(vert?g:0),y0=a[1]-(vert?0:g),y1=b[1]+(vert?0:g);
    const[sn,rn]=byLine(vert,vert?a[0]:a[1],g);for(const s of sn)if(s.x0<x1&&s.x1>x0&&s.y0<y1&&s.y1>y0)v+=XS;
    for(const r of rn){const rx0=Math.min(r.a[0],r.b[0])-r.w/2,rx1=Math.max(r.a[0],r.b[0])+r.w/2,ry0=Math.min(r.a[1],r.b[1])-r.w/2,ry1=Math.max(r.a[1],r.b[1])+r.w/2;if(rx0>=x1||rx1<=x0||ry0>=y1||ry1<=y0)continue;
      const dx=Math.abs(r.b[0]-r.a[0]),dy=Math.abs(r.b[1]-r.a[1]),par=vert?dy>dx*3:dx>dy*3;
      if(par){const ov=vert?Math.min(y1,ry1)-Math.max(y0,ry0):Math.min(x1,rx1)-Math.max(x0,rx0);v+=XC+ov*SVC_RT.along}
      else{const len=vert?Math.min(b[1],ry1)-Math.max(a[1],ry0):Math.min(b[0],rx1)-Math.max(a[0],rx0),full=vert?ry1-ry0:rx1-rx0;/* shared between the steps that make up one crossing */v+=XC*Math.max(0.05,Math.min(1,len/Math.max(1,full)))}}
    memo[k]=v;return v}
  /* the same system's own pieces: a second pipe beside one already laid, nearer than their widths, is never wanted */
  function beside(n,m,pw){if(!own[X[n%nx]===X[m%nx]?0:1].size)return 0;const a=P(Math.min(n,m)),b=P(Math.max(n,m)),vert=a[0]===b[0],k=vert?0:1,c=a[k],l=1-k;let v=0;const s=Math.floor(c/OW);for(let i=s-1;i<=s+1;i++)for(const q of own[k].get(i)||[]){const d=Math.abs(q.c-c);if(d>=(q.w+pw)/2+20)continue;const ov=Math.min(b[l],q.t1)-Math.max(a[l],q.t0);if(ov>1)v+=ov*SVC_RT.along*(d?1:0.2);else if(o.jog&&d>1&&ov>-w)v+=XC*3}return v}
  /* a turn on top of another system's run cannot be offset, so it is dear */
  /* kept by the width too: a branch is thinner than the main. Kept by the place alone, what a branch paid hung on whether the main's way had been looked for in the same go or was ready from the one before (breathPart), so a slow machine laid other pipes than a quick one */const tm=new Float64Array(N*2).fill(NaN);function turnAt(n,pw){const tk=n*2+(pw===w?1:0);let v=tm[tk];if(v!==v){const p=P(n),g=Math.max(pw*1.2,o.clear||0);v=turn;for(const r of o.runs||[]){const m=r.w/2+g;if(p[0]>Math.min(r.a[0],r.b[0])-m&&p[0]<Math.max(r.a[0],r.b[0])+m&&p[1]>Math.min(r.a[1],r.b[1])-m&&p[1]<Math.max(r.a[1],r.b[1])+m){v+=XC*2;break}}tm[tk]=v}return v}
  const D=new Float64Array(N*2),from=new Int32Array(N*2),seen=new Int32Array(N*2);let run=0;
  /* the cheapest way from node s to the first node goal() takes: [nodes] from s, or null */
  /* each way found is a part of its own: a route to many points is long */const search=(...a)=>breathPart('way',()=>search1(...a));
  /* the heap: costs and states side by side in plain arrays, kept from one search to the next. The comparisons are the ones it always made, so equal costs still come out in the same order */let hD=new Float64Array(1024),hQ=new Int32Array(1024);
  function search1(s,goal,pw,bias){run++;let hn=0;const push=(d,q)=>{if(hn===hD.length){const a=new Float64Array(hn*2),b=new Int32Array(hn*2);a.set(hD);b.set(hQ);hD=a;hQ=b}let i=hn++;while(i){const p=(i-1)>>1;if(hD[p]<=d)break;hD[i]=hD[p];hQ[i]=hQ[p];i=p}hD[i]=d;hQ[i]=q},drop=()=>{const d=hD[--hn],q=hQ[hn];if(!hn)return;let i=0;for(;;){let c=2*i+1;if(c>=hn)break;if(c+1<hn&&hD[c+1]<hD[c])c++;if(hD[c]>=d)break;hD[i]=hD[c];hQ[i]=hQ[c];i=c}hD[i]=d;hQ[i]=q};
    const set=(q,d,f)=>{if(seen[q]===run&&D[q]<=d)return;seen[q]=run;D[q]=d;from[q]=f;push(d,q)};set(s*2,0,-1);set(s*2+1,0,-1);
    const go=(n,m,dd,d,q,dir)=>{let c=price(n,m,pw)+beside(n,m,pw);if(bias)c*=bias(n,m,dd);if(o.jog)c+=tight(q,n,m,dir,dd,pw);set(m*2+dd,d+c+(dd!==dir&&n!==s?turnAt(n,pw):0),q)};
    while(hn){const d=hD[0],q=hQ[0];drop();if(D[q]<d)continue;const n=q>>1,dir=q&1;if(goal(n)){const out=[];let c=q;while(c>=0){const m=c>>1;if(out[out.length-1]!==m)out.push(m);c=from[c]}return out.reverse()}
      const i=n%nx,j=(n/nx)|0;if(i>0)go(n,n-1,0,d,q,dir);if(i<nx-1)go(n,n+1,0,d,q,dir);if(j>0)go(n,n-nx,1,d,q,dir);if(j<ny-1)go(n,n+nx,1,d,q,dir)}
    return null}
  /* the way taken so far bends too soon: q is the state it is in at n, coming along dir and going on to m along dd */
  function tight(q,n,m,dir,dd,pw){const on=dd===dir,join=inTree[m]&&(adj.get(m)||[]).some(z=>{const a=P(z),b=P(m);return(a[0]===b[0]?1:0)!==dd});if(on?!join:n===m)return 0;let v=0;
    /* how long the straight before this step is, or -1 when it goes back to where the way began */const back=c=>{let e=c;while(e>=0&&(e&1)===dir){const f=from[e];if(f<0)return-1;if((f&1)!==dir)break;e=f}const f=from[e];if(f<0||from[f]<0)return-1;const a=P(f>>1),b=P(n);return Math.abs(a[0]-b[0])+Math.abs(a[1]-b[1])};
    const s=back(q),a=P(n),b=P(m),st=Math.abs(a[0]-b[0])+Math.abs(a[1]-b[1]);if(!on&&s>=0&&s<pw+20)v+=XC*3;if(join){const l=on?s<0?-1:s+st:from[q]<0?-1:st;if(l>=0&&l<2*pw+20)v+=XC*3}return v}
  function lay(path,main){if(!path)return;for(let i=0;i<path.length;i++){inTree[path[i]]=1;if(!i)continue;const a=Math.min(path[i-1],path[i]),b=Math.max(path[i-1],path[i]),k=a+'|'+b;if(edges.has(k))continue;edges.set(k,!!main);[[a,b],[b,a]].forEach(([p,q])=>{let l=adj.get(p);if(!l)adj.set(p,l=[]);l.push(q)});
      const pa=P(a),pb=P(b),vk=pa[0]===pb[0]?0:1;const s=Math.floor(pa[vk]/OW);if(!own[vk].has(s))own[vk].set(s,[]);own[vk].get(s).push({c:pa[vk],t0:pa[1-vk],t1:pb[1-vk],w:main?w:bw})}}
  const root=S0[0];if(root==null||root<0)return{runs:[],at:to.map(()=>null),left:to.map((_,i)=>i),spine:null,len:0};
  inTree[root]=1;
  /* ---- the main line: the line along which the branches come out shortest, the corridor preferred ---- */
  let spine=null;
  if(o.spine&&to.length>1){let best=null;const pref=l=>(o.lines||[]).some(q=>!!q.v===l.v&&Math.abs(q.c-l.c)<=snap);
    [true,false].forEach(v=>{const k=v?0:1,g=new Map();to.forEach(t=>{const al=v?t.y:t.x,c=v?t.x:t.y,q=R(al/200);let e=g.get(q);if(!e)g.set(q,e=[]);e.push(c)});
      const al=to.map(t=>v?t.y:t.x).concat(src[0][1-k]),lo=Math.min(...al),hi=Math.max(...al),cand=new Set((k?Y:X).filter(c=>(o.lines||[]).some(q=>!!q.v===v&&Math.abs(q.c-c)<=snap)||to.some(t=>Math.abs((v?t.x:t.y)-c)<=snap)));
      cand.forEach(c=>{let s=(hi-lo)+Math.abs(src[0][k]-c);g.forEach(l=>{let a=0,b=0;l.forEach(q=>{a=Math.max(a,c-q);b=Math.max(b,q-c)});s+=a+b+(a>1?turn:0)+(b>1?turn:0)});
        for(let i=0;i<=16;i++){const t=lo+(hi-lo)*i/16;s+=(Math.min(40,v?cost(c,t):cost(t,c))-1)*(hi-lo)/17}
        for(const q of o.solids||[]){if(v?q.x0<c+w/2&&q.x1>c-w/2&&q.y0<hi&&q.y1>lo:q.y0<c+w/2&&q.y1>c-w/2&&q.x0<hi&&q.x1>lo)s+=XS/4}
        for(const q of o.runs||[]){const dx=Math.abs(q.b[0]-q.a[0]),dy=Math.abs(q.b[1]-q.a[1]);if(v?dy>dx&&Math.abs(q.a[0]-c)<(q.w+w)/2:dx>dy&&Math.abs(q.a[1]-c)<(q.w+w)/2)s+=Math.max(dx,dy)}
        if(pref({v,c}))s*=SVC_RT.pref;if(!best||s<best.s)best={s,v,c}})});
    if(best){const v=best.v,k=v?0:1,on=n=>(v?P(n)[0]:P(n)[1])===best.c,al=n=>v?P(n)[1]:P(n)[0],pj=T.filter(n=>n>=0).map(al),lo=Math.min(...pj),hi=Math.max(...pj),end=q=>v?nodeAt(best.c,q,1):nodeAt(q,best.c,1);
      if(hi-lo>1){spine={v,c:best.c};const bias=(n,m,dd)=>dd===(v?1:0)&&on(n)&&on(m)?0.5:1;
        if(!on(root))lay(search(root,n=>on(n)&&al(n)>=lo&&al(n)<=hi,w,null),true);
        [lo,hi].forEach(q=>{const e=end(q);if(e>=0&&!inTree[e])lay(search(e,n=>inTree[n],w,bias),true)})}}}
  /* further starts (a second riser) join the tree */S0.slice(1).forEach(n=>{if(n>=0&&!inTree[n])lay(search(n,m=>inTree[m],w,null),true)});
  /* ---- the branches: nearest to what is laid first ---- */
  const dist=t=>spine?Math.abs((spine.v?t.x:t.y)-spine.c):Math.hypot(t.x-src[0][0],t.y-src[0][1]),order=to.map((_,i)=>i).sort((a,b)=>dist(to[a])-dist(to[b])||a-b),left=[],side=spine?(n,m,dd)=>dd===(spine.v?1:0)?SVC_RT.side:1:null;
  order.forEach(i=>{const n=T[i];if(n<0){left.push(i);return}if(inTree[n])return;const p=search(n,m=>inTree[m],bw,side);if(p)lay(p,false);else left.push(i)});
  /* ---- cut back what leads nowhere ---- */
  const keep=new Set([...S0,...T]);let again=true;while(again){again=false;for(const[n,l]of adj)if(l.length===1&&!keep.has(n)){const m=l[0];adj.delete(n);const q=adj.get(m);q.splice(q.indexOf(n),1);edges.delete(Math.min(n,m)+'|'+Math.max(n,m));again=true}}
  /* ---- distances from the start, and what each step carries ---- */
  const far=new Map([[root,0]]),par=new Map(),ord=[root];for(let i=0;i<ord.length;i++){const n=ord[i],a=P(n);(adj.get(n)||[]).forEach(m=>{if(far.has(m))return;const b=P(m);far.set(m,far.get(n)+Math.hypot(b[0]-a[0],b[1]-a[1]));par.set(m,n);ord.push(m)})}
  const load=new Map();T.forEach((n,i)=>{if(n>=0&&!left.includes(i))load.set(n,(load.get(n)||0)+(to[i].q==null?1:to[i].q))});for(let i=ord.length-1;i>0;i--){const n=ord[i],p=par.get(n);load.set(p,(load.get(p)||0)+(load.get(n)||0))}
  /* ---- straight pieces: a piece stops at a turn, a change from main to branch, a start, a point it must end at, where the flow meets from both sides,
          and where it crosses the main: a run that ends on another is a tee, one that passes through it is a clash ---- */
  const stop=new Set(S0);to.forEach((t,i)=>{if(t.end&&T[i]>=0)stop.add(T[i])});const used=new Set(),runs=[],ek=(a,b)=>Math.min(a,b)+'|'+Math.max(a,b),mn=(a,b)=>edges.get(ek(a,b));
  const next=(p,n)=>{const l=adj.get(n)||[],a=P(p),b=P(n),v=a[0]===b[0];if(stop.has(n))return-1;let m=-1;const perp=[];l.forEach(q=>{if(q===p)return;const c=P(q);if(v?c[0]===b[0]:c[1]===b[1])m=q;else perp.push(q)});if(m<0||mn(p,n)!==mn(n,m))return-1;
    if((far.get(p)<far.get(n))!==(far.get(n)<far.get(m)))return-1;
    if(perp.length>1){const pm=mn(perp[0],n)||mn(perp[1],n),me=mn(p,n);if(me===pm?v:!me)return-1}return m};
  edges.forEach((main,k)=>{if(used.has(k))return;let[a,b]=k.split('|').map(Number);used.add(k);const a0=a,b0=b;/* both ways from this step, not from where the first way ended */for(const back of[1,0]){let p=back?b0:a0,n=back?a0:b0,m;while((m=next(p,n))>=0&&!used.has(ek(n,m))){used.add(ek(n,m));p=n;n=m}if(back)a=n;else b=n}
    const d0=far.get(a),d1=far.get(b);runs.push({a:P(a),b:P(b),main,d0,d1,load:load.get(d0<d1?firstOn(a,b):firstOn(b,a))||0})});
  /* the first step of a piece from its upstream end carries the most */
  function firstOn(u,d){const a=P(u),b=P(d);let r=d;for(let n=d;n!=null&&n!==u;n=par.get(n))r=n;return r}
  return{runs,at:T.map((n,i)=>n<0||left.includes(i)?null:P(n)),left,spine,len:runs.reduce((s,r)=>s+Math.abs(r.d1-r.d0),0)}}
