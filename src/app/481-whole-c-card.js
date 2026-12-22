/* ================= Design the whole building: the report card =================
   The categories are the ones the project's own scorecard uses (test/tools/scorecard.json): space planning, services, civil and structural, cost, facade and massing.
   Each is marked here from the plan and the run, the same way test/tools/team-suite.mjs marks a design team run, and says what it is made of and what it does not
   measure. A category nothing here can measure is shown as not scored and left out of the overall: the overall is never padded. The weights inside a category
   are this card's own choice, not a standard. Nothing here says the design complies: it is advisory, and a qualified person must check it. */
const WHOLE_NOT_ROOM=/stair|lift|shaft|riser|plant|\bahu\b|\bmep\b|m&e|store|switch|pump|tank|void|duct|toilet|wc\b|lobby|corridor/i;
/* each room on each floor, with what is in it: air, a light, a sprinkler head */
function wholeRooms(p){ensureBld(p);const b=p.bld,out=[];b.levels.forEach(l=>{const O=floorObjsOf(p,l.id)||[],I=O.filter(q=>q.t==='item');
  O.filter(q=>q.t==='room'&&q.pts&&q.pts.length>2&&!WHOLE_NOT_ROOM.test(q.name||'')).forEach(r=>{const D=I.filter(q=>pointInPoly(q.x,q.y,r.pts)),has=R=>D.some(q=>R.test(q.name||''));
    out.push({lid:l.id,name:r.name||'',air:has(/diffuser|(supply|return)( air)? grille/i),light:has(/light|luminaire|troffer/i),head:has(/sprinkler head/i)})})});return out}
