/* ================= cost answers: every figure is checked against what the answer was given ================= */
/* costGuard(reply, src) returns the figures in a cost answer that are in none of: the approved rules sent with the request, the user's own words, or the figures StoreyBook
   measured or the user typed. No AI in it: it reads numbers.
     src {rules, said, facts, plan}   rules and facts as sent; said, the user's messages; plan, the plan summary (used for areas only)
     money    S$, SGD, US$, $, "3.5 million", "4,000 per m2"
     percent  9%, 12 to 15 per cent      area  450 m2, 450 sqm, 4,800 sq ft      index  136.1 where the sentence speaks of an index
   A total is accepted when it is a rate times an area, a percentage of a sum, or a sum or difference, of figures the answer itself quotes and which are themselves accepted,
   to the precision written. An average, an uplift between years or a conversion is not: the approved rules allow none of them. */
const CG_N='\\d{1,3}(?:,\\d{3})+(?:\\.\\d+)?|\\d+(?:\\.\\d+)?',CG_C='S\\$|SGD|US\\$|USD|\\$',CG_M='thousand|million|billion|mil|mn|bn|k|m',CG_A='m2|m²|sqm|sq\\.? ?m(?:et(?:re|er)s?)?|square met(?:re|er)s?|sq\\.? ?ft|square f(?:ee|oo)t|sf|psf|psm',CG_R='to|and|–|—|-';
const cgNum=s=>+String(s).replace(/,/g,'');
/* half a unit in the last figure written: 30.7 million is good to 50,000, and 30,700,000 too */
function cgTol(s,mul){s=String(s).replace(/,/g,'');if(s.includes('.'))return mul*Math.pow(10,-(s.split('.')[1].length))/2;const z=/0*$/.exec(s)[0].length;return mul*Math.pow(10,z)/2}
const cgMul=m=>{m=String(m||'').toLowerCase();return/^(k|thousand)$/.test(m)?1e3:/^(m|mil|mn|million)$/.test(m)?1e6:/^(bn|billion)$/.test(m)?1e9:1};
function cgFigs(text){const T=String(text||'').replace(/m<sup>2<\/sup>/gi,'m2').replace(/\*\*/g,''),out=[],used=[],free=(a,b)=>!used.some(u=>a<u[1]&&b>u[0]),put=(k,n,mul,s,x)=>out.push(Object.assign({k,v:cgNum(n)*mul,tol:cgTol(n,mul),s:s.trim()},x||{}));
  const each=(re,f)=>{for(const m of T.matchAll(re)){const a=m.index,b=a+m[0].length;if(!free(a,b))continue;if(f(m)!==false)used.push([a,b])}};
  each(new RegExp(`(?<![A-Za-z])(${CG_C})\\s?(${CG_N})\\s?(${CG_M})?(?![A-Za-z0-9])(?:\\s*(?:${CG_R})\\s*(?:${CG_C})?\\s?(${CG_N})\\s?(${CG_M})?(?![A-Za-z0-9]))?(\\s*(?:/|per\\b)\\s*(?:${CG_A})(?![A-Za-z]))?`,'gi'),m=>{const per=!!m[6];/* "S$3 to 5 million": the word belongs to both */const mu=cgMul(m[3]||(m[4]&&m[5])||'');put('money',m[2],mu,m[0],{per});if(m[4])put('money',m[4],cgMul(m[5]||''),m[0],{per})});
  each(new RegExp(`(?<![\\w.,])(${CG_N})(?:\\s*(?:${CG_R})\\s*(${CG_N}))?\\s?(?:(thousand|million|billion|mil|mn|bn)\\b(?!\\s*(?:${CG_A}))|\\s*(?:/|per)\\s*(?:${CG_A})(?![A-Za-z]))`,'gi'),m=>{const mu=cgMul(m[3]),per=!m[3];put('money',m[1],mu,m[0],{per});if(m[2])put('money',m[2],mu,m[0],{per})});
  each(new RegExp(`(?<![\\w.,])(${CG_N})\\s?%?(?:\\s*(?:${CG_R})\\s*(${CG_N}))?\\s?(?:%|per ?cent\\b|percent\\b)`,'gi'),m=>{put('pct',m[1],1,m[0]);if(m[2])put('pct',m[2],1,m[0])});
  each(new RegExp(`(?<![\\w.,])(${CG_N})(?:\\s*(?:${CG_R}|x|×)\\s*(${CG_N}))?\\s?(?:${CG_A})(?![A-Za-z0-9])`,'gi'),m=>{put('area',m[1],1,m[0]);if(m[2])put('area',m[2],1,m[0])});
  /* an index value: one decimal, in a sentence that speaks of an index */for(const m of T.matchAll(/(?<![\w.,])(\d{2,3}\.\d)(?![\d%])/g)){const a=m.index,b=a+m[0].length;if(!free(a,b))continue;const s0=Math.max(T.lastIndexOf('\n',a),T.lastIndexOf('. ',a))+1,e0=T.slice(b).search(/\n|\. /),sen=T.slice(s0,e0<0?T.length:b+e0);if(/\b(tpi|index|indices)\b/i.test(sen))put('idx',m[1],1,m[0])}
  return out}
