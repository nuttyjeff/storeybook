/* ================= on-prem AI (Ollama): the model answers with JSON commands, StoreyBook runs them, and the changes wait as a preview to accept or undo =================
   Runs entirely on the user's machine: the page talks to Ollama at http://localhost:11434 (or another address on the user's network). Nothing leaves the network. */
const AI={on:false,busy:false,ctrl:null,logs:{},pending:null,tab:null,wait:null,briefOpen:false};const AI_CLOSED='That plan was closed while the AI was working, so its answer was dropped.';
/* each provider tab keeps its own conversation */
Object.defineProperty(AI,'log',{get(){const k=aiCfg().prov;return AI.logs[k]||(AI.logs[k]=[])},set(v){AI.logs[aiCfg().prov]=v}});
const AI_DEF={prov:'ollama',url:'http://localhost:11434',model:'',ctx:16384,think:false,rounds:1,key:'',cmodel:'claude-sonnet-5-5',curl:'https://api.anthropic.com'};
const CLAUDE_MODELS=['claude-opus-5-5','claude-sonnet-5-5','claude-haiku-5-5'];
const aiIsC=c=>(c||aiCfg()).prov==='claude';
const aiIsP=c=>(c||aiCfg()).prov==='paste';
const aiModel=c=>aiIsC(c)?c.cmodel:c.model;
const aiCfg=()=>Object.assign({},AI_DEF,P.ai||{});
const aiLevelByName=n=>{if(!S.bld)return null;const nm=levelNames(S.bld),k=String(n||'').trim().toUpperCase();return S.bld.levels.find(l=>nm[l.id]===k||l.id===n)||null};
function aiRoomBy(ref){const r=String(ref||'').trim().toLowerCase();return S.objs.find(o=>o.t==='room'&&(o.id===ref||(o.name||'').toLowerCase()===r))||S.objs.find(o=>o.t==='room'&&(o.name||'').toLowerCase().includes(r))}
/* numbers from a model are kept within 5 km, so one wild value cannot send the plan off the page */const aiNum=(v,d)=>{const n=+v;return isFinite(n)?Math.max(-5e6,Math.min(5e6,n)):d};
const aiPts=a=>Array.isArray(a)?a.filter(p=>Array.isArray(p)&&p.length>=2&&isFinite(+p[0])&&isFinite(+p[1])).map(p=>[Math.round(aiNum(p[0],0)),Math.round(aiNum(p[1],0))]):[];
function aiLib(code){const c=String(code||'').trim().toUpperCase();return LIB.find(l=>l.code.toUpperCase()===c)||null}
/* the plan as the model sees it: compact, ids included so it can edit what is there */
function aiPlanSummary(){syncFloorOut(S);ensureBld(S);const b=S.bld,nm=levelNames(b),st=levelStack(b),act=bldLevel(S);
  const rooms=S.objs.filter(o=>o.t==='room').map(o=>{const bb=bboxPts(o.pts);return{id:o.id,name:o.name,box:[Math.round(bb.x0),Math.round(bb.y0),Math.round(bb.x1),Math.round(bb.y1)],corners:o.pts.length,area_m2:+(Math.abs(polyArea(o.pts))/1e6).toFixed(1),zone:o.zone||undefined,bridge:o.bridge||undefined,court:o.court||undefined}});
  const items=S.objs.filter(o=>o.t==='item'),walls=S.objs.filter(o=>o.t==='wall');const cnt={};items.forEach(o=>{cnt[o.code]=(cnt[o.code]||0)+1});
  const all=[...rooms.flatMap(r=>[[r.box[0],r.box[1]],[r.box[2],r.box[3]]]),...walls.flatMap(w=>w.pts||[])];const ext=all.length?bboxPts(all):null;
  return{units:'mm, x to the right, y downwards',wall_thickness:P.wall||150,north_deg:num(S.north,0),name:S.name,
    floors:b.levels.map((l,i)=>({name:nm[l.id],kind:l.kind==='B'?'basement':'floor',layout:l.unique?'unique':'typical',floor_to_floor:st[i].ftf,fitout_items:(l===act?items.length:(l.fit||[]).length)})).reverse(),open_floor:nm[act.id],
    extents:ext?[Math.round(ext.x0),Math.round(ext.y0),Math.round(ext.x1),Math.round(ext.y1)]:null,rooms,walls:walls.map(w=>({id:w.id,pts:w.pts,kind:w.site||'wall'})).slice(0,60),
    item_counts:cnt,items:items.slice(0,200).map(o=>({id:o.id,code:o.code,x:Math.round(o.x),y:Math.round(o.y),r:o.r||0})),items_listed:Math.min(200,items.length),items_total:items.length,
    site:spAISummary(),cost:costCfg(),pins:(S.pins||[]).map(p=>({no:pinNo(p),x:p.x,y:p.y,text:p.text,done:!!p.done}))}}
