# edits49: a road laid in play without a stall (the owner, 20 December: "It's literally unplayable because it's so choppy and
# so laggy"). In a new world's first minutes the realms lay their roads while one plays, a slice of a few ms a frame; but
# once a road's way was found, laying it was one step of 18 to 25 ms (seed 4242, every few seconds): its trail marked cell by
# cell, its ground levelled, its bridges made and the land along it opened again. From the road job each is a slice of its
# own now (markTrailGen, addRoadGen; the trail 40 stretches a slice, the land a square a slice); markTrail and addRoad run
# them through at once, as before, for loading a world and the rest.
r("""function addRoad(pts,from,mtn,hs){ const r={pts,from}; if(mtn) r.mtn=1; if(hs) r.hs=hs; roads.push(r); markTrail(pts,!!mtn,hs); routeCache.clear(); if(!mtn&&!smoothFull&&!net.guest()) roadsDirty(null,pts); return r; }""",
  """function addRoad(pts,from,mtn,hs){ const g=addRoadGen(pts,from,mtn,hs); let x; while(!(x=g.next()).done); return x.value; }
function* addRoadGen(pts,from,mtn,hs){ const r={pts,from}; if(mtn) r.mtn=1; if(hs) r.hs=hs; roads.push(r); yield* markTrailGen(pts,!!mtn,hs); routeCache.clear(); if(!mtn&&!smoothFull&&!net.guest()) roadsDirty(null,pts); return r; }""")
r("""  for(const P of lay){ const r=addRoad(P,A?[A.x,A.z]:[job.x,job.z]); if(job.b!==undefined) r.hw=1; }""",
  """  for(const P of lay){ const r=yield* addRoadGen(P,A?[A.x,A.z]:[job.x,job.z]); if(job.b!==undefined) r.hw=1; yield; }""")
cut("""function markTrail(pts,mtn,hsIn){""", """// level the ground along a road:""", """function markTrail(pts,mtn,hsIn){ const g=markTrailGen(pts,mtn,hsIn); while(!g.next().done); }
function* markTrailGen(pts,mtn,hsIn){
  if(!mtn){ bridgeJoin(pts); bridgeStraighten(pts); }
  const touched=new Set(), HW=mtn?MTN_HW:ROAD_HW, BS=mtn?null:bridgeSpans(pts,false);
  yield;
  for(let k=0;k<pts.length-1;k++){
    const [ax,az]=pts[k], [bx,bz]=pts[k+1], L=Math.hypot(bx-ax,bz-az), n=Math.max(1,Math.ceil(L));
    for(let s=0;s<=n;s++){
      if(BS&&bsIn(BS,BS.cum[k]+L*s/n)) continue;
      const x=lerp(ax,bx,s/n), z=lerp(az,bz,s/n), i0=Math.round(x/CELL), j0=Math.round(z/CELL);
      for(let di=-2;di<=2;di++) for(let dj=-2;dj<=2;dj++){ const i=i0+di, j=j0+dj; if(Math.hypot(i*CELL-x,j*CELL-z)<HW+0.2){ trails.add(gk(i,j)); touched.add(ck(Math.floor(i*CELL/CHUNK),Math.floor(j*CELL/CHUNK))); } }
    }
    if(k%40===39) yield;
  }
  yield;
  flattenRoad(pts,touched,mtn,hsIn,undefined,BS);
  yield;
  if(BS&&!BS.none){ bridgesMake(pts,BS); yield; }
  for(const k of touched){
    const c=chunks.get(k); if(!c) continue;
    c.colorKey=''; c.terrainDirty=true;
    if(c.objs) for(const o of c.objs) if(!o.cleared&&!o.ore&&onRoad(o.x,o.z,o.t===BOULDER?2.2:isWoody(o.t)?1.6:0.9)){ if(o.faded) unfade(o); o.alive=false; o.cleared=true; writeObj(o); }
    disposeDecor(c);
    yield;
  }
  wallsFor=-1;
}
""")
