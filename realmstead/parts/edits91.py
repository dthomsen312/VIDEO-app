# edits91: the realm walls built again a small step at a time (the owner, 20 December: "It's literally unplayable because
# it's so choppy and so laggy ... It needs to play smooth as possible"). Whenever a realm's claim changes the walls of every
# realm are worked out again on the side and swapped in whole (edits8, wallsGen in wallJob, a few ms a frame), but between
# two of the job's pauses lay a claim circle's whole ring (each of its stretches tested on the claim's edge six ways, its
# ground read, its stairs fitted) and the making of every mesh (5,837 parts on seed 4242), so a slice ran on past its time
# (6.8 ms in a slice of 3, walking from the start; 1.4 and 2.1 ms past in the test), and the frame the new walls first
# showed sorted every part into its 64 m squares for the culling (wallPrep, 1.4 ms, from wallCull). Now the job pauses every
# 32 stretches as it finds the claim's edge, every 16 as it builds the ring, at each stair and gate, every 512 parts as it
# makes a mesh and colours it, sorts each mesh for the culling itself (wallPrep, a step a mesh), and the new walls go into
# the scene only when they are whole (wallRun, as the old come out). The same walls; built at once as before
# (rebuildWalls).
r("    const live=new Uint8Array(n), runLen=new Uint16Array(n); let liveN=0;\n"
  "    for(let i=0;i<n;i++){ const a=i/n*6.283; live[i]=",
  "    const live=new Uint8Array(n), runLen=new Uint16Array(n); let liveN=0;\n"
  "    for(let i=0;i<n;i++){ if(i&&(i&31)===0) yield; const a=i/n*6.283; live[i]=")
r("    for(let i=0;i<n;i++){\n      const a=i/n*6.283;\n      // a stretch is wall if it, or either end of it, lies on the edge of the realm: no gaps where claims meet",
  "    for(let i=0;i<n;i++){\n      if(i&&(i&15)===0) yield;   // (edits91) a pause every 16 stretches of the ring\n      const a=i/n*6.283;\n      // a stretch is wall if it, or either end of it, lies on the edge of the realm: no gaps where claims meet")
r("      for(const q of stairReq){\n        const aL=q.ia-3.3/rr,",
  "      for(const q of stairReq){\n        yield;\n        const aL=q.ia-3.3/rr,")
r("    for(const ga of gateA){\n      if(!edge(t,ga)||",
  "    for(const ga of gateA){\n      yield;\n      if(!edge(t,ga)||")
r("function* wallsGen(){ const _t0=performance.now();\n  for(const c of CITIES) for(const r of (c.ramps||[])){ r._town=c; gridAdd(rampGrid,r,r.hx+1); }",
  "function* wallsGen(){ const _t0=performance.now();\n  for(const c of CITIES){ for(const r of (c.ramps||[])){ r._town=c; gridAdd(rampGrid,r,r.hx+1); } yield; }")
# the meshes made a step at a time, out of the scene until the walls are whole
r("    const _tc=performance.now(); const gone=new Set(); for(const s of steps) if(s.rail){ if(!climbs(s)) gone.add(s); yield; } wallDebugClimb=performance.now()-_tc;\n    if(gone.size){",
  "    const _tc=performance.now(); const gone=new Set(); for(const s of steps) if(s.rail){ if(!climbs(s)) gone.add(s); yield; } wallDebugClimb=performance.now()-_tc;\n    if(gone.size){ yield;")
r("      for(const L of rampGrid.values()) for(let i=L.length-1;i>=0;i--) if(gone.has(L[i])) L.splice(i,1);\n"
  "      const cols=new Set(); for(const s of gone) for(const w of s.cols||[]) cols.add(w);\n"
  "      for(const L of wallGrid.values()) for(let i=L.length-1;i>=0;i--) if(cols.has(L[i])) L.splice(i,1);",
  "      let nq=0; for(const L of rampGrid.values()){ if((++nq&255)===0) yield; for(let i=L.length-1;i>=0;i--) if(gone.has(L[i])) L.splice(i,1); }\n"
  "      yield; const cols=new Set(); for(const s of gone) for(const w of s.cols||[]) cols.add(w);\n"
  "      for(const L of wallGrid.values()){ if((++nq&255)===0) yield; for(let i=L.length-1;i>=0;i--) if(cols.has(L[i])) L.splice(i,1); }\n      yield;")
