# edits60: the shadow picture the same work every frame at the top quality (the owner, 20 December: "It's literally unplayable
# because it's so choppy and so laggy"). It was 4096 texels square, drawn afresh every second frame: the frames that drew it took
# about twice the graphics card's time of the frames between (software graphics, a 160 by 90 picture, each frame waited for:
# 479-521 ms against 242-244), so frames came long, short, long, short, a judder even where the frames a second look fine, and
# the drawing-size steps, which watch the average, never stepped in. At the top level it is 2048 square, drawn every frame: every
# frame the same, less work on average (the 2048 picture took about a third of the 4096's), and each shadow moves every frame.
# The lower levels keep their pictures, drawn every second frame (every third at the lowest) as before (tests/play/shadow.test.mjs).
r("""sun.castShadow=true; sun.shadow.mapSize.set(4096,4096);""", """sun.castShadow=true; sun.shadow.mapSize.set(2048,2048);""")
r("""const QUAL={ema:16,lvl:0,steps:[[1,4096],""", """const QUAL={ema:16,lvl:0,steps:[[1,2048],""")
r("""  const shFrame=(QUAL.lvl>=6?(SHADOW_N++)%3:(SHADOW_N++)&1)===0||!running;""",
  """  const shFrame=(QUAL.lvl===0?0:QUAL.lvl>=6?(SHADOW_N++)%3:(SHADOW_N++)&1)===0||!running;""")
