/* ================= rooms a drain keeps out of (29 Dec 2026) =================
   Rule SVC-D21 names water tanks, transformers and switchgear, and places where food is prepared or served. It does not name comms, telecom, MDF, server and data rooms, UPS rooms or cable risers: they were
   shown as breaking it because they are planned for in the same way as switch rooms. Keeping water from over them is good practice, so the planner still does, and the review says
   which of the two it is: a rule with its number, or good practice with none. */
const DS_DATA=/\bcomms\b|communications? (?:room|equipment|riser)|telecom|\b[mi]df\b|server(?!y)|\bdata\b|\bit\b (?:room|riser|shaft|duct)|\belv\b|\bups\b|\bcables?\b/i,DS_POWER=/switch ?(?:room|gear|board)|electric|\b[lh]v\b|transformer|substation/i;
const dsData=q=>!!q&&q.kind==='elec'&&DS_DATA.test(q.name)&&!DS_POWER.test(q.name);
/* a drain the planner found no way round with: it keeps the room it was drawn over, so the review says so instead of offering the same drawing again. Another room, a pipe that was moved, or toilets moved above it, and it is offered */
const dsFitKey=L=>(L||[]).filter(o=>{const t=svcTakes(o);return t&&t.includes('dr')&&!SVC_PLANT[o.code]}).map(o=>[o.x,o.y,o.rot||0].map(Math.round).join()).sort().join(';');
const dsOverKey=(q,fit)=>q.name+'|'+q.pts.flat().map(Math.round).join()+'|'+fit;
function dsOverMark(R,up){const fit=dsFitKey(up);S.objs.forEach(o=>{if(!svcPiece(o)||o.sys!=='dr')return;const h=dsOverRoom(o,R);if(h)o.tried=textKey(dsOverKey(h.q,fit));else delete o.tried})}
const dsTried=(o,q,up)=>!!o.tried&&svcAuto(o)&&o.tried===textKey(dsOverKey(q,dsFitKey(up)));
/* how much the rooms under a set of drains count against it (dsLayOne): less than a clash, more for more rooms, and for one the rule names */
function dsOverScore(L,R,up){const by=new Map();L.forEach(o=>{const h=dsOverRoom(o,R);if(h&&!dsServes(o,h.q,up,R,L))by.set(h.q.id,h.q)});const Q=[...by.values()];return Q.length?100+Math.min(4,Q.length-1)+(Q.some(q=>!dsData(q))?5:0):0}
const DS_OVER_NO=' No way round it was found when the drains were drawn, so drawing them again does not cure it: move the room or the toilets above, or have the plumbing engineer settle it.';
function dsOverIssue(o,q,x,y,f,up,serves,above){const data=dsData(q),none=!serves&&dsTried(o,q,above);
  return{id:`plumb.over:${f}:${o.id}`,disc:'plumb',sev:data?'should':'must',rule:data?'':'SVC-D21',floor:f,ids:[o.id,q.id],at:[Math.round(x),Math.round(y)],text:`${f}: a drain runs over ${q.name}. ${data?'Water kept from over comms, data and UPS equipment is good practice; no rule in use here asks for it.':'Rule SVC-D21 keeps sanitary pipes away from above switchgear, water tanks and places where food is prepared.'}${serves?' It serves a pantry straight above, so no route avoids it: move one of the two, or have the plumbing engineer settle it.':none?DS_OVER_NO:''}`,
    fix:serves||none||!up?null:{cmds:[{do:'design_services',system:'drainage',floors:[up],replace:true}]}}}
