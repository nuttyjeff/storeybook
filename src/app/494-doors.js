/* ================= doors: shut until somebody opens them, and timber or glass =================
   A door starts shut in 3D, Building and Walk (owner, 29 Dec 2026). The plan keeps the usual symbol with its swing. In Walk a door opens as you walk up to it and shuts again
   behind you; a click, a tap or E still opens or shuts it.
   Timber or glass is a choice of each door. A library door changes its code with it (DR900 and DG900), so schedules, marks and quantities tell the two apart; o.glass says it
   for a door that has a code of its own, such as one of a sales kit. A door with a DG code is glass with or without the field, so an old plan is as it was */
const DR_CODE=/^(DR|DG)(\d+)$/;
const drState=id=>T3.doorState[id]||(T3.doorState[id]={open:false,a:0});
/* the name the library gives the other kind: it follows only when the name is still the library's */
const DR_NAME=[[/^Single door( \d+)?$/,'Glass door'],[/^Double door( \d+)?$/,'Glass double door']],DR_BACK=[[/^Glass door( \d+)?$/,'Single door'],[/^Glass double door( \d+)?$/,'Double door']];
function drGlass(o,on){/* one that slides or folds has a name and a code of its kind (042-openings.js); the room it is given in front stays as it was */if(doorLeaf(o)){if(doorLeaf(o)!=='open'){const{cf,cb}=o;doorMake(o,doorKind(o),o.w,on);o.cf=cf;o.cb=cb}return o}
  const c=DR_CODE.exec(o.code||''),n=(on?DR_NAME:DR_BACK).find(q=>q[0].test(o.name||''));
  if(c)o.code=(on?'DG':'DR')+c[2];if(n)o.name=n[1]+(n[0].exec(o.name)[1]||'');
  if(on)o.glass=true;else delete o.glass;/* a code that would say glass by itself */if(!on&&isGlassDoor(o))o.code='DR'+o.code.slice(2);return o}
/* a glass door with a code of its own: said beside its name wherever doors are counted */
const drSay=o=>{const t=o.label||o.name;return isDoorItem(o)&&isGlassDoor(o)&&!/glass/i.test(t||'')?`${t||'Door'}, glass`:t};
/* a glass door saved to the library gets a code that says glass where its own does not, or is of another size: the library is kept as a CSV, which has a code and no place for the material */
const drLibCode=o=>isDoorItem(o)&&!doorLeaf(o)&&isGlassDoor(o)&&(!/^DG\d/.test(o.code||'')||LIB.some(l=>l.code===o.code&&(l.w!==o.w||l.d!==o.d)))?`DG${Math.round(o.w)}-${uid().slice(0,4).toUpperCase()}`:'';
/* ---------- Details, for one door or several ---------- */
/* a plain opening has no leaf to be of anything */
const drLeafy=o=>isDoorItem(o)&&doorLeaf(o)!=='open';
function drRow(l,sub){l=l.filter(drLeafy);if(!l.length)return'';const g=l.filter(isGlassDoor).length,b=(v,t,on)=>`<button class="btn sm${on?' on':''}" type="button" data-drmat="${v}" aria-pressed="${on}">${t}</button>`;
  return`${sub?'':`<div class="sec">Door${l.length>1?`s · ${l.length}`:''}</div>`}<div class="row" role="group" aria-label="Door">${b('timber','Timber',!g)}${b('glass','Glass',g===l.length)}${g&&g<l.length?`<span class="muted">${g} of ${l.length} are glass</span>`:''}</div>`}
$('#p-sel').addEventListener('click',e=>{const b=e.target.closest('[data-drmat]');if(!b)return;const on=b.dataset.drmat==='glass',all=selList().filter(drLeafy),l=all.filter(o=>!fixed(o)&&isGlassDoor(o)!==on);
  if(!l.length){if(all.some(fixed))toast(all.length>1?'These doors are locked':'This door is locked');return}
  checkpoint();l.forEach(o=>drGlass(o,on));markDirty();render();renderInspector();if(is3D)schedule3D();const n=$(`#p-sel [data-drmat="${b.dataset.drmat}"]`);if(n)n.focus();
  const held=all.filter(fixed).length;if(held)toast(`${l.length} changed, ${held} locked`)});
