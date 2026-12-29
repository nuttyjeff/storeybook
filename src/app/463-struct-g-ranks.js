/* ================= structure: benches kept in straight ranks round the columns (27 Dec 2026) =================
   Benches with a column in them were moved one by one to the nearest clear place, one this way and the next that way, and architects saw desks scattered about a half-empty office. A room of benches the app
   placed itself is first set out again on one lattice: every bench the same way round, ranks and gaps the same all over, a place left out where a column, a door or a wall is in the way. Only where
   that does not seat everyone are benches moved one by one as before (463-struct-f-desks.js).
   STARTING VALUES, mm: step, how finely the lattice is slid; wide, how much more than the least gap (WS_ROW_GAP) there may be between ranks and between the benches of one, tried widest first */
const RANK={step:200,wide:[1800,1200,600,300,0]};
/* G: the room as cells (dskGrid), B: the benches, large first, need: seats, t0: the way round most of them stand now. {n, L} as dskRows gives it, or null */
function dskRanks(G,B,need,t0){const ok=dskSum(G),st=DSK.STEP,c=dskCell,gap=c(WS_ROW_GAP),S1=c(RANK.step),big=B[0],D=c(big.d),W=B.map(b=>c(b.w));let best=null;
  for(const turn of[t0,1-t0]){const nu=turn?G.ny:G.nx,nv=turn?G.nx:G.ny,at=(u,v,w)=>turn?ok(v,u,D,w):ok(u,v,w,D);
    for(const wv of RANK.wide){for(const wu of RANK.wide){const pu=W[0]+gap+c(wu),pv=D+gap+c(wv);/* the most there could be */if(Math.ceil(nu/pu)*Math.ceil(nv/pv)*big.n<need)continue;
        for(let v0=0;v0<Math.min(pv,Math.max(1,nv-D+1));v0+=S1)for(let u0=0;u0<Math.min(pu,Math.max(1,nu-W[B.length-1]+1));u0+=S1){const R=[];let n=0;for(let v=v0;v+D<=nv;v+=pv){const row=[];for(let u=u0;u<nu;u+=pu){const k=W.findIndex(w=>u+w<=nu&&at(u,v,w));if(k>=0){row.push([u,k]);n+=B[k].n}}if(row.length)R.push([v,row])}
          if(n<need)continue;/* whole ranks, as few places left out of them as can be, and as near the middle of the room as can be */const holes=R.reduce((t,[,r])=>t+(r[r.length-1][0]-r[0][0])/pu+1-r.length,0),lastU=Math.max(...R.map(([,r])=>r[r.length-1][0]+W[0])),mid=Math.abs(u0-(nu-lastU))+Math.abs(v0-(nv-R[R.length-1][0]-D)),z=holes*400+mid+(turn===t0?0:60)+R.reduce((t,[,r])=>t+(r.length===1?150:0),0);
          if(!best||z<best.z)best={z,turn,R,n}}
        if(best)break}if(best)break}
    if(best)break}
  if(!best)return null;/* no more than are needed: from the end of the shortest rank */let over=best.n-need;const R=best.R;for(let g=0;g<200&&over>0;g++){const q=R.filter(([,r])=>r.length&&B[r[r.length-1][1]].n<=over).sort((a,b)=>a[1].length-b[1].length)[0];if(!q)break;over-=B[q[1].pop()[1]].n;best.n=need+over}
  const L=[];R.forEach(([v,r])=>r.forEach(([u,k])=>{const b=B[k],x=u*st+b.w/2,y=v*st+big.d/2;L.push({b,turn:best.turn,x:G.x0+(best.turn?y:x),y:G.y0+(best.turn?x:y)})}));return{n:best.n,L}}
