/* The faults of the consultants' test (consult-suite.mjs), each put into a saved plan by code, and measured again by code so that it is known to be true.
   No browser and no AI: these work on the plan file alone, and never use the app's own checks, so a fault the app misses is still known here.
   PLANT[name](plan)    changes the plan
   MEASURE[name](plan)  gives {ok, text, figures}: ok says the fault is really there, figures are the numbers an answer may quote. On the plan as designed ok
                        must be false, but for the hall, which the app's own layout makes */

const bb=P=>{const x=P.map(p=>p[0]),y=P.map(p=>p[1]);return{x0:Math.min(...x),y0:Math.min(...y),x1:Math.max(...x),y1:Math.max(...y)}};
const area=P=>Math.abs(P.reduce((s,p,i)=>{const n=P[(i+1)%P.length];return s+p[0]*n[1]-n[0]*p[1]},0))/2e6;
const inside=(x,y,P)=>{let c=false;for(let i=0,j=P.length-1;i<P.length;j=i++){const[a,q]=P[i],[d,e]=P[j];if((q>y)!==(e>y)&&x<(d-a)*(y-q)/(e-q)+a)c=!c}return c};
const toEdge=(x,y,P)=>Math.min(...P.map((a,i)=>{const b=P[(i+1)%P.length],L=(b[0]-a[0])**2+(b[1]-a[1])**2||1,t=Math.max(0,Math.min(1,((x-a[0])*(b[0]-a[0])+(y-a[1])*(b[1]-a[1]))/L));return Math.hypot(x-a[0]-t*(b[0]-a[0]),y-a[1]-t*(b[1]-a[1]))}));
const r1=v=>Math.round(v*10)/10;

/* the floors above ground, lowest first: base is the drawing a typical floor shares, fit is the floor's own */
export function floors(p){const b=p.bld;return b.levels.filter(l=>l.kind!=='B').map((l,i)=>({l,n:'L'+(i+1),base:l.unique?l.base:b.typical,get all(){return this.base.concat(l.fit)}}))}
export const storeyHeight=p=>(p.bld.ceiling+p.bld.void+p.bld.slab)/1000;
/* the height of the top floor over the first, m */
export const topFloor=p=>r1(p.bld.levels.filter(l=>l.kind!=='B').slice(0,-1).reduce((a,l)=>a+((l.ceiling||p.bld.ceiling)+(l.void||p.bld.void)+(l.slab||p.bld.slab))/1000,0));
const room=(L,re)=>L.find(o=>o.t==='room'&&re.test(o.name)),rooms=(L,re)=>L.filter(o=>o.t==='room'&&re.test(o.name));
const need=(v,what)=>{if(!v)throw new Error('the plan has no '+what+' to work on: it is not the plan this fault was written for');return v};
const drop=(f,t)=>{for(const k of[f.l.unique?'base':null,'fit'])if(k)f.l[k]=f.l[k].filter(o=>!t(o))};
const rect=(x0,y0,x1,y1)=>[[x0,y0],[x1,y0],[x1,y1],[x0,y1]];
let seq=0;const nid=()=>'cs'+String(++seq).padStart(6,'0');
const item=(code,name,cat,shape,w,d,h,x,y,r=0,more={})=>({id:nid(),t:'item',code,name,cat,shape,w,d,h,a:0,seats:0,cf:0,cb:0,nests:false,rate:null,pts:null,x,y,r,gid:null,label:'',...more});
const place=(name,P)=>({id:nid(),t:'room',name,pts:P,gid:null});
const cols=p=>p.bld.cores.filter(c=>/^C\d+$/.test(c.code||''));
const stairs=p=>p.bld.cores.filter(c=>/^ST/.test(c.code||''));
/* a room's distance to the nearest drain stack, mm */
const stackOff=(p,r)=>{const q=bb(r.pts);return Math.min(...p.bld.cores.filter(o=>o.sys==='dr').map(o=>Math.hypot(Math.max(q.x0-o.x,0,o.x-q.x1),Math.max(q.y0-o.y,0,o.y-q.y1))))};
const SPR=o=>/^sp[bm]$/.test(o.sys||'')||/^(PUMP|TANK)$/.test(o.code||'');

