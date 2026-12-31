/* smoke checks: reference photos from the open web (owner, 15 Dec 2026: "it should search the web for photos of the building"). When Wikipedia and Commons
   have nothing that names a building, the AI service's /photos (functions/api/ai/[[path]].js, webPhotos) runs a small web search, reads the pages it finds
   and sends back up to four photos that the page or the picture names the building for. Nothing leaves this machine: the pages are saved fixtures
   (test/release/fixtures/webphotos/), the pictures are made here, and Anthropic and every site are answered by a stand-in fetch */
import {ev,fakeAnthropic,fakeProxy} from './_lib.mjs';
import fs from 'node:fs';
import {AsyncLocalStorage} from 'node:async_hooks';
import sharp from 'sharp';
const ROOT=new URL('../../../../',import.meta.url);
const FX=n=>fs.readFileSync(new URL('test/release/fixtures/webphotos/'+n,ROOT),'utf8');
const service=()=>import(new URL('functions/api/ai/[[path]].js',ROOT).href);
const NAME='CMPB building in Singapore';
const ARCH='https://architects.example.sg/projects/central-manpower-base/',NEWS='https://news.example.com/2026/12/mindef-ns-home';
/* an architecture site's page of outside views, and a magazine page of photos from the opening event (owner's real test, 15 Dec 2026) */
const EARCH='https://www.e-architect.com/singapore/central-manpower-base-kranji',EVENT='https://www.defencepioneer.sg/pioneer-articles/what-you-need-to-know-about-the-new-cmpb';
/* the photo check's mocked answer, by file name: what Haiku would say each picture shows (shows: how much of the building's outside, 0-10) */
const VIEW={'cmpb-exterior-01.jpg':{outside:true,building:'yes',shows:9,why:'the whole long front with vertical fins'},'cmpb-hero.jpg':{outside:true,building:'yes',shows:8,why:'the whole front from the road'},
  'cmpb-beacon.jpg':{outside:true,building:'yes',shows:7,why:'the bronze beacon block'},'kranji-block.jpg':{outside:true,building:'unsure',shows:5,why:'a block seen from the gate'},'courtyard.webp':{outside:true,building:'yes',shows:4,why:'a courtyard facade'},
  'IMG_4521.jpg':{outside:false,building:'unsure',shows:0,why:'guests indoors at an event'},'neighbouring-tower.jpg':{outside:true,building:'no',shows:7,why:'a different tower'}};
/* the check's answer to a request: one verdict for each "Photo n: ... file NAME" label, in order */
const visionAnswer=B=>{const c=(B.messages[0]||{}).content||[];return {photos:c.filter(x=>x.type==='text'&&/^Photo \d+:/.test(x.text)).map(x=>{const n=+/^Photo (\d+)/.exec(x.text)[1],f=(/file ([^,\s]+)/.exec(x.text)||[])[1]||'';return Object.assign({n},VIEW[f]||{outside:true,building:'yes',shows:3,why:'part of the building'})})}};
/* a picture of a given size and type; the colour comes from the address, so no two addresses give the same bytes */
const pic=async(w,h,type,seed)=>{let k=0;for(const ch of String(seed))k=(k*31+ch.charCodeAt(0))>>>0;const img=sharp({create:{width:w,height:h,channels:3,background:{r:k&255,g:(k>>8)&255,b:(k>>16)&255}}});
  return new Uint8Array(await(type==='png'?img.png():type==='webp'?img.webp():img.jpeg()).toBuffer())};
