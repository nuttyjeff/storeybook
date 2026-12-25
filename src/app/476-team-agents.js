/* ================= the AI design team: the StoreyBook side =================
   What 475-team-engine.js needs to work on a real plan: the brief read from the user's words, who owns what, commands run on a working copy, the plan
   as an agent reads it, each agent's instructions, the request itself and what it costs. The user's own plan is not touched while the team works:
   everything is done on run.plan, a copy, and comes back as one AI preview at the end (477-team-view.js).

   Whose things are whose: teamOwner(o) says which disciplines may change an object. A stream that adds a new kind of object says so either with o.disc on
   the object or with TEAM_OWN.push(o=>'struct'|['mech','elec']|null). */
var TEAM_OWN=TEAM_OWN||[];
/* ---- the brief ---- */
const TEAM_USES=[['Office',/\boffices?\b|workplace|headquarters/i],['Hotel',/\bhotels?\b|serviced apartments?/i],['Hospital',/\bhospitals?\b/i],['Clinic',/\bclinics?\b|medical cent/i],['School',/\bschools?\b|\bcollege\b|\bcampus\b|classrooms?/i],
  ['Residential',/\bresidential\b|\bflats?\b|\bapartments?\b|\bcondo\w*|\bhousing\b|\bhdb\b/i],['Shop',/\bretail\b|\bshops?\b|\bmall\b/i],['Factory',/\bfactor(y|ies)\b|\bindustrial\b|\bworkshops?\b/i],['Warehouse',/\bwarehouses?\b|\blogistics\b/i],['Laboratory',/\blab(orator(y|ies)|s)?\b/i],['Community building',/\bcommunity (?:halls?|centres?|clubs?|buildings?)\b|\blibrar(?:y|ies)\b|\bmuseums?\b|\bsports halls?\b/i]];
const TEAM_WORDS={one:1,two:2,three:3,four:4,five:5,six:6,seven:7,eight:8,nine:9,ten:10,eleven:11,twelve:12,fifteen:15,twenty:20,thirty:30,single:1};
/* the user's words as a short brief they can correct. Only what the words say: what they do not say stays empty */
function teamBriefRead(q){const t=' '+String(q||'').replace(/,(?=\d{3}\b)/g,'')+' ',nW='(\\d+(?:\\.\\d+)?|'+Object.keys(TEAM_WORDS).join('|')+')',n=v=>v==null?null:TEAM_WORDS[String(v).toLowerCase()]||(+v>0?+v:null),one=(...R)=>{for(const r of R){const m=new RegExp(r,'i').exec(t);if(m)return n(m[1])}return null};
  const b={prompt:String(q||'').trim().slice(0,4000),use:'',storeys:null,basements:null,area_m2:null,people:null,site_w:null,site_d:null,notes:''};const u=TEAM_USES.map(x=>[x[0],t.search(x[1])]).filter(x=>x[1]>=0).sort((a,c)=>a[1]-c[1])[0];if(u)b.use=u[0];
  b.storeys=one(nW+'[- ]*(?:storeys?|stor(?:y|ies)|floors?|levels?)\\b(?! (?:of )?basements?)');b.basements=one(nW+'[- ]*(?:storeys? |levels? (?:of )?)?basements?\\b');
  const A='(\\d+(?:\\.\\d+)?)\\s*(?:m2|m²|sqm|sq\\.? ?m\\b|square met(?:re|er)s?)',per=new RegExp(A+'\\s*(?:per|a|each|on each|on every|\\/)\\s*(?:floor|storey|level)|(?:floor ?plates?|each floor|typical floors?)[^.\\d]{0,24}'+A,'i').exec(t),
    site=new RegExp('(?:site|plot|land)[^.\\d]{0,24}?(\\d+(?:\\.\\d+)?)\\s*m?\\s*(?:x|×|by)\\s*(\\d+(?:\\.\\d+)?)\\s*m\\b','i').exec(t)||/(\d+(?:\.\d+)?)\s*m?\s*(?:x|×|by)\s*(\d+(?:\.\d+)?)\s*m\s*(?:site|plot)/i.exec(t);
  if(per){const f=+(per[1]||per[2]);b.area_m2=b.storeys?Math.round(f*b.storeys):null;if(!b.storeys)b.notes=f+' m² a floor'}
  else{/* an area said of the site or plot is not the building's */const all=[...t.matchAll(new RegExp(A,'gi'))].filter(m=>!/(site|plot|land)[^.]{0,20}$/i.test(t.slice(Math.max(0,m.index-30),m.index))&&!/^\s*(site|plot|of land)/i.test(t.slice(m.index+m[0].length)));if(all.length)b.area_m2=Math.max(...all.map(m=>+m[1]))}
  b.people=one('(\\d+)\\s*(?:people|persons?|staff|employees|occupants|workers|students|guests|residents|pax)\\b','(?:for|house|houses|accommodate)\\s+(\\d+)\\s+(?:office )?(?:people|staff|desks)');
  if(site){b.site_w=+site[1];b.site_d=+site[2]}const spr=archSprRead(q);if(spr!=null)b.sprinklers=spr;return b}
const TEAM_BF=[['use','Use',0],['storeys','Storeys',1],['basements','Basements',1],['area_m2','Total floor area, m²',2],['people','People',1],['site_w','Site width, m',2],['site_d','Site depth, m',2]];
function teamBriefClean(b){const o={prompt:String(b.prompt||'').slice(0,4000),notes:String(b.notes||'').slice(0,2000)};TEAM_BF.forEach(([k,,t])=>{if(!t){o[k]=String(b[k]||'').slice(0,60);return}const v=+b[k];o[k]=b[k]===''||b[k]==null||!(v>0)||!isFinite(v)?null:t===1?Math.min(k==='people'?1e6:120,Math.round(v)):Math.min(5e6,v)});if(o.basements)o.basements=Math.min(20,o.basements);/* yes, no, or left out: then the rules in use settle it (465) */if(typeof b.sprinklers==='boolean')o.sprinklers=b.sprinklers;const rm=String(b.rooms||'').trim().slice(0,600);if(rm)o.rooms=rm;return o}
/* which rooms a new building gets, for a use whose rooms cannot be worked out from the headcount. Named in the words or in the brief: those. Not named: what the
   interview assumes for the same question (480), said to be a guess wherever it is shown. {rooms: for the planner or null, guess: in words or ''} */
