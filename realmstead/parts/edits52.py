# edits52: signposts drawn only near (the owner, 20 December: "It's literally unplayable because it's so choppy and so
# laggy"; the frame study of that day). Every junction's signpost in the world was drawn wherever it stood in the 3.6 km
# view: 39 posts and 160 boards, each board a draw of its own, 34% of the drawing at a town square and 46% at a great
# city's gate, 191 of 199 over 500 m off. A board cannot be read past about 30 m: those within 150 m of the camera are
# drawn, looked at twice a second (signCull) and as soon as a new set takes the old one's place.
r("""let signWait=0, signJob=null;
function signpostTick(dt){ if(signJob){""", """let signWait=0, signJob=null, signSeen=0;
function signCull(now){
  if(!signGroup||(now!==undefined&&now-signSeen<500)) return; signSeen=performance.now();
  const cx=camera.position.x, cz=camera.position.z;
  for(const o of signGroup.children){ const dx=o.position.x-cx, dz=o.position.z-cz, v=dx*dx+dz*dz<22500; if(o.visible!==v) o.visible=v; }
}
function signpostTick(dt){ signCull(performance.now()); if(signJob){""")
r("""  if(grp){ signGroup=grp; scene.add(grp); grp.userData.n=boards; grp.userData.posts=posts; }""",
  """  if(grp){ signGroup=grp; signCull(); scene.add(grp); grp.userData.n=boards; grp.userData.posts=posts; }""")