/* the service's fetch, per call: each check's own stand-in, kept with the call (AsyncLocalStorage) so checks running side by side never share one */
const STAND=new AsyncLocalStorage();let wrapped=false;
const useStandIn=()=>{if(wrapped)return;wrapped=true;const prev=globalThis.fetch;globalThis.fetch=(u,o)=>{const f=STAND.getStore();return f?f(u,o):prev(u,o)}};
/* the web as the stand-in has it: Anthropic's search answer, the pages, robots.txt, a redirect to a private address, and the pictures */
async function standIn(opt={}){const seen=[],anth=[];
  const big=async(u,type)=>new Response(await pic(type==='webp'?1200:1600,type==='webp'?800:1000,type,u),{headers:{'content-type':'image/'+type}});
  const f=async(u,o={})=>{u=String(u);const h=new Headers(o.headers||{});seen.push({url:u,ua:h.get('user-agent')||'',hdrs:[...h.keys()]});
    if(u==='https://api.anthropic.com/v1/messages'){const B=JSON.parse(o.body);anth.push(B);const vision=!(B.tools||[]).length;
      if(vision){if(opt.visionDown)return new Response(JSON.stringify({type:'error',error:{type:'overloaded_error',message:'overloaded'}}),{status:529,headers:{'content-type':'application/json'}});
        return new Response(JSON.stringify({id:'m2',type:'message',role:'assistant',model:B.model,stop_reason:'end_turn',content:[{type:'text',text:JSON.stringify(visionAnswer(B))}]}),{headers:{'content-type':'application/json'}})}
      if(opt.anthropicDown)return new Response(JSON.stringify({type:'error',error:{type:'api_error',message:'overloaded'}}),{status:500,headers:{'content-type':'application/json'}});
      return new Response(JSON.stringify({id:'m1',type:'message',role:'assistant',model:B.model,stop_reason:'end_turn',content:[
        {type:'server_tool_use',id:'s1',name:'web_search',input:{query:'CMPB Singapore new building photos'}},
        {type:'web_search_tool_result',tool_use_id:'s1',content:[{type:'web_search_result',url:NEWS,title:'New Central Manpower Base opens in Kranji',encrypted_content:'x'},
          {type:'web_search_result',url:'https://heritage.example.sg/kallang',title:'Old Kallang Airport',encrypted_content:'x'},
          {type:'web_search_result',url:'https://en.wikipedia.org/wiki/Central_Manpower_Base',title:'Central Manpower Base - Wikipedia',encrypted_content:'x'},
          {type:'web_search_result',url:'https://www.example.gov.sg/files/cmpb-brochure.pdf',title:'Central Manpower Base brochure',encrypted_content:'x'}]},
        {type:'text',text:JSON.stringify({pages:[{url:EVENT,title:'What you need to know about the new CMPB'},{url:ARCH,title:'Central Manpower Base | Example Architects'},{url:EARCH,title:'Central Manpower Base, Kranji, Singapore - e-architect'},{url:'https://www.facebook.com/cmpb',title:'CMPB'},{url:'https://blocked.example.org/cmpb',title:'CMPB'},{url:'https://redirect.example.net/cmpb',title:'CMPB'},{url:'http://10.0.0.5/cmpb',title:'CMPB'},{url:NEWS,title:'MINDEF opens a new home for NS enlistees'}]})}]}),{headers:{'content-type':'application/json'}})}
    if(/\/robots\.txt$/.test(u))return /blocked\.example\.org/.test(u)?new Response('User-agent: *\nDisallow: /cmpb\n',{headers:{'content-type':'text/plain'}}):new Response('not here',{status:404});
    if(u===ARCH)return new Response(FX('architect.html'),{headers:{'content-type':'text/html; charset=utf-8'}});
    if(u===NEWS)return new Response(FX('news.html'),{headers:{'content-type':'text/html'}});
    if(u===EARCH)return new Response(FX('arch-pub.html'),{headers:{'content-type':'text/html; charset=utf-8'}});
    if(u===EVENT)return new Response(FX('event-news.html'),{headers:{'content-type':'text/html; charset=utf-8'}});
    if(u==='https://redirect.example.net/cmpb')return new Response('',{status:302,headers:{location:'http://127.0.0.1:8080/admin'}});
    if(/cmpb-dusk\.jpg$/.test(u))return new Response(await pic(500,300,'jpeg',u),{headers:{'content-type':'image/jpeg'}});/* too narrow */
    if(/\.webp$/.test(u))return big(u,'webp');
    if(/\.(jpe?g|png)$/.test(u))return big(u,/\.png$/.test(u)?'png':'jpeg');
    return new Response('not found',{status:404})};
  return {f,seen,anth}}
