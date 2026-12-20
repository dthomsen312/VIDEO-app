# edits56: a road laid again is laid as it was (found by the online join test, which caught a friend's copy of the host's
# road 55 points short). Laying a road joins it to the bridges near it and straightens it over the water (bridgeJoin,
# bridgeStraighten, edits19), changing its points in place, and those points are what is saved and what the host sends.
# A road laid again from a save (loadGame; a friend joining is sent the world so) or from the host's 'rd' on a friend's game
# was joined and straightened a second time, which can change it again (tests/play/roadsave.test.mjs: seed 1234, a winding
# road over water laid with 408 points came back from a save with 335). Now a road laid again from a save or from the host
# is laid as it is (asIs: no second joining or straightening).
r("""function* markTrailGen(pts,mtn,hsIn){
  if(!mtn){ bridgeJoin(pts); bridgeStraighten(pts); }""", """function* markTrailGen(pts,mtn,hsIn,asIs){
  if(!mtn&&!asIs){ bridgeJoin(pts); bridgeStraighten(pts); }""")
r("""function addRoad(pts,from,mtn,hs){ const g=addRoadGen(pts,from,mtn,hs); let x;""", """function addRoad(pts,from,mtn,hs,asIs){ const g=addRoadGen(pts,from,mtn,hs,asIs); let x;""")
r("""function* addRoadGen(pts,from,mtn,hs){ const r={pts,from}; if(mtn) r.mtn=1; if(hs) r.hs=hs; roads.push(r); yield* markTrailGen(pts,!!mtn,hs);""",
  """function* addRoadGen(pts,from,mtn,hs,asIs){ const r={pts,from}; if(mtn) r.mtn=1; if(hs) r.hs=hs; roads.push(r); yield* markTrailGen(pts,!!mtn,hs,asIs);""")
r("""  for(const r of d.roads||[]){ const rr=addRoad(pairs(r.p),r.f,r.m,r.h); if(r.k) rr.pk=r.k; }""",
  """  for(const r of d.roads||[]){ const rr=addRoad(pairs(r.p),r.f,r.m,r.h,true); if(r.k) rr.pk=r.k; }""")
r("""    else if(pts.length>1) yield* addRoadGen(pts,d.f||null);""", """    else if(pts.length>1) yield* addRoadGen(pts,d.f||null,false,undefined,true);""")
