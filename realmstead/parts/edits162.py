# What you build yourself is as real as the towns (task 144; parts/build.js).
# The owner on 27 December: "a lot of these things look very fake and plastic", "I want to make sure that these things don't clip anymore",
# "the side of a log should look like a tree that got chopped down, not just a random texture plastered on the side of it".
# Photographed on 28 December, what a player builds looked like toys beside the towns: a campfire of white balls and two orange logs, a hut of
# planks without a window, coloured blocks on the market's stalls, a field with green painted stripes. Each is laid out again in build.js, from
# the towns' own homes, furniture, glass, roofs, goods, fences and timber; what stands where, what it costs and what it does stay as they were.

# ---- 1: the kit, and the hook that hands a building to it ----
r('function smokeLit(L){',rd('build.js')+'\nfunction smokeLit(L){')
r("  if(s.type==='wall'){ addMesh(g,G.box,plankMat,0,1.05,0,2,2.1,0.4);","""  s.mini=null; s.small=null; const kit=BUILT[s.type]?builtKit(s,g,ry):null;   // (edits162)
  if(kit){ BUILT[s.type](s,kit,g); kit.done(); }
  else if(s.type==='wall'){ addMesh(g,G.box,plankMat,0,1.05,0,2,2.1,0.4);""")
r("  if(!GROUND_SKIP.has(s.type)) groundKids(g,s,ry);\n","  if(!kit&&!GROUND_SKIP.has(s.type)) groundKids(g,s,ry);\n")
# a building taken down gives its shapes back
r("""  if(s.group) scene.remove(s.group);
}
function clearArea""","""  if(s.group){ scene.remove(s.group); s.group.traverse(o=>{ const A=o.geometry&&o.geometry.attributes; if(A&&A.color&&(A.surf||A.pave)) o.geometry.dispose(); }); } if(s.small) DFADE.delete(s.small);   // (edits162)
}
function clearArea""")

# ---- 2: a home of the towns' kind may be fitted out by hand (h.fit: its windows, furniture and bumps are filled in before it is put) ----
r("""function workshop(h){
  if(h._ws) return h._ws; const cx=shopX(h), fz=h.d/2, F=FLOOR_TOP(),""","""function roomKit(h,cx,fz){ const F=FLOOR_TOP(),""")
r("  if(ROOMS[h.shop]) ROOMS[h.shop](S); return h._ws=S; }","""  return S; }
function workshop(h){ if(h._ws) return h._ws; const S=roomKit(h,shopX(h),h.d/2); if(ROOMS[h.shop]) ROOMS[h.shop](S); return h._ws=S; }""")
r("const hearthX=h=>{ if(h.kind!=='house'||!(h.fl>=2)) return -h.w/2+1.0;","const hearthX=h=>{ if(h.hx!==undefined) return h.hx; if(h.kind!=='house'||!(h.fl>=2)) return -h.w/2+1.0;")
# (a cold one, a barn or a shed, has no hearth: no stone, no fire, no light; flue: its chimney is kept, for the oven under it)
r("""  { const hx=hearthX(h), fz=-d/2;
    hearthParts(B,put,hx,fz,""","""  if(!h.cold){ const hx=hearthX(h), fz=-d/2;
    hearthParts(B,put,hx,fz,""")
r("  PK=4; put(B,box,hearthX(h),1.95,-d/2+0.5,0,0.8,1.9,0.5,'#7d786f'); PK=0;","  if(!h.cold){ PK=4; put(B,box,hearthX(h),1.95,-d/2+0.5,0,0.8,1.9,0.5,'#7d786f'); PK=0; }")
r("if(!(RW&&!two)&&h.shop!=='library'){ PK=1;","if(!h.fit&&!(RW&&!two)&&h.shop!=='library'){ PK=1;")
r("if(GEN>=9&&!study){","if(GEN>=9&&!study&&!h.fit){")
r("if(!h.hall){ const cx=hearthX(h), cz=-od/2+0.75","if(!h.hall&&(!h.cold||h.flue)){ const cx=hearthX(h), cz=-od/2+0.75")
r("  if(h.shop) shopParts(h,B,put,fc);","  if(h.shop) shopParts(h,B,put,fc); if(h.fit) goodsBits(h._ws,B,put);")
r("out.push([hearthX(h),-d/2+0.62,0.72,0.38,undefined,g-0.2]);","if(!h.cold) out.push([hearthX(h),-d/2+0.62,0.72,0.38,undefined,g-0.2]); if(h.fit) out.push(...h._ws.W);")
r("function winLit(h,L){ return hash2(","function winLit(h,L){ return !h.cold&&hash2(")

# ---- 3: what finds a town's homes, furniture, glass and goods finds yours too ----
r("  hidU.value=hid; roofU.value=roof;","""  if(!player.inHouse) for(const h of builtHomes(px,pz,2)) if(py-h.y>-1&&py-h.y<5.2&&insideBox(px,pz,h.x,h.z,h.ry,h.w/2-0.1,h.d/2-0.1)){ hid=h.hid; player.indoors=true; player.inHouse=h; break; }   // (edits162)
  hidU.value=hid; roofU.value=roof;""")