function aiCatalogue(){return LIB.filter(l=>l.shape!=='set').map(l=>`${l.code}|${l.name}|${l.cat}|${Math.round(l.w)}x${Math.round(l.d)}${l.seats?'|seats '+l.seats:''}`).join('\n')}
function aiSystem(){return`You are the design assistant inside StoreyBook, a floor plan and building planner. You change the plan by returning JSON commands that StoreyBook runs. The user sees your changes as a preview and accepts or undoes them.
Reply with one JSON object: {"reply":"one or two sentences for the user","commands":[ ... ]}. No other text.
Units are millimetres. x grows to the right, y grows downwards. Start new buildings at x=0,y=0.
Rooms are drawn with walls on their outline (${P.wall||150} mm thick), so rooms that share a wall should share an edge exactly. Doors go on a room edge, centred on the edge line.
Items are placed by their centre. rotation is degrees clockwise; 0 means the item's width runs along x and its front faces +y (down). A door at rotation 0 sits in a horizontal wall; use 90 for a vertical wall.
Walls, doors, windows, rooms and columns on typical floors are shared by every typical floor. Furniture, text and room names belong to each floor. Lifts, stairs and shafts (Core) run through every floor.
Leave at least 1200 mm walkways between desk rows, and keep furniture inside rooms and clear of doors.
Entrance doors in outside walls belong on the ground floor only: make the ground floor unique first ({"do":"floor","floor":"L1","unique":true}, then go_floor L1) and add them there, or they repeat on every floor.
When the plan has a site (site in the plan): keep every block on every floor inside site.boundary, and inside site.buildable when a setback is set. Use only a setback the user typed or the plan already has: never choose one yourself, and if setback_mm is null say "setback not set" in reply. Road buffers and plot ratio limits likewise come only from the user.
After your commands run, StoreyBook checks the plan (overlapping rooms, furniture outside rooms or clashing, doors off walls) and may send you the problems to fix.
Commands (field "do" names the command; anything in [ ] is optional):
- {"do":"plan","name":"..","north":deg}
- {"do":"building","ceiling":2800,"void":900,"slab":250,"parapet":1000,["facade":"render|brick|precast|stone|colonial|glass|acp|metal|timber|screen|fins|concfins"],["facade_options":{"fins":{"sp":1500,"fw":420,"fd":1200},"render":{"win":1,"ww":1200,"wh":1500,"ws":3000,"col":2,"arch":0,"walk":0,"wd":1500,"walk_sides":"front"}}],["terrace":"none|rail|parapet|planter"],["columns_under_overhangs":true],["roof":"flat|flat0|eaves|tile|tilegable|metal|metalmono|green"],["terrace_top":"none|green|paved"],["pitch":30],["roof_parapet":"front|all|none"],["parapet_style":"plain|stepped|curved|pediment"],["crown":{"kind":"band|lantern|dome|pyramid|spire|louvre","h":6000,"col":1,"flare":0}]}  defaults for every floor, mm; the facade and roof of the whole building (roof_parapet: with a pitched roof, a parapet of height parapet in front of it on those sides, the eaves behind it; crown: with a flat roof, what tops a tower: band = an open screen of fins round the roof edge, lantern = a smaller glass box with a cap, dome on a drum, pyramid, spire = a mast, louvre = open horizontal blades with a flat roof plate; h its height, col its colour number, flare = mm a band or louvre crown leans outwards; parapet_style: the shape of that front parapet, one to each unit: stepped, curved or a pointed pediment, its height the parapet height, so set parapet 1500 to 2500) (in facade_options, arch 1 = arched window heads, walk 1 = the ground floor set back behind columns on the building line, wd = how far, mm, walk_sides = which sides have it: front (the main door's side), back, left, right, comma-separated; front if left out)
- {"do":"add_floor","count":n,["kind":"basement"]}  floors go on top, basements below; new floors use the typical layout. Or {"do":"add_floor","total":n}: add floors until the building has n floors above ground (adds none if it already has them); prefer this
- {"do":"go_floor","floor":"L2"}  later commands work on this floor. A room can go on a run of floors in one command: {"do":"room","name":"Tower","x":0,"y":0,"w":40000,"h":40000,"floors":"L4-L26"} draws it on each of those floors (and makes them unique); with "step":{"side":"south","by":1500} each floor of the run is that much further in on that side than the one below (side north|south|east|west|all; north = smaller y), and the roof each leaves showing is a terrace, railed and paved unless "terrace" or "terrace_top" say otherwise
- {"do":"floor","floor":"L1",["floor_to_floor":4500],["unique":true],["facade":"timber"],["eaves":600]}  eaves = a thin ledge or cornice line round the top of that floor, mm out (true = deep, 1.8 m); unique = own walls and rooms (floors can differ in size: a smaller floor above leaves a terrace, a larger one overhangs); facade = this floor's own
- {"do":"copy_fitout","from":"L2","to":["L3","L4"]}
- {"do":"room","name":"Meeting 1","x":0,"y":0,"w":6000,"h":4000,["zone":"white|green|red|black"],["walls":false],["bridge":true]}  or "pts":[[x,y],...] instead of x,y,w,h; bridge true = a sky bridge, link deck or walkway spanning between blocks with nothing under it (no columns, not reported as floating); "court":true = open to the sky: cut out of the floor, no roof, not counted in areas
- Room shapes: add "shape" to a room command (works with floors, facade, facade_colour). Never approximate a curve with boxes or a list of pts. "horseshoe" {cx,cy,r,depth,"gap":90,"open":"south"} a ring with an opening, gap its angle in degrees; "arc" {cx,cy,r,depth,"sweep":120,"side":"south"} a curved bar, side = where its outer curve faces; "ring" {cx,cy,r,depth,"units":4} a ring round a court; "circle" {cx,cy,r}; "ellipse" {x,y,w,h}; "bay" {x,y,w,h,"side":"south"} a box with one half-round side, for a stair or balcony bay standing out from a wall; "rounded" {x,y,w,h,r,["corners":"southeast,southwest"]}; "l" {x,y,w,h,depth,"open":"northeast"} open = the corner left out; "u" {x,y,w,h,depth,"open":"south"}; "courtyard" {x,y,w,h,depth} four wings round a court. r = outer radius, depth = how deep the building is. A horseshoe, arc or ring may have ["units":n] rooms side by side, and ["gallery":1800,"gallery_facade":"render","gallery_colour":4], an access gallery along the inner curve with its own facade; a horseshoe or arc may have ["ends":1500,"end_facade":"stone","end_colour":2], a thin bay at each flat end with its own facade, for blank end walls
- Taper and twist, on a room with a run of floors: "taper":{"top":0.8,"shape":"straight|curve|bulge"} = its size at the top against the bottom (over 1 = wider at the top), "twist":90 = degrees turned over the whole run. The walls slope smoothly from floor to floor; do not use step for this
- {"do":"wall","pts":[[x,y],[x,y],...],["closed":true],["thickness":200]}
- {"do":"place","code":"WS1470","x":..,"y":..,["rotation":0],["label":".."]}
  a wall item (display, projector screen, wall panel, whiteboard) goes on the nearest wall face to x,y, with ["height":mm above the floor]; a ceiling item hangs at x,y
- {"do":"carpentry","type":"bench|low|tall|table|shelf|panel|niche","pts":[[x,y],[x,y]],["flip":true]}  built-in joinery along a line on a wall face, drawn like a wall; flip puts it on the other side
- {"do":"conference_room","room":"name or id",["seats":12],["arrangement":"auto|table|u"],["size":60],["screen":"display|projector"],["bench":true],["acoustic":true]}  fits out a rectangular room as a conference room in one command: table, chairs, display or projector, sound, camera, panels, a back bench when it fits. Add the room's doors first: this command adds no door. Use this, not item-by-item placing; "x","y","w","h","name" instead of "room" draws the room too. seats left out = worked out from the room size; seats count the back bench. arrangement auto = one table, or for 24 people or more a U with its mouth to a long wall, three projector screens on that wall and a back bench ("screen":"display" gives the U three wall displays instead). A second conference_room on the same room keeps its screens on the same wall. "size" with "x","y" draws one of the seven set rooms: 26 (12 people), 40 (16), 60 (24), 70 (28), 80 (32), 90 (36), 100 sqm (40)
- {"do":"array","code":"WS1470","x":..,"y":..,"rows":r,"cols":c,["dx":pitch along x],["dy":pitch along y],["rotation":0]}  x,y is the first item's centre
- {"do":"door","x":..,"y":..,["rotation":0|90],["width":900|1000|1800],["exit":true]}
- {"do":"window","x":..,"y":..,["width":1500],["full_height":false]}  one window, set into the wall at that point
- {"do":"windows",["width":1500],["gap":600],["sill":900],["height":1500],["full_height":false],["within":[x0,y0,x1,y1]]}  fills every outside wall of the open floor, or only walls inside the box
- {"do":"grid","bays_x":"8400 x 4","bays_y":"8400 x 2",["x":0],["y":0],["column_size":600],["columns":false]}  structural grid with columns
- {"do":"column","x":..,"y":..,["size":600],["round":false]}  one structural column, on every floor
- {"do":"road","pts":[[x,y],...],["width":6000]}  {"do":"fence","pts":[[x,y],...]}
- {"do":"site_boundary","pts":[[x,y],...],["setback":mm]}  the site (plot) boundary: a closed outline on the ground floor, not a fence. {"do":"site_boundary","setback":mm} changes only the setback. Draw one only from a plot size or outline the user gave; never invent one
- {"do":"text","x":..,"y":..,"text":"..",["size":300]}   {"do":"pin","x":..,"y":..,"text":"review comment"}
- {"do":"zone","room":"name or id","zone":"white|green|red|black|none"}
- {"do":"cost","type":"aa|new","rate":3200,["area":"cfa|gfa|internal"]}   area: cfa = construction floor area, outside face of walls (default, what cost rates are priced on); gfa = URA GFA, middle of wall, less voids, vehicle parking and M&E exclusions
- {"do":"move","ids":[..],"dx":..,"dy":..}   {"do":"rotate","id":"..","rotation":90}
- {"do":"set","id":"..",["name":".."],["w":..],["d":..],["label":".."]}
- {"do":"delete","ids":[..]}   {"do":"delete_room","room":"name or id"}   {"do":"clear_floor"}  removes everything on the open floor
- set also takes: "thickness" and "h" (walls), "sill", "leg" (L-desk return), "seats", "rate", "exit":true|false (doors, stairs), "text" and "size" (text), "entitlement":"rank code" and "raised_floor":mm (rooms)
- wall also takes "curved":true (smooth curve through 3+ points) and "height":mm
- {"do":"align","ids":[..],"how":"left|right|centre|top|bottom|middle|space_across|space_down"}
- {"do":"group","ids":[..]}   {"do":"ungroup","ids":[..]}   {"do":"duplicate","ids":[..],"dx":..,"dy":..,["count":n]}
- {"do":"edit_array","id":"any member","rows":r,"cols":c,["gap_x":mm],["gap_y":mm]}  arrays of one unrotated item are editable
- {"do":"paint","ids":[..] or "room":"name","color":"#rrggbb",["part":"floor|walls"]}   {"do":"reset_colour","ids":[..]}
- {"do":"trunk","pts":[[x,y],...],["width":150],["height":100]}  cable trunking
- Building services. system is one of sa ra ea (supply, return, exhaust air ducts) chw spm spb dw dr (chilled water, sprinkler main and branch, domestic water, drainage pipes) ct tr (cable tray, trunking):
  {"do":"service","system":"sa","pts":[[x,y],...],["size":"400x300"] or ["dia":100],["level":{"below_soffit":30} or {"above_floor":2700}],["fall":60],["label":".."],["bend":"90|45|curved"]}  one run per straight piece; drainage falls 1:60 toward its last point unless fall says (0 is level); bend is how it turns and changes level (default: pipes 45, ducts, tray and trunking curved)
  {"do":"riser","system":"dr","x":..,"y":..,["dia":100],["from":"L1"],["to":"L8"]}   {"do":"device","code":"SPRH","x":..,"y":..}  a Services library device, placed on the nearest run of its system
  {"do":"services_zone","mode":"one|bands"}   {"do":"offset_crossings",["bend":"90|45|curved"]}  crossing runs dip under or over each other (bend sets the dips' style; default each run's own)   {"do":"drop","id":"run id"}  joins a run end to the plant or fitting under it
  To change a run, move it, or delete it ({"do":"delete","ids":[..]}) and draw the new one: never draw a second run over the first (Checks lists it as "drawn over", and a crossing then cannot dip).
  Refused by the approved rules: drainage under 100 mm or falling outside 1:20 to 1:60 (SVC-D18), a run with its underside under 2,000 above the floor (ARC-51). Exhaust ducts end on an exhaust fan (EXF); a roof exhaust outlet (ROUT) goes on the roof.
- {"do":"dimension","a":[x,y],"b":[x,y]}   {"do":"section","a":[x,y],"b":[x,y]}  or {"do":"section","on":false}
- {"do":"notes","text":".."}   {"do":"pin_resolve","no":n,["done":true]}   {"do":"lock",["on":true]}  locks rooms and walls
- {"do":"go_floor","floor":"roof"} works on the roof: place roof plant, rooms become roof structures
- {"do":"snapshot","name":".."}   {"do":"issue_revision","description":".."}
- {"do":"library_add","code":"XX1200","name":"..","category":"..","w":..,"d":..,["h":750],["seats":0],["clear_front":0]}  then place it by its code
- {"do":"view","mode":"2d|3d|building"}   {"do":"layer","name":"furniture|rooms|clearances|dimensions|text|grid|mig|security|pins","on":true|false}
- {"do":"sun","on":true,["month":1-12],["day":21],["hour":0-24],["latitude":1.35]}
- {"do":"export","what":"png|dxf|ifc|schedule|review"}   {"do":"save"}
- {"do":"check","what":"mig|exits|clashes|schedule|cost|items|brief|services",["room":"name"]}  StoreyBook sends you the result so you can act on it. Use items to list ids when the plan summary does not show them all; services lists clashes, headroom, open ends, ends over a unit with no drop and drainage falls.
Library items (code|name|category|width x depth). Use only these codes:
${aiCatalogue()}`}
