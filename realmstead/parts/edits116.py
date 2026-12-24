# edits116: digging (the owner, 20 December: "when I dig the ground, I need you to make sure that the grass that's
# touching that ground breaks as well. Otherwise, it just gets left floating there when the floor has gone or the dirt
# has been dug away. Also want you to make it a little bit easier for somebody to be able to dig upwards in order to dig
# themselves out of the hole that they put themselves in").
# - Ground dug (or packed) by more than 6 cm loses what grew on it, the moment it is dug: the thick grass, the ground
#   cover's grass, flowers, ferns, reeds, shrubs and spikes, and the small things standing there (a bush, flax, wheat);
#   what grew there was put back at its old height only when a slow pass came round, and only over digs deeper than
#   half a metre. What still stands round a dig stands on the real floor, not on the land as it was.
# - The faces of a hole are bare earth however shallow (they were drawn as grass less than 0.6 m down).
# - The shovel's aim follows your look up a wall: from your eyes when the earth is right in front of them (in a pit the
#   ray began inside the wall, and dug level at eye height), and without its small downward tilt when you look up.
# A cell is "dug" when digging or packing reshaped it and no cave or arch shapes it too (`digCell`); the land as made is
# then known exactly: its corner heights on the diagonal the 3D field splits a cell by (`natT`).

