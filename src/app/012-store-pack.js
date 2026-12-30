/* ================= a plan too big for the browser's storage, kept with what is alike written once (26 Dec 2026) =================
   A browser gives a page about 5 million letters of storage, and an office of 20 storeys is 6.2 million: it could not be autosaved at all. Most of it is said again and again, floor after floor: the
   same power point, the same light, the same chair, with only its place and its mark another. Here each thing alike is written once, and each one that is so keeps only what is its own.
   Only the text in storage is packed, and only where it does not fit as it is: every plan that fitted is stored as it always was. Files, My plans, the plan format and what the app works with know nothing
   of it, and what is read back is the same text to the letter. A packed text starts with \u0001, which no plan can hold (JSON writes it another way).
   Function declarations only: 010-utilities.js reads storage before anything else has run */
/* "text" as packed, or null where it cannot be, or saves nothing */
function packText(t){if(typeof t!=='string'||t.length<2e5||/[\u0001-\u0003]/.test(t))return null;const T=new Map(),L=[],n=[];
  const one=m=>{const v=[],k=m.replace(/"(id|gid|x|y|r|z|z2|ftf|pts|rid|host|to|from|of|auto|on|at|cov|p)":("(?:[^"\\]|\\.)*"|-?[\d.]+(?:e[-+]?\d+)?|\[\[[^\]"{}]*\](?:,\[[^\]"{}]*\])*\]|\[[-\d.,]*\])/g,(_,a,b)=>{v.push(b);return'"'+a+'":\u0002'});let i=T.get(k);if(i==null){T.set(k,i=L.length);L.push(k);n.push(0)}n[i]++;return'\u0001'+i.toString(36)+v.map(x=>'\u0003'+x).join('')+'\u0001'};
  const body=t.replace(/\{"id":"[^"\\]*"[^{}]*\}/g,one),out='\u00011'+L.length.toString(36)+'\u0003'+L.join('\u0003')+'\u0003'+body;return out.length<t.length*0.9?out:null}
/* the text that was packed; any other text as it is. Null where a packed text is broken */
function unpackText(p){if(typeof p!=='string'||p[0]!=='\u0001')return p;if(p[1]!=='1')return null;let i=p.indexOf('\u0003');const n=parseInt(p.slice(2,i),36),L=[];if(!(n>=0))return null;for(let q=0;q<n;q++){const j=p.indexOf('\u0003',i+1);if(j<0)return null;L.push(p.slice(i+1,j).split('\u0002'));i=j}
  const B=p.slice(i+1).split('\u0001');if(B.length%2===0)return null;for(let q=1;q<B.length;q+=2){const v=B[q].split('\u0003'),k=L[parseInt(v[0],36)];if(!k||k.length!==v.length)return null;let s=k[0];for(let z=1;z<k.length;z++)s+=v[z]+k[z];B[q]=s}return B.join('')}
/* the last few read or written, so that the text is not made again for every look at storage */
function packKeep(raw,txt){const K=store.packs||(store.packs=[]),h=K.find(q=>q[0]===raw);if(h)return h[1];if(txt===undefined)txt=unpackText(raw);K.push([raw,txt]);if(K.length>2)K.shift();return txt}
