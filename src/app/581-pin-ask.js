/* ---------- pins that call the assistant (23 Dec 2026) ----------
   Owner: "add a function for pins/comments where i call @ai assistant to tell it where exactly i want something fixed".
   A review pin (260-inspector.js) already carries a comment, a thread and a Resolved tick. Here a pin's comment is handed to the assistant together with
   the exact place: the floor, the point, the room it is in and the things at or near it. "@ai" in the comment and Enter sends it, and so does the button
   "Send to assistant" under the comment. In this first slice the app does the work itself, with no AI and nothing sent, whether or not an AI is connected: delete, move or turn the thing at
   the pin, rename the room, and on a building the planner made, make the room bigger or smaller or remove it (through 579-ai-words.js). What it cannot do
   is never guessed: the pin is marked "could not" and the reply says why. The change shows as the usual preview with Accept and Undo. The outcome is written
   on the pin only when the person presses Accept, in the same undo step as the change, so nothing saved before that says it was accepted.
     pinAtHas(t), pinAtStrip(t)   "@ai", "@assistant", "@ai assistant" in a comment
     pinAskRead(text, place)      pure: {k:'cmd'|'room'|'which'|'ask'|'no', ...}        (test/tools/pin-suite.mjs scores it with no browser)
     pinPlace(pin)                the place on the open floor; pinPlaceSay(place) the one line a person reads before sending
     pinAsk(id, text)             the hand-over;  pinAskState(pin) -> open | ask | wait | done | failed
   Starting values, not rules (PINASK): things within 1.5 m count as near and at most 8 are listed; two things within 200 mm of each other in distance are
   asked about and never chosen between; a wall within 600 mm is "the wall here" and a pin within 100 mm of its middle is on it; a pin dragged more than 200 mm is about what
   is under it now; the view zooms to 3 m round the pin; the comment handed over is cut at
   600 characters and the note kept on the pin at 300; "rotate" with no angle is the Rotate button's 90 degrees; a move is refused beyond 100 m. */
const PINASK={reach:1500,max:8,wall:600,onwall:100,zoom:3000,say:600,note:300,tie:200,step:90,far:100000};
const PINASK_AT=()=>/(^|[^\w@])@(?:ai[ -]?assistant|assistant|ai)(?![\w@])/ig;
const pinAtHas=t=>PINASK_AT().test(String(t||''));
const pinAtStrip=t=>String(t||'').replace(PINASK_AT(),'$1 ').replace(/\s+/g,' ').replace(/^[\s,:;.\-–]+/,'').replace(/[\s,:;\-–]+$/,'').trim();
const pinOne=w=>String(w).toLowerCase().replace(/(ch|sh|ss|x)es$/,'$1').replace(/ies$/,'y').replace(/([^s])s$/,'$1');
const pinPlural=n=>{n=String(n).toLowerCase();return /[^aeiou]y$/.test(n)?n.slice(0,-1)+'ies':/(?:s|x|ch|sh)$/.test(n)?n+'es':n+'s'};
const pinMm=v=>{v=Math.round(v);return v>=1000&&v%100===0?(v/1000)+' m':v+' mm'};
const PINASK_CAN='At a pin the app can do these itself, for free: delete, move ("move this 500 left") or turn the thing the pin is on or nearest to; rename the room ("rename this room to Library"); and on a building the planner made, make the room bigger or smaller, or remove it.';
/* the app answers a pin itself when no AI is connected, when the Built in tab is picked, or when a person presses "Let the app do it"; with an AI connected pins go to it (582) */
const PINASK_HELD='Your connected AI was not asked, so no request was used. To ask it, pick its tab in the assistant and send the pin again.',PINASK_HELD2='Your connected AI was not asked, so no request was used. To ask it, press Send to assistant under the pin.';
const pinAskLive=()=>{try{return aiIsP()||wordsLive()}catch(e){return false}};
/* a thing in another room carries where it is (other: "in Store"), and is never chosen over one in the pin's own room, nor without asking */
const pinTag=q=>q.other?Object.assign({},q,{name:`${q.name} (${q.other})`}):q,pinOnWall=pl=>!!(!pl.on&&pl.wall&&pl.wall.on&&pl.wall.room);
const pinWallSay=pl=>`the wall here is a side of the room ${pl.wall.room}, not a wall of its own. The app can remove the whole room ("remove this room"), not change one side of it`;
/* the thing a request with no name in it is about: what this pin changed last time (while the pin is still where it was then), else what the pin is on, else the one thing
   in the pin's own room that is clearly nearest. null: none, or two as near as each other, or the pin is on a wall */
function pinFirst(pl){if(pl.last)return pl.last;if(pl.on)return pl.on;const N=pinOnWall(pl)?[]:(pl.near||[]).filter(q=>!q.other);if(!N.length)return null;return N.length===1||N[1].d-N[0].d>PINASK.tie?N[0]:null}
/* the place in one line, as a person reads it under the comment before sending */
function pinPlaceSay(pl){if(!pl)return'';const L=[],N=pl.near||[],t=pinFirst(pl);if(pl.floor)L.push(pl.floor);L.push(pl.room?pl.room.name:'not in a room');
  if(pl.last)L.push('changed last time: '+pl.last.name);else if(pl.on)L.push('on: '+pl.on.name);else if(pinOnWall(pl))L.push('on: the wall of '+pl.wall.room);else if(t)L.push(`nearest: ${t.name}, ${pinMm(t.d)} away`);
  const rest=[...new Set(N.filter(q=>!t||q.id!==t.id).map(q=>q.kind+(q.other?` (${q.other})`:'')))].slice(0,4);if(rest.length)L.push('near: '+rest.join(', '));else if(!t)L.push('nothing within '+pinMm(PINASK.reach));return L.join(' · ')}
