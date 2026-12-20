# edits65: the shadow picture drawn every frame at every level (the owner, 20 December: "It's literally unplayable because it's
# so choppy and so laggy ... It needs to play smooth as possible"). edits60 drew it every frame at the top level only; the levels
# below drew it every second frame (every third at the lowest), so their frames still came long, short, long, short: at the
# capital on seed 4242 a frame with the shadow took 3 ms more than one without, at every level (2 ms at the lowest). A machine
# whose frames fit the screen's 60 a second but for the shadow's frames missed every second one: 40 a second, unevenly, where
# even frames of the same average would all have fitted. The drawing-size steps watch the average and never see it. The size
# by level stays as edits46 set it: 2048 square at the top three, 1024 at the next three, 512 at the lowest.
r("""  const shFrame=(QUAL.lvl===0?0:QUAL.lvl>=6?(SHADOW_N++)%3:(SHADOW_N++)&1)===0||!running;""",
  """  const shFrame=true;   // (edits65) every frame at every level, so every frame is the same work""")
