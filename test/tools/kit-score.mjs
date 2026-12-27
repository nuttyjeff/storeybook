/* Scores a StoreyBook plan of homes against what was measured from a sales kit. No browser, no AI: the same files give the same marks, to the byte.
     node test/tools/kit-score.mjs <measured.json> <plan.json> [--names=<names.json>] [--look=<0-100> --look-by=<who>] [--json] [--out=<file>]
     node test/tools/kit-score.mjs all <kits.json> [--json] [--no-keep]     every kit in a private list, and what fell since the last time (exit code 1 if anything did)
   A KIT BELONGS TO SOMEONE ELSE. Measured files, plans drawn from a kit, the list and its history live outside every git repository: a path inside one is refused,
   to read or to write. The one exception is the invented kit in test/tools/kit-fixture (its measured file says "invented": true), and nothing is ever written there.

   THE MEASURED FILE. Metres and square metres; x to the right, y down. Leave out whatever the kit does not say: it is then not marked. Any entry may carry "page" (where it
   was read) and "how" ("read", "scaled" or "guess"); a guess is never marked.
     types      {"<type>":{"rooms":[{name, area, w, d, poly}], "openings":[{kind, rooms:[a,b], a:[x,y], b:[x,y], hinge:[x,y], into}]}}      each home type as on its own page
                  poly: the clear outline; w, d: the printed width (x) and depth (y) of the whole room; kind: single, double, sliding, folding, opening, window, or lift (a lift's own
                  door, never marked); rooms: the two sides, any name that is not a room of the home (say "outside") being outside it; into: the room a swing door opens into
                  a bath, WC, shelter or store of up to 7 m2 whose width and depth are both printed is also right when it has that size to 50 mm both ways, though its printed area takes in a shaft
     areas      "middle" if the printed room areas run to the middle of the walls (as StoreyBook's do), "clear" if they stop at the wall faces
     stacks     [{stack, type, mirror:true|false, turn, levels:"L4-L40" or "L2-L21, L23-L42", outline:[[x,y]..]}]   mirror: left to right against the type's page, then turn in degrees clockwise;
                  outline: the whole home with its ledges, all homes in one frame. The plan may be drawn anywhere and turned any way: the frame is found from the homes
     mix        [{types:[..], count}]   as printed; only used when stacks give no levels, and to warn when the file disagrees with itself
     distances  [{what, m, from:[stack..], to:"plot"|[stack..], along:[dx,dy]}]   the shortest distance; with along, measured that way at nine places across the home
     facilities [{no, name, level, at:[x,y]}]      level: "L1", "B2" or "Roof"
     pools      [{name, level, area, length}]
     parking    {total, accessible}      total includes the accessible ones
     names      how the plan words things, where it differs: {homes:{"<word the plan uses>":"<stack>" or "type <type>"}, rooms:{"<type>":{"<kit room>":"<plan room>"}},
                  facilities:{"<no> <name>":"<plan name>"}, pools:{"<pool>":["<plan name>"..]}, frame:{turn,x,y}: where the kit's origin is in the plan (mm), if known}. It differs from plan to plan, so --names may bring it from its own file

   THE PLAN. With bld.homes [{id,stack,type}] and room.home the homes are read from those. Without, the first word of a room's name is its home ("12 Kitchen" is in stack 12;
   "A1 Kitchen" on a page of home types is type A1), or what names.homes says it is. A page of home types is marked on the homes only.

   THE LIST. {"kits":[{"name","measured","plan","names","drawnBy","look":{"score","by"}}]}, paths from the list's own folder. The history is kept beside it, in <list>-history.json.
   The outside look is not measured here: a judge who did not build it gives it from pictures, and it is shown apart with who gave it.

   Checks: test/tools/kit-score-cases.mjs, run by the build layer of the release gate. */
import fs from 'fs';import path from 'path';import {fileURLToPath,pathToFileURL} from 'url';import {load} from './node-app.mjs';
const HERE=path.dirname(fileURLToPath(import.meta.url)),ROOT=path.resolve(HERE,'../..');
export const FIXTURE=path.join(HERE,'kit-fixture');

/* pass marks: BACKLOG.md, the condominium entry. null: none is set there. TOL: how near is near enough; those marked * are this tool's own starting values */
export const PASS={homes:100,stacks:100,rooms:95,sizes:null,doors:95,hinges:null,windows:95,outlines:null,distances:100,facilities:null,pools:null,parking:null,look:80};
export const TOL={areaPct:5,sizeMm:100,distanceM:1,/* * */besideM2:0.2,smallM2:7,smallMm:50,placeM:1,turnDeg:5,facilityM:5,poolPct:10,lengthPct:5,lotM2:0.01};
/* small rooms that a kit prints by one size for many homes */const SMALL=/\bbath|\bw\.?c\b|toilet|powder|shower|shelter|\bhs\b|\bstore\b/i;
export const NOT_MARKED=['fittings and furniture','door and window widths','plot area and floor heights','sizes of facilities, depth of pools','services, structure, cost, and code compliance'];
const TITLE={homes:'Homes and mix',stacks:'Stacks and mirroring',rooms:'Room areas',sizes:'Room widths and depths',doors:'Doors of the right kind',hinges:'Door hinge and swing',windows:'Windows',outlines:'Home outlines',distances:'Site distances',facilities:'Facilities on the right floor',pools:'Pools',parking:'Parking'};

/* ---- kit files stay out of repositories ---- */
const real=p=>{p=path.resolve(p);let rest=[];while(!fs.existsSync(p)){rest.unshift(path.basename(p));p=path.dirname(p)}return path.join(fs.realpathSync(p),...rest)};
const under=(p,d)=>p===d||p.startsWith(d+path.sep);
const repoOf=p=>{if(under(p,fs.realpathSync(ROOT)))return fs.realpathSync(ROOT);for(let d=fs.existsSync(p)&&fs.statSync(p).isDirectory()?p:path.dirname(p);;d=path.dirname(d)){if(fs.existsSync(path.join(d,'.git')))return d;if(d===path.dirname(d))return null}};
export class Refused extends Error{}
export function outside(p,write){const q=real(p),r=repoOf(q);if(r&&(write||!under(q,real(FIXTURE))))throw new Refused(`refused: ${p} is inside a repository (${r}). Kit files are private: keep them outside.`);return q}
const readJson=p=>{try{return JSON.parse(fs.readFileSync(p,'utf8'))}catch(e){throw new Error(`${path.basename(p)} cannot be read: ${e.message}`)}};
export function readKit(p){const q=outside(p),k=readJson(q);if(under(q,real(FIXTURE))&&k.invented!==true)throw new Refused(`refused: ${p} is in the repository and does not say it is invented.`);return k}