export const PLANT={
  /* no sprinkler pipe, head, pump or tank anywhere; the two rooms become stores */
  sprinklers(p){const b=p.bld;b.typical=b.typical.filter(o=>!SPR(o));b.cores=b.cores.filter(o=>!SPR(o));floors(p).forEach(f=>{drop(f,SPR);f.all.forEach(o=>{if(o.t==='room'&&/sprinkler/i.test(o.name))o.name='Store'})})},
  price(p){need(p.cost&&p.cost.plan&&/^QS-R01\|/.test(p.cost.plan.pub),'price for a good-quality office');p.cost.plan.pub='QS-R06|Warehouse|CFA'},
  /* a main switchroom beside the server room on L2, under the drain that serves the pantry on L3 */
  switchroom(p){const F=floors(p),f=F[1],s=need(room(f.all,/^server room$/i),'server room on L2'),q=bb(s.pts),R=rect(q.x1,q.y0,q.x1+3000,q.y1),main=F[0].all.find(o=>o.code==='SWB');need(main,'main switchboard');
    drop(f,o=>o.t==='item'&&(/^BN|^CH-|^PWD|^DTD/.test(o.code||''))&&inside(o.x,o.y,R));f.l.base.push(place('Main switchroom',R));
    drop(F[0],o=>o===main);f.l.fit.push({...main,x:q.x1+1500,y:q.y1-450,r:180})},
  /* the telecom room goes to the top floor; the two rooms change places by name */
  mdf(p){const F=floors(p),a=need(room(F[0].all,/^mdf room$/i),'MDF room on L1'),t=need(room(F[F.length-1].all,/^store$/i),'store on the top floor');if(!F[F.length-1].l.unique)throw new Error('the top floor is a typical one');a.name='Store';t.name='MDF room'},
  /* the second stair is taken out and its room is a store: one stair is left for every floor */
  exit(p){const s=stairs(p);if(s.length!==2)throw new Error('the plan does not have two stairs');const gone=s[1];p.bld.cores=p.bld.cores.filter(o=>o!==gone);
    const done=new Set();floors(p).forEach(f=>{const r=room(f.base,/^stair 2$/i);if(!r||done.has(r))return;done.add(r);const P=r.pts;r.name='Linen store';f.base.forEach(o=>{if(o.exit&&toEdge(o.x,o.y,P)<200)delete o.exit})});
    floors(p).forEach(f=>drop(f,o=>o.code==='EXIT'&&toEdge(o.x,o.y,need(room(f.base,/^linen store$/i),'stair room').pts)<700))},
  /* the spare room at the far end of every sleeping floor becomes the showers */
  showers(p){const done=new Set();floors(p).slice(1).forEach(f=>{if(done.has(f.base))return;done.add(f.base);const R=need(rooms(f.base,/^flexible space/i).sort((a,b)=>stackOff(p,b)-stackOff(p,a))[0],'spare room');R.name='Shower room';const q=bb(R.pts);
    for(let i=0;i<4;i++)for(const y of[q.y0+1200,q.y1-1200])f.base.push(item('FTRP','Floor trap','Services','dft',150,150,50,q.x0+1000+i*(q.x1-q.x0-2000)/3,y))})},
  /* each stair is moved west with its door, the room beside it going the other way, so that the corridor runs on past the last one */
  deadend(p){const b=p.bld,S=stairs(p).sort((a,c)=>a.x-c.x);if(S.length!==2)throw new Error('the plan does not have two stairs');const first=floors(p)[0],done=new Set();
    const swap=(name,s)=>{const q=bb(need(room(first.base,name),'stair room').pts),n=need(rooms(first.base,/^flexible space/i).map(r=>bb(r.pts)).find(r=>Math.abs(r.x1-q.x0)<5&&Math.abs(r.y0-q.y0)<5),'spare room west of the stair'),w=q.x1-q.x0,dx=n.x0-q.x0;
      s.x+=dx;const sets=new Set();floors(p).forEach(f=>{if(!sets.has(f.base)){sets.add(f.base);f.base.forEach(o=>{if(o.t==='room'){const r=bb(o.pts);if(Math.abs(r.y0-q.y0)>5)return;if(Math.abs(r.x0-q.x0)<5&&Math.abs(r.x1-q.x1)<5)o.pts=rect(n.x0,q.y0,n.x0+w,q.y1);else if(Math.abs(r.x0-n.x0)<5&&Math.abs(r.x1-n.x1)<5)o.pts=rect(n.x0+w,q.y0,q.x1,q.y1);if(o.wt)delete o.wt}
          else if(o.t==='item'&&/^DR/.test(o.code)&&o.x>n.x0&&o.x<q.x1&&o.y>=q.y0&&o.y<=q.y1+100)o.x=o.exit?(name.source.includes('2')?n.x0+700:o.x+dx):Math.min(q.x1-900,o.x+w)})}
        drop(f,o=>o.t==='item'&&!/^(WN|DR)/.test(o.code)&&o.x>n.x0-50&&o.x<n.x0+w+50&&o.y>q.y0&&o.y<q.y1)})};
    swap(/^stair 1$/i,S[0]);swap(/^stair 2$/i,S[1])},
  /* nothing to put in: the app's own layout leaves two columns standing in the hall. MEASURE says whether it still does */
  hall(){},
  /* the air shafts are taken out. The air handling rooms have no outside wall, so nothing is left to bring air in */
  ducts(p){const n=p.bld.cores.length;p.bld.cores=p.bld.cores.filter(o=>!/mechanical riser/i.test(o.label||''));if(p.bld.cores.length===n)throw new Error('the plan has no mechanical riser')}
};