r("  N.sort(winNear); let k=0;","  if(running&&player&&!BM.open) for(const h of builtHomes(P.x,P.z,24)){ const d=Math.hypot(h.x-P.x,h.z-P.z)-Math.hypot(h.w,h.d)*0.5; if(d<y2) N.push([d,h]); }\n  N.sort(winNear); let k=0;")
r("insideBox(x,z,h.x,h.z,h.ry,h.w/2+g,h.d/2+g)) return h; return null; };","insideBox(x,z,h.x,h.z,h.ry,h.w/2+g,h.d/2+g)) return h; for(const h of builtHomes(x,z,2)) if(insideBox(x,z,h.x,h.z,h.ry,h.w/2+g,h.d/2+g)) return h; return null; };")
r("y=y0+(y1-y0)*t, L=cityColsAt(x,z); if(!L) continue; let h;","y=y0+(y1-y0)*t, L=cityColsAt(x,z)||builtColsAt(x,z); if(!L) continue; let h;")
r("y=y0+(y1-y0)*t, L=cityColsAt(x,z); if(L) for(const w of L)","y=y0+(y1-y0)*t, L=cityColsAt(x,z)||builtColsAt(x,z); if(L) for(const w of L)")
r("g=!BM.open&&CITIES.length?cityOf(P.x,P.z,58):null; late.length=0; if(!g||!g.mesh) return late; let fresh=0;","g0=!BM.open&&CITIES.length?cityOf(P.x,P.z,58):null, g=g0&&g0.mesh?g0:null, S0=BM.open||!running?[]:minis(); late.length=0; if(!g&&!S0.length) return late; let fresh=0;")
cut("  for(const h of g.houses) if(h.shop){ const lx=shopX(h)","  return late;\n}","""  const all=g=>{ for(const h of g.houses) if(h.shop){ const lx=shopX(h), lz=h.d/2+0.33, c=Math.cos(h.ry), n=Math.sin(h.ry); see(h,h.x+lx*c+lz*n,h.y+1.4,h.z-lx*n+lz*c,boardSet); }
    for(const s of g.stalls) if(s.kind) see(s,s.x,s.y+1.4,s.z,stallSet);
    if(g.outsk) for(const o of g.outsk) if(o.t==='sacks') see(o,o.x,P.y-1.5,o.z,sackSet); };
  if(g) all(g); for(const s of S0) if(Math.abs(s.x-P.x)<72&&Math.abs(s.z-P.z)<72) all(s.mini);
""")
r("const on=running&&player&&!BM.open&&CITIES.length>0, h=on&&","const on=running&&player&&!BM.open, h=on&&")
r("if(h&&l<=1) fires.push(h);","if(h&&l<=1&&!h.cold) fires.push(h);")
r("  const c=on?cityOf(P.x,P.z,24):null, FL=FURN.fl; FL.length=0; let fresh=0; if(c) for(const o of c.houses){ if(o===h||o.kind!=='house') continue;","  const c=on&&CITIES.length?cityOf(P.x,P.z,24):null, FL=FURN.fl; FL.length=0; let fresh=0; if(on) for(const o of (c?c.houses:[]).concat(builtHomes(P.x,P.z,24))){ if(o===h||o.kind!=='house') continue;")
r("if(winSeen(E,hearthX(o),0.7,-o.d/2+0.7,0.4,0.4,0)) FL.push([far,o]);","if(!o.cold&&winSeen(E,hearthX(o),0.7,-o.d/2+0.7,0.4,0.4,0)) FL.push([far,o]);")
r("function furnTint(h,p){ let c=p.c; if(c==='realm'){ const t=cityOf(h.x,h.z,2), f=t&&t.t&&facById[t.t.fac];","function furnTint(h,p){ let c=p.c; if(c==='realm'){ const t=h.own?null:cityOf(h.x,h.z,2), f=h.own?facById[h.own.fac]:t&&t.t&&facById[t.t.fac];")
r("for(const st of s.stations) if(Math.hypot(st.x-x,st.z-z)<r) out.push(st);","for(const st of s.stations) if(Math.hypot(st.x-x,st.z-z)<r&&(!st.in||inHome(st.in,x,z))) out.push(st);")
r("const homeMine=()=>{ const h=player.inHouse, c=h&&cityOf(h.x,h.z,2);","const homeMine=()=>{ const h=player.inHouse; if(h&&h.own) return h.own.owner===MY_ID||(!!player.fac&&h.own.fac===player.fac); const c=h&&cityOf(h.x,h.z,2);")
r("player.inHouse.kind==='house'&&!player.inWing&&player.y-player.inHouse.y<HOUSE_G-0.6","player.inHouse.kind==='house'&&!player.inHouse.cold&&!player.inWing&&player.y-player.inHouse.y<HOUSE_G-0.6")
r("    for(const c of CITIES){ if(!c.mesh) continue; const far=Math.hypot(c.x-cx,c.z-cz)>c.R+120;","    builtNear(cx,cz);\n    for(const c of CITIES){ if(!c.mesh) continue; const far=Math.hypot(c.x-cx,c.z-cz)>c.R+120;")
# (a stall on a slope: its posts go down to the ground at each corner)
r("put(B,box,x,hh/2,z,0,0.12,hh,0.12,'#6b4f37'); put(B,box,x,0.04,z,0,0.2,0.08,0.2,'#8f8a80'); }","if(s.foot){ put(B,box,x,(hh-s.foot)/2,z,0,0.12,hh+s.foot,0.12,'#6b4f37'); continue; } put(B,box,x,hh/2,z,0,0.12,hh,0.12,'#6b4f37'); put(B,box,x,0.04,z,0,0.2,0.08,0.2,'#8f8a80'); }")
# (a barn of boards: its walls are what they are, not limewashed)
r("const homeWall=h=>{ const base=","const homeWall=h=>{ if(h.clad) return h.wallC; const base=")
r("const P=(a,b,ya,yb)=>{ if(b-a<0.02||yb-ya<0.02) return; if(alongX) put(B,box,(a+b)/2,(ya+yb)/2,at,0,b-a,yb-ya,t,wc,hid); else put(B,box,at,(ya+yb)/2,(a+b)/2,0,t,yb-ya,b-a,wc,hid); };","const P=(a,b,ya,yb)=>{ if(b-a<0.02||yb-ya<0.02) return; const p0=PSURF; if(h.clad) PSURF=2.1; if(alongX) put(B,box,(a+b)/2,(ya+yb)/2,at,0,b-a,yb-ya,t,wc,hid); else put(B,box,at,(ya+yb)/2,(a+b)/2,0,t,yb-ya,b-a,wc,hid); PSURF=p0; };")
# the grass keeps off a farm's plough and its barn, and grows on the balks and the fallow strip; and off the steps before a door
r("lx=dx*Math.cos(r)-dz*Math.sin(r), lz=dx*Math.sin(r)+dz*Math.cos(r); if(Math.abs(lx)<b[0]/2+pad&&Math.abs(lz)<b[1]/2+pad) return s; }","lx=dx*Math.cos(r)-dz*Math.sin(r), lz=dx*Math.sin(r)+dz*Math.cos(r); if(s.mini&&s.ramps) for(const q of s.ramps){ const u=x-q.x, v=z-q.z, c=Math.cos(q.rot), n=Math.sin(q.rot); if(Math.abs(u*c-v*n)<q.hx+0.45+pad&&Math.abs(u*n+v*c)<q.hz+0.3+pad) return s; } if(s.type==='farm'&&!farmBare(lx,lz)) continue; if(Math.abs(lx)<b[0]/2+pad&&Math.abs(lz)<b[1]/2+pad) return s; }")
r("if(s.type==='pasture'){ if(penFoot(s,x,z,pad)) return s; continue; } const r=s.ry||0","if(s.type==='pasture'&&penFoot(s,x,z,pad)) return s; const r=s.ry||0")
r("R=Math.hypot(b[0],b[1])/2+pad; if(dx*dx+dz*dz>R*R) continue;","R=Math.hypot(b[0],b[1])/2+pad+(s.mini?2:0); if(dx*dx+dz*dz>R*R) continue;")
r("if(s.type==='farm'&&!farmBare(lx,lz)) continue;","if(s.type==='pasture'||(s.type==='farm'&&!farmBare(lx,lz))) continue;")
# a wide building is solid to its far corners, one on a slope however much higher or lower its house stands
r("s.type!=='tower'&&s.type!=='treehouse'&&Math.abs((s.y||0)-ey)>5) continue;","s.type!=='tower'&&s.type!=='treehouse'&&Math.abs((s.y||0)-ey)>(s.tall||5)) continue;")
# a stall's counter: boards in front and at the ends, open behind with a shelf in it (it was one block of wood)
r("put(B,box,0,0.43,0.25,0,2.0,0.86,0.56,'#7d5c3c');","{ const p0=PSURF, ft=s.foot||0; PSURF=2.1; put(B,box,0,0.43-ft/2,0.533,0,1.9,0.86+ft,0.03,'#7d5c3c'); for(const x of [-1,1]) put(B,box,x*0.985,0.43-ft/2,0.21,0,0.03,0.86+ft,0.46,'#765638'); PSURF=2.3; put(B,box,0,0.36,0.22,0,1.93,0.03,0.44,'#8a6744'); PSURF=p0; }")
# those who work at a mine work outside its shed
r("if(groundAt(x,z)<-0.8) return false; e.x=x; e.z=z; pushOut(e,2);","if(groundAt(x,z)<-0.8||(s.mini&&s.mini.houses.some(h=>insideBox(x,z,h.x,h.z,h.ry,h.w/2+0.3,h.d/2+0.3)))) return false; e.x=x; e.z=z; pushOut(e,2);")