/* words made plain: lower case, manners left out */
function pinWords(t){let s=' '+String(t||'').toLowerCase().replace(/[’`]/g,"'").replace(/(\d),(\d{3})(?!\d)/g,'$1$2')+' ';const polite=/\b(?:pls|plz|please|kindly|can you|could you|would you|can u|could u|will you)\b/.test(s);
  s=s.replace(/\b(?:pls|plz|please|kindly|thanks|thank you|thx|can you|could you|would you|can u|could u|will you|i want to|i'd like to|i would like to|we want to|we need to|i need to|need to|want to|just|now|go ahead and|hey|hi)\b/g,' ');if(polite)s=s.replace(/\?/g,' ');
  return s.replace(/[.!,;:]+(?=\s|$)/g,' ').replace(/\b(?:right|over|just) (here|there)\b/g,'$1').replace(/\s+/g,' ')}
/* a note or a question, more than one change, or more than one thing: never read as a change */
const PINASK_NOT=/\?|\b(?:don't|dont|do not|never|not|no|shouldn't|should|why|what|how|who|when|where|whether|is|are|was|were|can we|could we|shall we|maybe|perhaps|or|if|unless|check|confirm|ask|consider|think|wonder|instead|before|after|until|then|and|also|plus|but|except|all|every|each|both|these|those|them|everything|so that|because)\b/;
const PINASK_FILL=/^(?:this|that|the|it|its|here|there|a|an|of|at|on|in|by|to|from|pin|spot|point|over|one|thing|item|object|more|again|further|another|back|bit|little|slightly|some|way|side|my|our|me|for|with)$/;
const PINASK_ROOMW=/^(?:room|space|area|place|office|zone)$/;
const pinNoun=r=>String(r).split(' ').filter(w=>w&&!PINASK_FILL.test(w)).map(pinOne);
const pinFits=(q,W)=>{const nm=String(q.name||'').toLowerCase().split(/[^a-z0-9]+/).filter(Boolean).map(pinOne),kw=(q.words||[]).concat([q.kind]).map(pinOne);return W.every(w=>kw.includes(w)||nm.includes(w))};
const pinDirOf=(pl,q)=>{const dx=(+q.cx||0)-pl.x,dy=(+q.cy||0)-pl.y;return Math.abs(dx)>=Math.abs(dy)?(dx<0?'to the left':'to the right'):(dy<0?'above':'below')};
const pinLabels=(pl,L)=>{const d=L.map(q=>pinDirOf(pl,q));return L.map((q,i)=>`${q.name}, ${d[i]}${L.some((z,j)=>j!==i&&z.name===q.name&&d[j]===d[i])?', '+pinMm(q.d)+' away':''}`)};
/* the thing a request is about: {t} one, {which:[...]} several that fit as well as each other, {far:[...]} only in another room, so it is asked about, {no:why} */
function pinTarget(pl,W){const N=pl.near||[],near=()=>N.length?` Near it: ${[...new Set(N.map(q=>q.name))].slice(0,5).join(', ')}`:'';
  /* out of those that fit: the pin's own room first; on the wall between two rooms neither side comes first */const from=F=>{const wall=pinOnWall(pl),own=F.filter(q=>!q.other),L=wall||!own.length?F:own;if(wall&&F.length>1)return{which:F.slice(0,4)};const E=L.filter(q=>q.d-L[0].d<=PINASK.tie).slice(0,4);return L[0].other?{far:E}:E.length>1?{which:E}:{t:L[0]}};
  if(!W.length){const t=pinFirst(pl);if(t)return{t};if(pinOnWall(pl))return{no:pinWallSay(pl)+(N.length?`. For something else near the pin, name it: "${pinOne(N[0].kind)}" (${[...new Set(N.map(q=>pinTag(q).name))].slice(0,3).join(', ')})`:'')};if(!N.length)return{no:`nothing is within ${pinMm(PINASK.reach)} of this pin. Put the pin on the thing, or drag it there`};return from(N)}
  /* "the left chair", "the chair on the right": the side of the pin it is on, as the plan is seen */const POS={left:'to the left',right:'to the right',top:'above',above:'above',upper:'above',bottom:'below',below:'below',lower:'below'},side=W.filter(w=>POS[w]).map(w=>POS[w]);if(side.length){const W2=W.filter(w=>!POS[w]),G=N.filter(q=>q.d>0&&side.every(d=>pinDirOf(pl,q)===d)&&(!W2.length||pinFits(q,W2)));const own=G.filter(q=>!q.other),L=own.length?own:G;if(L.length===1)return L[0].other?{far:L}:{t:L[0]};if(L.length>1)return{which:L.slice(0,4)}}
  const F=N.filter(q=>pinFits(q,W));if(!F.length)return{no:`I see no ${W.join(' ')} within ${pinMm(PINASK.reach)} of this pin.${near()}`};
  const inn=F.filter(q=>q.d===0);if(inn.length===1)return{t:inn[0]};if(inn.length>1)return{which:inn.slice(0,4)};
  return from(F)}
/* a door or a window moved along its wall: '' when the whole of it still stands in a wall, else why not. runs: the lengths of wall in line with it */
function pinRunOut(q,m){const R=q.runs;if(!m||!R||!R.length)return'';const h=q.half,c=q.c,to=c+m,s=m<0?-1:1;if(R.some(r=>to-h>=r[0]-1&&to+h<=r[1]+1))return'';let far=0;R.forEach(r=>{if(r[1]-r[0]>=2*h)far=Math.max(far,((s>0?r[1]-h:r[0]+h)-c)*s)});far=Math.floor(far/10)*10;
  if(far>=Math.abs(m))return`that would put the ${q.kind} across the place where another wall meets this one. Try a little less, or a little more`;return`that would take the ${q.kind} past the end of its wall. `+(far>0?`It can go ${pinMm(far)} that way at most`:'It is already at the end that way')}
/* a room change for the planner's own reader (579): only when it reads the whole of it as one change to that room */
function pinRoomText(pl,text,ops){const R=wordsRead(text),a=R.acts[0];if(R.miss.length||R.acts.length!==1||a.k!=='room'||!ops.includes(a.op)||pinOne(a.name)!==pinOne(pl.plan.name))return null;return{k:'room',text,name:pl.plan.name,op:a.op}}
/* the comment and the place, read: one of
     {k:'cmd',cmds,ids,say}        commands the app already has (500-ai-commands.js), for the things named by id
     {k:'room',text,name,op}       a room change, in words the planner's reader takes
     {k:'which',ask,opts:[{label,res}]}   more than one thing fits: a button each, nothing done yet
     {k:'ask',ask,opts}            a question back (how far, or a change that touches more than this room)
     {k:'no',why}                  not something the app does at a pin */
function pinAskRead(text,pl){const raw=String(text||'').trim(),NO=why=>({k:'no',why}),room=pl.room,LOCK='the rooms are locked on this plan. Unlock them with the padlock button, then send it again';
  const pick=(W,mk)=>{const T=pinTarget(pl,W);if(T.no)return NO(W.includes('wall')&&pl.wall&&pl.wall.room?pinWallSay(pl):T.no);const M=(T.which||T.far||[]).map(pinTag);
    if(M.length===1){const r=mk(M[0]);return r.k==='no'?r:{k:'ask',ask:`The nearest ${T.far[0].name} is ${T.far[0].other}, not in ${pl.room.name}, where this pin is. That one? Nothing has changed yet.`,opts:[{label:M[0].name,res:r}]}}if(M.length){const lab=pinLabels(pl,M);return{k:'which',ask:`More than one thing fits at pin ${pl.no}. Which one? Nothing has changed yet.`,opts:M.map((q,i)=>({label:lab[i],res:mk(q)}))}}return mk(T.t)};
  const inRoom=W=>{const w=W.filter(x=>!PINASK_ROOMW.test(x));if(!room)return NO('this pin is not inside a room');const nm=String(room.name||'').toLowerCase().split(/[^a-z0-9]+/).map(pinOne);return w.every(x=>nm.includes(x))?null:NO(`this pin is in ${room.name}, not in a ${W.join(' ')}`)};
  /* ---- rename: the new name is kept as typed ---- */
  {const sb=/^((?:this|that)\s+(?:room|space|area|place|office|zone))\s+(?:should|shall|is to|needs to|must)\s+be\s+(?:called|named|renamed(?:\s+to)?)\s+(.+?)[\s.!]*$/i.exec(raw),m=sb?[0,'rename',sb[1]+' to '+sb[2]]:/^(?:(?:please|pls|plz|kindly|can you|could you|would you)\s+)*(rename|re-name|call|name|label)\s+(.+?)[\s.!]*$/i.exec(raw);
    if(m){const strict=!/^re/i.test(m[1]),rest=m[2];let k=/^(.*?)\s+(?:to|as)\s+(.+)$/i.exec(rest)||/^(.*?)\s*[:=]\s*(.+)$/.exec(rest)||/^((?:this|that|the|it)(?:\s+(?:room|space|area|place|office|zone|one))?)\s+(.+)$/i.exec(rest);
      if(k&&(!strict||/^(?:this|that)\s+(?:room|space|area|place|office|zone)$/i.test(k[1].trim()))){const W=pinNoun(pinWords(k[1])),name=k[2].trim().replace(/^["“'‘]+|["”'’]+$/g,'').trim().slice(0,60);
        if(!name)return{k:'ask',ask:'What is the new name? Type it here.'};if(W.length>3)return NO('I did not follow what to rename');
        const rn=()=>{if(pl.locked)return NO(LOCK);if(name===room.name)return NO('the room is already called that');return{k:'cmd',cmds:[{do:'set',id:room.id,name}],ids:[room.id],say:`Renamed the room ${room.name} to ${name}`}},th=q=>({k:'cmd',cmds:[{do:'set',id:q.id,name}],ids:[q.id],say:`Renamed ${q.name} to ${name}`});
        if(W.some(w=>PINASK_ROOMW.test(w)))return inRoom(W)||rn();
        if(!W.length){if(!room)return pl.on?th(pl.on):NO('this pin is not inside a room, so there is no room to rename');if(pl.on)return{k:'which',ask:`Rename which one at pin ${pl.no}? Nothing has changed yet.`,opts:[{label:'The room '+room.name,res:rn()},{label:pl.on.name,res:th(pl.on)}]};return rn()}
        return pick(W,th)}
      if(!strict)return{k:'ask',ask:'What is the new name? Type it here, such as "to Library".'}}}
  const s=pinWords(raw).replace(/\b(?:is|are|feels|looks|seems)(?: a bit| a little| far| way| much)? too\b/,' too').replace(/\bhalf (?:a |of a )?(?:metre|meter|m)\b/g,'500 mm').replace(/\b(?:a|one) (?:metre|meter)\b/g,'1000 mm').replace(/\b(left|right|up|down) and (?=(?:\d|left|right|up|down))/g,'$1 ');if(PINASK_NOT.test(s))return NO('I read that as a note or a question, or as more than one change. Ask for one change at this pin, such as "delete this" or "move this desk 500 left"');
  const V={del:/\b(?:delete|remove|erase|scrap|take (?:(?:this|that|it) )?(?:out|away)|get rid of|lose)\b/,mov:/\b(?:move|shift|nudge|push|slide|pull|bring)\b/,rot:/\b(?:rotate|turn|spin)\b/,add:/\b(?:add|put|insert|draw|install|make (?:a|an|another) )\b/},
    SIZE=/\b(?:bigger|larger|smaller|wider|narrower|enlarge|shrink|grow|double|twice|halve|half|too (?:small|big|large|tight|cramped)|more space|more room|less space|resize|increase|reduce)\b|\d ?(?:m2|sqm|m²|sq ?m)\b|\bfor \d+\b|\b\d+[- ](?:people|seater|seats?)\b/,
    DIST=/(\d+(?:\.\d+)?) ?(mm|cm|metres?|meters?|m)? (?:more |further )?(?:to |towards? )?(?:the )?(left|right|up|down)(?:wards?)?\b/g,DIST2=/\b(left|right|up|down)(?:wards?)? (?:by |another )?(\d+(?:\.\d+)?) ?(mm|cm|metres?|meters?|m)?(?= |$)/g;
  const has=k=>V[k].test(s),n=['del','mov','rot','add'].filter(has);if(n.length>1)return NO('that reads as more than one change. Ask for one at a time');
  let verb=n[0]||'';if(!verb){DIST.lastIndex=0;DIST2.lastIndex=0;if(DIST.test(s)||DIST2.test(s))verb='mov';else if(SIZE.test(s))verb='size';else if(pl.last&&/\b(?:more|further)\b/.test(s))verb='mov'}DIST.lastIndex=0;DIST2.lastIndex=0;
  if(verb==='add')return NO('adding something at a pin is not built yet'+(pl.planned?'. For a room, type it in the assistant ("add a meeting room") and the planner places it':''));
  const REF=/\b(?:this|that|the) (?:room|space|area|place|office|zone)\b/;
  /* ---- a room made bigger or smaller, or given a size: the planner's own change ---- */
  const roomSize=asRoom=>{if(!room)return NO('this pin is not inside a room');if(!pl.plan)return NO(pl.planned?`${room.name} is not one of the rooms in the planner's brief, so the planner cannot change it`:'rooms are resized by the planner, and this plan was not made by it. Drag the room\'s walls instead');
    const nm=pl.plan.name.toLowerCase(),th=pl.last||pl.on;let t2;if(REF.test(s)||asRoom)t2=REF.test(s)?s.replace(REF,nm):s.replace(/\b(?:this|that|it)\b/,nm);
    else if(/\b(?:this|that|it)\b/.test(s)){if(th){const r=roomSize(true);return r.k==='no'?NO(`I cannot resize ${th.name} here`):{k:'ask',ask:`"This" could be ${th.name} or the room ${room.name}. The app can resize the room, not ${th.name}. Nothing has changed yet.`,opts:[{label:'Resize the room '+room.name,res:r}]}}t2=s.replace(/\b(?:this|that|it)\b/,nm)}
    else t2=nm+' '+s;
    t2=t2.replace(/\b(?:in |right |over )?here\b/g,' ').replace(/\s+/g,' ').trim();const R=pinRoomText(pl,t2,['size']);if(!R)return NO(pinRoomText(pl,`make ${nm} bigger`,['size'])?'I did not follow that as a size for this room. Try "make this room bigger" or "make this room 30 m2"':`the planner does not resize ${pl.plan.name} by its name. In the assistant, change what it follows from instead: for an open office that is the number of people ("120 people")`);
    const k=pl.plan.n;if(k>1)return{k:'ask',ask:`The free planner sizes rooms by kind, not one at a time: this changes ${k===2?'both':`all ${k}`} ${pinPlural(pl.plan.name)}, and it plans the floors again, so rooms may move. Nothing has changed yet.`,opts:[{label:`Change ${k===2?'both':`all ${k}`} ${pinPlural(pl.plan.name)} (free)`,res:R}]};return R};
  if(verb==='size'){const W=pinNoun(s.replace(SIZE,' ').replace(/\b(?:make|be|to|people|seats?|seater|m2|sqm|\d+(?:\.\d+)?)\b/g,' ')).filter(w=>!PINASK_ROOMW.test(w));if(W.length&&!REF.test(s))return NO(`I cannot resize ${W.join(' ')} here. The app can resize the room: "make this room bigger"`);return roomSize(false)}
  /* ---- turn ---- */
  if(verb==='rot'){let r=s.replace(V.rot,' '),deg=null,sign=1,def=false;if(/\b(?:half turn|around|upside down|other way)\b/.test(r)){deg=180;r=r.replace(/\b(?:half turn|around|upside down|other way)\b/,' ')}else if(/\bquarter(?: turn)?\b/.test(r)){deg=90;r=r.replace(/\bquarter(?: turn)?\b/,' ')}
    r=r.replace(/(-?\d+(?:\.\d+)?) ?(?:°|degrees?|degs?)?(?= |$)/,(m,v)=>{if(deg==null)deg=+v;return' '}).replace(/\b(?:anti-?clockwise|counter-?clockwise|ccw|acw|(?:to (?:the )?)?left)\b/,()=>{sign=-1;return' '}).replace(/\b(?:clockwise|cw|(?:to (?:the )?)?right)\b/,' ');
    if(deg==null){deg=PINASK.step;def=true}if(deg<0){sign=-sign;deg=-deg}if(!(deg>0&&deg<360))return{k:'ask',ask:'The angle is a number between 1 and 359. Send it again, such as "rotate this 45".',again:true};
    const W=pinNoun(r);if(W.length>3)return NO('I did not follow what to turn');if(W.some(w=>PINASK_ROOMW.test(w)))return NO('a room is not turned from a pin');
    return pick(W,q=>q.fx?NO(LOCK):!q.turn?NO(q.ax?`a ${q.kind} is turned with its wall. I can delete it, or move it along the wall`:`a ${q.kind} cannot be turned here`):{k:'cmd',cmds:[{do:'rotate',id:q.id,rotation:(((+q.r||0)+sign*deg)%360+360)%360}],ids:[q.id],say:`Turned ${q.name} ${deg}° ${sign<0?'anticlockwise':'clockwise'}${def?' (the Rotate button\'s step)':''}`})}
  /* ---- delete ---- */
  if(verb==='del'){const W=pinNoun(s.replace(V.del,' '));if(W.length>3)return NO('I did not follow what to delete');
    if(W.some(w=>PINASK_ROOMW.test(w))){const bad=inRoom(W);if(bad)return bad;
      if(pl.plan){const nm=pl.plan.name.toLowerCase(),k=pl.plan.n,one=pinRoomText(pl,k>1?`remove 1 ${nm}`:`remove ${nm}`,['remove']);if(!one)return NO('the planner\'s reader does not take that room\'s name');
        return k>1?{k:'ask',ask:`There are ${k} ${pinPlural(pl.plan.name)}. The free planner can take one out${pl.plan.each?' on each floor':''}, and it chooses which: it may not be the one under this pin. It plans the floors again, so rooms may move. Nothing has changed yet.`,opts:[{label:`Remove one ${nm}${pl.plan.each?' a floor':''} (free)`,res:one}]}:one}
      if(pl.planned)return NO(`${room.name} is not one of the rooms in the planner's brief: the planner draws it itself, so it is not removed here`);if(pl.locked)return NO(LOCK);
      return{k:'cmd',cmds:[{do:'delete',ids:[room.id]}],ids:[room.id],say:`Removed the room ${room.name}. Its walls went with it; what stood in it is still there`}}
    return pick(W,q=>q.fx?NO(LOCK):{k:'cmd',cmds:[{do:'delete',ids:[q.id]}],ids:[q.id],say:`Deleted ${q.name}`})}
  /* ---- move: left, right, up and down as seen on the 2D plan; a bare number is millimetres, as in SketchUp's Measurements box ---- */
  if(verb==='mov'){const U={mm:1,cm:10,m:1000},DV={left:[-1,0],right:[1,0],up:[0,-1],down:[0,1]},parts=[];let dx=0,dy=0,r=s.replace(V.mov,' ');const add=(v,u,d)=>{const mm=Math.round(+v*(U[String(u||'mm').replace(/^met.*/,'m')]||1));dx+=DV[d][0]*mm;dy+=DV[d][1]*mm;parts.push(`${pinMm(mm)} ${d}`);return' '};
    r=r.replace(DIST,(m,v,u,d)=>add(v,u,d)).replace(DIST2,(m,d,v,u)=>add(v,u,d));let dir='';r=r.replace(/\b(?:to |towards? )?(?:the )?(left|right|up|down)(?:wards?)?\b/,(m,d)=>{dir=d;return' '});
    if(/\d/.test(r))return NO('I did not follow the distance. Say it as "move this 500 left": a bare number is millimetres, or add mm, cm or m');
    const W=pinNoun(r);if(W.length>3)return NO('I did not follow that as a move. Say it as "move this 500 left"');if(W.some(w=>PINASK_ROOMW.test(w)))return NO('a room is not moved from a pin'+(pl.planned?': the planner places rooms':'. Select the room and drag it'));
    const mk=(mx,my,say)=>q=>{if(q.fx)return NO(LOCK);if(q.ax&&(q.ax==='none'||(q.ax==='x'&&my)||(q.ax==='y'&&mx)))return NO(`a ${q.kind} stays in its wall: ${q.ax==='none'?'on a wall at an angle it is not moved from a pin':'here it moves '+(q.ax==='x'?'left or right':'up or down')+' along it'}`);const out=q.ax?pinRunOut(q,q.ax==='x'?mx:my):'';if(out)return NO(out);return{k:'cmd',cmds:[{do:'move',ids:[q.id],dx:mx,dy:my}],ids:[q.id],say:`Moved ${q.name} ${say}`}};
    if(!parts.length){const T=pinTarget(pl,W);if(T.no)return NO(T.no);const t=T.t||(T.far&&T.far.length===1?pinTag(T.far[0]):null);if(!dir||!t)return{k:'ask',ask:'Which way and how far? Type it here, such as "500 left". Left, right, up and down are as you see the plan; a bare number is millimetres. Nothing has changed yet.'};
      const O=[100,500,1000].map(v=>({label:pinMm(v),res:mk(DV[dir][0]*v,DV[dir][1]*v,`${pinMm(v)} ${dir}`)(t)})),ok=O.filter(o=>o.res.k!=='no');if(!ok.length)return O[0].res;
      return{k:'ask',ask:`How far ${dir}?${t.other?` This is ${t.name}.`:''} Press one, or type the distance here, such as "250": a bare number is millimetres. Nothing has changed yet.`,opts:ok}}
    /* "move this left", then "500 left": the same direction said twice is one */if(dir&&!(parts.length===1&&parts[0].endsWith(' '+dir)))return NO('I read one distance but two directions. Give each direction its distance: "500 left, 300 up"');if(Math.abs(dx)>PINASK.far||Math.abs(dy)>PINASK.far)return NO('that is further than 100 m, which I take as a slip. A bare number is millimetres');if(!dx&&!dy)return NO('those distances cancel out, so nothing would move');
    return pick(W,mk(dx,dy,parts.join(' and ')))}
  return NO('I did not follow that as a change the app can make at a pin')}
