# edits186 (the owner, 29 December: "I like how big the castle is but the layout should be planned and modeled and walkable throughout the entire
# thing, the spaces should be connected by rooms and hallways and walkways and ways to walk down the stairs you came up on in the tower.")
# A capital's castle is one building worked out from one plan (parts/castle.js): what holds you (castle2.js), its outside (castle3.js), its rooms
# (castle4.js) and how it is drawn and lived in (castle5.js). Worlds from version 23 on have it; older ones keep the castle they were built with.
r("function castleParts(H,fc,tier,style){\n",rd('castle.js')+rd('castle2.js')+rd('castle3.js')+rd('castle4.js')+"function castleParts(H,fc,tier,style){\n")
# what holds you: stairs that wind, round walls; boxes that lie square to the world filed by their own size
r("function rampOne(e,ey,r){\n","function rampOne(e,ey,r){\n  if(r.coil) return coilOne(e,ey,r);\n")
r("  for(const w of s.cols||[]){ const b=(w.br||3)+0.2; add(w,'c',w.x-b,w.x+b,w.z-b,w.z+b); }\n","  for(const w of s.cols||[]){ const b=(w.br||3)+0.2, bx=w.ax?w.hx+1:b, bz=w.ax?w.hz+1:b; add(w,'c',w.x-bx,w.x+bx,w.z-bz,w.z+bz); }\n")
r("  if(w.gate){ const g=w.city.gates[w.gi]; if(!g||g.broken||!gateHostile(w.city,e)) return;","  if(w.rd){ roundHold(e,w,dx,dz); return; }\n  if(w.gate){ const g=w.city.gates[w.gi]; if(!g||g.broken||!gateHostile(w.city,e)) return;")
r("  const inBox=w=>{ if(w.post) return","  const inBox=w=>{ if(w.rd){ const d=Math.hypot(x-w.x,z-w.z); return d<w.rd.r+0.15&&(w.rd.full||d>w.rd.ri-0.15); } if(w.post) return")
# the castle of a town: from its plan, or as it was in a world of before version 23
r("  const co=castleOf(t.city,t), cp=castleParts(co.H,t.fac?facById[t.fac].color:'#4a4744',t.tier,co.style); yield;","  const co=castleOf(t.city,t), cp=castleMade(t,co); yield;")
r("cp=hit?pre.cp:castleParts(co.H,t.fac?facById[t.fac].color:'#4a4744',t.tier,co.style);","cp=hit?pre.cp:castleMade(t,co);")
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
