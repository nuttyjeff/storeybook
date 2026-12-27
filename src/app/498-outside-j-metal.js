/* ================= metal on the outside, and what a pane shows below the horizon (27 Dec 2026) =================
   Bronze, copper and champagne came out a flat dark brown. The colour was right; the light on it was not. A painted wall is lit by the sky and the sun alone, so a wall in shade shows little more than half of its
   colour, and a frame gave away another 30% of that as "metal" with nothing round it to reflect. Real metal is as bright as what it mirrors: the horizon, the sky, the ground, each in the tint of the metal, and
   brighter still seen along its face. S.bld.metals holds the codes of the colours that are metal; whatever part of the outside has one of these colours is drawn so, frames, walls, boxes, fins and tops alike.
   A plan that names none is drawn as before. No picture of the surroundings is made for it: the sky is worked out in the shader (skyCol, 498-outside-g-horizon.js), so it costs no extra piece and no extra pass. */
/* what lies below the horizon, as a pane or a metal shows it: roofs, trees and roads in daylight, paler with distance. A pane seen from above mirrors just that, and was almost black. A third of it is the sky,
   for glass has two faces, blinds behind it, and never one thing alone in it */
const GLASS_LOW={day:[0.29,0.32,0.30],warm:[0.34,0.29,0.24]},
  GLASS_GLSL='vec3 glassLow(float y,vec3 g,vec3 horizon,vec3 sky){vec3 c=mix(g,horizon,0.75*smoothstep(-0.55,0.0,y));return mix(c,mix(horizon,sky,0.45),0.3);}\n';
const facMetals=b=>b&&Array.isArray(b.metals)?b.metals:[],facIsMetal=hex=>!!hex&&facMetals(S.bld).includes(String(hex).toLowerCase());
/* the wall colour of a room of its own: the third part of the key of a facade, kind#frame#wall (460-facade-windows.js) */
const facWallOf=fk=>(FAC_COLS[+String(fk||'').split('#')[2]]||[])[1]||null;
function metalOn(m,hex){if(!facIsMetal(hex)||m.transparent||m.userData.metal)return m;m.userData.metal=1;if(m.metalness!==undefined){m.metalness=0;m.roughness=0.5}
  const L=bayLight(),l=Math.hypot(...L)||1,n=v=>Number(v).toFixed(4),low=landLit()?GLASS_LOW.warm:GLASS_LOW.day,k='metal'+farKind()+L.map(v=>v.toFixed(2));
  m.onBeforeCompile=q=>{q.vertexShader='varying vec3 mtP;varying vec3 mtN;\n'+q.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
#ifdef USE_INSTANCING
 mat4 mtM=modelMatrix*instanceMatrix;
#else
 mat4 mtM=modelMatrix;
#endif
 mtP=(mtM*vec4(position,1.0)).xyz;mtN=normalize(mat3(mtM)*objectNormal);`);
    /* satin, not a mirror: the sky is taken a little higher than it lies, the horizon is soft, and the sun is a wide sheen. Seen along the face it turns to the plain colour of the sky */
    q.fragmentShader='varying vec3 mtP;varying vec3 mtN;\n'+farGLSL()+q.fragmentShader.replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>
 {vec3 v=normalize(mtP-cameraPosition),w=normalize(mtN);if(dot(v,w)>0.0)w=-w;vec3 r=reflect(v,w);vec3 up=skyCol(normalize(vec3(r.x,max(r.y,0.0)*0.8+0.07,r.z)));
  vec3 e=mix(vec3(${low.map(n).join(',')}),up,0.35+0.65*smoothstep(-0.6,0.18,r.y));e+=vec3(1.0,0.93,0.82)*0.5*pow(max(0.0,dot(r,normalize(vec3(${n(L[0]/l*0.85)},0.45,${n(L[1]/l*0.85)})))),5.0);
  /* the tint is the metal's: of the blue of the sky a part only, or champagne turns to grey steel */e=mix(vec3(dot(e,vec3(0.3,0.55,0.15))),e,0.3);float f=pow(1.0-abs(dot(v,w)),4.0);totalEmissiveRadiance+=diffuseColor.rgb*e*0.78+e*f*0.22*smoothstep(0.0,0.25,diffuseColor.g+diffuseColor.r);diffuseColor.rgb*=0.52;}`)};
  m.customProgramCacheKey=()=>k;return m}
/* a colour by its code, its name or its number, as its code */
function metalHex(v){if(facHex(v))return v.trim().toLowerCase();const i=typeof v==='number'||/^\d+$/.test(String(v))?+v:FAC_COLS.findIndex(c=>c[0].toLowerCase()===String(v).trim().toLowerCase()),c=(FAC_COLS[i]||[])[1];return c?c.toLowerCase():''}
function metalsPut(b,v){if(v==null||v===false||v==='none'||Array.isArray(v)&&!v.length){delete b.metals;return''}const bad=[],L=[].concat(v).map(c=>{const h=metalHex(c);if(!h)bad.push(String(c).slice(0,20));return h}).filter(Boolean);if(L.length)b.metals=[...new Set(L)].slice(0,8);return bad.length?`metal takes colours by code, such as "#7a5c42", or by name; not ${bad.join(', ')}`:''}
/* perforated panels take their colour in a picture, by another way */
{const f=facMat;facMat=function(kind,cache,h,rc){const m=f.apply(this,arguments);return m&&m.isMaterial&&kind==='perf'&&facMetals(S.bld).length?metalOn(m,(FAC_COLS[rc||facOpt('perf','col')]||[])[1]):m}}
feature({name:'metal',facadeKeys:['metals'],clean:{bld(b){if(b.metals===undefined)return;const L=(Array.isArray(b.metals)?b.metals:[]).filter(facHex).map(c=>c.toLowerCase()).slice(0,8);if(L.length)b.metals=L;else delete b.metals}},
  fields:{building:{metal:(b,v)=>metalsPut(b,v)}},guide:{facade:['- {"do":"building","metal":["#a5907c","Bronze"]}  which colours of the outside are metal, by code or name: every frame, wall, box, fin and top of such a colour mirrors the sky and the ground in its tint. Paint of the same colour is flat, and darker in shade. Give the colour the metal has in even daylight; [] takes it off']}});
/* in the Floors panel, beside each own colour */
{const f=outsideHTML;outsideHTML=function(b){const L=Array.isArray(b.ownCols)?b.ownCols:[],M=facMetals(b),C=FAC_COLS.map((c,i)=>[c[0],c[1],i]).filter(c=>c[1]&&(L.includes(c[1].toLowerCase())&&facIsOwn(c[2])||/^(?:Bronze|Copper)$/.test(c[0])));return f(b)+`<div class="fo-box"><div class="fo-h"><b>Metal</b></div>${C.map(c=>`<label class="ck"><input type="checkbox" data-metal="${esc(c[1].toLowerCase())}"${M.includes(c[1].toLowerCase())?' checked':''}> ${esc(c[0])} <i style="display:inline-block;width:14px;height:14px;border-radius:3px;vertical-align:-2px;background:${esc(c[1])}"></i></label>`).join('')}<p class="muted">What has a ticked colour mirrors the sky, as bronze or champagne metal does. The rest is paint.</p></div>`}}
$('#p-bld').addEventListener('change',e=>{const h=e.target.dataset&&e.target.dataset.metal,b=S.bld;if(!h||!b)return;checkpoint();metalsPut(b,facMetals(b).filter(c=>c!==h).concat(e.target.checked?[h]:[]));bldChanged()});
