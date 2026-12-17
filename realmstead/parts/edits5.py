# ---- edits5: the critic's playthrough, acted on (docs/critique/2026-12-17-critic-playthrough.md) ----

# M1: a fast step is taken in short pieces, each pushed out of walls, so nothing passes through a 28 cm house wall
# at any frame rate (sprint at 20 fps, a dash, a horse)
r("    if(!blocked){ player.x=nx; player.z=nz; player.walk+=sp*dt*0.55; }",
  "    if(!blocked){ sweepTo(player,nx,nz); player.walk+=sp*dt*0.55; }")
r("function faceAhead(x,z,vx,vz){", r'''function sweepTo(e,nx,nz){
  const dx=nx-e.x, dz=nz-e.z, n=Math.min(12,Math.ceil(Math.hypot(dx,dz)/0.2));
  if(n<=1){ e.x=nx; e.z=nz; return; }
  for(let i=0;i<n;i++){ e.x+=dx/n; e.z+=dz/n; if(i<n-1) pushOut(e,true); }
}
// M2: a slope too steep to climb turns you along it (the part of your step that goes up it is taken away). Walking
// straight into it, you are turned toward the side where it gives way sooner; only when neither side goes on do you stop
function slideAlong(x,z,vx,vz,want){
  const v=Math.hypot(vx,vz)||1, l=Math.max(v,want||0)||1, dx=vx/v, dz=vz/v, fx=x+dx*0.9, fz=z+dz*0.9, e=0.7;
  const gx=(groundAt(fx+e,fz)-groundAt(fx-e,fz))/(2*e), gz=(groundAt(fx,fz+e)-groundAt(fx,fz-e))/(2*e), gl=Math.hypot(gx,gz);
  if(gl<1e-3) return null;
  const ux=gx/gl, uz=gz/gl, d=dx*ux+dz*uz; if(d<=0) return null;
  const g0=groundAt(x,z);
  // along a face you traverse it: a step there is fine while it climbs gently, however steep the face itself is
  const along=(tx,tz,from,dist)=>groundAt(tx,tz)-from<=Math.min(0.55,dist*0.4);
  // ...and the way you wanted to go is open again once a step that way is an ordinary one
  const open=(tx,tz,from)=>{ const h=groundAt(tx,tz); return onRoad(tx,tz,0.3)||(h-from<=0.55&&!(h>from+0.01&&slopeAt(tx,tz)>MAX_WALK)); };
  // already at an angle to it: carry on the way you lean, at the part of your speed that runs along it
  const tx=dx-d*ux, tz=dz-d*uz, s=Math.hypot(tx,tz);
  if(s>=0.3&&along(x+tx/s*1.1,z+tz/s*1.1,g0,1.1)){ player.slideSide=0; const k=l*Math.max(0.45,s)*0.9/s; return {vx:tx*k,vz:tz*k}; }
  // head on (or that way is shut): which way along it opens up first, looked for up to 12 m each way
  const tryS=sd=>{ const ax=-uz*sd, az=ux*sd; return along(x+ax*1.1,z+az*1.1,g0,1.1)?{vx:ax*l*0.7,vz:az*l*0.7}:null; };
  let side=player.slideSide&&time-player.slideT<1/DAY_SEC?player.slideSide:0;   // (time counts days)
  if(!side){
    let best=0, bestK=1e9; const far={1:0,'-1':0};
    for(const sd of [1,-1]){ let ph=g0;
      for(let k=1;k<=12;k++){ const px=x-uz*sd*k, pz=z+ux*sd*k; if(!along(px,pz,ph,1)) break; far[sd]=k; ph=groundAt(px,pz);
        if(open(px+dx*1.5,pz+dz*1.5,ph)){ if(k<bestK){ bestK=k; best=sd; } break; } } }
    side=best||(far[1]>=far[-1]?1:-1); player.slideFlips=0;
  }
  // a pocket with no way on either side: one turn back, then you stop
  let r=tryS(side);
  if(!r&&(player.slideFlips||0)<1){ side=-side; r=tryS(side); player.slideFlips=(player.slideFlips||0)+1; }
  if(r){ player.slideSide=side; player.slideT=time; }
  return r;
}
function faceAhead(x,z,vx,vz){''')
r("player.climbing=true; player.food-=dt*0.25; } else { blocked=true; player.blockedSteep=1.5; } }",
  "player.climbing=true; player.food-=dt*0.25; } else { const sv=slideAlong(player.x,player.z,player.vx,player.vz,Math.hypot(wantX,wantZ)); player.blockedSteep=1.5; if(sv){ player.vx=sv.vx; player.vz=sv.vz; nx=player.x+sv.vx*dt; nz=player.z+sv.vz*dt; } else blocked=true; } }")

