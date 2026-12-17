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
