/* ================= a condominium from the kit form: what a facility is, by its name and its kind =================
   Kits give fine names: "Garden Court" is a garden, "Pool Deck" is a deck, "Paw Garden" is for pets. The LAST noun of a name says what the thing is. The kind that the form gives outranks the
   name, and the name then only makes it finer ("a court called Pickleball Court"). Two things hold whatever the kind says: a deck, a gate, a pavilion or a terrace is never water, and a gate
   is never a guardhouse. A court is a garden court, unless a sport is named or the kind is one of a sport. */
/* the last words of a name -> its key in CF; 'room' any other room, 'gate' a gate for people, 'none' what is not drawn. The first that fits wins, so the narrow ones come first */
const KIT_NOUN=[
  ['vent',/(?:ventilation|vent|exhaust|air)(?: (?:shaft|opening|well|tower|grille?))?s?$/],['none',/(?:shaft|tank)s?$/],['gate',/(?:gate|turnstile|(?:pedestrian|side) entrance)s?$/],
  ['guard',/(?:guard ?(?:house|post|room)|security (?:post|house)|sentry)s?$/],['drop',/(?:drop ?-?off(?: (?:point|area|porch|canopy|plaza|court|lobby))?|porte ?-?coch\S*|lay ?-?by|arrivals?(?: (?:court(?:yard)?|plaza|area|canopy|garden|square))?|entrance (?:court|plaza))$/],
  ['bin',/(?:bin|refuse|rubbish|waste|recycling) ?(?:cent(?:re|er)|room|point|store|chamber)?s?$/],['substation',/(?:sub ?-?station|transformer(?: room)?)s?$/],['genset',/(?:gen ?-?set|generator(?: room| set)?)s?$/],
  ['bikes',/(?:bicycles?|bikes?|cycles?)(?: (?:park(?:ing)?|bays?|racks?|lots?|stands?|stores?|rooms?))?$/],['wash',/car ?-?wash(?:ing)?(?: (?:bay|area|point))?s?$/],
  ['beds',/(?:herb|flower|floral|vegetable|community|edible|spice) (?:garden|bed)s?$/],
  ['pets',/\b(?:pet|dog|paw|canine)\S*(?: \S+)? (?:corner|run|park|garden|area|play|lawn|zone|playground|club)s?$|\bpets?$/],
  ['splash',/(?:splash(?: (?:pad|zone|area|park|deck))?|water ?play(?: area)?|aqua ?play|spray (?:park|zone|pad))s?$/],
  ['kids',/(?:kid|child(?:ren)?|toddler|tot|baby|wading|play|splash|junior|paddling)\S* (?:splash )?pools?$/],
  ['jacuzzi',/(?:jacuzzi|whirlpool|hot ?tub)s?(?: (?:alcove|corner|pool|deck|cove|bay))?$|(?:spa|hydro\S*|bubble|massage|wellness|plunge|cold|hot|thermal|onsen|revitali[sz]\S+|therap\S+) (?:(?:spa|bubble|jet) )?pools?$|hydro ?spa(?: (?:bay|cove))?$/],
  ['leisure',/(?:leisure|family|lagoon|resort|relaxation|island|infinity|reflective|reflecting|active) pools?$|aqua(?:tic)? gym$/],['lap',/(?:lap|main|swimming|olympic|competition|\d+ ?m(?:etre)?) pools?$|^pool$/],['leisure',/pools?$/],
  ['games',/(?:table tennis|ping ?-?pong|billiards?|snooker|pool table)(?: (?:room|area|corner))?$/],
  ['tennis',/tennis(?: courts?)?$/],['badminton',/badminton(?: courts?)?$/],['pickle',/pickle ?-?ball(?: courts?)?$/],['basketfull',/full(?: size)? basket ?-?ball courts?$/],['room',/squash(?: courts?)?$/],
  ['basket',/(?:basket ?-?ball(?: half)?|half|multi ?-?purpose|sports?|games?|ball|futsal|netball|volley ?-?ball|street ?-?ball|hard) courts?$|basket ?-?ball$/],
  ['fitness',/(?:out ?-?door|alfresco|garden|open ?-?air) (?:gym|fitness|exercise)(?: (?:corner|area|station|arena|zone|deck))?s?$|(?:fitness|exercise|calisthenics?) (?:corner|station|area|zone|garden|lawn|alcove|deck|court|terrace|park)s?$|calisthenics?$/],
  ['yogaroom',/(?:yoga|dance|pilates|wellness|barre) (?:room|studio)s?$/],['yoga',/(?:yoga|tai ?-?chi|pilates|meditation) ?(?:deck|lawn|corner|court|pavilion|area|sanctuary|garden|terrace|platform)s?$|\b(?:yoga|tai ?-?chi)$/],
  ['bbq',/(?:b ?\W?b ?\W?q|barbe[cq]ue|grill)s?(?: (?:pit|pavilion|area|corner|terrace|deck|alcove|station|bar|patio))?s?$/],
  ['play',/(?:play ?ground|play ?(?:area|zone|deck|corner|park|house|garden)|tree ?house|(?:kid|child(?:ren)?|toddler|tot)\S* (?:play|corner|(?:adventure )?zone|adventure)|\bplay)s?$/],
  ['hammock',/hammocks?(?: (?:garden|deck|cove|grove|corner|lawn|alcove|area))?$/],['swing',/swings?(?: (?:seat|garden|alcove|corner|cove|chair))?s?$/],
  ['sun',/(?:sun ?(?:bathing |tanning )?(?:deck|terrace)|sun ?-?loungers?|deck ?chairs?|parasols?)s?$|^sun lounge$/],
  ['pond',/(?:pond|fountain|water ?falls?|cascade|water (?:feature|wall|curtain|jet)|stream|rill|lake)s?$/],
  ['tdeck',/(?:deck|board ?walk|jetty|bridge|walkway|tree ?-?top walk|canopy walk|stair(?:s|way|case)?|steps|platform|pool ?-?side|water ?bed)s?$/],
  ['childcare',/(?:child ?-?care|early childhood)(?: development)?(?: cent(?:re|er))?s?$|kindergarten$/],
  ['games',/(?:games?|entertainment|recreation|play) (?:room|corner|zone|lounge)s?$|simulators?$/],['sauna',/(?:sauna|steam ?rooms?|steam)s?$/],['changing',/(?:chang\S+|shower) rooms?$/],
  ['clubhouse',/club ?-?house(?: (?:\S+ )?wing)?s?$/],['office',/(?:management|estate|mcst) (?:office|room)?s?$/],['letters',/(?:letter|mail) ?box(?:es)?(?: lobby)?$|parcel \S+$/],['shops',/(?:shop|retail unit|caf\S|mini ?mart|restaurant)s?$/],
  ['function',/(?:function|party|dining|event|banquet|multi ?-?purpose|karaoke|private dining|meeting|theat\S+|screening) ?(?:room|hall|suite|studio)s?$|karaoke$|gourmet kitchen$|club dining$/],
  ['gym',/\bgym(?:nasium)?s?$|weights? room$/],['lounge',/(?:lounge|library|reading (?:room|nook|corner)|lobby|reception|study (?:room|lounge)|co-?working\S*(?: \S+)?)s?$/],
  ['walkpath',/(?:jog\S*|running) ?(?:path|track|trail|loop)s?$|(?:foot ?path|walking (?:path|trail))s?$/],
  ['lawn',/(?:lawn|green|camping ground|field|meadow)s?$/],['gcourt',/(?:court(?:yard)?|plaza|square|patio|piazza|quad)s?$/],
  ['pavilion',/(?:pavilion|gazebo|cabana|pergola|alcove|canopy|\bhut|\bpods?|bower|shelter)s?$/],
  ['planted',/(?:garden|grove|orchard|walk|trail|lane|terrace|cove|haven|veranda|sanctuary|forest|park|trellis|arbou?r|green ?wall|planters?)s?$/],
  ['room',/(?:room|studio|hall|suite|rest ?room|toilet|\bwc|lavatory|arena|salon|\bspa|bar|library|kitchen|club|vista|observatory|office)s?$/]];