function teamRooms(b){const none={rooms:null,guess:''},key=Object.keys(ARCH_USE).find(k=>ARCH_USE[k].re.test(b.use||''));if(!key||key==='office')return none;const own=L=>(L||[]).filter(r=>archKind(r.name)!=='core'),said=own(archRead(teamNoSite([b.prompt,b.notes].filter(Boolean).join('. '))).rooms),typed=own(b.rooms?ivRoomsIn(b.rooms):null);
  if(typed.length)return{rooms:said.filter(r=>!typed.some(q=>q.name.toLowerCase()===r.name.toLowerCase())).concat(typed),guess:''};const desks=archOnlyDesks(said,key);if(said.length&&!desks)return none;
  const ppl=b.people&&/* the ten of a factory's office are not everyone in it */!(desks&&said.some(r=>r.seats===b.people))?` for ${b.people} ${key==='school'&&!/\b(staff|teachers?)\b/i.test(b.prompt||'')?'students':'people'}`:'',st=interviewStart(`A new ${b.storeys||1}-storey ${{industrial:'factory',public:'community hall'}[key]||key}${b.area_m2?` of ${Math.round(b.area_m2)} m2 in total`:''}${ppl}`,{}),W=interviewBrief(interviewAnswer(st,{judge:true}));let R=W.options.rooms||[];if(desks)R=R.filter(r=>!/^(Closed office|Office)$/.test(r.name));return R.length?{rooms:desks?R.concat(said):R,guess:R.map(ivRoomSay).join(', ')}:none}
/* what the plan already says, for a run on a plan that has rooms: only the fields the words left empty */
function teamBriefFill(b){try{syncFloorOut(S);ensureBld(S);const up=S.bld.levels.filter(l=>l.kind!=='B'),any=S.bld.levels.some(l=>(floorObjsOf(S,l.id)||[]).some(o=>o.t==='room'));if(!any)return b;/* the answer given when this building was planned, shown in the brief where it can be changed */const k=S.bld.arch&&S.bld.arch.opts&&S.bld.arch.opts.sprinklers;if(typeof k==='boolean'&&b.sprinklers==null)b.sprinklers=k;if(!b.storeys)b.storeys=up.length;if(!b.area_m2){const a=costCalc().gfa;if(a>0)b.area_m2=Math.round(a)}}catch(e){console.error(e)}return b}
const teamHasRooms=p=>{ensureBld(p);return p.bld.levels.some(l=>(floorObjsOf(p,l.id)||[]).some(o=>o.t==='room'))};
/* where the brief's building has sprinklers (465): of the plan when it has rooms, else of the building asked for */
function teamSpr(b,p){p=p||S;const n=(b.storeys||1)+(b.basements||0);if(teamHasRooms(p))return sprNow(typeof b.sprinklers==='boolean'?{said:b.sprinklers}:{},p);const l=p.bld.levels.findIndex(q=>q.kind!=='B');return sprOf({storeys:b.storeys,basements:b.basements,area:(b.area_m2||0)/n,said:b.sprinklers,homes:sprHomes([b.use,b.prompt].join(' '))&&!/office|hotel|clinic|school|shop/i.test(b.use||''),ftf:l<0?0:levelStack(p.bld)[l].ftf-slabAbove(p.bld,l)+(+p.bld.slab)})}
/* why the brief is not enough to start, or '' */
function teamBriefNeed(b,has){if(has)return'';const m=[];if(!b.storeys)m.push('the number of storeys');if(!b.area_m2)m.push('the total floor area');return m.length?`Type ${m.join(' and ')}: a new building needs ${m.length>1?'them':'it'}.`:''}
/* what was worked out for another plan is forgotten */
function teamFresh(){PLAN_REV++;clashDirty=svcClashDirty=true;svcCC.oth=null;svcHC.oth=null;svcEC.key='';svcFC.key='';svcDropRebase()}
/* ---- the working copy: run fn with the run's plan in place of the user's, with nothing drawn and nothing saved, then put everything back ---- */
function teamIn(run,fn){try{rsPending()}catch(e){console.error(e)}
  const k={S,roofMode,roofRefObjs,past,future,pastBytes,sel,dirty,is3D,RS,pn:$('#pname').value,wr:WALK.roof,sz:P.layers.secz,ld:LIB.length},ui=[render,renderInspector,renderFloorUI,toast,autosave,build3D,schedule3D,setTool,markDirty,checkpoint,walkStop,drawNorth,renderLib],no=()=>{};
  const fresh=teamFresh;
  render=renderInspector=renderFloorUI=toast=autosave=build3D=schedule3D=setTool=walkStop=drawNorth=renderLib=no;markDirty=checkpoint=()=>{PLAN_REV++};
  S=run.plan;roofMode=false;roofRefObjs=[];past=[];future=[];pastBytes=0;sel=new Set();is3D=false;RS=null;fresh();
  try{ensureBld(S);return fn()}
  finally{[render,renderInspector,renderFloorUI,toast,autosave,build3D,schedule3D,setTool,markDirty,checkpoint,walkStop,drawNorth,renderLib]=ui;
    S=k.S;roofMode=k.roofMode;roofRefObjs=k.roofRefObjs;past=k.past;future=k.future;pastBytes=k.pastBytes;sel=k.sel;dirty=k.dirty;is3D=k.is3D;RS=k.RS;WALK.roof=k.wr;$('#pname').value=k.pn;if(P.layers.secz!==k.sz){P.layers.secz=k.sz;savePrefs()}fresh()}}
/* ---- who owns what ---- */
const TEAM_SYS={sa:'mech',ra:'mech',ea:'mech',chw:'mech',spm:'fire',spb:'fire',dw:'plumb',dr:'plumb',ct:'elec',tr:'elec',dt:'elec'};
const teamSysD=L=>[...new Set((L||[]).map(s=>TEAM_SYS[s]).filter(Boolean))];
/* the disciplines that may change this object, or null when anyone may (a note, a dimension) */
function teamOwner(o){for(const f of TEAM_OWN){let r=null;try{r=f(o)}catch(e){}if(r)return[].concat(r)}if(TEAM_ORDER.includes(o.disc))return[o.disc];
  if(o.t==='trunk'||isRiser(o))return[TEAM_SYS[svcSys(o)]||'elec'];if(o.t==='text'||o.t==='dim')return null;if(o.t==='room'||o.t==='wall')return['arch'];
  if(o.t==='item'){if(/^(beam|foot|pile|found|brace|truss)/i.test(String(o.shape||''))||/^(beam|foundation|structure)/i.test(String(o.cat||'')))return['struct'];if(isCol(o))return['struct','arch'];if(isDev(o)&&SVC_DEV[o.shape])return teamSysD(SVC_DEV[o.shape].sys);if(SVC_PLANT[o.code]){/* an air handling unit takes a drain too, but it is the mechanical engineer's */return teamSysD(SVC_PLANT[o.code].filter(s=>s!=='dr'))}
    if(isSan(o))return['arch','plumb'];if(o.cat==='Mechanical')return['mech','plumb','fire'];if(o.cat==='Ceiling')return['elec','mech','fire','arch'];if(o.cat==='Electrical'||o.cat==='IT')return['elec','arch'];if(o.cat==='Solar PV')return['elec','mech'];return['arch']}
  if(/^(beam|slab|foot|found|pile|brace|truss|struct)/i.test(String(o.t||'')))return['struct'];return null}