r("function carve(x,y,z,R,fill){", """// (edits116) the land as made in a cell the 3D field draws: its corner heights, on the diagonal its tetrahedra split it by
function natT(x,z){ const gx=x/CELL, gz=z/CELL, i=Math.floor(gx), j=Math.floor(gz), fx=gx-i, fz=gz-j, a=gridH(i,j), d=gridH(i+1,j+1);
  if(fx>=fz){ const b=gridH(i+1,j); return a+(b-a)*fx+(d-b)*fz; } const b=gridH(i,j+1); return a+(b-a)*fz+(d-b)*fx; }
// a cell reshaped by digging or packing alone (no cave or arch shapes it too)
// (asked of every blade and tuft placed: the usual answer, no corner dug, is found in four lookups)
function digCell(x,z){ if(!editCols.size) return false; const i=Math.floor(x/CELL), j=Math.floor(z/CELL), k=gk(i,j), k1=gk(i+1,j), k2=gk(i,j+1), k3=gk(i+1,j+1);
  if(!(editCols.has(k)||editCols.has(k1)||editCols.has(k2)||editCols.has(k3))) return false;
  return !(featCols.has(k)||featCols.has(k1)||featCols.has(k2)||featCols.has(k3)); }
// how far the ground here was dug (more than 0) or packed (less), off the land as made; 0 where nothing was
function dugBy(x,z){ if(!digCell(x,z)) return 0; const n=natT(x,z); return n-floorAt(x,n+0.5,z); }
// the moment ground is dug or packed: the thick grass, the ground cover and the things standing there are looked over at
// once (not when the land is next built), so nothing is left in the air or on ground dug away
function digSettle(xa,xb,za,zb){
  xa-=CELL; xb+=CELL; za-=CELL; zb+=CELL;
  // the thick grass: a dig only takes blades away or moves them, so each standing blade in the cells it reshaped is put
  // straight onto the floor or taken away (the full placement, biome and colour and all, cost 7 microseconds a cell: 2 ms
  // a stroke; the slow pass that comes round later places them the same way)
  { const M=MDW, N=M.N, BB=MDW_BS*MDW_BS;
    for(let i=Math.floor(xa/M.S);i<=Math.ceil(xb/M.S);i++) for(let j=Math.floor(za/M.S);j<=Math.ceil(zb/M.S);j++){
      const k=mdwK(((i%N)+N)%N,((j%N)+N)%N); if(M.at[k*2]!==i||M.at[k*2+1]!==j) continue;
      const o=k*4; if(!(M.p4[o+3]>0)) continue;
      const x=M.p4[o], z=M.p4[o+2];
      let y=M.p4[o+1], hide=false;
      if(digCell(x,z)){ const n=natT(x,z), f=floorAt(x,n+0.5,z); if(Math.abs(n-f)>0.06) hide=true; else y=Math.fround(f-0.03); }
      else if(paths.size&&paths.has(gk(Math.round(x/CELL),Math.round(z/CELL)))) hide=true;
      else y=Math.fround(groundAt(x,z)-0.03);
      if(!hide&&y===M.p4[o+1]) continue;
      if(hide) M.p4[o+3]=0; else M.p4[o+1]=y;
      const B=(k/BB)|0, l=k-B*BB; if(l<M.blo[B]) M.blo[B]=l; if(l>M.bhi[B]) M.bhi[B]=l; M.bd[B]=1; } }
  for(let cx=Math.floor(xa/CHUNK);cx<=Math.floor(xb/CHUNK);cx++) for(let cz=Math.floor(za/CHUNK);cz<=Math.floor(zb/CHUNK);cz++){
    const c=chunks.get(ck(cx,cz)); if(!c) continue;
    for(const o of c.objs||[]) if(o.x>=xa&&o.x<=xb&&o.z>=za&&o.z<=zb) settleObj(o);
    if(!c.decorList) continue;
    let any=false;
    for(const k of Object.keys(c.decorList)){ const L=c.decorList[k], keep=[]; let ch=false;
      for(const it of L){ if(it.x<xa||it.x>xb||it.z<za||it.z>zb){ keep.push(it); continue; }
        const h=groundAt(it.x,it.z); if(hiddenSurface(it.x,it.z,h)){ ch=true; continue; }
        const y=digCell(it.x,it.z)?floorAt(it.x,h+0.5,it.z):h; if(Math.abs(y-it.y)>0.005){ it.y=y; ch=true; }
        keep.push(it); }
      if(!ch) continue; any=true;
      if(!keep.length){ delete c.decorList[k]; delete c.decorM[k]; delete c.decorC[k]; delete c.decorN[k]; continue; }
      const M=new Float32Array(keep.length*16);
      keep.forEach((it,idx)=>{ dummy.position.set(it.x,it.y-0.05,it.z); dummy.rotation.set(0,it.rot,0); dummy.scale.set(it.s,it.s,it.s); dummy.updateMatrix(); dummy.matrix.toArray(M,idx*16); });
      c.decorList[k]=keep; c.decorM[k]=M; c.decorC[k]=new Float32Array(keep.length*3); }
    if(any) colorDecor(c);
  }
}
function carve(x,y,z,R,fill){""")
r("  dirtyGround(x-R,x+R,z-R,z+R,false);\n", "  dirtyGround(x-R,x+R,z-R,z+R,false); digSettle(x-R,x+R,z-R,z+R);   // (edits116)\n")
r("psCache.clear(); if(xa<1e9) dirtyGround(xa,xb,za,zb,false);", "psCache.clear(); if(xa<1e9){ dirtyGround(xa,xb,za,zb,false); digSettle(xa,xb,za,zb); }")
r("dirtyGround(x-R,x+R,z-R,z+R,mode==='path');", "dirtyGround(x-R,x+R,z-R,z+R,mode==='path'); digSettle(x-R,x+R,z-R,z+R);")
r("if(xa<1e9) dirtyGround(xa,xb,za,zb,!!d.path);", "if(xa<1e9){ dirtyGround(xa,xb,za,zb,!!d.path); digSettle(xa,xb,za,zb); }")
r("if(sent.length){ hcache.clear(); dirtyGround(cx-R,cx+R,cz-R,cz+R,false);", "if(sent.length){ hcache.clear(); dirtyGround(cx-R,cx+R,cz-R,cz+R,false); digSettle(cx-R,cx+R,cz-R,cz+R);")

# nothing grows on dug or packed ground; what grows round it stands on the real floor
r("""function hiddenSurface(x,z,h){
  if(!featAt(x,z)) return false;
""", """function hiddenSurface(x,z,h){
  if(!featAt(x,z)) return false;
  if(digCell(x,z)) return Math.abs(dugBy(x,z))>0.06;   // (edits116) dug or packed ground grows nothing
""")
r("const o=k*4, fx=Math.fround(x), fy=Math.fround(h-0.03), fz=Math.fround(z), fs=Math.fround(s);",
  "const o=k*4, fx=Math.fround(x), fy=Math.fround((s>0&&digCell(x,z)?floorAt(x,h+0.5,z):h)-0.03), fz=Math.fround(z), fs=Math.fround(s);")
