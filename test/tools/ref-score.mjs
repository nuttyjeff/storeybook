/* Score an AI-built building against what is known about the real one, so reference builds can be compared without a person looking
   (owner's request, 11 Dec 2026: "implement measured scoring of AI output").
     node test/tools/ref-score.mjs <run dir> <spec.json> [site url]
   <run dir> holds plan.json, reply.txt and view-1.png, view-2.png as test/tools/ref-ai.mjs leaves them. The spec says what to expect.
   Two halves, each out of 100:
     measured  taken from the plan itself: storeys, height, proportions, cladding, colours, windows, roof, and faults (empty floors under others, overlapping rooms)
     judged    with a site url and photos (spec.photos, in test/tools/refs/photos unless REF_PHOTOS names another folder): the real photo and the renders go to the shared AI with a fixed rubric. One quick request.
   Overall = 40% measured + 60% judged. 80 and up is a match, 60 to 79 close, under 60 not close. Without a judge the result is "measured only" and has no grade. */
import fs from 'fs';import path from 'path';import {execFileSync} from 'child_process';
const [,,run,specFile,site]=process.argv;if(!run||!specFile){console.error('usage: ref-score.mjs <run dir> <spec.json> [site url]');process.exit(2)}
const spec=JSON.parse(fs.readFileSync(specFile,'utf8')),E=spec.expect||{},out={name:spec.name,measured:null,judged:null,overall:null,grade:'',facts:{},checks:[],differences:[]};
const COLS=['as designed','white','cream','sand','orange','terracotta','red','green','teal','blue','grey','charcoal'];
/* how near a value is to a wanted range: 1 inside it, falling to 0 at half the low end or double the high end */
const near=(v,[lo,hi])=>!isFinite(v)?0:v>=lo&&v<=hi?1:v<lo?Math.max(0,(v-lo/2)/(lo/2)):Math.max(0,(2*hi-v)/hi);
const add=(what,score,got,want)=>out.checks.push({what,score:Math.round(score*100)/100,got,want});

try{out.model=fs.readFileSync(path.join(run,'model.txt'),'utf8').trim()}catch(e){}
/* cost of the build, from the tokens the service reported. Prices in US dollars per million tokens, Anthropic's first-party list prices as cached on 3 Nov 2026
   (input, output, cache read; a cache write is billed at 1.25 times input). Web searches are counted, not priced: check the current price before quoting one. */