/* ---------- Walk ---------- */
const DR_NEAR=1500,DR_HELD=1200;/* how close the door on your way is when it opens, mm; how long a door you have just shut stays shut while you stand at it, ms */
/* mx,my: the way being walked. The nearest shut door on that line, or the one being pushed at, swings open; those opened this way shut again once you are away from them */
function drWalk(mx,my){if(!T3||!WALK.on)return;const p=WALK.pos,now=performance.now(),L=Math.hypot(mx,my),A=WALK.doors||(WALK.doors=new Set());
  if(L>0){let best=null;S.objs.forEach(o=>{if(!drLeafy(o)&&!isCubicle(o)||!T3.doorPiv[o.id]||Math.hypot(o.x-p[0],o.y-p[1])>DR_NEAR+o.w/2+300)return;const ds=drState(o.id);if(ds.open||ds.held&&now-ds.held<DR_HELD)return;
      const t=(o.r||0)*Math.PI/180,c=Math.cos(t),s=Math.sin(t),dx=p[0]-o.x,dy=p[1]-o.y,x=dx*c+dy*s,y=dy*c-dx*s-/* the door of a cubicle is in its front */(isCubicle(o)?o.d/2:0),ux=(mx*c+my*s)/L,uy=(my*c-mx*s)/L,hw=o.w/2,go=Math.abs(uy)>0.05?-y/uy:-1,at=x+ux*go;
      const on=go>=0&&go<=DR_NEAR&&Math.abs(at)<=hw+150,push=Math.abs(x)<=hw+100&&Math.abs(y)<=WALK.R+150&&y*uy<0;if((on||push)&&(!best||Math.abs(y)<best.d))best={o,ds,d:Math.abs(y)}});
    if(best){best.ds.open=true;best.ds.held=0;A.add(best.o.id);kickLook()}}
  A.forEach(id=>{const ds=T3.doorState[id],o=byId(id);if(!ds||!ds.open){A.delete(id);return}/* on another floor now */if(!o){ds.open=false;ds.a=0;A.delete(id);return}if(Math.hypot(o.x-p[0],o.y-p[1])>o.w/2+DR_NEAR+200){ds.open=false;A.delete(id);kickLook()}})}
/* a click, a tap or E */
function drPress(o){const ds=drState(o.id);ds.open=!ds.open;ds.held=ds.open?0:performance.now();if(WALK.doors)WALK.doors.delete(o.id);return ds}
/* the walk is over: what opened by itself is shut */
function drWalkEnd(){if(T3&&WALK.doors)WALK.doors.forEach(id=>{const ds=T3.doorState[id];if(ds){ds.open=false;ds.a=0}});WALK.doors=null}
/* ---------- where the planner draws glass ---------- */
/* The way in from outside of an office, and a door in a wall that is glass. Never a stair, a lift lobby, a shaft, a toilet, a store or plant room, a way out that is no way in,
   or a room where people sleep. A starting choice, not a rule: each door can be changed in Details */
const DR_SOLID=/stair|lift|lobby|shaft|riser|toilet|wash|shower|stor(?:e|age)|plant|\bahu\b|pump|electric|switch|meter|\b[ms]df\b|comms|server|refuse|cleaner|laundry|bed|sleep|dorm|bunk|guest|hotel|cabin/i;
function drPlanned(base,ids,doors,office,at){const main=doors.filter(d=>d.out&&d.of&&ids[d.of-1]&&ids[d.of-1].k==='entry').map(d=>at([d.x,d.y])),R=base.filter(r=>r.t==='room'&&r.pts);
  base.forEach(o=>{if(!drLeafy(o)||isGlassDoor(o))return;if(main.some(m=>Math.hypot(m[0]-o.x,m[1]-o.y)<10)){if(office)drGlass(o,true);return}if(o.exit)return;
    let glass=false,no=false;R.forEach(r=>r.pts.forEach((a,i)=>{const b=r.pts[(i+1)%r.pts.length];if(segDist(o.x,o.y,a,b)>60)return;const t=(o.r||0)*Math.PI/180,L=Math.hypot(b[0]-a[0],b[1]-a[1]);if(L<1||Math.abs((b[0]-a[0])*Math.sin(t)-(b[1]-a[1])*Math.cos(t))/L>0.05)return;
      if(DR_SOLID.test(r.name||'')||slpKind(r.name))no=true;const e=wtOf(r,i);if(e&&e.k==='glass')glass=true}));if(glass&&!no)drGlass(o,true)})}
