/* ================= Design the whole building: what is kept with the plan, and its part of the design report =================
   The run is gone once its result is on the plan, so what the report needs is kept in the plan itself (S.design): the request, the brief, the assumptions, what
   each consultant did, the review rounds, the issues left and the report card. Undo takes it away with the rest; Accept keeps it, and it is saved with the plan.
   The design report (479-sheets-1-report.js) ends with it as one more section. */
function wholeKeep(D,c){const N=c&&c.st?interviewBrief(c.st):null,b=D.brief||{},one=t=>String(t||'').slice(0,300);
  return{v:1,tenant:!!D.tenant,desks:D.desks||null,sheets:D.sheets||0,at:new Date().toISOString().slice(0,10),ms:Math.round(D.ms),request:one(b.prompt||(c&&c.st&&c.st.text)),brief:{use:one(b.use),storeys:b.storeys||null,area_m2:b.area_m2||null,people:b.people||null},
    assumed:N?N.assumptions.slice(0,30).map(one):[],steps:D.steps.map(s=>({disc:s.disc,stage:s.stage,label:one(s.label),state:s.state,n:s.n|0})),
    review:{rounds:D.rounds,found:D.found,closed:D.closed,must:D.must,should:D.should,first:D.first&&D.first.must||0},open:(D.open||[]).slice(0,40).map(i=>({disc:i.disc,sev:i.sev,floor:one(i.floor),text:one(i.text)})),
    card:D.card?{overall:D.card.overall,cats:D.card.cats.map(k=>({name:k.name,score:k.score,parts:k.parts.map(x=>[one(x[0]),one(x[1])]),gaps:k.gaps.map(one)}))}:null}}
/* its section of the design report: F is the report's own page flow */
function wholeReportPart(F){const G=S.design;if(!G||G.v!==1)return;const B=G.brief||{},nm=d=>TEAM_NAMES[d]||d;
  F.h('7. How this design was made');F.p(`Designed from one request by StoreyBook's own steps, with no AI, on ${G.at}, in ${wholeSec(G.ms)}: the floors and rooms first, then the structure, the services and the cost plan, then rounds of review.${G.sheets?` The drawing set had ${G.sheets} sheets.`:''}`);
  if(G.request)F.p('The request: '+G.request);F.table([['Brief',2],['',5]],[['Use',B.use||'not said'],['Storeys',B.storeys||'not said'],['Floor area',B.area_m2?fmt(B.area_m2)+' m²':'not said'],['People',B.people?fmt(B.people):'not said']]);
  if(G.assumed.length){F.p('Assumed, where the request did not say',{b:true});G.assumed.forEach(t=>F.p(t,{in:4,dot:true,gap:0.4}))}
  F.p('What each consultant did',{b:true});const by=new Map();G.steps.forEach(s=>{const e=by.get(s.disc)||{parts:[],n:0,bad:0};e.parts.push(s.label);e.n+=s.n;if(s.state!=='done')e.bad++;by.set(s.disc,e)});
  F.table([['Consultant',1.6],['Work',4.4],['Pieces',1,'end'],['Finished',1,'end']],(by.has('arch')?[]:[['Architecture','Floors and rooms from the brief, drawn before the run','','yes']]).concat(TEAM_ORDER.filter(d=>by.has(d)).map(d=>{const e=by.get(d);return[nm(d),e.parts.join('; '),fmt(e.n),e.bad?`${e.parts.length-e.bad} of ${e.parts.length}`:'yes']})));
  const R=G.review;F.p(`Review: ${R.first} must-fix issue${R.first===1?'':'s'} at the first check; ${R.found} issue${R.found===1?'':'s'} found in all, ${R.closed} closed in ${R.rounds} round${R.rounds===1?'':'s'}. Left: ${R.must} must-fix, ${R.should} to look at. Section 5 lists the issues open now.`);
  if(G.card){F.p('Report card',{b:true});F.table([['Category',2],['Score of 100',1.2,'end'],['Made of',4.8]],G.card.cats.map(k=>[k.name,k.score==null?'not scored':k.score,k.parts.map(x=>`${x[0]}: ${x[1]}`).concat(k.gaps).join('. ')]).concat([{bold:true,cells:['Overall',G.card.overall==null?'not scored':G.card.overall,'The mean of the categories scored. These marks are StoreyBook\'s own measure, not a standard.']}]))}
  F.p('Advisory only. A qualified person must check every part of the design before it is used. It is not a statement that the design meets any code.',{z:2.8,c:SH_MUTE})}
