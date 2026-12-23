/* ================= the preview's Accept bar on a phone, in 3D and Building =================
   It sat over the 3D bar, so Perspective and Show could not be used while a preview waited. In 3D it now stands under that bar (and under the Sun bar, when that is
   open and short), across the width of the phone, so it is two lines and not four. On the plan it stays at the top, where nothing else is. */
function previewPlace(){const e=$('#ai-bar');if(!e)return;const m=$('#main'),low=PHONE()&&is3D&&!e.hidden;let top='';
  if(low){const mr=m.getBoundingClientRect();['#v3 .v3bar','#sun-bar'].forEach(q=>{const b=$(q);if(!b||b.hidden||!b.getClientRects().length)return;const r=b.getBoundingClientRect();if(r.bottom>mr.top&&r.bottom<mr.top+mr.height/2)top=Math.max(+top||0,Math.round(r.bottom-mr.top+6))})}
  e.classList.toggle('in3d',!!low);const t=top===''?'':top+'px';if(e.style.top!==t)e.style.top=t}
{const base=aiBar;aiBar=function(){const r=base.apply(this,arguments);previewPlace();return r}}
setTimeout(()=>{const mo=new MutationObserver(previewPlace);['#v3','#main','#sun-bar'].forEach(q=>{const e=$(q);if(e)mo.observe(e,{attributes:true,attributeFilter:['hidden','class','style']})});const b=$('#v3 .v3bar');if(b&&typeof ResizeObserver!=='undefined')new ResizeObserver(previewPlace).observe(b);addEventListener('resize',previewPlace)},0);
{const st=document.createElement('style');st.textContent='@media (max-width:820px),(pointer:coarse) and (max-height:500px){#ai-bar.in3d{left:8px;right:8px;transform:none;max-width:none}#ai-bar.in3d>span{flex:1 1 150px;min-width:0}}';document.head.appendChild(st)}