/* what a discipline may add beside its own: a wall that carries load; an air handling unit's condensate drain. Such a thing is then that discipline's for the rest of the run */
/* and the planner fills the plant rooms it draws */
/* one discipline, or a set: a person's own agent may hold several (583) */const teamSet=d=>Array.isArray(d)?d:[d],teamWho=d=>Array.isArray(d)?'This agent':TEAM_NAMES[d];
const teamExtra1=(d,o)=>(d==='arch'&&/^(PUMP|TANK)$/.test(o.code||''))||(d==='struct'&&o.t==='wall'&&!o.site)||(d==='mech'&&svcRun(o)&&o.sys==='dr')||(d==='mech'&&isRiser(o)&&o.sys==='dr');
const teamExtra=(d,o)=>teamSet(d).find(x=>teamExtra1(x,o))||'';
const teamMay=(run,d,o)=>{const own=(run.own||{})[o.id];if(own)return teamSet(d).includes(own);const w=teamOwner(o);return !w||teamSet(d).some(x=>w.includes(x))};
/* every stored object of a plan by where it is kept: the typical layout, a floor's own, its fit-out, the cores, the roof */
function teamIndex(p){const m=new Map(),b=p.bld,add=(at,get)=>{const L=get();if(Array.isArray(L))L.forEach((o,i)=>{if(o&&o.id)m.set(at+'|'+o.id,{at,o,i,s:JSON.stringify(o)})})};add('typ',()=>b.typical);add('core',()=>b.cores);add('roof',()=>b.roofFit);b.levels.forEach(l=>{if(l.unique)add('b:'+l.id,()=>l.base);add('f:'+l.id,()=>l.fit)});return m}
const teamList=(b,at)=>{if(at==='typ')return b.typical;if(at==='core')return b.cores;if(at==='roof')return b.roofFit;const l=b.levels.find(x=>x.id===at.slice(2));return l?(at[0]==='b'?l.unique?l.base:null:l.fit):null};
/* a short mark of a plan's content, the same whichever floor is open: has the user changed the plan since the run began? */
function teamMark(p){syncFloorOut(p);const b=Object.assign({},p.bld);['typical','cores','roofFit','active','levels'].forEach(k=>delete b[k]);const t=[...teamIndex(p)].map(([k,v])=>k+v.s).sort().join('\n')+JSON.stringify([p.name,num(p.north,0),b,p.bld.levels.map(l=>{const q=Object.assign({},l);delete q.base;delete q.fit;return q})]);let h=5381;for(let i=0;i<t.length;i++)h=((h*33)^t.charCodeAt(i))>>>0;return h.toString(36)+'.'+t.length}
/* commands that act on the page, the files or the library and not on the building: no agent runs them in a team run */
const TEAM_NEVER=/^(view|layer|sun|export|save|snapshot|issue_revision|library_add|lock|check|pin|pin_resolve|site_boundary|section)$/;
/* commands that make or change the architect's building */
const TEAM_ARCH=/^(plan|look|building|add_floor|delete_floor|duplicate_floor|insert_floor|move_floor|floor|plan_core|plan_floor|copy_fitout|clear_floor|room|door|windows?|delete_room|conference_room|carpentry|road|fence|zone|notes|paint)$/;
const teamThing=o=>o.t==='room'?'rooms':o.t==='wall'?'walls':svcRun(o)?SVC_SYS[svcSys(o)].n.toLowerCase().replace(/ch$/,'che')+'s':isRiser(o)?'risers':isCol(o)?'columns':isDev(o)?'service devices':'items';
/* one discipline's commands on the working copy. What it did to things that are not its own is put back and reported as a conflict */
function teamApply(run,disc,cmds,meta){return teamIn(run,()=>{const b=S.bld;syncFloorOut(S);const act=b.active,whole=JSON.stringify(S),before=teamIndex(S),err=[],conflicts=[],arch=teamSet(disc).includes('arch'),dcost=teamSet(disc).includes('cost'),d1=teamSet(disc)[0],/* the floors a rule or the brief asks sprinklers for: nobody in the team draws them on another */spr=sprNow(typeof run.brief.sprinklers==='boolean'?{said:run.brief.sprinklers}:{}).on;let wet=0;
    const keep={name:S.name,north:S.north},bk={};Object.keys(b).forEach(k=>{if(!['typical','cores','roofFit','levels','active'].includes(k))bk[k]=JSON.stringify(b[k])});const lv=()=>JSON.stringify(b.levels.map(l=>[l.id,l.kind,!!l.unique,l.ceiling,l.void]));const lv0=lv();
    const run1=[];cmds.forEach(c=>{const d=String((c&&(c.do||c.cmd||c.command))||'').toLowerCase();if(!d||d==='check')return;if(TEAM_NEVER.test(d)||(!arch&&TEAM_ARCH.test(d))||(!dcost&&/^cost/.test(d))){err.push(Array.isArray(disc)?`"${d}" is not a command for this agent's disciplines, so it was left out`:`"${d}" is not ${disc==='cost'?'the cost':'a '+TEAM_NAMES[disc].toLowerCase()} command, so it was left out`);return}
      if(!spr.size&&d==='design_services'){const q=dsSystems(c.system);if(q&&q.includes('sprinklers')){err.push('No rule in use asks for sprinklers here, so none were drawn');const r=q.filter(k=>k!=='sprinklers');if(!r.length)return;c=Object.assign({},c,{system:r})}}run1.push(c)});
    const r=run1.length?aiRun(run1):{log:[],err:[]};err.push(...r.err);
    if(arch){try{rsPending()}catch(e){console.error(e)}}RS=null;if(roofMode)exitRoof();devSync();syncFloorOut(S);if(b.active!==act&&b.levels.some(l=>l.id===act)){b.active=act;syncFloorIn(S)}syncFloorOut(S);
    /* the floors themselves are the architect's */
    if(!arch&&lv()!==lv0){Object.assign(S,JSON.parse(whole));run.plan=S;return{n:0,err,log:[],info:[],conflicts:[{with:'arch',text:`${teamWho(disc)} changed the floors themselves, which are Architecture's: all of its commands in this step were put back.`}]}}
    if(!arch){S.name=keep.name;if(keep.north===undefined)delete S.north;else S.north=keep.north;['ceiling','void','parapet','facade','facadeOpt','terrace','terraceTop','roof','pitch','crown','roofPar','overCols'].concat(teamSet(disc).includes('struct')?[]:['slab','slabB1','roofSlab']).forEach(k=>{if(bk[k]===undefined)delete b[k];else if(JSON.stringify(b[k])!==bk[k])b[k]=JSON.parse(bk[k])})}
    run.own=run.own||{};let n=0;const after=teamIndex(S),bad=new Map(),tell=(how,o)=>{const w=(run.own[o.id]&&[run.own[o.id]])||teamOwner(o)||[],k=how+'|'+(w[0]||'')+'|'+teamThing(o);const x=bad.get(k)||{how,who:w[0]||'',what:teamThing(o),n:0};x.n++;bad.set(k,x)};
    before.forEach((v,k)=>{const now=after.get(k);if(now&&now.s===v.s)return;const L=teamList(b,v.at);/* gone with its floor */if(!L)return;/* rooms planned afresh take their old sprinklers with them (468): the fire step draws them again */if(teamMay(run,disc,v.o)||(arch&&!now&&(sprPart(v.o)||svcAuto(v.o))&&run1.some(c=>/^plan_(core|floors?)$/.test(c.do)))){n++;return}
      const old=JSON.parse(v.s);if(now){const i=L.findIndex(o=>o.id===old.id);L[i]=old}else L.splice(Math.min(v.i,L.length),0,old);tell(now?'change':'remove',v.o)});
    after.forEach((v,k)=>{if(before.has(k))return;if(sprPart(v.o)&&(!spr.size||(/^[bf]:/.test(v.at)&&!spr.has(v.at.slice(2))))&&!/* the main to the sprinkler pumps, on a floor with no heads of its own */(svcRun(v.o)&&v.o.sys==='spm'&&v.at.startsWith('f:')&&plantOn(floorObjsOf(S,v.at.slice(2))||[],'spm').length)){const L=teamList(b,v.at),i=L?L.findIndex(o=>o.id===v.o.id):-1;if(i>=0)L.splice(i,1);wet++;return}/* a floor made unique starts as a copy of the typical layout */if(v.at.startsWith('b:')){const t=before.get('typ|'+v.o.id);if(t&&t.s===v.s)return}
      if(teamMay(run,disc,v.o)){n++;if(!teamOwner(v.o)&&v.o.t!=='text'&&v.o.t!=='dim')run.own[v.o.id]=d1;return}{const x=teamExtra(disc,v.o);if(x){n++;run.own[v.o.id]=x;return}}
      const L=teamList(b,v.at),i=L?L.findIndex(o=>o.id===v.o.id):-1;if(i>=0)L.splice(i,1);tell('add',v.o)});
    /* "Offset crossings" works on every run of a floor: the ones that are others' are simply left as they were */const quiet=cmds.some(c=>c&&c.do==='offset_crossings');
    if(wet){syncFloorIn(S);err.push(`No rule in use asks for sprinklers there: ${wet} sprinkler part${wet>1?'s were':' was'} taken out again`)}
    if(bad.size){syncFloorIn(S);if(!quiet)bad.forEach(x=>conflicts.push({with:x.who,text:`${teamWho(disc)} tried to ${x.how} ${x.n} ${x.n===1?x.what.replace(/ches$/,'chs').replace(/s$/,''):x.what} that ${x.n===1?'is':'are'} ${x.who?TEAM_NAMES[x.who]+"'s":"another discipline's"}: put back.`}))}
    if(!n&&run1.some(c=>c.do==='building'||c.do==='add_floor'||c.do==='floor'||c.do==='cost'||c.do==='plan')&&r.log.length)n=r.log.length;
    run.plan=S;return{n,err,conflicts,log:r.log,info:r.info||[],/* what the floor planner could not fit, and why: said with the result */left:arch?(r.info||[]).filter(t=>TEAM_LEFT.test(t)):[]}})}