# S1: a saved world comes back with the caves it had. On loading, a cave mouth looked for its cave before the land
# round it had been made, found none, and cut a second, different cave over the first (five more caves within
# 1.2 km of the start in seed 909, and the ground about them changed). The land is made first, so the mouth finds
# its own cave; a guest is sent the same mouths and now sees the same caves as the host
r("      let f=features.find(f=>f.kind==='cave'&&Math.hypot(f.mouth.x-x,f.mouth.z-z)<6);",
  "      if(GEN>=6) ensureReg(x,z);\n      let f=features.find(f=>f.kind==='cave'&&Math.hypot(f.mouth.x-x,f.mouth.z-z)<6);")

# S2: a saved world comes back with the ground along its roads as it was. Roads were saved to the whole metre, so on
# loading each one lay up to half a metre off its old line and cut its verges anew: up to 9 m of difference beside
# a mountain road in seed 909, and a guest (who is sent the save) walked on other ground than the host. Points are
# kept to the centimetre (about 40 KB more in a large world)
r("roads:roads.map(r=>({p:r.pts.flat().map(v=>Math.round(v)),", "roads:roads.map(r=>({p:r.pts.flat().map(r2),")

# ---- teaching through play (docs/critique/2026-12-17-critic-playthrough.md, F2–F8) ----
# (test handle: place a building as a click would; the keys held down)
r("window.realmstead={get mp(){", "window.realmstead={tryPlace,keys,get mp(){")
# F3: placing something puts the build away, so the next click mines or chops again (with wood for a second torch,
# the next click at a rock tried to place another: "Something is in the way"). Walls stay in hand, since they are
# laid in lines, and holding Shift keeps any build in hand
r("  if(!hasCost(effCost(b.cost))) player.build=null;\n  buildHotbar();\n}",
  "  if(!hasCost(effCost(b.cost))||!(id==='wall'||id==='stonewall'||keys.ShiftLeft||keys.ShiftRight)) player.build=null;\n  buildHotbar();\n}")
# F5: a chest in a cave is shown by the cave's mouth until you are at it or inside (on five of eight seeds the first
# chest lies in a cave, and the marker stood on the chest: 62 m under a mountain on the critic's seed)
r("L.push({k:k+n,x,z,y,tier,ry:", "L.push({k:k+n,x,z,y,tier,m:f.mouth,ry:")
r("const nearChest=r=>near(chestsNear(r));",
  "const nearChest=r=>near(chestsNear(r));\nconst chestWay=c=>{ if(!c||!c.m) return c; const m=c.m; return Math.hypot(m.x-player.x,m.z-player.z)<10||player.y<groundAt(player.x,player.z)-2.5?c:m; };")
