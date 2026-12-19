# edits30: benches one sits on (the owner, 19 December: "the intractability with the world"). A town's benches (round its
# square, on its greens, in its churchyard) and the bench by a home's door (edits27) were only to look at: each is a seat
# now, as an inn's benches are. A door bench seats you facing out from the home (it is turned as its home, its +z out of
# the front wall); a bench with no back, facing the side you came from (`two`: the seat's face, or the other way if you
# stand behind it), which round a square is into the square (its bench is turned with its length round the square,
# `ry` pi/2 - a, so its +z looks out of it: the face is `ry`+pi).
r("""  if(c.well) L.push({kind:'well',x:c.well.x,z:c.well.z,y:groundAt(c.well.x,c.well.z)});
  return c.stations=L;""", """  if(c.well) L.push({kind:'well',x:c.well.x,z:c.well.z,y:groundAt(c.well.x,c.well.z)});
  // (edits30) the square's benches and the benches by the doors
  for(const o of c.outsk||[]) if(o.t==='bench'||o.t==='dbench') L.push({kind:'seat',x:o.x,z:o.z,y:groundAt(o.x,o.z),face:o.t==='dbench'?o.ry:o.ry+Math.PI,two:o.t==='bench'});
  return c.stations=L;""")
r("player.sit={x:seat.x,z:seat.z,y:seat.y-0.4,face:seat.face!==undefined?seat.face:player.face,", "player.sit={x:seat.x,z:seat.z,y:seat.y-0.4,face:seat.face!==undefined?(seat.two&&Math.sin(seat.face)*(player.x-seat.x)+Math.cos(seat.face)*(player.z-seat.z)<0?seat.face+Math.PI:seat.face):player.face,")