/* ---- shapes: points in mm, y down ---- */
const D=Math.PI/180,mod=(a,n)=>((a%n)+n)%n,cdiff=(a,b,n)=>{const d=mod(a-b,n);return d>n/2?d-n:d};
const shoe=P=>P.reduce((s,a,i)=>{const b=P[(i+1)%P.length];return s+a[0]*b[1]-b[0]*a[1]},0)/2,area=P=>Math.abs(shoe(P))/1e6;
const perim=P=>P.reduce((s,a,i)=>{const b=P[(i+1)%P.length];return s+Math.hypot(a[0]-b[0],a[1]-b[1])},0);
const centroid=P=>{const A=shoe(P);let x=0,y=0;P.forEach((a,i)=>{const b=P[(i+1)%P.length],c=a[0]*b[1]-b[0]*a[1];x+=(a[0]+b[0])*c;y+=(a[1]+b[1])*c});return[x/(6*A),y/(6*A)]};
const inside=(p,P)=>{let c=false;for(let i=0,j=P.length-1;i<P.length;j=i++){const a=P[i],b=P[j];if((a[1]>p[1])!==(b[1]>p[1])&&p[0]<(b[0]-a[0])*(p[1]-a[1])/(b[1]-a[1])+a[0])c=!c}return c};
const turn=(p,t)=>{const c=Math.cos(t*D),s=Math.sin(t*D);return[p[0]*c-p[1]*s,p[0]*s+p[1]*c]};
const box=P=>{const x=P.map(p=>p[0]),y=P.map(p=>p[1]);return[Math.min(...x),Math.min(...y),Math.max(...x),Math.max(...y)]};
const segD=(p,a,b)=>{const dx=b[0]-a[0],dy=b[1]-a[1],l=dx*dx+dy*dy,t=l?Math.max(0,Math.min(1,((p[0]-a[0])*dx+(p[1]-a[1])*dy)/l)):0;return Math.hypot(p[0]-a[0]-t*dx,p[1]-a[1]-t*dy)};
const edges=P=>P.map((a,i)=>[a,P[(i+1)%P.length]]);
const side=(a,b,c)=>(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]);
const cross=([a,b],[c,d])=>side(a,b,c)*side(a,b,d)<0&&side(c,d,a)*side(c,d,b)<0;
/* shortest distance between two outlines' lines, mm */
const gap=(E,F)=>{let m=Infinity;for(const e of E)for(const f of F){if(cross(e,f))return 0;m=Math.min(m,segD(e[0],...f),segD(e[1],...f),segD(f[0],...e),segD(f[1],...e))}return m};
/* the run of a set of shapes along one level line, joined: [[from,to]..] */
const runs=(polys,y)=>{const L=[];for(const P of polys){const xs=[];for(const[a,b]of edges(P))if((a[1]>y)!==(b[1]>y))xs.push((b[0]-a[0])*(y-a[1])/(b[1]-a[1])+a[0]);xs.sort((a,b)=>a-b);for(let i=0;i+1<xs.length;i+=2)L.push([xs[i],xs[i+1]])}
  L.sort((a,b)=>a[0]-b[0]);const R=[];for(const r of L){const l=R[R.length-1];if(l&&r[0]<=l[1]+1)l[1]=Math.max(l[1],r[1]);else R.push(r.slice())}return R};
const STEP=10,lines=B=>{const L=[];for(let y=Math.floor(B[1]/STEP)*STEP+STEP/2;y<B[3];y+=STEP)L.push(y);return L};
/* area (m2) and middle of shapes taken together, overlaps counted once */
const together=polys=>{let A=0,X=0,Y=0;for(const y of lines(box(polys.flat())))for(const[a,b]of runs(polys,y)){A+=b-a;X+=(b*b-a*a)/2;Y+=y*(b-a)}return{area:A*STEP/1e6,at:A?[X/A,Y/A]:null}};
const shared=(R,S)=>{let s=0;for(const a of R)for(const b of S)s+=Math.max(0,Math.min(a[1],b[1])-Math.max(a[0],b[0]));return s},len=R=>R.reduce((s,r)=>s+r[1]-r[0],0);
const overlap=(P,Q)=>{let i=0,p=0,q=0;for(const y of lines(box([...P.flat(),...Q.flat()]))){const a=runs(P,y),b=runs(Q,y);i+=shared(a,b);p+=len(a);q+=len(b)}return{of:p+q-i?100*i/(p+q-i):0,m2:i*STEP/1e6}};
/* rooms drawn to the middle of their walls, with the other half of the outside walls: a strip along every side */
const toFace=(polys,t)=>polys.concat(polys.flatMap(P=>edges(P).map(([a,b])=>{const l=Math.hypot(b[0]-a[0],b[1]-a[1])||1,u=[(b[0]-a[0])/l*t/2,(b[1]-a[1])/l*t/2];return[[a[0]-u[0]-u[1],a[1]-u[1]+u[0]],[b[0]+u[0]-u[1],b[1]+u[1]+u[0]],[b[0]+u[0]+u[1],b[1]+u[1]-u[0]],[a[0]-u[0]+u[1],a[1]-u[1]-u[0]]]})));
/* an outline may run anywhere in the thickness of the outside walls: what it shares with the rooms and their walls, of what it covers together with the rooms */
const within=(O,R,W)=>{let i=0,u=0;for(const y of lines(box([...O.flat(),...W.flat()]))){const a=runs(O,y),b=runs(R,y);i+=shared(a,runs(W,y));u+=len(a)+len(b)-shared(a,b)}return u?100*i/u:0};
const touch=(a,b)=>a[0]<b[2]&&b[0]<a[2]&&a[1]<b[3]&&b[1]<a[3];
/* the way most of the walls run, 0 to 90 degrees */
const grain=polys=>{const E=polys.flatMap(edges).map(([a,b])=>[mod(Math.atan2(b[1]-a[1],b[0]-a[0])/D,90),Math.hypot(b[0]-a[0],b[1]-a[1])]).filter(e=>e[1]>1);let best=[0,-1];
  for(const[t]of E){let w=0,s=0;for(const[u,l]of E){const d=cdiff(u,t,90);if(Math.abs(d)<=0.5){w+=l;s+=d*l}}if(w>best[1]+1e-6)best=[mod(t+s/w,90),w]}return best[0]};
/* how long a shape is from end to end: the long side of the narrowest box round it, turned any way */
const longBox=P=>{let b=null;for(const[p,q]of edges(P)){if(Math.hypot(q[0]-p[0],q[1]-p[1])<1)continue;const B=box(P.map(z=>turn(z,-Math.atan2(q[1]-p[1],q[0]-p[0])/D))),w=B[2]-B[0],d=B[3]-B[1];if(!b||w*d<b[0]-1)b=[w*d,Math.max(w,d)]}return b?b[1]:0};
/* the longest straight line of water in a pool of any outline: a lane is swum in a line, though the pool bends and runs on */
const lane=P=>{const Q=edges(P).flatMap(([a,b])=>{const n=Math.max(1,Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/1500));return Array.from({length:n},(_,i)=>[a[0]+(b[0]-a[0])*i/n,a[1]+(b[1]-a[1])*i/n])});let m=0;for(let i=0;i<Q.length;i++)for(let j=0;j<i;j++){const l=Math.hypot(Q[i][0]-Q[j][0],Q[i][1]-Q[j][1]);if(l<=m)continue;let ok=true;const n=Math.ceil(l/500);for(let k=1;k<n&&ok;k++)ok=inside([Q[i][0]+(Q[j][0]-Q[i][0])*k/n,Q[i][1]+(Q[j][1]-Q[i][1])*k/n],P);if(ok)m=l}return m};
const med=L=>{const s=L.slice().sort((a,b)=>a-b);return s[Math.floor(s.length/2)]},r1=v=>Math.round(v*10)/10,r2=v=>Math.round(v*100)/100;