/* ---- in the app ---- */
const pinAskFind=id=>(S.pins||[]).find(q=>q&&q.id===id)||null;
const pinNotes=()=>{try{const e=$('#p-notes');if(e&&!e.hidden)renderNotes(true)}catch(e){console.error(e)}};
/* the Review tab drawn again round the box somebody is typing in: every other pin is replaced, and of the pin with the cursor only its status, its button and its thread */
function pinNotesPart(el,h){const a=document.activeElement,t=document.createElement('template'),idOf=n=>{const e=n.querySelector('[data-pintext]');return e?e.dataset.pintext:null};t.innerHTML=h;const old=new Map([...el.querySelectorAll('.pin-item')].map(n=>[idOf(n),n]));
  t.content.querySelectorAll('.pin-item').forEach(n=>{const o=old.get(idOf(n)),box=q=>q.querySelector('[data-pinrep]');if(!o)return;if(!o.contains(a)){box(n).value=box(o).value;o.replaceWith(n);return}
    o.className=n.className;const x=o.querySelector('.pin-ask'),y=n.querySelector('.pin-ask');if(x&&y)x.replaceWith(y);o.querySelectorAll('.pin-rep').forEach(r=>r.remove());const at=o.querySelector('.pin-reply');n.querySelectorAll('.pin-rep').forEach(r=>o.insertBefore(r,at));box(o).placeholder=box(n).placeholder;const b=o.querySelector('[data-pinrepgo]'),c=n.querySelector('[data-pinrepgo]');if(b&&c)b.textContent=c.textContent})}
