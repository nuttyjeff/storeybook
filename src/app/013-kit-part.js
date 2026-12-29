/* ================= the part of the app for a condominium's sales kit, a script of its own =================
   590-kit-*, 591-kit-* and 468-homes-e-change.js are some 650 KB that only somebody who draws from a sales kit, or changes the type of a drawn home, needs. On the website they are one of the parts
   that come a little later (013-parts.js, src/parts.js).
     The part uses the app's names as they are. The other way round is this list only: what the app asks of the part goes through KITX, filled by 591-kit-z.js. Another name of the part used in
     the app stops the web build */
const KITX={};
/* true once the part is here, false when it cannot be fetched */
const kitPart=()=>partGet('kit');
/* a condominium in a sentence, or homes to change, is read by the part: words to wait for it with, from the assistant's box and from the start card */
const kitAwait=q=>!partHere('kit')&&/condo|apartment|flats?\b|homes?\b|sales kit|\bhdb\b|\bbto\b|\bresidential\b/i.test(q);
function kitOpen(files){return partRun('kit',()=>KITX.kskOpen(files))}
/* the part has run: the bar of a half drawn condominium, and what Details says of a home */
function kitCame(){try{if(S&&S.bld&&(S.bld.kitd||S.bld.kit))renderFloorUI();if(homesOn())renderInspector()}catch(e){console.error(e)}}
