# edits11: the owner's notes from playing, 18 Dec ("the steps in the rivers don't work"; bridges you can swim under
# and walk over; the shops and the gear in homes labelled; iron worked only at an anvil)

# a stair of solid stone (the river stairs, which have ws: the side the water is on): whoever is too far below its
# steps to step onto them is kept out of it, to the water's side, as by a wall (a swimmer used to swim into the steps)
r("""function rampOne(e,ey,r){
  const dx=e.x-r.x, dz=e.z-r.z, c=Math.cos(r.rot), s=Math.sin(r.rot), lx=dx*c-dz*s, lz=dx*s+dz*c;
  if(Math.abs(lx)>r.hx+0.1||Math.abs(lz)>r.hz+0.1) return;
  const h=r.y0+(r.y1-r.y0)*clamp((lx+r.hx)/(2*r.hx),0,1);""",
"""function rampOne(e,ey,r){
  const dx=e.x-r.x, dz=e.z-r.z, c=Math.cos(r.rot), s=Math.sin(r.rot), lx=dx*c-dz*s, lz=dx*s+dz*c;
  // (someone in the water, feet well under it, hauls themselves onto a step up to a hand's breadth above it)
  if(r.ws&&e.r&&Math.abs(lx)<r.hx&&Math.abs(lz)<r.hz+e.r){ const h=r.y0+(r.y1-r.y0)*clamp((lx+r.hx)/(2*r.hx),0,1);
    if(ey<h-(ey<-0.6?1.35:0.75)){ const nz=r.ws*(r.hz+e.r); e.x=r.x+lx*c+nz*s; e.z=r.z-lx*s+nz*c; return; }
    if(ey<h-0.75){ if(Math.abs(lz)<=r.hz+0.1) e.standTop=Math.max(e.standTop,h); return; } }
  if(Math.abs(lx)>r.hx+0.1||Math.abs(lz)>r.hz+0.1) return;
  const h=r.y0+(r.y1-r.y0)*clamp((lx+r.hx)/(2*r.hx),0,1);""")

# ---- real bridges (river24.js since 18 Dec): the river runs on under a bridge, and the deck is walked over ----
# a bridge's deck where (x, z) is on one (the flat ramp a river town's bridge carries, marked deck), else -1e9
r("""function rampAt(e,ey){""","""function deckAt(x,z){ const L=rampGrid.get((Math.floor(x/WG)+5000)*10007+(Math.floor(z/WG)+5000)); if(!L) return -1e9;
  for(const r of L){ if(!r.deck) continue; const dx=x-r.x, dz=z-r.z, c=Math.cos(r.rot), s=Math.sin(r.rot); if(Math.abs(dx*c-dz*s)<=r.hx&&Math.abs(dx*s+dz*c)<=r.hz) return r.y0; }
  return -1e9; }
function rampAt(e,ey){""")
# the stone under a deck (a bridge's piers) is no bar to the walkers' network, which runs over it
r("""  if(w.gate) return false;""","""  if(w.gate||w.under) return false;""")
# where a person or a beast stands: people and beasts never swim, so on a bridge they are always on its deck
r("""    m.y=m.perch!==undefined?m.perch:m.lift!==undefined?m.lift:m.kind==='fish'?Math.max(groundAt(m.x,m.z)+0.3,-0.7):Math.max(mobFloor(m.x,m.y,m.z,m.r),!m.pup&&m.standTop>-1e8?m.standTop:-1e9,frozen()?0:-0.9);""",
  """    m.y=mobY(m);""")
r("""function moveMob(m,gx,gz,spd,dt){""","""function mobY(m){ return m.perch!==undefined?m.perch:m.lift!==undefined?m.lift:m.kind==='fish'?Math.max(groundAt(m.x,m.z)+0.3,-0.7):Math.max(mobFloor(m.x,m.y,m.z,m.r),!m.pup&&m.standTop>-1e8?m.standTop:-1e9,deckAt(m.x,m.z),frozen()?0:-0.9); }
function moveMob(m,gx,gz,spd,dt){""")
# deep water turns people back, but not a bridge over it
r("""  if(groundAt(nx,nz)<-1.2&&!frozen()){ m.stuck+=dt; m.moving=false; return false; }""",
  """  if(groundAt(nx,nz)<-1.2&&!frozen()&&deckAt(nx,nz)<-1e8){ m.stuck+=dt; m.moving=false; return false; }""")