function pinKind(o){if(o.t==='wall')return o.site==='road'?'road':o.site?'fence':'wall';if(o.t==='text')return'text';if(o.t==='dim')return'dimension';if(svcRun(o))return SVC_SYS[svcSys(o)].n.split(' ').pop().toLowerCase();
  if(isWin(o))return'window';if(isOpening(o))return'door';if(isCol(o))return'column';if(isBeam(o))return'beam';if(isCore(o))return /^LF/i.test(o.code||'')||/lift/i.test(o.name||'')?'lift':/^ST/i.test(o.code||'')||/stair/i.test(o.name||'')?'stair':'shaft';
  if(o.shape==='chair'||o.cat==='Seating')return'chair';if(o.cat==='Workstation')return'desk';if(isCeil(o))return /light|lamp|lumin/i.test(o.name||'')?'light':'ceiling item';if(o.cat==='Partition')return'partition';return o.t==='item'?String(o.cat||'item').toLowerCase():String(o.t||'thing')}
const PINASK_SYN={wall:['partition'],partition:['wall','screen'],text:['label','note','word','lettering'],dimension:['dim','measurement'],door:['doorway'],column:['pillar','post'],chair:['seat','stool'],desk:['workstation','table'],lift:['elevator','core'],stair:['staircase','stairway','core'],shaft:['riser','core'],light:['lamp','luminaire'],duct:['run','service'],pipe:['run','service'],main:['pipe','run','service'],branch:['pipe','run','service'],tray:['run','service'],trunking:['run','service','tray']};
/* how far a point is from a thing: 0 inside it */
function pinDist(o,x,y){try{if(o.t==='item'&&o.x!=null){const q=rotPt(x,y,o.x,o.y,-(o.r||0));return Math.hypot(Math.max(Math.abs(q[0]-o.x)-(+o.w||0)/2,0),Math.max(Math.abs(q[1]-o.y)-(+o.d||0)/2,0))}
    const seg=(P,half,closed)=>{let d=Infinity;for(let i=0;i<P.length-(closed?0:1);i++)d=Math.min(d,segDist(x,y,P[i],P[(i+1)%P.length]));return Math.max(0,d-half)};
    if(o.t==='wall'){const P=wallPathPts(o);return P.length>1?seg(P,(o.th||0)/2,!!o.closed&&!o.spline):Infinity}if(o.t==='trunk')return seg(o.pts,Math.max(20,+o.w||150)/2,false);if(o.t==='dim')return seg([o.a,o.b],0,false);
    const b=objBox(o);return Math.hypot(Math.max(b.x0-x,0,x-b.x1),Math.max(b.y0-y,0,y-b.y1))}catch(e){return Infinity}}
function pinThing(o,d){const b=objBox(o),k=pinKind(o),wall=isOpening(o)||isWallMount(o),r=((Math.round(+o.r||0)%180)+180)%180;
  return{id:o.id,kind:k,name:String(svcRun(o)?svcRunName(o):objLabel(o)).slice(0,60),d:Math.round(d),words:PINASK_SYN[k]||[],r:+o.r||0,turn:o.x!=null&&(o.t==='item'||o.t==='text')&&!wall,fx:!!fixed(o),ax:wall?(r===0?'x':r===90?'y':'none'):null,cx:Math.round((b.x0+b.x1)/2),cy:Math.round((b.y0+b.y1)/2),a:Math.round((b.x1-b.x0)*(b.y1-b.y0))}}
/* the lengths of wall in line with a door or a window, joined on to the one it stands in: how far it can slide */
function pinRuns(o,ax){const i=ax==='x'?0:1,j=1-i,at=[o.x,o.y],c=at[i],L=[];try{wallRuns().forEach(r=>{if(r.curve||!r.b||Math.abs(r.a[j]-r.b[j])>5||Math.abs(r.a[j]-at[j])>r.t/2+60)return;L.push([Math.min(r.a[i],r.b[i]),Math.max(r.a[i],r.b[i])])})}catch(e){}
  const S0=L.filter(r=>c>=r[0]-1&&c<=r[1]+1);for(let k=0;k<L.length;k++){const n=L.filter(r=>!S0.includes(r)&&S0.some(q=>r[0]<=q[1]+1&&r[1]>=q[0]-1));if(!n.length)break;S0.push(...n)}return S0}
/* the place of a pin on the open floor (the caller opens the pin's floor first). lite: for the line under the comment, drawn with the Review tab: it
   leaves out what the planner knows of the room, which only a send needs, so drawing the tab never touches the plan */
function pinPlace(p,lite){const x=+p.x||0,y=+p.y||0,b=S.bld&&!roofMode?S.bld:null,l=b?bldLevel(S):null,nm=b?levelNames(b):null,rm=roomAt(x,y),L=[];
  S.objs.forEach(o=>{if(!o||o.t==='room'||!visible(o)||!pickable(o))return;const d=pinDist(o,x,y);if(d<=PINASK.reach){const q=pinThing(o,d);/* loose things only: a door, a column or a pipe belongs to more than one room */if(rm&&d>0&&(o.t==='item'||o.t==='text')&&!q.ax&&!q.fx&&!isCol(o)&&!svcRun(o)){const r=roomAt(q.cx,q.cy);if(!r)q.other='outside the rooms';else if(r.id!==rm.id)q.other='in '+String(r.name||'another room').slice(0,60)}
    if(q.ax==='x'||q.ax==='y'){q.runs=pinRuns(o,q.ax);q.c=q.ax==='x'?o.x:o.y;q.half=(+o.w||0)/2}L.push(q)}});L.sort((a,c)=>(a.other?1:0)-(c.other?1:0)||(a.d-c.d)||(a.a-c.a));
  const near=L.slice(0,PINASK.max),on=near.find(q=>q.d===0)||null;let wall=null,plan=null,last=null,planned=false;
  try{const w=wallAt([x,y],PINASK.wall);if(w&&w.src)wall={id:w.src.id,d:Math.round(w.pd),on:w.pd<=Math.max((+w.t||0)/2,PINASK.onwall),room:w.src.t==='room'?w.src.name:null}}catch(e){}
  try{const o=!lite&&!!S.bld&&typeof wordsPlanned==='function'&&wordsPlanned();planned=!!o;if(o&&rm){const rows=wordsRows(),base=String(rm.name||'').replace(/\s+\d+$/,'');let row=rows.find(r=>pinOne(r.name)===pinOne(base));
      if(!row){const k=archKind(rm.name),kin=rows.filter(r=>archKind(r.name)===k);if(kin.length===1&&!/^(other|open|core)$/.test(k))row=kin[0]}
      if(row){const br=(o.rooms||[]).find(r=>r.name===row.name);plan={name:row.name,n:Math.max(1,+row.n||0),each:!!(br&&br.per==='floor'&&(o.storeys||1)>1)}}}}catch(e){console.error(e)}
  /* a follow-up with no name in it ("500 more to the left") is about the thing this pin changed last time, while that is still on this floor and the pin is
     still where it was then. The record keeps it through a question or a could-not that came after. Dragged onto something else, the pin is about that */
  try{const a=p.ai;if(a&&a.x!=null&&Math.hypot(a.x-x,a.y-y)<=PINASK.tie&&Array.isArray(a.ids)&&a.ids.length===1){const o=byId(a.ids[0]);if(o&&o.t!=='room'&&visible(o))last=pinThing(o,pinDist(o,x,y))}}catch(e){}
  return{no:Number(pinNo(p))||0,lv:l?l.id:null,floor:l&&nm?nm[l.id]:'',x,y,room:rm?{id:rm.id,name:String(rm.name||'Room').slice(0,60),area:Math.round(Math.abs(polyArea(rm.pts))/1e5)/10}:null,on,near,wall,last,plan,planned,locked:!!S.locked,
    typical:b&&l&&!l.unique&&b.levels.filter(q=>!q.unique).length>1?b.levels.filter(q=>!q.unique).map(q=>nm[q.id]):null}}
