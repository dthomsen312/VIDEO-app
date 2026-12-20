# edits73: a road laid a slice at a time all the way (the owner, 20 December: "It's literally unplayable because it's so choppy and
# so laggy ... It needs to play smooth as possible"). Once a road's way is found it is laid in slices (edits49), but two of them
# were still long in a new world's first minutes (seed 4242 after edits72):
# - the first: where the road crosses water was found three times over the whole road, each a reading of the land's height every
#   metre (bridgeSpans, by bridgeJoin, again by bridgeStraighten, again for the road's own spans: 2,000 to 4,000 readings), 8 to
#   19 ms;
# - its ground levelled in one (flattenRoad: the land's height at each of its points, then its cells 64 segments at a time), 7 to
#   14 ms.
# Now the water is found a slice at a time (`bridgeSpansGen`: every 300 readings the frame is given back), and once for a line
# that does not move: bridgeJoin hands the spans of the line it leaves to bridgeStraighten, which hands its own to the road
# (`bridgeJoinGen`, `bridgeStraightenGen`: the spans found for a line are the spans of that line). The ground is levelled 64
# segments a slice (`flattenRoadGen`; its heights 128 points a slice): each piece of 64 works in its own arrays and gives the same
# answers in its turn, as it did. The same road, its bridges and its ground as before; bridgeSpans, bridgeJoin, bridgeStraighten
# and flattenRoad do all at once as before, for the rest.

# the water a road crosses, found a slice at a time
r("function bridgeSpans(pts,mtn){",
  "function bridgeSpans(pts,mtn){ const G=bridgeSpansGen(pts,mtn); let r=G.next(); while(!r.done) r=G.next(); return r.value; }\n"
  "function* bridgeSpansGen(pts,mtn){   // (edits73) a slice at a time: the frame given back every 300 readings of the land")
r("  const runs=[]; let cur=null;\n  for(let k=0;k<N-1;k++){ const ax=pts[k][0], az=pts[k][1], bx=pts[k+1][0], bz=pts[k+1][1], n=Math.max(1,Math.ceil(len[k]));",
  "  const runs=[]; let cur=null, hn=0;\n  for(let k=0;k<N-1;k++){ const ax=pts[k][0], az=pts[k][1], bx=pts[k+1][0], bz=pts[k+1][1], n=Math.max(1,Math.ceil(len[k]));")
r("      else if(cur){ runs.push(cur); cur=null; } } }",
  "      else if(cur){ runs.push(cur); cur=null; } } if((hn+=n)>=300){ hn=0; yield; } }")

# joining the bridges near it: a slice at a time, and the spans of the line it leaves handed on (undefined: not known)
r("function bridgeJoin(pts){\n  if(GEN<26||!BRIDGES.length||pts.length<2) return;\n  for(let guard=0;guard<4;guard++){ const BS=bridgeSpans(pts,false); if(!BS) return; let moved=false;",
  "function bridgeJoin(pts){ const G=bridgeJoinGen(pts); while(!G.next().done); }\n"
  "function* bridgeJoinGen(pts){   // (edits73) a slice at a time; returns the spans of the line it leaves when it has them, else undefined\n"
  "  if(GEN<26||!BRIDGES.length||pts.length<2) return undefined;\n  for(let guard=0;guard<4;guard++){ const BS=yield* bridgeSpansGen(pts,false); if(!BS) return BS; let moved=false;")
r("      pts.splice(0,pts.length,...np); moved=true; break; }\n    if(!moved) return; }\n}",
  "      pts.splice(0,pts.length,...np); moved=true; break; }\n    if(!moved) return BS; }\n  return undefined;\n}")

