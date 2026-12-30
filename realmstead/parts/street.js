// ================= full streets, seen from afar (edits203) =================
// (docs/community.md, slice 5: "What attracts people most, it would appear, is other people") Townsfolk were drawn to eighty metres, so a town
// looked empty from its gate or from a hill; and a capital five times as wide as a village had five times its people, one for every 3,600
// square metres where a village has one for every 850.
// - townsfolk and settlers are drawn to 150 metres all round;
// - a great town has names for its size (`folkMany`), each with a home, a trade and a day of their own (`dayNames`). Of these the ones whose hour
//   has them near you are the ones about (`streetTick`, `dayWhere`), hardly more than were alive before (`folkMax`);
// - nobody comes or goes before your eyes: they are made beyond sight or behind your back, else they come out of their own front door;
// - whoever was killed is not back until the next morning (`folkDied`, `folkGone`).
const STR={see:150,near:132,max:48,t:0,n:0};
const folkMany=c=>c.K.folk<26?c.K.folk:Math.round(clamp(Math.PI*c.R*c.R/520,c.K.folk,380)), folkMax=c=>c.K.folk<26?c.K.folk:Math.max(STR.max,Math.round(c.K.folk*1.25));
function folkDied(c){ for(const m of c.folk) if(m.dead&&m.killed&&m.nm&&!m.st27) (c._gone||(c._gone=new Map())).set(m.nm.i,Math.floor(time)+1+dayMorn()); }
const folkGone=(c,q)=>!!c._gone&&c._gone.get(q.i)>time;
// where their hour has somebody who is not about, worked out once for each part of their day (a few at a time: STR.n)
function dayWhere(c,q){ const k=dayKey(q,time); if(q.wk===k) return true; if(STR.n<=0) return q.wk!==undefined; STR.n--; q.wk=k; const p=dayPart(k), o=p&&p!==5?dayGoal(c,q,k,Math.floor(q.roll*3)):null, T=o&&(o.p||o.g==='well'&&c.well)||(q.home?q.home.door:c.anchor); q.wx=T.x; q.wz=T.z; return true; }
// (who is let go is, for the rest of that part of their day, where they were last: else they would be made and let go by turns)
function streetOff(m){ const q=m.nm; q.wk=dayKey(q,time); q.wx=m.x; q.wz=m.z; if(m.at&&m.at.by===m) m.at.by=null; m.dead=true; scene.remove(m.rig.g); }
// somebody who would stand before you all at once comes out of their own door instead, a moment later
function streetCome(m){ if(simT<Math.max(KPR.free,DAYT.free)||m.hidden||!ctrSeen(m.x,m.z,STR.see+5)) return; if(m.poseH&&Math.hypot(m.x-player.x,m.z-player.z)>30) return;
  if(m.pose) unpose(m); if(m.at&&m.at.by===m) m.at.by=null; m.at=null; m.sitF=null; m.poseB=null; m.path=null; m.moving=false; m.atWork=false; m.tact=0; m.gm=null; lanSet(m,false); const H=m.home?m.home.door:m.city.anchor; m.goal='home'; m.hidden=true; m.x=H.x; m.z=H.z; m.y=groundAt(H.x,H.z); m.waitT=rand(0.3,7); }
// twice a second, in a great town: who is about
function streetTick(dt){ STR.t-=dt; if(STR.t>0||!player) return; STR.t=0.5; const px=player.x, pz=player.z; STR.n=simT<Math.max(KPR.free,DAYT.free)?400:24;
  for(const c of CITIES){ if(!c.spawned||c.inn||!c.folkFac||c.folkQ||c.K.folk<26||Math.hypot(px-c.x,pz-c.z)>c.R+STR.see+20) continue; folkDied(c);
    const have=new Map(), W=[], max=folkMax(c); for(const m of c.folk){ if(m.dead||!m.nm||m.st27||m.kp||m.nw) continue; const d=Math.hypot(m.x-px,m.z-pz); if(d>STR.see+12) streetOff(m); else have.set(m.nm.i,[d,m]); }
    for(const q of dayNames(c).L){ if(have.has(q.i)||folkGone(c,q)||!dayWhere(c,q)) continue; const d=Math.hypot(q.wx-px,q.wz-pz); if(d<STR.near) W.push([d,q]); } if(!W.length) continue; W.sort((a,b)=>a[0]-b[0]);
    // whoever is a good deal further off, and not in sight, makes room
    let room=max-have.size; if(room<W.length){ const F=[...have.values()].filter(([d,m])=>d>50&&(m.hidden||!ctrSeen(m.x,m.z,STR.see))).sort((a,b)=>b[0]-a[0]); for(const [d,m] of F){ if(room>=W.length||d<W[Math.max(0,room)][0]+30) break; streetOff(m); room++; } }
    if(room<=0) continue; c.folkQ={i:0,L:W.slice(0,room).map(w=>w[1]),g:0,d:0,D:[],G:[],homes:c.houses.filter(h=>h.kind==='house'),fac:c.folkFac,near:true}; folkMore(c); } }