/* ---- the pin's status. "wait" (a preview waits for Accept) and "ask" (the assistant asked something and waits for the answer) are worked out and never stored:
   until Accept the pin itself stays as it was, so no save, snapshot or export says that a change was accepted ---- */
/* the question last asked about a pin, {id,say,m,opts,ask}, while it is still in the chat */let PINQ=null;
const pinAskQ=p=>PINQ&&p&&PINQ.id===p.id&&AI.log.includes(PINQ.m)?PINQ:null;
function pinAskState(p){if(!p)return'open';if(AI.pending&&AI.pending.pin===p.id)return'wait';if(pinAskQ(p))return'ask';/* with the connected AI, or a question back from it (582) */const x=pinAiState(p);if(x)return x;if(p.done)return'done';return p.ai&&p.ai.st==='failed'?'failed':'open'}
/* the pin whose comment was opened to be written, until its sheet is closed */let pinW=null;
const pinAskCls=p=>{const s=pinAskState(p);return(/^(wait|failed|busy|asked)$/.test(s)?' '+s:'')+(pinW===p.id&&pinSel===p.id?' pin-w':'')};
/* the mark beside a pin's number on the plan: "!" for could not, "?" for a question waiting for an answer. Shape as well as colour */
const PINASK_MARK={failed:'!',busy:'…',asked:'?',ask:'?'},pinAskMark=(p,r)=>{const s=pinAskState(p),c=PINASK_MARK[s]||'';return c?`<g class="pin-bang${s==='ask'?' q':''}" transform="translate(${r*0.82},${-r*0.82})"><circle r="${r*0.56}"/><text x="0" y="0" font-size="${r*0.9}">${c}</text></g>`:''};
/* the reason in the row itself: on a phone the thread is below the edge of the sheet */
function pinWhyNot(p){const r=(Array.isArray(p.replies)?p.replies:[]).filter(q=>q&&q.ai).pop(),w=r&&/^Could not: /.test(r.text||'')?r.text.slice(11).trim():'';return'The assistant could not do this'+(!w?'. Its reply below says why.':w.length>140?`. ${w.slice(0,139)}… The rest is below.`:`. ${w}`)}
function pinAskRow(p){const st=pinAskState(p),X=pinAiRow(p,st),a=p.ai&&typeof p.ai==='object'?p.ai:null,here=!roofMode&&!p.roof&&(!S.bld||!p.lv||p.lv===curLv()),Q=st==='ask'?pinAskQ(p):null;
  const msg=X.msg||(st==='wait'?['…','Waiting for you: Accept or Undo the change shown on the plan.']:Q?['?',`${Q.ask.replace(/ ?Nothing has changed yet\.?/,'')} Answer in the assistant, or here with @ai.`]:st==='failed'?['!',pinWhyNot(p)]:a&&a.st==='done'&&p.done?['✓','Done by the assistant.']:a&&a.st==='done'?['','Done by the assistant, then reopened.']:a&&a.st==='undone'?['','The assistant\'s change was undone. The pin is still open.']:null);
  let pl=p.roof?'Roof. The app does not change the roof from a pin yet, so this stays a comment.':'';if(here&&(pinSel===p.id||visPins().length<=40)){try{pl=pinPlaceSay(pinPlace(p,true))}catch(e){console.error(e)}}
  return`<div class="pin-ask">${msg?`<div class="pin-st ${st}">${msg[0]?`<b>${msg[0]}</b>`:''}<span>${esc(msg[1])}${X.tail||''}</span></div>`:''}${pl?`<div class="pin-pl" title="The place the assistant is told about. Drag the pin to change it."><b>Place</b> ${esc(pl)}</div>`:''}${Q?'<button type="button" class="btn sm" data-pinq="1" title="Open the assistant at its question">Show the question</button>':''}${X.say||''}${X.btn||`<button type="button" class="btn sm" data-pinask="${esc(p.id)}" data-who="${esc(p.roof?'':pinAiWho())}" title="${esc(pinAiTitle())}">Send to assistant</button>`}${X.more||''}${X.who}</div>`}
{const st=document.createElement('style');st.id='pinask-css';st.textContent=`.pin-m.wait .pin-body{fill:#c77700}.pin-m.failed .pin-body{fill:#e5484d}.pin-bang{pointer-events:none}.pin-bang circle{fill:#fff;stroke:#a40e26;stroke-width:1.5px;vector-effect:non-scaling-stroke}.pin-bang.q circle{stroke:#1d3f66}.pin-bang.q text{fill:#1d3f66}.pin-st.ask b{background:#1d3f66}.pin-st.ask span{color:var(--ink)}.pin-bang text{fill:#a40e26;font-weight:800;text-anchor:middle;dominant-baseline:central}
.pin-item.wait .pin-no{background:#c77700}.pin-ask{display:flex;flex-direction:column;gap:5px;margin-top:6px}.pin-ask .btn{width:100%;justify-content:center;text-align:center}.pin-st{font-size:12px;display:flex;gap:6px;align-items:baseline;color:var(--muted)}.pin-st b{display:inline-flex;align-items:center;justify-content:center;min-width:16px;height:16px;border-radius:999px;font-size:11px;color:#fff;background:var(--muted);flex:none}
.pin-st.wait b{background:#c77700}.pin-st.failed b{background:#a40e26}.pin-st.done b{background:#1f9d55}.pin-st.wait span,.pin-st.failed span{color:var(--ink)}.pin-pl{font-size:11.5px;color:var(--muted);line-height:1.35;overflow-wrap:anywhere}.pin-pl b{font-weight:600;color:var(--ink);margin-right:3px}.pin-rep.ai{border-left-color:var(--accent)}
/* on a phone every control of a pin is a thumb's size, and the button comes straight under the comment so both show in the short sheet */@media (max-width:820px),(pointer:coarse){#p-notes#p-notes .pin-item .btn{min-height:44px!important}#p-notes .pin-ask .btn{font-size:15px;order:1}#p-notes .pin-ask .pin-st{order:0}#p-notes .pin-ask .pin-pl{order:2}#p-notes .pin-item input[data-pinrep]{min-height:44px!important}#p-notes .pin-hd label{min-height:44px}}
/* a phone held upright: while a pin's comment is being written the Review sheet keeps the height it has while typing (head.html), so the comment and its button both show, also when the keyboard is put away.*/@media (max-width:820px) and (min-height:501px){#main:has(#p-notes:not([hidden]) .pin-item.sel.pin-w) #d-insp{max-height:40vh!important}}
/* the colour key of a preview stands above the strip with Accept and Undo, not half behind it */@media (max-width:820px),(pointer:coarse) and (max-height:500px){body:has(#ai-panel.wstrip:not([hidden])) #cmp-legend{bottom:calc(132px + env(safe-area-inset-bottom,0px))}}@media (min-width:600px) and (max-height:500px){body:has(#ai-panel.wstrip:not([hidden])) #cmp-legend{bottom:calc(74px + env(safe-area-inset-bottom,0px));left:auto;right:8px;width:auto}}
#ai-wstrip[data-pinq] span{flex-basis:100%}#ai-wstrip input{flex:1 1 120px;min-width:0;min-height:44px;font-size:16px;padding:0 10px;border:1px solid var(--line);border-radius:10px;background:var(--panel);color:var(--ink)}`;document.head.appendChild(st)}
/* ---- the outcome, written on the pin ---- */
function pinAskDone(p,note,ids,via){const at=new Date().toISOString(),me=String(P.me||'').trim().slice(0,60);p.done=true;p.doneAt=at;p.doneBy=('Assistant'+(me?', accepted by '+me:'')).slice(0,80);p.ai={st:'done',at,via:via||'here'};
  const I=(ids||[]).filter(i=>typeof i==='string').slice(0,8);if(I.length)p.ai.ids=I;/* where the pin was, so that a pin dragged elsewhere is about what is there now */p.ai.x=p.x;p.ai.y=p.y;const r={by:'Assistant',at,text:String(note||'Done').slice(0,PINASK.note),ai:1};p.replies=(Array.isArray(p.replies)?p.replies:[]).concat([r]);pinAiMine(p.id,r)}
