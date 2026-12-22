/* ================= "See an example" on the start card: a finished building, with no passcode ================= */
/* Owner, 22 Dec 2026: visitors may open the example without the passcode; the passcode is for the AI. The building is made here, from the sample office floor
   (410-sample-floor.js) on every storey: nothing is fetched, no AI is asked and nothing is sent. It opens in a tab of its own as any new plan does, so work
   already open stays, and like any plan it is kept in this browser only. Storeys, facade and roof are drawing choices. */
const EXAMPLE_FLOORS=5;
function examplePlan(){const p=migratePlan({v:PLAN_V,name:'Example office',objs:sampleOffice(),underlay:null,locked:false,pid:uid(),style:{wall:'#ece8e0',floor:'#c3bcb0'},
    notes:'An example: a five-storey office for an invented company, the same layout on every floor, with the main entrance on the ground floor. Assumes a sprinklered building. Advisory only: not a compliance check.',
    fire:{travel:75000,deadend:20000,corridor:1200}}).plan,b=ensureBld(p),one=b.levels[0];
  b.arch={v:1,opts:{use:'office',sprinklers:true}};b.facade='glass';b.roof='flat';
  const fresh=L=>{const gm={};return clone(L).map(o=>{o.id=uid();if(o.gid)o.gid=gm[o.gid]=gm[o.gid]||uid();return o})};
  for(let i=1;i<EXAMPLE_FLOORS;i++)b.levels.push({id:uid(),kind:'L',unique:false,names:Object.assign({},one.names||{}),fit:fresh(one.fit)});
  /* the ground floor has a way in from the street, so it is a layout of its own */const dr=LIB.find(l=>l.code==='DR1800')||defLib().find(l=>l.code==='DR1800');
  one.unique=true;one.names={};one.base=fresh(b.typical);
  /* the windows either side of it stop 100 short of the door */if(dr)[one.base,one.fit].forEach(L=>L.forEach(o=>{if(o.cat!=='Window'||Math.abs(o.y-31500)>10)return;let x0=o.x-o.w/2,x1=o.x+o.w/2;if(x1<=21700||x0>=23700)return;if(o.x<22700)x1=21700;else x0=23700;o.x=(x0+x1)/2;o.w=x1-x0}));
  if(dr)one.base.push(Object.assign(itemFromLib(dr,22700,31500,180),{exit:true,label:'Main entrance'}));syncFloorIn(p);
  return p}
function exampleOpen(){if(is3D)setView('2d');newTab(examplePlan());renderTabs();fit();setView('bld');toast('An example office. Plan and 3D are at the top. It is yours to change.')}
