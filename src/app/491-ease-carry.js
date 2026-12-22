/* ================= a TV niche or wall panelling takes what hangs on it ================= */
/* Moving, turning or copying a niche left its display hanging where it was (BACKLOG, Conference room follow-ups). A wall item (display, soundbar, panel)
   that sits in a niche or on panelling now goes with it, as furniture goes with its room; move the display itself to move it alone. */
/* does wall item o hang on carpentry c: it faces the same way, its back is within c's depth, and they overlap along the wall and in height */
function carpHolds(c,o){if(!isCarp(c)||(c.carp!=='niche'&&c.carp!=='panel')||!isFaceMount(o)||c===o)return false;const t=(c.r||0)*Math.PI/180,cs=Math.cos(t),sn=Math.sin(t);if(Math.cos(((o.r||0)-(c.r||0))*Math.PI/180)<0.99)return false;
  const dx=o.x-c.x,dy=o.y-c.y,lx=dx*cs+dy*sn,back=-dx*sn+dy*cs-o.d/2;if(Math.abs(lx)>c.w/2||back<-c.d/2-20||back>c.d/2+30)return false;const z=+o.z||0,cz=+c.z||0;return z<cz+carpH(c)&&z+(+o.h||0)>cz}
/* the wall items on the niches and panels of a list, that are not in it yet */
function carpRiders(list,have){const C=list.filter(c=>isCarp(c)&&(c.carp==='niche'||c.carp==='panel'));if(!C.length)return[];return S.objs.filter(o=>o.t==='item'&&!have.has(o.id)&&!fixed(o)&&visible(o)&&C.some(c=>carpHolds(c,o)))}
/* true when a moving wall item goes with a moving niche or panel: it is then not seated on a wall of its own. orig: [[id, as it was]] */
function carpRiding(o0,orig){return isFaceMount(o0)&&orig.some(([,c])=>c!==o0&&carpHolds(c,o0))}
