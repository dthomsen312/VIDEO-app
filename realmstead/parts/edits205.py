# edits205: lighter towns: only what can be seen is drawn (parts/seen.js), the shadows of what stands still a quarter a frame (parts/shade.js), the
# far land in slices (parts/farslice.js).
# ---- what of a block of houses shows, worked out by a thread as the block is made ----
r("const landBeside=c=>!!player&&",rd('seen.js')+"const landBeside=c=>!!player&&")
r("  let left=S.mb, n=0; const put=(g,b)=>{","  let left=S.mb-SEEN.mb, n=0; const put=(g,b)=>{")
r("    if(slice) sendMesh(m); if(bare){ if(slice) wait.push(m);","    const hold=slice&&townFar(c)>0, asked=(key[0]==='b'||key[0]==='y')&&seenAsk(m,hold); if(slice&&!(hold&&asked)) sendMesh(m); if(bare){ if(slice) wait.push(m);")
r("cloudTick(dt); sendTick(); renderFrame(dl,dusk);","cloudTick(dt); seenTick(); sendTick(); renderFrame(dl,dusk);")
r("  pplLodTick(); wallCull(); clkBegin();","  pplLodTick(); seenLook(); farLook(); wallCull(); clkBegin();")
# a castle's outside
r("t.casG=G; t.casYard=null; G.forEach((q,i)=>{ const m=new THREE.Mesh(q,vcMat); m.castShadow=m.receiveShadow=true; g.add(m);","t.casG=G; t.casYard=null; t.casM=[]; G.forEach((q,i)=>{ const m=new THREE.Mesh(q,vcMat); m.castShadow=m.receiveShadow=true; g.add(m); t.casM.push(m); seenAsk(m);")
# ---- shadows ----
r("{ const SM=renderer.shadowMap, R0=SM.render;","const SHRAW=renderer.shadowMap.render;\n{ const SM=renderer.shadowMap, R0=SM.render;")
r("finally{ for(const e of S) e.mesh.visible=false; } }; }\n","finally{ for(const e of S) e.mesh.visible=false; } }; }\n"+rd('shade.js'))
r("renderer.setRenderTarget(POST.rt); renderer.render(scene,camera); if(CLK.f) clkTo('w');","renderer.setRenderTarget(POST.rt); SHC.in=true; try{ renderer.render(scene,camera); } finally{ SHC.in=false; } if(CLK.f) clkTo('w');")
# lists of things that never move themselves, though the lists change as you walk: trees and rocks, realms' walls, furniture
r("m.castShadow=l<2&&k!=='shroom'","m.userData.land=m.userData.wood=1; m.castShadow=l<2&&k!=='shroom'")
r("  const m=new THREE.InstancedMesh(geo,mat,list.length); m.castShadow=true; m.receiveShadow=true; m.frustumCulled=false;\n","  const m=new THREE.InstancedMesh(geo,mat,list.length); m.castShadow=true; m.receiveShadow=true; m.frustumCulled=false; m.userData.land=1;\n")
r("  const m=new THREE.InstancedMesh(furnGeo(k),FURN.mat,cap);","  const m=new THREE.InstancedMesh(furnGeo(k),FURN.mat,cap); m.userData.land=1;")
# ---- the far land ----
r("const farRingR=i=>FARL.R0*Math.pow(FARL.R1/FARL.R0,i/(FARL.RINGS-1));\n","const farRingR=i=>FARL.R0*Math.pow(FARL.R1/FARL.R0,i/(FARL.RINGS-1));\n"+rd('farslice.js'))
r("at('wood',wi,4,0); g.setIndex(new THREE.BufferAttribute(I,1)); g.computeBoundingSphere();","at('wood',wi,4,0); g.computeBoundingSphere();")
r("  if(!FARL.mesh){ FARL.mesh=new THREE.Mesh(g,FARL.mat); FARL.mesh.frustumCulled=false; scene.add(FARL.mesh); } else { FARL.mesh.geometry.dispose(); FARL.mesh.geometry=g; }\n","  farSwap(g,H);\n")
r("  D.fill(0);\n  for(let dz=-7;","  D.fill(0); let sum=0;\n  for(let dz=-7;")
r("const o=((cz-pcz)*M+(cx-pcx))*4; D[o]=255; } }\n  FARL.maskTex.needsUpdate=true;","const o=((cz-pcz)*M+(cx-pcx))*4; D[o]=255; sum=Math.imul(sum^o+1,16777619); } }\n  farCover(D,pcx,pcz,sum||1); FARL.maskTex.needsUpdate=true;")
r("function farLandReset(){ if(FARL.mesh){ scene.remove(FARL.mesh); FARL.mesh.geometry.dispose(); FARL.mesh=null; }","function farLandReset(){ if(FARL.mesh){ scene.remove(FARL.mesh); farFree(); FARL.mesh=FARL.inn=null; }")
