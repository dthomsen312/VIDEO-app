# edits96: a town's folk made a few a frame as you come near (the owner, 20 December: "It's literally unplayable because it's so
# choppy and so laggy ... It needs to play smooth as possible"). A town's folk come out as you come within its reach and 95 m
# (`cityTick`, every 1.5 s, on every page: a friend's page makes its own), and all of them were made in that one frame
# (`spawnFolk`: up to 52 in a capital and four guards, each a whole jointed figure, `makeCitizen`, about 0.7 ms; seed 4242's
# Merryburg, 56 in 58 ms). Now they are made while the frame has time (edits94's `appearOk`: up to 2 ms, at least one a frame),
# the rest in the frames after (`folkStep`, on every page), in the order made at once (each one's trade and home, then the
# guards at their posts) from what the town was as they began (`c.folkQ`: its homes, trades, the night or day, how many);
# a town left (out of its reach: they wait, and go at its next tick), or its folk sent home, before all are made makes no more;
# a town that grows meanwhile begins them again, as it does its folk. Off play (behind the loading card, on the title) all at once as before.

r("const APPEAR={t0:0,last:0,L:2,all:false,garr:false,armies:new Set()};",
  "const APPEAR={t0:0,last:0,L:2,all:false,garr:false,armies:new Set(),folk:new Set()};")

r("""  c.folk=[]; c.folkFac=fac;
  const homes=c.houses.filter(h=>h.kind==='house'); if(!homes.length||!c.nodes.length) return;
  const J=folkJobs(c), night=nightAmount()>0.55;
  for(let i=0;i<c.K.folk;i++){
    const home=homes[(i*5)%homes.length], n=c.nodes[(Math.random()*c.nodes.length)|0];
    const p=night?home.door:{x:n.x+rand(-1,1),z:n.z+rand(-1,1)};
    const m=makeCitizen(c,J[i%J.length],fac,p.x,p.z,home);
    if(night){ m.hidden=true; m.goal='home'; if(!poseAt(m,'sleep')) m.rig.g.visible=false; }
    c.folk.push(m);
  }
  for(const gp of c.guardPosts.slice(0,4)){ const m=makeCitizen(c,'guard',fac,gp.x,gp.z,null); m.post=gp; c.folk.push(m); }
}
""", """  c.folk=[]; c.folkFac=fac; c.folkQ=null;
  const homes=c.houses.filter(h=>h.kind==='house'); if(!homes.length||!c.nodes.length) return;
  // (edits96) made while the frame has time, the rest in the frames after (folkStep), from what the town is now
  c.folkQ={i:0,n:c.K.folk,g:0,G:c.guardPosts.slice(0,4),homes,J:folkJobs(c),night:nightAmount()>0.55,fac};
  folkMore(c);
}
function folkOk(){ return !running||appearOk(); }
function folkMore(c){
  const Q=c.folkQ, homes=Q.homes, J=Q.J, night=Q.night, fac=Q.fac;
  while(Q.i<Q.n){
    if(!folkOk()){ APPEAR.folk.add(c); return; }
    const t=performance.now(), i=Q.i++, home=homes[(i*5)%homes.length], n=c.nodes[(Math.random()*c.nodes.length)|0];
    const p=night?home.door:{x:n.x+rand(-1,1),z:n.z+rand(-1,1)};
    const m=makeCitizen(c,J[i%J.length],fac,p.x,p.z,home);
    if(night){ m.hidden=true; m.goal='home'; if(!poseAt(m,'sleep')) m.rig.g.visible=false; }
    c.folk.push(m); appearMade(t);
  }
  while(Q.g<Q.G.length){
    if(!folkOk()){ APPEAR.folk.add(c); return; }
    const t=performance.now(), gp=Q.G[Q.g++], m=makeCitizen(c,'guard',fac,gp.x,gp.z,null); m.post=gp; c.folk.push(m); appearMade(t);
  }
  c.folkQ=null; APPEAR.folk.delete(c);
}
// (edits96) each frame, on every page: the towns whose folk are still being made go on, while the frame has time; one you
// are out of reach of waits (its folk go at its next tick, cityTick; back in reach before that, it goes on)
function folkStep(){
  for(const c of APPEAR.folk){
    if(!c.spawned||!c.folkQ||!CITIES.includes(c)){ APPEAR.folk.delete(c); c.folkQ=null; continue; }
    if(Math.hypot(player.x-c.x,player.z-c.z)>c.R+120) continue;
    folkMore(c); if(c.folkQ) return;
  }
}
""")

# a town left, or its folk sent home, makes no more; a town that grows while its folk are being made begins them again
r("c.folk=[]; c.spawned=false; }", "c.folk=[]; c.spawned=false; c.folkQ=null; }")
r("if(c.folk&&c.folk.length) spawnFolk(c,c.folkFac);", "if(c.folk&&c.folk.length||c.folkQ) spawnFolk(c,c.folkFac);", 2)

r("  if(MP.pupQ.size) pupMake();   // (edits95)\n",
  "  if(MP.pupQ.size) pupMake();   // (edits95)\n"
  "  if(APPEAR.folk.size) folkStep();   // (edits96)\n")
