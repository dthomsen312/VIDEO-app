# (edits111) The realm walls built again with no long step (the owner, 20 December: "It's literally unplayable because it's
# so choppy and so laggy ... It needs to play smooth as possible").
#
# Whenever a realm's claim changes the walls are worked out again on the side, a slice a frame (edits8, edits91), and each
# slice stops at the first pause past its time: a step between two pauses that runs long runs the slice on past its time
# by as much (the walls job test caught slices 1.2 and 1.3 ms past their time, on the live build too). On seed 4242 one
# step took about a millisecond in most builds, though it did next to nothing: the step into the making of the meshes. The
# job (`wallsGen`, some 16,000 steps of bytecode) is optimized as it runs, and its helpers were made afresh with each build
# (`add`, `edge`, `climbs0`, `climbs`, `mk`, `tint`, `shadeW`): the optimized job checks that each call goes to the very
# function it was optimized with, so in the next build the first call to each failed the check and threw the whole job out
# of its optimized code (the engine's trace: "wrong call target"), and that costs a millisecond or so where it falls. The
# helpers are made once now (`wallAdd`, `wallEdge`, `wallClimbs0`, `wallClimbs`, `wallMk`, `wallTint`, `wallShadeW`), the
# same bodies. And the steps that took 0.2 to 0.4 ms are cut finer: the stairs' steps laid out with a pause every 16
# stairs, a round of evening the wall walk pausing every 128 stretches, the claim's edge found 16 stretches a step (was 32),
# a ring built 8 (was 16), a mesh made 128 parts a step (was 256) and coloured 256 (was 512); sorting a mesh for the culling
# pauses before it makes the sorted arrays and every 512 parts within a square as well as between squares, and copies each
# part's numbers without making a small array view of them (two a part). The same walls, colliders, stairs and gates; only
# where the job pauses changes.

# the helpers made once, beside the job
r("function* wallsGen(){ const _t0=performance.now();", """// (edits111) the walls job's helpers, made once: made afresh with each build, a call to one failed the optimized job's check
// of its callee and threw the job out of its optimized code
function wallAdd(w){ const k=(Math.floor(w.x/WG)+5000)*10007+(Math.floor(w.z/WG)+5000); let L=wallGrid.get(k); if(!L){ L=[]; wallGrid.set(k,L); } L.push(w); }
function wallEdge(t,a){ return ownerAt(t.x+Math.cos(a)*(t.r-1.6),t.z+Math.sin(a)*(t.r-1.6))===t.fac&&ownerAt(t.x+Math.cos(a)*(t.r+1.6),t.z+Math.sin(a)*(t.r+1.6))!==t.fac; }
function wallClimbs0(s){ const c=Math.cos(s.rot), sn=Math.sin(s.rot); let y=s.y0;
  const nq=Math.max(12,Math.ceil(s.hx*2/0.35)); for(let q=0;q<=nq;q++){ const lx=-s.hx+q/nq*2*s.hx, st=navStep(s.x+lx*c,s.z-lx*sn,y); if(!st) return false; y=st.y; }
  for(let q=1;q<=5;q++){ const lx=s.hx-0.3, lz=-q*0.2, st=navStep(s.x+lx*c+lz*sn,s.z-lx*sn+lz*c,y); if(!st) return false; y=st.y; }
  return y>=s.y1-0.4; }
// (each stair is tried once: the answer is kept for later rebuilds, as claims grow during play)
function wallClimbs(s){ const k=Math.round(s.x*2)+","+Math.round(s.z*2)+","+Math.round(s.y1*2); let v=stairOK.get(k); if(v===undefined){ v=wallClimbs0(s); stairOK.set(k,v); } return v; }
// each mesh made 128 parts a step and coloured 256 a step (every setup sets the shared dummy's place, turn and size, and each
// colour is set as it is worked out, so other work between the steps changes nothing), and not put in the scene: wallRun puts
// the new walls in as the old come out, once they are whole
function* wallMk(geo,mat,list,setup){
  if(!list.length) return null;
  const m=new THREE.InstancedMesh(geo,mat,list.length); m.castShadow=true; m.receiveShadow=true; m.frustumCulled=false;
  for(let i=0;i<list.length;i++){ setup(list[i],i); dummy.updateMatrix(); m.setMatrixAt(i,dummy.matrix); if((i&127)===127) yield; }
  wallMeshes.push(m); return m;
}
function* wallTint(m,list,col){ if(!m) return; for(let i=0;i<list.length;i++){ m.setColorAt(i,col(list[i],i)); if((i&255)===255) yield; } m.instanceColor.needsUpdate=true; }
function wallShadeC(w){ return tmpC.setRGB(w.v,w.v,w.v); }
function wallShadeW(m,list){ return wallTint(m,list,wallShadeC); }
function* wallsGen(){ const _t0=performance.now();""")
r("const add=w=>{ const k=(Math.floor(w.x/WG)+5000)*10007+(Math.floor(w.z/WG)+5000); let L=wallGrid.get(k); if(!L){ L=[]; wallGrid.set(k,L); } L.push(w); };",
  "const add=wallAdd;")