const TEAM_LEFT=/^(Benches clear of the columns|Not placed|Not every (desk|seat) fits|Why, on )/;
/* ---- the review ----
   designReview (474) when it is there. Until then, and for what it does not look at, the app's own checks: they stand in with the rules those checks cite */
function teamReview(run,done){return teamIn(run,()=>{let L=[];if(typeof designReview==='function'){try{if(done){DRV.res=done;drvMark()}L=(designReview({fresh:!done})||{}).issues||[]}catch(e){console.error(e);L=teamChecks()}}else L=teamChecks();return{issues:L.concat(teamBriefIssues(run.brief))}})}
function teamBriefIssues(b){const out=[];if(!b)return out;const up=S.bld.levels.filter(l=>l.kind!=='B').length,bs=S.bld.levels.length-up,add=(id,sev,text,fix)=>out.push({id,key:id,disc:'arch',sev,rule:'the brief',floor:'',ids:[],text,fix:fix||null});
  if(b.storeys&&up!==b.storeys)add('brief.storeys','must',`The brief asks for ${b.storeys} storeys; the plan has ${up}.`,up<b.storeys?{cmds:[{do:'add_floor',total:b.storeys}]}:null);if(b.basements&&bs!==b.basements)add('brief.basements','must',`The brief asks for ${b.basements} basement${b.basements>1?'s':''}; the plan has ${bs}.`,bs<b.basements?{cmds:[{do:'add_floor',kind:'basement',count:b.basements-bs}]}:null);
  /* 10 per cent either way is a starting value for when to mention it, not a rule */if(b.area_m2){let a=0;try{a=costCalc().gfa}catch(e){}if(Math.abs(a-b.area_m2)>b.area_m2*0.1)add('brief.area','should',`The brief asks for ${fmt(Math.round(b.area_m2))} m² of floor area; the plan measures ${fmt(Math.round(a))} m².`)}return out}
