# edits70: each slice of the road job stops when its time is up (the owner, 20 December: "It's literally unplayable because it's
# so choppy and so laggy ... It needs to play smooth as possible"). In a new world's first minutes the road job is mostly the
# search for the mountain paths' trails (trailSearch: each step of its grid reads the land's height five times), and the
# searches gave the frame back only every 30 steps up a mountain and every 32 between towns (way23Gen): about 1 ms a slice on
# average, up to 4.6 ms. The road job looks at the clock only between slices, so it ran on past the time the frame gave it
# (edits69), by 0.8 ms in half the frames and 1.8 ms in a tenth (seed 4242, walking, the drawing put at a fixed 5 ms: 2.6 ms a
# frame given 1.6). Now, while the road job steps a search (`JOB.stop`, the moment its time is up, set by processRoads around
# each search and cleared after), a search gives the frame back at the first fourth step past that moment as well as every 30
# or 32; for everyone else stepping the same searches (an army's way, an envoy's road, a friend's page laying a host's road)
# they give it back every 30 or 32 steps as before. The searches find the same ways: only where they pause changes.

r("const JOB={t0:0,te:0,end:0,after:6,tgt:14,floor:2}", "const JOB={t0:0,te:0,end:0,after:6,tgt:14,floor:2,stop:0}")
r("const search=(job,mk)=>{ if(!job.gen) job.gen=mk(); for(;;){ const r=job.gen.next(); if(r.done){ job.gen=null; return r.value; } if(performance.now()-t0>budgetMs) return PENDING; } };",
  "const search=(job,mk)=>{ if(!job.gen) job.gen=mk(); JOB.stop=t0+budgetMs; try{ for(;;){ const r=job.gen.next(); if(r.done){ job.gen=null; return r.value; } if(performance.now()-t0>budgetMs) return PENDING; } } finally{ JOB.stop=0; } };   // (edits70) the searches pause when the time is up")
r("if(++n%30===0) yield null;", "if(++n%30===0||JOB.stop&&(n&3)===0&&performance.now()>=JOB.stop) yield null;")
r("if((it&31)===0) yield;", "if((it&31)===0||JOB.stop&&(it&3)===0&&performance.now()>=JOB.stop) yield;")
