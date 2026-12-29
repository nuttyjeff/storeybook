/* The way of a cable run: the search that looks towards its goal against the same search looking in all directions, in node: no browser, no AI, no cost.
     node test/tools/cable-suite.mjs [folder]     exit 1 when a case fails. The gate runs the same cases (checks/build.mjs, b-cable-*)
   elecSearch without a goal to aim at spreads in all directions, as it always did: that is the measure. Each run it finds must cost exactly as much with the aim as without, on floors full of made-up
   obstacles and on floors the app lays out itself. What a run costs is added up here a second time from the places it goes through, so neither search is taken at its word */
import path from 'path';import {fileURLToPath} from 'url';import {load} from './node-app.mjs';
const ROOT=path.join(path.dirname(fileURLToPath(import.meta.url)),'..','..');
const HELP=`
cbRnd=n=>()=>{n|=0;n=n+0x6D2B79F5|0;let t=Math.imul(n^n>>>15,1|n);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
/* what a run costs, from its places: length by the kind of room and what is in the way, turns, jogs that are too short, changes of level */
cbCost=(G,src,goal,soft,turn,p)=>{turn=turn||500;const{nx,cost,blk,pen,ceil,sof,lev,nl}=G,free=new Set([...src.keys()].map(k=>Math.floor(k/nl))),at=n=>[G.xs[n%nx],G.ys[(n/nx)|0]],need=G.W*1.5;let c=G.tight&&G.tight.get(p[0][0]*nl+p[0][1])||0,dir=null,run=0;
  for(let i=1;i<p.length;i++){const[a,ka]=p[i-1],[b,kb]=p[i];
    if(ka!==kb){let ok=true,own=0;for(let q=Math.min(ka,kb);q<Math.max(ka,kb);q++){if(blk[nl+q][a])ok=false;if(pen[nl+q][a])own=6000}if(!ok&&!soft)return NaN;c+=900+own+Math.abs(lev[ka]-lev[kb])+(ok?0:9000);continue}
    const A=at(a),B=at(b),len=Math.abs(A[0]-B[0])+Math.abs(A[1]-B[1]),d=A[1]===B[1]?0:1;if(!cost[b])return NaN;const hot=G.hot&&G.hot.has(b)&&!goal(b,kb),q=blk[kb][b]?(soft?25:free.has(b)?1:Infinity):pen[kb][b]||hot?12:1;
    c+=len*Math.max(cost[a],cost[b])*q*(ceil[b]<sof-lev[kb]-1?2:1);if(dir!==null&&d!==dir){c+=turn+(run>0&&run<need?8000:0);run=0}dir=d;run+=len;if(G.tail&&goal(b,kb)&&run<need&&i>1&&p.slice(0,i).some((v,j)=>j&&v[0]!==p[j-1][0]&&(at(v[0])[1]===at(p[j-1][0])[1]?0:1)!==d))c+=8000}
  return c};
/* one floor: a grid with rooms of several kinds, blocks at some levels, runs that are there, places kept clear. Everything by the number n, so it is the same each time */
cbFloor=n=>{const r=cbRnd(n),R=(a,b)=>a+Math.floor(r()*(b-a+1)),line=k=>{const L=[0];while(L.length<k)L.push(L[L.length-1]+(r()<0.2?R(20,120):R(2,9)*50));return L},nx=R(12,34),ny=R(12,34),xs=line(nx),ys=line(ny),N=nx*ny,nl=R(1,4),lev=[0,1,2,3].slice(0,nl).map(k=>200+k*R(100,220)).sort((a,b)=>a-b),
    cost=new Float32Array(N).fill(1.6),ceil=new Float32Array(N).fill(1e9),box=(M,v)=>{const w=R(1,7),h=R(1,7),x=R(0,nx-1),y=R(0,ny-1);for(let j=y;j<Math.min(ny,y+h);j++)for(let i=x;i<Math.min(nx,x+w);i++)M[j*nx+i]=v},M2=()=>Array.from({length:nl*2-1},()=>new Uint8Array(N));
  for(let i=0;i<R(3,9);i++)box(cost,[1,1.2,1.1,1.5,5,6,0][R(0,6)]);for(let i=0;i<3;i++)box(ceil,3500-lev[R(0,nl-1)]-R(-50,50));const blk=M2(),pen=M2();blk.forEach(M=>{for(let i=R(0,14);i--;)box(M,1)});pen.forEach(M=>{for(let i=R(0,4);i--;)box(M,1)});
  const G={xs,ys,nx,ny,N,nl,lev,cost,ceil,blk,pen,sof:3500,W:[50,100,300][R(0,2)],H:100,tight:new Map(),hot:new Set(),tail:r()<0.5},src=new Map(),at=new Set(),any=()=>{let q;do q=R(0,N-1);while(!cost[q]);return q};
  if(r()<0.5){const q=any();for(let k=0;k<nl;k++)src.set(q*nl+k,1)}else{const j=R(0,ny-1),a=R(0,nx-6),k=R(0,nl-1);for(let i=a;i<a+6;i++){src.set((j*nx+i)*nl+k,0);if(r()<0.2)G.tight.set((j*nx+i)*nl+k,8000)}}
  for(let i=R(1,5);i--;)at.add(any());for(let i=R(0,12);i--;)G.hot.add(any());return{G,src,at,shut:new Set([...at].filter(()=>r()<0.2)),turn:[undefined,500,2000,6000,100][R(0,4)],soft:r()<0.3}};
/* both searches on one question: '' when they agree */
cbHold=(G,src,goal,soft,turn,at,C,F)=>{F=F||elecSearch;const a=F(G,src,goal,soft,turn),b=F(G,src,goal,soft,turn,at,true);C.n++;if(!a||!b){if(!a&&!b){C.none++;return''}return'one finds a way, the other none'}
  const ca=cbCost(G,src,goal,soft,turn,a),cb=cbCost(G,src,goal,soft,turn,b);if(!(Math.abs(ca-cb)<1e-6))return'cost '+ca+' in all directions, '+cb+' with the aim';if(JSON.stringify(a)===JSON.stringify(b))C.same++;if(JSON.stringify(b)!==JSON.stringify(F(G,new Map([...src].reverse()),goal,soft,turn,at,true)))return'the way depends on the order the starts are given in';return''};
1`;
const LIST=[
['random','a power cable that looks towards its goal costs exactly what one that looks everywhere costs, on 3,000 floors of made-up obstacles, and the order things come in changes nothing',()=>{const C={n:0,none:0,same:0},bad=[];for(let n=1;n<=3000;n++){const f=cbFloor(n),w=cbHold(f.G,f.src,q=>f.at.has(q)&&!f.shut.has(q),f.soft,f.turn,f.at,C);if(w)bad.push('floor '+n+': '+w)}return{ok:!bad.length&&C.none<C.n/3&&C.same>(C.n-C.none)*0.8,d:JSON.stringify(C)+' '+bad.length+' differ '+bad.slice(0,3).join('; ')}}],
['floors','the same on floors the app lays out itself, for every power run tried, and the tray drawn is the same when it is laid twice',()=>{const C={n:0,none:0,same:0},bad=[],made=()=>{newTab(blankPlan(),true);
    const D=[];[[1500,1500],[1500,6500],[19500,1500],[19500,6500],[31000,1500],[31000,7000]].forEach(([x,y],i)=>{for(let k=0;k<6;k++)D.push({do:'place',code:'WS1470',x:x+(k%3)*1600+(i%2?35:0),y:y+(k>2?1700:0)+800,rot:k>2?180:0})});
    const r=aiRun([{do:'room',name:'Office 1',x:0,y:0,w:18000,h:10000},{do:'room',name:'Office 2',x:18000,y:0,w:12000,h:10000},{do:'room',name:'Office 3',x:30000,y:0,w:9000,h:14000},{do:'room',name:'Corridor',x:0,y:10000,w:30000,h:2000},{do:'room',name:'Electrical room',x:0,y:12000,w:4000,h:4000},{do:'room',name:'Data room',x:4000,y:12000,w:4000,h:4000},{do:'room',name:'Meeting',x:8000,y:12000,w:12000,h:6000}].concat(D,[{do:'service',system:'sa',pts:[[2000,11000],[36000,11000]]},{do:'service',system:'sa',pts:[[12000,11000],[12000,2000]]},{do:'elec_power'},{do:'elec_containment'}]));
    return JSON.stringify(S.objs.filter(o=>svcRun(o)).map(o=>[o.sys,o.pts,o.w,o.sd]))};
  let one,two;const keep=elecSearch;try{elecSearch=(G,src,goal,soft,turn,at,ex)=>{if(ex){const w=cbHold(G,src,goal,soft,turn,at,C,keep);if(w)bad.push(w)}return keep(G,src,goal,soft,turn,at,ex)};one=made()}finally{elecSearch=keep}ELEC_SAME.clear();two=made();
  return{ok:!bad.length&&C.n>=6&&/"ct"/.test(one)&&one===two,d:JSON.stringify(C)+' '+JSON.parse(one).filter(q=>q[0]==='ct'||q[0]==='tr').length+' pieces of tray and trunking; laid twice the same: '+(one===two)+' '+bad.slice(0,3).join('; ')}}],
['seen','floors that are only looked at hold the same things as copies of them, and the drains\' question which storeys have what changes nothing on the plan',()=>{newTab(blankPlan(),true);
    aiRun([{do:'room',name:'Office',x:0,y:0,w:12000,h:8000},{do:'room',name:'Toilet',x:12000,y:0,w:4000,h:4000},{do:'room',name:'Pantry',x:12000,y:4000,w:4000,h:4000},{do:'place',code:'WC4070',x:13000,y:1000},{do:'duplicate_floor',floor:'L1'},{do:'duplicate_floor',floor:'L1'}]);syncFloorOut(S);
    const L=S.bld.levels,t=JSON.stringify(S.bld),a=L.map(l=>JSON.stringify(floorObjsOf(S,l.id))),b=L.map(l=>JSON.stringify(floorSeen(S,l.id))),st=JSON.stringify(dsStacks());return{ok:L.length>=3&&a.every((q,i)=>q===b[i])&&JSON.stringify(S.bld)===t&&/"sink"|"main"/.test(st),d:L.length+' floors, '+a.map(q=>q.length)+' and '+b.map(q=>q.length)+' '+st}}],
];
export function cases(dir){const out=[];let E;try{E=load(dir||ROOT);E.w.confirm=()=>true;E.w.prompt=()=>null;E(HELP)}catch(e){return[{id:'load',name:'the app loads in node',ok:false,d:String(e&&e.stack||e).slice(0,300)}]}
  for(const[id,name,f]of LIST){let r;try{r=E(f)}catch(e){r={ok:false,d:String(e&&e.message||e)}}out.push({id,name,ok:!!r.ok,d:String(r.d||'').slice(0,400)})}return out}
if(process.argv[1]&&path.resolve(process.argv[1])===fileURLToPath(import.meta.url)){const L=cases(process.argv[2]);L.forEach(c=>console.log((c.ok?'ok   ':'FAIL ')+c.id+'  '+c.name+'\n       '+c.d));const n=L.filter(c=>c.ok).length;console.log(n+' of '+L.length);process.exit(n===L.length?0:1)}