/* a follow-up on a pin already resolved that ends in a question or a could-not opens the pin again: something is waiting there. True when it did */
function pinReopen(p){if(!p.done)return false;p.done=false;delete p.doneAt;delete p.doneBy;return true}
/* what an earlier change at this pin touched, and where the pin was then, stays on the record */const pinIds=p=>p.ai&&Array.isArray(p.ai.ids)&&p.ai.ids.length?Object.assign({ids:p.ai.ids.slice()},p.ai.x!=null?{x:p.ai.x,y:p.ai.y}:{}):{};
function pinAskFail(id,why,quiet){const p=pinAskFind(id);if(!p)return;const at=new Date().toISOString(),t=('Could not: '+String(why||'').replace(/\s+/g,' ')).slice(0,PINASK.note),R=Array.isArray(p.replies)?p.replies.slice():[],z=R[R.length-1];
  checkpoint();const again=pinReopen(p);p.ai=Object.assign({st:'failed',at,via:'here'},pinIds(p));/* one line for could-not, the latest: a pin tried five times does not carry five of them */if(z&&z.ai&&/^Could not: /.test(z.text||''))R.pop();R.push({by:'Assistant',at,text:t,ai:1});p.replies=R;pinAiMine(id,R[R.length-1]);markDirty();
  if(!quiet)wordsMsg(`I could not do that at pin ${Number(pinNo(p))||''}: ${why}.\n\nNothing on the plan has changed. The pin ${again?'is open again':'stays open'}, marked "!".\n\n${PINASK_CAN}${pinAiOn()?'\n\n'+PINASK_HELD2:pinAskLive()?'\n\n'+PINASK_HELD:''}`,[{label:'Show pin',keep:true,run:()=>pinShow(id)}]);pinStage(p,AI.log[AI.log.length-1],`Pin ${Number(pinNo(p))||''}: could not`,String(why||'').replace(/^./,c=>c.toUpperCase())+'.');render();pinNotes();pinAskEnd()}
/* go to a pin: its floor, the pin selected, the view 3 m round it, its comment in the Review tab */
function pinZoom(p){if(is3D)return;const z=PINASK.zoom;fitBox({x0:p.x-z,y0:p.y-z,x1:p.x+z,y1:p.y+z});
  /* on a phone the preview strip stands over the bottom of the plan: the pin is lifted clear of it */if(PHONE()){try{const pn=$('#ai-panel .ai-panel'),sv=svg.getBoundingClientRect(),kl=$('#cmp-legend'),kt=AI.pending&&kl&&!kl.hidden?kl.getBoundingClientRect().top:innerHeight;
    /* the strip's own height, not its place on the screen: it may still be growing out of the bubble */let top=pn&&!$('#ai-panel').hidden?innerHeight-pn.offsetHeight:innerHeight;if(top<innerHeight*0.3)top=innerHeight;else if(kt>sv.top+80)top=Math.min(top,kt);
    /* held sideways there is little height: the usual margins would leave the plan a stamp */const k=(Math.min(sv.width,top-sv.top)-24)/(2*z);if(k>V.k*1.15){V.k=k;V.x=p.x-sv.width/2/k;V.y=p.y-sv.height/2/k}
    const py=sv.top+(p.y-V.y)*V.k,want=sv.top+(top-sv.top)/2;if(Math.abs(py-want)>8)V.y+=(py-want)/V.k;applyView();render()}catch(e){}}
  /* on a computer the assistant's window can stand over the middle of the plan (dragged there, or on a small screen): the pin, and what is near it, move to the widest free part beside it */
  else try{const a=$('#ai-panel');if(a.hidden)return;const r=$('#ai-panel .ai-panel').getBoundingClientRect(),sv=svg.getBoundingClientRect(),box=q=>{const e=$(q);return e&&aiVis(e)?e.getBoundingClientRect():null},lb=box('#d-lib'),ib=box('#d-insp'),a0=Math.max(sv.left,lb?lb.right:0),b0=Math.min(sv.right,ib?ib.left:innerWidth),L=[[a0,Math.min(b0,r.left)],[Math.max(a0,r.right),b0]].sort((q,z)=>(z[1]-z[0])-(q[1]-q[0]))[0],wd=L[1]-L[0];if(wd<160)return;
    const px=sv.left+(p.x-V.x)*V.k,m=Math.min(wd/2-1,PINASK.reach*V.k+24);if(px<L[0]+m||px>L[1]-m){V.x+=(px-(L[0]+L[1])/2)/V.k;applyView();render()}}catch(e){console.error(e)}}
/* a question, or a could-not: the plan stays in view beside it. On a computer the window stands at the right, over Details, as it does for a preview; on a phone it is the
   short strip at the bottom, with the same buttons and, where a distance or a name is wanted, a box to type it in */
function pinStage(p,m,head,text,box){try{if($('#ai-panel').hidden)return;if(PHONE()){if(P.insp){P.insp=false;savePrefs();applyDrawers()}pinStrip(m,head,text,box)}else if(!AI.pending)aiWinDock();pinZoom(p)}catch(e){console.error(e)}}
let pinStripM=null;
function pinStrip(m,head,text,box){wordsStrip('next');const e=$('#ai-wstrip');if(!e)return;pinStripM=m;if(!e.dataset.pinq){e.dataset.pinq='1';
    const say=()=>{const i=e.querySelector('[data-pqin]'),v=i&&i.value.trim();if(!v)return;wordsStrip(null);$('#ai-in').value=v;aiSend()};
    e.addEventListener('keydown',ev=>{if(ev.key==='Enter'&&ev.target.matches('[data-pqin]')&&!ev.isComposing){ev.preventDefault();ev.stopPropagation();say()}});
    e.addEventListener('click',ev=>{const b=ev.target.closest('[data-pq]');if(!b)return;ev.stopPropagation();if(b.dataset.pq==='say'){say();return}const q=pinStripM,a=q&&q.act&&q.act[+b.dataset.pq];if(!a||AI.busy)return;q.act=a.keep?q.act.filter(z=>z!==a):null;wordsStrip(null);aiRenderLog();a.run()})}
  e.innerHTML=`<b>${esc(head)}</b><span>${esc(text)}</span>${((m&&m.act)||[]).map((a,i)=>`<button type="button" class="btn sm${i?'':' primary'}" data-pq="${i}">${esc(a.label)}</button>`).join('')}${box?'<input type="text" data-pqin placeholder="Or type it" aria-label="Your answer"><button type="button" class="btn sm" data-pq="say">Send</button>':''}<button type="button" class="btn sm" data-ws="read">Read the reply</button><button type="button" class="btn sm" data-ws="close">Close</button>`}
