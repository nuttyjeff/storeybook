/* ================= a closed fence as the plot (26 Dec 2026) =================
   Closing a fence "marks the site", but only a Site boundary is the plot that Build on this plot, the setback and the plot ratio work from, and nothing said so. A closed
   fence now offers to become it: in the message as it closes, in its Details, in its right-click menu and in Search. The person decides: a fence is also just a fence. */
const fenceCan=o=>!!o&&o.t==='wall'&&o.site==='fence'&&!!o.closed&&Array.isArray(o.pts)&&o.pts.length>=3;
const fencePick=()=>{const l=selList().filter(fenceCan);if(l.length)return l[0];const F=S.objs.filter(fenceCan);return F.length===1?F[0]:null};
const FENCE_SAY=()=>siteBnd()?'Use as the plot instead':'Use as the plot';
const fenceRow=o=>fenceCan(o)?`<div class="row"><button class="btn sm primary" type="button" data-fplot="${esc(o.id)}">${FENCE_SAY()}</button></div><p class="muted">The plot is what a building, its setback and the plot ratio are worked out on.${siteBnd()?' This plan has a plot: this fence takes its place.':''}</p>`:'';
function fencePlot(o){if(!fenceCan(o))return;const pts=wallPathPts(o).map(p=>[Math.round(p[0]),Math.round(p[1])]).filter((p,i,a)=>!i||Math.hypot(p[0]-a[i-1][0],p[1]-a[i-1][1])>1);if(pts.length>3&&Math.hypot(pts[0][0]-pts.at(-1)[0],pts[0][1]-pts.at(-1)[1])<1)pts.pop();
  const bad=plotBad(pts);if(bad){toast('This fence cannot be the plot yet. '+bad);return}checkpoint();const was=siteBnd(),b={id:o.id,t:'wall',site:'boundary',closed:true,pts,th:300,gid:null};if(was&&+was.setback>0)b.setback=+was.setback;
  S.objs=S.objs.filter(q=>q!==o&&!isBnd(q));if(S.bld)S.bld.cores=(S.bld.cores||[]).filter(q=>!isBnd(q)&&q.id!==o.id);S.objs.push(b);sel=new Set([b.id]);markDirty();clashDirty=true;render();showTab('sel',true);renderInspector();if(is3D)build3D();
  toast(`The fence is now the plot, ${sqm(spArea(b))} m². Build on this plot is in Details. Undo brings the fence back`)}
/* said as the fence closes, with the button in the message */
function fenceClosed(o){if(!fenceCan(o))return;toast(`Fence closed, ${sqm(Math.abs(polyArea(wallPathPts(o)))/1e6)} m² inside.`);const t=$('#toast'),b=document.createElement('button');b.type='button';b.className='btn sm';b.dataset.fplot=o.id;b.textContent=FENCE_SAY();t.appendChild(b);clearTimeout(toastT);toastT=setTimeout(()=>{t.hidden=true},10000)}
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-fplot]');if(!b)return;const o=byId(b.dataset.fplot);if(b.closest('#toast'))$('#toast').hidden=true;if(o)fencePlot(o);else toast('That fence is no longer on this floor')});
$('#ctxmenu').addEventListener('click',e=>{if(!e.target.closest('[data-cm=fence-plot]'))return;fencePlot(fencePick())});
