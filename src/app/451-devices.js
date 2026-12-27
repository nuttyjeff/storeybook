/* ================= services: devices that sit on runs ================= */
/* Goal step G1, slice 3 (18 Dec 2026): the devices each service needs, placed by hand, and counted in the schedule.
   A device is an ordinary library item (t 'item', cat 'Services') with one of the shapes below, so Select, Move, Rotate, the Eraser, copy and paste,
   undo, groups and save treat it as they treat any item, and the plan is still plan format 8. What makes it a device:
     sys    the system it belongs to (a key of SVC_SYS): its run's system while it is on one, otherwise the first it can sit on, or the user's choice
     on     the id of the run it sits on; absent when it is not on a run
     at     how far along that run it is, 0 to 1
     sd     its level: how far its fixing point is below the slab soffit, mm. On a run this is the run's (underside or centre line), brought up to date
            every time the plan is drawn; off a run it is the system's starting level until the user types another
     p      where it was when it was last looked at, [x, y]: this is how a move by hand is told from a move of its run
   devSync() keeps a device with its run and is called before the plan and the 3D view are drawn. It never makes an undo step of its own, so the
   action that moved the run, or changed its level, or deleted it, undoes in one step with what it did to the devices.
     moved by hand (or just placed): it snaps to the nearest run of a system it can sit on within reach, and otherwise is left where it is, off any run
     its run moved or was stretched: it keeps its place along the run        its run was cut (Pass under): it stays where it is, on the piece under it
     its run was deleted: it stays where it was, at the level it had, off any run
   DRAWING ONLY. Nothing here spaces, sizes or counts what a room needs, and nothing checks coverage. The sizes (in 025-services-library.js) and the
   reach below are drawing defaults chosen for this app, not from any code. */
/* at 'under': the device hangs from the run's underside. 'in': it is in the line of the pipe, centred on it and turned along it */
const SVC_DEV={
  dsp:{n:'Sprinkler head',sys:['spb','spm'],at:'under'},
  ddf:{n:'Supply diffuser',sys:['sa'],at:'under'},
  drg:{n:'Return grille',sys:['ra'],at:'under'},
  deg:{n:'Exhaust grille',sys:['ea'],at:'under'},
  dvl:{n:'Valve',sys:['chw','dw','spm','drm','wrm'],at:'in'},
  dco:{n:'Cleanout',sys:['dr'],at:'in'},
  /* a floor trap stands on the floor and drains to a pipe under the slab, which is the floor below's: it sits on no run (owner, 19 Dec 2026: a plain floor item) */
  dft:{n:'Floor trap',sys:['dr'],at:'floor'}};
