/* ================= a few millimetres of headroom (28 Dec 2026) =================
   Drains fall at 1:60 and no less (rule SVC-D18). In an office whose pantry stood 23 m from the plumbing riser the end of the drain hung 1,978 above the floor where rule ARC-51 asks for 2,000, a must-fix for 22 mm.
   After the drains are laid, a floor where they are short of the headroom by no more than HEADUP.most is made that much higher, in steps of 50, with the void over its ceiling: the slab, the beams and all
   that hangs from them go up together, and the ceilings and rooms stay. Not where a floor-to-floor height was sent, and not where the building would then stand over a height limit. It is said each time.
   HEADUP.most is a STARTING VALUE: more than that is a drain that runs too far, and the review says so as before. */
const HEADUP={most:150};
function headroomLift(info){if(roofMode||!S.bld)return 0;ensureBld(S);syncFloorOut(S);const b=S.bld,nm=levelNames(b),dn=SVC_SYS.dr.n+' ',A=(svcHC.oth=null,svcHeadAll()).map(f=>Math.max(0,...f.list.filter(c=>c.txt.startsWith(dn)).map(c=>Math.ceil(SVC_HEAD.min-c.h)))),said=[];
  b.levels.forEach((l,i)=>{const mm=A[i];if(!(mm>0)||mm>HEADUP.most||l.kind==='B'||l.ftfKeep)return;const up=Math.ceil(mm/50)*50,v=l.void,had='void'in l,was=siteOver();l.void=lvVal(b,l,'void')+up;const now=siteOver();if(now&&now.over.length&&!(was&&was.over.length)){if(had)l.void=v;else delete l.void;return}said.push(`${nm[l.id]} ${up} mm`)});
  if(said.length){svcHC.oth=null;clashDirty=svcClashDirty=true;PLATES.clear();info.push(`Heights: made higher so that the drains keep the ${fmt(SVC_HEAD.min)} headroom of rule ${SVC_HEAD.rule}: ${said.join(', ')}. The ceilings stay where they were.`)}return said.length}
{const f=svcAiDesign;svcAiDesign=function(c,info){const r=f.apply(this,arguments);try{const s=[].concat((c&&c.system)||'all');if(s.some(k=>/^(?:all|drainage)$/.test(k)))headroomLift(info)}catch(e){console.error('headroom',e)}return r}}
