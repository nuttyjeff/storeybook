/* ================= AI Connector: the review of a large building can always be read (27 Dec 2026) =================
   A check was stopped after 15 seconds. The review of a finished office of eight storeys took 23, so its last lines were never read by the AI that had to put them right. Now the review is worked out one
   check at a time with the page alive (breathReview, 480-interview-g-breathe.js), on the plan as this AI sees it, and kept (AIC_REV) for whatever asks next. When a call may wait no longer, the answer says how
   far it is, and the next call goes on from there. It is read by discipline, by floor and by page: AIC_REVPAGE lines each, a starting value.
     aicReviewReady(w, live, ms, idleIs)   '' when the review of this plan is at hand, else how far it is */
const AIC_REVPAGE=40,AIC_DISCN={architecture:'arch',structure:'struct',mechanical:'mech',electrical:'elec',plumbing:'plumb',fire:'fire',cost:'cost'};
AIC.rev=null;
async function aicReviewReady(w,live,ms,idleIs){const t0=Date.now();let k='',plan=null;if(roofMode||AI.busy)return'';aicView(w,()=>{if(!S.bld)return;k=aicRevKey();if(!AIC_REV.some(q=>q.k===k))plan=clone(S)});if(!plan)return'';
  let J=AIC.rev;if(!J||J.k!==k||J.end){if(J&&!J.end)J.off=true;J=AIC.rev={k,off:false,end:false,n:0,all:REVIEW_CHECKS.length};const work=function*(){drvTouch();syncFloorOut(S);const g=floorsHeld(drvRunG());for(;;){const q=g.next();if(q.done)return q.value;J.n++;yield}};
    J.job=breathe(plan,work(),{most:BREATH_MS.turn,stopped:()=>J.off}).then(r=>{if(r&&!J.off){AIC_REV.push({k,res:r.out});if(AIC_REV.length>4)AIC_REV.shift()}}).catch(e=>console.error('review in parts',e)).finally(()=>{J.end=true})}
  await Promise.race([J.job,new Promise(r=>setTimeout(r,ms,null))]);if(idleIs)idleIs(Math.round((Date.now()-t0)*0.8));if(live&&!live())return'The person stopped sharing the plan.';
  return J.end?'':`The review of this building is not finished: ${Math.min(J.n,J.all)} of ${J.all} checks are done. It goes on by itself. Ask check_plan with review again: it goes on from there, and nothing is lost.`}
{const base=aicDo1;aicDo1=async function(tool,a,w,live,idleIs){const rev=tool==='check_plan'&&/^(?:review|problems|brief)$/.test(a.what),draw=tool==='propose_changes'&&!aicWorkOn();if((rev||draw)&&aicMay(w,tool)&&S.bld&&!AI.busy){let idle=0,t='';try{t=await aicReviewReady(w,live,(rev?AIC_RUN.answer:AIC_RUN.answer/2)*1000,ms=>idle=ms)}catch(e){console.error('review ahead',e)}
    if(t&&rev&&a.what==='review'){idleIs(idle);return/^The person/.test(t)?aicBad(t):{text:`${t}\nVersion: ${aicView(w,aicVer)}`}}return base.call(this,tool,a,w,live,ms=>idleIs(idle+ms))}return base.apply(this,arguments)}}
