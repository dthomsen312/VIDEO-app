# edits51: people out of sight are not posed every frame (the owner, 20 December: "It's literally unplayable because it's so
# choppy and so laggy"). Every jointed figure was posed every frame (animRig: about 3 ms a frame round a town on seed 4242,
# 300 people), though past 34 m from the camera a person is drawn as a far glimpse (farFolk, earlier in the frame, hides
# the figure) and farther still not at all. Now only a figure that is drawn is posed; what a pose carries from frame to frame
# (the stride's strength, the swim's share, the head's nod) eases on meanwhile (rigEase), so one coming into sight is posed
# in its first frame there as it would have been all along. An artist-made figure is posed always, as before.
r("""    if(R.legL){
      animRig(R,m.walk*0.55,m.moving,m.swing,false,dt,false,(m.speedNow||0)>4);""",
  """    if(R.legL){
      if(R.g.visible||R.model) animRig(R,m.walk*0.55,m.moving,m.swing,false,dt,false,(m.speedNow||0)>4); else rigEase(R,m.moving,dt,(m.speedNow||0)>4);""")
# what a figure carries from frame to frame (its stride's strength, the swim's share, the head's nod) eases on while it is
# hidden, as animRig0 eases it; all else in a pose is worked out afresh from the walk's phase and the clock
r("""function animRig0(R,walk,moving,swing,climb,dt,swim,run){""", """function rigEase(R,moving,dt,run){ const k=Math.min(1,dt*8); R.amt=lerp(R.amt,moving?(run?1.3:1):0,k); R.swimK=lerp(R.swimK,0,Math.min(1,dt*4)); R.head.rotation.x=lerp(R.head.rotation.x,-(run?0.1:0.03)*R.amt,k); }
function animRig0(R,walk,moving,swing,climb,dt,swim,run){""")
