/* ================= the parts of the app that come a little later (docs/parts.md) =================
   On the website the app is one script that starts the page, and these parts, each a script of its own: fetched at once when somebody asks for one, else one after another a few seconds after
   the page is up. src/parts-split.js sorts the app into them. In the single file, and in the checks in node, everything is in one piece and none of this is used.
     say     what it is, in the words a person reads while it comes, or when it cannot be fetched
     doors   the names of the part that the rest of the app may use, and what happens when one is used before the part is there:
               ask     a person pressed something: a short word on the screen, then it goes on; or a message with Try again
               wait    the same without words, for work that waits anyway: a promise, refused when the part cannot be fetched
               quiet   nothing happens. For what can only matter once the part is there (the 3D scene, a window of the part that is still shut)
               after   an error. The code before it has waited for the part (partRun, partGet)
     needs   parts that must be there first; their names may be used freely
     files   files that go with the part whole: every name in them is the part's, and the app may use none but the doors
     roots   files whose own statements (a listener, a style sheet, a line that registers something) may wait for the part. Only where a person cannot miss them before: read each one
     joins   names of the part that register something: every call of one at the top of a file goes with the part
     also    names that go with the part although something runs when they are read
   What only a part uses goes with it by itself: there is no list to keep. The order here is the order in which they come */
const d=(how,names)=>Object.fromEntries(names.split(' ').map(n=>[n,how]));
exports.parts={
  /* the planner: every command that draws (aiRun), floors and services laid out, the fixes. First, as most people start with it. What draws at once is an after door: whoever comes to it has waited
     (612-planner-late.js, partRun). docs/parts.md says how to find a way in that has not */
  plan:{say:'The planner',doors:{...d('ask','shapeFormDraw drvFix cfGo cfOpenGo apGo likeGo aiApply dsRun elecDo fireDo optGo wholeStart wholeOnAgain teamGo pinAiHereDo wordsPartGo wordsSvcGo'),...d('after','aiRun archPlanW archPlanG archPlan designServices elecRun teamApply fireRun')}},
  /* everything that builds and draws the 3D scene. It comes with three.js (ensureThree, 430-view-3d.js), so whatever has a scene (T3, is3D) has it too */
  three:{say:'The 3D view',doors:{...d('quiet','build3D buildBld3D schedule3D sel3DApply furnitureModel hjModel'),...d('after','init3D')}},
  /* the drawing sheets, the design report, the PDF, DXF and IFC */
  draw:{say:'The drawings',doors:{...d('ask','shOpen shShowReport shMake'),...d('quiet','shRefresh shLoad shSide2 shShow'),...d('after','shList shIFC exportDXF')},roots:/^(?:478-sheets-[689]|479-sheets-4)/,joins:['shAddSheets']},
  /* the tools and the texts for a linked AI (Claude, ChatGPT and others): all behind aicDo, which every request goes through */
  link:{say:'The tools for a linked AI',needs:['plan'],doors:d('wait','aicDo'),roots:/^584-ai-connector-(?:agree|brief|exact|like|options|whole)/},
  /* the user guide, the tutorial's chapters and the example */
  help:{say:'The guide and the tutorial',doors:{...d('ask','openGuide tutOpen tutStart exampleOpen'),...d('quiet','renderGuide tutSVG tutDraw')},also:['TUT_CH']},
  /* a drawing or a photo given to the assistant, and the tracing of walls from a floor plan under the page */
  imp:{say:'The reader for drawings and photos',needs:['plan'],doors:{...d('ask','aiImportStart aiTrace runDetect'),...d('wait','aiRefPhotos aiRefShots aiRefWebPhotos'),...d('after','aiImportTool aiFloorsFrom'),...d('quiet','aiImpUI aiImpHist')},roots:/^57[02]-ai/},
  /* the timeline of versions (docs/versions.md). What makes and keeps the versions is in the main script (692-versions.js) */
  vers:{say:'The timeline of versions',doors:{...d('ask','verOpen'),...d('quiet','verShut verMore')},files:/^693-versions/},
  /* the programme of requirements */
  prog:{say:'The programme',needs:['plan'],doors:{...d('ask','progOpen progEdit progBuild'),...d('wait','xlsxRead progImportBuf'),...d('after','progFromSheets'),...d('quiet','progUI')},roots:/^610-programme/},
  /* the plot from a map or a site plan, and a first building on it */
  map:{say:'The map and the plot',needs:['plan'],doors:{...d('ask','mapOpen plotOpen spOpen'),...d('quiet','mapClose')}},
  /* a condominium from its sales kit. The app goes through KITX (013-kit-part.js), and the part's own files may not be used by name anywhere else */
  kit:{say:'The part for sales kits',files:/^(?:590-kit|591-kit|468-homes-e-change)/,needs:['link']}};
/* the same with the hook for the checks in a part of its own, for the checks only (node build.js --hooks, test/tools/node-app.mjs) */
exports.withHooks=()=>({...exports.parts,hooks:{say:'The hook for the checks',files:/^7\d\d-testhook/,needs:Object.keys(exports.parts)}});
