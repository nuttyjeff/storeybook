/* ================= after an AI answer: say when the services clash, and take the person to them ================= */
/* The AI's answer said "no clashes" while a duct ran through a cable tray: that check was only ever of the furniture. The answer now gives the service clashes too,
   and keeping it says how many there are, with a button to the list in Checks, where Offset all crossings is. Found by walking through as a new user. */
const svcClashN=()=>{try{return S.objs.some(svcRun)||S.bld&&S.bld.levels.length>1?svcClashAll().reduce((a,f)=>a+f.list.length,0):0}catch(e){return 0}};
const svcClashWord=n=>`${n} service ${n===1?'clash':'clashes'}`;
/* after "Checked": what an answer with no other problem says */
function aiCheckedSay(){const n=svcClashN();return n?`nothing outside its room, doors on walls. ${svcClashWord(n)} left: open Checks to see ${n===1?'it':'them'}`:'no clashes, nothing outside its room, doors on walls'}
function aiKeptSay(){const n=svcClashN();if(!n){toast('AI changes kept. Undo still takes them back.');return}toast(`AI changes kept. ${svcClashWord(n)} to fix. Undo still takes the changes back.`);const t=$('#toast'),b=document.createElement('button');b.type='button';b.className='btn sm';b.dataset.toclash='1';b.textContent='Show in Checks';t.appendChild(b)}
document.addEventListener('click',e=>{if(!(e.target.closest&&e.target.closest('[data-toclash]')))return;$('#toast').hidden=true;if(!$('#ai-panel').hidden)aiClose();showTab('fire',true);svcClashPanel();setTimeout(()=>{const l=document.querySelector('#chk-svc');if(l)l.scrollIntoView({block:'start'})},60)});
{const st=document.createElement('style');st.textContent=`.toast button{pointer-events:auto;display:block;margin-top:8px}html.touch .toast button{min-height:44px}
/* the 3D bar on a phone: a shorter Walls list, so the next button shows and the bar reads as one that slides */@media (max-width:820px){.v3bar #v3-walls{max-width:128px;text-overflow:ellipsis}}`;document.head.appendChild(st)}
