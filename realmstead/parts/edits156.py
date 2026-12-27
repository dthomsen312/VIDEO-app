# edits156: your own hands and what they hold, seen through your own eyes. The owner, 26 December: "I also want it to not be laggy ... a smooth experience to play and to operate
# the mechanics of"; 27 December: "I also just want you to add realism". In first person (always so indoors) nothing of you was drawn: a tree fell to a blow nobody struck, a
# sword you had forged was never seen, and you cast no shadow.
# 1. The hands (parts/hands.js), moved each frame once the camera stands where it will
r("function makeAvatar(peer,uid){",rd('hands.js')+"function makeAvatar(peer,uid){")
r("  pplPick(dt);   // (v148) the nearest townsfolk get the artist-made figures\n","  handsTick(dt);\n  pplPick(dt);   // (v148) the nearest townsfolk get the artist-made figures\n")
# 2. What a blow was aimed at: bare hands take hold of a thing and strike a foe
r("  player.cd=0.42; player.swing=1;\n  const t=pickTarget();\n","  player.cd=0.42; player.swing=1;\n  const t=pickTarget(); player.hitK=t?t.kind:'';\n")
# 3. The picture's gathering: a thing fixed to the lens (alpha 0.3 to 0.45) was where it is now but for its own small move on the screen (lensV), whatever the camera
# did; held still it is gathered as still things are, in a blow (lens 0) each picture stands for itself
r("jit:{value:new THREE.Vector2()},k:{value:0.1},still:{value:0},","jit:{value:new THREE.Vector2()},k:{value:0.1},still:{value:0},lens:{value:1},lensV:{value:new THREE.Vector2()},")
r("uniform vec2 res,outR,jit; uniform mat4 iVP,pVP; uniform float k,still; varying vec2 vUv;","uniform vec2 res,outR,jit,lensV; uniform mat4 iVP,pVP; uniform float k,still,lens; varying vec2 vUv;")
r("vec2 vel=(pc.xy/pc.w*0.5+0.5-(cb+jit)*px)*(1.0-own), pu=vUv+vel;","vec2 vel=(pc.xy/pc.w*0.5+0.5-(cb+jit)*px)*(1.0-own)+lensV*step(0.3,ab)*step(ab,0.45), pu=vUv+vel;")
r(" float now=1.0-smoothstep(0.5,0.9,am), was="," float now=(1.0-smoothstep(0.5,0.9,am))*(1.0-lens*step(0.3,am)*step(am,0.45)), was=")
# 4. The corners' shade: what is held before the lens shades itself, not the wall behind it
r("o+=max(0.0,dot(n,q)/l-0.1-0.004*z)*(1.0-smoothstep(R*0.4,R*1.6,l)); }","o+=max(0.0,dot(n,q)/l-0.1-0.004*z)*(1.0-smoothstep(R*0.4,R*1.6,l))*step(min(z*0.5,0.3),-q.z-p.z); }")
# 5. Your own shadow in first person: your figure, hidden from the picture, is drawn into the shadows
r("  for(const F of SHP.rigs){ const g=F.g, M=F.mesh;\n    if(!g.parent)","  { const R=running&&player&&player.rig; SHP.me=null; if(R&&player.fpHid&&player.alive!==false&&!R.g.visible&&R.g.parent&&FPK>0.55){ R.g.visible=true; R.g.updateMatrixWorld(); if(R.mesh&&R.mesh.skeleton) R.mesh.skeleton.update(); SHP.me=R.g; } }   // (edits156)\n  for(const F of SHP.rigs){ const g=F.g, M=F.mesh;\n    if(!g.parent)")
r("function shpAfter(){ const H=SHP.hid, W=SHP.swp; for(let i=0;i<H.length;i++) H[i].visible=true;","function shpAfter(){ const H=SHP.hid, W=SHP.swp; for(let i=0;i<H.length;i++) H[i].visible=true; if(SHP.me){ SHP.me.visible=false; SHP.me=null; }")
# 6. Made, and drawn once, behind the loading card
r("CROWD.warm=true; armWarm();","CROWD.warm=true; armWarm(); handsWarm(true);")
r("  furnWarm(false); CROWD.warm=false;","  furnWarm(false); CROWD.warm=false; try{ handsWarm(false); }catch(e){ console.error(e); }")