/* how far from a run's edge a device still snaps onto it when it is placed or moved, mm */
const SVC_DEV_REACH=300;
const devSys=o=>devSysOf(o);
/* (a function, so visible() in an earlier file can call it) */
function devSysOf(o){const K=SVC_DEV[o.shape];return !K?svcSys(o):K.sys.includes(o.sys)?o.sys:K.sys[0]}
/* the nearest point of a run to a point: how far, where, how far along (0 to 1 of its whole length) and which way the run goes there */
function devNear(r,x,y){let best=null,done=0;const tot=svcLen(r)||1;for(let i=0;i<r.pts.length-1;i++){const a=r.pts[i],b=r.pts[i+1],dx=b[0]-a[0],dy=b[1]-a[1],L=Math.hypot(dx,dy);if(L<1)continue;const t=Math.max(0,Math.min(1,((x-a[0])*dx+(y-a[1])*dy)/(L*L))),px=a[0]+dx*t,py=a[1]+dy*t,d=Math.hypot(x-px,y-py);if(!best||d<best.d)best={d,x:px,y:py,at:(done+L*t)/tot,ang:Math.atan2(dy,dx)};done+=L}return best}
function devAt(r,at){const tot=svcLen(r);let want=Math.max(0,Math.min(1,+at||0))*tot;for(let i=0;i<r.pts.length-1;i++){const a=r.pts[i],b=r.pts[i+1],L=Math.hypot(b[0]-a[0],b[1]-a[1]);if(L<1)continue;if(want<=L+1e-6||i===r.pts.length-2){const t=Math.min(1,want/L);return{d:0,x:a[0]+(b[0]-a[0])*t,y:a[1]+(b[1]-a[1])*t,at,ang:Math.atan2(b[1]-a[1],b[0]-a[0])}}want-=L}return null}
function devSync(){let devs=null;for(const o of S.objs)if(isDev(o)){(devs=devs||[]).push(o)}if(!devs)return;const ceil=svcCeil(),sof=svcSoffit(),runs=S.objs.filter(r=>svcRun(r)&&svcHas(r.sys)),r1d=v=>Math.round(v*10)/10;
  devs.forEach(o=>{const K=SVC_DEV[o.shape];if(K.at==='floor'){if(o.sys!=='dr')o.sys='dr';return}const moved=!Array.isArray(o.p)||o.p[0]!==o.x||o.p[1]!==o.y,fits=r=>K.sys.includes(r.sys);let run=o.on?runs.find(r=>r.id===o.on&&fits(r)):null,hit=null;
    if(run){const n=devNear(run,o.x,o.y);if(n&&n.d<=1)hit={run,n}}
    /* on another piece of the same line (its run was cut in three) */if(!hit&&o.on)for(const r of runs){if(r===run||!fits(r))continue;const n=devNear(r,o.x,o.y);if(n&&n.d<=1){hit={run:r,n};break}}
    /* its run moved: the same place along it */if(!hit&&run&&!moved){const n=devAt(run,o.at);if(n)hit={run,n}}
    /* placed or moved by hand: the nearest run it can sit on, within reach, among the runs on show (a run hidden in Layers is not snapped to) */if(!hit&&moved){let bd=Infinity;runs.forEach(r=>{if(!fits(r)||!visible(r))return;const n=devNear(r,o.x,o.y);if(n&&n.d<=Math.max(20,+r.w||0)/2+SVC_DEV_REACH&&n.d<bd){bd=n.d;hit={run:r,n}}})}
    if(hit){/* the level where it sits: a run that falls is lower toward one end */const lv=svcLvAt(hit.run,hit.n.at,ceil);o.on=hit.run.id;o.at=Math.round(hit.n.at*1e5)/1e5;o.x=r1d(hit.n.x);o.y=r1d(hit.n.y);o.sys=hit.run.sys;o.sd=r1d(sof-(K.at==='under'?lv.bot:(lv.bot+lv.top)/2));if(K.at==='in')o.r=Math.round(hit.n.ang*1800/Math.PI)/10}
    else{if(o.on!=null){delete o.on;delete o.at}o.sys=devSys(o);if(!(typeof o.sd==='number'&&isFinite(o.sd))){const T=SVC_SYS[o.sys];o.sd=T.sd+(K.at==='under'?T.h:T.h/2)}}
    o.p=[o.x,o.y]})}
