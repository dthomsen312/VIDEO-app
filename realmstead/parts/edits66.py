# edits66: the drawing-size steps watch the frames the screen misses, not only the average (the owner, 20 December: "It's
# literally unplayable because it's so choppy and so laggy ... It needs to play smooth as possible"). A screen shows a picture 60
# times a second; a frame not ready in time is shown a sixtieth late and the one before it twice: a stutter. QUAL stepped down only
# when the average frame came over 22 ms (under about 45 a second), and frames on such a screen come at 16.7 ms or 33.3: a machine
# missing one frame in four came at 21 ms on average, stuttered 15 times a second and was left so, the level remembered for its next
# visit. Now QUAL also keeps the share of frames over 22 ms (`QUAL.mr`: of about the last 120 frames, each level its own count from
# when it is taken up), and over 5% for 2 s is slow, as an average over 22 ms is; it climbs only where under 1% are missed. A step
# down stays if the average came down by a tenth, as before, or if it missed under half the share of frames it missed before
# (counted over its four-second trial, `QUAL.tn`, `QUAL.tm`): frames missed for the game's own work, which a smaller picture does not
# shorten, take the step back, as they always did.
r("""const QUAL={ema:16,lvl:0,""", """const QUAL={mr:0,mrWas:0,tn:0,tm:0,ema:16,lvl:0,""")
r("""function applyQuality(){
  const [k,sm]=QUAL.steps[QUAL.lvl];""", """function applyQuality(){
  QUAL.mr=0;   // (edits66) each level counts its own missed frames
  const [k,sm]=QUAL.steps[QUAL.lvl];""")
r("""  QUAL.ema=lerp(QUAL.ema,m,long?0.25:0.05); QUAL.clock+=dt; if(QUAL.block>0) QUAL.block-=dt;""",
  """  QUAL.ema=lerp(QUAL.ema,m,long?0.25:0.05); QUAL.clock+=dt; if(QUAL.block>0) QUAL.block-=dt;
  const miss=ms>22; QUAL.mr+=((miss?1:0)-QUAL.mr)/120; QUAL.tn++; if(miss) QUAL.tm++;   // (edits66) frames the screen showed late""")
r("""  QUAL.slow=QUAL.ema>22?QUAL.slow+dt:0; QUAL.easy=QUAL.ema<18?QUAL.easy+dt:0;""",
  """  QUAL.slow=QUAL.ema>22||QUAL.mr>0.05?QUAL.slow+dt:0; QUAL.easy=QUAL.ema<18&&QUAL.mr<0.01?QUAL.easy+dt:0;""")
r("""    if(QUAL.ema>QUAL.was*0.9){ QUAL.lvl-=QUAL.jump;""",
  """    if(QUAL.ema>QUAL.was*0.9&&QUAL.tm>Math.max(1,QUAL.tn*QUAL.mrWas*0.5)){ QUAL.lvl-=QUAL.jump;""")
r("""    QUAL.was=QUAL.ema; QUAL.chk=1; QUAL.downAt=QUAL.clock;""",
  """    QUAL.was=QUAL.ema; QUAL.mrWas=QUAL.mr; QUAL.tn=QUAL.tm=0; QUAL.chk=1; QUAL.downAt=QUAL.clock;""")
