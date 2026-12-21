# edits89: a mountain path laid a slice at a time (the owner, 20 December: "It's literally unplayable because it's so choppy
# and so laggy ... It needs to play smooth as possible"). In a new world's first minutes each of the great peaks' paths was
# laid in the frame its way was found, all at once (its trail, its shelves, its summit: 6 to 10 ms on top of the road job's
# own 4; seed 4242, the frame of the first 300 with the longest game work). Now it is laid as the other roads are, a slice
# at a time in the road job's time (mtnLay, mtnLayStep), nothing else of the road job running until it is down; whatever
# reads the paths whole (a save, a town growing or founded, a page handing the world over) finishes it first.

# a mountain path carries its peak from the moment it is in the roads (a friend's game is sent it as it goes down)
r("function* addRoadGen(pts,from,mtn,hs,asIs){ const r={pts,from}; if(mtn) r.mtn=1; if(hs) r.hs=hs; roads.push(r);",
  "function* addRoadGen(pts,from,mtn,hs,asIs,pk){ const r={pts,from}; if(mtn) r.mtn=1; if(hs) r.hs=hs; if(pk) r.pk=pk; roads.push(r);")

# a mountain path's ground is cut 16 segments a slice (its shelves are wide: 64 took 1 to 4 ms). The same answers in any
# piece size, as edits73 has it: a later piece's visits all came after an earlier piece's
r("  for(let s0=0;s0<NS;s0+=64){ const s1=Math.min(NS,s0+64), B=flatBuf('B',(s1-s0)*4);",
  "  const PS=mtn?16:64;   // (edits89) a mountain path's shelves 16 segments a slice\n"
  "  for(let s0=0;s0<NS;s0+=PS){ const s1=Math.min(NS,s0+PS), B=flatBuf('B',(s1-s0)*4);")

r("const trails=new Set(), routeCache=new Map(); let roads=[], roadQueue=[], caravanQueue=[];",
  "const trails=new Set(), routeCache=new Map(); let roads=[], roadQueue=[], caravanQueue=[];\n"
  "let mtnLay=null;   // (edits89) a mountain path being laid: its laying (addRoadGen), its points and its job")
r("roadQueue=[]; relayJob=null; crownFac=null;", "roadQueue=[]; relayJob=null; mtnLay=null; crownFac=null;")

# the path laid in the road job's time; done, the road from its foot is queued and the four highest peaks get their nests,
# as when it was laid at once
r("function processRoads(budgetMs){\n  if(relayJob){ relayStep(budgetMs); return; }",
  "// (edits89) a slice of the mountain path being laid, then the next while time is left (one at the least); true once it is down\n"
  "function mtnLayStep(ms){ const L=mtnLay, t0=performance.now();\n"
  "  for(;;){ if(L.g.next().done) break; if(performance.now()-t0>=ms) return false; }\n"
  "  mtnLay=null; const pts=L.pts, job=L.job; roadQueue.push({x:pts[0][0],z:pts[0][1],foot:1});\n"
  "  // the four highest peaks hold dragon nests at the top of their paths\n"
  "  const rank=peaks.slice().sort((a,b)=>b.h-a.h).findIndex(p=>p.x===job.x&&p.z===job.z); if(rank>=0&&rank<4) placeNest(job,pts[pts.length-1]);\n"
  "  return true; }\n"
  "function processRoads(budgetMs){\n"
  "  if(mtnLay){ const t=performance.now(); if(!mtnLayStep(budgetMs)) return; budgetMs-=performance.now()-t; }   // (edits89) a mountain path being laid: nothing else until it is down\n"
  "  if(relayJob){ relayStep(budgetMs); return; }")
r("      if(pts&&pts.length>3){ addRoad(pts,null,true,mp.hs).pk=[job.x,job.z,job.h]; roadQueue.push({x:pts[0][0],z:pts[0][1],foot:1});\n"
  "        // the four highest peaks hold dragon nests at the top of their paths\n"
  "        const rank=peaks.slice().sort((a,b)=>b.h-a.h).findIndex(p=>p.x===job.x&&p.z===job.z); if(rank>=0&&rank<4) placeNest(job,pts[pts.length-1]); }\n"
  "      continue;",
  "      // (edits89) laid a slice at a time from here, in what is left of the road job's time (mtnLayStep)\n"
  "      if(pts&&pts.length>3){ mtnLay={g:addRoadGen(pts,null,true,mp.hs,undefined,[job.x,job.z,job.h]),pts,job}; if(!mtnLayStep(budgetMs-(performance.now()-t0))) return; }\n"
  "      continue;")

# whatever reads the paths whole finishes the one being laid first: a save (with the road from its foot), a town growing or
# founded (each notes the mountain shelves it reaches before it moves the ground: mtnBefore), a page handing the world over
r("function serialize(){\n  const harvested=[];",
  "function serialize(){\n  if(mtnLay) mtnLayStep(1e9);   // (edits89) a mountain path being laid is saved whole\n  const harvested=[];")
r("c.capNow=true; if(GEN>=14) mtnBefore(c);", "c.capNow=true; if(mtnLay) mtnLayStep(1e9); if(GEN>=14) mtnBefore(c);")
r("function foundTown(f,cap){\n  const kind=cap.tier>=12?'town':'village', K=cityK(kind);",
  "function foundTown(f,cap){\n  if(mtnLay) mtnLayStep(1e9);   // (edits89) the shelves of a mountain path being laid, all cut before a town is placed\n"
  "  const kind=cap.tier>=12?'town':'village', K=cityK(kind);")
r("  caravanQueue=[]; roadQueue=[];\n  sendPresence(true);",
  "  if(mtnLay) mtnLayStep(1e9);   // (edits89) a mountain path being laid, laid whole on this page before it hands the world over\n"
  "  caravanQueue=[]; roadQueue=[];\n  sendPresence(true);")
