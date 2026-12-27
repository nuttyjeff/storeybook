/* ================= the design team's own review stays with the team's run (26 Dec 2026) =================
   The team reviews its working copy, and that review was left standing as the review of the plan on screen: the Review tab listed 91 issues of a design nobody had
   been shown. A run now keeps its review to itself. It becomes the plan's when the result is put on the plan, and Undo there puts the earlier one back. */
const DRV_OF=new WeakMap(),DRV_K=['key','res','S','sig','old','oldS','oldSig','cost'];
const drvHold=()=>{const h={};DRV_K.forEach(k=>{h[k]=DRV[k]});return h},drvPut=h=>{DRV_K.forEach(k=>{DRV[k]=h&&h[k]!==undefined?h[k]:k==='key'?'':undefined});if(DRV.res===undefined)DRV.res=null};
/* the run's review is now that of the plan on screen; pre: the plan before, for Undo */
function drvTaken(run,pre){const h=DRV_OF.get(run);if(pre)pre.drv=drvHold();if(!h||!h.res)return;const k=String(h.key||'').split('|');if(k.length>3)k[k.length-4]=curTab?curTab.id:'';drvPut(Object.assign({},h,{key:k.join('|')}))}