r("const edge=(t,a)=>ownerAt(t.x+Math.cos(a)*(t.r-1.6),t.z+Math.sin(a)*(t.r-1.6))===t.fac&&ownerAt(t.x+Math.cos(a)*(t.r+1.6),t.z+Math.sin(a)*(t.r+1.6))!==t.fac;",
  "const edge=wallEdge;")
r("""const climbs0=s=>{ const c=Math.cos(s.rot), sn=Math.sin(s.rot); let y=s.y0;
      const nq=Math.max(12,Math.ceil(s.hx*2/0.35)); for(let q=0;q<=nq;q++){ const lx=-s.hx+q/nq*2*s.hx, st=navStep(s.x+lx*c,s.z-lx*sn,y); if(!st) return false; y=st.y; }
      for(let q=1;q<=5;q++){ const lx=s.hx-0.3, lz=-q*0.2, st=navStep(s.x+lx*c+lz*sn,s.z-lx*sn+lz*c,y); if(!st) return false; y=st.y; }
      return y>=s.y1-0.4; };""", "const climbs0=wallClimbs0;")
r("""const climbs=s=>{ const k=Math.round(s.x*2)+","+Math.round(s.z*2)+","+Math.round(s.y1*2); let v=stairOK.get(k); if(v===undefined){ v=climbs0(s); stairOK.set(k,v); } return v; };""",
  "const climbs=wallClimbs;")
r("""const mk=function*(geo,mat,list,setup){
    if(!list.length) return null;
    const m=new THREE.InstancedMesh(geo,mat,list.length); m.castShadow=true; m.receiveShadow=true; m.frustumCulled=false;
    for(let i=0;i<list.length;i++){ setup(list[i],i); dummy.updateMatrix(); m.setMatrixAt(i,dummy.matrix); if((i&255)===255) yield; }
    wallMeshes.push(m); return m;
  };""", "const mk=wallMk;")
r("const tint=function*(m,list,col){ if(!m) return; for(let i=0;i<list.length;i++){ m.setColorAt(i,col(list[i],i)); if((i&511)===511) yield; } m.instanceColor.needsUpdate=true; };",
  "const tint=wallTint;")
r("const shadeW=(m,list)=>tint(m,list,w=>tmpC.setRGB(w.v,w.v,w.v));", "const shadeW=wallShadeW;")

# the stairs' steps laid out with a pause every 16 stairs
r("yield; const stepList=[]; for(const s of steps){",
  "yield; const stepList=[]; let sq=0; for(const s of steps){ if((++sq&15)===0) yield;")

# sorting a mesh for the culling: a pause before the sorted arrays are made, and every 512 parts copied, within a square too;
# each part's numbers copied as numbers
r("const tiles=[...T.values()], M0=new Float32Array(n*16), C0=C?new Float32Array(n*3):null; let p=0;",
  "yield; const tiles=[...T.values()], M0=new Float32Array(n*16), C0=C?new Float32Array(n*3):null; let p=0;")
r("let q=0; for(const t of tiles){ if(q>=512){ q=0; yield; } t.a=p; for(const i of t.ix){ M0.set(A.subarray(i*16,i*16+16),p*16); if(C0) C0.set(C.subarray(i*3,i*3+3),p*3); p++; } t.e=p; q+=t.e-t.a; const b=t.b;",
  "let q=0; for(const t of tiles){ t.a=p; for(const i of t.ix){ if(++q>512){ q=1; yield; } const si=i*16, di=p*16; for(let k=0;k<16;k++) M0[di+k]=A[si+k]; if(C0){ const sc=i*3, dc=p*3; C0[dc]=C[sc]; C0[dc+1]=C[sc+1]; C0[dc+2]=C[sc+2]; } p++; } t.e=p; const b=t.b;")

# a round of evening the wall walk pauses every 128 stretches; the claim's edge found 16 stretches a step, a ring built 8
r("for(let it=0;it<10;it++){ yield; for(let i=0;i<n;i++){ const w1=ring.get(i), w2=ring.get((i+1)%n);",
  "for(let it=0;it<10;it++){ yield; for(let i=0;i<n;i++){ if(i&&(i&127)===0) yield; const w1=ring.get(i), w2=ring.get((i+1)%n);")
r("if(i&&(i&15)===0) yield;   // (edits91) a pause every 16 stretches of the ring",
  "if(i&&(i&7)===0) yield;   // (edits91, edits111) a pause every 8 stretches of the ring")
r("for(let i=0;i<n;i++){ if(i&&(i&31)===0) yield; const a=i/n*6.283; live[i]=",
  "for(let i=0;i<n;i++){ if(i&&(i&15)===0) yield; const a=i/n*6.283; live[i]=")
