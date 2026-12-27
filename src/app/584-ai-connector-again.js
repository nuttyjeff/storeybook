/* ================= AI Connector: what is out of date, laid out again by one command (27 Dec 2026) =================
   After a room is moved or cut out, the ducts, pipes, trays and lights of that floor no longer belong to it. A linked AI had to find that out line by line and send four or five commands for each floor, in the
   right order, and ask between each how far they were: 38 of every 100 calls of four trial jobs only asked that. {"do":"lay_out_again"} does all of it: it looks which floors the review calls out of
   date (svcOld, 469-review-tools.js), and lays them out one at a time from the top floor down, as drains hang in the ceiling of the floor below: ducts and pipes, then trays and data, then lights. At the
   end tanks and pumps are joined to their risers again and fire protection fills in what is missing, where the building had them. It goes the way of every long change (584-ai-connector-long.js), so a
   floor that is finished stays whatever becomes of the rest. In a list with other commands it comes last, and sees what those changed.
     {"do":"lay_out_again"}                      what is out of date      ["floors":"L2-L4"]  these floors, out of date or not: every system that is drawn on them
   A consultant lays out its own systems only: the Mechanical engineer ducts, pipes and sprinklers, the Electrical engineer trays, data and lights */
const AIC_AGAIN='lay_out_again';
AIC_CAN.add(AIC_AGAIN);
/* fire protection on the plan already: a reel, a main or a valve, or an alarm device */
const aicHasFire=O=>O.some(o=>o.t==='item'&&/^(?:HREEL|LVAL|MCP)/.test(o.code||'')||svcRun(o)&&/^(?:drm|wrm)$/.test(svcSys(o)));
/* {parts, say}. S is the plan with the changes before it on it. who: whose systems */
function aicAgainParts(c,who){const nm=levelNames(S.bld),lv=S.bld.levels,D=who&&who.disc||[],may=d=>!D.length||D.includes(d),want=c.floors!=null||c.floor!=null?new Set(dsFloors(c.floors!=null?c.floors:c.floor)||lv.map(l=>l.id)):null,O=lv.map(l=>floorObjsOf(S,l.id)||[]),sys=o=>svcRun(o)?svcSys(o):'',
    old=new Map(),put=(i,k)=>(old.get(i)||old.set(i,new Set()).get(i)).add(k),known=k=>DS_ORDER.includes(k),out=[],said=[];
  if(want){lv.forEach((l,i)=>{if(!want.has(l.id))return;put(i,'-');O[i].forEach(o=>{const k=fpOf(o);if(!k)return;if(k[0]==='drainage'){return}put(i,k[0])});if(O[i-1]&&O[i-1].some(o=>sys(o)==='dr'))put(i,'drainage')})}
  else svcOld().forEach(g=>{const i=lv.findIndex(l=>nm[l.id]===g.f);if(i>=0)(g.K||[]).forEach(k=>put(i,k))});
  /* the drains of a floor hang under it: what crosses them there is laid out round them again */[...old].forEach(([i,K])=>{if(K.has('drainage')&&i>0&&!old.has(i-1))put(i-1,'-')});
  const lit=o=>o.t==='item'&&/^(?:panel|linear|dl|pend)$/.test(o.shape||''),F=[...old.keys()].sort((a,b)=>b-a);let water=false;
  F.forEach(i=>{const K=old.get(i),n=nm[lv[i].id],m=DS_ORDER.filter(k=>K.has(k)&&may(k==='water'||k==='drainage'?'plumb':k==='sprinklers'?'fire':'mech')),has=re=>O[i].some(o=>re.test(sys(o))),E=may('elec')?[has(/^(?:ct|tr)$/)&&'elec_containment',has(/^dt$/)&&'elec_data',O[i].some(lit)&&'elec_lighting'].filter(Boolean):[];
    if(m.some(k=>/water|sprinklers/.test(k)))water=true;const at=(d,x)=>Object.assign({do:d,replace:true,floors:[n],_part:true},x),cmds=[...(m.length?[at('design_services',{system:m})]:[]),...E.map(d=>at(d))];if(!cmds.length)return;
    const w=[...m.map(k=>(Object.values(FP_SYS).find(q=>q[0]===k)||[,k])[1]),...E.map(d=>({elec_containment:'cable trays',elec_data:'data trays',elec_lighting:'lights'})[d])];said.push([n,finAnd(w)]);out.push({cmds,say:`${finAnd(w)} of ${n}`,big:true,floor:n,again:n})});
  if(!out.length)return{parts:[],said,not:old.size&&D.length?`Nothing of yours is out of date. What is belongs to others (${aicAgainSay([...old.keys()].map(i=>[nm[lv[i].id],'ducts, pipes or trays']))}): the Mechanical or the Electrical engineer, or the general assistant, sends the same command.`:''};
  /* outlets that new rooms need, before the trays that go to them */if(may('elec')&&O.some(L=>L.some(o=>o.t==='item'&&/^e(?:sk|dt)$/.test(o.shape||''))))out.unshift({cmds:[{do:'elec_power'}],say:'outlets',big:true,quiet:true,again:''});
  if(water&&(may('plumb')||may('fire'))&&O.some(L=>L.some(plantKind)))out.push({cmds:[{do:'tanks_pumps'}],say:'tanks and pumps joined to their risers',big:true,quiet:true,again:''});
  if(may('fire')&&O.some(aicHasFire))out.push({cmds:[{do:'fire_all'}],say:'fire protection that is missing',big:true,quiet:true,again:''});return{parts:out,said}}