# straightening its line over the water: the same, starting from the spans handed to it
r("function bridgeStraighten(pts){\n  if(GEN<26||pts.length<2) return;\n  for(let guard=0;guard<6;guard++){ const BS=bridgeSpans(pts,false); if(!BS||BS.none) return; let moved=false;",
  "function bridgeStraighten(pts){ const G=bridgeStraightenGen(pts); while(!G.next().done); }\n"
  "function* bridgeStraightenGen(pts,BS0){   // (edits73) a slice at a time, from BS0 (the spans of pts as it is) when given; returns the spans of its line, or undefined\n"
  "  if(GEN<26||pts.length<2) return undefined;\n  for(let guard=0;guard<6;guard++){ let BS; if(guard===0&&BS0!==undefined) BS=BS0; else BS=yield* bridgeSpansGen(pts,false); if(!BS||BS.none) return BS; let moved=false;")
r("P2(FB[0],FB[1]),...after); moved=true; break; }\n    if(!moved) return; }\n}",
  "P2(FB[0],FB[1]),...after); moved=true; break; }\n    if(!moved) return BS; }\n  return undefined;\n}")

# laying it: the water found once, and the ground levelled a slice at a time
r("  if(!mtn&&!asIs){ bridgeJoin(pts); bridgeStraighten(pts); }\n  const touched=new Set(), HW=mtn?MTN_HW:ROAD_HW, BS=mtn?null:bridgeSpans(pts,false);",
  "  let BS0; if(!mtn&&!asIs){ BS0=yield* bridgeJoinGen(pts); BS0=yield* bridgeStraightenGen(pts,BS0); }   // (edits73) a slice at a time, and the spans found once\n"
  "  const touched=new Set(), HW=mtn?MTN_HW:ROAD_HW; let BS=null; if(!mtn){ if(BS0!==undefined) BS=BS0; else BS=yield* bridgeSpansGen(pts,false); }")
r("  flattenRoad(pts,touched,mtn,hsIn,undefined,BS);",
  "  yield* flattenRoadGen(pts,touched,mtn,hsIn,undefined,BS);   // (edits73) 64 segments a slice")
r("function flattenRoad(pts,touched,mtn,hsIn,force,BSin){",
  "function flattenRoad(...a){ const G=flattenRoadGen(...a); while(!G.next().done); }\n"
  "function* flattenRoadGen(pts,touched,mtn,hsIn,force,BSin){   // (edits73) a slice at a time: its heights 128 points a slice, its cells 64 segments a slice")
r("  const raw=pts.map(p=>mtn?heightAt(p[0],p[1]):groundAt(p[0],p[1])), BS=BSin!==undefined?BSin:bridgeSpans(pts,mtn), NB=mtn?null:bridgesBy(pts);",
  "  const raw=new Array(pts.length); for(let k=0;k<pts.length;k++){ raw[k]=mtn?heightAt(pts[k][0],pts[k][1]):groundAt(pts[k][0],pts[k][1]); if((k&127)===127) yield; }\n"
  "  let BS=BSin; if(BS===undefined) BS=yield* bridgeSpansGen(pts,mtn); yield; const NB=mtn?null:bridgesBy(pts); yield;")
r("  if(BS&&!BS.none&&!(hsIn&&hsIn.length===pts.length)) hs=bridgeHs(pts,raw,BS,W);\n",
  "  yield; if(BS&&!BS.none&&!(hsIn&&hsIn.length===pts.length)){ hs=bridgeHs(pts,raw,BS,W); yield; }   // (edits73) each in a slice of its own\n")
r("    if(tf){ const L=[]; for(let s=0;s<NTF;s++) if(tf[s]>=0) L.push(s); L.sort((a,b)=>tf[a]-tf[b]); for(const s of L) touched.add(ck(CX0+Math.floor(s/NCZ),CZ0+s%NCZ)); }\n  }",
  "    if(tf){ const L=[]; for(let s=0;s<NTF;s++) if(tf[s]>=0) L.push(s); L.sort((a,b)=>tf[a]-tf[b]); for(const s of L) touched.add(ck(CX0+Math.floor(s/NCZ),CZ0+s%NCZ)); }\n"
  "    yield;   // (edits73) the next 64 segments in a slice of their own (each piece works in its own arrays)\n  }")