/* the assistant's window steps aside for a pin's comment: whatever is written is never behind it. It folds into its bubble; Accept and Undo of a waiting preview are also above the plan */
function pinFront(){const a=$('#ai-panel');if(!a||a.hidden)return;if(PHONE()){if(!AI.pending)wordsStrip(null);aiClose();return}const r=$('#ai-panel .ai-panel').getBoundingClientRect(),e=$('#d-insp'),d=e&&aiVis(e)?e.getBoundingClientRect():null;if(d&&r.right>d.left+8&&r.left<d.right-8&&r.bottom>d.top&&r.top<d.bottom)aiClose()}
/* on a phone the comment sheet can stand over the pin that was just dropped: the plan slides up, only as far as it takes to see the pin while writing about it */
function pinPeek(id){try{const p=pinAskFind(id),sh=$('#d-insp');if(!p||!PHONE()||is3D||pinSel!==id||pinW!==id||!sh||sh.hidden)return;const sv=svg.getBoundingClientRect(),h=sh.getBoundingClientRect(),py=sv.top+(p.y-V.y)*V.k,top=Math.min(h.top,innerHeight-h.height-74),r=20;
    if(h.width<innerWidth*0.7||top-sv.top<3*r)return;const want=py>top-r?top-r-Math.min(40,(top-sv.top)/4):py<sv.top+r?sv.top+2*r:py;if(want!==py){V.y+=(py-want)/V.k;applyView();render()}}catch(e){}}
{const op=openPin;openPin=function(id){const r=op.apply(this,arguments);pinFront();pinWrite(id);return r}}
/* a pin picked on the plan shows its comment too, so the window makes room then as well, unless a preview waits in it */
svg.addEventListener('pointerdown',e=>{if(tool==='select'&&!AI.pending&&!PHONE()&&e.target.closest&&e.target.closest('[data-pin]'))setTimeout(pinFront,0)},true);
/* a moment later, not at once: a finger still on the glass would let go over the sheet that has just grown under it, and press one of its tabs */
function pinWrite(id){setTimeout(()=>{const sh=$('#d-insp'),it=$$('#p-notes textarea[data-pintext]').find(e=>e.dataset.pintext===id);if(pinSel!==id||!it||!sh||sh.hidden||$('#p-notes').hidden)return;pinW=id;it.closest('.pin-item').classList.add('pin-w');pinPeek(id)},420)}
svg.addEventListener('pointerdown',()=>{const sh=$('#d-insp');if(pinW&&sh&&sh.hidden){pinW=null;$$('#p-notes .pin-w').forEach(e=>e.classList.remove('pin-w'))}},true);
function pinShow(id){const p=pinAskFind(id);if(!p)return toast('That pin is no longer on the plan');pinGoFloor(p);pinSel=id;sel.clear();if(PHONE())pinFront();showTab('notes',true);pinFront();pinZoom(p);render();renderNotes();const it=$$('#p-notes textarea[data-pintext]').find(e=>e.dataset.pintext===id);if(it)it.closest('.pin-item').scrollIntoView({block:'nearest'});if(PHONE())pinWrite(id)}
/* ---- the hand-over ---- */
/* btn: the button's words, never an answer to the app's own question */
function pinAsk(id,text,btn){const p=pinAskFind(id);if(!p)return toast('That pin is no longer on the plan');const say=pinAtStrip(text!=null?text:p.text).slice(0,PINASK.say);
  if(!say){toast('Write what you want changed first, then send it');try{openPin(id)}catch(e){}return}
  /* a reply in the pin's thread to what the assistant asked about it: read together with the question first */if(text!=null&&!btn&&pinAskQ(p)&&!AI.busy&&!AI.pending){const Q=PINQ;PINQ=null;pinGoFloor(p);aiOpen();if(pinAnswer(Q,say))return;Q.m.act=null}
  PINAI.words.set(id,{say,text:p.text});/* the comment box lets go, or the Review tab would not redraw the pin's status and the late focus would take the cursor back */{const a=document.activeElement;if(a&&a.blur&&$('#p-notes').contains(a))a.blur();clearTimeout(pinFocT[0]);clearTimeout(pinFocT[1]);pinFocT=[]}
  if(AI.busy)return toast('The assistant is busy. Send it again when it has finished.');/* a question from the connected AI is answered or left: the box in the chat no longer goes on with it */PINAI.asked=null;
  if(AI.pending){aiOpen();wordsMsg(`A change is still showing as a preview and has not been kept. Keep it or undo it, and I go on with pin ${Number(pinNo(p))||''}.`,[{label:'Keep it and go on',run:()=>{aiAccept();pinAsk(id,text,true)}},{label:'Undo it and go on',run:()=>{/* when it is this pin's own change that is undone, its thread says so before the new words: "too far" means nothing without what went too far */const w=AI.pending,said=w&&w.pin===id&&w.pinOut?w.pinOut.note:'';aiReject();const q=pinAskFind(id);
    if(said&&q){const r={by:'Assistant',at:new Date().toISOString(),text:('Undone: '+said).slice(0,PINASK.note),ai:1},R=(q.replies||[]).slice(),i=R.length&&!R[R.length-1].ai?R.length-1:R.length;R.splice(i,0,r);q.replies=R;pinAiMine(id,r);markDirty()}pinAsk(id,text,true)}}]);if(PHONE())pinStrip(AI.log[AI.log.length-1],'A change is waiting',`Keep it or undo it, and I go on with pin ${Number(pinNo(p))||''}.`);return}
  const lost=!!(!p.roof&&S.bld&&p.lv&&!S.bld.levels.some(l=>l.id===p.lv));if(!lost)pinGoFloor(p);
  /* asked again: the buttons of the question before it go */{const Q=pinAskQ(p);if(Q){Q.m.act=null;PINQ=null}}
  if(p.roof){pinSel=id;aiOpen();aiAddMsg('me',`Pin ${Number(pinNo(p))||''} · Roof: ${say}`);pinAskFail(id,'this pin is on the roof, and the app does not change the roof from a pin yet. Select the item on the roof and change it there');return}
  const pl=pinPlace(p),line=`Pin ${pl.no}${pl.floor&&!lost?' · '+pl.floor:''}${pl.room&&!lost?' · '+pl.room.name:''}: ${say}`;pinSel=id;/* an AI is connected: the pin goes to it (582) */if(!lost&&pinAiOn())return pinAiGo(id,say,pl,line);aiOpen();
  if(lost){aiAddMsg('me',line);pinAskFail(id,'the floor this pin was on is no longer in the building. Drop a new pin on the floor you mean');return}
  /* an answer to a question an AI asked while it was connected ("500 left") is read together with the comment when it says too little alone */let R=pinAskRead(say,pl);if(R.k==='no'&&p.ai&&p.ai.st==='asked'){const c=pinAtStrip(p.text);if(c&&c!==say){const R2=pinAskRead((c+' '+say).slice(0,PINASK.say),pl);if(R2.k==='cmd'||R2.k==='room')R=R2}}pinAskDo(id,R,line,say)}
