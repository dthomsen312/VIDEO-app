# edits186 (the owner, 29 December: "I like how big the castle is but the layout should be planned and modeled and walkable throughout the entire
# thing, the spaces should be connected by rooms and hallways and walkways and ways to walk down the stairs you came up on in the tower.")
# A capital's castle is one building worked out from one plan (parts/castle.js): what holds you (castle2.js), its outside (castle3.js), its rooms
# (castle4.js), what stands in them (castle6.js), its court and flags (castle7.js) and how it is drawn and lived in (castle5.js). Worlds from version 23 on have it; older ones keep the castle they were built with.
r("function castleParts(H,fc,tier,style){\n",rd('castle.js')+rd('castle2.js')+rd('castle3.js')+rd('castle4.js')+rd('castle6.js')+rd('castle7.js')+"function castleParts(H,fc,tier,style){\n")
# what holds you: stairs that wind, round walls; boxes that lie square to the world filed by their own size
r("function rampOne(e,ey,r){\n","function rampOne(e,ey,r){\n  if(r.coil) return coilOne(e,ey,r);\n")
r("  for(const w of s.cols||[]){ const b=(w.br||3)+0.2; add(w,'c',w.x-b,w.x+b,w.z-b,w.z+b); }\n","  for(const w of s.cols||[]){ const b=(w.br||3)+0.2, bx=w.ax?w.hx+1:b, bz=w.ax?w.hz+1:b; add(w,'c',w.x-bx,w.x+bx,w.z-bz,w.z+bz); }\n")
r("  if(w.gate){ const g=w.city.gates[w.gi]; if(!g||g.broken||!gateHostile(w.city,e)) return;","  if(w.rd){ roundHold(e,w,dx,dz); return; }\n  if(w.gate){ const g=w.city.gates[w.gi]; if(!g||g.broken||!gateHostile(w.city,e)) return;")
r("  const inBox=w=>{ if(w.post) return","  const inBox=w=>{ if(w.rd){ const d=Math.hypot(x-w.x,z-w.z); return d<w.rd.r+0.15&&(w.rd.full||d>w.rd.ri-0.15); } if(w.post) return")
# the castle of a town: from its plan, or as it was in a world of before version 23
r("  const co=castleOf(t.city,t), cp=castleParts(co.H,t.fac?facById[t.fac].color:'#4a4744',t.tier,co.style); yield;","  const co=castleOf(t.city,t), key=castleKey(t,co), cp=yield* castleMaking(t,co); yield;")
r("CASTLE_PRE.set(t,{key:castleKey(t,co),cp,geo});","CASTLE_PRE.set(t,{key,cp,geo});")
r("cp=hit?pre.cp:castleParts(co.H,t.fac?facById[t.fac].color:'#4a4744',t.tier,co.style);","cp=hit?pre.cp:castleMade(t,co);")
# (in a few shapes, not one: the largest castle's was more than a frame may send to the card, and drawn whole wherever one looked)
r("  const geo=yield* castleGeo(cp.parts); if(!towers.includes(t)){ geo.dispose(); return; }","  const geo=yield* castleShapes(cp); if(!towers.includes(t)){ geo.dispose(); return; }")
r("    const cm=new THREE.Mesh(hit?pre.geo:mergeIdx(cp.parts),vcMat); cm.castShadow=true; cm.receiveShadow=true; g.add(cm);","    castleMeshes(t,g,cp,hit?pre.geo:null);")
r("    castleBoxes=cp.boxes.map(b=>({x:t.x+b.x,z:t.z+b.z,rot:b.rot||0,hx:b.hx,hz:b.hz,br:Math.hypot(b.hx,b.hz)+1.2,house:true,walk:!!b.walk,","    t.plan=cp.plan||null;\n    castleBoxes=cp.boxes.map(b=>({x:t.x+b.x,z:t.z+b.z,rot:b.rot||0,hx:b.hx,hz:b.hz,br:b.br||Math.hypot(b.hx,b.hz)+1.2,house:true,walk:!!b.walk,ax:cp.plan&&!b.rot&&!b.rd?1:undefined,rd:b.rd,post:b.post,pr:b.pr,")
r("    t.ramps=kp.ramps.map(r=>Object.assign({},r,{x:t.x+r.x,z:t.z+r.z,y0:t.y+r.y0,y1:t.y+r.y1}));","    t.ramps=kp.ramps.map(r=>Object.assign({},r,{x:t.x+r.x,z:t.z+r.z,y0:t.y+r.y0,y1:t.y+r.y1},r.lev?{lev:r.lev.map(y=>t.y+y)}:null));")
r("    t.rooms=kp.rooms.map(r=>Object.assign({},r,{x:t.x+r.x,z:t.z+r.z,y:t.y}));","    t.rooms=cp.plan?null:kp.rooms.map(r=>Object.assign({},r,{x:t.x+r.x,z:t.z+r.z,y:t.y}));")
# where the ruler comes out into the court and the guard stands: clear of the gatehouse (a new castle's court lies further in)
r("  c.court=c.castle?{x:c.x,z:c.z+c.castle-4.5}:null;\n","  c.court=c.castle?{x:c.x,z:c.z+(c.v23?casCourtZ(c.castle):c.castle-4.5)}:null;\n")
r("  c.court=c.castle?{x,z:z+c.castle-4.5}:null; }","  c.court=c.castle?{x,z:z+(c.v23?casCourtZ(c.castle):c.castle-4.5)}:null; }")
# inside it: the room you are in, by its own floor and ceiling
r("  player.inKeep=null; for(const t of towers){ if(!t.rooms) continue;","  player.inKeep=null; for(const t of towers){ if(t.plan&&Math.abs(px-t.x)<t.plan.H+9&&Math.abs(pz-t.z)<t.plan.H+9){ const q=castleRoomAt(t.plan,px-t.x,py-t.y,pz-t.z,0.8); if(q){ player.inKeep=castleIn(t,q); player.indoors=true; break; } } if(!t.rooms) continue;")
# how it is drawn: its rooms made near you and shown while the camera sees into them (castle5.js stands after the windows and the furniture it goes with)
r("function furnTick(dt){\n  hearthFires(dt);",rd('castle5.js')+"function furnTick(dt){\n  castleTick(dt); hearthFires(dt);")
r("  const late=goodsTick(P);\n","  const late=goodsTick(P); casGoods(P,late);\n")
r("N.sort(winNear); let k=0; const v=WINL.v;","N.sort(winNear); let k=casRows(); const v=WINL.v;")
r("&&r>-0.1&&r<B.w){ float f=roomFloor(r); return vec2(1.0,","&&r>-0.1&&r<B.w){ if(uRoomC[i].w>0.0) return vec2(uRoomC[i].z>0.5?1.02:1.0,uRoomC[i].w*(0.95+0.3*n.y)); float f=roomFloor(r); return vec2(1.0,")
r("q[4]=player&&player.inHouse?1:0;","q[4]=player&&(player.inHouse||(player.inKeep&&player.inKeep.q))?1:0;")
# its doors are the game's own (parts/doors.js)
r("G=HOUSE_G-0.13; if(!D) return L;","G=HOUSE_G-0.13; if(k==='castle') return [h.W]; if(!D) return L;")
r("for(const b of HW||houseWalls(h)){ if(off(","for(const b of HW||(h.kind==='castle'?[]:houseWalls(h))){ if(off(")
r("  const HW=houseWalls(h); for(const W of doorWays(h)){","  const HW=h.kind==='castle'?[]:houseWalls(h); for(const W of doorWays(h)){")
r("d.col=[c.r,c.g,c.b]; L.push(d); }\n  return L; }","d.col=[c.r,c.g,c.b]; if(h.src) h.src.door=d; L.push(d); }\n  return L; }")
r("function doorHours(d){ const h=d.h,","function doorHours(d){ if(d.h.kind==='castle') return casHours(d); const h=d.h,")
r("else if(k==='far') g=doorPlain();","else if(k==='far') g=doorPlain(); else if(k==='bar') g=casBars();")
r("const doorKey=(d,i)=>d.arch?","const doorKey=(d,i)=>d.W.key?(d.leaf.length>1?d.W.key+i:d.W.key):d.arch?")
r("k0:4,k1:4,far:460};","k0:4,k1:4,far:460,bar:14};")
r("doorM(d,i,d.a,_dm); m.instanceMatrix.array.set(_dm.elements,n*16);","doorM(d,i,d.a,_dm); if(k==='far'&&d.W.key) casFar(d,i,_dm); m.instanceMatrix.array.set(_dm.elements,n*16);")
r("if(d.arch){ N.push(d); continue; }","if(d.arch||d.W.key==='bar'){ N.push(d); continue; }")
r("for(const h of builtHomes(C.x,C.z,120)) H(h);\n","for(const h of builtHomes(C.x,C.z,120)) H(h); for(const h of castleDoorsNear(C.x,C.y,C.z,75,22,true)) H(h);\n")
r("for(const h of builtHomes(P.x,P.z,30)) H(h); for(const d of O)","for(const h of builtHomes(P.x,P.z,30)) H(h); for(const h of castleDoorsNear(P.x,P.y,P.z,40,7)) H(h); for(const d of O)")
r("for(const h of T.concat(builtHomes(x,z,2)))","for(const h of T.concat(builtHomes(x,z,2),castleDoorsNear(x,0,z,2,1e9)))")
# the ruler stands on the dais, not in it
r("  if(m.inKeep) m.lift=c.keepY+(Math.hypot","  if(m.inKeep) m.lift=c.t&&c.t.plan?casLift(c,m):c.keepY+(Math.hypot")
# near a castle the box the sun's shadows are cast in stands as high as you do
r("  if(shFrame) sun.position.set(focusX+lightDir.x*330,Math.max(sunUp?64:110,lightDir.y*285),focusZ+lightDir.z*330+30);","  if(shFrame) sun.position.set(focusX+lightDir.x*330,casRise()+Math.max(sunUp?64:110,lightDir.y*285),focusZ+lightDir.z*330+30);")
r("  if(shFrame){ sun.target.position.set(focusX,0,focusZ);","  if(shFrame){ sun.target.position.set(focusX,casRise(),focusZ);")
# a castle's stations: which way a seat looks, and the box of what one sees and touches (aim), turned out into the world
r("y:t.y+(s.y||0),t,cell:s.cell,pdz:s.pdz}));","y:t.y+(s.y||0),t,cell:s.cell,pdz:s.pdz},s.kind==='seat'&&s.aim?{fy:t.y+s.y}:null,s.face===undefined?null:{face:s.face,two:s.two},s.aim?{aim:Object.assign({},s.aim,{x:t.x+s.aim.x,z:t.z+s.aim.z,y0:t.y+s.aim.y0,y1:t.y+s.aim.y1})}:null));")
r("t.stations=kp.stations.map(s=>({kind:s.kind,","t.stations=kp.stations.map(s=>Object.assign({kind:s.kind,")
# its materials made ready with the others, before play
r("mesh(streetLampMat); inst(WIN_MAT);","mesh(streetLampMat); mesh(casMat); inst(casGlassMat); inst(WIN_MAT);")
# the guide's words on castles
upto("  <p>A great city's castle grows with its kingdom's rank.","stair down into the <b>dungeon</b> inside the terrace.</p>","  <p>A great city's castle grows with its kingdom's rank. Behind the gatehouse lies the <b>court</b>: stable, smithy, well and fountains. The <b>great stair</b> climbs to the <b>great hall</b>, where the ruler holds court under the galleries. Round it and over it lie the chapel, armoury, barracks, library, guest rooms and the royal <b>bedchamber</b>; below it the kitchen, the cellars, the <b>vault</b> and the <b>dungeon</b>. Every tower has its own stair, up to the <b>wall walks</b> and down again.</p>")
# a world saved in the castle as it was: nobody wakes up in a wall
r('  Object.assign(player,{y:P.y,hp:P.hp,food:P.food,warm:P.warm,fac:P.fac,sel:P.sel||0});\n',"  Object.assign(player,{y:P.y,hp:P.hp,food:P.food,warm:P.warm,fac:P.fac,sel:P.sel||0});\n  casSafe(player); for(const m of mobs) if(m.kind==='horse'||m.kind==='dragon') casSafe(m);\n")
# (vRoom.x a little over one: in a castle's room without windows, where no sun comes to things and people either)
r("+other+'>0.5?0.0:'+mine+'>0.5?uPtIn[ i ]:1.0-uPtIn[ i ];')); }","+other+'>0.5?0.0:'+mine+'>0.5?uPtIn[ i ]:1.0-uPtIn[ i ];').replace('getDirectionalDirectLightIrradiance( directionalLight, geometry, directLight );',m=>other==='vRoom.x'?m+' if(vRoom.x>1.01) directLight.color*=0.0;':m)); }")
