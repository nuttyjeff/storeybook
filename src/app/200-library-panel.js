/* ================= library panel ================= */
let libCat='All',libQ='',placeLib=null;
function libIcon(l){
  if(l.shape==='set'){const s=28/Math.max(l.w,l.d);let h='';
    l.comps.forEach(c=>{const li=LIB.find(z=>z.code===c.code&&z.shape!=='set');if(!li)return;const o=Object.assign({},li,{x:0,y:0,r:0});h+=`<g class="it ${catCls(li.cat)}" transform="translate(${c.x} ${c.y}) rotate(${c.r||0})">${shapeSVG(o)}</g>`});
    return `<svg viewBox="-17 -17 34 34" aria-hidden="true"><g transform="scale(${s})">${h}</g></svg>`}
  const door=/^door/.test(l.shape);const m=Math.max(l.w,l.d),s=(door?14:26)/m;const o=Object.assign({},l,{x:0,y:0,r:0});
  return `<svg viewBox="-17 -17 34 34" aria-hidden="true"><g class="it ${catCls(l.cat)}" transform="translate(0 ${door?-7:0}) scale(${s})">${shapeSVG(o)}</g></svg>`;
}
/* the library is a tree: discipline, then group, then item. An item's discipline comes from its own `discipline` column if it has one, else from its category (ceiling items are split by what they are). The category itself is untouched, because it drives behaviour (ceiling plan, cores, site). */
const DISC=['Architecture','C&S','Mechanical','Electrical','IT','Site','Custom'];
const CEIL_AT={cctv:['Electrical','Security'],cctvb:['Electrical','Security'],fan:['Mechanical','ACMV'],fcu:['Mechanical','ACMV'],fcuw:['Mechanical','ACMV'],grille:['Mechanical','ACMV'],grillr:['Mechanical','ACMV'],spr:['Mechanical','Fire protection'],det:['Electrical','Fire alarm'],panel:['Electrical','Lighting'],linear:['Electrical','Lighting'],dl:['Electrical','Lighting'],pend:['Electrical','Lighting'],pir:['Electrical','Lighting'],spk:['Electrical','Public address'],wap:['IT','Network'],acp:['Architecture','Acoustic ceiling'],baffle:['Architecture','Acoustic ceiling']};
const CAT_GRP={IT:'Racks and cooling',Site:'Site works',Core:'Stairs, lifts and shafts'};
const CAT_DISC={Services:'Mechanical',Plant:'Mechanical',Column:'C&S',IT:'IT',Electrical:'Electrical',Site:'Site',Custom:'Custom','Solar PV':'Mechanical'};
function libAt(l){if(l.disc)return[l.disc,l.grp||l.cat];if(l.cat==='Ceiling'&&CEIL_AT[l.shape])return l.grp?[CEIL_AT[l.shape][0],l.grp]:CEIL_AT[l.shape];return[CAT_DISC[l.cat]||'Architecture',l.grp||CAT_GRP[l.cat]||l.cat]}
/* the ceiling sprinkler head and grilles the library had before devices that sit on runs: no longer offered for new placements (owner, 19 Dec 2026), as long as
   the library has the device that replaces each. The rows stay in the library, so plans that use them, the AI's place command and a CSV export are as before */
