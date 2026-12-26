/* ================= AI Connector: is it finished? (27 Dec 2026) =================
   Trial buildings were handed over as finished with "0 must fix" while systems were not drawn, a tank room was empty and beds stood on columns, and an answer said "no new problem" beside
   twelve open lines. What finished means is worked out here, once, for the whole building and every discipline, and every answer that used to say how things stand says this instead:
     no     something must be fixed, is not drawn yet, or is out of date
     reason nothing of that, but lines say "should fix": each is cured, or the person is told why it stays
     yes    none of these. It never says that a design complies */
const AIC_OWNER={arch:'Architect',struct:'C&S engineer',mech:'Mechanical engineer',plumb:'Mechanical engineer',fire:'Mechanical engineer',elec:'Electrical engineer',cost:'the person'};
/* L: the open issues of the design review, those not drawn yet among them. failed: checks that could not run. brief: lines the person said that are not met */
function aicFinish(L,failed,brief){const R=dsEach(O=>O.some(o=>o.t==='room')).some(Boolean);if(!R)return{st:'no',text:'Finished: no. There is no room on the plan yet.'};
  const fl=i=>i.floors&&i.floors.length?i.floors:i.floor?[i.floor]:[],who=A=>{const m=new Map();A.forEach(i=>{const w=AIC_OWNER[i.disc]||i.disc;m.set(w,(m.get(w)||0)+1)});return[...m].map(([w,n])=>`${w} ${n}`).join(', ')},tell=(A,key)=>{const m=new Map();A.forEach(i=>key(i).forEach(k=>{const q=k+'|'+(AIC_OWNER[i.disc]||i.disc);m.set(q,new Set([...(m.get(q)||[]),...fl(i)]))}));return[...m].map(([k,F])=>{const[n,w]=k.split('|');return`${n}${F.size?' on '+drvFl([...F]):''} (${w})`}).join('; ')},
    start=L.filter(i=>i.start),old=L.filter(i=>i.check==='svc.stale'),must=L.filter(i=>!i.start&&i.sev==='must'),should=L.filter(i=>!i.start&&i.sev==='should'&&i.check!=='svc.stale'),P=[];
  if(must.length)P.push(`must fix ${must.length} (${who(must)})`);if(start.length)P.push(`not drawn yet: ${tell(start,i=>[i.start])}`);if(old.length)P.push(`out of date, laid out for rooms or columns that have changed since: ${tell(old,i=>i.old||['services'])}`);if(failed&&failed.length)P.push(`${failed.length} check${failed.length>1?'s':''} could not run`);
  const S1=[should.length?`${should.length} "should fix" (${who(should)})`:'',brief?`${brief} line${brief>1?'s':''} of the brief not met`:''].filter(Boolean).join(' and '),ask=S1?`${S1}: cure each, or tell the person why it stays`:'';
  if(P.length)return{st:'no',text:`Finished: no. Left, on the whole building: ${P.join('. ').replace(/(^|\. )([a-z])/g,(_,a,b)=>a+(a?b.toUpperCase():b))}.${ask?` Then ${ask}.`:''}`};
  if(ask)return{st:'reason',text:`Finished: not yet. Nothing must be fixed, is missing or is out of date. Left: ${ask}. Then it is finished.`};
  return{st:'yes',text:'Finished: yes, by what StoreyBook can check. A qualified person must still check it.'}}
/* of the plan at hand, or of one just reviewed */
function aicFinishNow(R,B){try{R=R||aicReview();if(B===undefined&&S.agreed)try{B=briefMarkIn(S)}catch(e){B=null}return aicFinish(R.issues,R.failed,B&&B.lines?B.lines.filter(q=>q.by==='said'&&q.state==='not').length:0)}catch(e){console.error('finish',e);return{st:'no',text:'Finished: not known. The review could not run.'}}}
/* the command that cures a line, where the review knows one that an AI may send. G: the same line on several floors: one command for all of them, or none where each needs its own */
const aicCure=(i,G)=>{let c=i.fix&&i.fix.cmds;if(!c||!c.length||!c.every(q=>q&&AIC_CAN.has(q.do)))return'';const one=x=>JSON.stringify(((x.fix||{}).cmds||[]).map(q=>q.floors?Object.assign({},q,{floors:0}):q));if(G&&G.length>1){if(G.some(x=>one(x)!==one(i))||c.some(q=>q.do==='go_floor'||q.floor))return'';c=c.map(q=>q.floors?Object.assign({},q,{floors:i.floors}):q)}const t=JSON.stringify(c.length>1?c:c[0]);return t.length>220?'':` · cure: ${t}`};
