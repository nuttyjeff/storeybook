/* The Feedback button's QR code (owner's request, 16 Dec 2026).
   The app does not carry a QR encoder: this script makes the code once and stores it in src/app/345-feedback.js as FEEDBACK_QR,
   one hex digit for every four squares, row by row. The link itself is FEEDBACK_URL in the same file.

   node test/tools/feedback-qr.mjs                 check: the stored code is the code for the stored link, and reads back as that link
   node test/tools/feedback-qr.mjs --write         make the code again for the link in the file (after editing FEEDBACK_URL by hand)
   node test/tools/feedback-qr.mjs --write <url>   change the link and its code together

   The encoder: bytes, error correction level M, the smallest version (1 to 10) that holds the link, the best of the eight masks.
   The check reads the code back with jsQR (a devDependency), so a mistake here cannot reach a phone. */
import {fileURLToPath} from 'node:url';import fs from 'node:fs';import path from 'node:path';import {createRequire} from 'node:module';
const ROOT=path.resolve(path.dirname(fileURLToPath(new URL(import.meta.url))),'../..'),SRC=path.join(ROOT,'src/app/345-feedback.js');
/* level M, versions 1 to 10: [error-correction bytes a block, blocks, data bytes a block, (more blocks, their data bytes)] */
const BLOCKS=[,[10,1,16],[16,1,28],[26,1,44],[18,2,32],[24,2,43],[16,4,27],[18,4,31],[22,2,38,2,39],[22,3,36,2,37],[26,4,43,1,44]];
const ALIGN=[,[],[6,18],[6,22],[6,26],[6,30],[6,34],[6,22,38],[6,24,42],[6,26,46],[6,28,50]];
/* GF(256), polynomial 0x11d */
const EXP=new Uint8Array(512),LOG=new Uint8Array(256);{let x=1;for(let i=0;i<255;i++){EXP[i]=x;LOG[x]=i;x<<=1;if(x&256)x^=0x11d}for(let i=255;i<512;i++)EXP[i]=EXP[i-255]}
const mul=(a,b)=>a&&b?EXP[LOG[a]+LOG[b]]:0;
function rsGen(n){let g=[1];for(let i=0;i<n;i++){const r=new Array(g.length+1).fill(0);for(let j=0;j<g.length;j++){r[j]^=g[j];r[j+1]^=mul(g[j],EXP[i])}g=r}return g}
function rsRem(data,n){const g=rsGen(n),r=new Array(n).fill(0);for(const d of data){const f=d^r.shift();r.push(0);for(let i=0;i<n;i++)r[i]^=mul(g[i+1],f)}return r}
const bch=(v,gen,bits)=>{let r=v<<bits;const top=31-Math.clz32(gen);for(let i=31-Math.clz32(r);i>=top;i=31-Math.clz32(r)){r^=gen<<(i-top);if(!r)break}return(v<<bits)|r};
export function qrMatrix(text){
  const bytes=[...new TextEncoder().encode(text)];let ver=0;
  for(let v=1;v<=10;v++){const b=BLOCKS[v],cap=b[1]*b[2]+(b[3]||0)*(b[4]||0);if(Math.floor((cap*8-4-(v<10?8:16))/8)>=bytes.length){ver=v;break}}
  if(!ver)throw new Error('the link is too long for a version 10 code ('+bytes.length+' bytes)');
  const b=BLOCKS[ver],nData=b[1]*b[2]+(b[3]||0)*(b[4]||0),bits=[];const put=(v,n)=>{for(let i=n-1;i>=0;i--)bits.push(v>>i&1)};
  put(4,4);put(bytes.length,ver<10?8:16);bytes.forEach(x=>put(x,8));put(0,Math.min(4,nData*8-bits.length));while(bits.length%8)bits.push(0);
  const data=[];for(let i=0;i<bits.length;i+=8)data.push(bits.slice(i,i+8).reduce((a,x)=>a<<1|x,0));for(let i=0;data.length<nData;i++)data.push(i%2?0x11:0xec);
  /* blocks, each with its own error correction, then interleaved */
  const blocks=[];let at=0;for(const [n,len] of [[b[1],b[2]],[b[3]||0,b[4]||0]])for(let i=0;i<n;i++){const d=data.slice(at,at+len);at+=len;blocks.push({d,e:rsRem(d,b[0])})}
  const cw=[];for(let i=0;i<Math.max(...blocks.map(x=>x.d.length));i++)for(const x of blocks)if(i<x.d.length)cw.push(x.d[i]);for(let i=0;i<b[0];i++)for(const x of blocks)cw.push(x.e[i]);
  const N=17+4*ver,M=Array.from({length:N},()=>new Array(N).fill(0)),F=Array.from({length:N},()=>new Array(N).fill(false));
  const set=(r,c,v)=>{if(r<0||c<0||r>=N||c>=N)return;M[r][c]=v?1:0;F[r][c]=true};
  const finder=(r0,c0)=>{for(let r=-1;r<=7;r++)for(let c=-1;c<=7;c++)set(r0+r,c0+c,r>=0&&r<=6&&c>=0&&c<=6&&(r===0||r===6||c===0||c===6||(r>=2&&r<=4&&c>=2&&c<=4)))};
  finder(0,0);finder(0,N-7);finder(N-7,0);
  for(const r of ALIGN[ver])for(const c of ALIGN[ver]){if(F[r][c])continue;for(let dr=-2;dr<=2;dr++)for(let dc=-2;dc<=2;dc++)set(r+dr,c+dc,Math.max(Math.abs(dr),Math.abs(dc))!==1)}
  for(let i=8;i<N-8;i++){if(!F[6][i])set(6,i,i%2===0);if(!F[i][6])set(i,6,i%2===0)}
  set(N-8,8,1);
  /* the format and version squares are kept free of data; filled in below */
  for(let i=0;i<9;i++){if(!F[8][i])set(8,i,0);if(!F[i][8])set(i,8,0)}for(let i=0;i<8;i++){set(8,N-1-i,0);if(!F[N-1-i][8])set(N-1-i,8,0)}
  if(ver>=7){const v=bch(ver,0x1f25,12);for(let i=0;i<18;i++){const bit=v>>i&1,a=Math.floor(i/3),c=i%3+N-11;set(a,c,bit);set(c,a,bit)}}
  /* data, in the zigzag from the bottom right */
  const all=[];cw.forEach(x=>{for(let i=7;i>=0;i--)all.push(x>>i&1)});let k=0;const cells=[];
  for(let c=N-1,up=true;c>0;c-=2,up=!up){if(c===6)c--;for(let i=0;i<N;i++){const r=up?N-1-i:i;for(const cc of [c,c-1])if(!F[r][cc]){M[r][cc]=all[k++]||0;cells.push([r,cc])}}}
  const MASK=[(r,c)=>(r+c)%2===0,(r,c)=>r%2===0,(r,c)=>c%3===0,(r,c)=>(r+c)%3===0,(r,c)=>(Math.floor(r/2)+Math.floor(c/3))%2===0,(r,c)=>r*c%2+r*c%3===0,(r,c)=>(r*c%2+r*c%3)%2===0,(r,c)=>((r+c)%2+r*c%3)%2===0];
  const fmt=(m,mk)=>{const v=bch(0b00<<3|mk,0x537,10)^0x5412;/* level M is 00 */
    for(let i=0;i<15;i++){const bit=v>>i&1;
      /* first copy, round the top-left finder */
      if(i<6)m[i][8]=bit;else if(i<8)m[i+1][8]=bit;else if(i===8)m[8][7]=bit;else m[8][14-i]=bit;
      /* second copy, split between the other two finders */
      if(i<8)m[8][N-1-i]=bit;else m[N-15+i][8]=bit}};
  const penalty=m=>{let p=0;
    for(let o=0;o<2;o++)for(let r=0;r<N;r++){let run=1;for(let c=1;c<=N;c++){const a=c<N?(o?m[c][r]:m[r][c]):-1,pv=o?m[c-1][r]:m[r][c-1];if(a===pv)run++;else{if(run>=5)p+=run-2;run=1}}
      const row=[];for(let c=0;c<N;c++)row.push(o?m[c][r]:m[r][c]);const s=row.join('');for(let c=0;c+11<=N;c++){const t=s.substr(c,11);if(t==='10111010000'||t==='00001011101')p+=40}}
    for(let r=0;r<N-1;r++)for(let c=0;c<N-1;c++)if(m[r][c]===m[r][c+1]&&m[r][c]===m[r+1][c]&&m[r][c]===m[r+1][c+1])p+=3;
    const dark=m.flat().reduce((a,x)=>a+x,0);p+=Math.floor(Math.abs(dark*20-N*N*10)/(N*N))*10;return p};
  let best=null;for(let mk=0;mk<8;mk++){const m=M.map(r=>r.slice());for(const [r,c] of cells)if(MASK[mk](r,c))m[r][c]^=1;fmt(m,mk);const p=penalty(m);if(!best||p<best.p)best={m,p,mk}}
  return{m:best.m,N,ver,mask:best.mk}}