/* copy and paste mode keeps its boxes above the chat: the answer is brought into view */
function pinAskEnd(){try{if(!aiIsP())return;const l=$('#ai-log');if(l&&l.lastElementChild)l.lastElementChild.scrollIntoView({block:'nearest'})}catch(e){}}
function pinAskDo(id,R,line,say){let p=pinAskFind(id);if(!p)return toast('That pin is no longer on the plan');
  if(AI.busy||AI.pending){toast(AI.busy?'The assistant is busy.':'Keep or undo the change that is waiting first, then send the pin again.');return}
  PINQ=null;/* a button pressed later: the pin's floor is opened again */pinGoFloor(p);if($('#ai-panel').hidden)aiOpen();
  const me=()=>{if(line)aiAddMsg('me',line)},no=Number(pinNo(p))||'',seen=()=>{render();pinNotes()};
  if(R.k==='no'){me();pinAskFail(id,R.why);return}
  if(R.k==='ask'||R.k==='which'){me();const m=wordsMsg(R.ask,(R.opts||[]).map(o=>({label:o.label,run:()=>pinAskDo(id,o.res,'',say)})));PINQ=R.again?null:{id,say,m,opts:R.opts||[],ask:R.ask,box:R.k==='ask'&&(R.opts||[]).length!==1};pinStage(p,m,`Pin ${no}`,R.ask,PINQ&&PINQ.box);seen();pinAskEnd();return}
  const shown=(note,ids)=>{const q=pinAskFind(id);if(!AI.pending||!q)return false;AI.pending.pin=id;AI.pending.pinOut={note,ids};/* the planner opens the lowest floor to draw: back to the pin's own */pinGoFloor(q);/* on a phone the Review sheet steps aside: the plan and the pin show above the strip with Accept and Undo */if(PHONE()&&P.insp){P.insp=false;savePrefs();applyDrawers()}
    try{aiBar()}catch(e){}pinZoom(q);seen();pinAskEnd();return true};
  if(R.k==='room'){const n0=AI.log.length;let ok=false;try{ok=typeof wordsTry==='function'&&wordsTry(R.text,true)}catch(e){console.error(e)}
    if(!ok){me();pinAskFail(id,'the planner did not take that as a change to this room. Say it another way, such as "make this room bigger"');return}
    const m=AI.log[n0];if(m&&m.who==='me'){if(line)m.text=line;else AI.log.splice(n0,1);aiRenderLog()}const last=AI.log[AI.log.length-1],txt=last&&last.who==='ai'?last.text:'';
    if(AI.pending){/* the planner may put the room somewhere else: said plainly, since the pin stays where it was dropped */const told=()=>{const q=pinAskFind(id),r=q&&!roofMode?roomAt(+q.x||0,+q.y||0):null;if(!q||r&&pinOne(String(r.name||'').replace(/\s+\d+$/,''))===pinOne(R.name))return;last.text+=`\n\nThe planner has moved the ${String(R.name).toLowerCase()} on this floor: the pin is now ${r?'in '+r.name:'outside the rooms'}.`;aiRenderLog()};const b=/as I read it:\n((?:• .*(?:\n|$))+)/.exec(txt);shown((b?b[1].split('\n').map(t=>t.replace(/^• /,'').trim()).filter(Boolean).join('; '):'Changed by the planner')+'. The planner planned the floors again.',[]);if(R.op!=='remove')told()}
    else pinAskFail(id,(txt.split(/\n| Nothing on the plan/)[0]||'the planner did not change the plan').replace(/[.\s]+$/,''),true);return}
  if(R.k!=='cmd')return;me();const objs=(R.ids||[]).map(byId);if(!objs.length||objs.some(o=>!o)){pinAskFail(id,'the thing that was at this pin is no longer on this floor');return}
  const b=S.bld,l=b&&!roofMode?bldLevel(S):null,moves=R.cmds.some(c=>c.do!=='set'),all=moves&&objs.some(isBldObj);let share=moves&&!all&&b&&l&&!l.unique&&objs.some(isBaseObj)?b.levels.filter(q=>!q.unique).map(q=>levelNames(b)[q.id]):[];
  const pre=aiPre();let res={log:[],err:[]};const sig=JSON.stringify(S.objs);try{res=aiRun(R.cmds)}catch(e){res.err.push(String(e.message||e))}
  if(!res.log.length||res.err.length||JSON.stringify(S.objs)===sig){aiRestore(pre);pinAskFail(id,String(res.err[0]||'nothing on the plan changed').replace(/^#\d+ \w+: /,''));return}
  /* a new name: which other floors with this layout took it is read off the plan, not assumed */if(!moves&&b&&l&&!l.unique)try{syncFloorOut(S);const nm=levelNames(b),c=R.cmds[0];share=b.levels.filter(q=>q===l||!q.unique&&bldObjs(q).some(o=>o.id===c.id&&o.name===c.name)).map(q=>nm[q.id])}catch(e){console.error(e)}
  const pl=pinPlace(p),where=`at pin ${no}${pl.floor?', '+pl.floor:''}${pl.room?', '+pl.room.name:''}`,also=all?' It belongs to the whole building, so it changed on every floor it runs through.':share.length>1?` It is part of the layout that ${share.slice(0,-1).join(', ')} and ${share[share.length-1]} share, so it changed on all of them.`:'';
  AI.nextOwn=true;aiShow(pre,`${R.say} ${where}.${also}\n\nAccept keeps it and resolves the pin; Undo puts it back and leaves the pin open.\n\n${WORDS_FREE}`,res.log,[],line||say,null,0);try{wordsCount('here')}catch(e){}
  shown(R.say+(all?' (every floor)':share.length>1?` (${share.join(', ')})`:''),R.ids)}
/* ---- Accept and Undo carry the pin with them. Accept writes the outcome on the pin and keeps both in one undo step; Undo puts the plan back and keeps the previewed
   plan, with the outcome, as the Redo step (530): Redo is the person keeping it after all.
   Undo takes back what the assistant did, not what a person wrote in the Review tab meanwhile: a pin dropped, moved or deleted, a comment or a reply written while any
   preview was showing is carried over to the plan put back ---- */
function pinCarry(live,was,now){const js=JSON.stringify,W=new Map(was.map(p=>[p.id,p])),N=now.slice();let n=0;live.forEach(p=>{const w=W.get(p.id),i=N.findIndex(q=>q.id===p.id);if(!w){if(i<0){N.push(p);n++}return}if(i<0)return;
    [...new Set(Object.keys(w).concat(Object.keys(p)))].forEach(k=>{if(js(w[k])!==js(p[k])){N[i]=Object.assign({},N[i]);if(p[k]===undefined)delete N[i][k];else N[i][k]=p[k];n++}})});
  was.forEach(w=>{const i=N.findIndex(q=>q.id===w.id);if(i>=0&&!live.some(p=>p.id===w.id)){N.splice(i,1);n++}});return n?N:null}
{const sh=aiShow;aiShow=function(){const r=sh.apply(this,arguments);if(AI.pending&&!AI.pending.pins0)AI.pending.pins0=clone(S.pins||[]);return r}}
{const acc=aiAccept,rej=aiReject;
  aiAccept=function(){const q=AI.pending,id=q&&q.pin,z=id&&q.pinOut&&pinAskFind(id);if(z)pinAskDone(z,q.pinOut.note,q.pinOut.ids,q.pinOut.via);const r=acc.apply(this,arguments);if(id){PINAI.words.delete(id);try{const p=pinAskFind(id);if(p&&p.done)toast(`Changes kept and pin ${Number(pinNo(p))||''} resolved. Undo takes both back.`);render();pinNotes()}catch(e){console.error(e)}}return r};
  aiReject=function(){const w=AI.pending,id=w&&w.pin,live=w&&w.pins0?clone(S.pins||[]):null,z=id&&w.pinOut&&pinAskFind(id);if(z)pinAskDone(z,w.pinOut.note,w.pinOut.ids,w.pinOut.via);const r=rej.apply(this,arguments);
    if(live)try{const N=pinCarry(live,w.pins0,S.pins||[]);if(N){S.pins=N;markDirty();if(!id){render();pinNotes()}}}catch(e){console.error(e)}
    if(id){try{const p=pinAskFind(id);/* a pin an earlier change had already resolved keeps that record: only its follow-up was undone */if(p&&!(p.done&&p.ai&&p.ai.st==='done')){p.ai=Object.assign({st:'undone',at:new Date().toISOString()},pinIds(p));markDirty()}render();pinNotes()}catch(e){console.error(e)}}return r}}
/* ---- a question the assistant asked about a pin is answered where it was asked. While that question is the last thing in the chat, what is typed in the
   assistant's box goes on with the same pin: the missing part ("500 left", a name) is joined to the comment, "yes" presses the one button there is, "no"
   leaves it. Only when the two together read as a change at the pin: anything else typed there is an ordinary message, sent as it always was ---- */
function pinAnswer(Q,q){const p=Q&&pinAskFind(Q.id);if(!q||!p||AI.log[AI.log.length-1]!==Q.m||AI.busy||AI.pending||(AI.design&&AI.design.awaiting)||(AI.files&&AI.files.length))return false;
  const yes=/^(?:yes|y|ok|okay|yep|sure|go ahead|do it|please do)[.! ]*$/i.test(q),no=/^(?:no|n|nope|cancel|never ?mind|stop|leave it)[.! ]*$/i.test(q);
  if(no){aiAddMsg('me',q);wordsMsg('Left as it is. Nothing on the plan has changed.');render();pinNotes();return true}
  if(yes&&Q.opts.length===1){aiAddMsg('me',q);if(Q.m.act){Q.m.act=null;aiRenderLog()}pinAskDo(Q.id,Q.opts[0].res,'',Q.say);return true}
  if(yes&&Q.opts.length>1){aiAddMsg('me',q);PINQ=Object.assign({},Q,{m:wordsMsg('Which one? Press its button above, or say which side of the pin it is on, such as "the left one".')});return true}
  if(yes)return false;const both=pinAtStrip(Q.say+' '+q).slice(0,PINASK.say);let R=null;const pl=pinPlace(p);try{if((!S.bld||!p.lv||p.lv===curLv())&&!roofMode)R=pinAskRead(both,pl)}catch(e){}
  /* the app asked this itself, so the app goes on with it: the answer never goes to a connected AI, which would use a request nobody chose */if(!R||R.k==='no')return false;if(Q.m.act){Q.m.act=null;aiRenderLog()}PINAI.words.set(Q.id,{say:both,text:p.text});pinSel=Q.id;pinAskDo(Q.id,R,`Pin ${pl.no}${pl.floor?' · '+pl.floor:''}${pl.room?' · '+pl.room.name:''}: ${both}`,both);return true}
/* ---- what is said at a pin stays out of what is sent to a connected AI: the pin's line and the app's replies are marked here, and the history of the next typed message
   leaves them out (530). With an AI connected a pin's words go to it with the pin's exact place (582), once: without the place they mean nothing, and an old "could not" would stand there as a request to act on ---- */
function pinMark(f){return function(){const L=AI.log,n=L.length;try{return f.apply(this,arguments)}finally{for(let i=n;i<L.length;i++)L[i].pin=1}}}
pinAsk=pinMark(pinAsk);pinAskDo=pinMark(pinAskDo);pinAnswer=pinMark(pinAnswer);
{const send=aiSend;aiSend=function(over,shown){const Q=PINQ;PINQ=null;if(Q){try{const ta=$('#ai-in'),q=ta&&typeof over!=='string'?ta.value.trim():'';if(q&&pinAnswer(Q,q)){if(ta.value.trim()===q){ta.value='';ta.dispatchEvent(new Event('input',{bubbles:true}))}return Promise.resolve()}}catch(e){console.error(e)}
    /* the question was left unanswered: its mark goes */render();pinNotes()}
  return send.apply(this,arguments)}}
/* ---- the Review tab: "@ai" and Enter, or the button. These listen before the tab's own (260), and step in only for "@ai" or the button: without them a
   comment and a reply behave as they always did, so an ordinary review comment is never sent by accident ---- */
{const N=$('#p-notes');if(N){
  /* pressing the button leaves the cursor in the comment until the comment is handed over: letting go of it first moves the sheet on a phone, away from the finger */N.addEventListener('mousedown',e=>{if(e.target.closest&&e.target.closest('[data-pinask]'))e.preventDefault()});
  N.addEventListener('focusin',e=>{const d=e.target.dataset;if(d&&d.pintext!=null)pinWrite(d.pintext)});
  N.addEventListener('keydown',e=>{if(e.key!=='Enter'||e.shiftKey||e.ctrlKey||e.metaKey||e.altKey||e.isComposing||e.keyCode===229)return;const t=e.target,d=t&&t.dataset;if(!d)return;
    if(d.pintext!=null&&t.tagName==='TEXTAREA'&&pinAtHas(t.value)){e.preventDefault();e.stopPropagation();pinAsk(d.pintext);return}
    if(d.pinrep!=null&&pinAtHas(t.value)){e.preventDefault();e.stopPropagation();pinRepAsk(d.pinrep,t)}},true);
  N.addEventListener('click',e=>{const c=e.target.closest?e.target:null;if(!c)return;if(c.closest('[data-pinq]')){e.stopPropagation();const Q=PINQ,p=Q&&pinAskFind(Q.id);if(p){pinGoFloor(p);aiOpen();pinStage(p,Q.m,`Pin ${Number(pinNo(p))||''}`,Q.ask,Q.box)}return}const b=c.closest('[data-pinask]'),box=id=>$$('#p-notes [data-pinrep]').find(x=>x.dataset.pinrep===id);
    if(b){e.stopPropagation();const id=b.dataset.pinask,inp=box(id),p=pinAskFind(id);/* a reply with @ai still in its box is what the person means to send */if(inp&&pinAtHas(inp.value)){pinRepAsk(id,inp);return}pinAsk(id,p?pinSay(p):null,true);return}
    const g=c.closest('[data-pinrepgo]');if(g){const id=g.dataset.pinrepgo,inp=box(id);if(inp&&pinAtHas(inp.value)){e.stopPropagation();pinRepAsk(id,inp)}}},true)}}
/* a reply with @ai: into the thread and handed over. While the assistant is at work it stays in its box, or the words would be in the thread and never sent */
function pinRepAsk(id,inp){if(AI.busy)return toast(PINASK_BUSY);const v=inp.value;addReply(id);pinAsk(id,v)}
const PINASK_BUSY='The assistant is busy. Your words stay in the box: send them again when it has finished.';