r("at:()=>nearChest(900)", "at:()=>chestWay(nearChest(900))", 2)
# F4: food is met third, right after the first fire (it was goal 6 of 7: food lasts about 12 minutes, starving kills
# in 100 s, and night falls about 5 minutes in). Goals are kept by name, so a path under way is unchanged
r("  {id:'berries',ic:'food',t:'Pick berries',n:3,v:()=>Math.max(starterFood(),cnt('got_berries')),at:()=>nearKind(BUSH),rw:[5,20]},\n", "")
r("  {id:'torch',ic:'torch',key:'B',t:'Light a torch',ok:()=>!!player.fac,need:()=>({wood:10}),rw:[5,30]},\n",
  "  {id:'torch',ic:'torch',key:'B',t:'Light a torch',ok:()=>!!player.fac,need:()=>({wood:10}),rw:[5,30]},\n  {id:'berries',ic:'food',t:'Pick berries',n:3,v:()=>Math.max(starterFood(),cnt('got_berries')),at:()=>nearKind(BUSH),rw:[5,20]},\n")
# F6: the open road starts at the town, its board and a job, so you hold coins before the ally goal asks for gifts
# (it opened the chapter with no marker and odds of 5–19%); and "Get paid" marks a hunt job's quarry, the nearest
# animal of the kind wanted, or the town once the goods for a gather job are in your pack (it showed nothing for these)
r("  {id:'ally',ic:'flag',key:'R',t:'Make an ally',when:()=>ownsRealm()&&!net.active,ok:()=>factions.some(f=>allied(player.fac,f.id)),rw:[25,80]},\n", "")
r("  {id:'paid',ic:'coins',t:'Get paid',ok:()=>cnt('jobdone')>0,at:()=>{ const j=colony&&jobsState().jobs.find(j=>j.to); return j?j.to:null; },rw:[20,70]},\n",
  "  {id:'paid',ic:'coins',t:'Get paid',ok:()=>cnt('jobdone')>0,at:()=>{ const S=colony&&jobsState(); if(!S) return null; const j=S.jobs.find(j=>j.to); if(j) return j.to;"
  " const h=S.jobs.find(j=>j.kind==='hunt'&&(j.got||0)<j.n); if(h) return near(mobs,m=>!m.dead&&!m.tamed&&m.kind===h.what);"
  " const g=S.jobs.find(j=>j.kind==='gather'&&(inv[j.what]||0)>=j.n), C=g&&CITIES[g.city]; return C&&C.anchor?C.anchor:null; },rw:[20,70]},\n"
  "  {id:'ally',ic:'flag',key:'R',t:'Make an ally',when:()=>ownsRealm()&&!net.active,ok:()=>factions.some(f=>allied(player.fac,f.id)),rw:[25,80]},\n")

# ---- final review fixes (docs/superpowers/plans/2026-12-17-realmstead-online.md, final review) ----
# (test handles: the court's levy, and laying a road)
r("window.realmstead={tryPlace,keys,", "window.realmstead={tryPlace,keys,courtDo,courtState,addRoad,")
# 1. A host whose line drops, or whose computer sleeps, while a friend keeps the world going. It stops claiming to host
# (its reconnect carries h:0, and it saves nothing), and once back it either finds someone else hosting, or a save made
# after its own, and joins the world afresh; or finds neither and hosts on. Guests wait a few seconds before taking
# over from a host whose line vanished (a short blip changes nothing), and put a host that stays silent out of the
# running (if their own line answers a ping), telling the others in their presence (dp).
r("function electHost(){\n  const list=[];\n  for(const p of MP.room.peers()){\n    if(p.kind!=='viewer') continue;",
  "function hosting(){ return net.active&&net.isHost&&!MP.cut; }\n"
  "function deposedSet(ps){ const s=new Set(); if(MP.deposed) s.add(MP.deposed.peer); for(const p of ps){ const pr=p.presence||{}; if(!p.sameTab&&pr.w===MP.world&&typeof pr.dp==='string') s.add(pr.dp); } return s; }\n"
  "function electHost(){\n  const list=[], ps=MP.room.peers(), out=deposedSet(ps);\n  for(const p of ps){\n    if(p.kind!=='viewer'||out.has(p.peer)) continue;")