/* the card: {cats:[{key,name,score|null,parts:[[what,got,score]],gaps:[...]}], overall, ups:[{gain,text,act,label}]} */
function wholeCard(D){D=D||WHOLE.done;const b=D.brief||{},up=S.bld.levels.filter(l=>l.kind!=='B'),floors=S.bld.levels.length,pc=v=>Math.round(Math.max(0,Math.min(1,v))*100),
    mustOf=ds=>(D.open||[]).filter(i=>i.sev==='must'&&ds.includes(i.disc)).length,perFloor=n=>1/(1+n/Math.max(1,floors)),ups=[];
  let gfa=0;try{gfa=(buildingSchedule()||{tot:{gfa:0}}).tot.gfa||0}catch(e){}
  /* space planning */const P=[],pg=[];if(b.storeys)P.push(['Storeys asked for and drawn',`${up.length} of ${b.storeys}`,up.length===b.storeys?1:0]);
  if(b.area_m2){const e=Math.abs(gfa-b.area_m2)/b.area_m2;P.push(['Floor area within 10 % of the brief',`${fmt(Math.round(gfa))} m² against ${fmt(b.area_m2)} m²`,e<=0.1?1:Math.max(0,1-(e-0.1)/0.4)])}
  const am=mustOf(['arch']);P.push(['Must-fix issues left in the architecture',String(am),perFloor(am)]);if(am)ups.push({cat:'planning',n:am,text:`Put right ${am} must-fix issue${am>1?'s':''} in the architecture`,act:'review',label:'Show them'});
  pg.push('Number of people and desks against the brief is said in the assistant\'s reply, not marked here.','How well rooms sit together (adjacency, daylight) is not measured.');
  /* services */const R=wholeRooms(S),sh=(k,L)=>(L=L||R).length?L.filter(r=>r[k]).length/L.length:0;let wet=[];try{const w=sprNow();wet=R.filter(r=>w.on.has(r.lid))}catch(e){}
  const Sv=[['Rooms with supply or return air',`${R.filter(r=>r.air).length} of ${R.length}`,sh('air')],['Rooms with a light',`${R.filter(r=>r.light).length} of ${R.length}`,sh('light')]];
  if(wet.length)Sv.push(['Rooms with a sprinkler head, on the floors a rule in use asks for them',`${wet.filter(r=>r.head).length} of ${wet.length}`,sh('head',wet)]);
  const cl=svcClashN();Sv.push(['Service clashes left (Checks tab)',String(cl),Math.max(0,1-0.5*cl)]);const sm=mustOf(['mech','plumb','fire','elec']);Sv.push(['Must-fix issues left in the services',String(sm),perFloor(sm)]);
  if(cl)ups.push({cat:'services',n:cl,text:`Clear ${cl} service clash${cl>1?'es':''}`,act:'clash',label:'Show the clashes'});if(sm)ups.push({cat:'services',n:sm,text:`Put right ${sm} must-fix issue${sm>1?'s':''} in the services`,act:'review',label:'Show them'});
  const dk=R.filter(r=>!r.light||!r.air).length;if(dk)ups.push({cat:'services',n:dk,text:dk===1?'Give the one room without air or a light what it lacks':`Give the ${dk} rooms without air or a light what they lack`,act:'checks',label:'Open Checks'});
  /* civil and structural */const st=(D.steps||[]).filter(s=>s.disc==='struct'),sd=st.filter(s=>s.state==='done'&&s.n>0).length,stm=mustOf(['struct']);
  const Cs=[['Structure steps that drew a frame',`${sd} of ${st.length}`,st.length?sd/st.length:0],['Must-fix issues left in the structure',String(stm),perFloor(stm)]];if(stm)ups.push({cat:'structure',n:stm,text:`Put right ${stm} must-fix issue${stm>1?'s':''} in the structure`,act:'review',label:'Show them'});
  /* cost: priced or not is said, but there is no known figure to mark it against */let X=null;try{X=cpCalc()}catch(e){}
  const costSay=X?(X.pub?`Published range for this type: ${money(X.pub.low)} to ${money(X.pub.high)} (${X.pub.id}).`:X.total!=null?`Cost plan total ${money(X.total)}, from rates you typed.`:'No cost range or rate is set yet.')+` ${X.lines.length} bill lines measured, ${X.billPriced} with a rate.`:'The cost plan could not be read.';
  if(X&&!X.pub&&X.total==null)ups.push({cat:'cost',n:1,text:'Choose the published cost range for this kind of building',act:'cost',label:'Open the cost plan',gain:0});
  const mk=(key,name,parts,gaps)=>({key,name,parts,gaps,score:parts.length?pc(parts.reduce((a,x)=>a+x[2],0)/parts.length):null});
  const cats=[mk('planning','Space planning',P,pg),mk('services','Services (M&E)',Sv,['Sizes of ducts, pipes and cables against loads are not marked here.']),mk('structure','Civil and structural',Cs,['Spans, loads and member sizes are not checked: a professional engineer designs and checks the structure.']),
    {key:'cost',name:'Cost',score:null,parts:[],gaps:[costSay,'Not scored: there is no known cost for this building to mark the figure against.']},{key:'facade',name:'Facade and massing',score:null,parts:[],gaps:['Not scored here: it is measured only for reference buildings, against photographs.']}];
  const got=cats.filter(c=>c.score!=null),overall=got.length?Math.round(got.reduce((a,c)=>a+c.score,0)/got.length):null;
  /* what would raise the overall most: the points a category would gain if that one thing were put right, shared out over the scored categories */
  ups.forEach(u=>{const c=cats.find(x=>x.key===u.cat);if(u.gain!=null||!c||c.score==null){u.gain=u.gain||0;return}const before=c.parts.map(x=>x[2]);let after=before.slice();
    if(u.act==='clash')after=c.parts.map(x=>/clashes/.test(x[0])?1:x[2]);else if(u.act==='checks')after=c.parts.map(x=>/^Rooms with/.test(x[0])?1:x[2]);else after=c.parts.map(x=>/^Must-fix/.test(x[0])?1:x[2]);
    u.gain=Math.round((after.reduce((a,x)=>a+x,0)-before.reduce((a,x)=>a+x,0))/c.parts.length*100/got.length)});
  return{cats,overall,ups:ups.sort((a,b)=>b.gain-a.gain||b.n-a.n).slice(0,3),at:Date.now()}}
