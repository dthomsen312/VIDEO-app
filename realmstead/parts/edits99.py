# edits99: people out of the camera's view not drawn or posed (the owner, 20 December: "It's literally unplayable because it's
# so choppy and so laggy ... It needs to play smooth as possible"). Every person within 34 m of the camera is drawn as their
# jointed figure (past it, a far glimpse), posed each frame (`animRig`) and walked by three.js bone by bone (some 40 bones a
# figure) for its matrices, the picture's list and the shadow picture's, whether the camera looks at them or away; and under
# each of the twelve nearest, who wear the artist's models, their own figure stood on, never drawn (only its body hidden,
# `pplLend`), posed and walked all the same. Now, in the frame's loop over the people, after the models are picked and before
# anyone is posed, a figure whose body and shadow cannot reach the view, or whose person wears a model, is hidden for the frame
# (`VCUL`, `vculOut`; `rig.vc` 1 or 2): not posed (its stride and nod eased on, as edits51 does for those out of sight), not
# walked, not drawn. Its body is taken as a ball of 2.6 m about a point a metre over its feet, its shadow as that ball swept
# down the sun's rays to 30 m under its feet (as edits76 sweeps a model's), tried against the view's six planes. The far
# glimpses, the soft patches under people and the models' pick are worked out earlier in the frame with each figure as farFolk
# shows it, so none of them changes; farFolk shows it afresh each frame of play. And a tool given to someone wearing a model
# goes into the model's hand (it hung from the hidden figure's), and a tool taken away is taken from whichever hand holds it
# (from a model's it stayed on, and went with the model to the next person to wear it).

r("const shSphere=new THREE.Sphere();",
  """// (edits99) a jointed figure drawn near whose body and shadow cannot reach the camera's view is hidden for the frame, as is
// the figure under an artist's model: `on` (tests compare with it off), `n` hidden this frame, the sun's rays `L` and how
// steeply they fall `dn` (from the frame's own sun, set before the people are posed), the body's ball `R` and how far under
// its feet its shadow is followed `FLOOR`
const VCUL={on:true,n:0,L:new THREE.Vector3(0,-1,0),dn:1,R:2.6,FLOOR:30};
function vculFrame(){ const L=VCUL.L.subVectors(sun.target.position,sun.position).normalize(); VCUL.dn=Math.max(0.05,-L.y); VCUL.n=0; }
// can neither the figure (a ball of R about a point a metre over its feet: a spear held upright, a sleeper lying and the
// picture's shift of under a pixel all inside it) nor its shadow (that ball swept down the sun's rays to FLOOR under its feet,
// when it casts one) reach the view? (all of the sweep outside one of the view's planes by more than R)
function vculOut(R){ const p=R.g.position, x=p.x, y=p.y+1, z=p.z, r=VCUL.R, P=frustum.planes, L=VCUL.L, T=R.sh!==false?Math.min(400,(1+r+VCUL.FLOOR)/VCUL.dn):0;
  for(let i=0;i<6;i++){ const q=P[i], n=q.normal, a=n.x*x+n.y*y+n.z*z+q.constant; if(a<-r&&a+T*(n.x*L.x+n.y*L.y+n.z*L.z)<-r) return true; }
  return false; }
const shSphere=new THREE.Sphere();""")

r("pplPick(dt);   // (v148) the nearest townsfolk get the artist-made figures",
  "pplPick(dt);   // (v148) the nearest townsfolk get the artist-made figures\n  vculFrame();")

r("      if(R.g.visible||R.model) animRig(R,m.walk*0.55,m.moving,m.swing,false,dt,false,(m.speedNow||0)>4); else rigEase(R,m.moving,dt,(m.speedNow||0)>4);",
  """      // (edits99) hidden for the frame if it wears a model or neither it nor its shadow can reach the view (farFolk shows it
      // afresh each frame of play, before the models are picked and the soft patches laid; off play nothing is hidden so)
      if(R.vc){ R.vc=0; if(!player) R.g.visible=true; }
      if(player&&VCUL.on&&R.g.visible&&!R.model){ const v=m.ppl?2:vculOut(R)?1:0; if(v){ R.vc=v; R.g.visible=false; VCUL.n++; } }
      if(R.g.visible||R.model) animRig(R,m.walk*0.55,m.moving,m.swing,false,dt,false,(m.speedNow||0)>4); else rigEase(R,m.moving,dt,(m.speedNow||0)>4);""")

# a tool taken from whichever hand holds it; one given to someone wearing a model into the model's hand
r("m.rig.handR.remove(m.toolMesh); m.toolMesh=null;", "if(m.toolMesh.parent) m.toolMesh.parent.remove(m.toolMesh); m.toolMesh=null;", 2)
r("m.toolMesh=new THREE.Mesh(RG[tk],vcMat); m.rig.handR.add(m.toolMesh);", "m.toolMesh=new THREE.Mesh(RG[tk],vcMat); (m.ppl?m.ppl.handR:m.rig.handR).add(m.toolMesh);")

r("window.realmstead={vnormGen,", "window.realmstead={VCUL,vnormGen,")
