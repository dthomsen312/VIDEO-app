# edits48: walking into new land without a stutter (the owner, 20 December: "It's literally unplayable because it's so
# choppy and so laggy"). Each time one crossed into a new 48 m square of land, the ground of the new squares at the edge of
# the loaded land (5 ms a frame), their grass (3 ms a frame), the far forest's new squares (one a frame, 2 to 7 ms each)
# and, for every far square made, the whole forest's instances laid out again (4 to 7 ms) landed in the same frames: on a
# sprint over open land on seed 4242, the forest was laid out again 34 frames running, in 360 of 1800 frames.
# In play now: the far forest waits for frames the ground and the grass leave free (90 frames at most) and its new squares
# are shown together (pend: at the forest's next layout, or 0.3 s after the last, never in the frame one was made); the
# ground and the grass take turns while both have work (the ground first when it is near and has fallen behind); a layout
# for the camera's walk alone (2.5 to 6 m) waits for a frame they left quiet, and the forest is never laid out two frames
# running (what comes up meanwhile is laid out together a frame later). CHW is the frame's record of that work.
r("""const BARE=new Set(['dec','decB','decC','mapl','birch']), FARM={R:13,q:[],at:''};""",
  """const BARE=new Set(['dec','decB','decC','mapl','birch']), FARM={R:13,q:[],at:''}, CHW={far:false,gms:0,dran:false,gNear:false,n:0,fs:''};""")
r("""function farForest(px,pz,ms){ const pcx=""", """function farForest(px,pz,ms){ CHW.far=false; CHW.gms=0; CHW.dran=false; CHW.gNear=false; CHW.fs=''; FARM.fr=(FARM.fr||0)+1; const pcx=""")
r("""  const t0=performance.now(); while(FARM.q.length&&performance.now()-t0<ms){ const [d,x,z]=FARM.q.shift();""",
  """  if(running){ if((gJob||dJob)&&(FARM.wait=(FARM.wait||0)+1)<90) return; FARM.wait=0; }
  const t0=performance.now(); while(FARM.q.length&&performance.now()-t0<ms){ const [d,x,z]=FARM.q.shift();""")
r("""farPlants(c); FOREST.dirty=true; } }""",
  """const had=!!c.farM; farPlants(c); if(running&&!had){ c.farM.pend=1; FOREST.madeFr=FARM.fr; CHW.far=true; break; } FOREST.dirty=true; } }""")
# the ground and the grass take turns
r("""  if(dJob){ const c=dJob.c, dx=c.cx-pcx, dz=c.cz-pcz;
    if(c.decor||""", """  const gN=!!gJob&&((gJob.c.cx-pcx)**2+(gJob.c.cz-pcz)**2)<=8; CHW.gNear=gN; CHW.n++;
  if(dJob&&budget<=1&&(CHW.far||(gJob&&(gN||(CHW.n&1)===0)))){}   // (edits48) the grass waits this frame
  else if(dJob){ const c=dJob.c, dx=c.cx-pcx, dz=c.cz-pcz;
    if(c.decor||""")
r("""    else { const t0=performance.now(); for(;;){ if(dJob.g.next().done){ dJob=null; PROF.decorJobs=(PROF.decorJobs||0)+1; break; } if(performance.now()-t0>3) break; }""",
  """    else { const t0=performance.now(); CHW.dran=budget<=1; for(;;){ if(dJob.g.next().done){ dJob=null; PROF.decorJobs=(PROF.decorJobs||0)+1; break; } if(performance.now()-t0>3) break; }""")
r("""    if(gJob) groundRun(pcx,pcz);""",
  """    if(gJob){ const near=((gJob.c.cx-pcx)**2+(gJob.c.cz-pcz)**2)<=8; if(near||!(CHW.dran||CHW.far)){ const _g=performance.now(); CHW.gNear=CHW.gNear||near; groundRun(pcx,pcz); CHW.gms+=performance.now()-_g; } }""")