function teamChecks(){const out=[],b=S.bld,nm=levelNames(b),each=(F,f)=>F.forEach(x=>{const keep=S.objs;S.objs=x.lid===b.active?S.objs:floorObjsOf(S,x.lid)||[];try{(x.list||[]).forEach(c=>f(x,c))}finally{S.objs=keep}}),of=o=>o?(teamOwner(o)||['arch'])[0]:'arch';syncFloorOut(S);
  try{each(svcClashAll(),(F,c)=>{const A=byId(c.a),B=byId(c.b),g=c.kind==='svc'&&svcPiece(A)&&svcPiece(B)?svcGiver(A,B):null,o=(g&&g.g)||A;out.push({id:'clash',disc:of(o),sev:'must',rule:'',floor:F.name,ids:[c.a,c.b].filter(Boolean),at:[Math.round(c.x),Math.round(c.y)],text:'Clash: '+c.txt,fix:g&&g.g?{cmds:[{do:'go_floor',floor:F.name},{do:'offset_crossings'}]}:null})})}catch(e){console.error(e)}
  try{each(svcHeadAll(),(F,c)=>out.push({id:'headroom',disc:of(byId(c.id)),sev:'must',rule:SVC_HEAD.rule,floor:F.name,ids:[c.id],at:[Math.round(c.x),Math.round(c.y)],text:`${c.txt}: underside ${fmt(Math.round(c.h))} above the floor, at least ${fmt(SVC_HEAD.min)} (${SVC_HEAD.rule})`,fix:null}))}catch(e){console.error(e)}
  try{each(svcFallAll(),(F,c)=>out.push({id:'fall',disc:of(byId(c.id)),sev:'must',rule:c.cond?SVC_FALLS.cond.rule:SVC_FALLS.dr.rule,floor:F.name,ids:[c.id],at:[Math.round(c.x),Math.round(c.y)],text:c.txt,fix:null}))}catch(e){console.error(e)}
  try{each(svcEndsAll(),(F,c)=>out.push({id:'open end',disc:of(byId(c.id)),sev:'should',rule:'',floor:F.name,ids:[c.id],at:[Math.round(c.x||0),Math.round(c.y||0)],text:'Open end: '+c.txt,fix:null}))}catch(e){console.error(e)}
  try{const L=aiIssues();[...L].forEach(t=>{const m=/^([LB]\d+): /.exec(t);out.push({id:'plan',disc:'arch',sev:'must',rule:'',floor:m?m[1]:'',ids:[],text:t,fix:null})})}catch(e){console.error(e)}
  return out}
/* ---- the steps ---- */
/* a floor block from the brief, when no architecture step is there to draw one: a rectangle of the area asked for, inside the site when one is given. 1.5 to 1 is a starting value, not a rule */
const TEAM_RATIO=1.5;
/* the block's size in metres, [width, depth] of each floor, or null */
const teamSize=b=>{const c=teamBlock(b).cmds.find(x=>x.do==='room');return c?[c.w/1000,c.h/1000]:null};
/* the words without the site's own size: "on a 60 x 40 m site" is not the size of a floor */
const teamNoSite=t=>t.replace(/(?:,? *\b(?:on|in|within) (?:a|an|the) )?\d+(?:\.\d+)?\s*m?\s*(?:x|×|by)\s*\d+(?:\.\d+)?\s*m\s*(?:site|plot)\b/gi,'').replace(/\b(?:site|plot|land)\b[^.\d]{0,24}?\d+(?:\.\d+)?\s*m?\s*(?:x|×|by)\s*\d+(?:\.\d+)?\s*m\b/gi,'');
/* the brief as a step reads it (ctx.brief): area and people are of EACH floor, as the floor-planning commands take them; the totals and the user's own words are beside them */
function teamStepBrief(b){const n=(b.storeys||1),o=Object.assign({},b,{use:String(b.use||'').toLowerCase()||undefined,text:teamNoSite([b.prompt,b.notes].filter(Boolean).join('. ')),people_total:b.people||undefined,area:b.area_m2?Math.round(b.area_m2/(n+(b.basements||0))):undefined});if(b.people)o.people=Math.ceil(b.people/n);const z=teamSize(b);if(z)o.size=z;const k=Object.keys(ARCH_USE).find(k=>ARCH_USE[k].re.test(b.use||''));if(k)o.use=k;const R=teamRooms(b);if(R.rooms)o.rooms=R.rooms;else delete o.rooms;return o}
function teamBlock(b){const A=(b.area_m2||0)/Math.max(1,(b.storeys||1)+(b.basements||0))*1e6;if(!(A>0))return{cmds:[],notes:['No floor area in the brief, so no floor was drawn.']};const r=v=>Math.round(v/100)*100;let w=Math.sqrt(A*TEAM_RATIO),d=A/w;const sw=(b.site_w||0)*1000,sd=(b.site_d||0)*1000,notes=[`A plain floor block, ${TEAM_RATIO} to 1 (a starting value, not a rule).`];
  if(sw&&sd){if(sd>sw)[w,d]=[d,w];if(w>sw){w=sw;d=A/w}if(d>sd){d=sd;w=A/d}if(w>sw+1){w=sw;notes.push('The floor area asked for does not fit the site on this many storeys, so each floor is the whole site.')}}
  w=r(w);d=r(d);const cm=[];if(b.storeys)cm.push({do:'add_floor',total:b.storeys});if(b.basements)cm.push({do:'add_floor',kind:'basement',count:b.basements});cm.push({do:'room',name:(b.use||'Open')+' floor',x:0,y:0,w,h:d});return{cmds:cm,notes}}
const TEAM_OWNSTEPS={
  block:{id:'arch.block',disc:'arch',stage:1,label:'Floor block from the brief',needs:[],plan:(c,b)=>teamBlock(b)},
  /* the floor planner draws the floors above ground. The basements asked for go in beside its rooms, before the structure and the services, which would miss them later */
  base:{id:'arch.basement',disc:'arch',stage:1,label:'Basements from the brief',needs:['arch.core'],plan:(c,b)=>{const n=(b&&b.basements||0)-S.bld.levels.filter(l=>l.kind==='B').length;return{cmds:n>0?[{do:'add_floor',kind:'basement',count:n}]:[],notes:n>0?['A basement starts as a copy of the typical floor: change its rooms to suit.']:[]}}},
  cost:{id:'cost.area',disc:'cost',stage:1,label:'Floor area and cost',needs:[],plan:()=>{const C=costCalc();return{cmds:[],notes:[C.total!=null?`${C.label}: ${C.unit} ${fmt(Math.round(C.gfa))} m² at S$${C.rate}/m², the rate you typed, is S$${Math.round(C.total).toLocaleString('en-SG')}.`:`${C.unit} ${fmt(Math.round(C.gfa))} m². No cost rate is set, so no cost is given: type one in Details, Schedule.`]}}}};