r("    if(p.sameTab){ if(MP.inWorld) list.push({peer:p.peer,h:net.active&&net.isHost?1:0,s:MP.since,y:MP.yield?1:0}); continue; }",
  "    if(p.sameTab){ if(MP.inWorld) list.push({peer:p.peer,h:hosting()?1:0,s:MP.since,y:MP.yield?1:0}); continue; }")
r("  const p=player, pr={w:MP.world,s:MP.since,h:net.active&&net.isHost?1:0,yd:MP.yield?1:0,u:MY_ID};",
  "  const p=player, pr={w:MP.world,s:MP.since,h:hosting()?1:0,yd:MP.yield?1:0,u:MY_ID,dp:MP.deposed?MP.deposed.peer:null};")
r("  const hp=electHost(); MP.hostPeer=hp;\n  if(net.active&&!MP.loading){ if(hp===MP.peer&&!net.isHost) becomeHost(); else if(hp!==MP.peer&&net.isHost) becomeGuest(); }\n  renderPlayers();\n}",
  "  if(MP.deposed){ const d=ps.find(p=>p.peer===MP.deposed.peer); if(!d||(+(d.presence||{}).s||0)!==MP.deposed.s) MP.deposed=null; }\n"
  "  const prev=MP.hostPeer, hp=electHost(), now=performance.now();\n"
  "  // the host's line went dead without a goodbye: it may be back in a moment, so wait a little before taking over\n"
  "  const vanished=net.active&&!net.isHost&&hp===MP.peer&&prev&&prev!==MP.peer&&!ps.some(p=>p.peer===prev);\n"
  "  if(vanished&&!MP.waitHost){ MP.waitHost=now+4000; setTimeout(()=>{ if(MP.inWorld) refreshPeers(); },4100); }\n"
  "  if(!(vanished&&now<MP.waitHost)){\n"
  "    MP.waitHost=0; if(hp!==prev) MP.heard=Date.now(); MP.hostPeer=hp;\n"
  "    // a host the others put out of the running does not just step down: what it runs is no longer the world (cutTick)\n"
  "    if(net.active&&net.isHost&&!MP.cut&&deposedSet(ps).has(MP.peer)) cutOff(0);\n"
  "    // and roles change only on a live line, never for a host that was cut off\n"
  "    if(net.active&&!MP.loading&&!MP.cut&&MP.room.connected()){ if(hp===MP.peer&&!net.isHost) becomeHost(); else if(hp!==MP.peer&&net.isHost) becomeGuest(); }\n"
  "  }\n  renderPlayers();\n}\n"
  "function cutOff(ms){ if(!net.active||!net.isHost) return; if(!MP.cut) MP.roadsAtCut=MP.roadsSent; MP.cut=true; MP.cutCheck=performance.now()+ms; sendPresence(true); }\n"
  "function cutTick(){\n"
  "  if(!MP.cut||MP.rejoining||MP.cutBusy||!MP.room||!MP.room.connected()||performance.now()<MP.cutCheck) return;\n"
  "  MP.cutBusy=true;\n"
  "  (async()=>{\n"
  "    const ps=MP.room.peers();\n"
  "    let other=deposedSet(ps).has(MP.peer)||ps.some(p=>{ const pr=p.presence||{}; return !p.sameTab&&p.kind==='viewer'&&pr.w===MP.world&&(pr.h|0)&&!(pr.yd|0); });\n"
  "    // nobody else hosts: unless someone saved the world after this host did, it hosts on\n"
  "    if(!other){ try{ const m=await MP.db.doc('world/meta').get(); other=m.exists&&(m.data()||{}).ver!==MP.savedVer; }catch(e){ MP.cutCheck=performance.now()+2500; return; } }\n"
  "    if(other) rejoinShared();\n"
  "    else { MP.cut=false; MP.sent=new Map(); MP.facSent=new Map(); MP.roadsSent=Math.min(MP.roadsSent,MP.roadsAtCut||0); sendPresence(true); refreshPeers(); }\n"
  "  })().finally(()=>{ MP.cutBusy=false; });\n"
  "}\n"
  "// what this computer ran while cut off is not the shared world: it is let go unsaved, and the world joined afresh\n"
  "// (your own things, where you stand and what you carry, are kept)\n"
  "async function rejoinShared(){\n"
  "  if(MP.rejoining) return; MP.rejoining=true;\n"
  "  try{\n"
  "    net.isHost=false; MP.cut=false; leaveShared();\n"
  "    running=false; $('loading').hidden=false;\n"
  "    await joinShared();\n"
  "    if(!net.active){ $('loading').hidden=true; $('hud').hidden=true; showOverlay('title'); }\n"
  "  } finally { MP.rejoining=false; }\n"
  "}\n"
  "// a guest that has heard nothing from its host for a while, though its own line answers a ping, puts the host out\n"
  "function silentHost(){\n"
  "  if(MP.loading||!MP.room.connected()||!MP.hostPeer||MP.hostPeer===MP.peer||(MP.deposed&&MP.deposed.peer===MP.hostPeer)) return;\n"
  "  const now=Date.now(); if(!MP.heard) MP.heard=now;\n"
  "  if(now-MP.heard<12000){ MP.pingAt=0; return; }\n"
  "  if(!MP.pingAt||now-MP.pingAt>6000){ MP.pingAt=now; MP.room.ping(); return; }\n"
  "  if(MP.room.heard()<=MP.pingAt) return;\n"
  "  const h=MP.room.peers().find(p=>p.peer===MP.hostPeer);\n"
  "  MP.deposed={peer:MP.hostPeer,s:h?+(h.presence||{}).s||0:0}; MP.pingAt=0;\n"
  "  sendPresence(true); refreshPeers();\n"
  "}")
