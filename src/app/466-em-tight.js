/* The second emergency light of a small room (28 Dec 2026): two in each corridor, lobby and stair, so that one failing does not leave it dark (rule ELE-30). They are set 2,000 apart; a lift lobby whose
   ceiling is full had one, and the review called it a must-fix that no command cured. Here every free place in the room is looked at, and the one farthest from the other light is taken, down to
   EM_NEAR. Both distances are starting values. Gives how many were put */
const EM_NEAR=1000;
function elecEmTight(r,E,ob,mine,inner,put,need){let n=0;const G=bboxPts(r.pts);while(n<need){const have=mine(),O=ob();let best=null;for(let x=G.x0+300;x<=G.x1-300;x+=200)for(let y=G.y0+300;y<=G.y1-300;y+=200){const d=have.length?Math.min(...have.map(o=>Math.hypot(o.x-x,o.y-y))):EM_NEAR;if(d<EM_NEAR||best&&d<=best.d||!inner(r,x,y))continue;const p=elecFree(r,x,y,E.w,E.d,0,O,100,100);if(p&&inner(r,p[0],p[1]))best={d,p}}if(!best)break;put(best.p);n++}return n}
