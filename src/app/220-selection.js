/* ================= selection helpers ================= */
function groupOf(o){return o.gid?S.objs.filter(x=>x.gid===o.gid):[o]}
function selList(){return[...sel].map(byId).filter(Boolean)}
function setSel(ids){if(multiMode)setTimeout(multiSync,0);sel=new Set(ids);render();renderInspector()}