r("  // each flight of stairs: a run of stone steps, one box per step\n  const stepList=[];",
  "  // each flight of stairs: a run of stone steps, one box per step\n  yield; const stepList=[];")
r("  const mk=(geo,mat,list,setup)=>{\n"
  "    if(!list.length) return null;\n"
  "    const m=new THREE.InstancedMesh(geo,mat,list.length); m.castShadow=true; m.receiveShadow=true; m.frustumCulled=false;\n"
  "    list.forEach((w,i)=>{ setup(w,i); dummy.updateMatrix(); m.setMatrixAt(i,dummy.matrix); });\n"
  "    scene.add(m); wallMeshes.push(m); return m;\n"
  "  };\n"
  "  const shadeW=(m,list)=>{ if(m){ list.forEach((w,i)=>m.setColorAt(i,tmpC.setRGB(w.v,w.v,w.v))); m.instanceColor.needsUpdate=true; } };\n"
  "  shadeW(mk(wallGeo,wallMat,segs,w=>{ dummy.position.set(w.x,w.y-0.35,w.z); dummy.rotation.set(0,w.rot,0); dummy.scale.set(w.sx,1,1); }),segs);\n"
  "  shadeW(mk(tallWallGeo,wallMat,tall,w=>{ dummy.position.set(w.x,w.y,w.z); dummy.rotation.set(0,w.rot,0); dummy.scale.set(w.sx,Math.max(0.6,(w.hi-w.y)/TALL_WALL),1); }),tall);\n"
  "  { const sm=mk(markGeo,wallMat,stones,p=>{ dummy.position.set(p.x,p.y-0.12,p.z); dummy.rotation.set(0,p.rot,0); dummy.scale.set(p.k,p.k,p.k); });\n"
  "    if(sm){ sm.name='claim-stones'; stones.forEach((p,i)=>sm.setColorAt(i,tmpC.setRGB(p.v,p.v,p.v).lerp(facById[p.fac]?facById[p.fac].col3:tmpC,0.16))); sm.instanceColor.needsUpdate=true; } }\n"
  "  { const bm=mk(markBandGeo,wallMat,stones,p=>{ dummy.position.set(p.x,p.y-0.12,p.z); dummy.rotation.set(0,p.rot,0); dummy.scale.set(p.k,p.k,p.k); });\n"
  "    if(bm){ bm.name='claim-bands'; stones.forEach((p,i)=>bm.setColorAt(i,tmpC.copy(facById[p.fac]?facById[p.fac].col3:BAND_NONE))); bm.instanceColor.needsUpdate=true; } }\n"
  "  mk(postGeo,postMat,posts,p=>{ dummy.position.set(p.x,p.y-0.3,p.z); dummy.rotation.set(0,p.rot,0); const k=p.big?1.5:1; dummy.scale.set(k,k*(p.big?1.25:1),k); });\n",
  "  // (edits91) each mesh made and coloured a step of 512 parts at a time (every setup sets the shared dummy's place, turn and\n"
  "  // size, and each colour is set as it is worked out, so other work between the steps changes nothing), and not put in the\n"
  "  // scene: wallRun puts the new walls in as the old come out, once they are whole\n"
  "  const mk=function*(geo,mat,list,setup){\n"
  "    if(!list.length) return null;\n"
  "    const m=new THREE.InstancedMesh(geo,mat,list.length); m.castShadow=true; m.receiveShadow=true; m.frustumCulled=false;\n"
  "    for(let i=0;i<list.length;i++){ setup(list[i],i); dummy.updateMatrix(); m.setMatrixAt(i,dummy.matrix); if((i&255)===255) yield; }\n"
  "    wallMeshes.push(m); return m;\n"
  "  };\n"
  "  const tint=function*(m,list,col){ if(!m) return; for(let i=0;i<list.length;i++){ m.setColorAt(i,col(list[i],i)); if((i&511)===511) yield; } m.instanceColor.needsUpdate=true; };\n"
  "  const shadeW=(m,list)=>tint(m,list,w=>tmpC.setRGB(w.v,w.v,w.v));\n"
  "  yield* shadeW(yield* mk(wallGeo,wallMat,segs,w=>{ dummy.position.set(w.x,w.y-0.35,w.z); dummy.rotation.set(0,w.rot,0); dummy.scale.set(w.sx,1,1); }),segs);\n"
  "  yield* shadeW(yield* mk(tallWallGeo,wallMat,tall,w=>{ dummy.position.set(w.x,w.y,w.z); dummy.rotation.set(0,w.rot,0); dummy.scale.set(w.sx,Math.max(0.6,(w.hi-w.y)/TALL_WALL),1); }),tall);\n"
  "  { const sm=yield* mk(markGeo,wallMat,stones,p=>{ dummy.position.set(p.x,p.y-0.12,p.z); dummy.rotation.set(0,p.rot,0); dummy.scale.set(p.k,p.k,p.k); });\n"
  "    if(sm){ sm.name='claim-stones'; yield* tint(sm,stones,p=>tmpC.setRGB(p.v,p.v,p.v).lerp(facById[p.fac]?facById[p.fac].col3:tmpC,0.16)); } }\n"
  "  { const bm=yield* mk(markBandGeo,wallMat,stones,p=>{ dummy.position.set(p.x,p.y-0.12,p.z); dummy.rotation.set(0,p.rot,0); dummy.scale.set(p.k,p.k,p.k); });\n"
  "    if(bm){ bm.name='claim-bands'; yield* tint(bm,stones,p=>tmpC.copy(facById[p.fac]?facById[p.fac].col3:BAND_NONE)); } }\n"
  "  yield* mk(postGeo,postMat,posts,p=>{ dummy.position.set(p.x,p.y-0.3,p.z); dummy.rotation.set(0,p.rot,0); const k=p.big?1.5:1; dummy.scale.set(k,k*(p.big?1.25:1),k); });\n")
