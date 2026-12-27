/* ================= ask before drawing a very large plan in 3D (owner, 22 Dec 2026: a value "before the app freezes") =================
   A plan between the two limits of 493-plan-guard.js opens and works in 2D, but going to 3D could still stop the page. So the question is put when it matters:
   just before the floor or the building is drawn. One yes covers the plan, in every 3D view, until its tab is closed.
   Measured 22 Dec 2026 on the test machine (no graphics card), and as a phone with the processor slowed six times: the pieces at which the page stops answering for
   more than 5 seconds in one stretch.
     floor   the open floor, in 3D, in Walk, and in Building (which draws its furniture): computer about 9,000, phone about 2,300
     furn    Building with Furniture set to All floors, the whole building: computer about 18,000, phone about 5,300. The phone's line is set higher, at 14,000,
             so that the largest test tower (20 storeys, 13,360 as counted here) is never asked about
     all     Building, the whole building: phone about 90,000; a computer did not reach it at 320,000
   Walk, 3D and Building all come through build3D, which asks as a last resort (d3Late): opening a file or a tab while in 3D, an AI answer, Undo, a paste.
   The ways in (set3D, setView, walkStart and the View commands) ask first, so that a yes carries on with what was pressed. */
const D3_ASK={computer:{floor:[8000,0.6],furn:[16000,0.3],all:[300000,0.012]},phone:{floor:[2000,2],furn:[14000,0.9],all:[80000,0.06]}};/* pieces, and seconds for each thousand */
const d3Lim=()=>D3_ASK[planLim()===PLAN_LIM.phone?'phone':'computer'];
let d3Want=null;/* the question on screen: its tab, what to do on a yes, and what it is about */
const d3Asking=()=>!!d3Want&&!!$('#d3-ask')&&!$('#d3-ask').hidden;
/* the open floor as it stands on screen counts, not as it was last stored with the building */
function d3Over(v){/* a plan that never had a building gets one here, as every other way into Building gives it */ensureBld(S);const L=d3Lim(),one=o=>planPieces({objs:o}).n,open=()=>roofMode?(b=>one((b.unique?b.base:S.bld.typical)||[])+one(b.fit||[]))(bldLevel(S)):/* with one discipline on show (492-ease-disc.js) the others are not drawn, so they are not counted */one(DISC_VIEW?S.objs.filter(discShows):S.objs),hit=(k,n)=>n>L[k][0]?{k,n,sec:Math.max(5,Math.round(n/1000*L[k][1]))}:null;
  if(v!=='bld')return hit('floor',open());
  const act=bldLevel(S),all=p=>p.bld&&Array.isArray(p.bld.levels)&&p.bld.levels.length?planPieces({bld:p.bld}).n:one(p.objs||[]);
  /* the open floor's stored pieces are taken out and what is on screen put in */const mine=()=>act?planPieces({bld:Object.assign({},S.bld,{levels:S.bld.levels.filter(l=>l!==act)})}).n+open():one(S.objs);
  let n=mine();const f=BV.furn!=='none'&&hit('floor',open());if(f)return f;if(BV.furn==='all'){const q=hit('furn',n);if(q)return q}
  if(BV.campus)planTabs().forEach(t=>{if(t!==curTab&&t.S)n+=all(t.S)});return hit('all',n)}
/* true: draw it. False: the question is on screen, and a yes does go() */
function d3Ok(v,go){const q=curTab&&curTab.d3yes?null:d3Over(v);if(!q)return true;d3Ask(q,go);return false}
/* called by build3D for the screen: true when it must not draw. The view goes back to 2D and the question takes its place */
function d3Late(){if(!is3D||(curTab&&curTab.d3yes))return false;const v=bldView?'bld':'floor',q=d3Over(v);if(!q)return false;const walk=WALK.on,yaw=WALK.yaw;
  set3D(false);d3Ask(q,()=>walk?walkStart({pos:WALK.pos.slice(),yaw}):setView(v==='bld'?'bld':'3d'));return true}
function d3Ask(q,go){d3Want={t:curTab,go,k:q.k};const m=spModal('d3-ask','A very large plan for 3D'),n=Math.round(q.n/(q.n<10000?100:1000))*(q.n<10000?100:1000),stay=is3D?'Leave it as it is':'Stay in 2D';
  m.innerHTML=`<div class="keys-card" style="height:auto;max-width:440px"><div class="keys-head"><h3>${q.k==='floor'?'A very full floor':'A very large building'}</h3></div><p style="margin:12px 0 0">${q.k==='floor'?'This floor':'This building'} has about ${n.toLocaleString('en-SG')} pieces. 3D may stop answering for about ${q.sec<60?q.sec+' seconds':q.sec<90?'a minute':Math.round(q.sec/60)+' minutes'} at a time.</p><p class="muted" style="margin:6px 0 0">${q.k==='furn'?'Showing the furniture of the open floor only is quicker.':'Everything works in 2D as usual.'}</p>
  <div class="row" style="margin-top:14px"><button class="btn primary" type="button" data-d3a="no" style="height:44px">${stay}</button><button class="btn" type="button" data-d3a="yes" style="height:44px">Open 3D anyway</button></div></div>`;
  m.hidden=false;m.onclick=e=>{const b=e.target.closest('[data-d3a]');if(b)d3Done(b.dataset.d3a==='yes')};m.onkeydown=e=>{if(e.key==='Tab')return;e.stopPropagation();if(e.key==='Escape')d3Done(false)};
  setTimeout(()=>{const b=m.querySelector('[data-d3a=no]');if(b&&!m.hidden)b.focus()},0)}
function d3Done(yes){const w=d3Want;d3Want=null;$('#d3-ask').hidden=true;if(!w)return;
  if(yes){w.t.d3yes=true;if(w.t===curTab)w.go();return}
  /* Furniture on All floors was the reason: back to the open floor only, or Building would ask every time */if(w.k==='furn'){BV.furn='active';const s=$('#v3-furn');if(s)s.value='active'}}