r("  if(!MP.db||!net.active||!net.isHost) return MP.savedVer;", "  if(!MP.db||!net.active||!net.isHost||MP.cut) return MP.savedVer;")
r("    if(MP.hostPeer&&msg.peer!==MP.hostPeer) return;\n    if(MP.loading){ if(MP.buffer.length<400) MP.buffer.push(['h',d]); return; }",
  "    if(MP.hostPeer&&msg.peer!==MP.hostPeer) return;\n    MP.heard=Date.now();\n    if(MP.loading){ if(MP.buffer.length<400) MP.buffer.push(['h',d]); return; }")
r("  R.onConnection(()=>{ if(net.active) renderPlayers(); },()=>{});",
  "  R.onConnection(()=>{ if(net.active) renderPlayers(); },()=>{});\n"
  "  R.onConnection(up=>{ if(!net.active) return; if(!up){ if(net.isHost) cutOff(Infinity); } else if(MP.cut) MP.cutCheck=performance.now()+2500; },()=>{});")
r("function mpTick(dt){\n  if(!net.active) return;",
  "function mpTick(dt){\n  if(!net.active) return;\n"
  "  // the computer slept, or the page stood frozen: time jumped (a host was as good as cut off)\n"
  "  const wall=Date.now(); if(MP.wall&&wall-MP.wall>10000){ MP.heard=wall; if(net.isHost) cutOff(2500); } MP.wall=wall;\n"
  "  cutTick();")
r("    if(MP.gcT<=0){ MP.gcT=1; const now=performance.now(); for(const m of mobs) if(m.pup&&!m.dead&&now-m.seen>7000&&player.riding!==m){ m.dead=true; scene.remove(m.rig.g); MP.pups.delete(m.id); } }\n  }\n}",
  "    if(MP.gcT<=0){ MP.gcT=1; const now=performance.now(); for(const m of mobs) if(m.pup&&!m.dead&&now-m.seen>7000&&player.riding!==m){ m.dead=true; scene.remove(m.rig.g); MP.pups.delete(m.id); } }\n    silentHost();\n  }\n}")
