/* ================= no black shade and no white roof (27 Dec 2026) =================
   Seen by day on a garden plot, the shade in a bay and behind louvres came out nearly black: the paint of the shade, the sun's own shadow and a dark colour lay over each other. Light also comes back off the
   ledges and the walls across, so what lies in the shade keeps a part of its colour (shadeLift). And bare concrete (roofs, and the inside of a car park behind its entrance) and pale paving came out brighter than the sky:
   under a full sun and sky a surface shows about one and a half times its colour. sunTone gives them the tone they have in such light. Homes on garden ground only: every other building is drawn as before. */
const SHADE_LIFT=0.16,SUN_TONE={'#b9bcbe':'#918f88','#cfc5b0':'#a1988a'},toneOn=()=>bldView&&homesOn()&&landOn()&&!isDark();
function shadeLift(m,k){if(!m.emissive||!homesOn())return m;m.emissive=m.color.clone().multiplyScalar(k||SHADE_LIFT);m.emissiveIntensity=1;return m}
const sunTone=h=>toneOn()&&SUN_TONE[h]||h;
/* where cars stand the floor is bare concrete too: the plan's near white floor behind the entrance was the brightest thing in the picture */
const CAR_FLOOR='#85837d',carFloor=o=>o.t==='room'&&/^car ?park/i.test(o.name||'')&&toneOn();
