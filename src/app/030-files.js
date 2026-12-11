/* ================= files ================= */
function download(name,data,type){
  const blob=data instanceof Blob?data:new Blob([data],{type:type||'text/plain'});
  /* on touch devices the Share sheet is the natural way out: Files, OneDrive, mail, AirDrop. Anything else, or a refusal, falls back to a plain download. */
  if(matchMedia('(pointer:coarse)').matches&&navigator.share&&navigator.canShare){try{const f=new File([blob],name,{type:blob.type});if(navigator.canShare({files:[f]})){navigator.share({files:[f],title:name}).catch(e=>{if(e&&e.name!=='AbortError')dlAnchor(name,blob)});return}}catch(e){}}
  dlAnchor(name,blob)}
function dlAnchor(name,blob){
  const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;document.body.appendChild(a);a.click();
  setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},2000);
}
async function saveText(name,text,type,ext,desc){
  if(window.showSaveFilePicker){
    try{const h=await window.showSaveFilePicker({suggestedName:name,types:[{description:desc,accept:{[type]:[ext]}}]});const w=await h.createWritable();await w.write(text);await w.close();return h}
    catch(e){if(e&&e.name==='AbortError')return null}
  }
  download(name,text,type);return 'download';
}

