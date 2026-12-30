/* ================= "See the services": after Accept of a linked AI's change that put services in =================
   A whole building is shown as architecture once it is drawn (wholeLook, 481), so somebody who had just accepted 38 ducts and pipes on each floor saw none of them and had to be told where to
   look (trial of 28 Dec 2026). The message after Accept has a button "See the services", and so have the next steps in the assistant, where there are any. It opens the Building view in
   X-ray with every trade on; where the building is too large for 3D on this device, the plan of the floor with most services, with everything shown. It goes through "Show me" (605), so "Back to my view" stands
   under it. It moves the view and never the plan. */
const svsIn=e=>!!e&&!!e.d&&e.d.neu.some(v=>v.o&&aicSvc(v.o));
/* the floor on screen when it has some, else the one with most */
function svsFloor(){ensureBld(S);const n=l=>(floorObjsOf(S,l.id)||[]).filter(svcRun).length,L=S.bld.levels,on=L.find(l=>l.id===S.bld.active);if(on&&!roofMode&&n(on))return on.id;return L.map(l=>[l.id,n(l)]).sort((a,b)=>b[1]-a[1])[0][0]}
const svsAsk=()=>d3Over('bld')?{view:'plan',floor:levelNames(S.bld)[svsFloor()],discipline:'everything'}:{view:'building',xray:true,discipline:'everything'};
function svsGo(){const t=$('#toast');if(t)t.hidden=true;return shwGo(svsAsk(),null,true).then(r=>{if(r.err)toast(r.text);return r})}
var SVS={ask:false};
const svsStep=()=>({label:'See the services',keep:true,run:()=>svsGo()});
if(AIC_ON){
  {const base=aiAccept;aiAccept=function(){const p=AI.pending,yes=!!p&&!!p.aic&&svsIn(p.aicE),r=base.apply(this,arguments);if(!yes||AI.pending===p)return r;SVS.ask=true;/* the next steps are put up straight after, in the same press */setTimeout(()=>{SVS.ask=false},0);
    const t=$('#toast');if(t){if(t.hidden)toast(askOr('Kept.','The services are in the plan.'));const b=document.createElement('button');b.type='button';b.className='btn sm';b.dataset.seesvc='1';b.textContent='See the services';t.appendChild(b);clearTimeout(toastT);toastT=setTimeout(()=>{t.hidden=true},12000)}return r}}
  document.addEventListener('click',e=>{if(e.target.closest&&e.target.closest('[data-seesvc]'))svsGo()});
  {const base=wordsNext;wordsNext=function(){const ask=SVS.ask;SVS.ask=false;const out=base.apply(this,arguments);if(!ask)return out;const m=AI.log.slice().reverse().find(x=>x.next&&x.act);if(!m)return out;m.act=[svsStep()].concat(m.act.slice(-3));aiRenderLog();if(wordsStripOn())wordsStrip('next');return out}}}
