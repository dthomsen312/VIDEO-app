# edits69: the background work of a frame fits in what the frame has left (the owner, 20 December: "It's literally unplayable
# because it's so choppy and so laggy ... It needs to play smooth as possible"). The jobs that build the world in play each took
# their own few ms every frame, whatever the frame had already spent: the ground (5 ms, 8 within two squares, 12 right round
# you), the grass (3), the roads (4), the realms' walls (3), a town's growth (6), its keep (3), an envoy's road (2), a host's road
# on a friend's page (3), the signposts (2), the caravans (3), the round map (2), the big map's tiles (1.2), the far land (1.5),
# the far forest (1.2). In a new world's first minute they stacked: drawing replaced by a fixed 5 ms (seed 4242, walking), half
# the frames missed a 60 Hz screen (p50 16.5 ms, p90 21.5, p99 32.5; the roads alone 4.6 ms a frame). Now each takes at most
# what is left of the frame (JOB.tgt, 14 ms, less the time spent so far and the frame's drawing and the rest after the jobs,
# JOB.after, an average), and never more than before (jobMs(nominal, least)). A frame already full gives the jobs 2 ms between
# them (JOB.end, set at the first job's call), first come first served in the frame's order (the far forest, then the ground);
# after that only the ground (1.5 ms; 3 within two squares; right round you its 12 ms), the grass, the roads, a host's road on a
# friend's page (0.5), the round map, the far land and the far forest (0.3) still take a least share, and the rest wait for a
# frame with time (0: not run). Behind the loading card, on the title and in the tests' undrawn frames, as before.
# The same walk now: p50 14.3 ms, p90 16.5, p99 23.6; 102 of 1200 frames over 16.7 ms (488 to 564 before). The roads are laid
# more slowly while the frames are full (16 in those 1200 frames, 34 before): a new world's road network comes in over twice
# the time, walking on a machine like this one.

# the frame's start, and what comes after the jobs (drawing and the rest), measured
r("const FRAME_MS={}; let rt0=0;",
  "const JOB={t0:0,te:0,end:0,after:6,tgt:14,floor:2};   // (edits69) a frame's start, when its jobs ended, their end time, the average time after them, its aim\n"
  "function jobMs(nom,min){ if(!running||window.__noDraw) return nom; const now=performance.now(); if(!JOB.end) JOB.end=Math.max(JOB.t0+JOB.tgt-JOB.after,now+JOB.floor);\n"
  "  const left=JOB.end-now; return left>=nom?nom:left>min?left:min; }\n"
  "const FRAME_MS={}; let rt0=0;")
r("function frame(now){ const _fm0=performance.now();", "function frame(now){ const _fm0=performance.now(); JOB.t0=_fm0; JOB.te=0; JOB.end=0;")
r("  render(dt);\n  }catch(e){ if(FAULTS++<5) console.error(e); }",
  "  render(dt); if(JOB.te) JOB.after=JOB.after*0.9+Math.min(40,performance.now()-JOB.te)*0.1;\n  }catch(e){ if(FAULTS++<5) console.error(e); }")
r("if(player){ discTick(dt); stepMap(minimap,10,2); mapPrewarm(); } rtMark('maps');",
  "if(player){ discTick(dt); stepMap(minimap,10,jobMs(2,0.3)); mapPrewarm(); } rtMark('maps'); JOB.te=performance.now();")

# each job takes what is left of the frame, never more than before; 0: it waits for a frame with time
r("const w=mapWant(MAP_SCALES[zi],BIGMAP.follow?player.x:BIGMAP.vx,BIGMAP.follow?player.z:BIGMAP.vz,Sz); if(w.length){ stepTiles(1.2,w); return; } }",
  "const w=mapWant(MAP_SCALES[zi],BIGMAP.follow?player.x:BIGMAP.vx,BIGMAP.follow?player.z:BIGMAP.vz,Sz); if(w.length){ const L=jobMs(1.2,0); if(L>0) stepTiles(L,w); return; } }")
r("if(wallJob){ const J=wallJob; if(wallRun(J,running?3:12))", "if(wallJob){ const J=wallJob, L=running?jobMs(3,0):12; if(L>0&&wallRun(J,L))")
r("rtMark('walls'); growStep(6);", "rtMark('walls'); { const L=jobMs(6,0); if(L>0) growStep(L); }")
r("const t0=performance.now(); for(;;){ if(G.next().done){ if(towerJobs.get(t)===G) towerJobs.delete(t); break; } if(performance.now()-t0>3) break; }",
  "const t0=performance.now(), lim=jobMs(3,0); if(lim<=0) break; for(;;){ if(G.next().done){ if(towerJobs.get(t)===G) towerJobs.delete(t); break; } if(performance.now()-t0>lim) break; }")
r("function envoyTick(){ const J=envoyJobs[0]; if(!J) return; const t0=performance.now();\n  for(;;){ const r=J.G.next(); if(r.done){ envoyJobs.shift(); J.go(r.value); return; } if(performance.now()-t0>2) return; } }",
  "function envoyTick(){ const J=envoyJobs[0]; if(!J) return; const t0=performance.now(), lim=jobMs(2,0); if(lim<=0) return;\n  for(;;){ const r=J.G.next(); if(r.done){ envoyJobs.shift(); J.go(r.value); return; } if(performance.now()-t0>lim) return; } }")
r("const t0=performance.now(); for(;;){ if(MP.rdJob.next().done){ MP.rdJob=null; return; } if(performance.now()-t0>3) return; } }",
  "const t0=performance.now(), lim=jobMs(3,0.5); for(;;){ if(MP.rdJob.next().done){ MP.rdJob=null; return; } if(performance.now()-t0>lim) return; } }")
r("if(signJob){ const t0=performance.now(); for(;;){ if(signJob.next().done){ signJob=null; break; } if(performance.now()-t0>2) break; } return; }",
  "if(signJob){ const t0=performance.now(), lim=jobMs(2,0); if(lim<=0) return; for(;;){ if(signJob.next().done){ signJob=null; break; } if(performance.now()-t0>lim) break; } return; }")
r("processRoads(running?4:12); processCaravans(3);", "processRoads(running?jobMs(4,0.5):12); { const L=jobMs(3,0); if(L>0) processCaravans(L); }")
r("const ms=d2<=2?12:d2<=8?8:5, t0=performance.now();", "const ms=d2<=2?12:d2<=8?jobMs(8,3):jobMs(5,1.5), t0=performance.now();")
r("else { const t0=performance.now(); CHW.dran=budget<=1; for(;;){ if(dJob.g.next().done){ dJob=null; PROF.decorJobs=(PROF.decorJobs||0)+1; break; } if(performance.now()-t0>3) break; }",
  "else { const t0=performance.now(), lim=jobMs(3,0.5); CHW.dran=budget<=1; for(;;){ if(dJob.g.next().done){ dJob=null; PROF.decorJobs=(PROF.decorJobs||0)+1; break; } if(performance.now()-t0>lim) break; }")
r("farLandStep(FARL.mesh?1.5:6);", "farLandStep(FARL.mesh?jobMs(1.5,0.3):6);")
r("farForest(focusX,focusZ,running?1.2:3);", "farForest(focusX,focusZ,running?jobMs(1.2,0.3):3);")