/* what each agent is asked to do in each stage. No figures here: figures come only from the approved rules */
const TEAM_TASK={
  arch:{own:'floors, rooms, walls, doors, windows, stairs, lifts, shafts, toilets and furniture',1:'the floor plans: a compact core with lifts, exit stairs, toilets, shafts and plant rooms; the main spaces round it; corridors, doors and windows; a ground floor with an entrance. Leave the shafts and plant rooms the other disciplines will need',2:'the detail: door sizes and swings, accessible toilets and routes, room names and fit-out of a typical floor, copied to the floors that repeat it'},
  struct:{own:'the column grid, columns and load-bearing walls',1:'a regular column grid that suits the rooms and the core, with columns out of doors and corridors',2:'the frame in detail: columns, walls and whatever framing commands the step proposes, clear of doors, stairs and shafts'},
  mech:{own:'supply, return and exhaust air ducts, chilled water pipes, their risers, air handling units, fans, diffusers and grilles',1:'the plant position, the riser positions and one main air route a floor',2:'the ducts, chilled water pipes and terminals on each floor, sized as the step proposes, so that every occupied room has supply and return air and every toilet has exhaust'},
  plumb:{own:'domestic water and drainage pipes, their risers, floor traps and sanitary fittings',1:'the stack and water riser positions by the toilets and pantries',2:'the water and drainage pipes to every fitting, falling to the stack'},
  fire:{own:'sprinkler mains and branches, their risers, sprinkler heads, pumps and tanks',1:'which fire systems the rules call for at this height and area, and the riser positions',2:'the sprinkler mains, branches and heads on each floor'},
  elec:{own:'cable tray, trunking, electrical risers, switchboards, distribution boards, lights and electrical items',1:'the switchroom, the electrical and telecom riser positions and one main tray route a floor',2:'the tray, distribution boards, lights and electrical items on each floor'}};
/* the steps of a run: every registered one, what stands in for a missing architect or cost plan, and, with AI, a step for each agent that has none */
function teamSteps(o){o=o||{};const L=(o.list||DESIGN_STEPS).filter(s=>s&&s.id&&TEAM_ORDER.includes(s.disc)),has=(d,st)=>L.some(s=>s.disc===d&&(!st||(+s.stage||1)===st));
  if(!has('arch',1)&&!o.rooms)L.push(TEAM_OWNSTEPS.block);else if(o.brief&&o.brief.basements)L.push(TEAM_OWNSTEPS.base);if(o.ai)Object.keys(TEAM_TASK).forEach(d=>[1,2].forEach(st=>{if((!o.agents||o.agents(d))&&!L.some(s=>s.disc===d&&(+s.stage||1)===st))L.push({id:`${d}.agent${st}`,disc:d,stage:st,label:`${TEAM_NAMES[d]}, ${st===1?'schematic':'detailed'} design`,needs:[],plan:()=>({cmds:[],notes:[]})})}));
  /* floors this run plans itself: the desks go off the columns once those stand (463-struct-f-desks.js). Floors that were there keep theirs */if(!o.rooms&&L.some(s=>s.id==='struct.grid')&&!L.some(s=>s.id==='arch.desks'))L.push(...wholeDesks());if(!has('cost'))L.push(TEAM_OWNSTEPS.cost);return L}
/* ---- the plan as an agent reads it: every floor, short. Floors alike are given once; the agent's own things carry their ids, the others' only what is needed to keep clear ---- */
function teamPlanView(run,disc){syncFloorOut(S);const b=S.bld,nm=levelNames(b),st=levelStack(b),R=Math.round,box=p=>{const q=bboxPts(p);return[R(q.x0),R(q.y0),R(q.x1),R(q.y1)]},own=o=>teamMay(run,disc,o)&&!!teamOwner(o);
  const seen=new Map(),objs=Object.fromEntries(b.levels.map(l=>[l.id,floorObjsOf(S,l.id)||[]]));
  const run1=o=>{const v={sys:svcSys(o),size:SVC_SYS[svcSys(o)].round?R(o.w):R(o.w)+'x'+R(o.h),pts:o.pts.map(p=>[R(p[0]),R(p[1])])};if(own(o))v.id=o.id;if(o.sd!=null)v.below_soffit=o.sd;else if(o.z!=null)v.above_floor=o.z;if(o.fall)v.fall=o.fall;return v};
  const same=new Map(),floors=b.levels.map((l,i)=>{const O=objs[l.id],F={floor:nm[l.id],floor_to_floor:R(st[i].ftf),soffit:R(st[i].ceiling+st[i].void)},rooms=O.filter(o=>o.t==='room').map(o=>{const v={name:o.name,box:box(o.pts),m2:+(Math.abs(polyArea(o.pts))/1e6).toFixed(1)};if(o.pts.length>4)v.corners=o.pts.length;if(disc==='arch')v.id=o.id;return v});
    const put=(k,list)=>{if(!list.length)return;const t=k+JSON.stringify(list);if(same.has(t)){F[k]='as '+same.get(t);return}same.set(t,nm[l.id]);F[k]=list};put('rooms',rooms);if(l.unique)F.unique=true;
    const runs=O.filter(o=>o.t==='trunk'&&svcRun(o)),mine=runs.filter(own),oth=runs.filter(o=>!own(o));put('my_runs',mine.slice(0,150).map(run1));put('other_runs',oth.slice(0,60).map(run1));if(oth.length>60)F.other_runs_not_listed=oth.length-60;
    const it=O.filter(o=>o.t==='item'&&!isBldObj(o)&&!isCol(o)),m2=it.filter(o=>own(o)&&(disc!=='arch'||isOpening(o)||o.cat!=='Site'));put('my_items',m2.slice(0,120).map(o=>({id:o.id,code:o.code,x:R(o.x),y:R(o.y),r:o.r||undefined})));if(m2.length>120)F.my_items_not_listed=m2.length-120;
    const pl=it.filter(o=>!own(o)&&(SVC_PLANT[o.code]||isSan(o)||(disc!=='arch'&&o.cat==='Door')));put('other_items',pl.slice(0,80).map(o=>[o.code,R(o.x),R(o.y)]));return F});
  const all=(b.cores||[]).concat(b.typical||[]),cols=[...new Map((b.cores||[]).concat(...b.levels.map(l=>objs[l.id])).filter(isCol).map(o=>[R(o.x)+','+R(o.y),o])).values()],xs=[...new Set(cols.map(o=>R(o.x)))].sort((a,c)=>a-c),ys=[...new Set(cols.map(o=>R(o.y)))].sort((a,c)=>a-c);
  return{units:'mm, x to the right, y down',open_floor:nm[b.active],floors,cores:(b.cores||[]).filter(o=>isCore(o)||isRiser(o)).map(o=>{const v={what:isRiser(o)?'riser '+svcSys(o):o.code||o.name,x:R(o.x),y:R(o.y),w:R(o.w),d:R(o.d)};if(own(o))v.id=o.id;if(o.from||o.to)v.floors=[nm[o.from]||'lowest',nm[o.to]||'highest'];return v}),
    columns:!cols.length?'none':xs.length*ys.length===cols.length?{at_every_x:xs,and_y:ys,size:R(cols[0].w)}:cols.slice(0,150).map(o=>[R(o.x),R(o.y)]),site:spAISummary()}}