/* ---- the plan, opened by the app's own code ---- */
let APP;
const itemShape=o=>{const w=o.w/2,d=o.d/2,R=/^x(pave|pool)$/.test(o.shape)&&Array.isArray(o.ring)&&o.ring.length>2?o.ring.map(q=>[q[0]*o.w,q[1]*o.d]):[[-w,-d],[w,-d],[w,d],[-w,d]];return R.map(q=>{const t=turn([o.flip?-q[0]:q[0],q[1]],o.r||0);return[t[0]+o.x,t[1]+o.y]})};
export function readPlan(raw){APP=APP||load(ROOT);
  const f=APP(p=>{const m=migratePlan(p),q=m.plan||m,b=ensureBld(q),nm=levelNames(b),st=levelStack(b),keep=o=>o.t==='room'||(o.t==='wall'&&!!o.shelter)||(o.t==='item'&&(isOpening(o)||isLot(o)||/^x(park|mscp)$/.test(o.shape)));
    return{wallT:q.wallT||150,roof:(b.roofFit||[]).filter(o=>o.t==='item'),typical:b.typical.filter(keep),floors:b.levels.map((l,i)=>({name:nm[l.id],z:st[i].ffl,top:st[i].ffl+st[i].ftf,ground:i===groundI(b),own:l.unique?l.base.filter(keep):null,names:l.names||{},fit:(l.fit||[]).filter(o=>o.t==='item')})),
      cores:b.cores.map(o=>({o,site:isSite(o),run:coreRange(b,o)}))}},raw);
  const homes=raw.bld&&Array.isArray(raw.bld.homes)?raw.bld.homes:null;
  const up=o=>o.z-(o.shape==='xroof'?2000:0);
  f.floors.forEach((l,i)=>{const base=l.own||f.typical,ren=l.own?{}:l.names;l.key=l.own?'own '+i:'typical '+base.filter(o=>ren[o.id]!=null).map(o=>o.id+ren[o.id]).join('|');
    l.rooms=base.filter(o=>o.t==='room').map(o=>({name:String(ren[o.id]!=null?ren[o.id]:o.name||''),pts:o.pts,home:o.home,/* a shelter has thick walls of its own */wall:(base.find(w=>w.t==='wall'&&w.shelter===o.id)||{}).th}));l.openings=base.filter(o=>o.t==='item'&&!/^x?park|^xmscp/.test(o.shape));
    /* an outdoor thing stands on the floor whose height it is at, a roof on the floor it covers; with no height of its own, on the ground */
    l.things=l.fit.concat(f.cores.filter(c=>c.site?(c.o.z==null?l.ground:up(c.o)>=l.z-300&&up(c.o)<l.top-300):i>=c.run[0]&&i<=c.run[1]).map(c=>c.o)).filter(o=>o.t==='item');
    l.lifts=f.cores.filter(c=>!c.site&&/^(lift|stair)$/.test(c.o.shape)&&i>=c.run[0]&&i<=c.run[1]).map(c=>c.o)});
  /* what stands on the roof is kept apart from the floors */{/* rooms on the roof make it a storey of its own */const t=f.floors[f.floors.length-1];if(t&&t.rooms.some(r=>/^Roof terrace/.test(r.name))&&!t.rooms.some(r=>r.home))t.name='Roof';}if(f.roof.length)f.floors.push({name:'Roof',key:'roof',own:null,names:{},fit:[],rooms:[],openings:[],things:f.roof,lifts:[]});const edge=f.cores.find(c=>c.o.site==='boundary');return{wallT:f.wallT,floors:f.floors,plot:edge?edge.o.pts:null,homes}}