/* one hex digit for every four squares, row by row; the app works the size out from the length */
export const toHex=m=>{const bits=m.flat();while(bits.length%4)bits.push(0);let s='';for(let i=0;i<bits.length;i+=4)s+=(bits[i]<<3|bits[i+1]<<2|bits[i+2]<<1|bits[i+3]).toString(16);return s};
export const fromHex=h=>{const N=Math.floor(Math.sqrt(h.length*4)),m=[];for(let r=0;r<N;r++){m.push([]);for(let c=0;c<N;c++){const i=r*N+c;m[r].push(parseInt(h[i>>2],16)>>(3-i%4)&1)}}return m};
/* read a code back the way a phone would: drawn at 6 pixels a square with the quiet zone, then jsQR */
export function readBack(m){const require=createRequire(process.env.SB_TOOLS||ROOT+'/');const jsQR=require('jsqr');
  const N=m.length,k=6,W=(N+8)*k,px=new Uint8ClampedArray(W*W*4).fill(255);
  for(let r=0;r<N;r++)for(let c=0;c<N;c++)if(m[r][c])for(let y=0;y<k;y++)for(let x=0;x<k;x++){const i=(((r+4)*k+y)*W+(c+4)*k+x)*4;px[i]=px[i+1]=px[i+2]=0}
  const q=jsQR(px,W,W);return q?q.data:null}