/* the service as Cloudflare runs it, called from the live site, with KV in memory */
async function call(W,S,env,body,o={}){useStandIn();const req=new Request('https://storeybook.pages.dev/api/ai/photos',{method:'POST',headers:{origin:o.origin||'https://storeybook.pages.dev','content-type':'application/json','x-app-pass':o.pass||'letmein','cf-connecting-ip':'203.0.113.21'},body:JSON.stringify(body)});
  const r=await STAND.run(S.f,()=>W.onRequest({request:req,env,params:{}}));let j=null;try{j=await r.json()}catch(e){}return {status:r.status,left:r.headers.get('x-limit-remaining'),j}}
const kvEnv=()=>{const kv=new Map();return {ANTHROPIC_API_KEY:'sk-test',APP_PASS:'letmein',LIMITS:{get:async(k,t)=>{const v=kv.get(k);return v==null?null:t==='json'?JSON.parse(v):v},put:async(k,v)=>{kv.set(k,String(v))}}}};

/* these watch the change while it waits, or press Accept, so they run with "Ask me before AI changes" on; the way without Accept is in ai-now.mjs, ai-now-roads.mjs and ai-now-walk.mjs */
export const askOn=/^(?:s-ai-webphotos-chat)$/;
export const checks=[
{id:'s-ai-webphotos-pick',open:false,name:'Web photos, reading a page (saved pages, no network): on the architect\'s page for "CMPB building in Singapore" the share picture, the largest picture of a srcset, a lazy-loaded picture and a picture named in its alt text are kept; the logo, menu icon, site plan, location map, small thumbnail, SVG arrow, panorama strip, director\'s headshot and footer picture are not; on a news page whose title does not name it only the photo whose caption does is kept; a page about Kallang Airport gives nothing; the search answer keeps the pages that name it and drops Wikipedia, PDFs, Facebook, private addresses and repeats; picture sizes are read from JPEG, PNG and WebP bytes; robots.txt rules are read',
  run:async()=>{const {webPhotoParts:P}=await service();
    const a=P.photoPick(NAME,FX('architect.html'),ARCH),n=P.photoPick(NAME,FX('news.html'),NEWS),o=P.photoPick(NAME,FX('other.html'),'https://heritage.example.sg/kallang');
    const ka=a.keep.map(k=>k.url),file=u=>u.split('/').pop(),fa=ka.map(file);
    const sizes={};for(const t of ['jpeg','png','webp'])sizes[t]=P.imageSize(await pic(1234,567,t,t));
    const pages=P.photoPagesFrom({content:[{type:'text',text:'Here: {"pages":[{"url":"'+ARCH+'","title":"x"},{"url":"https://en.wikipedia.org/wiki/X","title":"x"},{"url":"https://www.facebook.com/x","title":"x"},{"url":"http://192.168.1.9/x","title":"x"},{"url":"'+ARCH+'","title":"again"}]}'},
      {type:'web_search_tool_result',content:[{type:'web_search_result',url:NEWS,title:'New Central Manpower Base opens'},{type:'web_search_result',url:'https://a.example.com/b.pdf',title:'Central Manpower Base'},{type:'web_search_result',url:'https://heritage.example.sg/k',title:'Kallang Airport'}]}]},NAME).map(p=>p.url);
    const rb=P.robotsRules('User-agent: Googlebot\nDisallow: /\n\nUser-agent: *\nDisallow: /private\nAllow: /private/ok\n');
    const d={keptArch:fa,droppedArch:a.dropped.map(x=>file(x.url)+': '+x.why),archNames:a.names,keptNews:n.keep.map(k=>file(k.url)),newsNames:n.names,keptOther:o.keep.length,sizes,pages,
      safe:['https://a.example.com/x','http://127.0.0.1/','http://10.1.2.3/','https://localhost/','http://[::1]/','ftp://a.example.com/','https://u:p@a.example.com/','https://a.example.com:8443/','http://169.254.169.254/latest'].map(u=>!!P.safeUrl(u)),
      robots:rb.map(r=>(r.allow?'A ':'D ')+r.re.source),srcset:P.srcsetBest('a.jpg 400w, b.jpg 1600w, c.jpg 800w').url};
    const want=['cmpb-hero.jpg','cmpb-facade-1600x1066.jpg','courtyard.webp','cmpb-dusk.jpg','cmpb-dusk-2x.jpg'],bad=['logo.png','menu-icon.png','cmpb-site-plan.jpg','location-map.png','cmpb-aerial-150x150.jpg','arrow-right.svg','cmpb-strip.jpg','jane-tan-headshot.jpg','other-project.jpg','cmpb-facade-800x533.jpg'];
    const pass=d.archNames&&want.every(w=>fa.includes(w))&&!bad.some(x=>fa.includes(x))&&fa.length===want.length&&fa.indexOf('courtyard.webp')<fa.indexOf('cmpb-dusk-2x.jpg')
      &&!d.newsNames&&d.keptNews.length===1&&d.keptNews[0]==='kranji-block.jpg'&&d.keptOther===0
      &&d.sizes.jpeg&&d.sizes.jpeg.w===1234&&d.sizes.jpeg.h===567&&d.sizes.png.media==='image/png'&&d.sizes.png.w===1234&&d.sizes.webp.media==='image/webp'&&d.sizes.webp.w===1234&&d.sizes.webp.h===567
      &&JSON.stringify(d.pages)===JSON.stringify([ARCH,NEWS])&&JSON.stringify(d.safe)===JSON.stringify([true,false,false,false,false,false,false,false,false])
      &&d.robots.length===2&&d.robots[0]==='D ^\\/private'&&d.robots[1].startsWith('A ')&&d.srcset==='b.jpg';
    return {pass,detail:d}}},
{id:'s-ai-webphotos-service',open:false,name:'Web photos, the AI service (stand-in fetch, no network): POST /photos runs one Haiku web search (two searches at most), reads the pages it lists (not Wikipedia, Facebook, a PDF, a private address, a page robots.txt disallows, or a redirect to a private address), sends a StoreyBook User-Agent and nothing of the user\'s, and answers with up to four photos at least 700 px wide, each with its page; it counts as one AI request, a failed search is given back, no name is refused, a wrong passcode is refused',
  run:async()=>{const W=await service(),env=kvEnv(),S=await standIn();
    const r1=await call(W,S,env,{name:NAME});
    const ph=(r1.j&&r1.j.photos)||[],B=S.anth[0]||{},tool=(B.tools||[])[0]||{};
    const pagesRead=S.seen.filter(x=>!/robots\.txt$|anthropic\.com|\.(jpe?g|png|webp)$/.test(x.url)).map(x=>x.url);
    const sizes=await Promise.all(ph.map(async p=>{const m=await sharp(Buffer.from(p.data,'base64')).metadata();return {w:m.width,format:m.format,media:p.media,page:p.page}}));
    const down=standIn({anthropicDown:true}),S2=await down,r2=await call(W,S2,env,{name:NAME});
    const r3=await call(W,S,env,{name:NAME});
    const r4=await call(W,S,env,{name:' '}),r5=await call(W,S,env,{name:NAME},{pass:'nope'});
    const d={status:r1.status,left:[r1.left,r2.status,r3.left],n:ph.length,sizes,urls:ph.map(p=>p.url.split('/').pop()),model:B.model,tool:{type:tool.type,max:tool.max_uses},userMsg:JSON.stringify(B.messages),pagesRead,
      uas:[...new Set(S.seen.filter(x=>!/anthropic\.com/.test(x.url)).map(x=>x.ua))],hdrs:[...new Set(S.seen.filter(x=>!/anthropic\.com/.test(x.url)).flatMap(x=>x.hdrs))],noName:r4.status,wrongPass:r5.status,
      pages:(r1.j&&r1.j.pages||[]).map(p=>[p.url,p.read,p.names])};
    const pass=r1.status===200&&ph.length===4&&sizes.every(s=>s.w>=700&&(s.format==='jpeg'||s.format==='webp'||s.format==='png')&&[ARCH,NEWS,EARCH].includes(s.page)&&s.media==='image/'+s.format)
      &&!d.urls.includes('cmpb-dusk.jpg')&&d.model==='claude-haiku-5-5'&&d.tool.type==='web_search_20260318'&&d.tool.max===2&&d.userMsg==='[{"role":"user","content":"The building: '+NAME+'"}]'
      &&!S.seen.some(x=>/127\.0\.0\.1|10\.0\.0\.5|facebook|wikipedia|\.pdf|heritage\.example|blocked\.example\.org\/cmpb$/.test(x.url))&&S.seen.some(x=>x.url==='https://blocked.example.org/robots.txt')&&S.seen.some(x=>x.url==='https://redirect.example.net/cmpb')
      &&d.uas.length===1&&/^StoreyBook/.test(d.uas[0])&&!d.hdrs.some(h=>/cookie|x-app-pass|authorization|x-api-key|cf-connecting-ip/i.test(h))
      &&r1.left==='49'&&r2.status===502&&r3.left==='48'&&d.noName===400&&d.wrongPass===401;
    return {pass,detail:d}}},
{id:'s-ai-webphotos-outside',open:false,name:'Web photos, outside views only (owner\'s real test, 15 Dec 2026: four photos of a minister and of the inside, all from one news page): pages are read architecture site first, the architect\'s page next, news and event pages last; on a magazine page of the opening event every picture of people, a ceremony, a plaque or the inside is dropped by its alt text, caption or file name with a reason (a building named "Zed Hall" is not taken for a hall inside); an architecture site\'s outside views are kept; at most two photos are fetched from one page; one Haiku look at all the photos (no web search, at most eight pictures) drops the indoor one and the other building, and the four kept are the outside views showing most of the building first; every picture left out is listed with its reason; if the look fails, the photos that passed the text checks still come back (two a page at most)',
  run:async()=>{const {webPhotoParts:P}=await service(),file=u=>u.split('/').pop();
    const ev=P.photoPick(NAME,FX('event-news.html'),EVENT),ea=P.photoPick(NAME,FX('arch-pub.html'),EARCH);
    const order=P.photoPagesFrom({content:[{type:'text',text:JSON.stringify({pages:[{url:EVENT,title:'What you need to know about the new CMPB'},{url:NEWS,title:'MINDEF opens a new home for NS enlistees'},{url:'https://www.mindef.gov.sg/news-and-events/latest-releases/cmpb',title:'Central Manpower Base'},{url:ARCH,title:'Central Manpower Base | Example Architects'},{url:'https://www.tses.com.sg/projects/cmpb',title:'CMPB'},{url:EARCH,title:'Central Manpower Base - e-architect'}]})}]},NAME).map(p=>p.url);
    const people=[P.photoPeople({url:'https://a.example.com/zed-hall.jpg',alt:'Zed Hall from the street'},'Zed Hall'),P.photoPeople({url:'https://a.example.com/x.jpg',alt:'The main hall'},NAME),P.photoPeople({url:'https://a.example.com/x.jpg',alt:'Lobby facade at night, exterior'},NAME)];
    const verd=P.photoVerdicts({content:[{type:'text',text:'Sure: {"photos":[{"n":2,"outside":false,"building":"yes","shows":0,"why":"an indoor hall"},{"n":1,"outside":true,"building":"maybe","shows":14,"why":"front"}]}'}]},3);
    const W=await service(),env=kvEnv(),S=await standIn(),r=await call(W,S,env,{name:NAME}),j=r.j||{},ph=j.photos||[];
    const look=S.anth.filter(B=>!(B.tools||[]).length),L=look[0]||{},imgs=((L.messages||[])[0]||{content:[]}).content.filter(c=>c.type==='image');
    const per={};ph.forEach(p=>{per[p.page]=(per[p.page]||0)+1});
    const why={};(j.dropped||[]).forEach(x=>{why[file(x.url)]=x.why});
    const S2=await standIn({visionDown:true}),r2=await call(W,S2,env,{name:NAME}),ph2=(r2.j&&r2.j.photos)||[],per2={};ph2.forEach(p=>{per2[p.page]=(per2[p.page]||0)+1});
    const d={keptEvent:ev.keep.map(k=>file(k.url)),droppedEvent:ev.dropped.map(x=>file(x.url)+': '+x.why),keptArchPub:ea.keep.map(k=>file(k.url)),order,people,verd,
      looks:look.length,lookModel:L.model,lookImages:imgs.length,urls:ph.map(p=>file(p.url)),views:ph.map(p=>p.view),per,check:j.check,why,kinds:(j.pages||[]).map(p=>p.kind+(p.read?'':' (not read)')),
      fallback:{status:r2.status,n:ph2.length,per:per2,check:r2.j&&r2.j.check}};
    const pass=JSON.stringify(d.keptEvent)===JSON.stringify(['IMG_4521.jpg','neighbouring-tower.jpg'])&&['minister-unveils-plaque.jpg','cmpb-opening-01.jpg','cmpb-02.jpg','cmpb-registration-lobby.jpg','cmpb-group-photo.jpg','cmpb-medical-03.jpg'].every(f=>d.droppedEvent.some(x=>x.startsWith(f+': ')&&/people or an event|the inside/.test(x)))
      &&d.keptArchPub.length===4&&d.keptArchPub.includes('cmpb-exterior-01.jpg')
      &&JSON.stringify(order)===JSON.stringify([EARCH,ARCH,'https://www.tses.com.sg/projects/cmpb',EVENT,NEWS,'https://www.mindef.gov.sg/news-and-events/latest-releases/cmpb'])
      &&people[0]===''&&/the inside/.test(people[1])&&people[2]===''
      &&verd.length===3&&verd[0].outside===true&&verd[0].building==='unsure'&&verd[0].shows===10&&verd[1].outside===false&&verd[2]===null
      &&r.status===200&&r.left==='49'&&d.looks===1&&d.lookModel==='claude-haiku-5-5'&&d.lookImages>=4&&d.lookImages<=8
      &&JSON.stringify(d.urls)===JSON.stringify(['cmpb-exterior-01.jpg','cmpb-hero.jpg','cmpb-beacon.jpg','kranji-block.jpg'])&&Object.values(per).every(n=>n<=2)&&d.views[0]==='the whole long front with vertical fins'
      &&d.check&&d.check.checked===true&&/not an outside view/.test(why['IMG_4521.jpg']||'')&&/not this building/.test(why['neighbouring-tower.jpg']||'')&&/only 4 photos/.test(why['courtyard.webp']||'')
      &&/2 photos from this page already/.test(why['cmpb-canopy.jpg']||'')&&/people or an event/.test(why['minister-unveils-plaque.jpg']||'')
      &&r2.status===200&&ph2.length===4&&Object.values(per2).every(n=>n<=2)&&d.fallback.check&&d.fallback.check.checked===false;
    return {pass,detail:d}}},
{id:'s-ai-webphotos-chat',open:{sample:true},name:'Web photos in the chat: a reference build that Wikipedia and Commons found nothing for asks the web next; the photos found go to the model as reference pictures with a note naming each one and its web page, the chat names them and shows a small thumbnail linked to each page; with nothing on the web either, the chat says Wikipedia, Wikimedia Commons and the web were searched; the app\'s own call to /photos goes through the service and is counted; a PNG found is sent as JPEG',
  run:async(pg)=>{const F=await fakeAnthropic(),X=await fakeProxy(F.url);try{
    const png=Buffer.from(await sharp({create:{width:900,height:600,channels:3,background:{r:40,g:120,b:200}}}).png().toBuffer()).toString('base64');
    const r=await ev(pg,async([url,png])=>{const o=window.__osp,A=o.AI(),q=s=>document.querySelector(s),w=t=>new Promise(r=>setTimeout(r,t));o.P().ai={prov:'claude',okC:true,purl:url,pass:'letmein',cmodel:'claude-sonnet-5-5',loop:false};o.newTab(o.blankPlan());
      q('#ai-dot').click();await w(600);for(let i=0;i<60&&!/Connected/.test(q('#ai-conn').textContent);i++)await w(50);
      const send=async t=>{q('#ai-in').value=t;q('#ai-send').click();for(let i=0;i<200&&!A.pending;i++)await w(50);const ok=!!A.pending;if(A.pending)o.aiReject();await w(80);return ok};
      const jp=await o.aiRefJpeg(png,'image/png');
      let asked=[];o.aiRefPhotoStub(async n=>{asked.push('wiki:'+n);return[]});o.aiRefWebStub(async n=>{asked.push('web:'+n);return[{data:jp.data,thumb:jp.thumb,title:'cmpb-facade.jpg',from:'architects.example.sg',page:'Central Manpower Base | Example Architects',pageUrl:'https://architects.example.sg/projects/cmpb/',web:true}]});
      const found=await send('Build me a building identical to the CMPB building in Singapore');const msg=A.log.find(m=>/Found 1 photo of "CMPB building in Singapore" on architects\.example\.sg/.test(m.text||''));
      const link=q('#ai-log .ai-refweb a[href="https://architects.example.sg/projects/cmpb/"] img'),thumb=!!link&&/^data:image\/jpeg/.test(link.getAttribute('src'));
      o.aiRefWebStub(async n=>{asked.push('web2:'+n);return[]});const none=await send('Build me a building identical to the Zed Hall');const noneMsg=A.log.some(m=>/Found no photo that is clearly of "Zed Hall" on Wikipedia, Wikimedia Commons or the web/.test(m.text||''));
      /* the app's own request to the service: a test browser says navigator.webdriver, so it is unset for this one call */
      o.aiRefWebStub(null);Object.defineProperty(navigator,'webdriver',{get:()=>false,configurable:true});let own=null;try{own=await o.aiRefWebPhotos('CMPB building in Singapore')}finally{delete navigator.webdriver}
      o.aiRefPhotoStub(null);q('[data-ai=close]').click();o.P().ai={};return {found,msg:!!msg,thumb,none,noneMsg,asked,own,jpeg:!!jp&&/^\/9j\//.test(jp.data)}},[X.url,png]);
    const chats=F.got.filter(x=>x.b&&x.b.stream===true&&(x.b.tools||[]).some(t=>t.name==='apply_commands')),last=b=>((b.messages||[]).slice(-1)[0]||{}).content||[];
    const cm=(chats.find(c=>/CMPB building/.test(JSON.stringify(last(c.b))))||{b:{}}).b,zd=(chats.find(c=>/Zed Hall/.test(JSON.stringify(last(c.b))))||{b:{}}).b;
    const photoReq=F.got.find(x=>x.b&&x.b.model==='claude-haiku-5-5'&&(x.b.tools||[]).some(t=>t.type==='web_search_20260318'));
    const d={...r,img:Array.isArray(last(cm))?last(cm).filter(c=>c.type==='image').length:0,note:/Reference pictures: 1 photo found by searching the web for "CMPB building in Singapore" \(1: "cmpb-facade\.jpg" from the web page "Central Manpower Base \| Example Architects" \(https:\/\/architects\.example\.sg\/projects\/cmpb\/\)\)/.test(JSON.stringify(last(cm)).replace(/\\"/g,'"')),
      zedNote:/Reference pictures: none\. Wikipedia, Wikimedia Commons and the web were searched/.test(JSON.stringify(last(zd))),photosCalls:X.seen.filter(x=>x.url==='/photos'&&x.method==='POST').length,photoReq:!!photoReq};
    const pass=r.found&&r.msg&&r.thumb&&d.img===1&&d.note&&r.none&&r.noneMsg&&d.zedNote&&JSON.stringify(r.asked)===JSON.stringify(['wiki:CMPB building in Singapore','web:CMPB building in Singapore','wiki:Zed Hall','web2:Zed Hall'])
      &&Array.isArray(r.own)&&r.own.length===0&&d.photosCalls===1&&d.photoReq&&r.jpeg&&!pg.pe.length;
    return {pass,detail:d}}finally{F.close();X.close()}}},
];
