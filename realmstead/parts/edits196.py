# The market hall made real (#175): flagstones, oak on stone, a framed roof one sees from below, a louvred lantern on its ridge; its stands are
# the market stalls of the trades the square has not (potter, weaver, chandler, pie shop; in a city a cobbler and a tailor too), so that nothing
# is sold in two places of one market.
cut("function marketHallParts(h,B,put,fc){","// a guild hall in the Flemish way: a tall timber-framed hall",rd('halls.js'))
r("  if(GEN>=8){ PK=8; put(B,box,0,0.07,0,0,w+0.04,0.12,d+0.04,h.kind==='chapel'?'#a39a8a':'#8a857b'); PK=0; } else","  if(h.kind==='markethall'){} else if(GEN>=8){ PK=8; put(B,box,0,0.07,0,0,w+0.04,0.12,d+0.04,h.kind==='chapel'?'#a39a8a':'#8a857b'); PK=0; } else")
# what stands behind the stands holds you too
r("for(const [x,z] of hallStalls(h)) out.push([x,z,0.95,0.42,undefined,1.0]); return out; }","for(const [x,z] of hallStalls(h)) out.push([x,z,0.95,0.42,undefined,1.0],[x,z+(z<0?-0.7:0.7),1.02,0.44,undefined,1.0,1]); return out; }")
# its stands among the town's stalls, last in the list, each with a trade of its own
r("  if(c.l27) net27(c);\n  riverFit(c,col);","  if(c.l27) net27(c);\n  hallStands(c); riverFit(c,col);")
r("c.stalls.forEach((s,i)=>{ s.fc=col; s.kind=STALL_KINDS[i%8]; });","c.stalls.forEach((s,i)=>{ s.fc=col; s.kind=stallKind(s,i); });")
r("s.kind=STALL_KINDS[c.stalls.indexOf(s)%8];","s.kind=stallKind(s,c.stalls.indexOf(s));")
r("if(s.work) L.push({kind:'shop',shop:STALL_KINDS[i%8],x:s.work.x","if(s.work) L.push({kind:'shop',shop:stallKind(s,i),x:s.work.x")
r("L.push({k:shopKey(s.x,s.z),kind:STALL_KINDS[i%8],x:s.x,z:s.z,y:s.y,face:s.ry,cx:s.work.x,cz:s.work.z,w:2.2,d:1.2,c,stall:true}); });","L.push({k:shopKey(s.x,s.z),kind:stallKind(s,i),x:s.x,z:s.z,y:s.y,face:s.ry,cx:s.work.x,cz:s.work.z,w:2.2,d:1.2,c,stall:true,hall:!!s.hall}); });")
r("return {P,fl,glow,cy:lv>1?4.05:3.3,cx:0,","return {P,fl,glow,cy:lv>1&&!s.hall?4.05:3.3,cx:0,")
r("if(c.stalls.length&&r<0.65){ const s=c.stalls[(Math.random()*c.stalls.length)|0];","if(c.stalls.length&&r<0.65){ const s=c.stalls[(Math.random()*c.stalls.filter(s=>!s.hall).length)|0];")
# their stores drawn with the shops' goods
r("    for(const s of g.stalls) if(s.kind) see(s,s.x,s.y+1.4,s.z,stallSet);","    g.stalls.forEach((s,i)=>{ if(s.kind) see(s,s.x,s.y+1.4,s.z,stallSet); if(s.hall) see(backOf(s,i),s.x,s.y+0.6,s.z,hallBack); });")
# where its roof reaches, for its neighbours' roofs
r("{ const X=0.538*(h.w+1.4), Z=0.575*(h.d+1.4); add(h,h.x,h.z,h.ry,h.y,{},[{x0:-X,x1:X,z0:-Z,z1:Z,lo:()=>3.9,","{ const X=h.w/2+0.68, Z=h.d/2+0.7; add(h,h.x,h.z,h.ry,h.y,{},[{x0:-X,x1:X,z0:-Z,z1:Z,lo:()=>3.7,")
r("furnWarm(true); bedsWarm(); squareWarm();","furnWarm(true); bedsWarm(); squareWarm(); hallWarm();")