r("""  if(!OBJWANT.size||gJob) return;""", """  if(!OBJWANT.size||gJob||(running&&(dJob||CHW.far))) return;""")
# the forest's layout: far squares shown together, and the camera's walk alone laid out in a quiet frame
r("""  const cp=camera.position, F=FOREST; let key=0; const bare=SB.w>=0.5;
  for(const c of chunks.values()){ if(!c.group){ if(c.farM){ tmpSphere.center.copy(c.center0); tmpSphere.radius=CHUNK*0.8+22; c.fv=frustum.intersectsSphere(tmpSphere)?2:0; } else c.fv=0; } if(c.fv) key=(key*31+c.cx*73856093+c.cz*19349663+c.fv)|0; }
  if(!F.dirty&&key===F.key&&Math.abs(cp.x-F.x)+Math.abs(cp.z-F.z)<2.5&&bare===F.bare) return; F.dirty=false; F.key=key; F.x=cp.x; F.z=cp.z; F.bare=bare;""",
  """  const cp=camera.position, F=FOREST; let key=0, pend=0; const bare=SB.w>=0.5, now=performance.now();
  // (edits48) the key is a sum, so a far square shown late adds what it would have added in its turn; a far square made in
  // play waits (pend) and is shown with the others made meanwhile, at the next layout or 0.3 s after the last
  const fk=c=>(((c.cx*73856093)^(c.cz*19349663))+c.fv*83492791)|0;
  for(const c of chunks.values()){ if(!c.group){ if(c.farM){ if(c.farM.pend){ pend++; c.fv=0; continue; } tmpSphere.center.copy(c.center0); tmpSphere.radius=CHUNK*0.8+22; c.fv=frustum.intersectsSphere(tmpSphere)?2:0; } else c.fv=0; } if(c.fv) key=(key+fk(c))|0; }
  const mv=Math.abs(cp.x-F.x)+Math.abs(cp.z-F.z), flush=pend>0&&now-(F.t||0)>300&&F.madeFr!==FARM.fr;
  if(!flush&&!F.dirty&&key===F.key&&mv<2.5&&bare===F.bare) return;
  if(!flush&&!F.dirty&&key===F.key&&bare===F.bare&&mv<6&&(CHW.gms>2||CHW.dran||CHW.far)) return;   // the walk alone waits for a quiet frame
  if(bare===F.bare&&F.lastFr===FARM.fr-1) return;   // never two frames running: what came up meanwhile is laid out together a frame later
  if(pend) for(const c of chunks.values()) if(!c.group&&c.farM&&c.farM.pend){ c.farM.pend=0; tmpSphere.center.copy(c.center0); tmpSphere.radius=CHUNK*0.8+22; c.fv=frustum.intersectsSphere(tmpSphere)?2:0; if(c.fv) key=(key+fk(c))|0; }
  CHW.fs=flush?'flush':F.dirty?'dirty':key!==F.key?'key':bare!==F.bare?'bare':'walk';
  F.dirty=false; F.key=key; F.t=now; F.lastFr=FARM.fr; F.x=cp.x; F.z=cp.z; F.bare=bare;""")
r("""window.realmstead={""", """window.realmstead={CHW,farState:()=>{ const R=QUAL.lvl>=2?8:FARM.R, pcx=Math.floor(player.x/CHUNK), pcz=Math.floor(player.z/CHUNK); let pend=0, missing=0, far=0; for(let z=-R;z<=R;z++) for(let x=-R;x<=R;x++){ if(x*x+z*z>R*R) continue; const c=chunks.get(ck(pcx+x,pcz+z)); if(c&&c.group) continue; if(!c||!c.farM){ missing++; continue; } far++; if(c.farM.pend) pend++; } return {R,pend,missing,far,q:FARM.q.length}; },""")
# a square of land unloaded behind the player after the far forest's queue had passed it (still loaded then, so skipped) was
# left without its far trees until one crossed into another square: seven squares in a ring 280 m behind on the sprint. An
# unloaded square in the far forest's reach goes back on its queue.
r("""function disposeChunk(c){
  disposeDecor(c);
  if(!c.group) return;""", """function disposeChunk(c){
  disposeDecor(c);
  if(!c.group) return;
  if(FARM.pc){ const dx=c.cx-FARM.pc[0], dz=c.cz-FARM.pc[1], d=dx*dx+dz*dz; if(d<=FARM.pc[2]*FARM.pc[2]) FARM.q.push([d,c.cx,c.cz]); }""")
