/* ================= the marks: one way of counting rooms, for the report card and for the test suites =================
   Plain functions with nothing of the page or the plan in them. The app's report card (481-whole-c-card.js) uses them, and test/tools/team-suite.mjs reads this very
   file, so a room, a desk or a toilet's exhaust cannot be counted one way in one place and another way in the other. The rule is the suite's "strict" mark
   (owner, 23 Dec 2026: count what is missing, and exhaust as air where it is the right service). The weights are chosen for the suite, not a standard.
     programme   what the brief names against what is drawn above ground: the worse of two shares, rooms (by name, each up to the number asked) and desks
     served      rooms with supply or return air, a light and, where a rule in use asks for it, a sprinkler head: the mean of the shares, less the share of
                 rooms on other floors that have a head all the same. A toilet, washroom, bathroom or shower with an exhaust grille has its air; nothing else
                 does. Stairs, lifts, shafts, risers, plant rooms and stores are left out */
const MARK_W={brief:30,must:25,clashes:15,served:15,steps:5,rounds:5,limit:5,programme:40};
const MARK_NOT=/stair|lift|shaft|riser|plant|\bahu\b|\bmep\b|m&e|store|switch|pump|tank|void|duct/i,MARK_WET=/toilet|\bwcs?\b|wash ?rooms?|bath ?room|shower/i;
function markIn(P,x,y){let c=false;for(let i=0,j=P.length-1;i<P.length;j=i++){const[a,q]=P[i],[d,e]=P[j];if((q>y)!==(e>y)&&x<(d-a)*(y-q)/(e-q)+a)c=!c}return c}
/* one floor's objects as they are marked: places to work as the schedule counts them, and each room with what is in it */
function markFloor(O){const I=O.filter(q=>q.t==='item');return{desks:I.reduce((a,q)=>a+(q.cat==='Workstation'?Math.max(1,Math.round(+q.seats||1)):0),0),
  rooms:O.filter(q=>q.t==='room'&&q.pts&&q.pts.length>2).map(r=>{const D=I.filter(q=>markIn(r.pts,q.x,q.y)),has=R=>D.some(q=>R.test(q.name||'')),m2=Math.abs(r.pts.reduce((s,p,i)=>{const n=r.pts[(i+1)%r.pts.length];return s+p[0]*n[1]-n[0]*p[1]},0))/2e6;
    return{name:r.name||'',m2,air:has(/diffuser|(supply|return)( air)? grille/i),exh:has(/exhaust( air)? grille/i),head:has(/sprinkler head/i),light:has(/light|luminaire|troffer/i)}})}}
/* floors: [{kind, desks, rooms}]; brief.named: [[words to find in a room's name, how many, m2 each (left out: any size)], ...]; brief.desks: how many. null: the brief names neither */
function markProgramme(floors,brief){const up=floors.filter(f=>f.kind!=='B'),all=up.flatMap(f=>f.rooms),named=(brief.named||[]).map(([w,n,m2])=>[w,n,Math.round(100*Math.min(n,all.filter(r=>new RegExp(w,'i').test(r.name)).map(r=>m2?Math.min(1,(r.m2||0)/m2):1).sort((a,b)=>b-a).slice(0,n).reduce((a,b)=>a+b,0)))/100]),ask=named.reduce((a,q)=>a+q[1],0),got=named.reduce((a,q)=>a+q[2],0),
  want=brief.desks||0,desks=up.reduce((a,f)=>a+(f.desks||0),0),R=ask?got/ask:null,D=want?Math.min(1,desks/want):null;if(R==null&&D==null)return null;return{named,rooms:[ask,got],desks:[want,desks],rooms_share:R,desks_share:D,score:Math.min(R==null?1:R,D==null?1:D)}}
/* a toilet's exhaust is its air */
const markWet=r=>r.exh&&!r.air&&MARK_WET.test(r.name)?Object.assign({},r,{air:true}):r;
/* rooms: every room, with its floor's id in lid. wants(room): does a rule in use ask for sprinklers on its floor */
function markServed(rooms,wants){const R=rooms.filter(r=>!MARK_NOT.test(r.name)),sh=(k,L)=>(L=L||R).length?L.filter(r=>r[k]).length/L.length:0,wet=R.filter(wants),not=R.filter(r=>!wet.includes(r));
  return{list:R,wet,rooms:R.length,air:sh('air'),sprinkler:sh('head'),light:sh('light'),heads_wanted:wet.length,score:(sh('air')+sh('light')+(wet.length?sh('head',wet):0))/(wet.length?3:2)*(1-(R.length?not.filter(r=>r.head).length/R.length:0))}}
/* the brief's own figures: storeys, basements, total floor area within 10 %, floors inside the site. box: mm */
function markBrief(up,base,gfa,box,brief){const p={};if(brief.storeys)p.storeys=up===brief.storeys?1:0;if(brief.basements)p.basements=base===brief.basements?1:0;if(brief.area_m2){const e=Math.abs(gfa-brief.area_m2)/brief.area_m2;p.area=e<=0.1?1:Math.max(0,1-(e-0.1)/0.4)}
  if(brief.site_w&&brief.site_d&&box){const L=[brief.site_w,brief.site_d].sort((a,b)=>a-b),b=[box.w,box.d].map(v=>v/1000).sort((a,c)=>a-c);p.site=b[0]<=L[0]+0.5&&b[1]<=L[1]+0.5?1:0}const v=Object.values(p);return{parts:p,score:v.length?v.reduce((a,b)=>a+b,0)/v.length:1}}
const markMust=(must,floors)=>1/(1+must/Math.max(1,floors)),markClash=n=>Math.max(0,1-0.5*n);
