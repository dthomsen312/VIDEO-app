# (28 Dec) The owner: "I also want doors to be able to close. The player should be able to close and open all doors in the game. Or any door in the game that they
# are next to. Just for an added sense of realism"

# 1. The doors themselves (parts/doors.js): which a building has, how each one's leaf hangs, swings, holds you and lets people through, and how it is drawn
r("// ---- the chains: one drawing of those near you,",rd('doors.js')+"\n// ---- the chains: one drawing of those near you,")

# 2. The buildings keep only the frame: a stop the leaf shuts against, a sill. The leaves that always stood open go.
cut("// a door standing open, its hinges on the left post,","// flowers in a window's box: leaves in a heap,","")
r("if(D){ PK=3; openDoor(B,put,D,d/2-t); PK=0; put(B,box,D.dx,D.dh+0.1,d/2+0.05,0,D.dw+0.3,0.2,0.1,'#4a3a2c',HR); }","if(D) put(B,box,D.dx,D.dh+0.1,d/2+0.05,0,D.dw+0.3,0.2,0.1,'#4a3a2c',HR);\n  doorFrames(h,B,put);")
r("  openDoor(B,put,D,d/2-t);\n  // the timber frame on the front","  doorFrames(h,B,put);\n  // the timber frame on the front")
r("    PK=3; openDoor(B,put,D,d/2-t); PK=0;\n","    doorFrames(h,B,put);\n")
r("  // the doors stand open\n  { const D=chapelDoor, a=0.3; PK=3; for(const m of [1,-1]){ const x=-m*(D.a-0.03), z=v-t-0.03, r=m*(Math.PI/2+a); on(2,leafShape(D,m),'#6a4f38',x,0,z,r); on(0.3,leafIron(D,m),'#3a3733',x,0,z,r); } PK=0; }\n","  doorFrames(h,B,put);\n")
cut("// a leaf of the door, cut to the arch it hangs in:","const pewG=","")
r("put(B,CGEO.arch,D.dx,ys-0.1,d/2+0.06,0,aw+0.9,ah+0.55,0.12,stone2);\n","put(B,CGEO.arch,D.dx,ys-0.1,d/2+0.06,0,aw+0.9,ah+0.55,0.12,stone2); doorFrames(h,B,put);\n")
# (the wing's kerbs reached into its doorway, where the leaf shuts)
r("put(B,box,(a+b)/2,0.16,Wg.z1-t/2,0,b-a+0.05,0.3,t+0.1,c1); }","put(B,box,(a+b)/2,0.16,Wg.z1-t/2,0,b-a+0.02,0.3,t+0.1,c1); }")

# 3. Each frame: they swing, hold you, and are drawn
r("  moraleTick(dt); workTick(dt); travelTick(dt);","  doorsTick(dt); moraleTick(dt); workTick(dt); travelTick(dt);")
r("  furnTick(dt); winsTick(dt);\n","  furnTick(dt); winsTick(dt); doorsDraw(dt);\n")
r("  if(CITIES.length){ const L=cityColsAt(e.x,e.z); if(L) for(const w of L) collideW(e,w); }\n","  if(CITIES.length){ const L=cityColsAt(e.x,e.z); if(L) for(const w of L) collideW(e,w); }\n  if(e===player&&DOORS.by.length) doorHold(e);\n")
r("if(camHit(px,py,pz)||(!seeIn&&camWall(px,py,pz))||(own&&camWall(px,py,pz,own))){","if(camHit(px,py,pz)||(!seeIn&&camWall(px,py,pz))||(own&&camWall(px,py,pz,own))||(running&&doorCam(px,py,pz,own))){")

# 4. To open and close: E where nothing else wants it, O always
r("  if(sawSt) sawActs(acts,sawSt);\n","  if(!player.sit&&!player.riding) doorActs(acts);\n  if(sawSt) sawActs(acts,sawSt);\n")
r("  if(c==='KeyF') eat();\n","  if(c==='KeyF') eat();\n  if(c==='KeyO'&&!e.repeat){ const a=getActions().find(a=>a.door); if(a) a.run(); }\n")
r("  <tr><td><kbd>V</kbd> (hold)</td>","  <tr><td><kbd>O</kbd></td><td>Open or close the door before you</td></tr>\n  <tr><td><kbd>V</kbd> (hold)</td>")
r("  } else if(d.t==='dig'&&Array.isArray(d.c)){ applyDigs(d.c); }\n","  } else if(d.t==='dig'&&Array.isArray(d.c)){ applyDigs(d.c); }\n  else if(d.t==='door') doorWord(d);\n")

# 5. Townsfolk going in to sit or sleep, and coming out, go by the door
r("  if(kind==='sleep'){ m.home.abed=m; FURN.dirty=true;","  doorHome(m.home); if(kind==='sleep'){ m.home.abed=m; FURN.dirty=true;")
r("m.seat=undefined; if(h){ m.x=h.door.x; m.z=h.door.z; } }","m.seat=undefined; if(h){ m.x=h.door.x; m.z=h.door.z; doorHome(h); } }")
r("    m.pose='sit'; m.poseH=h; m.seat=i;","    doorHome(h); m.pose='sit'; m.poseH=h; m.seat=i;")

# 6. What a shut door hides: from those who would see you, and what lies behind it is not drawn. A leaf standing open hides what is behind it too
r("if(!h||!winThrough(h,x0,y0,z0,x1,y1,z1,x,z)) return false; } } return true; }","if(!h||!winThrough(h,x0,y0,z0,x1,y1,z1,x,z)) return false; } } return !doorBar(x0,y0,z0,x1,y1,z1); }")
r("&&!(w.gate&&w.open)&&colHit(w,x,z,0.02)) return true; } return false; }\nfunction sees23(m){","&&!(w.gate&&w.open)&&colHit(w,x,z,0.02)) return true; } return doorBar(x0,y0,z0,x1,y1,z1); }\nfunction sees23(m){")
r("if(Math.abs(u-o.c)<o.w/2-0.03&&y>o.b+0.02&&y<o.t-0.02) return true; } }","if(Math.abs(u-o.c)<o.w/2-0.03&&y>o.b+0.02&&y<o.t-0.02&&!(o.door&&doorShut(h))) return true; } }")
r("if(l&&((ax?E.z:E.x)-at)*out>0.02) for(const o of l) E.L.push(","if(l&&((ax?E.z:E.x)-at)*out>0.02) for(const o of l) if(!(o.door&&doorShut(h))) E.L.push(")

# 7. The creak at stepping indoors belongs to a door that moves; its shader is made ready behind the loading card
r("if(SND.wasIn!==undefined&&!player.inKeep) sfx('creak',0.7); SND.wasIn=din;","if(SND.wasIn!==undefined&&!player.inKeep&&!DOORS.by.length) sfx('creak',0.7); SND.wasIn=din;")
r("inst(gearColMov()).instanceColor=","inst(doorsMat()).instanceColor=new THREE.InstancedBufferAttribute(new Float32Array([1,1,1]),3); inst(gearColMov()).instanceColor=")
