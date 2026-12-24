/* ================= the agreed brief and StoreyBook's own ways to design =================
   The marks (485-brief-b-mark.js) are said with every design, whoever drew it: beside Accept, and here in the reply. Nothing here changes what an AI is told (485-brief-d-told.js does) */
/* what the brief says of a result, in the reply: only when this change moved a line of it, so a small change stays a small answer */
function briefReply(pre){const M=briefMarkNow();if(!M||!M.n)return'';let was=null;if(pre&&pre.S&&pre.S.agreed)try{was=briefMarkIn(pre.S)}catch(e){console.error(e)}const k=m=>m?m.lines.map(q=>q.text+q.state).join('|'):'';if(was&&k(was)===k(M))return'';const L=briefMarkLines(M),bad=L.said.filter(t=>!/^met: /.test(t));
  return`Your brief: ${M.met} of ${M.n} met.${bad.length?'\n'+bad.slice(0,10).map(t=>'• '+t.replace(/^./,c=>c.toUpperCase())).join('\n')+(bad.length>10?`\n• and ${bad.length-10} more`:''):''}`}
{const show=aiShow;aiShow=function(pre,txt){const a=[...arguments];if(S.agreed&&!AIC.run)try{const t=briefReply(pre);if(t)a[1]=(txt?txt+'\n\n':'')+t}catch(e){console.error('brief reply',e)}return show.apply(this,a)}}
