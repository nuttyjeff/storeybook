/* ================= several blocks on one site: whose step it is =================
   In a site every step of Undo ends with the id of the plan it was made in, and 483-site-1-model.js reads it there. Other files add their own part to the end of a step (485), so this
   one comes after all of them: a file that adds to the end of a step must sort before this one. A plan with no site is not touched */
{const f=snapState;snapState=function(){const s=f.apply(this,arguments);return S&&(S.blocks||S.part)&&S.pid?s.slice(0,-1)+',"pid":'+JSON.stringify(S.pid)+'}':s}}
