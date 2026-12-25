/* ================= Tap log: an on-screen record of taps and errors, for finding faults on a phone ================= */
/* Off unless the address has #taplog (owner's iPhone, 21 Dec 2026: Accept on the AI preview showed pressed and did nothing). Nothing is sent or stored:
   a small panel at the top left lists the last 30 taps, clicks and errors, newest first, with the time since the page loaded, and whether an AI
   preview is waiting. Copy puts the log on the clipboard to paste into a message. The panel takes no taps except on its own two buttons */
if(/taplog/i.test(location.hash))(()=>{const L=[],t0=performance.now();let box=null,list=null,head=null;
  const short=e=>{if(!e||!e.tagName)return String(e&&e.nodeName||e);let s=e.tagName.toLowerCase();if(e.id)s+='#'+e.id;const c=typeof e.className==='string'?e.className.trim().split(/\s+/).slice(0,2).join('.'):'';if(c)s+='.'+c;
    const d=e.closest&&e.closest('[data-ai],[data-aip]');if(d)s+=d.dataset.ai?' [data-ai='+d.dataset.ai+']':' [data-aip='+d.dataset.aip+']';
    /* a part of a button (its icon) is named with the button it is in */const k=e.closest&&e.closest('button,a,[role=button]');if(k&&k!==e)s+=' in '+k.tagName.toLowerCase()+(k.id?'#'+k.id:'');return s};
  const draw=()=>{if(!list)return;head.textContent='Tap log · AI preview waiting: '+(typeof AI!=='undefined'&&AI.pending?'yes':'no');list.textContent=L.slice().reverse().join('\n')};
  const log=m=>{L.push(Math.round(performance.now()-t0)+' ms  '+m);if(L.length>30)L.shift();draw()};
  const make=()=>{if(box||!document.body)return;box=document.createElement('div');box.id='taplog';
    box.style.cssText='position:fixed;left:4px;top:4px;z-index:2147483000;max-width:min(92vw,420px);max-height:40vh;overflow:auto;background:rgba(10,14,20,.86);color:#fff;font:11px/1.35 ui-monospace,Menlo,monospace;border-radius:var(--r-m);padding:6px 8px;pointer-events:none';
    box.innerHTML='<div style="display:flex;gap:6px;align-items:center"><b style="flex:1"></b><button type="button" data-tl="copy" style="pointer-events:auto;font:600 13px/1 system-ui,sans-serif;padding:8px 12px;min-height:34px;background:#ffd54a;color:#111;border:0;border-radius:var(--r-pill)">Copy</button><button type="button" data-tl="close" style="pointer-events:auto;font:600 13px/1 system-ui,sans-serif;padding:8px 12px;min-height:34px;background:#ffd54a;color:#111;border:0;border-radius:var(--r-pill)">Close</button></div><pre style="margin:4px 0 0;white-space:pre-wrap;word-break:break-word"></pre>';
    head=box.querySelector('b');list=box.querySelector('pre');document.body.appendChild(box);
    box.addEventListener('click',e=>{const b=e.target.closest('[data-tl]');if(!b)return;e.stopPropagation();
      if(b.dataset.tl==='close'){box.remove();box=list=null;return}
      const txt=head.textContent+'\n'+L.slice().reverse().join('\n'),done=()=>{b.textContent='Copied'},old=()=>{const a=document.createElement('textarea');a.value=txt;document.body.appendChild(a);a.select();try{document.execCommand('copy');done()}catch(x){}a.remove()};
      try{navigator.clipboard.writeText(txt).then(done,old)}catch(x){old()}});draw()};
  if(document.body)make();else document.addEventListener('DOMContentLoaded',make);
  addEventListener('error',e=>log('ERROR '+e.message+' at '+(e.filename||'').split('/').pop()+':'+e.lineno+':'+e.colno+(e.error&&e.error.stack?' | '+String(e.error.stack).split('\n').slice(0,2).join(' | '):'')));
  addEventListener('unhandledrejection',e=>log('PROMISE '+String(e.reason&&(e.reason.message||e.reason))));
  /* each event as it starts (capture), and for touchend and click whether it was cancelled by the time it finished (a listener on window, bubbling) */
  ['touchstart','touchend','pointerup','click'].forEach(t=>{addEventListener(t,e=>{if(box&&box.contains(e.target))return;e.__tl=L.length;log(t+'  '+short(e.target))},true);
    if(t==='touchend'||t==='click')addEventListener(t,e=>{if(e.__tl==null)return;if(e.defaultPrevented)log(t+' was cancelled (preventDefault)')})});
  /* Accept and Undo of an AI preview: when they start and end, or what they throw */
  const wrap=(n,f)=>function(...a){log(n+' start');try{const r=f.apply(this,a);log(n+' end');return r}catch(x){log(n+' threw: '+(x&&x.message)+(x&&x.stack?' | '+String(x.stack).split('\n').slice(0,2).join(' | '):''));throw x}};
  aiAccept=wrap('aiAccept',aiAccept);aiReject=wrap('aiReject',aiReject);log('tap log on')})();
