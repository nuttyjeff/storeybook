/* ================= furniture that many floors share =================
   Furniture belongs to one floor (070-building-model.js). A block of homes has the same homes on 37 floors, and 37 copies of 300 things would make the file and the drawing heavy, so the furniture of a
   home may be kept once and named by every floor that has it:
     bld.fits = {key: [things, where they stand on the plan]}, level.fits = [keys]        key: the id of the home, a dot, a number
   The open floor holds copies of them, each with fk (its key) and an id of its own for that floor. A floor on which one of them is changed, moved or taken away keeps that home's furniture for itself from
   then on (fitsOut); the other floors stay as they were. fitsShare gives it to all floors on which the home is the same. A plan with no fits is read and written as before. */
const FITS_KEY=/^[A-Za-z0-9_:-]{1,40}\.\d{1,4}$/,FITS_LIM={keys:4000,each:400};
const fitsId=(id,l)=>String(id)+'.'+l.id;
/* the id without its floor, and the id the same thing has on another floor */
const fitsBare=(id,l)=>String(id).endsWith('.'+l.id)?String(id).slice(0,-l.id.length-1):id,fitsMove=(id,a,b)=>{const q=fitsBare(id,a);return q===id?id:fitsId(q,b)};
/* the shared things of a floor, as copies */
function fitsOf(b,l){if(!l||!Array.isArray(l.fits)||!l.fits.length||!b.fits)return[];const out=[];l.fits.forEach(k=>(b.fits[k]||[]).forEach(o=>{const c=clone(o);c.id=fitsId(o.id,l);c.fk=k;out.push(c)}));return out}
/* all the furniture of a floor, its own and the shared */
const fitAll=(b,l)=>(l.fit||[]).concat(fitsOf(b,l));
/* back into the store: what is as it was stays shared, the rest becomes this floor's own */
const fitsSame=(s,o,l)=>{const q=Object.assign({},o,{id:s.id});delete q.fk;return JSON.stringify(q)===JSON.stringify(s)};
function fitsOut(b,l,fit){if(!Array.isArray(l.fits)||!l.fits.length){fit.forEach(o=>{if(o.fk)delete o.fk});return fit}const by=new Map(),own=[];fit.forEach(o=>{if(o.fk&&l.fits.includes(o.fk)&&b.fits&&b.fits[o.fk]){if(!by.has(o.fk))by.set(o.fk,new Map());by.get(o.fk).set(o.id,o)}else{if(o.fk)delete o.fk;own.push(o)}});
  const keep=l.fits.filter(k=>{const L=b.fits&&b.fits[k],m=by.get(k);if(L&&!L.length)return true;if(!L||!m)return false;if(L.length===m.size&&L.every(s=>{const o=m.get(fitsId(s.id,l));return o&&fitsSame(s,o,l)}))return true;m.forEach(o=>{delete o.fk;own.push(o)});return false});
  if(keep.length!==l.fits.length){l.fits=keep;if(!keep.length)delete l.fits;fitsTidy(b)}return own}
/* furniture that no floor names any more */
function fitsTidy(b){if(!b.fits)return;const on=new Set(b.levels.flatMap(l=>l.fits||[]));Object.keys(b.fits).forEach(k=>{if(!on.has(k))delete b.fits[k]});if(!Object.keys(b.fits).length)delete b.fits}
/* a key nobody has. home: the id of its record */
function fitsKey(b,home){let n=1;while(b.fits&&b.fits[home+'.'+n])n++;return home+'.'+n}
function fitsPut(b,k,L){(b.fits=b.fits||{})[k]=L.map(o=>{const q=clone(o);delete q.fk;return q})}
/* a plan file is not to be trusted */
function fitsClean(b,norm){if(b.fits!==undefined){const F=b.fits;if(!F||typeof F!=='object'||Array.isArray(F))delete b.fits;else{const out={};Object.keys(F).slice(0,FITS_LIM.keys).forEach(k=>{if(FITS_KEY.test(k)&&Array.isArray(F[k]))out[k]=norm(F[k].slice(0,FITS_LIM.each)).filter(o=>o&&o.t==='item'&&!isOpening(o)&&!isCore(o)).map(o=>{delete o.fk;return o})});if(Object.keys(out).length)b.fits=out;else delete b.fits}}
  b.levels.forEach(l=>{if(l.fits===undefined)return;l.fits=Array.isArray(l.fits)&&b.fits?[...new Set(l.fits.filter(k=>typeof k==='string'&&Object.prototype.hasOwnProperty.call(b.fits,k)))]:[];if(!l.fits.length)delete l.fits})}
/* ---- one home on several floors ---- */
const fitsBase=(b,l)=>l.unique?l.base||[]:b.typical||[];
const fitsSig=R=>R.map(r=>r.pts.map(p=>p.map(Math.round).join()).join(' ')).sort().join('|');
/* the floors on which the home stands with the same rooms in the same place: [level] */
function fitsFloors(b,id,sig){return b.levels.filter(l=>{const R=fitsBase(b,l).filter(o=>o.t==='room'&&o.home===id);return R.length&&fitsSig(R)===sig})}
const fitsIn=(o,R)=>o.t==='item'&&!isOpening(o)&&!isCore(o)&&!isCol(o)&&!isBeam(o)&&!isSite(o)&&!isDev(o)&&!isRiser(o)&&R.some(r=>pointInPoly(o.x,o.y,r.pts));
/* how the furniture of a home on the open floor is kept: {n: floors that share it, all: floors the home stands on alike, own: things of this floor only} */
function fitsHow(id){const b=S.bld,l=b&&bldLevel(S);if(!l||roofMode)return null;const R=S.objs.filter(o=>o.t==='room'&&o.home===id);if(!R.length)return null;const T=S.objs.filter(o=>fitsIn(o,R)),k=T.map(o=>o.fk).find(Boolean),all=fitsFloors(b,id,fitsSig(R));return{key:k||'',n:k?b.levels.filter(q=>(q.fits||[]).includes(k)).length:0,all:all.length,own:T.filter(o=>!o.fk).length,things:T.length}}
/* this floor's furniture of a home, for all floors on which the home is the same. The number of floors */
function fitsShare(id){const b=S.bld;syncFloorOut(S);const l=bldLevel(S),R=S.objs.filter(o=>o.t==='room'&&o.home===id);if(!R.length)return 0;const T=S.objs.filter(o=>fitsIn(o,R)),F=fitsFloors(b,id,fitsSig(R)),k=fitsKey(b,id);if(!T.length)return 0;
  F.forEach(q=>{q.fit=(q.fit||[]).filter(o=>!fitsIn(o,R));q.fits=(q.fits||[]).filter(z=>!(b.fits&&b.fits[z]||[]).some(o=>fitsIn(o,R))).concat(k)});const ids=new Map();fitsPut(b,k,T.map(o=>{const q=clone(o);q.id=uid();if(q.gid){if(!ids.has(q.gid))ids.set(q.gid,uid());q.gid=ids.get(q.gid)}return q}));fitsTidy(b);syncFloorIn(S);return F.length}
