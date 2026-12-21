# edits95: the host's people new on a friend's page, made a few a frame (the owner, 20 December: "It's literally unplayable because
# it's so choppy and so laggy ... It needs to play smooth as possible"). A friend's page is sent the host's people and animals four
# times a second (`applyMobs`), and each one new to it was made there and then (`makePuppet`: a soldier a whole jointed figure,
# about 0.7 ms) in the message's handler, between two frames: an army of 30 or a city's garrison coming within reach was made in one
# go. Now one new to the page waits in a queue with the newest the host has sent of it (`MP.pupQ`: by id, first come first made),
# and each frame makes them while the frame has time (`pupMake`, edits94's `appearOk`: up to 2 ms, at least one a frame), each then
# taken up as the message would have (`pupEntry`, the handler's own steps); one that leaves before it is made is taken off the queue,
# and the queue is emptied wherever the page's copies are (becoming the host, loading or leaving a shared world).

r("pups:new Map(),", "pups:new Map(),pupQ:new Map(),")
r("MP.pups.clear();", "MP.pups.clear(); MP.pupQ.clear();", 3)

# the handler: one that leaves comes off the queue; each entry taken up by pupEntry, a new one queued
r("  for(const [id,died] of gone){ const m=MP.pups.get(id); if(!m) continue;",
  "  for(const [id,died] of gone){ MP.pupQ.delete(id); const m=MP.pups.get(id); if(!m) continue;")
i=s.index("  for(const e of list){\n    const [id,ki,fac,x10,z10,f100,hp,bits,ex]=e, kind=MOB_KINDS[ki];\n")
j=s.index("// mirrored people and animals glide toward where the host says they are\n",i)
body=s[i:j]
def sub(t,a,b,n=1):
    assert t.count(a)==n,(t.count(a),a[:90]); return t.replace(a,b)
body=sub(body,"  for(const e of list){\n    const [id,ki,fac,x10,z10,f100,hp,bits,ex]=e, kind=MOB_KINDS[ki];\n",
  "  for(const e of list) pupEntry(e,ts,hasTs,now,false);\n"
  "}\n"
  "// (edits95) one entry of the host's message taken up: a new one waits in the queue with the newest sent of it, made by pupMake\n"
  "function pupEntry(e,ts,hasTs,now,make){\n"
  "    const [id,ki,fac,x10,z10,f100,hp,bits,ex]=e, kind=MOB_KINDS[ki];\n")
body=sub(body,"    if(!m){ m=makePuppet(id,kind,fac,x10/10,z10/10,ex); if(!m) continue; }\n",
  "    if(!m){ if(!make){ MP.pupQ.set(id,[e,ts,hasTs]); return; } m=makePuppet(id,kind,fac,x10/10,z10/10,ex); if(!m) return; }\n")
body=sub(body,"    if(player.riding===m) continue;\n","    if(player.riding===m) return;\n")
assert body.endswith("\n  }\n}\n"),body[-40:]
body=body[:-len("\n  }\n}\n")]+"\n}\n"
body+=("// (edits95) the host's people new to this page, made while the frame has time (edits94's share), first come first made\n"
       "function pupMake(){ const now=performance.now();\n"
       "  for(const [id,q] of MP.pupQ){ if(!appearOk()) return; MP.pupQ.delete(id); const t=performance.now(); pupEntry(q[0],q[1],q[2],now,true); appearMade(t); } }\n")
s=s[:i]+body+s[j:]

# each frame, on any page with some waiting
r("  if(!guest&&(APPEAR.garr||APPEAR.armies.size)) appearStep();   // (edits94)\n",
  "  if(!guest&&(APPEAR.garr||APPEAR.armies.size)) appearStep();   // (edits94)\n"
  "  if(MP.pupQ.size) pupMake();   // (edits95)\n")