/* every number written in a text, as plain values: a rate in a table carries its unit in the heading, not beside it */
const cgBare=t=>new Set((String(t||'').match(new RegExp(`(?<![\\w.])(?:${CG_N})(?![\\d])`,'g'))||[]).map(cgNum));
function costGuard(reply,src){src=src||{};const own=[src.rules,src.said,src.facts].join('\n'),given=cgFigs(own),bare=cgBare(own),said=cgBare(src.said),plan=cgBare(src.plan),near=(a,b,t)=>Math.abs(a-b)<=Math.max(1e-6,t||0),figs=cgFigs(reply),fact=cgFigs(src.facts);
  const direct=f=>{if(said.has(f.v))return true;if(f.k==='pct')return given.some(g=>g.k==='pct'&&near(g.v,f.v))||fact.some(g=>g.k==='pct'&&near(g.v,f.v,f.tol));
    if(f.k==='area')return given.some(g=>g.k==='area'&&near(g.v,f.v))||fact.some(g=>g.k==='area'&&near(g.v,f.v,Math.min(f.tol,0.5)))||plan.has(f.v)||[...plan].some(v=>f.v>=5&&near(v,f.v,Math.min(f.tol,0.5)));
    if(f.k==='idx')return bare.has(f.v);/* money: a rate must be exact; a sum over S$100,000 may be written shorter */return(f.v>=100||f.per?bare.has(f.v):false)||given.some(g=>g.k==='money'&&near(g.v,f.v,f.v>=1e5?f.tol:0))};
  figs.forEach(f=>f.ok=direct(f));
  /* sums worked from accepted figures in the same answer; a total can feed the next, so this repeats until nothing more is accepted */
  for(let n=0;n<4;n++){let more=false;const A=figs.filter(f=>f.ok),mon=A.filter(f=>f.k==='money'),rates=mon.filter(f=>f.per||f.v<50000),area=A.filter(f=>f.k==='area').concat(cgFigs(src.facts+'\n'+src.said).filter(f=>f.k==='area')),pct=A.filter(f=>f.k==='pct'),big=mon.filter(f=>!f.per);
    for(const f of figs){if(f.ok||f.k!=='money'||f.per)continue;const t=Math.min(f.tol,f.v*0.02)+1,hit=rates.some(r=>area.some(a=>near(r.v*a.v,f.v,t)))||big.some(b=>pct.some(p=>near(b.v*p.v/100,f.v,t)||near(b.v*(1+p.v/100),f.v,t)))||big.some((b,i)=>big.some((c,j)=>j>i&&(near(b.v+c.v,f.v,t)||near(Math.abs(b.v-c.v),f.v,t))));if(hit){f.ok=true;more=true}}if(!more)break}
  return [...new Set(figs.filter(f=>!f.ok).map(f=>f.s))]}
/* the figures given to the specialist with every cost request, so that it never has to measure or guess an area */
const costFacts=()=>{let t='';try{t=cpText()}catch(e){console.error(e)}return t?`MEASURED BY STOREYBOOK FROM THE USER'S PLAN, AND FIGURES THE USER TYPED (use these areas; do not measure or estimate your own):\n${t}\n\n`:''};
/* is this a cost answer: the cost specialist's, or any answer that names money */
const cgIsCost=(sp,reply,q)=>sp==='qs'||(!sp&&aiDiscipline(q)==='qs')||cgFigs(reply).some(f=>f.k==='money');
const cgAsk=bad=>`StoreyBook checked your reply. These figures are not in the rules you were given, in the user's words or in the plan: ${bad.join('; ')}. Write the reply again. Leave each of them out, or replace it with the figure the rule gives, with its rule ID. If no rule gives a figure, say the approved rules do not cover it and say what the user can type instead. Do not mention this check. Return the same JSON with "commands": [].`;
const cgNote=bad=>`Checked by StoreyBook: ${bad.length===1?'this figure is':'these figures are'} not in the approved cost rules, your request or your plan, so do not rely on ${bad.length===1?'it':'them'}: ${bad.join('; ')}.`;
/* called once by aiSend when an answer is final. The cost specialist gets one chance to put its answer right (one more request); any other answer only gets the note */
async function costCheckReply(reply,o){try{if(!COST_AI)return reply&&!o.ref?costQuiet(reply,{said:o.said,plan:JSON.stringify(aiPlanSummary())}):reply;if(!reply||o.ref||!cgIsCost(o.sp,reply,o.q))return reply;const src={rules:o.sp?o.spec:'',said:o.said,facts:o.facts+'\n'+cpText()+'\n'+(o.info||[]).join('\n'),plan:JSON.stringify(aiPlanSummary())};let bad=costGuard(reply,src);
    if(bad.length&&o.sp==='qs'&&aiCfg().loop!==false){aiState('Checking the figures…');try{const r=aiParse(await aiChat(o.msgs.concat({role:'assistant',content:JSON.stringify({reply,commands:[]})},{role:'user',content:cgAsk(bad)}),()=>aiState('Checking the figures…')));if(r&&r.reply){const b2=costGuard(r.reply,src);if(b2.length<bad.length){reply=r.reply;bad=b2}}}catch(e){if(e.name==='AbortError')throw e}}
    return bad.length?reply+'\n\n'+cgNote(bad):reply}catch(e){if(e.name==='AbortError')throw e;console.error(e);return reply}}
