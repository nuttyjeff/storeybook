/* ================= a room's name on the plan stays inside its room ================= */
/* 23 Dec 2026: every name was one line at one size, with no look at the room, so in narrow rooms names ran over the walls and over each other ("Cafe lounPantry and
   dining"). Now a name is drawn as large as it goes in its room: on one line, a little smaller, then on two or three lines; what still does not fit is cut at a word with
   "…" (the whole name is in Details and Schedule). The area under it is left out when there is no room for it. All sizes here are screen pixels.
     roomTxtFit(o, c) -> {lines, size, lh, area, top, next, w, h} : top is the block's top and next the baseline of a further line, both from c; null when nothing fits */
const ROOM_TXT=[[1,13],[1,12],[1,11],[2,13],[2,12],[2,11],[3,12],[3,11],[1,10],[2,10],[3,10]],ROOM_TXT_CUT=[[1,12],[2,11],[3,10]];
var roomTxtW=new Map(),roomTxtCv=null,roomTxtF='';
/* the width of a text at 13 px, in the app's own font */
function roomTxtPx(t,bold){const f=(bold?'600 ':'')+'13px '+(roomTxtF||(roomTxtF=getComputedStyle(document.documentElement).getPropertyValue('--f-ui').trim()||'sans-serif')),k=f+'|'+t;let w=roomTxtW.get(k);if(w==null){roomTxtCv=roomTxtCv||document.createElement('canvas').getContext('2d');roomTxtCv.font=f;w=roomTxtCv.measureText(t).width;if(roomTxtW.size>4000)roomTxtW.clear();roomTxtW.set(k,w)}return w}
/* how far the room goes from x, y to the nearer side, along x (or along y) */
function roomReach(p,x,y,up){let a=-Infinity,b=Infinity;const U=up?1:0,W=up?0:1,u=up?y:x,v=up?x:y;for(let i=0;i<p.length;i++){const s=p[i],e=p[(i+1)%p.length];if((s[W]>v)===(e[W]>v))continue;const q=s[U]+(v-s[W])*(e[U]-s[U])/(e[W]-s[W]);if(q<=u)a=Math.max(a,q);else b=Math.min(b,q)}return a===-Infinity||b===Infinity?0:Math.min(u-a,b-u)}
/* the words on n lines, the widest as narrow as can be */
function roomWrap(W,n){if(n===1||W.length<2)return n===1?[W.join(' ')]:null;if(W.length<n)return null;let best=null,bw=Infinity;const go=(i,left,L)=>{if(left===1){const A=L.concat(W.slice(i).join(' ')),m=Math.max(...A.map(t=>roomTxtPx(t,true)));if(m<bw){bw=m;best=A}return}for(let j=i+1;j<=W.length-left+1;j++)go(j,left-1,L.concat(W.slice(i,j).join(' ')))};go(0,n,[]);return best}
function roomTxtFit(o,c){const k=V.k,b=bboxPts(o.pts);const pw=(b.x1-b.x0)*k,ph=(b.y1-b.y0)*k,tiny=!(pw>70&&ph>36);/* a small room on the screen shows its name when the whole of it fits, and no area */if(pw<36||ph<16)return null;const nl=LY('labels'),na=LY('areas')&&!tiny;if(!nl&&!na)return null;
  const at=roomTxtPx((Math.abs(polyArea(o.pts))/1e6).toFixed(1)+' m²')*11/13,memo=new Map(),half=dy=>{const q=Math.round(dy);if(!memo.has(q))memo.set(q,roomReach(o.pts,c[0],c[1]+q/k)*k-3);return memo.get(q)},high=roomReach(o.pts,c[0],c[1],true)*k-2;
  const put=(L,sz,area)=>{const lh=sz*1.16,H=L.length*lh+(area?13.5:0),top=-H/2;if(H/2>high)return null;let w=0;for(let i=0;i<L.length;i++){const x=roomTxtPx(L[i],true)*sz/13/2;if(x>Math.min(half(top+i*lh+1),half(top+(i+1)*lh-1)))return null;w=Math.max(w,x)}
    if(area){if(at/2>Math.min(half(top+L.length*lh+1),half(top+H-1)))return null;w=Math.max(w,at/2)}return{lines:L,size:sz,lh,area,top,next:top+H+11.5,w,h:H}};
  if(!nl)return put([],13,true);const W=String(plantTag(o.name)||o.name||'Room').trim().split(/\s+/).slice(0,9),A=na?[true,false]:[false];
  for(const[n,z]of ROOM_TXT){const L=roomWrap(W,n);if(L)for(const a of A){const r=put(L,z,a);if(r)return r}}
  if(tiny)return null;
  for(let m=W.length-1;m>0;m--){const X=W.slice(0,m);while(X.length>1&&/^(and|&|or|of|the|for)$/i.test(X[X.length-1]))X.pop();X[X.length-1]+='…';for(const[n,z]of ROOM_TXT_CUT){const L=roomWrap(X,n);if(L)for(const a of A){const r=put(L,z,a);if(r)return r}}}
  for(let m=W[0].length-1;m>2;m--)for(const a of A){const r=put([W[0].slice(0,m)+'…'],10,a);if(r)return r}
  return na?put([],13,true):null}
/* the name and the area, as drawn. A stacked name keeps its spaces for anything that reads the text */
function roomTxtSVG(o,c,f){let s='';const y=dy=>c[1]+dy/V.k,on=roomLblOn.has(o.id)?' on-svc':'';if(f.lines.length)s+=`<text class="room-lbl${on}" x="${c[0]}" y="${y(f.top+f.size*.885)}" font-size="${fs(f.size)}" text-anchor="middle">${f.lines.length===1?esc(f.lines[0]):f.lines.map((t,i)=>`<tspan x="${c[0]}" y="${y(f.top+i*f.lh+f.size*.885)}">${esc(t)}</tspan>`).join('<tspan font-size="0"> </tspan>')}</text>`;
  if(f.area)s+=`<text class="room-area${on}" x="${c[0]}" y="${y(f.top+f.lines.length*f.lh+11.5)}" font-size="${fs(11)}" text-anchor="middle">${(Math.abs(polyArea(o.pts))/1e6).toFixed(1)} m²</text>`;return s}
/* rooms whose text found no clear place: it stands on a duct or a pipe, so it gets a fuller backing of the paper's colour */
var roomLblOn=new Set();
{const st=document.createElement('style');st.textContent='.room-lbl.on-svc,.room-area.on-svc{stroke-width:.5em;stroke-opacity:.94}';document.head.appendChild(st)}