r("const item={x,z,y:h,", "const item={x,z,y:digCell(x,z)?floorAt(x,h+0.5,z):h,")
r("""function settleObjs(c){
  for(const o of c.objs){
    if(o.ore){ if(o.alive&&featAt(o.x,o.z)&&floorAt(o.x,o.y+0.4,o.z)<o.y-0.8){ o.alive=false; o.cleared=true; writeObj(o); } continue; }
    const ny=groundAt(o.x,o.z);
    if(o.alive&&!o.cleared&&hiddenSurface(o.x,o.z,ny)){ if(o.faded) unfade(o); o.alive=false; o.cleared=true; writeObj(o); continue; }
    if(Math.abs(ny-o.y)<0.05) continue;
    if(o.alive&&(ny<o.y-0.8||ny<0.3)){ if(o.faded) unfade(o); o.alive=false; o.cleared=true; }
    o.y=ny; writeObj(o);
  }
  disposeDecor(c);
}""", """function settleObjs(c){
  for(const o of c.objs) settleObj(o);
  disposeDecor(c);
}
// (edits116) one thing settles. On dug ground it stands on the real floor. A small thing (no collider: a bush, flax,
// mushrooms, wheat, clay) whose ground was dug or packed under it is gone, as grass is, and a harvested one there does
// not grow back; a tree, rock or log moves with the ground and falls when the ground under it is 0.8 m off the land as
// made (the drop that has always felled a thing standing on ground: dug beside, a tree no longer vanishes)
function settleObj(o){
  if(o.ore){ if(o.alive&&featAt(o.x,o.z)&&floorAt(o.x,o.y+0.4,o.z)<o.y-0.8){ o.alive=false; o.cleared=true; writeObj(o); } return; }
  const dc=digCell(o.x,o.z), ny=dc?floorAt(o.x,groundAt(o.x,o.z)+0.5,o.z):groundAt(o.x,o.z), big=!!(OBJ[o.t]&&OBJ[o.t].col>0);
  if(!o.cleared&&(dc?!big:o.alive)&&hiddenSurface(o.x,o.z,ny)){ if(o.faded) unfade(o); o.alive=false; o.cleared=true; writeObj(o); return; }
  if(Math.abs(ny-o.y)<0.05) return;
  if(o.alive&&(dc&&big?Math.abs(natT(o.x,o.z)-ny)>0.8:ny<o.y-0.8)||o.alive&&ny<0.3){ if(o.faded) unfade(o); o.alive=false; o.cleared=true; }
  o.y=ny; writeObj(o);
}""")

# the faces of a hole: bare earth however shallow
r("dirt=!nat&&cy<hb-0.6&&hb-cy<DIRT_DEPTH;", "dirt=!nat&&(cy<hb-0.6||digCell(cx,cz)&&Math.abs(natT(cx,cz)-cy)>0.1)&&hb-cy<DIRT_DEPTH;")

# the aim from a pit: from your eyes when the earth is right in front of them, rising with your look
r("  camera.getWorldDirection(_rd); _rd.y-=0.12; _rd.normalize();  const hx=player.x, hy=player.y+1.65, hz=player.z; _ro.set(hx+_rd.x*0.3,hy,hz+_rd.z*0.3);",
  """  // (edits116: looking up, less of the tilt, none at the top of your look; and from your eyes when the earth is already in
  // front of them, in a pit or against a bank: the ray began inside the wall and dug level at eye height)
  camera.getWorldDirection(_rd); _rd.y-=0.12*clamp((cam.pitch+0.25)/0.25,0,1); _rd.normalize();  const hx=player.x, hy=player.y+1.65, hz=player.z; _ro.set(hx+_rd.x*0.3,hy,hz+_rd.z*0.3); if(solidAt(_ro.x,_ro.y,_ro.z)) _ro.set(hx,hy,hz);""")
