/* ================= a military camp: what the plan itself remembers =================
   Owner, 24 Dec 2026 (X8): no AI sees a plan for a military camp unless the person turns it on for that plan. The card of the questions is gone after Clear or a reload, so the mark is
   kept on the building, in the plan's file. It is one of three: true, a camp by the brief; 'maybe', a camp whose question nobody answered, or words that may mean one; 'said', the
   person ticked it. Each of them keeps the AI out. Only the person's own No takes it away: the answer to the question, or the button or the tick in the AI Connector's panel */
const MIL_RANK={maybe:1,said:2,true:3},milOf=b=>!b?null:b.military===true||b.siteplan&&b.siteplan.military===true?true:b.military==='said'?'said':b.military?'maybe':null;
/* the mark of before is not lost, whatever was done to the building */const milKeep=(b,was)=>{if(b&&was&&(MIL_RANK[was]||0)>(MIL_RANK[milOf(b)]||0))b.military=was;return b};
{const run=aiRun;aiRun=function(){const was=milOf(S.bld);try{return run.apply(this,arguments)}finally{milKeep(S.bld,was)}}}
/* ---- words ---- a first list of Singapore terms, for the owner to change (DECISIONS.md). IV_MILW: one of these is a military building. IV_MILQ: it may be, so it is asked, and the plan is shut
   to every AI until the person answers. A bunk bed, a fire brigade and a flood defence are none */
const IV_MILW=/\b(?:barracks?|army|military|servicem[ae]n|servicewom[ae]n|soldiers?|recruits|cadets|garrison|infantry|battalions?|navy|naval|air force|armed forces|air ?base|saf|nsfs?|nsm[ae]n|commandos?|platoons?|mindef|minist(?:ry|er) of defen[cs]e)\b/;
const IV_MILQ=/\b(?:armou?r(?:y|ies)|ammunition|munitions|guard ?rooms?|bunks?(?! ?beds?\b)|(?<!\b(?:flood|coastal|self|legal|civil)[ -])defen[cs]e|regiments?|troops|\d+(?:st|nd|rd|th) (?:division|brigade|squadron|company))\b/,IV_MILNO=/\bnot (?:an? |for an? |for the )?(?:military|army)\b/;
/* the person's own answer, true or false; null when they gave none */
const ivMilAns=st=>{const a=st&&st.ans?st.ans.military:null;if(a==null||a==='')return null;const v=IV_STAGE.military.parse(typeof a==='string'?a.trim():a);return typeof v==='boolean'?v:null};
/* the words may mean one, and do not say that it is or is not */
const ivMilAsk=s=>!IV_MILNO.test(s)&&ivMil(s)!==true&&(IV_MILW.test(s)||IV_MILQ.test(s));
/* what an interview says of it: true, 'maybe' or null. What cannot be read counts as maybe */
function ivMilSt(st0){try{const st=ivLift(st0),a=ivMilAns(st);if(a!=null)return a||null;const s=ivWords(st).join(' . ');if(!ivIsNew(st))return ivMil(s)===true?true:ivMilAsk(s)?'maybe':null;
  const d=ivModel(st);return ivMilNow(d)||d.sd.mil===true?true:d.kind==='camp'&&!ivBy(d,'military')||ivMilAsk(s)?'maybe':null}catch(e){console.error(e);return'maybe'}}
/* a design made from an interview takes its mark along, before it is shown */
function ivMilMark(p,st){if(!p||!st)return p;ensureBld(p);const m=ivMilSt(st);if(m)return milKeep(p.bld,m),p.bld.military=milOf(p.bld),p;if(ivMilAns(ivLift(st))===false)delete p.bld.military;return p}
/* the strongest there is for a plan: its own, the accepted one's under a preview, and the interview's. An answer of No outweighs a maybe */
function milWhat(p){p=p||S;const w=typeof keptPre==='function'&&keptPre(p),c=IV.by[p.pid],q=c?ivMilSt(c.st):null,no=!!c&&ivMilAns(c.st)===false,L=[milOf(p.bld),w?milOf(w.pre.S.bld):null].map(m=>m==='maybe'&&no?null:m).concat(q);return L.filter(Boolean).sort((a,b)=>MIL_RANK[b]-MIL_RANK[a])[0]||null}
/* on this plan and on the one under a preview, so that Accept and Undo both keep it */
const milBoth=fn=>{const w=keptPre(S);[S,w&&w.pre.S].forEach(p=>{if(p){ensureBld(p);fn(p.bld)}});markDirty()};
/* the tick: the person says that this plan is one, or takes that back. It is no step of the history: Undo and a snapshot leave it as it is */
function milTick(on){if(on){milBoth(b=>{if(!milOf(b)||b.military==='maybe')b.military='said'});ivAiSet(false)}else{milBoth(b=>{if(b.military==='said')delete b.military});aicUI()}}
/* It is not a military camp: takes a maybe away, on the plan and in the questions */
function milNot(){milBoth(b=>{if(b.military==='maybe')delete b.military});const c=ivNow();if(c&&ivMilSt(c.st)==='maybe'){c.st=ivClone(ivLift(c.st));c.st.ans=Object.assign({},c.st.ans,{military:false});ivKeep();ivDraw()}aicUI()}
{const back=restoreState;restoreState=function(){const said=!!S.bld&&S.bld.military==='said',r=back.apply(this,arguments);if(S.bld){if(said)milKeep(S.bld,'said');else if(S.bld.military==='said')delete S.bld.military}return r}}