const PRICE={'claude-haiku-5-5':[0.10,0.50,0.01],'claude-sonnet-5-5':[2,10,0.10],'claude-opus-5-5':[4,20,0.20]};
try{const u=JSON.parse(fs.readFileSync(path.join(run,'usage.json'),'utf8'));out.usage=u;/* price by the model that answered, where the service said */if(u.models&&u.models.length===1&&PRICE[u.models[0]])out.model=u.models[0];const P=PRICE[out.model];if(P&&u.requests)out.cost_usd=Math.round((u.input*P[0]+u.cache_write*P[0]*1.25+u.cache_read*P[2]+u.output*P[1])/1e6*1e4)/1e4}catch(e){}
const planFile=path.join(run,'plan.json');
if(fs.existsSync(planFile)){
  const p=JSON.parse(fs.readFileSync(planFile,'utf8')),b=p.bld||{},levels=(b.levels||[]).filter(l=>l.kind!=='B');
  const objsOf=l=>(l.unique?(l.base||[]):(b.typical||[])).concat(l.fit||[]),roomsOf=l=>objsOf(l).filter(o=>o.t==='room'&&Array.isArray(o.pts)&&o.pts.length>2);
  const box=rs=>{const xs=rs.flatMap(r=>r.pts.map(q=>q[0])),ys=rs.flatMap(r=>r.pts.map(q=>q[1]));return xs.length?{w:Math.max(...xs)-Math.min(...xs),d:Math.max(...ys)-Math.min(...ys)}:null};
  const occ=levels.map(l=>roomsOf(l)),top=occ.map(r=>r.length>0).lastIndexOf(true),storeys=top+1,gaps=occ.slice(0,top).filter(r=>!r.length).length;
  const f2f=l=>(+l.ceiling||+b.ceiling||2800)+(+l.void>=0&&l.void!=null?+l.void:+b.void||0)+(+b.slab||250),height=levels.slice(0,storeys).reduce((s,l)=>s+f2f(l),0)/1000;
  const base=box(occ.find(r=>r.length)||[]),mid=box(occ[Math.floor(top/2)]||[])||base,long=mid?Math.max(mid.w,mid.d)/1000:NaN,short=mid?Math.min(mid.w,mid.d)/1000:NaN;
  /* rooms lying on each other: their boxes share more than a strip */
  /* two curved or L-shaped rooms can share a box without touching (the rooms round a ring, a gallery behind flats): then the outlines themselves are compared, on a grid */
  const isBox=p=>p.length===4&&p.every((a,i)=>{const b=p[(i+1)%4];return a[0]===b[0]||a[1]===b[1]}),pip=(x,y,p)=>{let c=false;p.forEach((a,i)=>{const b=p[(i+1)%p.length];if((a[1]>y)!==(b[1]>y)&&x<(b[0]-a[0])*(y-a[1])/(b[1]-a[1])+a[0])c=!c});return c},areaP=p=>Math.abs(p.reduce((s,q,i)=>{const r=p[(i+1)%p.length];return s+q[0]*r[1]-r[0]*q[1]},0)/2),
    trulyOver=(p,q,x,y,w,h)=>{if(isBox(p)&&isBox(q))return true;let n=0;for(let i=0;i<30;i++)for(let j=0;j<30;j++){const X=x+(i+.5)*w/30,Y=y+(j+.5)*h/30;if(pip(X,Y,p)&&pip(X,Y,q))n++}return n/900*w*h>0.05*Math.min(areaP(p),areaP(q))};
  let overlaps=0;occ.forEach(rs=>{for(let i=0;i<rs.length;i++)for(let j=i+1;j<rs.length;j++){const A=box([rs[i]]),B=box([rs[j]]),ax=Math.min(...rs[i].pts.map(q=>q[0])),ay=Math.min(...rs[i].pts.map(q=>q[1])),bx=Math.min(...rs[j].pts.map(q=>q[0])),by=Math.min(...rs[j].pts.map(q=>q[1])),w=Math.min(ax+A.w,bx+B.w)-Math.max(ax,bx),h=Math.min(ay+A.d,by+B.d)-Math.max(ay,by);if(w>300&&h>300&&w*h>0.05*Math.min(A.w*A.d,B.w*B.d)&&trulyOver(rs[i].pts,rs[j].pts,Math.max(ax,bx),Math.max(ay,by),w,h))overlaps++}});
  const kinds=new Set(),cols=new Set(),fo=b.facadeOpt||{};levels.slice(0,storeys).forEach(l=>{const k=l.facade||b.facade||'render';kinds.add(k);if(l.fcol)cols.add(COLS[l.fcol]);roomsOf(l).forEach(r=>{if(r.facade){kinds.add(r.facade);if(r.fcol)cols.add(COLS[r.fcol])}})});
  kinds.forEach(k=>{const c=(fo[k]||{}).col;if(c)cols.add(COLS[c])});
  const glassy=[...kinds].some(k=>/^(glass|fins)$/.test(k)),windows=glassy||[...kinds].some(k=>(fo[k]||{}).win>0),extras=[...kinds].flatMap(k=>[(fo[k]||{}).bal?'balconies':'',(fo[k]||{}).pier?'piers':'',k==='colonial'&&(fo[k]||{}).win?'shutters':'']).filter(Boolean);
  out.facts={storeys,height_m:Math.round(height),long_m:Math.round(long),short_m:Math.round(short),plan_ratio:Math.round(long/short*10)/10,slenderness:Math.round(height/long*10)/10,facades:[...kinds],colours:[...cols],windows,roof:b.roof||'flat',extras:[...new Set(extras)],empty_floors_under_others:gaps,overlapping_rooms:overlaps};
  if(E.storeys)add('storeys',near(storeys,E.storeys),storeys,E.storeys);
  if(E.height_m)add('height (m)',near(height,E.height_m),Math.round(height),E.height_m);
  if(E.plan_ratio)add('plan length to depth',near(long/short,E.plan_ratio),out.facts.plan_ratio,E.plan_ratio);
  if(E.slenderness)add('height to length',near(height/long,E.slenderness),out.facts.slenderness,E.slenderness);
  if(E.facades_any)add('cladding',E.facades_any.some(k=>kinds.has(k))?1:0,[...kinds],E.facades_any);
  if(E.colours_any)add('colour',E.colours_any.some(c=>cols.has(c))?1:E.colours_any.includes('as designed')&&!cols.size?1:0,[...cols],E.colours_any);
  if(E.windows!=null)add('windows',windows===E.windows?1:0,windows,E.windows);
  if(E.roof_any)add('roof',E.roof_any.includes(out.facts.roof)?1:0,out.facts.roof,E.roof_any);
  (E.extras||[]).forEach(x=>add(x,out.facts.extras.includes(x)?1:0,out.facts.extras.includes(x),true));
  /* a site plot (15 Dec 2026): the boundary placed from the map has the plot's area, and every room on every floor stays inside it and its setback (basements: inside the boundary) */
  if(E.plot_area_m2!=null||E.inside_site){const all=(b.cores||[]).concat(p.objs||[]),B=all.find(o=>o&&o.t==='wall'&&o.site==='boundary'&&Array.isArray(o.pts)&&o.pts.length>=3);
    const pa=P=>Math.abs(P.reduce((a,q,i)=>{const r=P[(i+1)%P.length];return a+q[0]*r[1]-r[0]*q[1]},0))/2,pin=(x,y,P)=>{let c=false;for(let i=0,j=P.length-1;i<P.length;j=i++){if((P[i][1]>y)!==(P[j][1]>y)&&x<(P[j][0]-P[i][0])*(y-P[i][1])/(P[j][1]-P[i][1])+P[i][0])c=!c}return c},
      sd=(x,y,a,c)=>{const dx=c[0]-a[0],dy=c[1]-a[1],L=dx*dx+dy*dy;let t=L?((x-a[0])*dx+(y-a[1])*dy)/L:0;t=Math.max(0,Math.min(1,t));return Math.hypot(x-a[0]-t*dx,y-a[1]-t*dy)},edge=(x,y,P)=>Math.min(...P.map((q,i)=>sd(x,y,q,P[(i+1)%P.length]))),
      inset=(P,d)=>{const off=k=>{const n=P.length,L=[];for(let i=0;i<n;i++){const a=P[i],c=P[(i+1)%n],dx=c[0]-a[0],dy=c[1]-a[1],l=Math.hypot(dx,dy)||1;L.push([[a[0]-dy/l*k,a[1]+dx/l*k],[c[0]-dy/l*k,c[1]+dx/l*k]])}return L.map((l1,i)=>{const[p1,p2]=L[(i+n-1)%n],[p3,p4]=l1,den=(p1[0]-p2[0])*(p3[1]-p4[1])-(p1[1]-p2[1])*(p3[0]-p4[0]);if(Math.abs(den)<1e-9)return p3;const t=((p1[0]-p3[0])*(p3[1]-p4[1])-(p1[1]-p3[1])*(p3[0]-p4[0]))/den;return[p1[0]+t*(p2[0]-p1[0]),p1[1]+t*(p2[1]-p1[1])]})};const A=off(d),Bq=off(-d);return pa(A)<pa(Bq)?A:Bq};
    if(E.plot_area_m2!=null){const a=B?pa(B.pts)/1e6:NaN;out.facts.plot_area_m2=B?Math.round(a):null;add('plot area (m²) within 5%',B&&Math.abs(a-E.plot_area_m2)/E.plot_area_m2<=0.05?1:B?near(a,[E.plot_area_m2*0.95,E.plot_area_m2*1.05]):0,out.facts.plot_area_m2,E.plot_area_m2)}
    if(E.inside_site){const SB=B&&+B.setback>0?inset(B.pts,+B.setback):null;let n=0,bad=0;(b.levels||[]).forEach(l=>{objsOf(l).filter(o=>o.t==='room'&&Array.isArray(o.pts)&&o.pts.length>2).forEach(r=>{n++;let ok=true;r.pts.forEach((a,i)=>{const c=r.pts[(i+1)%r.pts.length],m=Math.max(1,Math.ceil(Math.hypot(c[0]-a[0],c[1]-a[1])/2000));for(let k=0;k<m;k++){const x=a[0]+(c[0]-a[0])*k/m,y=a[1]+(c[1]-a[1])*k/m;if(!pin(x,y,B.pts)&&edge(x,y,B.pts)>50)ok=false;else if(l.kind!=='B'&&SB&&!pin(x,y,SB)&&edge(x,y,SB)>50)ok=false}});if(!ok)bad++})});
      out.facts.rooms_outside_site=B?bad:null;add('every room inside the boundary and setback',B&&n?1-bad/n:0,B?`${bad} of ${n} outside`:'no site boundary','0 outside')}}
  add('no empty floors under others',gaps?0:1,gaps,0);add('no overlapping rooms',overlaps?Math.max(0,1-overlaps/10):1,overlaps,0);
  out.measured=Math.round(100*out.checks.reduce((s,c)=>s+c.score,0)/out.checks.length);
}else out.facts={error:'no plan.json in the run folder'};

