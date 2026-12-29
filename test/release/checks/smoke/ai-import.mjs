/* smoke checks: the AI reading drawings: import direct and through the agent, levels. Each check gets its own fresh page (see the folder runner in ../smoke.mjs).
   Moved here from the desktop group of smoke.mjs (12 Dec 2026) with their code unchanged: each opens the sample plan,
   as the group did first; from: names the group, whose "left no console errors" check also counts the errors on these pages.
   A check that records several ids lists the others in also: and records each with add(R,id,name,pass,detail) */
import {ev,fakeAnthropic,fakeProxy} from './_lib.mjs';
/* these watch the change while it waits, or press Accept, so they run with "Ask me before AI changes" on; the way without Accept is in ai-now.mjs, ai-now-roads.mjs and ai-now-walk.mjs */
export const askOn=/^(?:s-ai-import-direct|s-ai-import-levels)$/;
export const checks=[
  /* 7 Dec 2026: one prompt box, the drawing import decides itself. A drawing with "build" goes straight to the import job with no model call;
     the review shows the traced walls over the drawing with the scale read from its dimension; Fix scale rescales from two picked points;
     Looks right builds walls, columns, a door, the grid and three floors at 3.2 m, with the drawing under the plan. Without those words the model
     is offered import_drawing and the routing rules, and its choice starts the same job. A drawing with no walls fails with Try again */
{id:'s-ai-import-direct',also:['s-ai-import'],from:'desktop',open:{sample:true},
 run:async(pg,{b,add})=>{const R=[],e0=()=>pg.errs.length;
  /* setup: in the desktop group an earlier AI check had connected through the AI service by now, and the app keeps what the service has left today (AI.left) from
     that connection; this check's count of agent jobs left (left.import) is read into it. Here that connection is made first, through its own stand-in service */
  {const F0=await fakeAnthropic(),X0=await fakeProxy(F0.url);try{await ev(pg,async url=>{const o=window.__osp,q=s=>document.querySelector(s),w=t=>new Promise(r=>setTimeout(r,t));o.P().ai={prov:'claude',purl:url,pass:'letmein',cmodel:'claude-sonnet-5-5'};
    q('#b-more').click();q('#m-ai').click();await w(150);q('#ai-panel [data-ai=test]').click();for(let i=0;i<60&&!o.AI().left;i++)await w(50);q('[data-ai=close]').click();o.P().ai={}},X0.url)}finally{F0.close();X0.close()}}
  {const F=await fakeAnthropic(),X=await fakeProxy(F.url),eA=pg.errs.length;try{const r=await ev(pg,async url=>{const o=window.__osp,A=o.AI(),q=s=>document.querySelector(s),w=t=>new Promise(r=>setTimeout(r,t));o.P().ai={prov:'claude',purl:url,pass:'letmein',cmodel:'claude-sonnet-5-5'};o.newTab(o.blankPlan());
     q('#b-more').click();q('#m-ai').click();/* the provider is picked, as a person does: with the built-in one chosen a file stays in the browser */q('#ai-tabs [data-prov=claude]').click();await w(150);for(let i=0;i<60&&!/Connected/.test(q('#ai-conn').textContent);i++)await w(50);
     const cv=document.createElement('canvas');cv.width=1000;cv.height=700;const x=cv.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,1000,700);x.strokeStyle='#000';x.lineWidth=6;x.strokeRect(100,70,800,420);x.beginPath();x.moveTo(500,70);x.lineTo(500,490);x.stroke();const url2=cv.toDataURL('image/jpeg',0.9);
     const attach=()=>{A.files.push({name:'plan.jpg',kind:'drawing',text:'',images:[url2]});q('#ai-files')&&0};const waitImp=async st=>{for(let i=0;i<300&&!(A.imp&&A.imp.st===st);i++)await w(50);return !!(A.imp&&A.imp.st===st)};
     /* 1. pre-routed */
     attach();q('#ai-in').value='build this as 3 storeys';q('#ai-send').click();const busy=await (async()=>{for(let i=0;i<40&&!(A.imp&&A.imp.st==='busy');i++)await w(10);return /Reading your drawing/.test(q('#ai-imp').textContent)})();
     const rev=await waitImp('review'),card=q('#ai-imp').textContent,walls=q('#ai-imp-svg').querySelectorAll('.imp-wall').length,img=!!q('#ai-imp-svg image'),floors=q('#imp-floors').value,ftf=q('#imp-ftf').value;
     /* the card shows the traced plan close up, not the whole sheet; Enlarge opens the large view, which zooms with the wheel and shows the whole sheet on request */
     const vbOf=id=>(q(id).getAttribute('viewBox')||'').split(' ').map(Number);const cardVb=vbOf('#ai-imp-svg');q('#ai-imp .imp-pic').click();await w(80);const bigOn=!!q('#ai-imp-big')&&!q('#ai-imp-big').hidden,vb0=vbOf('#ai-imp-svg-big');
     {const v=q('#ai-imp-big .imp-big-view'),b=v.getBoundingClientRect();v.dispatchEvent(new WheelEvent('wheel',{bubbles:true,cancelable:true,clientX:b.left+b.width/2,clientY:b.top+b.height/2,deltaY:-400}))}await w(30);const vb1=vbOf('#ai-imp-svg-big');
     q('#ai-imp-big [data-ib=sheet]').click();await w(40);const vbS=vbOf('#ai-imp-svg-big');q('#ai-imp-big [data-ib=close]').click();await w(40);
     const view={card:cardVb[2]<1000&&cardVb[0]>0,bigOn,zoomed:vb1[2]<vb0[2]*0.8,sheet:vbS.join()==='0,0,1000,700',closed:q('#ai-imp-big').hidden};
     /* 2. Fix scale, in the large view: the two ends of the 24 m dimension (picture px 100,560 and 900,560) are really 48 m */
     q('[data-imp=fix]').click();await w(80);const fixBig=!q('#ai-imp-big').hidden;const pt=(px,py)=>{const sv=q('#ai-imp-svg-big'),p=new DOMPoint(px,py).matrixTransform(sv.getScreenCTM()),o={bubbles:true,pointerId:7,pointerType:'mouse',clientX:p.x,clientY:p.y,button:0};sv.dispatchEvent(new PointerEvent('pointerdown',Object.assign({buttons:1},o)));sv.dispatchEvent(new PointerEvent('pointerup',o))};
     pt(100,560);await w(30);pt(900,560);await w(50);const mm=q('#imp-mm');mm.value='48000';q('[data-imp=fixok]').click();await w(50);const g=A.imp.geo,xs=g.walls.flatMap(s=>[s.a[0],s.b[0]]),ys=g.walls.flatMap(s=>[s.a[1],s.b[1]]);
     const fixed={w:Math.round((Math.max(...xs)-Math.min(...xs))*10)/10,d:Math.round((Math.max(...ys)-Math.min(...ys))*10)/10,src:A.imp.src,card:/set by you/.test(q('#ai-imp').textContent),fixBig};
     /* 3. Looks right */
     const n0=o.S().objs.length;q('[data-imp=ok]').click();await w(200);const S=o.S(),nw=S.objs.filter(x=>x.t==='wall').length,cols=S.objs.filter(x=>x.cat==='Column'&&x.bldCol).length,doors=S.objs.filter(x=>x.cat==='Door'||/^DR/.test(x.code||'')).length,wins=S.objs.filter(x=>x.t==='window'||x.cat==='Window').length;
     const sum=o.aiPlanSummary(),lv=sum.floors||[],wx=S.objs.filter(x=>x.t==='wall').flatMap(x=>x.pts.map(p=>p[0])),built={rooms:S.objs.filter(x=>x.t==='room').map(x=>x.name).sort().join(),nw,cols,doors,wins,floors:lv.length,ftf:lv.map(l=>l.floor_to_floor),width:Math.max(...wx)-Math.min(...wx),under:!!(S.underlay&&S.underlay.calibrated&&Math.abs(S.underlay.mpp-60)<0.5),pending:!!A.pending,cardGone:q('#ai-imp').hidden};
     o.aiReject();await w(80);const back=o.S().objs.length===n0;
     /* 4. the model decides */
     attach();q('#ai-in').value='please have a look at this';q('#ai-send').click();const rev2=await waitImp('review'),viaModel={rev2,floors:q('#imp-floors')&&q('#imp-floors').value};q('[data-imp=cancel]').click();await w(30);
     /* 5. a drawing with no walls */
     attach();q('#ai-in').value='trace this blank page';q('#ai-send').click();const failed=await waitImp('fail'),failCard=q('#ai-imp').textContent,retry=!!q('[data-imp=retry]');q('[data-imp=cancel]').click();await w(30);
     const left=A.left;q('[data-ai=close]').click();o.P().ai={};return {busy,rev,card,walls,img,floors,ftf,view,fixed,built,back,viaModel,failed,failCard,retry,left}},X.url);
     /* the drawing-reader agent: created once (Opus 5.5 at high effort, tools allowed, no web), one environment with package installs only, one session per import with the
        picture mounted and a $5 cap for each sheet, and every request with the owner's key */
     const AG=F.got.filter(x=>x.url==='/v1/agents'&&x.method==='POST'),EN=F.got.filter(x=>x.url==='/v1/environments'&&x.method==='POST'),SE=F.got.filter(x=>x.url==='/v1/sessions'&&x.method==='POST'),FI=F.got.filter(x=>x.url==='/v1/files'),a0=(AG[0]||{}).b||{},s0=(SE[0]||{}).b||{},t0=(a0.tools||[])[0]||{};
     const agent={agents:AG.length,envs:EN.length,sessions:SE.length,files:FI.length,model:a0.model,allow:t0.default_config&&t0.default_config.permission_policy&&t0.default_config.permission_policy.type,web:(t0.configs||[]).filter(c=>/web/.test(c.name)&&c.enabled===false).length,net:EN[0]&&EN[0].b.config.networking,mount:s0.resources&&s0.resources[0],budget:s0.budget&&s0.budget.max_list_cost,said:JSON.stringify(s0.initial_events||'').slice(0,400),keys:F.got.filter(x=>x.url&&/^\/v1\/(files|agents|environments|sessions)/.test(x.url)).every(x=>x.h['x-api-key']==='sk-test')};
     agent.ok=agent.agents===1&&agent.envs===1&&agent.sessions===3&&agent.files===3&&agent.model&&agent.model.id==='claude-opus-5-5'&&agent.model.effort==='high'&&agent.allow==='always_allow'&&agent.web===2&&agent.net&&agent.net.type==='limited'&&agent.net.allow_package_managers===true
       &&agent.mount&&agent.mount.type==='file'&&/^\/sheet-1\.jpg$/.test(agent.mount.mount_path)&&agent.budget&&agent.budget.amount==='500'&&/1000 x 700 pixels/.test(agent.said)&&agent.keys;
     /* the direct reader (IMPORT_MODE=messages): Opus 5.5, thinking on at high effort, server-side fallbacks, the picture by its file id, answered at once */
     X.env.IMPORT_MODE='messages';const n1=F.got.length,dr=await X.call(new Request('https://storeybook.pages.dev/api/ai/import?w=1000&h=700&floors=2',{method:'POST',headers:{'content-type':'image/jpeg','x-app-pass':'letmein',origin:'https://storeybook.pages.dev','cf-connecting-ip':'198.51.100.20'},body:new Uint8Array(4000).fill(7)}));delete X.env.IMPORT_MODE;
     const dj=await dr.json(),dm=F.got.slice(n1).filter(x=>x.b&&x.b.model==='claude-opus-5-5'),d0=(dm[0]||{}).b||{},img=(((d0.messages||[])[0]||{}).content||[])[0]||{};
     add(R,'s-ai-import-direct','AI drawing import, direct reader: Opus 5.5 with thinking on at high effort and server-side fallbacks reads the picture by its file id, a second call checks the trace, and the geometry comes back at once',
       dr.status===200&&dj.geometry&&dj.geometry.walls.length===5&&dj.scale_source==='dimension'&&dm.length===2&&d0.thinking&&d0.thinking.type==='adaptive'&&d0.output_config&&d0.output_config.effort==='high'&&d0.fallbacks==='default'&&d0.stream===true&&img.type==='image'&&img.source&&img.source.type==='file'&&/server-side-fallback/.test((dm[0]||{h:{}}).h['anthropic-beta']||''),
       {status:dr.status,walls:dj.geometry&&dj.geometry.walls.length,calls:dm.length,thinking:d0.thinking,effort:d0.output_config,fallbacks:d0.fallbacks,img:img.source,err:dj.error});
     const chats=F.got.filter(x=>x.b&&x.b.stream===true&&(x.b.tools||[]).length),routed=chats[chats.length-1]||{b:{}},rb=routed.b,imports=X.seen.filter(x=>/^\/import\?/.test(x.url)&&x.method==='POST').length,polls=X.seen.filter(x=>x.url==='/import/status'&&x.method==='POST').length,msgCalls=X.seen.filter(x=>x.url==='/v1/messages'&&x.method==='POST').length;
     add(R,'s-ai-import','AI drawing import: "build" with a drawing goes straight to the import job; the review shows the traced walls over the drawing, close up on the plan, with the scale from its dimension; Enlarge opens a large view that zooms and shows the whole sheet; Fix scale picks its two points there and rescales; Looks right builds walls, columns, door, grid, a room for each enclosed space named from the drawing, and 3 floors at 3.2 m with the drawing underneath; otherwise the model gets import_drawing and the routing rules; a drawing with no walls fails with Try again',
       r.busy&&r.rev&&/Check the traced drawing/.test(r.card)&&/from a dimension written on the drawing/.test(r.card)&&/high confidence/.test(r.card)&&/Room 2 looks small/.test(r.card)&&/24\.0 m × 12\.6 m/.test(r.card)&&r.walls===5&&r.img&&r.floors==='3'&&r.ftf==='3.2'&&msgCalls===1
       &&Math.abs(r.fixed.w-48)<=0.3&&Math.abs(r.fixed.d-25.2)<=0.3&&r.fixed.src==='you'&&r.fixed.card&&r.fixed.fixBig&&r.view.card&&r.view.bigOn&&r.view.zoomed&&r.view.sheet&&r.view.closed
       &&r.built.rooms==='Office,Room 2'&&r.built.nw===5&&r.built.cols===2&&r.built.doors===1&&r.built.floors===3&&r.built.ftf.every(v=>v===3200)&&Math.abs(r.built.width-48000)<=300&&r.built.under&&r.built.pending&&r.built.cardGone&&r.back
       &&r.viaModel.rev2&&r.viaModel.floors==='2'&&rb.tools&&rb.tools.some(t=>t.name==='import_drawing')&&/Never estimate a drawing's scale/.test(rb.system||'')&&/call import_drawing/.test(rb.system||'')
       &&r.failed&&/No walls were found/.test(r.failCard)&&r.retry&&imports===3&&polls>=3&&r.left&&r.left.import===2&&agent.ok,
       {...r,card:r.card.slice(0,400),failCard:r.failCard.slice(0,200),imports,polls,msgCalls,agent,routedTools:(rb.tools||[]).map(t=>t.name)})}finally{F.close();X.close();for(let i=pg.errs.length-1;i>=eA;i--)if(/401 \(Unauthorized\)|422 \(/.test(pg.errs[i]))pg.errs.splice(i,1)}}
  /* tidy: drop the preview and the extra plan tab this check opened, so the next checks start on the first plan */await ev(pg,async()=>{const o=window.__osp,A=o.AI(),c0=window.confirm;if(A.pending)o.aiReject();A.imp=null;if(o.aiImpUI)o.aiImpUI();window.confirm=()=>true;try{for(const t of o.tabsRaw().slice(1))o.closeTab(t)}finally{window.confirm=c0}await new Promise(r=>setTimeout(r,200))});
  return R}},
  /* 9 Dec 2026: a set of drawings with a plan for each level. Two sheets go up, one job reads both; the review has a tab for each level; walls traced twice are merged;
     the checked answer is used (the draft only when the cost cap stops the job, and then the card says it was not fully checked); a room name outside the walls is flagged;
     the trace is fixed by hand (a window added, undone and redone); the build puts each plan on its own floor with windows only where the drawing has them */
{id:'s-ai-import-levels',from:'desktop',open:{sample:true},
 run:async(pg,{b,add})=>{const R=[],e0=()=>pg.errs.length;
  {const F=await fakeAnthropic(),X=await fakeProxy(F.url),eA=pg.errs.length;try{const r=await ev(pg,async url=>{const o=window.__osp,A=o.AI(),q=s=>document.querySelector(s),w=t=>new Promise(r=>setTimeout(r,t));o.P().ai={prov:'claude',purl:url,pass:'letmein',cmodel:'claude-sonnet-5-5'};o.newTab(o.blankPlan());
     q('#ai-dot').click();/* the provider is picked, as a person does: with the built-in one chosen a file stays in the browser */q('#ai-tabs [data-prov=claude]').click();await w(600);for(let i=0;i<60&&!/Connected/.test(q('#ai-conn').textContent);i++)await w(50);
     const cv=document.createElement('canvas');cv.width=1000;cv.height=700;const x=cv.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,1000,700);x.strokeStyle='#000';x.lineWidth=6;x.strokeRect(100,70,800,420);const url2=cv.toDataURL('image/jpeg',0.9);
     const attach=()=>{A.files.push({name:'level-1.jpg',kind:'drawing',text:'',images:[url2]},{name:'level-2.jpg',kind:'drawing',text:'',images:[url2]})};const waitImp=async st=>{for(let i=0;i<300&&!(A.imp&&A.imp.st===st);i++)await w(50);return !!(A.imp&&A.imp.st===st)};
     attach();q('#ai-in').value='build these drawings';q('#ai-send').click();const rev=await waitImp('review');if(!rev)return {rev,msg:A.imp&&A.imp.msg};
     const I=A.imp,tabs=[...q('#ai-imp').querySelectorAll('[data-imp=lv]')].map(b=>b.textContent+(b.classList.contains('primary')?'*':'')).join(),card=q('#ai-imp').textContent;
     const first={n:I.levels.length,tabs,checked:I.checked,walls:I.geo.walls.length,merged:/traced twice and merged/.test(I.issues.join(' ')),warn:(I.warn||[]).join(' '),bad:[...q('#ai-imp').querySelectorAll('.imp-lab.bad')].map(t=>t.textContent).join(),floors:/2 from 2 plans/.test(q('#ai-imp .fld input').value),wins:/2 windows/.test(card)};
     /* the second level: its own walls; with no dimension of its own it takes the first plan's scale */
     q('#ai-imp [data-imp=lv][data-k="1"]').click();await w(60);const xs=A.imp.geo.walls.flatMap(s=>[s.a[0],s.b[0]]);const second={cur:A.imp.cur,walls:A.imp.geo.walls.length,src:A.imp.src,width:Math.round(Math.max(...xs)-Math.min(...xs)),card:/taken from another plan/.test(q('#ai-imp').textContent)};
     /* fix by hand in the large view: a window on the right wall, then Ctrl+Z and Ctrl+Y */
     q('#ai-imp [data-imp=edit]').click();await w(80);const big=!q('#ai-imp-big').hidden,tool=A.imp.tool;q('#ai-imp-big [data-imp=t-win]').click();await w(40);
     const tap=(px,py)=>{const sv=q('#ai-imp-svg-big'),p=new DOMPoint(px,py).matrixTransform(sv.getScreenCTM()),e={bubbles:true,pointerId:7,pointerType:'mouse',clientX:p.x,clientY:p.y,button:0};sv.dispatchEvent(new PointerEvent('pointerdown',Object.assign({buttons:1},e)));sv.dispatchEvent(new PointerEvent('pointerup',e))};
     const w0=A.imp.geo.openings.length;tap(900,280);await w(60);const w1=A.imp.geo.openings.length,at=A.imp.geo.openings.at(-1).at;A.imp.tool=null;
     document.dispatchEvent(new KeyboardEvent('keydown',{key:'z',ctrlKey:true,bubbles:true}));await w(40);const w2=A.imp.geo.openings.length;document.dispatchEvent(new KeyboardEvent('keydown',{key:'y',ctrlKey:true,bubbles:true}));await w(40);const w3=A.imp.geo.openings.length;
     const edit={big,tool,added:w1-w0,onWall:Math.abs(at[0]-24)<0.3,undone:w2===w0,redone:w3===w1};
     /* Looks right: two floors, each its own layout */
     q('#ai-imp-big [data-imp=ok]').click();await w(500);const S=o.S(),B=S.bld,nm={};B.levels.filter(l=>l.kind!=='B').forEach((l,i)=>nm['L'+(i+1)]=l.id);
     const on=()=>{const Z=o.S();return {walls:Z.objs.filter(x=>x.t==='wall').length,wins:Z.objs.filter(x=>x.cat==='Window').length,doors:Z.objs.filter(x=>/^DR/.test(x.code||'')).length,rooms:Z.objs.filter(x=>x.t==='room').map(x=>x.name).sort().join()}};
     const f1=on();o.switchFloor(nm.L2);await w(200);const f2=on();o.switchFloor(nm.L1);await w(200);
     const built={levels:B.levels.length,unique:B.levels.every(l=>l.unique),f1,f2,pending:!!A.pending,cardGone:q('#ai-imp').hidden};o.aiReject();await w(80);
     /* the cost cap stops the job after its draft: the draft comes back, marked as not fully checked */
     attach();q('#ai-in').value='build these drawings, cost cap test';q('#ai-send').click();const rev2=await waitImp('review');const capped=rev2?{checked:A.imp.checked,walls:A.imp.geo.walls.length,card:/cost cap for one import was reached/.test(q('#ai-imp').textContent)}:{msg:A.imp&&A.imp.msg};
     if(q('[data-imp=cancel]'))q('[data-imp=cancel]').click();await w(30);q('[data-ai=close]').click();o.P().ai={};return {rev,first,second,edit,built,rev2,capped}},X.url);
     const SE=F.got.filter(x=>x.url==='/v1/sessions'&&x.method==='POST'),s0=(SE[0]||{}).b||{},ups=X.seen.filter(x=>/^\/upload\?/.test(x.url)&&x.method==='POST').length,jobs=X.seen.filter(x=>x.url==='/import'&&x.method==='POST').length;
     const srv={sessions:SE.length,mounts:(s0.resources||[]).map(x=>x.mount_path).join(),cap:s0.budget&&s0.budget.max_list_cost&&s0.budget.max_list_cost.amount,said:/these 2 sheets/.test(JSON.stringify(s0.initial_events||'')),ups,jobs};
     add(R,'s-ai-import-levels','AI drawing import, a set with a plan for each level: both sheets go to one job ($5 a sheet); the review has a tab for each level; a wall traced twice is merged; the checked answer is used, and the draft (marked not fully checked) when the cost cap stops the job; a room name outside the walls is flagged; a level with no dimension takes the scale of another; a window is added by hand, undone and redone; the build puts each plan on its own floor, with windows only where the drawing has them',
       r.rev&&r.first.n===2&&r.first.tabs==='L1*,L2'&&r.first.checked===true&&r.first.walls===5&&r.first.merged&&/"Yard" is outside the traced walls/.test(r.first.warn)&&r.first.bad==='Yard'&&r.first.floors&&r.first.wins
       &&r.second.cur===1&&r.second.walls===5&&r.second.src==='borrowed'&&r.second.width===24&&r.second.card
       &&r.edit.big&&r.edit.tool==='wall'&&r.edit.added===1&&r.edit.onWall&&r.edit.undone&&r.edit.redone
       &&r.built.levels===2&&r.built.unique&&r.built.f1.walls===5&&r.built.f1.wins===1&&r.built.f1.doors===1&&r.built.f1.rooms==='Office,Store'&&r.built.f2.walls===5&&r.built.f2.wins===2&&r.built.f2.rooms==='Meeting,Office'&&r.built.pending&&r.built.cardGone
       &&r.rev2&&r.capped.checked===false&&r.capped.walls===4&&r.capped.card
       &&srv.sessions===2&&srv.mounts==='/sheet-1.jpg,/sheet-2.jpg'&&srv.cap==='1000'&&srv.said&&srv.ups===4&&srv.jobs===2,
       {...r,srv})}finally{F.close();X.close();for(let i=pg.errs.length-1;i>=eA;i--)if(/401 \(Unauthorized\)|422 \(/.test(pg.errs[i]))pg.errs.splice(i,1)}}
  /* tidy */await ev(pg,async()=>{const o=window.__osp,A=o.AI(),c0=window.confirm;if(A.pending)o.aiReject();A.imp=null;if(o.aiImpUI)o.aiImpUI();window.confirm=()=>true;try{for(const t of o.tabsRaw().slice(1))o.closeTab(t)}finally{window.confirm=c0}await new Promise(r=>setTimeout(r,200))});
  return R}},
];
