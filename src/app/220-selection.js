/* ================= selection helpers ================= */
/* what a click takes: the thing, the group it is in, or the whole home a room belongs to (468-homes-a-model.js). Inside an open home its rooms are single again */
function groupOf(o){const h=homeShut(o);return h?homeHold(h):o.gid?S.objs.filter(x=>x.gid===o.gid):[o]}
function selList(){return[...sel].map(byId).filter(Boolean)}
function setSel(ids){if(multiMode)setTimeout(multiSync,0);sel=new Set(ids);render();renderInspector()}

