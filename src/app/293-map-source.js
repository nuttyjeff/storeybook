/* ================= the map: where its pictures come from, and how it is measured (owner, 22 Dec 2026) =================
   "Draw a small plot on a map and build a building inside it." This file knows the map's pictures (tiles) and its scale; 294 is the map window, 295 the
   building laid out in the plot, 296 the map under the plan.
   THE SOURCE is one row of MAP_SOURCES, so another map can take its place (docs/proposals/plot.md: OneMap once the owner registers).
   OpenStreetMap's tile usage policy, read 22 Dec 2026 (operations.osmfoundation.org/policies/tiles), and how it is kept:
     the exact address below; the credit always on show, linked to its licence page (296); the page's address sent with each request (Referer: the browser does it, and a page
     opened from disk has none, so the map is off there: mapWhyNot); the browser's own cache used, never bypassed; no bulk or advance download: only tiles inside the view are asked for;
     no offline use: a saved plan keeps WHERE the map is, never the picture (mapClean, mapSeal), and asks for the same tiles again when the user presses Show the map.
   PRIVACY: nothing is asked for until the user has opened the map, or pressed Show the map, beside the line that says what is sent (tell, below). No location permission. */
const MAP_SOURCES={osm:{name:'OpenStreetMap',url:'https://tile.openstreetmap.org/{z}/{x}/{y}.png',size:256,min:3,max:19,credit:'© OpenStreetMap contributors',link:'https://www.openstreetmap.org/copyright',fix:'https://www.openstreetmap.org/fixthemap',referer:true,
  tell:'The part of the map you look at is sent to OpenStreetMap, which draws it.'}};
const MAP={src:'osm',on:false,cache:new Map(),asked:0};
const mapSrc=k=>MAP_SOURCES[Object.prototype.hasOwnProperty.call(MAP_SOURCES,k)?k:MAP.src];
const mapWhyNot=k=>mapSrc(k).referer&&!/^https?:$/.test(location.protocol)?`The map works on the StoreyBook website only: ${mapSrc(k).name} must be told which site is asking, and a page opened from a file cannot say. Load a picture of a map instead (Underlay tab, Site plan).`:'';
/* ---- where a point is ---- the tiles are drawn in the web map projection: world pixels at zoom z, 0,0 the north-west corner */
const mapPx=(lat,lon,z)=>{const n=256*Math.pow(2,z),s=Math.sin(lat*Math.PI/180);return[(lon+180)/360*n,(0.5-Math.log((1+s)/(1-s))/(4*Math.PI))*n]};
const mapLL=(x,y,z)=>{const n=256*Math.pow(2,z);return[Math.atan(Math.sinh(Math.PI*(1-2*y/n)))*180/Math.PI,x/n*360-180]};
/* mm on the ground for one degree of latitude and of longitude at a latitude, on the WGS84 ellipsoid. The web map is drawn as if the earth were a ball: used alone it makes a plot
   in Singapore 0.67% too long north to south, so the two directions are measured apart */
const mapDeg=lat=>{const a=6378137000,e2=0.00669437999014,s=Math.sin(lat*Math.PI/180),w=1-e2*s*s,r=Math.PI/180;return{ky:a*(1-e2)/Math.pow(w,1.5)*r,kx:a/Math.sqrt(w)*Math.cos(lat*Math.PI/180)*r}};
/* a list of [lat,lon] in mm on the plan, x east and y south, measured from the point o */
const mapMM=(pts,o)=>{const k=mapDeg(o[0]);return pts.map(p=>[(p[1]-o[1])*k.kx,(o[0]-p[0])*k.ky])};
/* ---- tiles ---- one Image a tile, kept while the page is open so that going back asks for nothing again */
function mapTile(k,z,x,y){const M=mapSrc(k),n=1<<z;if(z<M.min||z>M.max||y<0||y>=n)return null;x=((x%n)+n)%n;const id=[k,z,x,y].join('/');let t=MAP.cache.get(id);if(t&&!t.bad)return t;
  const im=new Image();t={im,ok:false,bad:false};t.ready=new Promise(res=>{im.onload=()=>{t.ok=true;res(true)};im.onerror=()=>{t.bad=true;res(false)}});im.crossOrigin='anonymous';im.referrerPolicy='strict-origin-when-cross-origin';im.decoding='async';im.draggable=false;im.alt='';im.src=M.url.replace('{z}',z).replace('{x}',x).replace('{y}',y);MAP.asked++;
  MAP.cache.set(id,t);if(MAP.cache.size>500)MAP.cache.delete(MAP.cache.keys().next().value);return t}