function wholeCardHTML(K,D){const bar=s=>s==null?'<span class="muted">Not scored</span>':`<span class="wc-bar" role="img" aria-label="${s} of 100"><i style="width:${s}%"></i></span><b>${s}</b>`;
  return`<p class="wc-say">${K.overall==null?'Nothing here could be scored.':`Overall <b>${K.overall}</b> of 100, the mean of the ${K.cats.filter(c=>c.score!=null).length} categories that could be scored.`} Run of ${wholeSec(D.ms)}: ${D.found} issue${D.found===1?'':'s'} found, ${D.closed} closed in ${D.rounds} review round${D.rounds===1?'':'s'}.</p>
  ${K.cats.map(c=>`<details class="wc-cat"${c.score!=null&&c.score<80?' open':''}><summary><span>${esc(c.name)}</span>${bar(c.score)}</summary>${c.parts.length?`<table>${c.parts.map(x=>`<tr><td>${esc(x[0])}</td><td>${esc(x[1])}</td></tr>`).join('')}</table>`:''}${c.gaps.map(g=>`<p class="muted">${esc(g)}</p>`).join('')}</details>`).join('')}
  ${K.ups.length?`<h4>What would raise the score most</h4><ol class="wc-ups">${K.ups.map((u,i)=>`<li><span>${esc(u.text)}${u.gain?` <span class="muted">(about +${u.gain})</span>`:u.cat==='cost'?' <span class="muted">(cost is not scored, but the report needs it)</span>':''}</span><button class="btn sm" type="button" data-wc="${u.act}">${esc(u.label)}</button></li>`).join('')}</ol>`:'<p>Nothing left that this card can mark down.</p>'}
  <p class="muted">The marks are this card's own way of measuring, from the plan and the run; they are not a standard. ${esc(TEAM_ADV)} It is not a statement that the design meets any code.</p>`}
function wholeCardOpen(){const D=WHOLE.done;if(!D)return;const K=D.card||(D.card=wholeCard(D)),m=spModal('whole-card','Report card');
  m.innerHTML=`<div class="keys-card wc-card"><div class="keys-head"><h3 id="wc-h">Report card</h3><span style="flex:1"></span><button class="btn icon ghost sm" type="button" data-wc="x" aria-label="Close">✕</button></div><div class="wc-body">${wholeCardHTML(K,D)}</div></div>`;
  m.setAttribute('aria-labelledby','wc-h');m.hidden=false;m.onclick=e=>{const b=e.target.closest('[data-wc]');if(!b&&e.target!==m)return;const a=b?b.dataset.wc:'x';m.hidden=true;wholeAct(a)};m.onkeydown=e=>{if(e.key==='Escape'){e.stopPropagation();m.hidden=true}};setTimeout(()=>{const b=m.querySelector('[data-wc="x"]');if(b)b.focus()},0)}
/* each improvement opens the place where it is done */
function wholeAct(a){if(a==='x')return;if(!$('#ai-panel').hidden&&PHONE())aiClose();if(a==='clash'){showTab('fire',true);try{svcClashPanel()}catch(e){}}else if(a==='checks')showTab('fire',true);else if(a==='review')showTab('notes',true);else if(a==='cost')showTab('sch',true)}
{const st=document.createElement('style');st.textContent=`.wc-card{max-width:560px;height:auto;max-height:calc(100vh - 40px);display:flex;flex-direction:column}.wc-body{overflow:auto;padding:4px 16px 14px}.wc-say{margin:10px 0}
.wc-cat{border:1px solid var(--line);border-radius:8px;margin:8px 0;padding:0 10px}.wc-cat summary{display:flex;align-items:center;gap:10px;min-height:44px;cursor:pointer}.wc-cat summary>span:first-child{flex:1;font-weight:600}
.wc-bar{display:inline-block;width:110px;height:8px;border-radius:4px;background:var(--line);overflow:hidden}.wc-bar i{display:block;height:100%;background:var(--accent)}.wc-cat table{width:100%;border-collapse:collapse;margin:4px 0 8px;font-size:13px}.wc-cat td{padding:4px 0;border-top:1px solid var(--line);vertical-align:top}.wc-cat td:last-child{text-align:right;padding-left:10px}
.wc-ups{padding-left:20px}.wc-ups li{margin:6px 0}.wc-ups li{display:list-item}.wc-ups li>span{display:block;margin-bottom:4px}.wc-ups .btn{min-height:40px}
@media (max-width:820px){.wc-card{max-width:none;width:100%;max-height:100%;border-radius:0}.wc-bar{width:70px}}`;document.head.appendChild(st)}