export const stored=()=>{const s=fs.readFileSync(SRC,'utf8');return{s,url:(s.match(/const FEEDBACK_URL='([^']*)'/)||[])[1],hex:(s.match(/FEEDBACK_QR='([0-9a-f]*)'/)||[])[1]}};
if(process.argv[1]&&path.resolve(process.argv[1])===fileURLToPath(new URL(import.meta.url))){
  const a=process.argv.slice(2),st=stored();
  if(a[0]==='--write'){const url=a[1]||st.url;if(!/^https:\/\/[^\s'\\]+$/.test(url||'')){console.error('give an https link with no spaces or quotes');process.exit(2)}
    const q=qrMatrix(url),back=readBack(q.m);if(back!==url){console.error('the new code does not read back as the link: '+back);process.exit(1)}
    fs.writeFileSync(SRC,st.s.replace(/const FEEDBACK_URL='[^']*'/,()=>`const FEEDBACK_URL='${url}'`).replace(/FEEDBACK_QR='[0-9a-f]*'/,()=>`FEEDBACK_QR='${toHex(q.m)}'`));
    console.log(`written: version ${q.ver} (${q.N} squares a side), mask ${q.mask}, ${toHex(q.m).length} characters`)}
  else{const q=qrMatrix(st.url),same=toHex(q.m)===st.hex,back=st.hex?readBack(fromHex(st.hex)):null;
    console.log(`link: ${st.url}\nstored code is the code for this link: ${same?'yes':'NO'}\nstored code reads back as: ${back}`);
    if(!same||back!==st.url){console.error('FAIL: run  node test/tools/feedback-qr.mjs --write');process.exit(1)}console.log('PASS')}}
