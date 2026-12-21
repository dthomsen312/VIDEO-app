# edits86: instanced drawings sent for the copies they draw (the owner, 20 December: "It's literally unplayable because it's so
# choppy and so laggy ... It needs to play smooth as possible"). An instanced drawing keeps room for more copies than it draws, and
# each frame its copies were sent to the graphics card whole, room and all (three.js sends a buffer whole unless told a part): the
# realm flags (room for 3,000, 9 drawn at the start of seed 4242: 223 KB a frame), the far glimpses of people (five drawings with
# room for 1,200 each, 89 KB each a frame in a town), the soft patches under people, the people's gear, the birds; the undergrowth
# and the blocks each time they change. Now each sends the copies it draws (imSend: three.js's updateRange, from the first copy to
# the last drawn), none when it draws none: a part of no length would send the whole buffer.

r("function renderBlocks(){",
  """// (edits86) an instanced drawing's copies sent to the graphics card from the first to the n-th, not its whole room; none for none
// (three.js sends a range of no length as the whole buffer). Its copies are written from the first, so those drawn are all sent.
function imSend(a,n){ if(n>0){ const R=a.updateRange; R.offset=0; R.count=Math.min(n*a.itemSize,a.array.length); a.needsUpdate=true; } }
function renderBlocks(){""")
r("m.count=L.length; m.visible=L.length>0; m.instanceMatrix.needsUpdate=true; if(m.instanceColor) m.instanceColor.needsUpdate=true;",
  "m.count=L.length; m.visible=L.length>0; imSend(m.instanceMatrix,L.length); if(m.instanceColor) imSend(m.instanceColor,L.length);")
r("m.count=o; m.visible=o>0; m.instanceMatrix.needsUpdate=true; m.instanceColor.needsUpdate=true;",
  "m.count=o; m.visible=o>0; imSend(m.instanceMatrix,o); imSend(m.instanceColor,o);")
r("flagIM.count=n; flagIM.instanceMatrix.needsUpdate=true; if(flagIM.instanceColor) flagIM.instanceColor.needsUpdate=true;",
  "flagIM.count=n; imSend(flagIM.instanceMatrix,n); if(flagIM.instanceColor) imSend(flagIM.instanceColor,n);")
# (the lamp pools, the patches under a town's stalls and posts, and under the furniture of the home you are in)
r("M.count=n; M.instanceMatrix.needsUpdate=true;", "M.count=n; imSend(M.instanceMatrix,n);", 3)
r("I.visible=e.pic; I.instanceMatrix.needsUpdate=true; if(e.k==='col') I.instanceColor.needsUpdate=true;",
  "I.visible=e.pic; imSend(I.instanceMatrix,e.n); if(e.k==='col') imSend(I.instanceColor,e.n);")
r("if(n){ B.instanceMatrix.needsUpdate=true; W.instanceMatrix.needsUpdate=true; }",
  "if(n){ imSend(B.instanceMatrix,n); imSend(W.instanceMatrix,2*n); }")
r("for(let k=0;k<2;k++){ BLOBS[k].count=n[k]; BLOBS[k].instanceMatrix.needsUpdate=true; }",
  "for(let k=0;k<2;k++){ BLOBS[k].count=n[k]; imSend(BLOBS[k].instanceMatrix,n[k]); }")
r("for(const im of folkIM){ im.count=n; im.visible=n>0; im.instanceMatrix.needsUpdate=true; im.instanceColor.needsUpdate=true; }",
  "for(const im of folkIM){ im.count=n; im.visible=n>0; imSend(im.instanceMatrix,n); imSend(im.instanceColor,n); }")