/* the tiles a box of world pixels at zoom z touches */
function mapTilesIn(z,x0,y0,x1,y1){const out=[];for(let y=Math.floor(y0/256);y<=Math.floor((y1-1e-6)/256);y++)for(let x=Math.floor(x0/256);x<=Math.floor((x1-1e-6)/256);x++)out.push([x,y]);return out}
/* the ground picture's place, as it is kept in the plan: {s: the source, z, x, y: the picture's north-west corner in world pixels at zoom z, w, h: its size in them}. Anything else is not a map */
const MAP_PIC_MAX=2560;
function mapClean(m){if(!m||typeof m!=='object'||Array.isArray(m)||!Object.prototype.hasOwnProperty.call(MAP_SOURCES,String(m.s)))return null;const o={s:String(m.s)},M=MAP_SOURCES[o.s];for(const k of ['z','x','y','w','h']){if(typeof m[k]!=='number'||!isFinite(m[k]))return null;o[k]=Math.round(m[k])}
  const n=256*Math.pow(2,o.z);return o.z<M.min||o.z>M.max||o.w<64||o.h<64||o.w>MAP_PIC_MAX||o.h>MAP_PIC_MAX||o.x<0||o.y<0||o.x+o.w>n||o.y+o.h>n?null:o}
/* the picture's size on the ground: mpp the plan's mm for one of its pixels, W and H its pixels once the north-south direction is put right */
function mapSize(m){const a=mapLL(m.x,m.y,m.z),b=mapLL(m.x+m.w,m.y+m.h,m.z),k=mapDeg((a[0]+b[0])/2),w=(b[1]-a[1])*k.kx,h=(a[0]-b[0])*k.ky;return{nw:a,mid:[(a[0]+b[0])/2,(a[1]+b[1])/2],mpp:w/m.w,W:m.w,H:h/(w/m.w)}}
/* the picture itself, put together from the tiles in view. It lives in this page's memory only. Rejects when a tile does not come */
async function mapPicture(m){const L=mapTilesIn(m.z,m.x,m.y,m.x+m.w,m.y+m.h),T=L.map(q=>mapTile(m.s,m.z,q[0],q[1])),ok=await Promise.all(T.map(t=>t?t.ready:false)),miss=ok.filter(v=>!v).length;if(miss)throw new Error(miss===ok.length?`${mapSrc(m.s).name} did not answer. Check the connection and try again`:`${miss} piece${miss>1?'s':''} of the map did not arrive. Try again`);
  const z=mapSize(m),cv=document.createElement('canvas');cv.width=m.w;cv.height=Math.round(z.H);const g=cv.getContext('2d'),f=cv.height/m.h;g.fillStyle='#fff';g.fillRect(0,0,cv.width,cv.height);g.imageSmoothingQuality='high';
  L.forEach((q,i)=>{const y0=Math.round((q[1]*256-m.y)*f),y1=Math.round(((q[1]+1)*256-m.y)*f);g.drawImage(T[i].im,q[0]*256-m.x,y0,256,y1-y0)});return{src:cv.toDataURL('image/jpeg',0.92),w:cv.width,h:cv.height,mpp:z.mpp}}