r("    refreshPeers(); sendPresence(true);\n    if(net.isHost){ MP.saveT=fresh?2:30; }",
  "    MP.heard=Date.now(); refreshPeers(); sendPresence(true);\n    if(net.isHost){ MP.saveT=fresh?2:30; }")
# 2. A host still loading its own world holds requests until the world is in (a join answered meanwhile saved a world
# not yet loaded, or warned that it could not)
r("  R.on('q',msg=>{ if(!net.active||!net.isHost||msg.sameTab) return; const a=MP.avatars.get(msg.peer); const uid=msg.by||(a&&a.uid); if(uid) hostReq(msg.data||{},uid); },()=>{});",
  "  R.on('q',msg=>{ if(!net.active||!net.isHost||msg.sameTab) return; const a=MP.avatars.get(msg.peer); const uid=msg.by||(a&&a.uid); if(!uid) return;\n"
  "    if(MP.loading){ if(MP.buffer.length<400) MP.buffer.push(['q',{d:msg.data||{},uid}]); return; }\n"
  "    hostReq(msg.data||{},uid); },()=>{});")
r("    for(const [k,d] of MP.buffer.splice(0)){ if(k==='h') onHostMsg(d); else onWorldEv(d); }",
  "    for(const [k,d] of MP.buffer.splice(0)){ if(k==='h') onHostMsg(d); else if(k==='q'){ if(net.isHost) hostReq(d.d,d.uid); } else onWorldEv(d); }")
# 3. Men levied at a guest's court go to its realm's pool on the host (they were added to the guest's copy, which the
# host's next state message overwrote)
r("{ const P=troopsOf(player.fac); P.army=(P.army||0)+h.power; }",
  "if(net.active) net.req({op:'men',n:h.power}); else { const P=troopsOf(player.fac); P.army=(P.army||0)+h.power; }")
r("    case 'recruit': { if(!mine) return;",
  "    case 'men': if(mine){ const P=troopsOf(fac); P.army=(P.army||0)+clamp(+d.n|0,0,20); } return;\n    case 'recruit': { if(!mine) return;")
# 4. Roads reach guests to the centimetre and whole (they went rounded to the metre and thinned to 420 points)
r("    let pts=r.pts; while(pts.length>420) pts=pts.filter((p,k)=>k%2===0||k===pts.length-1);", "    const pts=r.pts;")
r("mpSend('h',{t:'rd',i,p:pts.flat().map(v=>Math.round(v)),f:r.from});", "mpSend('h',{t:'rd',i,p:pts.flat().map(r2),f:r.from});")
# 5. A realm's colour and name are plain wherever they come from (a saved world, or another player's page): a colour
# went into style="..." as it came, so a crafted one could run script on everyone's page
r("  const f=Object.assign({res:30,grudge:-1,fallen:false,fallenAt:0,lastOffer:-1,standing:0,ruler:'ai',aggression:0.2,maxOut:2,kingDeadAt:-9},d);",
  "  const f=Object.assign({res:30,grudge:-1,fallen:false,fallenAt:0,lastOffer:-1,standing:0,ruler:'ai',aggression:0.2,maxOut:2,kingDeadAt:-9},d);\n  f.color=plainColor(f.color); f.name=plainName(f.name);")
r("function makeFaction(d){",
  "function plainColor(c){ return typeof c==='string'&&/^#[0-9a-f]{6}$/i.test(c)?c:'#8a8a86'; }\n"
  "function plainName(s){ return String(s==null?'':s).replace(/[\\u0000-\\u001f<>\"]/g,'').trim().slice(0,40)||'A Realm'; }\n"
  "function makeFaction(d){")
r("    else { const col=F.color, mineName=F.id===MY_REALM?F.name:null; Object.assign(F,fd);",
  "    else { const col=F.color, mineName=F.id===MY_REALM?F.name:null; if('color' in fd) fd.color=plainColor(fd.color); if('name' in fd) fd.name=plainName(fd.name); Object.assign(F,fd);")