r("""&&!m.ridden&&!m.pose&&groundAt(gx,gz)>-1){""","""&&!m.ridden&&!m.pose&&(groundAt(gx,gz)>-1||deckAt(gx,gz)>-1e8)){""")
# a way found on foot: a step on a bridge's deck is dry
r("""return {y:Math.max(f,-0.9),wet:g<-1.3};""","""return {y:Math.max(f,-0.9),wet:g<-1.3&&f<-0.3};""")
# you wade, and the current takes you, only with your feet in the water (not on a bridge over it)
r("""  else if(g0<-0.3&&!frozen()) spd*=0.62;""","""  else if(g0<-0.3&&!frozen()&&player.y<0.2) spd*=0.62;""")
r("""  if(g0<-0.3&&!frozen()){ const fl=riverFlow(player.x,player.z);""","""  if(g0<-0.3&&!frozen()&&player.y<0.2){ const fl=riverFlow(player.x,player.z);""")
r("""  if((g0<-0.2||(g0<3&&(player.blockedSteep||0)>0))&&!frozen()) player.wetT""","""  if(((g0<-0.2&&player.y<0.2)||(g0<3&&(player.blockedSteep||0)>0))&&!frozen()) player.wetT""")
# no paving under the water (a street over a bridge is the deck's; the river's bed under it is not paved)
r("""        for(const cc of cityNear){ const v=paveOne(cc,px,pz); if(v){ isPath=v+2; break; }""",
  """        const py=(pos[f*9+1]+pos[f*9+4]+pos[f*9+7])/3;
        for(const cc of cityNear){ const v=py<-0.5?0:paveOne(cc,px,pz); if(v){ isPath=v+2; break; }""")
r("""        if(cityNear.length) for(let f=0;f<N;f++){ if(info[f*6+5]) continue; const px=(pos[f*9]+pos[f*9+3]+pos[f*9+6])/3, pz=(pos[f*9+2]+pos[f*9+5]+pos[f*9+8])/3; for(const cc of cityNear) if(paveOne(cc,px,pz)){""",
  """        if(cityNear.length) for(let f=0;f<N;f++){ if(info[f*6+5]) continue; const px=(pos[f*9]+pos[f*9+3]+pos[f*9+6])/3, pz=(pos[f*9+2]+pos[f*9+5]+pos[f*9+8])/3; if((pos[f*9+1]+pos[f*9+4]+pos[f*9+7])/3<-0.5) continue; for(const cc of cityNear) if(paveOne(cc,px,pz)){""")
# (for tests) a person walked a step toward a point, and stood where they would stand
r("""window.realmstead={smoke:SMOKE,""","""window.realmstead={walkMob:(m,gx,gz,dt)=>{ const d=moveMob(m,gx,gz,1.6,dt); m.y=mobY(m); return d; },deckAt,smoke:SMOKE,""")
# on a bridge's deck the ground below (the river's bed, its steep banks) neither slows a walker nor turns one back
r("""  if(len>0&&!player.gliding){ const tx=player.x+mx, tz=player.z+mz; if(groundAt(tx,tz)>g0+0.01) spd*=uphillK(player.x,player.z,tx,tz); }""",
  """  if(len>0&&!player.gliding){ const tx=player.x+mx, tz=player.z+mz; if(groundAt(tx,tz)>g0+0.01&&!(onBuilt&&player.standTop>g0+0.5)) spd*=uphillK(player.x,player.z,tx,tz); }""")
r("""  if(!featAt(nx,nz)&&m.kind!=="bird"){ const gN=groundAt(nx,nz);""","""  if(!featAt(nx,nz)&&m.kind!=="bird"&&deckAt(m.x,m.z)<-1e8&&deckAt(nx,nz)<-1e8){ const gN=groundAt(nx,nz);""")

# ---- (the owner, 18 Dec: beasts "walk into the water sometimes", "kind of on an angle ... headed into the water") ----
# beasts of the land keep out of the water: no step into it above their knees (a step back out of it is always allowed)
r("""  if(groundAt(nx,nz)<-1.2&&!frozen()&&deckAt(nx,nz)<-1e8){ m.stuck+=dt; m.moving=false; return false; }""",
  """  if(groundAt(nx,nz)<-1.2&&!frozen()&&deckAt(nx,nz)<-1e8){ m.stuck+=dt; m.moving=false; return false; }
  if(FAUNA[m.kind]&&!FAUNA[m.kind].water&&!m.ridden&&!frozen()){ const gN=groundAt(nx,nz); if(gN<-0.3&&gN<groundAt(m.x,m.z)-0.01&&deckAt(nx,nz)<-1e8){ m.stuck+=dt; m.moving=false; return false; } }""")
# a beast running from you runs along the bank rather than into the water
r("""  const away=(spd,from)=>{ const a=Math.atan2(m.x-from.x,m.z-from.z); moveMob(m,m.x+Math.sin(a)*5,m.z+Math.cos(a)*5,spd,dt); };""",
  """  const away=(spd,from)=>{ const a0=Math.atan2(m.x-from.x,m.z-from.z); for(const da of [0,0.6,-0.6,1.2,-1.2,1.8,-1.8]){ const gx=m.x+Math.sin(a0+da)*5, gz=m.z+Math.cos(a0+da)*5; if(da===-1.8||frozen()||groundAt(gx,gz)>-0.3||deckAt(gx,gz)>-1e8){ moveMob(m,gx,gz,spd,dt); return; } } };""")
# and ambles about on dry ground
r("""    m.goal={x:home.x+Math.cos(a)*r,z:home.z+Math.sin(a)*r};""",
  """    m.goal={x:home.x+Math.cos(a)*r,z:home.z+Math.sin(a)*r};
    for(let k=0;k<5&&!frozen()&&groundAt(m.goal.x,m.goal.z)<0.1&&deckAt(m.goal.x,m.goal.z)<-1e8;k++){ const b=Math.random()*6.28; m.goal={x:home.x+Math.cos(b)*r,z:home.z+Math.sin(b)*r}; }""")