/* ---- each agent's instructions: a short, fixed text and the approved rules that bear on that discipline, by id, word for word from docs/rules (the build puts them in; a rule the owner withdraws drops out by itself) ---- */
const TEAM_SVC={rules:/*@rules:services*/''};
const TEAM_RULES={
  arch:['arch','ARC-02 ARC-04 ARC-05 ARC-06 ARC-08 ARC-45 ARC-46 ARC-01 ARC-44 ARC-09 ARC-10 ARC-11 ARC-43 ARC-12 ARC-36 ARC-50 ARC-51 ARC-13 ARC-14 ARC-16 ARC-18 ARC-20 ARC-21 ARC-22 ARC-23 ARC-60 ARC-30 ARC-32 ARC-33 ARC-57'],
  struct:['cns','CNS-01 CNS-02 CNS-03 CNS-04 CNS-05 CNS-46 CNS-47 CNS-12'],
  mech:['mech','MEC-12 MEC-13 MEC-29 MEC-30 MEC-48 MEC-50','SVC-D05 SVC-D07 SVC-D09 SVC-D10 SVC-D13 SVC-D14 SVC-D15 SVC-D16 SVC-D23 SVC-D31 SVC-D32 SVC-D33 SVC-D34'],
  plumb:['mech','MEC-31 MEC-45 MEC-46','SVC-D17 SVC-D18 SVC-D19 SVC-D20 SVC-D21 SVC-D22 SVC-D24 SVC-D25 SVC-D34'],
  fire:['mech','MEC-01 MEC-02 MEC-03 MEC-04 MEC-05 MEC-06 MEC-09 MEC-10 MEC-11 MEC-15 MEC-19 MEC-20 MEC-42 MEC-43 MEC-44 MEC-47 MEC-49','SVC-D01 SVC-D03 SVC-D04 SVC-D34'],
  elec:['elec','ELE-01 ELE-04 ELE-05 ELE-06 ELE-07 ELE-08 ELE-09 ELE-10 ELE-11 ELE-19 ELE-20 ELE-21 ELE-23 ELE-24 ELE-27 ELE-34 ELE-35 ELE-36','SVC-D28 SVC-D29 SVC-D34']};
/* the chosen rules of a compact rules text, without their Source lines: the id leads the user to the source */
const teamPick=(text,ids)=>{const w=new Set(ids);return String(text||'').split('\n\n').filter(b=>w.has(b.split(' ')[0])).map(b=>b.split('\n').filter(l=>!/^Source: /.test(l)).join('\n'))};
async function teamSvcRules(){const r=TEAM_SVC.rules;if(typeof r==='string')return r;try{const q=await fetch(r.src);if(q.ok){const t=await q.text();if(t.length>1000)return TEAM_SVC.rules=t}}catch(e){}return''}
async function teamRulesOf(d){const R=TEAM_RULES[d],a=await aiSpecRules(R[0]),s=R[2]?await teamSvcRules():'';if(!a||(R[2]&&!s)){const e=new Error('The approved rules could not be loaded: the connection was lost.');e.kind='net';e.unsent=true;throw e}return teamPick(a,R[1].split(' ')).concat(R[2]?teamPick(s,R[2].split(' ')):[]).join('\n')}
async function teamAgentText(d){const T=TEAM_TASK[d];return`\n\nDESIGN TEAM. In these requests you are the ${TEAM_NAMES[d].toLowerCase()} consultant in a team of AI agents designing one building in Singapore: architecture, structure, mechanical, plumbing, fire protection and electrical. The agents of a step work at the same time from the same plan. StoreyBook runs everyone's commands on that plan, reviews the result, and sends each agent its own issues to correct.
- Yours: ${T.own}. A command that changes another discipline's things is put back, so ask for what you need in reply instead.
- Stage 1, schematic design: ${T[1]}${d==='arch'?AIN('. Keep the floor plans of the proposal. Add or move a room only where its notes say one did not fit, and pass its reason on'):''}.
- Stage 2, detailed design: ${T[2]}.
- A step may come with a ready proposal worked out by StoreyBook. {"do":"use_proposal"} in your commands draws it, at that place in the list; add only what it lacks after it. Leave it out only to replace it whole.
- Begin with go_floor, and again before each floor's commands. Use the ids given to move, set or delete what is there; never draw a second thing over the first.
- Do as much as the step needs in as few commands as you can: runs of floors, arrays, copy_fitout. Do not use check, view, layer, save, export, snapshot or lock.
- In reply say in three sentences at most what you did, the rules you used by id, and any assumption, marked as an assumption. A figure that is not in the rules below or the proposal is an assumption, never a code requirement. The design is advisory and needs a qualified person's check: never say it complies.${AIN(`
- When something only the client can say is missing, and neither the brief, its answers nor the proposal gives it, do not guess: leave that part out and end reply with one line, "Question: " and what you need to know.`)}

RULES IN USE FOR YOU
${await teamRulesOf(d)}`}
const TEAM_CMDCAP=14000;
function teamAskText(run,d,job,view){const b=run.brief,B={};['use','storeys','basements','area_m2','people','site_w','site_d','notes','rooms','answers'].forEach(k=>{if(b[k])B[k]=b[k]});if(b.guess)B.rooms_assumed=b.guess+' (a guess by StoreyBook, not said by the user)';B.sprinklers=teamIn(run,()=>sprSay(teamSpr(b))).replace(/^Sprinklers: /,'');const J=JSON.stringify,head=`Brief: ${J(B)}\nThe user's own words: ${b.prompt||'(none)'}\n\n`,tail=`\n\nThe plan as it stands:\n${J(view)}`;
  if(job.kind==='fix')return head+`Review round ${job.round}.${job.undone?' The last round of corrections made more problems than it solved and was taken back: correct less, or in another way.':''}${job.last?' This is the last round.':''} Your open issues, the "must" ones first:\n${job.issues.slice().sort((x,y)=>(x.sev==='must'?0:1)-(y.sev==='must'?0:1)).slice(0,24).map(i=>`- [${i.sev}] ${i.floor?i.floor+': ':''}${i.text}${i.rule?` (${i.rule})`:''}${(i.ids||[]).length?` ids ${i.ids.slice(0,6).join(', ')}`:''}${i.at?` near (${i.at.map(Math.round).join(',')})`:''}${i.fix&&i.fix.cmds?` · suggested: ${J(i.fix.cmds).slice(0,500)}`:''}`).join('\n')}${job.issues.length>24?`\n- and ${job.issues.length-24} more`:''}\nReturn only the commands that correct these.`+tail;
  return head+`Your step, stage ${job.stage} (${job.stage===1?'schematic':'detailed'} design): ${job.steps.map(s=>s.label).join('; ')}.\n`+job.steps.map(s=>{const t=J(s.cmds);return s.cmds.length?`Ready proposal "${s.id}", ${s.cmds.length} commands${s.notes.length?' ('+s.notes.join(' ')+')':''}: ${t.length>TEAM_CMDCAP?t.slice(0,TEAM_CMDCAP)+' … cut short here; use_proposal still draws all of it':t}`:`No ready proposal for "${s.id}".${s.notes.length?' '+s.notes.join(' '):''}`}).join('\n')+tail}