/* which floors got what, floors alike together */
const aicAgainSay=L=>{const m=new Map();L.forEach(([f,t])=>(m.get(t)||m.set(t,[]).get(t)).push(f));return[...m].map(([t,F])=>`${aicFlRun(F)}: ${t}`).join('; ')};
const AIC_AGAIN_NONE='Nothing is out of date: every duct, pipe and tray was laid out for the rooms and columns as they are now. To lay a floor out again all the same, name it: {"do":"lay_out_again","floors":"L2"}.';
/* where it cannot go in parts (the roof is open, the rooms are locked), it says so */
{const b=strAiCmd;strAiCmd=function(d,c,info){if(d!==AIC_AGAIN)return b.apply(this,arguments);throw new Error(roofMode?'lay_out_again works on the floors: go_floor one of them first':'lay_out_again could not be worked in parts here. Send it alone')}}
/* ---- one call for one piece of work ---- the same thing sent again while it is being worked out waits for that, in place of a refusal that has to be asked about */
const aicJobKey=(tool,a)=>tool==='design'?'d|'+JSON.stringify([a.task,a.brief,!!a.replace]):tool==='propose_changes'?'p|'+JSON.stringify(a.commands):'';
const aicSameJob=(tool,a,w)=>aicWorkOn()&&AIC.work.conn===w.conn&&!!AIC.work.key&&AIC.work.key===aicJobKey(tool,a);
/* laid out before, so what is true of every layout was told then: only what this one says of this plan stays */
function aicAgainShort(L){let n=0;const out=L.map(t=>String(t).split('\n').map(l=>l.split(/(?<=[.!?])\s+(?=[A-Z"\u201c(])/).filter(q=>{const no=AIC_STAND.test(q)||/drawn before were taken away to lay|lights and signs were taken away|^Rule SVC-D(?:38|40)|^No toilet is higher than that|^The main stack takes|^The room name tells them apart|^Drains join at 45|^\(The numbers are of/.test(q);if(no)n++;return!no}).join(' ')).filter(q=>q.trim()&&!/^[LB]\d+(?:(?:, | to )[LB]\d+)*: *$/.test(q)).join('\n')).filter(t=>t.trim()&&t.trim()!=='Design services:');if(n)out.push('The cautions of the first layout still hold: drawing sizes, not calculated, and a qualified person must check them.');return out}
