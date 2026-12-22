/* ================= services: how the building gets its water, by height ================= */
/* 22 Dec 2026: the owner approved proposal P-MECH-1, now rule SVC-D37 in docs/rules/services.md (PUB, Handbook on Application for Water Supply, 2022,
   sections 2.2.1 to 2.2.3): the highest water fitting up to 25 m above mean sea level is fed from the public main; above 25 and up to 37 m from a high level
   tank; above 37 m by a low level tank and pumps to a high level tank. The figures are that rule's and nobody else's.
   It needs the height of the first storey's floor above mean sea level, which the plan never held: S.bld.amsl, in metres, typed in the Floors tab. Blank is
   blank: the arrangement is then not stated, and 0 is not assumed.

   dsSupply()  for the layout, the review and the planner (468-arch-plan.js), which owns placing rooms:
     {mode     'direct' | 'tank' | 'pumped' | null (the site's height is blank, or there is no water fitting)
      why      'site' | 'fitting' when mode is null
      amsl     the site's height, m, or null
      highest  {floor, name, h: m above the first storey's floor, at: m above mean sea level or null, xy: where it stands} or null
      rooms    [{key: 'high' | 'low' | 'pump', name: the name to give the room, place: 'top' | 'low', floor: the floors to look at, drawn: a room of that kind is on
               the plan}]: what the arrangement needs. No room sizes: no approved rule gives a day's use of water
      caution  a sentence, or ''
      text     the whole of it in plain words} */
const DS_WATER={main:25,tank:37,rule:'SVC-D37',min:-20,max:200};
const dsAmsl=()=>{const v=S.bld&&S.bld.amsl;return typeof v==='number'&&isFinite(v)&&v>=DS_WATER.min&&v<=DS_WATER.max?v:null};
/* a room for cold water, not for fire water */
const dsTankName=n=>/\btanks?\b/i.test(n)&&!/fire|sprinkler|hydrant|rain|septic|fuel|diesel|\boil\b/i.test(n),dsPumpName=n=>/\bpumps?\b/i.test(n)&&!/fire|sprinkler|hydrant|sump|sewage|ejector/i.test(n);
function dsSupply(){ensureBld(S);const amsl=dsAmsl(),m1=v=>Math.round(v*10)/10,L=S.bld.levels,nm=levelNames(S.bld),i1=Math.max(0,L.findIndex(l=>l.kind!=='B')),T=L.length-1;let top=null;const rooms=[];
  dsEach((objs,f,i,l,st)=>objs.forEach(o=>{if(o.t==='room')rooms.push({n:o.name||'',i});if(!isSan(o))return;const h=(st.ffl+(svcDropAt(o)??((+o.z||0)+(+o.h||0))))/1000;if(!top||h>top.h)top={floor:f,name:svcItemName(o),h,at:[Math.round(o.x),Math.round(o.y)]}}));
  const R={mode:null,why:'',amsl,highest:top&&{floor:top.floor,name:top.name,h:m1(top.h),at:amsl==null?null:m1(top.h+amsl),xy:top.at},rooms:[],caution:'',text:''},cite=` (rule ${DS_WATER.rule}, PUB Handbook on Application for Water Supply 2022, 2.2)`;
  if(!top){R.why='fitting';R.text='Water supply: no water fitting is on the plan yet.';return R}
  if(amsl==null){R.why='site';R.text=`Water supply: the arrangement cannot be stated, because the site's height above mean sea level is not set. It decides between the public main, a high level tank, and tanks with pumps${cite}. Type it in the Floors tab.`;return R}
  const at=top.h+amsl;R.mode=at<=DS_WATER.main?'direct':at<=DS_WATER.tank?'tank':'pumped';
  const st=levelStack(S.bld),roof=(st[T].ffl+st[T].ftf)/1000+amsl,add=(key,name,place,fl,ok)=>R.rooms.push({key,name,place,floor:fl.map(i=>nm[L[i].id]),drawn:rooms.some(r=>ok(r.n)&&fl.includes(r.i))}),lowF=[...new Set([0,i1])];
  /* a building of one storey has its top and bottom floor in one: the tank named High level is then looked for by its name */const hi=[T].concat(T>i1?[T-1]:[]);
  if(R.mode!=='direct')add('high','High level water tank room','top',hi,n=>dsTankName(n)&&!/low.?level|transfer/i.test(n));
  if(R.mode==='pumped'){add('low','Low level water tank room','low',lowF,n=>dsTankName(n)&&!/high.?level|roof/i.test(n));add('pump','Water pump room','low',lowF,dsPumpName)}
  if(R.mode==='tank'&&roof>DS_WATER.tank)R.caution=`The handbook measures the ${DS_WATER.tank} m to the tank's inlet pipe. The roof here is ${m1(roof)} m above mean sea level, so a tank on the roof would need a low level tank and pumps: have the plumbing engineer settle where the tank stands.`;
  const how={direct:'it is fed straight from the public main',tank:'it is fed from a high level storage tank',pumped:'a low level tank and pumps lift the water to a high level tank'}[R.mode],miss=R.rooms.filter(r=>!r.drawn);
  R.text=`Water supply: the highest water fitting (${top.name}, ${top.floor}) is ${m1(at)} m above mean sea level, so ${how}${cite}.${R.rooms.length?` It needs: ${R.rooms.map(r=>r.name+(r.drawn?' (on the plan)':'')).join(', ')}. The high level tank holds about one day's use; no approved rule gives that amount, so no size is stated.`:''}${miss.length?` Not on the plan yet: ${miss.map(r=>r.name).join(', ')}.`:''}${R.caution?' '+R.caution:''}`;return R}
/* the review: a note while the site's height is blank; the rooms that are missing once it is known */
REVIEW_CHECKS.push({id:'plumb.supply',disc:'plumb',run:()=>{const W=dsSupply(),is=(k,sev,text)=>[{id:'plumb.supply:'+k,disc:'plumb',sev,rule:DS_WATER.rule,floor:W.highest?W.highest.floor:'',ids:[],at:W.highest?W.highest.xy:null,text,fix:null}];if(W.why==='fitting')return[];if(W.why==='site')return is('site','note',W.text);
  const m=W.rooms.filter(r=>!r.drawn);return m.length?is('rooms','should',W.text):W.caution?is('inlet','note',W.text):[]}});
/* ---- the Floors tab ---- */
function dsSiteHTML(){const v=dsAmsl();return`<div class="sec">Site height</div><div class="fld"><label class="full">L1 floor above mean sea level (m)<input type="number" inputmode="decimal" step="0.1" min="${DS_WATER.min}" max="${DS_WATER.max}" data-amsl value="${v==null?'':v}" placeholder="not set"></label></div><p class="muted" data-supply>${esc(dsSupply().text)} Advisory: a qualified person must check it.</p>`}
function dsAmslSet(v){ensureBld(S);if(v==null)delete S.bld.amsl;else S.bld.amsl=Math.round(v*100)/100}
document.addEventListener('change',e=>{const t=e.target;if(!t||!t.dataset||t.dataset.amsl===undefined)return;const s=t.value.trim(),n=s===''?null:+s;
  if(n!=null&&!(n>=DS_WATER.min&&n<=DS_WATER.max)){toast(`Site height: from ${DS_WATER.min} to ${DS_WATER.max} m`);t.value=dsAmsl()??'';return}if(n===dsAmsl())return;checkpoint();dsAmslSet(n);bldChanged()});