/* the judge: the same rubric every time, so scores can be compared from run to run */
const PH=process.env.REF_PHOTOS||path.join(path.dirname(specFile),'photos'),photos=(spec.photos||[]).map(f=>path.join(PH,f)).filter(f=>fs.existsSync(f)),views=['view-1.png','view-2.png'].map(f=>path.join(run,f)).filter(f=>fs.existsSync(f));
if(site&&photos.length&&views.length){
  const img=f=>({type:'image',source:{type:'base64',media_type:/\.png$/i.test(f)?'image/png':'image/jpeg',data:fs.readFileSync(f).toString('base64')}});
  const content=[{type:'text',text:`REFERENCE: ${photos.length} photo${photos.length>1?'s':''} of the real building (${spec.name}).`},...photos.slice(0,2).map(img),{type:'text',text:'MODEL: the building as built in a floor-plan app, from two sides.'},...views.map(img),{type:'text',text:'Score how closely the MODEL matches the REFERENCE as a simple block model seen from the street. Ignore signage, ornament, surroundings, people, the green ground, floor labels and camera angle. Give integers 0 to 5 for: massing (the blocks and how they stack), proportions (height to length to depth), cladding (material and pattern of each part), colour, windows (pattern and density), roof. 5 = a passer-by would name the building; 3 = the right kind of building with clear differences; 0 = unrelated. Reply with JSON only: {"massing":n,"proportions":n,"cladding":n,"colour":n,"windows":n,"roof":n,"differences":["three short phrases, biggest first"]}'}];
  const body=path.join(run,'judge-request.json');fs.writeFileSync(body,JSON.stringify({model:spec.judge_model||'claude-sonnet-5-5',max_tokens:700,messages:[{role:'user',content}]}));
  try{const u=site.replace(/\/+$/,''),r=JSON.parse(execFileSync('curl',['-sS','-m','150','-X','POST',u+'/api/ai/v1/messages','-H','Origin: '+u,'-H','content-type: application/json','-H','X-App-Pass: proxy-injected','--data-binary','@'+body],{encoding:'utf8',maxBuffer:1e7})),t=((r.content||[]).find(c=>c.type==='text')||{}).text||'',j=JSON.parse(t.slice(t.indexOf('{'),t.lastIndexOf('}')+1)),K=['massing','proportions','cladding','colour','windows','roof'];
    out.judge=Object.fromEntries(K.map(k=>[k,Math.max(0,Math.min(5,+j[k]||0))]));out.judged=Math.round(100*K.reduce((s,k)=>s+out.judge[k],0)/(5*K.length));out.differences=(j.differences||[]).slice(0,3)}catch(e){out.judge_error=String(e.message||e).slice(0,200)}
  fs.rmSync(body,{force:true});
}
out.overall=out.judged!=null&&out.measured!=null?Math.round(0.4*out.measured+0.6*out.judged):out.measured!=null?out.measured:out.judged;
/* the measured half alone only says the plan has the right size and parts; it cannot say the building looks right, so it earns no grade */
out.grade=out.overall==null?'no score':out.judged==null?'measured only':out.overall>=80?'match':out.overall>=60?'close':'not close';
fs.writeFileSync(path.join(run,'score.json'),JSON.stringify(out,null,1));
console.log(`${spec.name}: overall ${out.overall} (${out.grade}) · measured ${out.measured??'-'} · judged ${out.judged??'-'}${out.cost_usd!=null?' · US$'+out.cost_usd.toFixed(3)+' ('+out.usage.requests+' requests)':''}${out.differences.length?' · '+out.differences[0]:''}`);
