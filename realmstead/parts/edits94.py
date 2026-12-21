# edits94: soldiers who appear as someone comes near, made a few a frame (the owner, 20 December: "It's literally unplayable
# because it's so choppy and so laggy ... It needs to play smooth as possible"). An army marching within 170 m of a player is made
# in sight (`armyMaterialize`: up to 30 soldiers), a city's garrison as one comes within its reach and 130 m (`garrisonTick`: up to
# 22 at a walled city), a fire's guards within 110 m (up to 8); each soldier is a whole jointed figure (`spawnUnit`, `pplRig`,
# `makeRig`), and all of them were made in the frame the army or the city came near. Now each is made while the frame has time for
# it (`APPEAR`, `appearOk`: what is left of the frame up to 2 ms, at least one soldier a frame, another only while the last one's
# time still fits), and what is left is made in the frames after (`appearStep`, each frame: an army's column goes on, the
# garrisons are looked at again) rather than at the next army tick (every 0.5 s) or garrison tick (every 1.5 s). An army's column
# is laid out once as it comes into sight (`a._ap`: where it stood and faced) and its places kept until it is whole, so the
# soldiers made in later frames stand where they would have stood made at once. Behind the loading card all at once as before
# (`APPEAR.all`, in `playSettle`).

r("function armyMaterialize(a){\n"
  "  const want=Math.min(ARMY_VIS,Math.ceil(a.n));\n"
  "  a.vis=a.vis.filter(m=>!m.dead);\n"
  "  const q=a.route[Math.min(a.idx+1,a.route.length-1)], face=Math.atan2(q[0]-a.x,q[1]-a.z);\n"
  "  for(let i=a.vis.length;i<want;i++){\n"
  "    const row=Math.floor(i/5), col=i%5-2, p=rotL(a.x,a.z,face,col*1.5,(Math.ceil(want/5)-1)*0.8-row*1.6);\n"
  "    const m=spawnUnit('soldier',a.fac,p[0],p[1],'army',{army:a,slot:i,traffic:true,elite:i===0,archer:i>0&&i<=Math.min(a.arch,want-1)});\n"
  "    a.vis.push(m);\n"
  "  }\n"
  "}\n"
  "function armyHide(a){ ",
  "// (edits94) soldiers who appear as someone comes near (an army in sight, a city's garrison, a fire's guards) are made a few a\n"
  "// frame: each while the frame has time for it (what is left of the frame up to 2 ms, at least one a frame, another only while the\n"
  "// last one's time still fits); what is left is made in the frames after (`appearStep`); behind the loading card all at once\n"
  "const APPEAR={t0:0,last:0,L:2,all:false,garr:false,armies:new Set()};\n"
  "function appearOk(){ if(APPEAR.all) return true; const t=performance.now();\n"
  "  if(!APPEAR.t0){ APPEAR.t0=t; APPEAR.last=0; APPEAR.L=jobMs(2,0.5); return true; }\n"
  "  return t-APPEAR.t0+APPEAR.last<=APPEAR.L; }\n"
  "function appearMade(t){ APPEAR.last=performance.now()-t||1e-3; }\n"
  "function appearStep(){\n"
  "  if(APPEAR.garr){ APPEAR.garr=false; garrisonTick(); }\n"
  "  for(const a of APPEAR.armies){ if(a.gone||!(nearestHuman(a.x,a.z).d<170)){ APPEAR.armies.delete(a); a._ap=null; continue; } armyMaterialize(a); }\n"
  "}\n"
  "function armyMaterialize(a){\n"
  "  const want=Math.min(ARMY_VIS,Math.ceil(a.n));\n"
  "  a.vis=a.vis.filter(m=>!m.dead);\n"
  "  if(a.vis.length>=want){ a._ap=null; APPEAR.armies.delete(a); return; }\n"
  "  // (edits94) the column laid out as it comes into sight, its places kept until it is whole\n"
  "  if(!a._ap||a._ap.want!==want){ const q=a.route[Math.min(a.idx+1,a.route.length-1)]; a._ap={x:a.x,z:a.z,face:Math.atan2(q[0]-a.x,q[1]-a.z),want}; }\n"
  "  const A=a._ap;\n"
  "  for(let i=a.vis.length;i<want;i++){\n"
  "    if(!appearOk()){ APPEAR.armies.add(a); return; }\n"
  "    const t=performance.now(), row=Math.floor(i/5), col=i%5-2, p=rotL(A.x,A.z,A.face,col*1.5,(Math.ceil(want/5)-1)*0.8-row*1.6);\n"
  "    const m=spawnUnit('soldier',a.fac,p[0],p[1],'army',{army:a,slot:i,traffic:true,elite:i===0,archer:i>0&&i<=Math.min(a.arch,want-1)});\n"
  "    a.vis.push(m); appearMade(t);\n"
  "  }\n"
  "  a._ap=null; APPEAR.armies.delete(a);\n"
  "}\n"
  "function armyHide(a){ a._ap=null; APPEAR.armies.delete(a); ")

# a city's garrison and a fire's guards: each made while the frame has time; the rest when the garrisons are looked at again
r("    for(let i=c.garr.length;i<want&&i<posts.length+6;i++){\n",
  "    for(let i=c.garr.length;i<want&&i<posts.length+6;i++){\n"
  "      if(!appearOk()){ APPEAR.garr=true; break; } const tA=performance.now();   // (edits94)\n")
r("      c.garr.push(m);\n", "      c.garr.push(m); appearMade(tA);\n")
r("    for(let i=t.gv.length;i<want;i++){\n",
  "    for(let i=t.gv.length;i<want;i++){\n"
  "      if(!appearOk()){ APPEAR.garr=true; break; } const tA=performance.now();   // (edits94)\n")
r("      t.gv.push(spawnUnit('soldier',t.fac,p.x,p.z,'garrison',{post:p,traffic:true,guardOf:t.id,archer:i%3===2}));\n",
  "      t.gv.push(spawnUnit('soldier',t.fac,p.x,p.z,'garrison',{post:p,traffic:true,guardOf:t.id,archer:i%3===2})); appearMade(tA);\n")

# each frame's share starts afresh; what is left goes on in the frames after, on the host
r("function update(dt){\n", "function update(dt){\n  APPEAR.t0=0;   // (edits94)\n")
r("  if(!guest){ armyT+=dt; if(armyT>=0.5){ armyTick(armyT); armyT=0; } if(ARMYJ.size) armyJobs(2); }\n",
  "  if(!guest){ armyT+=dt; if(armyT>=0.5){ armyTick(armyT); armyT=0; } if(ARMYJ.size) armyJobs(2); }\n"
  "  if(!guest&&(APPEAR.garr||APPEAR.armies.size)) appearStep();   // (edits94)\n")
# behind the loading card all at once
r("  for(let i=0;i<SETTLE.n;i++){ JOB.t0=performance.now(); JOB.te=0; JOB.end=0; update(1/60); }\n",
  "  APPEAR.all=true; try{ for(let i=0;i<SETTLE.n;i++){ JOB.t0=performance.now(); JOB.te=0; JOB.end=0; update(1/60); } } finally { APPEAR.all=false; }   // (edits94)\n")
