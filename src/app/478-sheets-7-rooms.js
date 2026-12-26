/* ================= drawing sheets, stage 2: room numbers, finishes, and marks that can be read =================
   - Every room has a number: the floor's own number and then the room's, in reading order (101, 102 on L1, 201 on L2, B101 in the basement). It is worked out, so it moves when a room is added;
     a person fixes one by typing it (o.rno, in Details or beside the sheet). A room on a layout that floors share is typed once: "05" is 205 on L2 and 305 on L3.
   - Finishes: floor, walls, ceiling and skirting of each room, typed by a person (o.fs = {f,w,c,s}). What nobody typed shows a STARTING VALUE of this app with a star. It is no rule, no
     product and no price, and it is never written into the plan.
   - Names, numbers and door and window marks on a sheet are placed clear of each other and never smaller than SH_MIN on the print. */
const SH_MIN=1.8,shZ=(z,k)=>Math.max(SH_MIN,z*k);
/* ---- room numbers ---- */
const rnRooms=objs=>(objs||[]).filter(o=>o.t==='room'&&o.pts&&o.pts.length>2&&!o.court),rnPre=n=>{const m=/^L(\d+)$/.exec(n);return m?m[1]:n},rnTxt=t=>String(t==null?'':t).replace(/[\u0000-\u001f\u007f<>"'`\\]/g,' ').replace(/\s+/g,' ').trim().slice(0,12);
/* left to right along each band of rooms, the bands from the top of the plan down */
function rnOrder(R){const L=R.map(o=>{const c=shInside(o.pts);return{o,x:c[0],y:c[1]}}).sort((a,b)=>a.y-b.y||a.x-b.x),out=[];while(L.length){const y=L[0].y,band=[];for(let i=0;i<L.length&&L[i].y<=y+2500;)band.push(L.splice(i,1)[0]);band.sort((a,b)=>a.x-b.x);out.push(...band.map(q=>q.o))}return out}
/* the numbers of one floor: Map of room to number. shared: other floors have this layout too */
function rnFloor(name,objs,shared){const R=rnRooms(objs),pad=R.length>99?3:2,pre=rnPre(name),used=new Set(),out=new Map();R.forEach(o=>{const t=rnTxt(o.rno);if(!t)return;const n=/^\d{1,3}$/.test(t)&&t.length<=pad?pre+t.padStart(pad,'0'):shared?name+'-'+t:t;out.set(o,n);used.add(n)});
  let i=0;rnOrder(R.filter(o=>!out.has(o))).forEach(o=>{let n;do n=pre+String(++i).padStart(pad,'0');while(used.has(n));out.set(o,n)});return out}
const rnShared=(b,l)=>!l.unique&&b.levels.filter(q=>!q.unique).length>1;
/* of a set (m from shModel), and of the floor on screen */
function rnOf(m,f){m.rn=m.rn||new Map();if(!m.rn.has(f.id))m.rn.set(f.id,rnFloor(f.name,f.objs,rnShared(m.b,f.l)));return m.rn.get(f.id)}
function rnNow(o){ensureBld(S);const l=bldLevel(S);return rnFloor(levelNames(S.bld)[l.id],S.objs,rnShared(S.bld,l)).get(o)||''}
/* a number typed for a room on a floor: '' takes it off. Gives why not, or '' when it is set */
function rnPut(o,t,name,objs,shared){t=rnTxt(t);if(!t){delete o.rno;return''}const pre=rnPre(name);if(new RegExp('^'+pre.replace(/[^A-Za-z0-9]/g,'')+'\\d{2,3}$').test(t))t=t.slice(pre.length);else if(shared&&t.startsWith(name+'-'))t=t.slice(name.length+1);
  const was=o.rno;o.rno=t;const n=rnFloor(name,objs,shared),me=n.get(o),dup=[...n].find(([q,v])=>q!==o&&q.rno&&v===me);if(dup){if(was===undefined)delete o.rno;else o.rno=was;return`${me} is already the number of ${dup[0].name||'another room'}`}return''}
/* the floors that begin the same as the first of them: said once on a sheet that several share */
const rnNote=fs2=>fs2.length>1?`Room numbers are those of ${fs2[0].name}. On the other floors they begin with that floor's own number.`:'';
/* ---- finishes ---- */
const FS_PART=[['f','Floor'],['w','Walls'],['c','Ceiling'],['s','Skirting']];
/* STARTING VALUES of this app by the kind of room its name says: one place, to be changed here */
const FS_START=[[/toilet|washroom|\bwcs?\b|shower|bath|ablution/i,['Tiles','Tiles','Painted board','Tiles']],[/\blifts?\b(?! lobby)|shaft|riser/i,['No finish','No finish','No finish','None']],[/stair/i,['Cement screed','Paint','Paint','Cement screed']],
  [/server|data|comms|\bmdf\b|\bidf\b/i,['Vinyl, anti-static','Paint','Mineral fibre tiles','Vinyl']],[/plant|m&e|\bahu\b|pump|tank|switch|electrical|generator|store|storage|refuse|bin |car ?park|loading/i,['Concrete, sealed','Paint','Paint','None']],
  [/pantry|kitchen|cookhouse|canteen/i,['Tiles','Paint, tiles above the counter','Painted board','Tiles']],[/lobby|reception|corridor|entrance|waiting|passage/i,['Tiles','Paint','Painted board','Tiles']],[/terrace|garden|balcony|roof|deck/i,['Tiles, outdoor','Paint','Paint','None']],
  [/office|meeting|conference|board ?room|discussion|director|manager|training|class|quiet|focus|library|huddle|desk/i,['Carpet tiles','Paint','Mineral fibre tiles','Timber, painted']],[/.*/,['Vinyl','Paint','Painted board','Vinyl']]];
const fsTxt=t=>String(t==null?'':t).replace(/[\u0000-\u001f\u007f<>`\\]/g,' ').replace(/\s+/g,' ').trim().slice(0,60);
function fsClean(n){const v=n.fs;delete n.fs;if(v&&typeof v==='object'&&!Array.isArray(v)){const q={};FS_PART.forEach(([k])=>{if(Object.prototype.hasOwnProperty.call(v,k)&&typeof v[k]==='string'){const t=fsTxt(v[k]);if(t)q[k]=t}});if(Object.keys(q).length)n.fs=q}if(n.rno!==undefined){const t=typeof n.rno==='string'||typeof n.rno==='number'?rnTxt(n.rno):'';if(t)n.rno=t;else delete n.rno}}
/* what a room has: {v words, own: a person said so}. S.objs is the room's floor, for its ceiling */
function fsOf(o,k){const t=o.fs&&o.fs[k];if(t)return{v:t,own:true};if(k==='f'&&finOk(o.fin))return{v:FIN_KINDS.find(q=>q[0]===o.fin)[1],own:true};
  if(o.nowall&&(k==='w'||k==='s'))return{v:'-',own:true};/* a zone with no walls of its own */const i=FS_PART.findIndex(q=>q[0]===k);let v=FS_START.find(q=>q[0].test(o.name||''))[1][i];
  if(k==='c'&&v!=='No finish'&&roomCeil(o).kind==='open')v='Slab soffit, painted';if(k==='f'&&+o.raise>0&&v!=='No finish')v='Raised floor panels, '+v.toLowerCase();return{v,own:false}}
const fsStars=t=>t.own?t.v:t.v+' *';
/* floors with the same rooms, numbers and finishes share their rows */
function fsGroups(m){const g=new Map();m.fl.forEach(f=>{const s=shSig(m,f,'arch')+'|'+JSON.stringify(rnRooms(f.objs).map(o=>[o.fs||0,o.fin||0,o.raise||0,o.fc===undefined?'':o.fc])),q=g.get(s);if(q)q.push(f);else g.set(s,[f])});return[...g.values()]}
/* A-605. The rows for shTabData (478-sheets-5-tables.js) */
function fsSheetTab(m,tab,notes){let any=false,many=false;fsGroups(m).forEach(fs2=>{const f=fs2[0];if(fs2.length>1)many=true;shOn(f.l,()=>{const n=rnOf(m,f);tab(shSpan(fs2),[['No.',0.8],['Room',1.8],['Floor',1.8],['Walls',1.8],['Ceiling',1.8],['Skirting',1.5]],[...n].sort((a,b)=>a[1].localeCompare(b[1],undefined,{numeric:true})).map(([o,no])=>[no,o.name||'Room'].concat(FS_PART.map(([k])=>{const v=fsOf(o,k);if(!v.own)any=true;return fsStars(v)}))))})});
  if(any)notes.push('* A starting value of this app from the kind of room, not chosen by anyone. It is not a rule, a product or a price. Select the room and type the finish in Details, or type it beside this sheet.');if(many)notes.push('Where floors share these rows, room numbers are those of the first of them.')}
/* ---- which rooms a door or a window is between, for the door and window schedule ---- */
function rnSides(o,R){const g=(o.r||0)*Math.PI/180,n=[-Math.sin(g),Math.cos(g)],at=k=>{const x=o.x+n[0]*k,y=o.y+n[1]*k;let best=null,a=1e18;R.forEach(([r,,A])=>{if(A<a&&pointInPoly(x,y,r.pts)){a=A;best=r}});return best},d=(+o.d||100)/2+220;return[at(d),at(-d)]}
function rnWhere(m,tab){fsGroups(m).forEach(fs2=>{const f=fs2[0],num=rnOf(m,f),R=[...num].map(([r,n])=>[r,n,Math.abs(polyArea(r.pts))]),by=new Map();f.objs.filter(isOpening).forEach(o=>{const s=rnSides(o,R).map(r=>r?num.get(r):''),k=m.markOf(o);let t;if(isWin(o))t=s.find(Boolean)||'outside';else{const L=s.filter(Boolean).sort((a,b)=>a.localeCompare(b,undefined,{numeric:true}));t=L.length===2?L.join(' / '):L.length?L[0]+' / outside':'outside'}const e=by.get(k)||new Map();e.set(t,(e.get(t)||0)+1);by.set(k,e)});
    const rows=[];[...by].sort((a,b)=>a[0].localeCompare(b[0],undefined,{numeric:true})).forEach(([k,e])=>{const L=[...e].sort((a,b)=>a[0].localeCompare(b[0],undefined,{numeric:true})).map(([t,n])=>n>1?`${t} (${n})`:t);/* a cell holds three lines: a long list takes more rows */for(let i=0;i<L.length;i+=8)rows.push([i?'':k,L.slice(i,i+8).join(', ')])});
    tab('Where they are, '+shSpan(fs2),[['Mark',0.7],['Room numbers: a door by the rooms on its two sides, a window by its room',9]],rows)})}
/* ---- placing words clear of each other. T: boxes taken, paper mm ---- */
const shHit=(T,b)=>T.some(q=>q.x0<b.x1&&q.x1>b.x0&&q.y0<b.y1&&q.y1>b.y0),shBoxAt=(x,y,w,h,p)=>({x0:x-w/2-(p||0),x1:x+w/2+(p||0),y0:y-h/2-(p||0),y1:y+h/2+(p||0)});
/* the boxes of words a drawing already has */
function shTaken(ops){return ops.filter(o=>o.k==='t').map(o=>{const w=shW(o.t,o.sz,o.b),x0=o.a==='middle'?-w/2:o.a==='end'?-w:0,g=o.r*Math.PI/180,c=Math.cos(g),n=Math.sin(g),P=[[x0,-0.76*o.sz],[x0+w,-0.76*o.sz],[x0+w,0.14*o.sz],[x0,0.14*o.sz]].map(p=>[o.x+c*p[0]-n*p[1],o.y+n*p[0]+c*p[1]]),X=P.map(p=>p[0]),Y=P.map(p=>p[1]);return{x0:Math.min(...X),x1:Math.max(...X),y0:Math.min(...Y),y1:Math.max(...Y)}})}
/* a name in two lines, cut at the space nearest its middle */
function shHalf(t){const s=[...t].map((c,i)=>c===' '?i:-1).filter(i=>i>0).sort((a,b)=>Math.abs(a-t.length/2)-Math.abs(b-t.length/2))[0];return s?[t.slice(0,s),t.slice(s+1)]:[t]}
/* room names, numbers and a line more, as large as z and no smaller than SH_MIN: the name in one line, then in two, then the number alone. Gives the boxes it took.
   o: {num: Map room to number, area, more(r), c colour, T: boxes to keep clear of} */
function shRooms(V2,z,o){o=o||{};z=Math.max(z,SH_MIN);const T=o.T||[],num=o.num||V2.num||null,C=V2.C,alone=[];
  rnRooms(S.objs).map(r=>({r,A:Math.abs(polyArea(r.pts))/1e6})).sort((a,b)=>a.A-b.A).forEach(({r,A})=>{const P=r.pts.map(V2.Q),b=bboxPts(P),nm=shWords(r.name||'Room'),no=num&&num.get(r)||'',two=shHalf(nm),N={t:no,k:1,b:true,no:true},ar=o.area?{t:A.toFixed(1)+' m²',k:0.88}:null,mo=o.more&&o.more(r)?{t:o.more(r),k:0.88}:null,one=[{t:nm,k:1,b:true}],dbl=two.map(t=>({t,k:1,b:true}));
    const G=[];[one,dbl].forEach(q=>G.push(q.concat(no?[N]:[],ar||[],mo||[])));[one,dbl].forEach(q=>G.push(q.concat(no?[N]:[],mo||[])));if(no)G.push(one.concat(N),dbl.concat(N));else G.push(one,dbl);if(no)G.push([N]);
    const size=(L,sz)=>{const w=Math.max(...L.map(q=>shW(q.t,sz*q.k,q.b)+(q.no?sz*0.9:0))),h=L.reduce((a,q)=>a+(q.no?1.75:1.3)*sz*q.k,0);return[w,h]},c0=shAp(V2.M,...shInside(r.pts)),pip=(x,y)=>pointInPoly(x,y,P);
    /* a place in the room where the whole of it is clear of the walls and of other words, nearest the middle */
    const place=(w,h,strict)=>{const L=[c0];for(let i=1;i<10;i++)for(let j=1;j<10;j++)L.push([b.x0+(b.x1-b.x0)*i/10,b.y0+(b.y1-b.y0)*j/10]);L.sort((p,q)=>Math.hypot(p[0]-c0[0],p[1]-c0[1])-Math.hypot(q[0]-c0[0],q[1]-c0[1]));return L.find(([x,y])=>{const q=shBoxAt(x,y,w,h,0.35);if(shHit(T,q))return false;if(!strict)return true;const g=shBoxAt(x,y,w,h,0.7);for(let i=0;i<=4;i++)if(!pip(g.x0+(g.x1-g.x0)*i/4,g.y0)||!pip(g.x0+(g.x1-g.x0)*i/4,g.y1))return false;return pip(g.x0,y)&&pip(g.x1,y)})};
    const put=(L,sz,p,turn)=>{const[w,h]=size(L,sz),B=turn?shBoxAt(p[0],p[1],h,w,0.2):shBoxAt(p[0],p[1],w,h,0.2);T.push(B);let k=-h/2;L.forEach(q=>{const lh=(q.no?1.75:1.3)*sz*q.k,m=k+lh/2;k+=lh;const x=p[0]+(turn?m:0),y=p[1]+(turn?0:m);if(q.no){const nw=shW(q.t,sz,true)+sz*0.7,nh=sz*1.4;if(turn)shRect(C,x-nh/2,y-nw/2,nh,nw,{f:'#ffffff',s:o.c||SH_INK,w:0.15});else shRect(C,x-nw/2,y-nh/2,nw,nh,{f:'#ffffff',s:o.c||SH_INK,w:0.15})}shT(C,x,y,q.t,sz*q.k,{a:'middle',v:'c',b:q.b,r:turn?-90:0,c:o.c||SH_INK,h:!q.no})})};
    for(const L of G){for(const sz of z>SH_MIN*1.25?[z,Math.max(SH_MIN,z*0.85),SH_MIN]:[z,SH_MIN]){const kmin=Math.min(...L.map(q=>q.k));if(sz*kmin<SH_MIN*0.999)L.forEach(q=>{if(q.k<1)q.k=1});const[w,h]=size(L,sz);for(const turn of[false,true]){const W=turn?h:w,H=turn?w:h;if(W>b.x1-b.x0-1||H>b.y1-b.y0-1)continue;const p=place(W,H,true);if(p){put(L,sz,p,turn);if(L.length===1&&L[0].no)alone.push(r);return}}}}
    /* a room too small for any of it: its number over the walls, or, where rooms have none, its name as it was before 26 Dec 2026 */
    if(no){const[w,h]=size([N],SH_MIN),p=place(w,h,false);if(p){put([N],SH_MIN,p,false);alone.push(r)}return}const w=b.x1-b.x0-1.5,h=b.y1-b.y0-1.5,sz=Math.min(z,w/shW(nm,1,true),h/1.35);if(sz<1.1)return;const q=shBoxAt(c0[0],c0[1],shW(nm,sz,true),sz*1.2);if(!shHit(T,q)){T.push(q);shT(C,c0[0],c0[1],nm,sz,{a:'middle',v:'c',b:true,c:o.c||SH_INK,h:true})}});
  T.alone=alone.length;return T}
/* the marks of doors and windows beside them, clear of the words in T. A window in a row of the same ones may go without where there is no room: how many did is given back */
function shTags(V2,m,T,sz){const C=V2.C,L=S.objs.filter(isOpening),miss=[];L.slice().sort((a,b)=>(isWin(a)?1:0)-(isWin(b)?1:0)).forEach(o=>{const t=m.markOf(o);if(!t)return;const g=(o.r||0)*Math.PI/180,n=[Math.sin(g),-Math.cos(g)],u=[Math.cos(g),Math.sin(g)],w=shW(t,sz)+0.5,h=sz*1.05,wt=Math.max(+o.d||0,+P.wall||150)/2,p=V2.Q([o.x,o.y]),gap=wt*V2.k+Math.abs(n[0])*w/2+Math.abs(n[1])*h/2+0.35;
    for(const s of[0,0.3,-0.3,0.6,-0.6,1,-1])for(const f of[1,-1])for(const e of[0,sz*0.8]){const x=p[0]+n[0]*f*(gap+e)+u[0]*s*o.w*V2.k/2,y=p[1]+n[1]*f*(gap+e)+u[1]*s*o.w*V2.k/2,b=shBoxAt(x,y,w,h);if(shHit(T,b))continue;T.push(b);shT(C,x,y,t,sz,{a:'middle',v:'c',c:SH_MUTE,h:true});return}miss.push(o)});return miss}
/* names, numbers and marks of a floor plan. Gives what the notes have to say */
function shPlanWords(V2,m,f,area,cfg){const C2=shNew(V2.C.w,V2.C.h),T=[];try{shMarks(Object.assign({},V2,{C:C2}),m,cfg)}catch(e){}T.push(...shTaken(C2.ops));C2.ops.forEach(o=>{if(o.k!=='p'||!o.f)return;const X=[],Y=[];o.d.filter(v=>typeof v==='number').forEach((v,i)=>(i%2?Y:X).push(v));T.push({x0:Math.min(...X),x1:Math.max(...X),y0:Math.min(...Y),y1:Math.max(...Y)})});
  shRooms(V2,V2.z,{area,T});const out=[],any=S.objs.some(isOpening);if(T.alone)out.push('A room too small for its name has its number only: the name is in the room schedule.');if(any&&V2.scale<=300){const n=shTags(V2,m,T,Math.max(V2.z*0.72,SH_MIN)).length;if(n)out.push(`${n} door or window mark${n>1?'s are':' is'} left off where there is no room for ${n>1?'them':'it'}. Every one is counted in the schedule.`)}else if(any)out.push(`Door and window marks cannot be read at 1:${V2.scale} and are left off. Choose 1:300 or larger to have them.`);return out}