/* the kinds a form may use (FORM, and the page's own finer ones) -> what they are. soft: a kind so general that the name may say another thing of the open ground */
const KIT_KINDS={pool:'leisure',childrens_pool:'kids',spa:'jacuzzi',jacuzzi:'jacuzzi',gym:'gym',clubhouse:'clubhouse',function_room:'function',lounge:'lounge',bbq:'bbq',playground:'play',lawn:'lawn',garden:'planted',tennis:'tennis',court:'basket',yoga:'yoga',pavilion:'pavilion',sauna:'sauna',steam:'sauna',reading:'lounge',reading_alcove:'pavilion',games:'games',pets:'pets',guardhouse:'guard',dropoff:'drop',bin_centre:'bin',substation:'substation',genset:'genset',bicycle:'bikes',toilet:'room',management:'office',fitness:'fitness',childcare:'childcare',gate:'gate',water:'pond',pond:'pond',courtyard:'gcourt',deck:'tdeck',room:'room',
  poolside:'tdeck',side_gate:'gate',sky_garden:'planted',sky_terrace:'planted',multi_court:'basket',squash:'room',table_tennis:'games',golf:'games',climbing:'play',karaoke:'function',theatre:'function',guard_house:'guard',arrival:'drop',mgmt_office:'office',water_tank:'none',letterbox:'letters',study_room:'lounge',dining:'function',shop:'shops',changing:'changing',function:'function',other:null};