r("  const sm=mk(stepGeo,wallMat,stepList,q=>{ dummy.position.set(q.x,(q.top+q.base)/2,q.z); dummy.rotation.set(0,q.rot,0); dummy.scale.set(q.w,q.top-q.base,q.d); });\n"
  "  if(sm){ stepList.forEach((q,i)=>sm.setColorAt(i,tmpC.setRGB(0.62,0.6,0.56))); sm.instanceColor.needsUpdate=true; }",
  "  const sm=yield* mk(stepGeo,wallMat,stepList,q=>{ dummy.position.set(q.x,(q.top+q.base)/2,q.z); dummy.rotation.set(0,q.rot,0); dummy.scale.set(q.w,q.top-q.base,q.d); });\n"
  "  yield* tint(sm,stepList,()=>tmpC.setRGB(0.62,0.6,0.56));")
r("  const rm=mk(stepGeo,wallMat,railList,q=>{ dummy.position.set(q.x,q.y,q.z); dummy.rotation.set(0,q.rot,0); dummy.scale.set(q.sx,q.sy,q.sz); });\n"
  "  if(rm){ railList.forEach((q,i)=>rm.setColorAt(i,tmpC.set(i%2?'#7a5a3e':'#6b4f37'))); rm.instanceColor.needsUpdate=true; }\n"
  "  const fm=mk(gateFlagGeo,gateFlagMat,flags,f=>{ dummy.position.set(f.x,f.y,f.z); dummy.rotation.set(0,f.rot,0); dummy.scale.set(1,1,1); });\n"
  "  if(fm){ flags.forEach((f,i)=>fm.setColorAt(i,tmpC.set(facById[f.fac].color))); fm.instanceColor.needsUpdate=true; }",
  "  const rm=yield* mk(stepGeo,wallMat,railList,q=>{ dummy.position.set(q.x,q.y,q.z); dummy.rotation.set(0,q.rot,0); dummy.scale.set(q.sx,q.sy,q.sz); });\n"
  "  yield* tint(rm,railList,(q,i)=>tmpC.set(i%2?'#7a5a3e':'#6b4f37'));\n"
  "  const fm=yield* mk(gateFlagGeo,gateFlagMat,flags,f=>{ dummy.position.set(f.x,f.y,f.z); dummy.rotation.set(0,f.rot,0); dummy.scale.set(1,1,1); });\n"
  "  yield* tint(fm,flags,f=>tmpC.set(facById[f.fac].color));\n"
  "  for(const m of wallMeshes){ yield; yield* wallPrepGen(m); }   // (edits91) each mesh sorted into its 64 m squares for the culling here, not in the frame it first shows")