/* ---- what it costs ----
   US dollars per million tokens (input, output, cache read), in the order of CLAUDE_MODELS (490). The same figures as test/tools/ref-score.mjs: list prices as
   cached on 3 Nov 2026, TO BE CHECKED before they are quoted. A cache write is 1.25 times input */
const TEAM_PRICE=[[4,20,0.20],[2,10,0.10],[0.10,0.50,0.01]];
const teamPrice=()=>TEAM_PRICE[CLAUDE_MODELS.indexOf(aiCfg().cmodel)]||TEAM_PRICE[0];
const teamUsd=(u,p)=>((u.input||0)*p[0]+(u.output||0)*p[1]+(u.cache_read||0)*p[2]+(u.cache_write||0)*p[0]*1.25)/1e6;
/* characters to a token, for guesses before the service says: codes, ids and coordinates take more tokens than prose, so 2 is on the high side on purpose. NOT MEASURED: the first real run gives the true figure */
const TEAM_CPT=2,teamTok=n=>Math.ceil(n/TEAM_CPT);
/* the most one request can cost: nothing read from the cache, the longest answer allowed */
function teamGuess(run,d,job,len){return{usd:teamUsd({cache_write:teamTok(len),output:PROXY_MAX},teamPrice())}}
/* one full run, before it starts: how many requests, tokens and dollars. ASSUMPTIONS, said in the window and in the report: answer lengths, and a review of two rounds with four disciplines */
const TEAM_ANS={step:3500,fix:1500,rounds:2,fixers:4};
function teamEstimate(o){const p=o.price||teamPrice(),st=o.steps||0,fx=o.stages===0?0:TEAM_ANS.rounds*TEAM_ANS.fixers,n=st+fx,core=teamTok(o.core),spec=teamTok(o.spec),view=teamTok(o.view),discs=Math.min(6,st),u={input:0,cache_write:core+discs*(spec+300)+n*(view+200),cache_read:(n-1)*core+(n-discs)*spec,output:st*TEAM_ANS.step+fx*TEAM_ANS.fix};return{requests:n,tokens:u.input+u.cache_write+u.cache_read+u.output,usage:u,usd:teamUsd(u,p)}}
/* ---- one request to an agent. The requests of a step share one stop button; the instructions go as three cached blocks: the core that every StoreyBook request shares, the agent's own, the rest ---- */
const teamLinkOk=()=>aiIsC()&&!aiCNeed(aiCfg());
/* the agents there are: those whose approved rules the AI service has switched on (four on the live site), or with a developer's own key all of them */
const teamAgentOn=d=>(COST_AI||d!=='cost')&&!!TEAM_RULES[d]&&teamLinkOk()&&(aiDirect(aiCfg())||aiSpecsOn().includes(TEAM_RULES[d][0]));
function teamJobText(run,d,job){return teamIn(run,()=>teamAskText(run,d,job,teamPlanView(run,d)))}
async function teamAsk(run,d,job,ctrl,onTok){const core=aiSystem(true),spec=await teamAgentText(d),text=teamJobText(run,d,job),c=aiCfg(),p=teamPrice(),use={input:0,output:0,cache_read:0,cache_write:0};let got=false;
  if(ctrl.signal.aborted)throw Object.assign(new DOMException('Stopped','AbortError'),{unsent:true});
  const onUsage=(type,u)=>{got=true;if(type==='message_start'){use.input+=u.input_tokens||0;use.cache_read+=u.cache_read_input_tokens||0;use.cache_write+=u.cache_creation_input_tokens||0}else use.output=Math.max(use.output,u.output_tokens||0)};
  /* the shared stop: aiChatClaude reads AI.ctrl as it sends */AI.ctrl=ctrl;AI.refNow=false;
  try{const out=await aiChatClaude(c,[{role:'system',core,spec,content:core+spec},{role:'user',content:text}],onTok,null,{onUsage});use.usd=teamUsd(use,p);const j=aiParse(out);return{commands:j.commands,reply:j.reply,usage:got?use:null}}
  catch(e){const x=e&&typeof e==='object'?e:new Error(String(e));if(got){use.usd=teamUsd(use,p);try{x.usage=use}catch(q){}}throw x}}
/* everything teamRun needs, for a run on a real plan. o: {ctrl, save, show, steps} */
function teamIO(run,o){const steps=o.steps||[],by=new Map(Object.values(TEAM_OWNSTEPS).concat(steps).map(s=>[s.id,s])),lens={};
  return{questions:AIN('1','')?()=>teamQuestions(run,o.ctrl):null,answers:teamAnswers,plan:s=>{const t=by.get(s.id);if(!t)throw new Error(s.id+' is not in this version of StoreyBook');return teamIn(run,()=>t.plan({brief:teamStepBrief(run.brief),request:run.brief.prompt,stage:s.stage,plan:S,S,step:s.id,issues:run.issues,run:{mode:run.mode}},run.brief))},
    agents:o.agents||teamAgentOn,ask:o.ask||((d,job)=>teamAsk(run,d,job,o.ctrl,n=>{run.live[d]=n;o.tick&&o.tick()})),
    guess:(d,job)=>{const k=d+job.kind+(job.round||'')+(job.stage||'')+run.wave;if(lens[k]==null){let n=0;try{n=aiSystem(true).length+(TEAM_RULES[d]?18000:0)+teamJobText(run,d,job).length}catch(e){console.error(e)}lens[k]=n}return teamGuess(run,d,job,lens[k])},
    apply:(d,c,m)=>teamApply(run,d,c,m),review:()=>teamReview(run),snap:()=>JSON.stringify([run.plan,run.own||{}]),back:t=>{const x=JSON.parse(t);run.plan=x[0];run.own=x[1]},save:o.save,show:o.show,sleep:o.sleep,stopped:()=>!!(o.ctrl&&o.ctrl.signal.aborted)}}