const LIB_OLD={SPR:'SPRH',GRS600:'DIFS',GRR600:'GRLR'};
const libHidden=l=>!!LIB_OLD[l.code]&&LIB.some(x=>x.code===LIB_OLD[l.code]);
const libHay=l=>{const a=libAt(l);return(l.name+' '+l.code+' '+l.cat+' '+a[1]+' '+a[0]).toLowerCase()};
/* tools that live in the library beside the items they belong with: a row that starts a drawing tool instead of placing an item */
const PV_IC={path:'<path d="M8 21c0-6-3-7 1-11 2-2 2-4 1-7M15 21c0-5-3-6 1-10 2-2 2-5 1-8"/>',paved:'<path d="M4 7l9-3 7 6-2 9H6z"/><path d="M5 12l14 1M12 4.5 11 19"/>'};
const LIB_BEAM_IC='<path d="M3 7h18v4H3zM6 11v9M18 11v9"/>';
const LIB_TOOLS=[{tool:'trunk',name:'Services',sub:'Ducts, pipes, cable tray, trunking · draw a run',disc:'Electrical',grp:'Services',/* other words Search finds it by (not shown) */al:'trunk|trunking|cable trunking|duct|ducts|ducting|pipe|pipes|pipework|sprinkler|cable tray|containment|chilled water|drainage',hay:'trunk trunking duct ducts ducting pipe pipes pipework sprinkler chilled water drainage cable tray containment ceiling services run mechanical plumbing',icon:'<svg viewBox="-17 -17 34 34" aria-hidden="true"><rect x="-13" y="-4.5" width="26" height="9" rx="1.5" fill="currentColor" fill-opacity=".14" stroke="currentColor" stroke-width="1.6"/><path d="M-13 0h26" fill="none" stroke="currentColor" stroke-width="1.2" stroke-dasharray="3 3"/></svg>',title:'Services: pick the system in Details (ducts, pipes, cable tray, trunking), then click points along the run on the plan; Enter to end.'},
  {tool:'beam',name:'Beam',sub:'Under the slab, from column to column · draw a line',disc:'C&S',grp:'Structure',al:'beam|beams|girder|framing',hay:'beam beams girder framing structure structural slab',icon:'<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.6">'+LIB_BEAM_IC+'</svg>',title:'Beam: click from column to column on the plan; Enter to end. Width and depth are in Details.'},
  {tool:'path',name:'Path',sub:'Footpath, walkway, pavement · draw a line',disc:'Site',grp:'Paths and paving',al:'footpath|walkway|pavement|sidewalk',hay:'path footpath walkway pavement sidewalk pedestrian concrete pavers asphalt gravel timber deck covered walkway linkway paving',icon:'<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.6">'+PV_IC.path+'</svg>',title:'Path: click along its middle; Enter to end. Width and finish are in Details.'},
  {tool:'paved',name:'Paved area',sub:'Plaza, forecourt, parade square · draw its outline',disc:'Site',grp:'Paths and paving',al:'plaza|square|parade square|hardstanding',hay:'paved area paving plaza square parade square forecourt courtyard hardstanding concrete pavers pavement patio asphalt gravel timber deck',icon:'<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.6">'+PV_IC.paved+'</svg>',title:'Paved area: click its corners, the first one again to close, or drag a rectangle. The finish is in Details.'},
  {tool:'walltype',name:'Wall type',sub:'Brick, block, glass, drywall',disc:'Architecture',grp:'Walls',al:'wall material|fire rating|sound rating',hay:'wall type walls brick block blockwork concrete drywall gypsum partition glass glazed material fire rating sound rating',icon:'<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M3 5h18v14H3zM3 12h18M9 5v7M15 12v7"/></svg>',title:'Wall type: pick a type in Details, then click a wall, or inside a room for all its walls'}];
