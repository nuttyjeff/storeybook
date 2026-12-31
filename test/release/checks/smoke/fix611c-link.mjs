/* smoke checks: words typed while Built in, or Ollama on this computer, is the one that answers never go to Claude (1 Jan 2027). Three roads were open: another window that connects or chooses, Built in chosen from
   Copy and paste, and a card under Connection that was only looked at before a reload. The AIs are stand-ins (fix611b-link). Each fails on 73ada50 */
import {ev} from './_lib.mjs';
import {T,setup,who,say,calm,card,st,sent} from './fix611b-link.mjs';
const w=(pg,ms)=>pg.waitForTimeout(ms),Q='is the store big enough for 3 racks?';
const ask=async(pg,X)=>{X.net.length=0;await say(pg,Q);await calm(pg);return[(await st(pg)).who,sent(X).join()]};
const again=async pg=>{await pg.reload();await pg.waitForFunction(()=>window.__osp&&window.__osp.S,null,{timeout:60000});await w(pg,900);if(await ev(pg,()=>document.querySelector('#ai-panel').hidden))await pg.click('#ai-dot');await w(pg,700)};
/* another window of the same browser saves its settings: this one is told, as the browser tells it */
const other=(pg,ai,more)=>ev(pg,([ai,more])=>{const o=window.__osp,q=JSON.parse(JSON.stringify(o.P()));q.ai=Object.assign({},q.ai,ai);Object.assign(q,more);const t=JSON.stringify(q);localStorage.setItem('osk-prefs',t);window.dispatchEvent(new StorageEvent('storage',{key:'osk-prefs',newValue:t,storageArea:localStorage}))},[ai,more||{}]);
export const checks=[
T('s-fixc-windows','A second window that connects or chooses Claude does not make this one send words to it: Built in and Ollama go on answering here, also after a reload, and a choice made here works',async(pg,d,X)=>{const r=[];
  await setup(pg,[]);await other(pg,{prov:'claude',pass:'letmein',okC:true},{aiOwn:false});await w(pg,300);d.b=await ask(pg,X);r.push(/Built in/.test(d.b[0]),!d.b[1]);await again(pg);d.b2=await ask(pg,X);r.push(/Built in/.test(d.b2[0]),!d.b2[1]);
  await who(pg,'claude');d.b3=await ask(pg,X);r.push(/Claude/.test(d.b3[0]),d.b3[1]==='claude');
  await setup(pg,['claude','ollama'],'ollama');await who(pg,'ollama');await other(pg,{prov:'claude'},{aiOwn:false});await w(pg,300);d.o=await ask(pg,X);r.push(/Ollama/.test(d.o[0]),d.o[1]==='ollama');await again(pg);d.o2=await ask(pg,X);r.push(/Ollama/.test(d.o2[0]),d.o2[1]==='ollama');
  /* and other settings still pass from window to window */await other(pg,{},{hideCats:['Tree']});r.push(await ev(pg,()=>window.__osp.P().hideCats.join()==='Tree'));return r}),
T('s-fixc-paste-built','Built in chosen from Copy and paste stays chosen after a reload, and nothing is sent',async(pg,d,X)=>{await setup(pg,['claude'],'claude');await who(pg,'paste');await who(pg,'builtin');d.a=await ask(pg,X);await again(pg);d.b=await ask(pg,X);return[/Built in/.test(d.a[0]),!d.a[1],/Built in/.test(d.b[0]),!d.b[1]]}),
T('s-fixc-look','A look at the card of Claude, and a reload with it open, changes nothing in who answers',async(pg,d,X)=>{const r=[];await setup(pg,['claude','ollama'],'ollama');await who(pg,'ollama');await card(pg,'claude');await again(pg);d.o=await ask(pg,X);r.push(/Ollama/.test(d.o[0]),d.o[1]==='ollama');
  await setup(pg,['claude'],'ollama');await who(pg,'builtin');await card(pg,'claude');await again(pg);d.b=await ask(pg,X);r.push(/Built in/.test(d.b[0]),!d.b[1]);
  /* closed for good and opened later: only what was saved is there */await setup(pg,['claude','ollama'],'ollama');await who(pg,'ollama');await card(pg,'claude');await ev(pg,()=>{window.__osp.savePrefs&&window.__osp.savePrefs()});d.s=await ev(pg,()=>JSON.parse(localStorage.getItem('osk-prefs')).ai.prov);return r.concat(d.s==='ollama')})];
