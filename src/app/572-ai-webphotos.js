/* ---- reference photos from the open web (owner, 15 Dec 2026: "why cant it find photos ... it should search the web for photos of the building") ----
   When a reference build names a building and Wikipedia and Wikimedia Commons have nothing that names it (aiRefPhotos in 570-ai-import.js answers [] or null),
   the shared AI service's /photos looks on the open web: a small web search for pages about the building (the architect's project page, the owner's site,
   news, award pages; architecture sites first, news last), then up to four large photos from those pages whose page title, heading, caption or alt text
   names it, at most two a page, that one look by Haiku judged to show the OUTSIDE of the building (functions/api/ai, webPhotos). Pictures of people, an event
   or the inside are left out; the service lists each one left out with the reason, kept here in AI.webLog for the log.
   One AI request from the daily allowance; about two and a half US cents to the owner.
   Copyright and privacy: the photos are fetched for this one request and go to the model only as reference input for it. StoreyBook stores none of them
   (not in the plan, not in the browser, not on the service) and publishes none: the user sees a small thumbnail and a link to the page each came from, in
   their own chat, which is not saved. Only the building's name goes to the service; nothing about the user is sent to any site. */
let aiRefWebFetch=null;
/* null: not looked (not the shared AI, a file on disk, an automated test, no answer); []: looked, and nothing found that names the building */
async function aiRefWebPhotos(name){if(aiRefWebFetch)return aiRefWebFetch(name);const c=aiCfg();if(!name||!aiIsC(c)||aiDirect(c)||navigator.webdriver||(!c.purl&&!/^https?:$/.test(location.protocol)))return null;
  AI.webErr='';aiState(`Looking on the web for photos of ${name}…`);const ctl=new AbortController(),tm=setTimeout(()=>ctl.abort(),60000);
  try{const r=await fetch(aiPurl(c)+'/photos',{method:'POST',headers:aiCHead(c),body:JSON.stringify({name}),signal:ctl.signal});const lf=r.headers.get('x-limit-remaining');if(lf!=null&&AI.left)AI.left.quick=+lf;if(!r.ok){/* say why, so a failure on the live site can be read from the chat (15 Dec 2026: it failed there with no reason shown) */let why='';try{const e=await r.json();why=(e&&e.error&&e.error.message)||''}catch(e){}AI.webErr=`${r.status}${why?': '+why:''}`;try{console.warn('StoreyBook web photos failed',AI.webErr)}catch(e){}return null}
    const j=await r.json(),out=[];AI.webLog={name,pages:j.pages||[],dropped:j.dropped||[],check:j.check||null};try{console.info('StoreyBook web photos',name,AI.webLog)}catch(e){}for(const p of(Array.isArray(j.photos)?j.photos:[]).slice(0,AI_MAXIMG)){const d=await aiRefJpeg(p.data,p.media);if(!d)continue;let host='the web';try{host=new URL(p.page).hostname.replace(/^www\./,'')}catch(e){}
      const file=(()=>{try{return decodeURIComponent(new URL(p.url).pathname.split('/').pop()||'')}catch(e){return ''}})();
      out.push({data:d.data,thumb:d.thumb,title:String(p.alt||p.view||file||'photo').slice(0,120),from:host,page:String(p.page_title||host).slice(0,160),pageUrl:p.page,url:p.url,web:true})}
    return out}catch(e){AI.webErr=e&&e.name==='AbortError'?'no answer within 60 s':String(e&&e.message||e).slice(0,160);try{console.warn('StoreyBook web photos failed',AI.webErr)}catch(x){}return null}finally{clearTimeout(tm)}}
/* a found picture as the JPEG the app sends (at most 1600 px), and a small thumbnail for the chat. Null if the browser cannot read it */
async function aiRefJpeg(b64,media){try{const im=new Image();await new Promise((res,rej)=>{im.onload=res;im.onerror=rej;im.src=`data:${/^image\/(png|webp|jpeg)$/.test(media)?media:'image/jpeg'};base64,${b64}`});
  const at=w=>{const k=Math.min(1,w/im.naturalWidth),cv=document.createElement('canvas');cv.width=Math.round(im.naturalWidth*k);cv.height=Math.round(im.naturalHeight*k);const x=cv.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,cv.width,cv.height);x.drawImage(im,0,0,cv.width,cv.height);return cv};
  return {data:at(1600).toDataURL('image/jpeg',0.85).split(',')[1],thumb:at(160).toDataURL('image/jpeg',0.7)}}catch(e){return null}}
/* the chat message that names the photos also shows each one small, with a link to its page: marked on the newest AI message */
function aiRefWebShow(ph){const m=[...AI.log].reverse().find(x=>x.who==='ai');if(!m||!(ph||[]).some(p=>p.web&&p.thumb))return;m.photos=ph.filter(p=>p.thumb).map(p=>({thumb:p.thumb,pageUrl:p.pageUrl,page:p.page,from:p.from}));aiRenderLog()}
{const base=aiRenderLog;aiRenderLog=function(){base();const el=$('#ai-log');if(!el||!AI.log.some(m=>m.photos))return;const rows=el.querySelectorAll(':scope > .ai-m');if(rows.length!==AI.log.length)return;
  AI.log.forEach((m,i)=>{if(!m.photos||rows[i].querySelector('.ai-refweb'))return;const d=document.createElement('div');d.className='ai-refweb';d.style.cssText='display:flex;flex-wrap:wrap;gap:6px;margin-top:6px';
    d.innerHTML=m.photos.map(p=>`<a href="${esc(/^https?:\/\//.test(p.pageUrl||'')?p.pageUrl:'#')}" target="_blank" rel="noopener noreferrer nofollow" title="${esc(p.page+' ('+p.from+')')}" style="display:flex;flex-direction:column;width:84px;font-size:10.5px;color:var(--muted);text-decoration:none"><img src="${esc(p.thumb)}" alt="${esc('Photo from '+p.from)}" style="width:84px;height:60px;object-fit:cover;border-radius:4px;border:1px solid var(--line)"><span style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${esc(p.from)}</span></a>`).join('');rows[i].appendChild(d)})}}