# the evening of a tall wall's walk: a pause each of its ten rounds, and every 64 stretches as the steps along its top are set
r("      for(const w of ring.values()) w.base=w.hi;\n      for(let it=0;it<10;it++) for(let i=0;i<n;i++){",
  "      for(const w of ring.values()) w.base=w.hi;\n      for(let it=0;it<10;it++){ yield; for(let i=0;i<n;i++){")
r("          const down=Math.min(d/2,hi.hi-(hi.base-1.2)), up=Math.min(d-down,lo.base+2.5-lo.hi); hi.hi-=down; lo.hi+=up; } }",
  "          const down=Math.min(d/2,hi.hi-(hi.base-1.2)), up=Math.min(d-down,lo.base+2.5-lo.hi); hi.hi-=down; lo.hi+=up; } } }")
r("      for(let i=0;i<n;i++){ const w1=ring.get(i), w2=ring.get((i+1)%n); if(!w1||!w2) continue; const dh=w2.hi-w1.hi;",
  "      for(let i=0;i<n;i++){ if((i&63)===63) yield; const w1=ring.get(i), w2=ring.get((i+1)%n); if(!w1||!w2) continue; const dh=w2.hi-w1.hi;")
# the sorting for the culling, a step of 512 parts at a time in the job; at once where wallCull finds a mesh not sorted
r("function wallPrep(m){\n  const n=m.instanceMatrix.count,",
  "function wallPrep(m){ const g=wallPrepGen(m); while(!g.next().done); }\n"
  "function* wallPrepGen(m){\n  const n=m.instanceMatrix.count,")
r("  for(let i=0;i<n;i++){ const o=i*16, x=A[o+12], y=A[o+13], z=A[o+14], k=(Math.floor(x/WALLC.tile)+5000)*10007+(Math.floor(z/WALLC.tile)+5000);",
  "  for(let i=0;i<n;i++){ if((i&511)===511) yield; const o=i*16, x=A[o+12], y=A[o+13], z=A[o+14], k=(Math.floor(x/WALLC.tile)+5000)*10007+(Math.floor(z/WALLC.tile)+5000);")
r("  for(const t of tiles){ t.a=p; for(const i of t.ix){ M0.set(A.subarray(i*16,i*16+16),p*16); if(C0) C0.set(C.subarray(i*3,i*3+3),p*3); p++; } t.e=p; const b=t.b;",
  "  let q=0; for(const t of tiles){ if(q>=512){ q=0; yield; } t.a=p; for(const i of t.ix){ M0.set(A.subarray(i*16,i*16+16),p*16); if(C0) C0.set(C.subarray(i*3,i*3+3),p*3); p++; } t.e=p; q+=t.e-t.a; const b=t.b;")
r("  if(!done) return false;\n  for(const m of old[0]){ scene.remove(m); if(m.dispose) m.dispose(); }\n  return true;",
  "  if(!done) return false;\n  for(const m of wallMeshes) scene.add(m);   // (edits91) the new walls go in as the old come out\n  for(const m of old[0]){ scene.remove(m); if(m.dispose) m.dispose(); }\n  return true;")
