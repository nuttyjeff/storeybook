/* ================= AI Connector: a change that waits is never replaced in silence (27 Dec 2026) =================
   design took the place of whatever this AI had waiting, and said nothing: an office lost the rooms that had just been moved, and a camp lost its plot. Now design looks first at what waits:
     the land, a road or a fence drawn on an empty plan     stays, and the building is laid out on it, all in one preview
     changes on the floors, and task whole on those floors  stay, and the structure and services are drawn on them
     anything else                                          refused, with what would be lost. "replace":true takes it back, and the answer says what went; land that was drawn first is kept even then
   The plan that design then works on is AIC.onto, for as long as it reads the plan. aicPropose never sees it: a proposal is still judged from the plan as the person accepted it. */
AIC.onto=null;AIC.land=null;
{const plan0=aicPlan0,kept0=aicKept,mine=()=>AIC.onto&&AIC.onto.tab===curTab?AIC.onto.plan:null;aicPlan0=()=>mine()||plan0();aicKept=function(){const p=mine();if(!p)return kept0.apply(this,arguments);const q=clone(p);ensureBld(q);return q}}
/* {plan, E} of the change of this AI that waits, wherever it is, with what the person drew on it. null: none */
function aicDraftNow(who){const e=aicWait(who),own=aicMine(who);if(!e&&!own)return null;const E=e||AI.pending.aicE;if(!e)syncFloorOut(S);const plan=clone(e?e.plan:S);ensureBld(plan);return{plan,E}}
/* only what lies on the ground, on a plan with no room */
function aicOnlyLand(D){const d=aicDiff(D.E.base,D.plan),L=d.neu.concat(d.chg,d.gone);return L.length>0&&!d.meta&&L.every(v=>!v.nm&&isSite(v.o))&&teamIn({plan:clone(D.plan)},()=>planBare())}
/* what would go, in the words the person sees. Changes that were made on top of a design are named first: they are what is forgotten */
function aicGoneSay(D){const E=D.E,L=(E.hand||[]).map(t=>aicT(t,200)),A=(E.whole?[E.team?'the whole building you designed, with its structure'+(E.later?'':' and services'):'the floors you designed']:[]).concat(L,E.whole?[]:aicLines(E.base,D.plan,E.d||aicDiff(E.base,D.plan)).map(l=>aicT(l.text,200)),E.whole?[]:((E.d||{}).set||[]).map(x=>aicT(x.text,160)));return[...new Set(A)]}
const aicGoneList=L=>L.slice(0,10).map(t=>'- '+t).join('\n')+(L.length>10?`\n- and ${L.length-10} more`:'');
{const base=aicDesign,prop=aicPropose;
  aicPropose=function(a,who,o){const k=AIC.onto;AIC.onto=null;try{const had=aicWait(who)||aicMine(who)&&AI.pending.aicE||null,r=prop.apply(this,arguments),e=(aicFate(who)||{}).e;if(r&&!r.err&&e&&e!==had){/* what was changed by hand on top of a design, for aicGoneSay; and the land a design stands on */if(o&&o.whole){e.hand=[];if(AIC.land&&AIC.land.conn===who.conn)e.land=AIC.land.plan}else if(had&&!(o&&o.replace)){e.hand=(had.hand||[]).concat(aiLogSum(e.log.slice(had.log.length)));if(had.land)e.land=had.land}}return r}finally{AIC.onto=k}};
  aicDesign=async function(a,who,live){let D=null,on=null,land=null,lost=[];const b=a&&a.brief||{};if(aicStop()||AIC.seen.get(a.version)==null)return base.apply(this,arguments);
    try{D=aicDraftNow(who);if(D){const go=aicGoOn(a,who),site=['land','site','site_area_m2'].some(k=>b[k]!=null);/* floors that wait and a brief that says otherwise: the door behind says which fields */if(!go){
      if(aicOnlyLand(D)&&a.replace!==true)on=land=D.plan;
      else if(a.replace===true){lost=aicGoneSay(D);if(!site){const l=aicOnlyLand(D)?D.plan:D.E.land||null;if(l){on=land=l;if(aicOnlyLand(D))lost=[]}}}
      /* rooms changed by hand and then "task whole": the engineers work on them as they are */else if(a.task==='whole'&&(!D.E.team||D.E.later&&a.when==='now')&&b.over_existing!==true&&!['storeys','size','area_m2','total_area_m2','people','rooms','shape','basements'].some(k=>b[k]!=null)&&!teamIn({plan:clone(D.plan)},()=>planBare()))on=D.plan;
      else{const L=aicGoneSay(D);return aicBad(`Nothing was drawn. A change of yours still waits for the person, and this design would take its place. This would be lost:\n${aicGoneList(L)}\nAsk the person to accept it first, or, when it may go, send the same design with "replace":true. To change something in it use propose_changes: that adds to it.\nVersion: ${aicView(who,aicVer)}`)}}}
    }catch(e){console.error('a change that waits',e)}
    AIC.onto=on?{plan:on,tab:curTab}:null;AIC.land=land?{conn:who.conn,plan:land}:null;let r;try{r=await base.apply(this,arguments)}finally{AIC.onto=null}
    /* said with the first answer, whichever that is: the building itself may take longer */if(lost.length&&r&&!r.err&&!r.ask/* a question: nothing was taken back yet */&&typeof r.text==='string'){const t=`\nTaken back to make room for this, as you asked:\n${aicGoneList(lost)}`;r.text=/\nVersion: [^\n]*$/.test(r.text)?r.text.replace(/\n(?=Version: [^\n]*$)/,()=>t+'\n'):r.text+t}return r}}
/* one of the options, picked: it takes the place of another option, and of nothing else without a word */
{const base=optAPick;optAPick=function(a,who,c){const D=aicDraftNow(who);AIC.land=null;if(D&&c.replace!==true&&!(D.E.opt&&!(D.E.hand||[]).length))return aicBad(`Nothing was drawn. A change of yours still waits for the person, and this option would take its place. This would be lost:\n${aicGoneList(aicGoneSay(D))}\nAsk the person to accept it first, or, when it may go, send the same pick with "replace":true.\nVersion: ${aicView(who,aicVer)}`);const r=base.apply(this,arguments),e=(aicFate(who)||{}).e;if(r&&!r.err&&e&&(!D||e!==D.E))e.opt=true;return r}}