/* where a device is on its floor: its fixing point, and its underside and top, above the floor */
function devLevel(o,sof){sof=sof==null?svcSoffit():sof;const K=SVC_DEV[o.shape],h=Math.max(10,+o.h||50);if(K.at==='floor')return{fix:0,bot:0,top:h,sof};const a=sof-(typeof o.sd==='number'&&isFinite(o.sd)?o.sd:0);return K.at==='under'?{fix:a,bot:a-h,top:a,sof}:{fix:a,bot:a-h/2,top:a+h/2,sof}}
/* ---- plan: a symbol in the system colour, never smaller on screen than can be seen and picked ---- */
function devSVG(o){const K=SVC_DEV[o.shape],col=o.col||SVC_SYS[devSys(o)].col||'#9aa1a8',m=fs(5),hw=Math.max(o.w/2,m),hd=Math.max(o.d/2,m),r=Math.max(hw,hd),sw=`stroke-width="${fs(1.4)}"`,st=`style="stroke:${col}"`,hit=`<circle r="${r+fs(3)}" fill="#000" fill-opacity="0"/>`;
  switch(o.shape){
    /* a sprinkler head: a ring with a dot */case 'dsp':return hit+`<circle class="b dev" r="${r}" ${st} ${sw}/><circle class="dev-f" r="${r*0.35}" style="fill:${col}"/>`;
    /* a supply diffuser: a square with both diagonals */case 'ddf':return hit+`<rect class="b dev" x="${-hw}" y="${-hd}" width="${2*hw}" height="${2*hd}" ${st} ${sw}/><path class="dev-l" ${st} ${sw} d="M${-hw} ${-hd}L${hw} ${hd}M${hw} ${-hd}L${-hw} ${hd}"/>`;
    /* a return grille: a square with one diagonal */case 'drg':return hit+`<rect class="b dev" x="${-hw}" y="${-hd}" width="${2*hw}" height="${2*hd}" ${st} ${sw}/><path class="dev-l" ${st} ${sw} d="M${-hw} ${hd}L${hw} ${-hd}"/>`;
    /* an exhaust grille: a square with louvre lines */case 'deg':return hit+`<rect class="b dev" x="${-hw}" y="${-hd}" width="${2*hw}" height="${2*hd}" ${st} ${sw}/><path class="dev-l" ${st} ${sw} d="M${-hw} ${-hd/3}H${hw}M${-hw} ${hd/3}H${hw}"/>`;
    /* a valve: two triangles point to point, in the line of the pipe */case 'dvl':return hit+`<path class="b dev" ${st} ${sw} d="M${-hw} ${-hd}L${hw} ${hd}V${-hd}L${-hw} ${hd}Z"/>`;
    /* a floor trap: a square with a ring in it */case 'dft':return hit+`<rect class="b dev" x="${-hw}" y="${-hd}" width="${2*hw}" height="${2*hd}" ${st} ${sw}/><circle class="dev-l" r="${Math.min(hw,hd)*0.6}" ${st} ${sw}/>`;
    /* a cleanout: a ring with a square plug */default:return hit+`<circle class="b dev" r="${r}" ${st} ${sw}/><rect class="dev-f" x="${-r*0.4}" y="${-r*0.4}" width="${r*0.8}" height="${r*0.8}" style="fill:${col}"/>`}}
/* the system code beside it, once it is large enough on screen not to crowd its neighbours (the user's label always shows) */
function devLabels(floorOnly){let an='';S.objs.forEach(o=>{if(!isDev(o)||!visible(o)||(floorOnly&&!isDevFloor(o)))return;if(!o.label&&Math.max(o.w,o.d)*V.k<12&&V.k<0.07)return;const txt=esc(o.label||SVC_SYS[devSys(o)].code),run=o.on?byId(o.on):null,T=(x,y,a)=>{an+=`<text class="it-lbl svc-lbl dev-lbl" data-dev="${o.id}" x="${x}" y="${y}" font-size="${fs(9)}" stroke-width="${fs(3)}" text-anchor="${a}" dominant-baseline="central">${txt}</text>`};
    /* on a run: beside the run, clear of the band and of the run's own text along it */if(run&&svcRun(run)){const n=devNear(run,o.x,o.y);let sx=-Math.sin(n.ang),sy=Math.cos(n.ang);if(sy<-1e-6||(Math.abs(sy)<=1e-6&&sx<0)){sx=-sx;sy=-sy}const off=Math.max((+run.w||0)/2,Math.max(o.w,o.d)/2,fs(5))+fs(9),an1=Math.abs(sx)>0.7,al=Math.max(o.w,o.d)/2+fs(9)/* or the other side of it, or past its corners (491-ease-labels.js) */,at=(i,j)=>[o.x+sx*off*i+sy*al*j,o.y+sy*off*i-sx*al*j,an1?(sx*i>0?'start':'end'):'middle'],q=devLblAt([[1,0],[-1,0],[1,1],[-1,1],[1,-1],[-1,-1]].map(v=>at(v[0],v[1])),o.label||SVC_SYS[devSys(o)].code,!!o.label);if(q)T(...q);return}
    const g=(o.r||0)*Math.PI/180,ex=Math.max(Math.abs(Math.cos(g))*o.w/2+Math.abs(Math.sin(g))*o.d/2,fs(5)),q=devLblAt([[o.x+ex+fs(4),o.y,'start'],[o.x-ex-fs(4),o.y,'end'],[o.x,o.y+ex+fs(8),'middle'],[o.x,o.y-ex-fs(8),'middle']],o.label||SVC_SYS[devSys(o)].code,!!o.label);if(q)T(...q)});return an}
