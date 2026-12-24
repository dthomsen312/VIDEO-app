# (edits108) Woodcutters walk out to the trees and fell them (the owner, 23 December: "if somebody puts down a lumber yard,
# period, I want those workers to be able to walk a good distance to the forest nearby or trees nearby within their area to
# try and get wood. It doesn't have to be within the immediate surroundings of the village").
#
# A lumber camp's workers stood at its log pile, 3 to 8 m from it (`workSpot`), swinging at nothing, and no tree round a camp
# ever fell. Now, while someone is within 200 m of the camp to see it, each woodcutter rests a few seconds at the camp, then
# looks for the nearest standing tree within 80 m of it that no other woodcutter has (`woodLook`: one look a frame for all
# the world's woodcutters, `WOOD.look`; the squares of land in view only, `c.group`, or on a host the squares already made
# when only a friend is near the camp; never land made for it), with a straight way to it from the camp over dry, walkable
# ground and through no wall (`woodWay`). They walk out to it, at work all the way (the camp's output and its 'Working' are
# as before: `runWork` counts those at work), work it for two and a half to three minutes (`m.cut` against `m.cutT`, a swing
# and a chop heard within 34 m every second or so), and fell it (`woodFell`: at most one woodcutter's tree down a second in
# all the world, `WOOD.lastFell`, so the forest is laid out again at most once a second for them; gone from the land and its
# drawing, growing back in its time as a tree you fell does, a burst of leaves and chips and the fall heard; a friend's page
# is told, as of a tree you fell), then walk back to the camp and rest there before the next. A tree given up (down, taken,
# no one near enough, or the way stuck) sends them back. Away from everyone they work at the camp as before, so nothing is
# done out of sight but what was. Nothing saved or sent but the fallen tree.

