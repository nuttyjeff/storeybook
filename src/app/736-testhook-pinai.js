/* test hooks for pins answered by the connected AI (582-pin-ai.js; dev build only) */
/*@dev-only*/if(window.__osp)Object.assign(window.__osp,{PINAI,PINAI_WORDS,pinAiOn:()=>pinAiOn(),pinAiWho:()=>pinAiWho(),pinAiCmds:(c,lv)=>pinAiCmds(c,lv||curLv()),pinAiText:(id,say,full)=>{const p=pinAskFind(id),q=say||pinAtStrip(p.text);return pinAiText(p,pinPlace(p),q,full)}});/*@end-dev-only*/
