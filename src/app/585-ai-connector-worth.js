/* ================= AI Connector: the general assistant's review of a large building keeps its time =================
   The review itself is worked out in parts before it is answered (584-ai-connector-review.js). What it does not check, "Worth a look" of all five trades, came after it in one piece, inside the 15 seconds a
   check may hold the page: on a large building the whole answer was stopped, review and all. So that too is worked out in parts, on a copy, with the page alive, and kept. When a call may wait no longer the
   review is given without it, and the answer says that it is still to come and how to get it.
     aicWorthReady(w, live, ms)   true when it is at hand for the plan as this AI sees it */
AIC.worth=null;
async function aicWorthReady(w,live,ms){if(roofMode||!S.bld)return true;let k='',plan=null;aicView(w,()=>{k=wlKey('');if(!WL_KEPT.has(k))plan=clone(S)});if(!plan)return true;
  let J=AIC.worth;if(!J||J.k!==k||J.end){if(J&&!J.end)J.off=true;J=AIC.worth={k,off:false,end:false};
    J.job=breathe(plan,(function*(){syncFloorOut(S);S.objs=floorObjsOf(S,S.bld.active)||S.objs;return yield*floorsHeld(aicWorthG(''))})(),{most:BREATH_MS.turn,stopped:()=>J.off}).then(r=>{if(r&&!J.off){WL_KEPT.set(k,r.out);if(WL_KEPT.size>4)WL_KEPT.delete(WL_KEPT.keys().next().value)}}).catch(e=>console.error('worth a look in parts',e)).finally(()=>{J.end=true})}
  await Promise.race([J.job,new Promise(r=>setTimeout(r,Math.max(0,ms),null))]);return WL_KEPT.has(k)||J.end}
const AIC_WORTHLATE='What this review does not check (long thin rooms, slabs, air, emergency lights and more) is still being worked out on this large building: ask check_plan with review once more.';
/* does this call end with it? The first page of a review of the whole plan, by an AI that is no consultant */
const aicWorthAsk=(tool,a,w)=>tool==='check_plan'&&a.what==='review'&&!w.disc.length&&!a.floor&&!a.discipline&&!(a.page>1);
if(AIC_ON){const base=aicDo1;aicDo1=async function(tool,a,w,live,idleIs){if(!aicWorthAsk(tool,a,w)||!aicMay(w,tool)||AI.busy||aicWorkOn())return base.apply(this,arguments);const t0=Date.now();let idle=0;
    /* the review first: what is left of the time is for this */try{const t=await aicReviewReady(w,live,AIC_RUN.answer*1000,ms=>idle=ms);/* the wait is used up: said at once, and not waited for a second time below */if(t){idleIs(idle);return/^The person/.test(t)?aicBad(t):{text:`${t}\nVersion: ${aicView(w,aicVer)}`}}
      await aicWorthReady(w,live,AIC_RUN.answer*900-(Date.now()-t0))}catch(e){console.error('worth a look ahead',e)}idle=Math.max(idle,Math.round((Date.now()-t0)*0.8));return base.call(this,tool,a,w,live,ms=>idleIs(idle+ms))}}