/* STARTING VALUE: a stack in a food room counts as worse than one in an open office (DS_RK), as the rule names it */const DS_STACK_FOOD=40000;
/* ---- a drain stack that stands in such a room ---- a shaft of its own there, not one for cables, is a proper place for it */
function dsStackRoom(o,objs,R){const q=R.at(o.x,o.y),inn=s=>{const b=dsBox(s);return o.x>=b.x0&&o.x<=b.x1&&o.y>=b.y0&&o.y<=b.y1},S0=objs.filter(s=>s.t==='item'&&s.shape==='shaft'&&inn(s));
  if(S0.some(s=>dsShaft(s)!=='elec'))return null;if(q&&DS_KEEP.includes(q.kind))return q;const c=S0.find(s=>dsShaft(s)==='elec');return c?{id:c.id,name:c.label||'an electrical shaft',kind:'elec',pts:q?q.pts:[]}:null}
/* the floors on which a stack stands in one: [[floor index, room]] */
function dsStackBad(o){syncFloorOut(S);return S.bld.levels.flatMap((l,i)=>{if(!coreOn(S.bld,o,i))return[];const objs=floorSeen(S,l.id),q=dsStackRoom(o,objs,dsRooms(objs));return q?[[i,q]]:[]})}
REVIEW_CHECKS.push({id:'plumb.stack',disc:'plumb',run:()=>{const nm=levelNames(S.bld);return(S.bld.cores||[]).filter(o=>isRiser(o)&&svcSys(o)==='dr').flatMap(o=>{const B=dsStackBad(o);if(!B.length)return[];const q=(B.find(z=>z[1].kind!=='elec'&&z[1].kind!=='tank')||B[0])[1],data=dsData(q),food=q.kind!=='elec'&&q.kind!=='tank',F=B.map(z=>nm[S.bld.levels[z[0]].id]),none=!!o.tried&&o.tried===dsStackKey(o,B);
  return[{id:`plumb.stack:${o.id}`,disc:'plumb',sev:food?'must':'should',rule:food?'SVC-D21':'',floor:F[0],ids:[o.id,q.id],at:[Math.round(o.x),Math.round(o.y)],text:`${F.join(', ')}: a drain stack stands in ${[...new Set(B.map(z=>z[1].name))].join(', ')}. ${data?'Water kept out of comms, data and UPS rooms is good practice; no rule in use here asks for it.':q.kind==='pantry'?'Rule SVC-D21 keeps stacks out of places where food is prepared or served, unless they are in a shaft.':'Water kept out of rooms of switchgear and tanks is good practice; rule SVC-D21 names only pipes above them.'}${none?' No clear place for it was found on every floor when the drains were drawn, so drawing them again does not cure it: move the room or the toilets, or have the plumbing engineer settle it.':''}`,
    fix:none?null:{cmds:[{do:'design_services',system:'drainage',replace:true}]}}]})}});
/* no better place was found for it: said by the review, until the stack or the rooms move */
const dsStackKey=(o,B)=>textKey([o.x,o.y,...B.map(z=>dsOverKey(z[1],'')),...S.bld.levels.map(l=>dsFitKey(floorObjsOf(S,l.id)))].join()),dsStackTried=(o,B)=>{o.tried=dsStackKey(o,B)};
/* a new place that is no better than the old one: a room the rule names where it stood in one that no rule names, or as many floors */
const dsStackWorse=(B,A)=>{const n=L=>L.filter(z=>!dsData(z[1])).length;return n(B)>n(A)||n(B)===n(A)&&B.length>=A.length};
/* all the drains were drawn again: a stack still in such a room that no drain runs to any more goes, and one that is still needed there is known to have no better place */
function dsStackSweep(note){const net=dsDrainNet();(S.bld.cores||[]).filter(o=>isRiser(o)&&svcSys(o)==='dr'&&!o.locked).forEach(o=>{const B=dsStackBad(o);if(!B.length)return;const nm=[...new Set(B.map(z=>z[1].name))].join(', ');
  if(net.L.some(g=>g.risers.some(r=>r.id===o.id))){dsStackTried(o,B);return}S.bld.cores=S.bld.cores.filter(q=>q.id!==o.id);syncFloorIn(S);note(`A drain stack stood in ${nm} and no drain runs to it any more: it was taken away.`)})}
