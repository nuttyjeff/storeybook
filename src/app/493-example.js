/* ================= "See an example" on the start card: a finished building, with no passcode ================= */
/* Owner, 22 Dec 2026: visitors may open the example without the passcode; the passcode is for the AI. The building is made here, from the sample office floor
   (410-sample-floor.js) on every storey: nothing is fetched, no AI is asked and nothing is sent. It opens in a tab of its own as any new plan does, so work
   already open stays, and like any plan it is kept in this browser only. Storeys, facade and roof are drawing choices. */
const EXAMPLE_FLOORS=5;
function examplePlan(){const p=migratePlan({v:PLAN_V,wallT:WALL_T,name:'Example office',objs:sampleOffice(),underlay:null,locked:false,pid:uid(),style:{wall:'#e9ebec',floor:'#dddbd4'},
    notes:'An example: a five-storey office for an invented company, the same layout on every floor round a courtyard open to the sky, with the main entrance and the garden on the ground floor. Assumes a sprinklered building. Advisory only: not a compliance check.',
    fire:{travel:75000,deadend:20000,corridor:1200}}).plan,b=ensureBld(p),one=b.levels[0];
  b.arch={v:1,opts:{use:'office',sprinklers:true}};b.facade='glass';b.roof='flat';
  const fresh=L=>{const gm={};return clone(L).map(o=>{o.id=uid();if(o.gid)o.gid=gm[o.gid]=gm[o.gid]||uid();return o})};
  for(let i=1;i<EXAMPLE_FLOORS;i++)b.levels.push({id:uid(),kind:'L',unique:false,names:Object.assign({},one.names||{}),fit:fresh(one.fit)});
  /* the ground floor is a layout of its own: a way in from the street, in place of one pane of reception's glass, and doors to the courtyard. The floors above
     look down into the courtyard, so its doors are glass there */
  const at=(o,q)=>Math.abs(o.x-q[0])<10&&Math.abs(o.y-q[1])<10,L=c=>LIB.find(l=>l.code===c)||defLib().find(l=>l.code===c),dr=L('DG1800')||L('DR1800'),gl=L('FG3000');one.unique=true;one.names={};one.base=fresh(b.typical);
  if(dr){one.base=one.base.filter(o=>!(o.cat==='Window'&&at(o,SO_ENTRY)));one.fit=one.fit.filter(o=>!(o.cat==='Window'&&at(o,SO_ENTRY)));one.base.push(Object.assign(itemFromLib(dr,SO_ENTRY[0],SO_ENTRY[1],180),{exit:true,label:'Main entrance'}));const dc=L('DCT');/* a contact at each exit, SEC-11 */if(dc)one.fit.push(itemFromLib(dc,SO_ENTRY[0]-650,SO_ENTRY[1]-60,180))}
  const ct=b.typical.find(o=>o.court);if(ct&&gl){const q=bboxPts(ct.pts);b.typical=b.typical.map(o=>o.cat==='Door'&&o.x>q.x0-50&&o.x<q.x1+50&&(Math.abs(o.y-q.y0)<50||Math.abs(o.y-q.y1)<50)?Object.assign(itemFromLib(gl,o.x,o.y,0),{w:o.w+100,name:'Glass partition'}):o)}
  syncFloorIn(p);
  /* rising mains, the hose reels the ground floor still needs, the fire alarm and extinguishers, as the Services tool lays them out (469-fire-a-layout.js): five storeys ask for them (MEC-01, MEC-43, SVC-D04, MEC-51) */
  try{return teamIn({plan:p},()=>{for(const k of['fire_mains','fire_reels','fire_alarm','fire_extinguishers'])fireRun(k,{});syncFloorOut(S);return S})}catch(e){console.error('example',e);return p}}
function exampleOpen(){partRun('plan',()=>{if(is3D)setView('2d');newTab(examplePlan());renderTabs();fit();setView('bld');toast('An example office. Plan and 3D are at the top. It is yours to change.')})}