/* ---- 3D and Walk: g stands at the device's place on the floor ---- */
function devModel(o,g,K,ceilH,sofH){const{THREE,mat,s,dark}=K,lv=devLevel(o,sofH),w=o.w,d=o.d,h=lv.top-lv.bot,c0=svcPaint(devSys(o),o.col,dark)/* the finish of the run it sits on (462-services-real.js) */,col=mat(svc3DIds.has(o.id)?svcRed(c0):c0,{__hl:0.4}),pale=mat(dark?'#d5d9dd':'#f4f5f6',{__hl:0.4}),dk=mat('#4a5058',{__hl:0.4});
  const add=(geo,m,x,y,z)=>{const me=new THREE.Mesh(geo,m);me.position.set(x*s,y*s,z*s);me.castShadow=true;me.userData.dev=o.shape;g.add(me);return me},box=(x,y,z,m,cy)=>add(new THREE.BoxGeometry(x*s,y*s,z*s),m,0,cy,0),cyl=(r,y,m,cy)=>add(new THREE.CylinderGeometry(r*s,r*s,y*s,20),m,0,cy,0);
  if(easeDev(o,g,K,lv,col,pale,dk))return;/* 492-ease-models.js */
  switch(o.shape){
    case 'dsp':cyl(Math.min(w,d)*0.2,h*0.75,col,lv.top-h*0.375);cyl(Math.min(w,d)/2,h*0.25,dk,lv.bot+h*0.125);break;
    case 'ddf':case 'drg':case 'deg':box(w*0.5,h-20,d*0.5,col,lv.top-(h-20)/2);box(w,20,d,pale,lv.bot+10);break;
    case 'dft':box(w,h,d,dk,h/2);break;
    case 'dvl':{box(w,h*0.4,d,col,lv.fix);cyl(Math.min(w,d)*0.12,h*0.4,dk,lv.fix+h*0.3);cyl(Math.min(w,d)*0.5,h*0.1,dk,lv.top-h*0.05);break}
    default:{const m=cyl(Math.min(w,d)/2,h,col,lv.fix);m.userData.dev=o.shape}}}
/* ---- Details ---- */
function devDetails(o){if(isDevFloor(o))return`<p class="big">${esc(o.name)}</p><p class="muted">DR · Floor trap${o.gid?' · in a group':''}</p><p class="muted" data-devon="floor">It stands on the floor and is counted with the drainage devices. It is not joined to a pipe: the pipe it drains to is under the slab, on the floor below.</p><div class="fld" style="margin-top:8px"><label class="full">Label<input type="text" data-f="label" value="${esc(o.label||'')}" placeholder="DR"></label></div>`;
  const K=SVC_DEV[o.shape],sys=devSys(o),T=SVC_SYS[sys],run=o.on?byId(o.on):null,lv=devLevel(o),bl=v=>{const q=Math.round(lv.sof-v);return q>=0?fmt(q)+' below soffit':fmt(-q)+' above soffit'},r=roomAt(o.x,o.y),c=roomCeil(r),nm=c.kind==='own'?'False ceiling':'Ceiling';
  const cl=c.kind==='open'?`<dt>Ceiling</dt><dd data-devfc="open">none: the room is open to the soffit</dd>`:`<dt>${nm} at ${fmt(c.h)}</dt><dd data-devfc="${lv.bot>=c.h-0.5?'above':lv.top<=c.h+0.5?'below':'across'}">this is ${lv.bot>=c.h-0.5?fmt(lv.bot-c.h)+' above it':lv.top<=c.h+0.5?fmt(c.h-lv.top)+' below it':`across it: underside ${fmt(c.h-lv.bot)} below, top ${fmt(lv.top-c.h)} above`}</dd>`;
  return`<p class="big">${esc(o.name)}</p><p class="muted">${T.code} · ${esc(K.n)}${o.gid?' · in a group':''}</p>
    <p class="muted" data-devon="${run?'on':'off'}">${run?`On ${esc(svcRunName(run))}. It takes the run's level and moves with it; move it off the run to free it.`:`Not on a run. Move it onto a ${K.sys.map(k=>SVC_SYS[k].n.toLowerCase()).join(' or ')} and it takes that run's level.`}</p>
    <div class="fld" style="margin-top:8px">${run||K.sys.length<2?'':`<label class="full">System<select data-f="sys">${K.sys.map(k=>`<option value="${k}"${k===sys?' selected':''}>${SVC_SYS[k].n} (${SVC_SYS[k].code})</option>`).join('')}</select></label>`}
    ${run?'':`<label>Fixing point below soffit (mm)<input type="number" data-f="sd" value="${r1(o.sd||0)}" step="25" min="0"></label><span></span>`}
    <label class="full">Label<input type="text" data-f="label" value="${esc(o.label||'')}" placeholder="${T.code}"></label></div>
    <div class="sec">Level</div><dl class="kv" data-devlv><dt>Top</dt><dd>${bl(lv.top)} · ${fmt(lv.top)} above floor</dd><dt>Underside</dt><dd>${bl(lv.bot)} · ${fmt(lv.bot)} above floor</dd>${cl}</dl>
    <p class="muted" style="margin-top:8px">Drawing only: nothing here spaces devices or checks what a room needs. Shown on the Services layer.</p>`}
