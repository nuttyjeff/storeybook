/* Connect the shared AI on a StoreyBook page, by the page's own controls, for the suites that run the real AI (ref-ai, spec-suite, team-suite, interview-suite).
   The passcode is never here: a placeholder is typed, and the network layer adds the real one to requests to the site.
   The assistant has had three places since 25 Dec 2026 (Chat, Consultants, Connection), and Claude's settings stand in its card under Connection. A site from before that has them behind
   Settings, with or without the list "Who answers": each is found here, so that one suite can still compare the live site with the preview.
     await aiOn(pg,{direct:true})   opens the assistant, connects, comes back to Chat with Claude answering; direct: the request is built at once, not asked about first. Returns the line of state
     await aiTeam(pg)               presses Design team, wherever it stands */
const there=async(pg,s)=>!!(await pg.$(s)),shown=(pg,s)=>pg.isVisible(s).catch(()=>false);
export async function aiOn(pg,{direct=false,tries=40}={}){
  if(!await shown(pg,'#ai-panel .ai-panel'))await pg.click('#ai-dot');await pg.waitForTimeout(800);const places=await there(pg,'[data-ncp=conn]');
  if(places){await pg.click('[data-ncp=conn]');await pg.waitForTimeout(300);if(!await shown(pg,'#ai-pass'))await pg.click('[data-ncpc=claude]')}
  else{if(await there(pg,'#nc-who'))await pg.click('#nc-who');await pg.click('#ai-tabs [data-prov=claude]');await pg.waitForTimeout(300);if(!await shown(pg,'#ai-pass')){if(await there(pg,'#nc-more'))await pg.click('#nc-more');await pg.click('#ai-panel [data-ai=set]')}}
  await pg.waitForTimeout(300);await pg.fill('#ai-pass','proxy-injected');await pg.dispatchEvent('#ai-pass','change');await pg.waitForTimeout(200);
  if(direct){const a=await pg.$('#ai-ask');if(a&&await a.isChecked())await a.click()}
  {/* greyed out once connected */const t=await pg.$('#ai-panel [data-ai=test]');if(t&&await t.isEnabled())await t.click()}
  let s='';for(let i=0;i<tries;i++){s=await pg.textContent('#ai-conn')||'';if(/^Connected/.test(s.trim()))break;await pg.waitForTimeout(500)}
  if(places){await pg.click('[data-ncp=chat]');await pg.waitForTimeout(300)}else if(await shown(pg,'#ai-panel [data-ai=setdone]'))await pg.click('#ai-panel [data-ai=setdone]');
  return s}
export async function aiTeam(pg){if(!await shown(pg,'#ai-panel [data-ai=team]')&&await there(pg,'#nc-plus'))await pg.click('#nc-plus');await pg.click('#ai-panel [data-ai=team]')}