const libToolHay=t=>(t.name+' '+t.hay+' '+t.grp+' '+t.disc).toLowerCase();
function libToolStart(k){if(tool===k){setTool('select');return}setTool(k);if(PHONE()&&P.lib){P.lib=false;savePrefs();applyDrawers()}}
const libShut=new Set();let libFirst=true;
function renderLib(){
  if(libFirst){libFirst=false;if(P.libDisc)libCat=P.libDisc}
  const at=LIB.map(libAt),T=tplAll(),rank=d=>{const i=DISC.indexOf(d);return i<0?DISC.length:i};
  const ds=[...new Set(at.map(a=>a[0]).concat(T.map(t=>t.disc),LIB_TOOLS.map(t=>t.disc)))].sort((a,b)=>rank(a)-rank(b));
  if(libCat!=='All'&&!ds.includes(libCat))libCat='All';
  $('#lib-cats').innerHTML=['All'].concat(ds).map(c=>`<button type="button" class="chip${c===libCat?' on':''}" data-cat="${esc(c)}">${esc(c)}</button>`).join('');
  const q=libQ.toLowerCase();let html='';
  ds.forEach(d=>{if(libCat!=='All'&&d!==libCat)return;const groups=new Map();
    LIB.forEach((l,i)=>{if(at[i][0]!==d||libHidden(l))return;if(q&&!libHay(l).includes(q))return;const g=at[i][1];if(!groups.has(g))groups.set(g,[]);groups.get(g).push(i)});
    const tp=T.filter(t=>t.disc===d&&(!q||(t.name+' room template '+d).toLowerCase().includes(q)));
    const lt=LIB_TOOLS.filter(t=>t.disc===d&&(!q||libToolHay(t).includes(q)));
    if(!groups.size&&!tp.length&&!lt.length)return;let n=tp.length+lt.length;groups.forEach(ix=>n+=ix.length);
    const dk='d:'+d,dShut=!q&&libShut.has(dk);
    html+=`<button type="button" class="lib-disc" data-lk="${esc(dk)}" aria-expanded="${!dShut}"><span class="tw">${dShut?'▸':'▾'}</span>${esc(d)}<span class="n">${n}</span></button>`;if(dShut)return;
    groups.forEach((ix,g)=>{const k='g:'+d+'/'+g,shut=!q&&libShut.has(k);
      html+=`<button type="button" class="lib-cat" data-lk="${esc(k)}" aria-expanded="${!shut}"><span class="tw">${shut?'▸':'▾'}</span>${esc(g)}<span class="n">${ix.length}</span></button>`;if(shut)return;
      ix.forEach(i=>{const l=LIB[i];const sub=l.shape==='set'?`${l.comps.length} items · ${fmt(l.w)} × ${fmt(l.d)} · ${esc(l.code)}${l.missing?' · missing items':''}`:`${fmt(l.w)} × ${fmt(l.d)} · ${esc(l.code)}`;
        html+=`<button type="button" class="lib-row${placeLib===l?' on':''}" draggable="true" data-li="${i}" title="Click, then click on the plan to place. Or drag onto the plan.">${libIcon(l)}<span><span class="nm">${esc(l.name)}</span><br><span class="sz">${sub}</span></span></button>`})});
    [...new Set(lt.map(t=>t.grp))].forEach(g=>{const k='g:'+d+'/'+g,shut=!q&&libShut.has(k),l=lt.filter(t=>t.grp===g);
      html+=`<button type="button" class="lib-cat" data-lk="${esc(k)}" aria-expanded="${!shut}"><span class="tw">${shut?'▸':'▾'}</span>${esc(g)}<span class="n">${l.length}</span></button>`;
      if(!shut)l.forEach(t=>{html+=`<button type="button" class="lib-row lib-tool${tool===t.tool?' on':''}" data-ltool="${t.tool}" title="${esc(t.title)}">${t.icon}<span><span class="nm">${esc(t.name)}</span><br><span class="sz">${esc(t.sub)}</span></span></button>`})});
    if(tp.length){const k='g:'+d+'/Room templates',shut=!q&&libShut.has(k);
      html+=`<button type="button" class="lib-cat" data-lk="${esc(k)}" aria-expanded="${!shut}"><span class="tw">${shut?'▸':'▾'}</span>Room templates<span class="n">${tp.length}</span></button>`;
      if(!shut)tp.forEach(t=>{html+=`<button type="button" class="lib-tpl" data-tpl="${esc(t.code)}" title="A whole room with its contents. Click to set it up and place it."><svg viewBox="-17 -17 34 34" aria-hidden="true"><rect x="-13" y="-10" width="26" height="20" fill="none" stroke="currentColor" stroke-width="1.6"/><rect x="-9" y="-6" width="5" height="12" fill="currentColor" opacity=".45"/><rect x="-2" y="-6" width="5" height="12" fill="currentColor" opacity=".45"/><rect x="5" y="-6" width="5" height="12" fill="currentColor" opacity=".45"/></svg><span><span class="nm">${esc(t.name)}</span><br><span class="sz">${esc(t.user?`${fmt(t.w)} × ${fmt(t.h)} · ${t.items.length} items · saved`:t.sub||'room template')}</span></span></button>`})}});
  $('#lib-list').innerHTML=html||'<p class="muted">Nothing in the library matches that search.</p>';
}
$('#lib-q').addEventListener('input',e=>{libQ=e.target.value;renderLib()});
$('#lib-cats').addEventListener('click',e=>{const b=e.target.closest('[data-cat]');if(b){libCat=b.dataset.cat;P.libDisc=libCat==='All'?'':libCat;savePrefs();renderLib()}});
$('#lib-list').addEventListener('click',e=>{const hk=e.target.closest('[data-lk]');if(hk){const k=hk.dataset.lk;if(libShut.has(k))libShut.delete(k);else libShut.add(k);renderLib();const n=[...document.querySelectorAll('#lib-list [data-lk]')].find(x=>x.dataset.lk===k);if(n)n.focus({preventScroll:true});return}const tb=e.target.closest('[data-tpl]');if(tb){tplOpen(tb.dataset.tpl);return}const lt=e.target.closest('[data-ltool]');if(lt){libToolStart(lt.dataset.ltool);return}const b=e.target.closest('[data-li]');if(!b)return;const l=LIB[+b.dataset.li];if(placeLib===l){setTool('select');return}if(!!P.rcp!==libCeil(l))setRCP(libCeil(l),true);placeLib=l;placeRot=0;placeFlip=false;setTool('place');renderLib();if(PHONE()&&P.lib){P.lib=false;savePrefs();applyDrawers()}});
$('#lib-list').addEventListener('dragstart',e=>{const b=e.target.closest('[data-li]');if(!b)return;e.dataTransfer.setData('text/osk-lib',b.dataset.li);e.dataTransfer.effectAllowed='copy'});
$('#lib-imp').addEventListener('click',()=>$('#f-lib').click());
$('#f-lib').addEventListener('change',async e=>{const f=e.target.files[0];e.target.value='';if(f)importLib(await csvText(f),f.name)});
/* Excel's plain CSV is in the letters of Windows, not UTF-8: read that way when UTF-8 gives nothing but broken letters */
async function csvText(f){const t=await f.text();if(!t.includes('\ufffd')||/[\u0080-\uffef]/.test(t.replace(/\ufeff/g,'')))return t;try{return new TextDecoder('windows-1252').decode(await f.arrayBuffer())}catch(e){return t}}
/* the items of the library that are the person's own, added or priced, and that a new list does not hold, holds as another item under the same code, or holds without the price */
function libLost(next){const def=new Set(defLib().map(l=>l.code));return LIB.filter(l=>{const own=!def.has(l.code);return(own||l.rate!=null)&&!next.some(q=>q.code===l.code&&(!own||q.name===l.name)&&(l.rate==null||q.rate!=null))})}
function importLib(text,name){try{const said={out:0,tiny:0,thin:0},next=libFromCSV(text,said),lost=libLost(next),n=lost.length,rows=k=>`${k} row${k>1?'s were':' was'} left out`;
  if(n&&!confirm(`Replace the whole library with the ${next.length} item${next.length>1?'s':''} in ${name}?\n\n${n} item${n>1?'s':''} you added, imported or priced ${n>1?'are':'is'} not in that file, or ${n>1?'stand':'stands'} there as another item or without the price, and will be lost: ${lost.slice(0,5).map(l=>l.name).join(', ')}${n>5?` and ${n-5} more`:''}. This cannot be undone. Export CSV first if you want to keep ${n>1?'them':'it'}.`))return toast('Nothing was imported. The library is as it was.');
  const codes=new Set(next.map(l=>l.code)),gone=defLib().filter(l=>!codes.has(l.code)&&LIB.some(q=>q.code===l.code)).length;LIB=next;saveLib();libCat='All';renderLib();toast([`Loaded ${LIB.length} item${LIB.length===1?'':'s'} from ${name}`,gone?`They replace the library: ${gone} built-in item${gone>1?'s are':' is'} not in this file. Reset library brings the built-in list back`:'',said.out?`${rows(said.out)}: no name, or no width and depth`:'',said.tiny?`${rows(said.tiny)}: under 10 mm both ways. Sizes must be in millimetres`:'',said.thin?`${said.thin} item${said.thin>1?'s are':' is'} under 10 mm one way: check the size is in millimetres`:'',LIB.some(l=>l.missing)?'Some sets list items that are not in this CSV':''].filter(Boolean).join('. '))}catch(err){toast(err.message)}}
$('#lib-exp').addEventListener('click',async()=>{const r=await saveText('furniture-library.csv','\ufeff'+libToCSV(LIB),'text/csv','.csv','CSV file');if(r)toast('Library exported')});
$('#lib-reset').addEventListener('click',()=>{{const def=new Set(defLib().map(l=>l.code)),mine=LIB.filter(l=>!def.has(l.code)).length;if(mine&&!confirm(`Reset the library to the built-in list?\n\n${mine} item${mine>1?'s':''} you added or imported will be removed. This cannot be undone. Export CSV first if you want to keep them.`))return}LIB=libFromCSV(libBuiltIn());store.del('osk-lib');renderLib();toast('Library reset to the built-in list')});