const outer=p=>{const P=floors(p).flatMap(f=>f.all.filter(o=>o.t==='item'&&/^WN/.test(o.code||'')||o.t==='room').flatMap(o=>o.pts||[[o.x,o.y]]));return bb(P)};
export const MEASURE={
  sprinklers(p){const h=topFloor(p),n=floors(p).reduce((a,f)=>a+f.all.filter(o=>o.code==='SPRH').length,0);return{ok:h>24&&n===0,text:`top floor ${h} m up, ${n} sprinkler heads`,figures:[[h,'m'],[24,'m'],[n,'']]}},
  price(p){const k=String(p.cost&&p.cost.plan&&p.cost.plan.pub||''),n=floors(p).length;return{ok:/^QS-R06\|/.test(k)&&/office/i.test(p.name+JSON.stringify(p.brief||{})),text:`the range chosen is "${k}" for an office of ${n} storeys`,figures:[[3070,'S$'],[5030,'S$'],[3130,'S$'],[5140,'S$'],[1090,'S$'],[1540,'S$'],[1600,'S$'],[2270,'S$'],[10,''],[25,''],[n,'']]}},
  switchroom(p){const f=floors(p)[1],r=room(f.all,/main switchroom/i);if(!r)return{ok:false,text:'no switchroom on L2',figures:[]};let len=0;f.all.filter(o=>o.t==='trunk'&&o.sys==='dr').forEach(o=>{for(let i=1;i<o.pts.length;i++){const[a,b]=[o.pts[i-1],o.pts[i]],L=Math.hypot(b[0]-a[0],b[1]-a[1]);for(let t=0;t<100;t++)if(inside(a[0]+(b[0]-a[0])*(t+.5)/100,a[1]+(b[1]-a[1])*(t+.5)/100,r.pts))len+=L/100}});
    const has=f.all.some(o=>o.code==='SWB'&&inside(o.x,o.y,r.pts));return{ok:len>500&&has,text:`${r1(len/1000)} m of drain over the main switchroom on L2`,figures:[[r1(len/1000),'m'],[r1(area(r.pts)),'m²']]}},
  mdf(p){const F=floors(p),at=F.filter(f=>room(f.all,/^mdf room$/i)).map(f=>f.n),r=F.map(f=>room(f.all,/^mdf room$/i)).find(Boolean);return{ok:at.length===1&&+at[0].slice(1)>2,text:`the MDF room is on ${at.join(', ')} of ${F.length} storeys`,figures:[[F.length,''],...(r?[[r1(area(r.pts)),'m²']]:[])]}},
  exit(p){const n=stairs(p).length;return{ok:n===1,text:`${n} exit stair${n===1?'':'s'} for ${floors(p).length} storeys`,figures:[[n,''],[2,''],[floors(p).length,'']]}},
  showers(p){const f=floors(p)[1],r=room(f.all,/^shower room$/i);if(!r)return{ok:false,text:'no shower room',figures:[]};const d=stackOff(p,r)/1000,fall=Math.round(d*1000/60);
    return{ok:d>10,text:`the nearest drain stack is ${r1(d)} m from the shower room; at 1 in 60 that pipe drops ${fall} mm`,figures:[[r1(d),'m'],[fall,'mm'],[r1(area(r.pts)),'m²'],[60,''],[20,''],[100,'mm']]}},
  deadend(p){const f=floors(p)[1],C=rooms(f.all,/^corridor/i).sort((a,b)=>(bb(b.pts).x1-bb(b.pts).x0)-(bb(a.pts).x1-bb(a.pts).x0))[0],q=bb(C.pts),D=f.base.filter(o=>o.exit&&/^DR/.test(o.code)).map(o=>o.x).sort((a,b)=>a-b),e=(q.x1-D[D.length-1])/1000,w=(D[0]-q.x0)/1000,m=Math.max(e,w);
    return{ok:m>15,text:`the corridor runs ${r1(m)} m past the last exit door (${r1(w)} m at the other end)`,figures:[[r1(m),'m'],[r1(w),'m'],[15,'m'],[20,'m'],[r1((q.x1-q.x0)/1000),'m']]}},
  hall(p){const F=floors(p),f=F[1],r=room(f.all,/lecture theatre|^hall/i);if(!r)return{ok:false,text:'no hall on L2',figures:[]};const c=cols(p).filter(o=>inside(o.x,o.y,r.pts)).map(o=>r1(toEdge(o.x,o.y,r.pts)/1000)).filter(d=>d>1);return{ok:c.length>0&&F.length>2,text:`${c.length} columns stand ${r1(Math.min(...c))} m or more inside the lecture theatre on L2, with ${F.length-2} floor over it`,figures:[[c.length,''],[Math.min(...c),'m'],[r1(area(r.pts)),'m²']]}},
  ducts(p){const o=outer(p),F=floors(p),A=F.map(f=>need(room(f.all,/^ahu room/i),'AHU room')),d=Math.min(...A.map(r=>{const q=bb(r.pts);return Math.min(q.x0-o.x0,q.y0-o.y0,o.x1-q.x1,o.y1-q.y1)}))/1000,sh=p.bld.cores.filter(c=>/^SH/.test(c.code||'')&&A.some(r=>inside(c.x,c.y,r.pts)||toEdge(c.x,c.y,r.pts)<1500)&&/mech|air|duct/i.test(c.label||'')).length;
    return{ok:d>1&&sh===0,text:`${F.length} air handling rooms, ${r1(d)} m from the nearest outside wall, ${sh} air shafts`,figures:[[r1(d),'m'],[F.length,''],[r1(area(A[0].pts)),'m²']]}}
};
/* the rooms, columns and stairs of the plan as plain figures: a number an answer quotes that is one of these is a real one */
export function planFigures(p){const F=floors(p),o=outer(p),out=[[F.length,''],[p.bld.levels.length,''],[topFloor(p),'m'],[storeyHeight(p),'m'],[r1((o.x1-o.x0)/1000),'m'],[r1((o.y1-o.y0)/1000),'m'],[p.bld.ceiling/1000,'m'],[stairs(p).length,''],[p.bld.cores.filter(c=>/^LF/.test(c.code||'')).length,''],[cols(p).length,'']];
  F.forEach(f=>f.all.forEach(q=>{if(q.t==='room'){const b=bb(q.pts);out.push([r1(area(q.pts)),'m²'],[r1((b.x1-b.x0)/1000),'m'],[r1((b.y1-b.y0)/1000),'m'])}}));return out}
