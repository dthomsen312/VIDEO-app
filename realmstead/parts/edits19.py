# edits19: bridges where the roads cross water (the owner, 19 December: "add little wooden and cobblestone bridges over
# waterways where there's a path that intersects through the water"). World version 26 only (not yet played by
# anyone: version 26 is new with these changes), see parts/bridges26.js.
r('''function markTrail(pts,mtn,hsIn){
  const touched=new Set(), HW=mtn?MTN_HW:ROAD_HW;''', rd('bridges26.js')+'''
function markTrail(pts,mtn,hsIn){
  if(!mtn){ bridgeJoin(pts); bridgeStraighten(pts); }
  const touched=new Set(), HW=mtn?MTN_HW:ROAD_HW, BS=mtn?null:bridgeSpans(pts,false);''')
# no road painted over the water a bridge crosses
r('''      const x=lerp(ax,bx,s/n), z=lerp(az,bz,s/n), i0=Math.round(x/CELL), j0=Math.round(z/CELL);''',
  '''      if(BS&&bsIn(BS,BS.cum[k]+L*s/n)) continue;
      const x=lerp(ax,bx,s/n), z=lerp(az,bz,s/n), i0=Math.round(x/CELL), j0=Math.round(z/CELL);''')
r('''  flattenRoad(pts,touched,mtn,hsIn);''','''  flattenRoad(pts,touched,mtn,hsIn,undefined,BS);
  if(BS&&!BS.none) bridgesMake(pts,BS);''')
# the road's ground is not laid under a bridge, nor in the water beside it, and its level is eased over dry land only
r('''function flattenRoad(pts,touched,mtn,hsIn,force){''','''function flattenRoad(pts,touched,mtn,hsIn,force,BSin){''')
r('''  const raw=pts.map(p=>mtn?heightAt(p[0],p[1]):groundAt(p[0],p[1]));''','''  const raw=pts.map(p=>mtn?heightAt(p[0],p[1]):groundAt(p[0],p[1])), BS=BSin!==undefined?BSin:bridgeSpans(pts,mtn), NB=mtn?null:bridgesBy(pts);''')
r('''  const hs=hsIn&&hsIn.length===pts.length?hsIn:raw.map(''','''  let hs=hsIn&&hsIn.length===pts.length?hsIn:raw.map(''')
r('''  // (cell by cell, with the same answers as segment by segment.''','''  if(BS&&!BS.none&&!(hsIn&&hsIn.length===pts.length)) hs=bridgeHs(pts,raw,BS,W);
  // (cell by cell, with the same answers as segment by segment.''')
r('''      for(let p=cnt[c];p<cnt[c+1];p++){ const v=ord[p], d=vd[v];''','''      for(let p=cnt[c];p<cnt[c+1];p++){ const v=ord[p], d=vd[v]; if((BS&&!BS.none&&bsSkip(BS,vk[v],vt[v],x,z))||(NB&&bridgeWater(NB,x,z))) continue;''')
# a deck that slopes (a bridge's ramp) is stood on at its height there
r('''if(Math.abs(dx*c-dz*s)<=r.hx&&Math.abs(dx*s+dz*c)<=r.hz) return r.y0; }''',
  '''const lx=dx*c-dz*s; if(Math.abs(lx)<=r.hx&&Math.abs(dx*s+dz*c)<=r.hz) return r.y1===r.y0||r.y1===undefined?r.y0:r.y0+(r.y1-r.y0)*clamp((lx+r.hx)/(2*r.hx),0,1); }''')
# the bridges' decks and rails are filed with the towns' stairs and the walls
r('''for(const c of CITIES) for(const r of (c.ramps||[])){ r._town=c; gridAdd(rampGrid,r,r.hx+1); }''',
  '''for(const c of CITIES) for(const r of (c.ramps||[])){ r._town=c; gridAdd(rampGrid,r,r.hx+1); }
  for(const b of BRIDGES) for(const r of b.ramps) gridAdd(rampGrid,r,r.hx+1);''')
r('''const segs=[], tall=[], posts=[], flags=[], steps=[], rails=[], stones=[];''','''const segs=[], tall=[], posts=[], flags=[], steps=[], rails=[], stones=[];
  for(const b of BRIDGES) for(const w of b.cols){ const k=(Math.floor(w.x/WG)+5000)*10007+(Math.floor(w.z/WG)+5000); let L=wallGrid.get(k); if(!L){ L=[]; wallGrid.set(k,L); } L.push(w); }''')
r('''roads=[]; trails.clear(); roadQueue=[];''','''bridgesClear(); roads=[]; trails.clear(); roadQueue=[];''')
r('''  if(!c||!c.v23) return; const R=c.R+6,''','''  if(!c||!c.v23) return; bridgesCut(c); const R=c.R+6,''')
r('''caves23Tick(dt);''','''caves23Tick(dt); bridgesTick(dt);''')
# the bots' roads test measures a road where it is walked: on a bridge, its deck
r('''    let cliffs=0, where=null;''','''    if(BRIDGES.length) rebuildWalls();
    let cliffs=0, where=null;''')
r('''const dh=Math.abs(groundAt(bx,bz)-groundAt(ax,az)), d=Math.hypot(bx-ax,bz-az)||1;''','''const wy=(x,z)=>Math.max(groundAt(x,z),deckAt(x,z)), dh=Math.abs(wy(bx,bz)-wy(ax,az)), d=Math.hypot(bx-ax,bz-az)||1;''')
r('''window.realmstead={waterMix,''','''window.realmstead={get bridges(){return BRIDGES;},waterMix,''')