/* ---- names ---- */
const onLevel=s=>/^\s*(roof|top|r)\s*$/i.test(String(s))?'Roof':s;
/* what stands in brackets explains a name and is no part of it: "HS (household shelter)" is HS */const plainName=s=>String(s).replace(/\s*\([^)]*\)\s*$/,'')||String(s);
const norm=s=>plainName(s).toLowerCase().replace(/[^a-z0-9]+/g,''),parts=s=>String(s).split(/\s*\/\s*/).map(norm).filter(Boolean);
const words=s=>(String(s).toLowerCase().replace(/['\u2019]/g,'').match(/[a-z]{3,}|\d+/g)||[]).map(w=>w.length>3?w.replace(/s$/,''):w);
/* how much of the kit's name the plan's name has; a small number that differs (gym 1, gym 2) is another thing */
const likeness=(kit,plan)=>{const k=words(kit),p=words(plan),c=norm(plan),n=k.filter(w=>/^\d+$/.test(w)),m=p.filter(w=>/^\d\d?$/.test(w));if(n.length&&m.length&&!n.some(w=>m.includes(w)))return 0;return k.length?k.filter(w=>p.includes(w)||(!/^\d/.test(w)&&c.includes(w))).length/k.length:0};
/* "L2-L21, L23-L42": a stack may stop for a sky floor */const levelsOf=s=>{const L=String(s||'').split(/\s*(?:,|;|&|\band\b)\s*/).filter(Boolean).map(levelRun);return L.length&&L.every(Boolean)?[...new Set(L.flat())]:null},levelRun=s=>{const m=/^([BL])(\d+)(?:\s*(?:-|to)\s*([BL])(\d+))?$/.exec(String(s||'').trim());if(!m)return null;const n=(k,v)=>k==='B'?-v:+v-1,a=n(m[1],m[2]),b=m[3]?n(m[3],m[4]):a,L=[];for(let i=Math.min(a,b);i<=Math.max(a,b);i++)L.push(i<0?'B'+-i:'L'+(i+1));return L};

/* ---- one home of the plan against one type of the kit ---- */
const said=o=>o&&o.how!=='guess';
function roomPairs(T,H,map){/* which plan room holds each kit room: the map, then the whole name, then one part of a joined name */
  const at={};for(const r of T.rooms){const seen=t=>H.rooms.findIndex(q=>norm(q.name)===norm(t)),/* a name map made for another drawing gives way to the kit's own name */want=map&&map[r.name]&&(seen(map[r.name])>=0||seen(r.name)<0)?map[r.name]:null,i=seen(want||r.name),f=parts(r.name)[0];at[r.name]=i>=0?i:want?-1:H.rooms.findIndex(q=>parts(q.name).includes(f))}
  const by=new Map();for(const r of T.rooms)if(at[r.name]>=0){if(!by.has(at[r.name]))by.set(at[r.name],[]);by.get(at[r.name]).push(r)}return{at,by}}
function fit(T,H,pr){/* how the type's page lies in the plan: mirror first, then turn, then move */
  const P=[...pr.by].filter(([,rs])=>rs.every(r=>r.poly)).map(([i,rs])=>{let w=0,x=0,y=0;for(const r of rs){const a=area(r.poly),c=centroid(r.poly);w+=a;x+=a*c[0];y+=a*c[1]}return[[x/w*1000,y/w*1000],centroid(H.rooms[i].pts)]});if(P.length<3)return null;
  const gp=grain(H.rooms.map(r=>r.pts)),gk=grain(T.rooms.filter(r=>r.poly).map(r=>r.poly.map(q=>[q[0]*1000,q[1]*1000])));let best=null;
  for(const mirror of[false,true])for(let k=0;k<4;k++){const t=mod(gp-(mirror?-gk:gk)+90*k,360),to=p=>turn([mirror?-p[0]:p[0],p[1]],t),q=P.map(([a])=>to(a)),dx=med(P.map(([,b],i)=>b[0]-q[i][0])),dy=med(P.map(([,b],i)=>b[1]-q[i][1])),
    off=P.reduce((s,[,b],i)=>s+Math.min(1000,Math.hypot(b[0]-dx-q[i][0],b[1]-dy-q[i][1])),0)/P.length;if(!best||off<best.off-1e-6)best={mirror,turn:mod(r2(t),360),off,to:p=>{const q=to([p[0]*1000,p[1]*1000]);return[q[0]+dx,q[1]+dy]},back:p=>{const q=turn([p[0]-dx,p[1]-dy],-t);return[mirror?-q[0]:q[0],q[1]]}}}
  return best}
function unlike(T,H,map,any){/* 0: this very type; 1: nothing alike. any: every room name of the kit; a shaft or a ledge that the kit does not list says nothing about the type */const pr=roomPairs(T,H,map),f=fit(T,H,pr);let s=0,n=0;for(const[i,rs]of pr.by){const k=rs.reduce((a,r)=>a+(r.area||0),0);if(!k)continue;n+=rs.length;s+=rs.length*Math.min(1,Math.abs(area(H.rooms[i].pts)-k)/k)}
  const miss=T.rooms.filter(r=>r.area&&pr.at[r.name]<0).length,spare=H.rooms.filter((r,i)=>!pr.by.has(i)&&any.has(norm(r.name))).length;return(s+miss+spare+(f?f.off/1000*n:0))/(n+miss+spare||1)}
const KIND=o=>{if(o.shape==='window')return'window';if(o.shape==='opening'||o.leaf==='open')return'opening';if(/^(slide|slide2|pocket)$/.test(o.leaf||''))return'sliding';if(o.leaf==='fold')return'folding';return o.shape==='door2'?'double':'single'};
function measureHome(type,T,H,map,kit,plan){/* every mark a type's page gives, for one home of the plan: [{part,id,ok,say}] */
  const out=[],pr=roomPairs(T,H,map),f=H.fit,t=plan.wallT,put=(part,id,ok,say,x)=>out.push(Object.assign({part,id:`${type} ${id}`,ok,say},x||{})),linked=(rs)=>{/* rooms drawn as one are fair only where the kit has an open way between them */
    const got=new Set([rs[0].name]);for(let on=true;on;){on=false;for(const o of T.openings||[])if(o.kind==='opening'){const[a,b]=o.rooms;if(got.has(a)!==got.has(b)){got.add(a);got.add(b);on=true}}}return rs.every(r=>got.has(r.name))};
  for(const r of T.rooms)if(said(r)&&pr.at[r.name]<0){if(r.area)put('rooms',r.name,false,'not drawn');for(const[n,v]of[['width',r.w],['depth',r.d]])if(v)put('sizes',`${r.name}, ${n}`,false,'not drawn')}
  /* how far the clear width and depth of a room are from the printed ones, mm */const sizeOf=(i,r)=>{const P=H.rooms[i].pts,g=f?0:grain([P]),B=box(P.map(q=>f?f.back(q):turn(q,-g))),tw=H.rooms[i].wall||t,e=[B[2]-B[0]-tw,B[3]-B[1]-tw].map(Math.round),off=(v,m)=>v?Math.round(m-v*1000):null;
    let w=off(r.w,e[0]),d=off(r.d,e[1]);if(!f){const w2=off(r.w,e[1]),d2=off(r.d,e[0]);if(Math.abs(w2||0)+Math.abs(d2||0)<Math.abs(w||0)+Math.abs(d||0)){w=w2;d=d2}}return{w,d,plain:P.length===4}};
  for(const[i,all]of pr.by){const rs=all.filter(r=>r.area&&said(r)),P=H.rooms[i].pts;if(!rs.length)continue;const k=rs.reduce((s,r)=>s+r.area,0),clear=kit.areas==='clear',a=clear?area(P)-perim(P)/1000*t/2000+4*(t/2000)**2:area(P),/* to a tenth of a percent: areas are printed to 0.1 m2 */pct=r1(100*(a-k)/k),ok=Math.abs(pct)<=TOL.areaPct,fair=rs.length<2||linked(rs),one=rs[0],/* one printed size, and a printed area that also takes in a shaft or a part of a thick wall: a small room is right when it has the size that is printed, both ways */Z=rs.length<2&&all.length<2&&one.w&&one.d?sizeOf(i,one):null,size=!ok&&!!Z&&k<=TOL.smallM2&&Math.max(Math.abs(Z.w),Math.abs(Z.d))<=TOL.smallMm&&SMALL.test(one.name);
    if(fair)put('rooms',H.rooms[i].name,ok||size,`${r2(a)} m2, kit ${r2(k)} (${pct>0?'+':''}${pct}%)`,{size,pct:Math.abs(pct),m2:Math.abs(r2(a-k)),joined:rs.length>1?rs.length:0});else rs.forEach(r=>put('rooms',r.name,false,'joined to another room, with a wall between them in the kit'));
    if(all.length>1&&rs.length>1)continue;const r=rs[0];if(!r.w&&!r.d)continue;
    const{w,d,plain}=sizeOf(i,r);
    for(const[n,v,k]of[['width',w,r.w],['depth',d,r.d]])if(v!=null)put('sizes',`${H.rooms[i].name}, ${n}`,Math.abs(v)<=TOL.sizeMm,`${r2(k+v/1000)} m, kit ${r2(k)} (${v>0?'+':''}${v} mm)`,{off:Math.abs(v),plain})}
  if(!T.openings)return out;
  /* doors and windows: the same two rooms on either side; of several, the same kind first, then the nearest */
  const where=n=>{if(pr.at[n]!=null)return pr.at[n];const i=H.rooms.findIndex(q=>norm(q.name)===norm(n));return i>=0?i:-1},ledge=i=>i>=0&&/ledge/i.test(H.rooms[i].name)?-1:i,pair=L=>L.slice().sort((a,b)=>a-b).join();
  const pool=H.openings.map(o=>({o,kind:KIND(o),pair:pair(o.sides.map(ledge))})),mark=(q,p)=>{const w=q.kind==='window',part=w?'windows':'doors',id=`${q.kind} ${q.rooms.filter(Boolean).join(' to ')}`;
    if(!p)return put(part,id,false,'not drawn');if(q.kind==='lift')return;put(part,id,w||p.kind===q.kind,w||p.kind===q.kind?'':`drawn as ${p.kind}`,{there:true});
    if(q.kind==='single'&&p.kind==='single'&&f&&q.hinge&&q.a&&q.b&&q.into){const o=p.o,h=turn([(o.flip?1:-1)*o.w/2,0],o.r||0),n=turn([0,300],o.r||0),hp=[o.x+h[0],o.y+h[1]],d=v=>{const u=f.to(v);return Math.hypot(u[0]-hp[0],u[1]-hp[1])},far=Math.hypot(q.hinge[0]-q.a[0],q.hinge[1]-q.a[1])<Math.hypot(q.hinge[0]-q.b[0],q.hinge[1]-q.b[1])?q.b:q.a,
      into=H.rooms.findIndex(r=>inside([o.x+n[0],o.y+n[1]],r.pts)),okI=into===where(q.into),okH=d(q.hinge)<=d(far);put('hinges',id,okI&&okH,okI&&okH?'':[okI?'':'opens the wrong way',okH?'':'hinge on the other side'].filter(Boolean).join(', '))}};
  const L=T.openings.filter(said).map(q=>{const s=q.rooms.concat('outside').slice(0,2).map(where).map(ledge);return{q,pair:pair(s),same:s[0]>=0&&s[0]===s[1],p:null}}),away=(q,p)=>{if(!f||!q.a||!q.b)return 0;const u=f.to([(q.a[0]+q.b[0])/2,(q.a[1]+q.b[1])/2]);return Math.hypot(u[0]-p.o.x,u[1]-p.o.y)};
  for(const strict of[true,false])for(const l of L)if(!l.p){const c=pool.filter(p=>!p.used&&p.pair===l.pair&&(p.kind==='window')===(l.q.kind==='window')&&(!strict||p.kind===l.q.kind)).sort((a,b)=>away(l.q,a)-away(l.q,b));if(c[0]){l.p=c[0];c[0].used=true}}
  for(const l of L){if(!l.p&&(l.q.kind==='lift'||(l.q.kind==='opening'&&l.same))){if(l.q.kind==='opening')out.push({part:'open',id:type});continue}mark(l.q,l.p)}
  for(const p of pool)if(!p.used){/* a recess before the front door is open to the lobby: that is what the word says, so the open way is no door the kit forgot */if(p.kind==='opening'&&p.pair.split(',').some(i=>+i<0)&&p.pair.split(',').some(i=>+i>=0&&/\brecess\b/i.test(H.rooms[i].name))){out.push({part:'open',id:type});continue}const n=p.pair.split(',').map(i=>+i<0?'outside':H.rooms[i].name).join(' to ');put(p.kind==='window'?'windows':'doors',`${p.kind} ${n}, extra`,false,'the kit does not show it',{extra:true})}
  return out}

/* ---- the marks ---- */
/* two windows of one room are two marks: the second is named (2) */
const seq=L=>{const n={};return L.map(o=>{const k=o.part+o.id;n[k]=(n[k]||0)+1;return n[k]>1?Object.assign({},o,{id:`${o.id} (${n[k]})`}):o})};
export function score(kit,raw,opt={}){
  const plan=readPlan(raw),nm=Object.assign({homes:{},rooms:{},facilities:{},pools:{}},kit.names,opt.names),types=kit.types||{},stacks=(kit.stacks||[]).filter(said),stackOf=Object.fromEntries(stacks.map(s=>[s.stack,s])),out={},warn=[];
  /* a stack may have a row for each run of floors, with another type on some of them: the row that holds on a floor */
  const rowsOf=Object.fromEntries(Object.keys(stackOf).map(k=>[k,stacks.filter(s=>s.stack===k)])),runOf=new Map(stacks.map(s=>[s,levelsOf(s.levels)])),rowAt=(k,floor)=>{const L=rowsOf[k];return L&&(L.find(s=>(runOf.get(s)||[]).includes(floor))||(L.length<2?L[0]:null))},nameOf=s=>rowsOf[s.stack].length>1?`${s.stack}, ${s.levels}`:s.stack;
  const part=(k,rows,made,x)=>{const n=rows.length,ok=rows.filter(r=>r.ok).length;return out[k]=Object.assign({title:TITLE[k],score:n?Math.floor(1000*ok/n+1e-9)/10:null,right:ok,of:n,pass:PASS[k],made,rows:rows.map(({id,ok,say})=>({id,ok,say:say||''}))},x||{})},none=(k,why)=>out[k]={title:TITLE[k],score:null,right:0,of:0,pass:PASS[k],made:why,rows:[]};
  /* the homes the plan has: one entry for each home on each floor; floors that share their rooms share the reading */
  const any=new Set(Object.values(types).flatMap(T=>T.rooms.filter(r=>r.area).map(r=>norm(r.name)))),known={},all=[];plan.floors.forEach(l=>{if(!known[l.key]){const G=new Map();l.rooms.forEach(r=>{let k,h=null;if(plan.homes){h=r.home&&plan.homes.find(q=>q.id===r.home);if(!h)return;k=h.id}else{const m=/^(\S+)\s+(.+)$/.exec(r.name);if(!m)return;const v=nm.homes[m[1]],c=v||m[1];if(!v&&!stackOf[c]&&!types[c])return;k=c;r=Object.assign({},r,{name:m[2]})}
        if(!G.has(k)){const v=String(k),t=h?null:/^type (.+)$/.exec(v);G.set(k,{key:v,stack:h?String(h.stack!=null?h.stack:''):t||(!stackOf[v]&&types[v])?null:v,page:t?t[1]:!h&&!stackOf[v]&&types[v]?v:null,said:h&&h.type,rooms:[]})}G.get(k).rooms.push(r)});
      known[l.key]=[...G.values()].map(H=>{H.shapes=H.rooms.map(r=>r.pts);H.box=box(H.shapes.flat());H.openings=[];for(const o of l.openings){const n=turn([0,300],o.r||0),s=[1,-1].map(k=>{const p=[o.x+k*n[0],o.y+k*n[1]];return H.rooms.findIndex(r=>inside(p,r.pts))});if(s[0]>=0||s[1]>=0)H.openings.push(Object.assign({},o,{sides:s}))}
        const want=H.page||(rowAt(H.stack,l.name)||{}).type||H.said;let best=null;for(const t of Object.keys(types).sort()){const u=unlike(types[t],H,nm.rooms[t],any);if(!best||u<best[1])best=[t,u]}
        /* the type is read from the shapes; the type it should be has the benefit of a near tie */
        const u=types[want]?unlike(types[want],H,nm.rooms[want],any):1;H.type=H.page||(best&&best[1]<0.5?(u<=best[1]+0.02?want:best[0]):best?null:want);const T=types[H.type];if(T)H.fit=fit(T,H,roomPairs(T,H,nm.rooms[H.type]));return H})}
    known[l.key].forEach(H=>all.push({H,floor:l.name}))});
  const one=Object.values(known).flat(),sample=one.length>0&&one.every(H=>H.page),home=s=>typeof s!=='object'?(rowsOf[s]?home(rowsOf[s][0]):one.find(H=>H.stack===s)):(all.find(a=>a.H.stack===s.stack&&(runOf.get(s)||[]).includes(a.floor))||{}).H||(rowsOf[s.stack].length<2?one.find(H=>H.stack===s.stack):undefined),PAGE='not scored: the plan is a page of home types, not a building',NOKIT='not scored: the kit does not say';
  /* homes and mix */
  const kitN={},drawnN={},rightN={};let homeRows=0;all.forEach(({H})=>{const t=H.said||H.type||'no type of the kit';drawnN[t]=(drawnN[t]||0)+1});
  const byFloor=stacks.length&&stacks.every(s=>runOf.get(s));if(byFloor)stacks.forEach(s=>kitN[s.type]=(kitN[s.type]||0)+runOf.get(s).length);
  (kit.mix||[]).filter(said).forEach(m=>{const n=m.types.reduce((a,t)=>a+(kitN[t]||0),0);if(byFloor&&n!==m.count)warn.push(`the measured file disagrees with itself: the mix says ${m.count} of ${m.types.join(' and ')}, stacks and floors give ${n}`);if(!byFloor&&m.types.length===1)kitN[m.types[0]]=m.count});
  if(sample)none('homes',PAGE);else if(!Object.keys(kitN).length)none('homes',NOKIT);else{
    const seen=new Set();all.forEach(({H,floor})=>{const s=rowAt(H.stack,floor),t=H.said||H.type,id=H.stack+' '+floor;if(byFloor?s&&t===s.type&&runOf.get(s).includes(floor)&&!seen.has(id):(rightN[t]||0)<(kitN[t]||0)){seen.add(id);rightN[t]=(rightN[t]||0)+1}});
    const sum=o=>Object.values(o).reduce((a,b)=>a+b,0),k=sum(kitN),d=sum(drawnN),r=sum(rightN),keys=[...new Set([...Object.keys(kitN),...Object.keys(drawnN)])].sort();homeRows=k+d-r;
    out.homes={title:TITLE.homes,score:Math.floor(1000*r/homeRows+1e-9)/10,right:r,of:homeRows,pass:PASS.homes,made:`${d} homes drawn, ${k} in the kit; ${byFloor?'right means the right type, in its stack, on its floor':'counted by type only'}`,rows:keys.map(t=>({id:t,ok:(kitN[t]||0)===(rightN[t]||0)&&(drawnN[t]||0)===(kitN[t]||0),say:`${drawnN[t]||0} drawn, kit ${kitN[t]||0}`}))}}
  /* the frame of the kit's site in the plan: turned to the walls, moved to the middle of the homes. Medians, so one home out of place does not carry the others with it */
  let frame=null;const set=(t,dx,dy)=>frame={turn:t,to:p=>{const q=turn([p[0]*1000,p[1]*1000],t);return[q[0]+dx,q[1]+dy]},at:[dx,dy]};const placed=stacks.filter(s=>s.outline&&home(s)).map(s=>{const O=s.outline.map(p=>[p[0]*1000,p[1]*1000]);return{s,O,k:together([O]).at,p:together(home(s).shapes).at}});
  if(placed.length&&!sample){const base=cdiff(grain(placed.flatMap(q=>home(q.s).shapes)),grain(placed.map(q=>q.O)),90),A=[];for(let i=0;i<placed.length;i++)for(let j=0;j<i;j++){const a=placed[i],b=placed[j],u=[a.k[0]-b.k[0],a.k[1]-b.k[1]],v=[a.p[0]-b.p[0],a.p[1]-b.p[1]];A.push([mod((Math.atan2(v[1],v[0])-Math.atan2(u[1],u[0]))/D,360),Math.hypot(...u)])}
    if(!A.length){const s=placed[0].s,H=home(s);A.push([H.fit&&s.turn!=null?mod(H.fit.turn-s.turn,360):0,1])}
    let best=null;for(let k=0;k<4;k++){const t=mod(base+90*k,360),c=A.reduce((s,[a,w])=>s+w*Math.min(20,Math.abs(cdiff(a,t,360))),0);if(!best||c<best[1]-1e-6)best=[t,c]}
    const t=best[0],q=placed.map(q=>turn(q.k,t)),dx=med(placed.map((p,i)=>p.p[0]-q[i][0])),dy=med(placed.map((p,i)=>p.p[1]-q[i][1]));set(t,dx,dy)}
  if(nm.frame&&!sample)set(+nm.frame.turn||0,+nm.frame.x||0,+nm.frame.y||0);
  const building=(k,has,fn)=>sample?none(k,PAGE):!has?none(k,NOKIT):fn();
  building('stacks',stacks.length,()=>part('stacks',stacks.map(s=>{const H=home(s);if(!H)return{id:nameOf(s),ok:false,say:'not drawn'};const bad=[],pl=placed.find(p=>p.s===s),f=H.fit;
      /* the kit has no plan of this home: its place and the type it is said to be are all there is to mark */if(!(types[s.type]&&types[s.type].rooms.length)){if(H.said&&H.said!==s.type)bad.push(`said to be ${H.said}, kit ${s.type}`)}else if(H.type!==s.type)bad.push(`drawn as ${H.type||'no type of the kit'}, kit ${s.type}`);else if(f){if(s.mirror!=null&&f.mirror!==!!s.mirror)bad.push(s.mirror?'not mirrored':'mirrored');if(s.turn!=null&&frame&&Math.abs(cdiff(f.turn-frame.turn,s.turn,360))>TOL.turnDeg)bad.push(`turned ${Math.round(mod(f.turn-frame.turn,360))} degrees, kit ${s.turn}`)}
      if(pl){const q=frame.to([pl.k[0]/1000,pl.k[1]/1000]),d=Math.hypot(q[0]-pl.p[0],q[1]-pl.p[1])/1000;if(d>TOL.placeM)bad.push(`${r1(d)} m out of place`)}return{id:nameOf(s),ok:!bad.length,say:bad.join(', ')}}).concat(sample?[]:[...new Set(one.map(H=>H.stack))].filter(s=>s!=null&&!stackOf[s]).map(s=>({id:s||'a home with no stack',ok:false,say:'the kit has no such stack'}))),`right means the right type, mirroring and turn, within ${TOL.placeM} m of its place${(L=>L.length?`; the kit has no plan of ${L.join(', ')}: marked by place and name only`:'')(stacks.filter(s=>!(types[s.type]&&types[s.type].rooms.length)).map(s=>s.stack))}`));
  /* the homes' own marks: by type, and right only where every home of the type is right */
  const M=new Map(),miss=[];for(const t of Object.keys(types)){const T=types[t],Hs=one.filter(H=>H.type===t);if(!Hs.length){miss.push(t);for(const m of seq(measureHome(t,T,{rooms:[],openings:[]},null,kit,plan)))M.set(m.part+m.id,m);continue}
    for(const H of Hs)for(const m of seq(measureHome(t,T,H,nm.rooms[t],kit,plan))){const k=m.part+' '+m.id,o=M.get(k);if(!o||(o.ok&&!m.ok)||(o.ok===m.ok&&(m.pct||m.off||0)>(o.pct||o.off||0)))M.set(k,m)}}
  const got=p=>[...M.values()].filter(m=>m.part===p),n=(L,f)=>L.filter(f).length,own=(k,L,made,x)=>L.length?part(k,L,made,x):none(k,NOKIT),gone=miss.length?`; no home of type ${miss.join(', ')} found`:'';
  {const L=got('rooms'),d=L.filter(m=>m.pct!=null),b=n(L,m=>m.pct!=null&&(m.pct<=TOL.areaPct||m.m2<=TOL.besideM2+1e-9));/* beside the mark, never in place of it */const z=n(L,m=>m.size);own('rooms',L,`within ${TOL.areaPct}% of the printed area${z?`, or, for ${z} small room${z>1?'s':''}, within ${TOL.smallMm} mm of the printed width and depth (by area alone ${n(L,m=>m.ok&&!m.size)} of ${L.length}, ${Math.floor(1000*n(L,m=>m.ok&&!m.size)/(L.length||1)+1e-9)/10})`:''}; within ${TOL.areaPct}% or ${TOL.besideM2} m2, finer than which a small room is not printed: ${b} of ${L.length}, ${Math.floor(1000*b/(L.length||1)+1e-9)/10}, shown beside the mark and not the mark; ${n(L,m=>m.pct<=10)} within 10%, average miss ${r2(d.reduce((s,m)=>s+m.pct,0)/(d.length||1))}%; ${n(L,m=>m.joined)} drawn as one room where the kit has an open way${gone}`,{beside:{within:`${TOL.areaPct}% or ${TOL.besideM2} m2`,right:b,of:L.length,score:Math.floor(1000*b/(L.length||1)+1e-9)/10}})}
  {const L=got('sizes'),q=L.filter(m=>m.plain);own('sizes',L,`within ${TOL.sizeMm} mm, wall to wall; ${n(L,m=>m.off<=50)} within 50 mm. Rooms drawn with four corners: ${n(q,m=>m.ok)} of ${q.length}; with more: ${n(L,m=>m.ok&&!m.plain)} of ${L.length-q.length}`)}
  {const L=got('doors'),e=n(L,m=>m.extra);own('doors',L,`${n(L,m=>m.there)} of ${L.length-e} join the right two rooms; ${e} drawn that the kit does not show; open ways inside one drawn room, not marked: ${got('open').length}`)}
  {const L=got('hinges');if(L.length)part('hinges',L,'single swing doors the kit shows the hinge of, where one is drawn');else none('hinges',Object.values(types).some(T=>(T.openings||[]).some(o=>o.hinge&&o.into))?'not scored: no door drawn that it could be read from':NOKIT)}
  {const L=got('windows'),e=n(L,m=>m.extra);own('windows',L,`in the right room; ${e} drawn that the kit does not show`)}
  /* outlines: how much of the two outlines together is common to both */
  building('outlines',stacks.some(s=>s.outline),()=>{const L=stacks.filter(s=>s.outline).map(s=>{const H=home(s);if(!H)return{id:s.stack,v:0,say:'not drawn'};const O=[s.outline.map(frame.to)],v=r1(overlap(O,H.shapes).of);return{id:s.stack,v,f:r1(within(O,H.shapes,toFace(H.shapes,plan.wallT))),say:`${v}%`}});let laps=0;for(const l of Object.values(known))for(let i=0;i<l.length;i++)for(let j=0;j<i;j++)if(touch(l[i].box,l[j].box)&&overlap(l[i].shapes,l[j].shapes).m2>0.05)laps++;
    const v=L.map(x=>x.v),F=L.map(x=>x.f||0),mF=Math.floor(10*F.reduce((a,b)=>a+b,0)/F.length+1e-6)/10;out.outlines={title:TITLE.outlines,score:Math.floor(10*v.reduce((a,b)=>a+b,0)/v.length+1e-6)/10,right:null,of:L.length,pass:PASS.outlines,made:`mean overlap of ${L.length} outlines, ${r1(Math.min(...v))} to ${r1(Math.max(...v))}%, rooms to the middle of the walls; with the thickness of the outside walls, in which a kit may draw its line anywhere, ${mF}, shown beside the mark and not the mark; ${laps} pairs of homes run into each other`,rows:L.map(x=>({id:x.id,ok:x.v>=90,say:x.say})),beside:{within:'the thickness of the outside walls',score:mF}}});
  /* distances */
  const dist=(kit.distances||[]).filter(said);building('distances',dist.length,()=>part('distances',dist.map(d=>{const id=d.what||`${d.from.join(', ')} to ${[].concat(d.to).join(', ')}`,A=d.from.map(home),B=d.to==='plot'?null:d.to.map(home);if(A.some(h=>!h)||(B&&B.some(h=>!h)))return{id,ok:false,say:'a home is not drawn'};if(!B&&!plan.plot)return{id,ok:false,say:'no plot line drawn'};
      const E=B?B.flatMap(h=>h.shapes.flatMap(edges)):edges(plan.plot),L=[];
      if(d.along&&frame){/* turned so that the way of the arrow is straight down */const u=turn(d.along,frame.turn),t=90-Math.atan2(u[1],u[0])/D,R=P=>P.map(p=>turn(p,t)),far=E.map(R);for(const h of A){const S=h.shapes.map(R),b=box(S.flat());for(let i=0;i<9;i++){const x=b[0]+(b[2]-b[0])*(2*i+1)/18,hit=L=>L.filter(([p,q])=>(p[0]>x)!==(q[0]>x)).map(([p,q])=>p[1]+(q[1]-p[1])*(x-p[0])/(q[0]-p[0])),y=Math.max(...hit(S.flatMap(edges))),z=hit(far).filter(v=>v>y);if(isFinite(y)&&z.length)L.push((Math.min(...z)-y)/1000)}}}
      else L.push(gap(A.flatMap(h=>h.shapes.flatMap(edges)),E)/1000);
      if(!L.length)return{id,ok:false,say:'nothing that way'};const off=Math.min(...L.map(v=>Math.abs(v-d.m))),a=Math.min(...L),b=Math.max(...L);return{id,ok:off<=TOL.distanceM+1e-9,off,say:`${r1(a)}${r1(b)!==r1(a)?` to ${r1(b)}`:''} m, kit ${d.m}`}}),`within ${TOL.distanceM} m of the printed distance`));
  /* facilities and pools: found by name */
  const things=l=>l.rooms.map(r=>({name:r.name,P:r.pts,floor:l.name})).concat(l.things.filter(o=>!/^(lift|stair|parking|xtree)$/.test(o.shape)).map(o=>({name:o.name||'',P:itemShape(o),floor:l.name}))),every=plan.floors.filter((l,i)=>plan.floors.findIndex(q=>q.key===l.key)===i||l.things.length).flatMap(things);
  const find=(name,alias)=>{if(alias){const A=every.filter(t=>[].concat(alias).some(a=>norm(a)===norm(t.name)));if(A.length)return A}const L=every.map(t=>[likeness(name,t.name),t]).filter(([s])=>s>=0.66),top=Math.max(0,...L.map(([s])=>s));return L.filter(([s])=>s===top).map(([,t])=>t)};
  const fac=(kit.facilities||[]).filter(said);building('facilities',fac.length,()=>{const L=fac.map(q=>{const id=[q.no,q.name].filter(Boolean).join(' '),c=find(/* the floor in brackets is no part of a name */String(q.name).replace(/\s*\((?:basement|level|storey|floor)\s*\w+\)/i,''),nm.facilities[id]);if(!c.length)return{id,ok:false,say:'not found'};const on=q.level?c.filter(t=>t.floor===onLevel(q.level)):c;if(!on.length)return{id,ok:false,drawn:1,say:`on ${[...new Set(c.map(t=>t.floor))].join(', ')}, kit ${q.level}`};
      if(!q.at||!frame)return{id,ok:true,drawn:1};const p=frame.to(q.at),d=Math.min(...on.map(t=>inside(p,t.P)?0:Math.min(...edges(t.P).map(e=>segD(p,...e)))))/1000;return{id,ok:d<=TOL.facilityM,drawn:1,d,say:d<=TOL.facilityM?'':`${r1(d)} m from its place`}});
    part('facilities',L,`found by name, on the right floor, within ${TOL.facilityM} m of its number; the furthest right one is ${r1(Math.max(0,...L.filter(x=>x.ok).map(x=>x.d||0)))} m off`)});
  const pools=(kit.pools||[]).filter(q=>said(q)&&(q.area||q.length));building('pools',pools.length,()=>part('pools',pools.map(q=>{const c=find(q.name,nm.pools[q.name]).filter(t=>(!q.level||t.floor===onLevel(q.level))&&!/\b(terrace|deck|surround|edge)\b/i.test(t.name||''));if(!c.length)return{id:q.name,ok:false,say:'not found'};const a=together(c.map(t=>t.P)).area,l=c.flatMap(t=>edges(t.P)).map(([a,b])=>Math.hypot(a[0]-b[0],a[1]-b[1])/1000),ends=q.length?c.map(t=>longBox(t.P)/1000).concat(c.length>1?longBox(c.flatMap(t=>t.P))/1000:[]):[],near=q.length?l.concat(ends).reduce((m,v)=>Math.abs(v-q.length)<Math.abs(m-q.length)?v:m,0):0,
      okA=!q.area||Math.abs(a-q.area)<=q.area*TOL.poolPct/100,okN=!q.length||Math.abs(near-q.length)<=q.length*TOL.lengthPct/100,/* only in a pool with bends: a plain one is as long as its side */run=okN?0:Math.max(0,...c.filter(t=>t.P.length>4).map(t=>lane(t.P)/1000)),okL=okN||run>=q.length*(1-TOL.lengthPct/100);return{id:q.name,ok:okA&&okL,say:[q.area?`${Math.round(a)} m2, kit ${q.area}`:'',q.length?`${okL&&!okN?`a line of ${r1(run)} m in it`:`${r1(near)} m long`}, kit ${q.length}`:''].filter(Boolean).join('; ')}}),`water within ${TOL.poolPct}% of the printed area, and ${TOL.lengthPct}% of the length where printed: a straight side, from end to end, or in a pool with bends a straight line of water of that length`));
  /* parking: a space counts if a car can stand in it */
  const pk=said(kit.parking)&&kit.parking;building('parking',pk&&pk.total,()=>{let drawn=0,acc=0,lost=0,good=0;for(const l of plan.floors){const bad=l.lifts.map(o=>itemShape(o)),L=l.things.concat(l.own||[]).filter(o=>o.shape==='parking').map(o=>({P:itemShape(o),a:/accessib|disabled|handicap/i.test([o.name,o.label,o.code].join(' '))}));L.forEach(q=>q.b=box(q.P));
        L.forEach((q,i)=>{const on=P=>touch(q.b,box(P))&&overlap([q.P],[P]).m2>TOL.lotM2;drawn++;if(bad.some(on)||L.some((r,j)=>j<i&&touch(q.b,r.b)&&on(r.P)))lost++;else{good++;if(q.a)acc++}});
        for(const o of l.things)if(/^x(park|mscp)$/.test(o.shape)){const n=+(o.op&&o.op.lots)||0,a=+(o.op&&o.op.acc)||0;drawn+=n+a;good+=n+a;acc+=a}}
      const ka=pk.accessible||0,plainK=pk.total-ka,plain=good-acc,right=Math.min(plainK,plain+Math.max(0,acc-ka))+Math.min(ka,acc),of=Math.max(pk.total,good),rows=[{id:'spaces',ok:good===pk.total,say:`${drawn} drawn, ${good} a car can use, kit ${pk.total}`}];if(pk.accessible!=null)rows.push({id:'accessible spaces',ok:acc===ka,say:`${acc} marked as accessible, kit ${ka}`});
      out.parking={title:TITLE.parking,score:Math.floor(1000*right/of+1e-9)/10,right,of,pass:PASS.parking,made:`${lost} stand on a lift, a stair or another space`,rows}});
  const parts={};for(const k of Object.keys(TITLE))parts[k]=out[k];
  const look=opt.look;if(look&&(!(look.score>=0&&look.score<=100)||!look.by))throw new Error('the outside look needs a mark from 0 to 100 and who gave it');
  return{kit:kit.name||'',parts,look:look?{score:look.score,by:look.by,pass:PASS.look}:null,frame:frame?{turn:r2(frame.turn),x:Math.round(frame.at[0]),y:Math.round(frame.at[1])}:null,notMarked:NOT_MARKED,warnings:warn}}

/* ---- words ---- */
const met=p=>p.score==null?'not scored':p.pass==null?'no pass mark set':p.score>=p.pass?`meets ${p.pass}`:`below ${p.pass}`;
export function report(s,full=true){const L=[`Kit: ${s.kit||'(no name)'}`];s.warnings.forEach(w=>L.push('  WARNING '+w));
  for(const p of Object.values(s.parts)){L.push(`${p.title.padEnd(31)}${p.score==null?'not scored':`${p.score.toFixed(1).padStart(5)}  ${p.right==null?`${p.of} compared`:`${p.right} of ${p.of}`}  ${met(p)}`}`,`    ${p.made}`);if(full)p.rows.filter(r=>!r.ok).forEach(r=>L.push(`    - ${r.id}${r.say?': '+r.say:''}`))}
  L.push(`${'Outside look (a judge, apart)'.padEnd(31)}${s.look?`${s.look.score.toFixed(1).padStart(5)}  given by ${s.look.by}  ${met(s.look)}`:'not scored: no judge has given a mark'}`,`Not marked by this tool: ${s.notMarked.join('; ')}.`,'There is no overall mark: the parts are not alike, and a part that is not scored is not counted as right.');return L.join('\n')+'\n'}

/* ---- every kit in the private list ---- */
export function brief(s){const o={};for(const[k,p]of Object.entries(s.parts))o[k]={score:p.score,right:p.right,of:p.of,wrong:p.rows.filter(r=>!r.ok).map(r=>r.id)};if(s.look)o.look={score:s.look.score,right:null,of:null,wrong:[]};return o}
export function fell(was,now){const L=[];for(const k of Object.keys(was)){const a=was[k],b=now[k]||{score:null,wrong:[]},t=TITLE[k]||'Outside look';if(a.score==null)continue;const fresh=b.wrong.filter(w=>!a.wrong.includes(w));if(b.score==null)L.push(`${t}: was ${a.score}, now not scored`);else if(b.score<a.score)L.push(`${t}: ${a.score} to ${b.score}${fresh.length?`; newly wrong: ${fresh.join(', ')}`:''}`);else if(fresh.length&&k!=='outlines')L.push(`${t}: no lower, but newly wrong: ${fresh.join(', ')}`)}return L}
export function runAll(listFile,o={}){const at=outside(listFile),dir=path.dirname(at),list=readJson(at),hist=outside(at.replace(/\.json$/i,'')+'-history.json',!o.noKeep),H=fs.existsSync(hist)?readJson(hist):{kits:{}},text=[],json={};let down=0;
  const names=(list.kits||[]).map(k=>k.name);if(!names.length||names.some(n=>!n)||new Set(names).size!==names.length)throw new Error('the list needs kits, each with a name of its own');
  for(const k of list.kits){const p=f=>path.resolve(dir,f),s=score(readKit(p(k.measured)),readJson(outside(p(k.plan))),{names:k.names?readJson(outside(p(k.names))):null,look:k.look});s.kit=k.name;const now=brief(s),runs=H.kits[k.name]=H.kits[k.name]||[],last=runs[runs.length-1];
    text.push(report(s,false)+(k.drawnBy?`Drawn by: ${k.drawnBy}\n`:''));
    if(!last)text.push('First time scored: nothing to compare with.\n');else{const f=fell(last,now);down+=f.length;text.push(f.length?`FELL since the last time:\n${f.map(x=>'  - '+x).join('\n')}\n`:'Nothing fell since the last time.\n');json[k.name]=Object.assign(s,{fell:f})}
    json[k.name]=json[k.name]||Object.assign(s,{fell:null});if(JSON.stringify(last)!==JSON.stringify(now))runs.push(now)}
  const left=Object.keys(H.kits).filter(n=>!names.includes(n));if(left.length){down+=left.length;text.push(`FELL OUT of the list, scored before: ${left.join(', ')}\n`)}
  if(!o.noKeep)fs.writeFileSync(hist,JSON.stringify(H,null,1)+'\n');return{text:text.join('\n'),json,down}}

if(process.argv[1]&&import.meta.url===pathToFileURL(fs.realpathSync(process.argv[1])).href){
  const A=process.argv.slice(2),flag=k=>{const a=A.find(x=>x===`--${k}`||x.startsWith(`--${k}=`));return a==null?null:a.slice(k.length+3)||true},F=A.filter(a=>!a.startsWith('--'));
  try{if(F.length!==2)throw new Error('usage: kit-score.mjs <measured.json> <plan.json> [--names=file] [--look=n --look-by=who] [--json] [--out=file] | all <kits.json> [--json] [--no-keep]');
    if(F[0]==='all'){const r=runAll(F[1],{noKeep:!!flag('no-keep')});process.stdout.write(flag('json')?JSON.stringify(r.json,null,1)+'\n':r.text);process.exitCode=r.down?1:0}
    else{const to=flag('out')&&outside(flag('out'),true),s=score(readKit(F[0]),readJson(outside(F[1])),{names:flag('names')?readJson(outside(flag('names'))):null,look:flag('look')!=null?{score:+flag('look'),by:flag('look-by')===true?'':flag('look-by')}:null}),j=JSON.stringify(s,null,1)+'\n';if(to)fs.writeFileSync(to,j);process.stdout.write(flag('json')?j:report(s))}
  }catch(e){console.error(e instanceof Refused||!process.env.KIT_DEBUG?e.message:e.stack);process.exitCode=2}}