const KIT_WET=/^(?:lap|leisure|kids|jacuzzi|splash)$/,KIT_SOFT=/^(?:planted|lawn|pavilion|gcourt|tdeck|yoga|pond)$/,KIT_SPORT=/^(?:tennis|basket|basketfull|badminton|pickle)$/;
/* the thing a name ends in, or null. Numbers, letters and what comes after a comma or "with" are no part of it; words in brackets are asked when the name itself does not say */
function kitNoun(name){let t=String(name||'').toLowerCase().replace(/[\u2018\u2019]/g,"'").replace(/_/g,' ');const br=[...t.matchAll(/\(([^()]*)\)/g)].map(m=>m[1]);t=t.replace(/\([^()]*\)/g,' ').replace(/ with .*$/,'').replace(/ (?:near|next to|beside|under|by) .*$/,'');
  const tidy=s=>{s=s.replace(/[^a-z0-9'& -]+/g,' ').replace(/\s+/g,' ').trim();for(let g=0;g<3;g++)s=s.replace(/ (?:no\.? ?)?(?:\d{1,3}[a-z]?|[a-z]|i{2,3}|iv|east|west|north|south|male|female)$/,'');return s},ask=s=>{s=tidy(s);if(!s)return null;const q=KIT_NOUN.find(q=>q[1].test(s));return q?q[0]:null};
  const P=t.split(/[,/]| at /).map(ask);let k=P.find(Boolean)||null;if(!k||k==='room'){const b=br.map(ask).find(q=>q&&q!=='room');if(b)k=b;else if(!k)k=br.map(ask).find(Boolean)||null}return k}
/* {cf: its key in CF or null, kind: how it is placed, size: when the app has no such piece}. sort: the finer kind of the kit's page */
function kitFacOf(k,name,sort){const key=s=>String(s||'').toLowerCase().trim().replace(/[ -]+/g,'_'),own=s=>{s=key(s);return Object.prototype.hasOwnProperty.call(KIT_KINDS,s)?KIT_KINDS[s]:Object.prototype.hasOwnProperty.call(KIT_SCF,s)?KIT_SCF[s]:s&&Object.prototype.hasOwnProperty.call(CF,s)?s:undefined};
  let K=own(sort);if(K==null)K=own(k);if(K==null&&k&&key(k)!=='other')K=cfKey(k);const N=kitNoun(name),isR=q=>!!q&&(q==='room'||!!(CF[q]&&CF[q].room));let c=K;
  if(!K)c=N||cfKey(name)||null;else if(N&&N!==K){
    if(N==='none'||N==='gate')c=N;else if(KIT_WET.test(K))c=KIT_WET.test(N)?(N==='leisure'?K:N):/^(?:tdeck|sun|pond|gcourt)$/.test(N)||N==='pavilion'&&!/(?:alcove|cove|pods?)\W*\w?$/i.test(name)||N==='planted'&&/(?:terrace|garden|walk|trail)s?\W*\w?$/i.test(name)?N:K;
    else if(KIT_SPORT.test(K))c=KIT_SPORT.test(N)?N:K;else if(KIT_SOFT.test(K))c=K==='yoga'&&N==='yogaroom'?N:N==='bbq'||K==='pavilion'?(/^(?:tdeck|sun|bbq|hammock|swing|gate|beds|pets|play|fitness|yoga|splash)$/.test(N)?N:K):isR(N)||KIT_WET.test(N)||KIT_SPORT.test(N)||N==='pavilion'||(N==='gcourt'||N==='planted'||N==='lawn')&&K==='yoga'?K:N;
    else if(K==='gym')c=N==='fitness'?N:K;else if(K==='play')c=/^(?:pets|splash|games|function)$/.test(N)||N==='room'?N:K;else if(/^(?:substation|genset|bin)$/.test(K))c=/^(?:substation|genset|bin)$/.test(N)?N:K;else if(K==='guard')c=K;
    else if(isR(K))c=K==='room'&&isR(N)?N:K==='clubhouse'||!isR(N)||N==='room'||N==='lounge'&&K!=='lounge'?K:N}
  /* a name the table does not know is asked of the page's own words, and is a room when they do not know it either */
  if(!c){const s=KIT_SCF[kskFacKind(name)];c=s&&!KIT_WET.test(s)&&!KIT_SPORT.test(s)?s:'room'}
  if(c==='none')return{cf:null,kind:'none'};if(c==='gate')return{cf:null,kind:'gate',size:[1200,150]};if(c==='walkpath')return{cf:null,kind:'path'};
  if(c==='room')return Object.assign({cf:null,kind:'room'},/rest ?room|toilet|\bwc\b|powder|lavatory|nursing|shower/i.test(name)?{size:[5000,3500]}:{});
  const F=CF[c];if(!F)return{cf:null,kind:'room'};return{cf:c,kind:F.path?'path':F.room?'room':CF_COURT[F.sh]?'court':KIT_CFK[c]||'lawn'}}