function devField(o,f,v){const n=num(v,NaN),K=SVC_DEV[o.shape];
  switch(f){
    case 'sys':if(o.on||!K.sys.includes(v)||v===o.sys)return 0;o.sys=v;{const T=SVC_SYS[v];o.sd=T.sd+(K.at==='under'?T.h:T.h/2)}return 2;
    case 'sd':if(o.on||!(n>=0))return 0;o.sd=n;return 1;
    case 'label':o.label=String(v||'').slice(0,60);return 1}
  return 0}
/* ---- schedule: devices counted by type and system, inside the Services part ---- */
function devSched(){const g=new Map();S.objs.forEach(o=>{if(!isDev(o))return;const sys=devSys(o),k=o.shape+'|'+sys+'|'+(o.label||o.name);if(!g.has(k))g.set(k,{shape:o.shape,type:SVC_DEV[o.shape].n,name:o.label||o.name,sys,code:SVC_SYS[sys].code,system:SVC_SYS[sys].n,qty:0,on:0});const e=g.get(k);e.qty++;if(o.on||isDevFloor(o))e.on++});
  const od=Object.keys(SVC_DEV),os=Object.keys(SVC_SYS);return[...g.values()].sort((a,b)=>od.indexOf(a.shape)-od.indexOf(b.shape)||os.indexOf(a.sys)-os.indexOf(b.sys)||a.name.localeCompare(b.name))}
function devSchedHTML(L,head){if(!L||!L.length)return'';return`${head?'<div class="sec">Services</div>':''}<table class="sch" data-devsch><thead><tr><th>Devices</th><th style="text-align:right">Qty</th></tr></thead><tbody>${L.map(c=>`<tr><td>${esc(c.name)}<br><span class="muted" style="font-size:11px">${c.code} · ${esc(c.system)}${c.on<c.qty?` · ${c.qty-c.on} not on a run`:''}</span></td><td class="n">${c.qty}</td></tr>`).join('')}</tbody><tfoot><tr><td><b>Total</b></td><td class="n"><b>${L.reduce((a,c)=>a+c.qty,0)}</b></td></tr></tfoot></table>`}
function devSchedCSV(L,rows,head){if(!L||!L.length)return;if(head)rows.push([],['Services']);rows.push([],['Devices'],['Device','Type','System','Code','Qty','On a run']);L.forEach(c=>rows.push([c.name,c.type,c.system,c.code,c.qty,c.on]))}
/* plan styles for device symbols (kept out of the first page) */
{const st=document.createElement('style');st.id='dev-style';st.textContent='.it .dev{fill:var(--paper);fill-opacity:.85}.it .dev-l{fill:none;pointer-events:none}.it .dev-f{pointer-events:none}';document.head.appendChild(st)}
