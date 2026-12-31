# (edits213) The woods' shadows, a little of them in every frame (parts/woods.js). The owner's laptop, 31 December: in the woods of a new life three to
# five frames of thirty came late, though the game's own work was short; one frame of every four drew the shadows of all the trees.
r("const SHC={on:true,in:false,N:4,", rd('woods.js')+"const SHC={on:true,in:false,N:4,")
# a new picture: what stands still in it, the woods from their own lists, all in N lists of about as many triangles
r("if(n>0){ q.L.push(m); if(m.userData.wood){ woods.push(m); ws+=n; } else T.push([n,m]); } }","if(n>0&&!(m.userData.wood&&WSH.on)){ q.L.push(m); if(m.userData.wood){ woods.push(m); ws+=n; } else T.push([n,m]); } }")
r("  // (a tree passes from one plainness to the next as you walk: all of the woods in one frame, or one could be left out)\n","  if(WSH.on) for(const w of wshLay(q)) T.push(w);\n")
r("q.parts[0]=woods; sum[0]=ws; T.sort((a,b)=>b[0]-a[0]); for(const [n,m] of T){ let j=0; for(let i=1;i<S.N;i++) if(sum[i]<sum[j]) j=i;","if(ws){ q.parts[0]=woods; sum[0]=ws; } T.sort((a,b)=>b[0]-a[0]); for(const [n,m] of T){ let j=0; for(let i=1;i<S.N;i++) if(sum[i]<sum[j]) j=i;")
r("L=q.parts[q.k].filter(shcHere)","L=q.parts[q.k].filter(m=>m.userData.ws||shcHere(m))")
# what moves is drawn over it each frame: never the woods
r("if(m.castShadow&&shcStill(m,now)){ m.castShadow=false; off.push(m); } renderer.clear=shcNoClear; SM.needsUpdate=true;","if(m.castShadow&&shcStill(m,now)){ m.castShadow=false; off.push(m); } if(WSH.on) for(const k in FOREST.m){ const m=FOREST.m[k]; if(m.castShadow){ m.castShadow=false; off.push(m); } } renderer.clear=shcNoClear; SM.needsUpdate=true;")
