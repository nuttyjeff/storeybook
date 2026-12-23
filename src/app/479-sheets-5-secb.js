/* ================= the second section line: Section B ================= */
/* Owner's brief for the drawing sets (23 Dec 2026): the person places both sections. SketchUp places as many section planes as you like, each on a face, and one is
   active. Here a section is a line drawn on the plan with the Section tool (drag across the building), as before: the first is section A, which also slices the 3D
   view; a second line drawn while A is there is section B, which is used for drawing B-B on the sheets and slices nothing. Drawing again while both are there moves B.
   B is kept inside the plan's section as b2: {a:[x,y], b:[x,y], flip}, so Undo, saving and opening carry it with A. Selected, it is secSel 'b' (A is secSel true). */
const secB=()=>{const q=S.section&&S.section.b2;if(!q||!Array.isArray(q.a)||!Array.isArray(q.b))return null;const n=p=>p.length===2&&p.every(v=>typeof v==='number'&&isFinite(v));return n(q.a)&&n(q.b)&&Math.hypot(q.b[0]-q.a[0],q.b[1]-q.a[1])>200?q:null};
const secBHit=(w,tol)=>{const q=secB();return!!q&&!is3D&&segDist(w[0],w[1],q.a,q.b)<tol};
/* a line drawn with the Section tool: A when there is none, else B. Gives which */
function secPlace(a,b){checkpoint();const s=S.section;if(s&&s.a&&s.b){s.b2={a,b,flip:!!(s.b2&&s.b2.flip)};secSel='b';markDirty();return'B'}
  S.section=Object.assign({a,b,on:true,flip:!!(s&&s.flip)},s&&s.b2?{b2:s.b2}:{});secSel=true;markDirty();return'A'}
/* deleting A keeps B, and the other way round */
function secDelete(which){if(!S.section)return;checkpoint();if(which==='b'){delete S.section.b2;if(!S.section.a)S.section=undefined}else S.section=S.section.b2?{b2:S.section.b2}:undefined;secSel=false;
  if(is3D){sectionApply();sectionBar()}render();renderInspector();toast(which==='b'?'Section B deleted':'Section deleted')}
function secBFlip(){const q=secB();if(!q)return;checkpoint();q.flip=!q.flip;markDirty();render()}
/* on the plan: the line, its arrow and a B at each end; the end handles when selected */
function secBSvg(){const q=secB();if(!q)return'';const a=q.a.map(Number),b=q.b.map(Number),mx=(a[0]+b[0])/2,my=(a[1]+b[1])/2;let nx=b[1]-a[1],ny=-(b[0]-a[0]);const L=Math.hypot(nx,ny)||1;nx/=L;ny/=L;if(q.flip){nx=-nx;ny=-ny}const al=fs(60);let s='';
  if(secSel==='b')s+=`<line class="selo" x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}"/>`;
  s+=`<line class="sec-line" x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}"/><path class="sec-arr" d="M${mx} ${my}L${mx+nx*al-ny*al*0.3} ${my+ny*al+nx*al*0.3}L${mx+nx*al+ny*al*0.3} ${my+ny*al-nx*al*0.3}Z"/>`;
  [a,b].forEach(p=>{s+=`<text class="sec-tag" x="${p[0]+nx*fs(14)}" y="${p[1]+ny*fs(14)+fs(5)}" font-size="${fs(15)}" font-weight="700" text-anchor="middle" fill="var(--accent)">B</text>`});
  if(secSel==='b')[a,b].forEach((p,i)=>{s+=`<circle class="vh" data-sechb="${i}" cx="${p[0]}" cy="${p[1]}" r="${fs(7)}" style="pointer-events:all"/>`});return s}
const secBPanel=()=>`<p class="big">Section B</p><p class="muted">The second section line. The drawing sheets cut Section B-B here; the 3D slice follows section A. Drag its end handles to move it. In SketchUp each section is a plane placed on a face; here each is a line drawn on the plan.</p><div class="row" style="margin-top:8px"><button class="btn sm" type="button" data-secb="flip">Flip side</button><button class="btn sm" type="button" data-secb="del">Delete section B</button></div>`;
document.addEventListener('click',e=>{const t=e.target.closest&&e.target.closest('#p-sel [data-secb]');if(!t)return;if(t.dataset.secb==='flip')secBFlip();else secDelete('b')});
