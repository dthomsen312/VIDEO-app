// ---- (edits208) the way round, a little a frame ----
// Whoever is caught fast on their way looks for a way round: a search over up to 520 points of the ground about them, each asked of
// the game's own walls, floors and stones. All of it was done in the frame it began in: 10 to 20 ms in a town, 100 to 300 among
// boulders. Now those who look wait their turn (NAVJ.q) and the search goes on for a millisecond a frame; what was found is kept on
// them (m.navR) until they next take a step toward the same place. It looks only at land that is made (chunks.made, objsNear): trees and
// stones stand in nobody's way but near you, where all of it is, and a search that ran on into the next square made it whole in that frame.
const NAVJ={q:[],cur:null,n:80,ms:1.1};
function navPath(x0,z0,y0,x1,z1,o){ const G=navPathGen(x0,z0,y0,x1,z1,o); let r=G.next(); while(!r.done) r=G.next(); return r.value; }
function navAsk(m,x0,z0,y0,x1,z1,o,life){ const J={m,gx:x1,gz:z1,life:life||12,G:navPathGen(x0,z0,y0,x1,z1,o),pts:null,reached:false}; m.navJ=J; m.navR=null; NAVJ.q.push(J); }
function navTick(){ const t0=performance.now(), ms=window.__noDraw?1e9:NAVJ.ms; let n=NAVJ.n;
  while(n>0){ let J=NAVJ.cur; if(!J){ J=NAVJ.q.shift(); if(!J) return; if(J.m.dead||J.m.navJ!==J) continue; NAVJ.cur=J; }
    chunks.made=true; const r=J.G.next(); chunks.made=false; n-=4; if(r.done){ NAVJ.cur=null; J.G=null; J.m.navJ=null; J.pts=r.value.pts; J.reached=r.value.reached; J.m.navR=J; }
    if(performance.now()-t0>ms) return; } }
// what a search came to, once it is done: taken up if they still want to go there
function navTake(m,gx,gz){ const J=m.navR; m.navR=null; if(Math.abs(J.gx-gx)+Math.abs(J.gz-gz)>3) return;
  if(J.pts.length>1){ m.nav={pts:J.pts,i:1,gx,gz,t:simT+J.life}; m.stuck=0; m.jam=0; } else { m.stuck=0.4; m.jam=(m.jam||0)+1; }
  // (no way leads a step nearer, or they are as near as makes no odds and somebody stands there: remembered, for those who then stand and wait)
  { const e=J.pts[J.pts.length-1], d=Math.hypot(gx-m.x,gz-m.z); if(J.pts.length<2||!J.reached&&Math.hypot(gx-e.x,gz-e.z)>d-1.5){ const o=m.navNo, w=o&&Math.hypot(o.x-gx,o.z-gz)<4?Math.min(40,o.w*2):8; m.navNo={x:gx,z:gz,mx:m.x,mz:m.z,w,t:simT+w}; } } }
// one of your men, or a guard who follows you, whose place cannot be reached: they stand where they are until you move on
function navWait(m,gx,gz){ const o=m.navNo; if(!o) return false; if(simT>o.t||Math.hypot(o.x-gx,o.z-gz)>2.5||Math.hypot(o.mx-m.x,o.mz-m.z)>2.5) return false; m.moving=false; m.nav=null; m.stuck=0; return true; }
