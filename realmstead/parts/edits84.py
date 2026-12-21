# edits84: a square's trees and stones made without a long frame (the owner, 20 December: "It's literally unplayable because
# it's so choppy and so laggy ... It needs to play smooth as possible").
#
# Each 48 m square of land has its trees, bushes and stones made the first time anything needs them (`chunkAt` -> `genObjs`):
# the far forest for its far trees (227 squares in a new world's first 300 frames standing on seed 4242, 265 in 600 frames
# walking), the realms looking for places to build (`objWantStep`: 27 and 140), the ground as the land round you is made
# (`streamChunks`), and villagers looking for where to stand at work (`workSpot`: as play began its probes pushed a point out of
# the trees round it, `pushOut` -> `objsNear` -> `chunkAt`, and made 10 unmade squares on the spot in the first four frames,
# 12 ms, one frame 16 ms). Each square was made in one go, 0.7 to 7 ms (a median of 1.35), about one a frame for the first 15 s
# and while walking, four fifths of it working out the land's heights it reads for the first time (`gridH` -> `heightAt`: the
# 27 by 27 corners of its 2 m cells and the ring round them, cached in `hcache` once worked out).
# Now a square asked for in play by the far forest, the realms or the ground ring is made only once those heights are at hand:
# `objReady(cx,cz,ms)` works out its caves' regions (one a step, as `ensureReg` would make them all at once in `featuresIn`)
# and then its heights a row of 27 at a time within ms, and makes its trees and stones (`chunkAt`, as before) only once they are
# all worked out and the frame's time is not spent; until then it answers null and the asker tries again the next frame (the far
# forest puts the square back at the head of its queue, the realms' wants keep theirs, the ground ring waits to start that
# square's ground). The heights are a cache of the land as made, so the trees and stones are the same as made at once. Behind the
# loading card and on the title (not `running`) as before, at once; so are the squares right round you (the ground ring's
# nearest nine) and every other asker (people's push out of the trees as they walk, paths).
# A villager looks for a work spot on land already made (`pushOut(e,2)` -> `objsNearKnown`: the trees and stones of squares
# made, the rest asked for in `OBJWANT` and `OBJK.miss` set), and a spot looked up with a square missing is looked up again
# 2.5 s later (it is kept 30 s otherwise), by when the realms' wants have made it.
# `tests/play/landobjs.test.mjs`.

r("const OBJWANT=new Set();\n",
  """const OBJWANT=new Set();
// (edits84) a square's trees and stones made only once the land's heights it reads (the 27 by 27 corners of its 2 m cells and the
// ring round them, cached in hcache) and its caves' regions are worked out: the regions one a step, then the heights a row at a
// time, within ms, then the making itself if the frame's time is not spent; until then null. Not in play (behind the loading card,
// on the title): at once
const HW={k:NaN,h:null,j:0,r:0};
function objReady(cx,cz,ms){
  const k=ck(cx,cz), c=chunks.get(k); if(c&&c.objs) return c;
  if(!running) return chunkAt(cx,cz);
  const t0=performance.now(), x0=cx*CHUNK, z0=cz*CHUNK;
  if(HW.k!==k||HW.h!==hcache){ HW.k=k; HW.h=hcache; HW.j=cz*CS-1; HW.r=0; }
  while(HW.r<4){ const x=HW.r&1?x0+CHUNK:x0, z=HW.r&2?z0+CHUNK:z0; if(!regLack(x,z)){ HW.r++; continue; } if(performance.now()-t0>=ms) return null; regOne(x,z); }
  const i0=cx*CS-1, i1=cx*CS+CS+1, j1=cz*CS+CS+1;
  while(HW.j<=j1){ if(performance.now()-t0>=ms) return null; const j=HW.j; for(let i=i0;i<=i1;i++) gridH(i,j); HW.j++; }
  if(performance.now()-t0>=ms) return null;
  HW.k=NaN; return chunkAt(cx,cz);
}
// (edits84) the trees and stones round a place on land already made; a square not made is asked for (OBJWANT) and OBJK.miss set
const OBJK={miss:false};
function objsNearKnown(x,z,r){
  const out=[], cx0=Math.floor((x-r)/CHUNK), cx1=Math.floor((x+r)/CHUNK), cz0=Math.floor((z-r)/CHUNK), cz1=Math.floor((z+r)/CHUNK);
  for(let cz=cz0;cz<=cz1;cz++) for(let cx=cx0;cx<=cx1;cx++){
    const k=ck(cx,cz), c=chunks.get(k); if(!c||!c.objs){ OBJWANT.add(k); OBJK.miss=true; continue; }
    for(const o of c.objs){ if(!o.alive) continue; const dx=o.x-x, dz=o.z-z; if(dx*dx+dz*dz<r*r) out.push(o); }
  }
  return out;
}
""")

# the far forest: a square whose heights are not all at hand goes back to the head of the queue
r("if(d<=LOAD_R*LOAD_R&&!running) continue; c=chunkAt(x,z); if(!c.center0)",
  "if(d<=LOAD_R*LOAD_R&&!running) continue; c=objReady(x,z,ms-(performance.now()-t0)); if(!c){ FARM.q.unshift([d,x,z]); break; } if(!c.center0)")

# the realms' wants: the square stays wanted until it is made
r("for(const k of OBJWANT){ OBJWANT.delete(k); const c=chunks.get(k); if(c&&c.objs) continue; chunkAt(Math.floor(k/65536)-32768,(k%65536)-32768); return; }",
  "for(const k of OBJWANT){ const c=chunks.get(k); if(c&&c.objs){ OBJWANT.delete(k); continue; } if(objReady(Math.floor(k/65536)-32768,(k%65536)-32768,running?jobMs(1,0.3):1e9)) OBJWANT.delete(k); return; }")

# the ground ring: a square past the nearest nine waits for its trees and stones before its ground is started
r("    const c=chunkAt(w[1],w[2]);\n    if(!c.group){",
  "    let c=chunks.get(ck(w[1],w[2])); if(!c||!c.objs){ c=budget<=1&&w[0]>2?objReady(w[1],w[2],jobMs(1.5,0.3)):chunkAt(w[1],w[2]); if(!c) break; }   // (edits84)\n    if(!c.group){")

# a villager's work spot: on land already made, looked up again soon if a square was missing
r("    for(const o of objsNear(e.x,e.z,4)){",
  "    for(const o of (withObjs===2?objsNearKnown(e.x,e.z,4):objsNear(e.x,e.z,4))){")
r("  const clear=(x,z)=>{ if(groundAt(x,z)<-0.8) return false; e.x=x; e.z=z; pushOut(e,true); return Math.hypot(e.x-x,e.z-z)<0.05; };",
  "  const clear=(x,z)=>{ if(groundAt(x,z)<-0.8) return false; e.x=x; e.z=z; pushOut(e,2); return Math.hypot(e.x-x,e.z-z)<0.05; };   // (edits84) land already made\n  OBJK.miss=false;")
r("  best.t=now; W[idx]=best; return best;",
  "  best.t=OBJK.miss?now-27500:now; W[idx]=best; return best;")
