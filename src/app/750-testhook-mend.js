/* test hooks for the checks mend-3d and mend-keys (dev build only) */
/*@dev-only*/if(window.__osp)Object.assign(window.__osp,{mendDraw:()=>{render();renderInspector()},mendSec:a=>{if(a)S.section=a;sectionApply();return S.section},mendToasts:()=>TOASTS.map(t=>t.m),mendUp:()=>coreUp(S.bld,S.bld.cores[0],S.bld.levels.length-1),
  /* the corners of every outline and line the site plan sheet draws for the roads and fences, plan mm: [points, closed] */
  mendSheet:()=>{const out=[],q=[];siteSheetParts({C:{ops:out},k:0.01,z:100,Q:p=>{q.push(p);return[p[0],p[1]]}},{fl:[]},3,true);return{q,out:JSON.stringify(out)}},
  mendScenes:()=>(S.scenes||[]).map(s=>s.name),mendSceneAdd:()=>suSceneAdd(),mendSceneCut:n=>{S.scenes=S.scenes.filter(s=>s.name!==n)},mendGuide:()=>{guideSec=GUIDE.find(g=>/magnifier/.test(g[2]))[0];openGuide()}});/*@end-dev-only*/
