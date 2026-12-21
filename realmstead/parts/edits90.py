# edits90: a road goes into the roads with its line final (found with edits89). A friend's game is sent each road the host
# lays as it appears in the roads ('rd', looked for once a second), once; since edits73 a road's line was joined to the
# bridges near it and straightened over the water over several slices after it was in the roads, so a road sent in between
# went to the friend as its line was before (seed 4242: 6 of a new world's first 36 roads moved so, one across frames). Now
# the line is made final first (bridgeJoinGen, bridgeStraightenGen, as before and in the same order), then the road goes into
# the roads and its trail and ground are laid (markTrailGen takes the spans found, `pre`). A save meanwhile holds the road's
# job alone, so it is searched for and laid again after a load, nothing of it half laid.
r("if(pk) r.pk=pk; roads.push(r); yield* markTrailGen(pts,!!mtn,hs,asIs);",
  "if(pk) r.pk=pk;\n"
  "  let pre=null; if(!mtn&&!asIs){ let BS=yield* bridgeJoinGen(pts); BS=yield* bridgeStraightenGen(pts,BS); pre={BS}; }   // (edits90) its line final before it is in the roads (a friend is sent each road as it appears there)\n"
  "  roads.push(r); yield* markTrailGen(pts,!!mtn,hs,asIs,pre);")
r("function* markTrailGen(pts,mtn,hsIn,asIs){\n  let BS0; if(!mtn&&!asIs){ BS0=yield* bridgeJoinGen(pts); BS0=yield* bridgeStraightenGen(pts,BS0); }",
  "function* markTrailGen(pts,mtn,hsIn,asIs,pre){\n  let BS0; if(pre) BS0=pre.BS; else if(!mtn&&!asIs){ BS0=yield* bridgeJoinGen(pts); BS0=yield* bridgeStraightenGen(pts,BS0); }   // (edits90: pre, the spans addRoadGen found)")
