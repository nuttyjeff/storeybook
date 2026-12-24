/* ================= a floor that is not a rectangle, asked for in words =================
   "An L shaped office" was read, sized and drawn as a rectangle, and nothing said so (24 Dec 2026). shapeRead finds the shape in the words. An L and a U are drawn: the
   floor's area stays what the brief works out and shapeFloor turns it into bars, which the floor planner lays out as it does any square-cornered outline (its core in the
   long bar, a stair at the far end of a wing). Any other shape is named as not drawn, in the brief and in the reply.
   STARTING VALUES, not rules: how deep a bar is (SHAPE_BAR: the least that takes a core with its corridor and one row of rooms, to a depth two rows and a corridor fill), how much
   wider the whole is than deep, and the least long bar, wing and gap. */
const SHAPE_BAR=[12500,18000],SHAPE_K={l:{n:'L',by:5,asp:1.3},u:{n:'U',by:6.5,asp:1.35}},SHAPE_LEAST={bar:22000,wing:6000,gap:6000};
/* the shape asked for: {k:'l'|'u'|null, say}. k null: a shape the planner does not draw */
function shapeRead(t){const s=' '+String(t||'').toLowerCase().replace(/\s+/g,' ')+' ',no=i=>/\b(?:no|not|without|instead of)(?: an?| any| the)? $/.test(s.slice(0,i)),of='(?:office|building|block|tower|floor ?plan|floors?|hostel|school|clinic|camp|hotel|factory|house|library|warehouse|headquarters)s?';let m;
  for(m of s.matchAll(/\b([luthcyxzef])[- ]?shaped?\b(?! (?:[a-z-]+ )?(?:desks?|sofas?|counters?|bench(?:es)?|tables?|plot|site|land|stairs?|staircase|kitchens?|pantry|rooms?|seats?|seating|chairs?|corridor|reception|layouts?|arrangements?)\b)/g)){if(no(m.index)||/\b(?:desks?|tables?|chairs?|seats?|seating|plot|site|land|room)\b[^.;,]{0,24}$/.test(s.slice(0,m.index)))continue;return{k:SHAPE_K[m[1]]?m[1]:null,say:`${/[lhfxe]/.test(m[1])?'an':'a'} ${m[1].toUpperCase()} shape`}}
  if((m=/\b(?:courtyards?|atrium in the middle)\b|\b(?:ring|donut|doughnut)[- ]shaped?\b/.exec(s))&&!no(m.index)&&!/\bexisting (?:[a-z]+ )?$/.test(s.slice(0,m.index)))return{k:null,court:true,say:'a courtyard in the middle'};
  const W='(round|circular|oval|elliptical|curved|crescent|horseshoe|triangular|hexagonal|octagonal|pentagonal)';
  if(((m=new RegExp(`\\b${W}(?:[- ]shaped?)? (?!the |a |an |our |this )(?:(?!fa[cç]ade|glass|roof|wall|window|table)[a-z0-9-]+ ){0,2}${of}\\b`).exec(s))||(m=new RegExp(`\\b${of} (?:that is |which is |is |should be |must be |to be |in a )${W}\\b`).exec(s)))&&!no(m.index)){const a=m[1]||m[2];return{k:null,say:`a ${a} floor`.replace(/^a (?=[aeiou])/,'an ')}}
  return null}
/* the words without the shape of the building, for the list of rooms: "an L-shaped office for 250 people" is an office, not a room by the name of L-shaped office that then does not fit (24 Dec 2026) */
const shapeOff=t=>String(t||'').replace(/\b[luthcyxzef][- ]?shaped? (?=(?:(?:open|new|modern|[a-z]+-stor(?:e?y|ied)) ){0,2}(?:office|building|block|tower|floor ?plan|hostel|school|clinic|hotel|factory|house|library|warehouse|headquarters)s?\b)/gi,'');
/* the outline of a bar and its wings in a box of w x h mm, its corner at 0,0. The long bar is along the front (the largest y), the wings run back from it */
const shapeBar=(k,w,h)=>Math.round(Math.max(SHAPE_BAR[0],Math.min(SHAPE_BAR[1],(k==='l'?w+h:w+2*h)/SHAPE_K[k].by))/100)*100,shapeArea=(k,w,h)=>{const d=shapeBar(k,w,h);return k==='l'?d*(w+h-d):d*(w+2*(h-d))};
const shapePts=(k,w,h)=>{const d=shapeBar(k,w,h);return k==='l'?[[0,0],[d,0],[d,h-d],[w,h-d],[w,h],[0,h]]:[[0,0],[d,0],[d,h-d],[w-d,h-d],[w-d,0],[w,0],[w,h],[0,h]]};
/* one floor of this area in the shape: {k, box:[w,h], d, m2} in mm and m2, or null when it is too small for a bar that takes the stairs and a wing worth having */
function shapeFloor(k,m2){const K=SHAPE_K[k];if(!K||!(m2>0))return null;let lo=1,hi=400000;for(let i=0;i<50;i++){const m=(lo+hi)/2;if(shapeArea(k,m,m/K.asp)<m2*1e6)lo=m;else hi=m}const w=Math.round(hi/100)*100,h=Math.round(hi/K.asp/100)*100,d=shapeBar(k,w,h);
  if(w<SHAPE_LEAST.bar||h-d<SHAPE_LEAST.wing||k==='u'&&w-2*d<SHAPE_LEAST.gap)return null;return{k,box:[w,h],d,m2:shapeArea(k,w,h)/1e6}}
/* its outline with a corner at x,y and its long bar towards the front */
function shapeAt(f,x,y,front){const[w,h]=f.box;return shapePts(f.k,w,h).map(p=>front==='north'?[p[0],h-p[1]]:front==='east'?[p[1],p[0]]:front==='west'?[h-p[1],p[0]]:p).map(p=>[Math.round(x+p[0]),Math.round(y+p[1])])}
const shapeM=v=>(v/1000).toFixed(1).replace(/\.0$/,'');
/* a size in metres of the same area, as words: the box of the shape, or the rectangle */
function shapeSize(k,size){const f=k&&size&&shapeFloor(k,size[0]*size[1]);return f?`${shapeM(f.box[0])} x ${shapeM(f.box[1])} m overall, ${/^l$/.test(k)?'an':'a'} ${SHAPE_K[k].n} with bars ${shapeM(f.d)} m deep`:`${size[0]} x ${size[1]} m`}
/* is it on the plan? read from the outline of the lowest floor above ground, not from what was meant */
function shapeDrawn(k){try{ensureBld(S);syncFloorOut(S);const l=S.bld.levels.find(q=>q.kind!=='B'),p=l&&archOutline(floorObjsOf(S,l.id)||[]);return!!p&&p.length===(k==='l'?6:8)}catch(e){console.error('shape',e);return false}}
/* the line of the brief and the reply for a shape that is not drawn */
const shapeNot=(q,why)=>`You asked for ${q.say}. ${why||(q.court?'The planner cannot leave a court open in the middle yet':'The planner lays out square corners only, as a rectangle, an L or a U')}, so the floors are drawn as rectangles.`;
/* after the design: the shape in the brief that the plan does not show, whatever the reason */
const ivShapeSay=b=>{const k=b&&b.options&&b.options.shape;return k&&!shapeDrawn(k)?[{id:'shape',text:`You asked for ${k==='l'?'an':'a'} ${SHAPE_K[k].n} shape. It did not go in, so the floors are drawn as rectangles.`}]:[]};