# the woodcutters' state, and the helpers, before the villagers' own behaviour
r("""function villagerAI(m,dt){
  m.think-=dt;""", """// (edits108) woodcutters walk out to the trees and fell them: see edits108.py
const WOOD={claim:new WeakMap(), bad:new WeakMap(), look:0, lastFell:-1e9, reach:80, C:[null,null,null,null], D:new Float64Array(4),
  e:{x:0,z:0,r:0.42,y0:0,fac:null}, DA:[0,0.6,-0.6,1.2,-1.2,1.8,-1.8,2.5,-2.5,3.14]};
// 1 if you are within r of a point, 2 if only a friend is, 0 if no one is (no list made, as humans() makes one)
function woodHuman(x,z,r){ const r2=r*r; if(player&&player.alive){ const dx=player.x-x, dz=player.z-z; if(dx*dx+dz*dz<r2) return 1; }
  for(const a of net.avatars){ if(!a.alive) continue; const dx=a.x-x, dz=a.z-z; if(dx*dx+dz*dz<r2) return 2; } return 0; }
// a tree no other woodcutter is working or walking to
function woodFree(o,m){ const w=WOOD.claim.get(o); return !w||w===m||w.dead||w.tree!==o; }
function woodDrop(m){ const o=m.tree; if(o&&WOOD.claim.get(o)===m) WOOD.claim.delete(o); m.tree=null; m.cut=0; }
// a straight way from (x0,z0) to (x1,z1): dry, walkable ground every 4 m, and no town wall or realm wall across it
function woodWay(x0,z0,x1,z1){
  const d=Math.hypot(x1-x0,z1-z0), n=Math.max(1,Math.ceil(d/4));
  for(let i=1;i<n;i++){ const t=i/n, x=x0+(x1-x0)*t, z=z0+(z1-z0)*t; if(groundAt(x,z)<0.3||slopeAt(x,z)>MAX_WALK) return false; }
  const m=Math.max(1,Math.ceil(d/1.5)); for(let i=1;i<m;i++){ const t=i/m; if(wallNear(x0+(x1-x0)*t,z0+(z1-z0)*t,0.6)) return false; }
  return !wallBetween(x0,groundAt(x0,z0)+1,z0,x1,groundAt(x1,z1)+1,z1);
}
// where to stand at a tree: a trunk's collider and half a metre from its middle (an axe's reach), on the side facing the
// work spot or the first way round from it that is dry and clear of every other tree, rock, building and wall (land already
// made only, as `workSpot` looks); false if there is none
function woodStand(m,o,cr,px,pz){
  const e=WOOD.e, a0=Math.atan2(pz-o.z,px-o.x), rr=cr+0.5; e.r=m.r||0.42; e.y0=groundAt(o.x,o.z); e.fac=m.fac; e.y=undefined;
  for(const da of WOOD.DA){ const a=a0+da, x=o.x+Math.cos(a)*rr, z=o.z+Math.sin(a)*rr; if(groundAt(x,z)<0.3) continue;
    e.x=x; e.z=z; pushOut(e,2); if(Math.abs(e.x-x)+Math.abs(e.z-z)<0.05){ m.wsx=x; m.wsz=z; return true; } }
  return false;
}
// the nearest standing tree within the camp's reach free to fell and with a straight way to it from the work spot:
// -1 another woodcutter has looked this frame, 0 none, 1 claimed (m.tree, and where to stand at it, m.wsx and m.wsz)
function woodLook(m,s,px,pz){
  if(WOOD.look) return -1; WOOD.look=1;
  const who=woodHuman(s.x,s.z,200); if(!who) return 0;
  const R=WOOD.reach, R2=R*R, C=WOOD.C, D=WOOD.D, cx0=Math.floor((s.x-R)/CHUNK), cx1=Math.floor((s.x+R)/CHUNK), cz0=Math.floor((s.z-R)/CHUNK), cz1=Math.floor((s.z+R)/CHUNK);
  let n=0;
  for(let cz=cz0;cz<=cz1;cz++) for(let cx=cx0;cx<=cx1;cx++){
    const c=chunks.get(ck(cx,cz)); if(!c||!c.objs||!(c.group||who===2)) continue;
    for(const o of c.objs){
      if(!o.alive||o.cleared||o.giant||!isWoody(o.t)||WOOD.bad.get(o)>time) continue;
      const dx=o.x-s.x, dz=o.z-s.z, d2=dx*dx+dz*dz; if(d2>R2||(n===4&&d2>=D[3])||!woodFree(o,m)) continue;
      let i=n<4?n++:3; while(i>0&&D[i-1]>d2){ D[i]=D[i-1]; C[i]=C[i-1]; i--; } D[i]=d2; C[i]=o;
    }
  }
  let got=null, cr=0;
  for(let i=0;i<n;i++){ const o=C[i]; C[i]=null; if(got) continue; const r=OBJ[o.t].col*o.s*Math.min(1.2,o.ys||1); if(woodWay(px,pz,o.x,o.z)&&woodStand(m,o,r,px,pz)){ got=o; cr=r; } }
  if(!got) return 0;
  WOOD.claim.set(got,m); m.tree=got; m.cut=0; m.cutT=rand(150,180); m.wcr=cr; m.stuck=0; m.jam=0; m.nav=null; m.cpath=null;
  return 1;
}
function woodFell(m,o){
  const now=performance.now(); if(now-WOOD.lastFell<1000) return;   // at most one woodcutter's tree down a second in all the world
  WOOD.lastFell=now;
  if(o.faded) unfade(o);
  o.alive=false; o.respawnAt=time+OBJ[o.t].resp; respawnList.push(o); writeObj(o);
  if(player&&Math.abs(o.x-player.x)+Math.abs(o.z-player.z)<160){ burst(o.x,o.y+2,o.z,'#4f7d3d',12); burst(o.x,o.y+0.9,o.z,'#8a6440',8); }
  sfxAt('fell',o.x,o.z,0.8);
  // everyone in a shared world sees the tree come down
  if(net.active) net.ev({t:'obj',cx:o.c.cx,cz:o.c.cz,i:o.c.objs.indexOf(o),at:r2(o.respawnAt)});
  woodDrop(m); m.wback=true; m.wrest=rand(5,10);
}
// a woodcutter's frame: true if it was spent out among the trees, false to go on as at any workplace (to and at the work spot)
function woodJob(m,s,px,pz,dj,dt){
  let o=m.tree;
  if(o&&(!o.alive||o.cleared||WOOD.claim.get(o)!==m||m.stuck>4||!woodHuman(s.x,s.z,200))){
    if(m.stuck>4) WOOD.bad.set(o,time+0.25);   // a tree the way to which sticks is left alone a while
    woodDrop(m); m.wback=true; m.wrest=rand(5,10); m.stuck=0; m.jam=0; m.nav=null; o=null; }
  if(!o){
    // back to the camp, at work all the way, while someone is near enough to see
    if(m.wback){ if(dj<=0.9||m.stuck>6||!woodHuman(s.x,s.z,200)){ m.wback=false; return false; } m.working=true; moveMob(m,px,pz,2.6,dt); return true; }
    if(dj>0.9) return false;
    // a rest at the camp first, then a look for a tree (one look a frame for all of them; none in reach, again in a while)
    if(m.wrest===undefined) m.wrest=rand(3,8);
    if(m.wrest>0){ m.wrest-=dt; return false; }
    const f=woodLook(m,s,px,pz); if(f<0) return false;
    if(!f){ m.wrest=rand(20,40); return false; }
    o=m.tree;
  }
  m.working=true;
  const dx=o.x-m.x, dz=o.z-m.z, d=Math.hypot(dx,dz);
  if(d>m.wcr+0.6){
    // to the place to stand (a walker stops 0.2 to 0.3 m short of where it goes: the last steps onto it, found clear, by hand)
    const sx=m.wsx-m.x, sz=m.wsz-m.z, sd=Math.hypot(sx,sz);
    if(sd>0.3){ moveMob(m,m.wsx,m.wsz,2.6,dt); return true; }
    if(sd>0.04){ const st=Math.min(sd,1.3*dt); m.x+=sx/sd*st; m.z+=sz/sd*st; m.moving=true; m.face=Math.atan2(sx,sz); return true; }
  }
  // at the tree: facing it, a swing every second or so, and down in its time
  m.moving=false; m.stuck=0; m.face=Math.atan2(dx,dz);
  m.workT=(m.workT||0)-dt; if(m.workT<=0){ m.workT=rand(0.9,1.8); m.swing=1; sfxAt('chop',o.x,o.z,0.4); }
  m.cut=(m.cut||0)+dt; if(m.cut>=m.cutT) woodFell(m,o);
  return true;
}
function villagerAI(m,dt){
  m.think-=dt;""")

# at a lumber camp the woodcutter's frame goes to the trees first
r("""    const dj=Math.hypot(px-m.x,pz-m.z);
    if(dj>0.9){ m.working=false; if((dj>25||m.cpath)&&commute(m,px,pz,2.6,dt)) return; moveMob(m,px,pz,2.6,dt); }""",
"""    const dj=Math.hypot(px-m.x,pz-m.z);
    if(s.type==='lumber'&&woodJob(m,s,px,pz,dj,dt)) return;   // (edits108) out to the trees
    if(dj>0.9){ m.working=false; if((dj>25||m.cpath)&&commute(m,px,pz,2.6,dt)) return; moveMob(m,px,pz,2.6,dt); }""")

# one look for a tree a frame for all the world's woodcutters
r("""function update(dt){
  APPEAR.t0=0;   // (edits94)""", """function update(dt){
  APPEAR.t0=0;   // (edits94)
  WOOD.look=0;   // (edits108)""")

# a new host's woodcutters look for their trees afresh
r("""    if(m.kind==='villager'){ m.job=structById.get(m.jobId)||null; m.working=false; }""",
"""    if(m.kind==='villager'){ m.job=structById.get(m.jobId)||null; m.working=false; m.tree=null; m.cut=0; m.wback=false; }""")
