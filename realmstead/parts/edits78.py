# edits78: the birds drawn in two draws however many fly (the owner, 20 December: "It's literally unplayable because it's
# so choppy and so laggy ... It needs to play smooth as possible").
#
# Each bird was three meshes in the scene (its body and a mesh for each wing, under a group), so the two flocks that circle
# overhead most of the day, three to six birds each, were up to 36 draws a frame, a few pixels each: each draw costs the
# same setting up of the graphics card whatever it covers. Now every bird's body is one instance of one mesh and every wing
# one instance of another (`BIRDS`, `birdsDraw`, at the end of `updateBirds`): a bird is still a group of three placed and
# turned as before (`b.g`, `b.wl`, `b.wr`, plain objects out of the scene), its matrices worked out from them each frame and
# written into the two meshes. Two draws, drawn only while a bird flies; the same picture.

r("""    const g=new THREE.Group(); const b=new THREE.Mesh(birdBody,birdMat); g.add(b);
    const wl=new THREE.Mesh(wingGeo,wingMat), wr=new THREE.Mesh(wingGeo,wingMat); wr.rotation.y=Math.PI; g.add(wl); g.add(wr);
    scene.add(g); fl.birds.push(""",
  """    // (edits78) a bird is placed and turned as a group of its body and two wings, out of the scene, drawn by birdsDraw
    const g=new THREE.Object3D();
    const wl=new THREE.Object3D(), wr=new THREE.Object3D(); wr.rotation.y=Math.PI; g.add(wl); g.add(wr);
    fl.birds.push(""")
r("""function updateBirds(dt,t){
  if(!player) return;""",
  """// (edits78) every bird's body one instance of one mesh, every wing one of another: two draws however many fly
const BIRDS={max:0,body:null,wings:null};
function birdsMesh(need){
  if(BIRDS.body&&need<=BIRDS.max){ if(!BIRDS.body.parent){ scene.add(BIRDS.body); scene.add(BIRDS.wings); } return; }
  if(BIRDS.body){ scene.remove(BIRDS.body); scene.remove(BIRDS.wings); BIRDS.body.dispose(); BIRDS.wings.dispose(); }
  const max=Math.max(24,need*2), mk=(geo,mat,n)=>{ const m=new THREE.InstancedMesh(geo,mat,n); m.count=0; m.visible=false;
    m.frustumCulled=false; m.instanceMatrix.setUsage(THREE.DynamicDrawUsage); scene.add(m); return m; };
  BIRDS.max=max; BIRDS.body=mk(birdBody,birdMat,max); BIRDS.wings=mk(wingGeo,wingMat,2*max);
}
function birdsDraw(){
  let n=0; for(const fl of flocks) n+=fl.birds.length;
  birdsMesh(n);
  const B=BIRDS.body, W=BIRDS.wings; let i=0;
  for(const fl of flocks) for(const b of fl.birds){
    b.g.updateMatrixWorld(true);   // (out of the scene: the group's world is its own matrix, each wing's under it)
    B.setMatrixAt(i,b.g.matrixWorld); W.setMatrixAt(2*i,b.wl.matrixWorld); W.setMatrixAt(2*i+1,b.wr.matrixWorld); i++;
  }
  B.count=n; W.count=2*n; B.visible=W.visible=n>0;
  if(n){ B.instanceMatrix.needsUpdate=true; W.instanceMatrix.needsUpdate=true; }
}
function updateBirds(dt,t){
  if(!player){ birdsDraw(); return; }""")
r("""  if(day&&flocks.length<2&&Math.random()<dt*0.2) spawnFlock();
}""",
  """  if(day&&flocks.length<2&&Math.random()<dt*0.2) spawnFlock();
  birdsDraw();
}""")
# (the stand-ins that make the birds' shaders behind the loading card: as instanced meshes now, as the game draws them)
r("mesh(FARL.mat); mesh(wingMat); inst(rock23); mesh(birdMat);",
  "mesh(FARL.mat); mesh(wingMat); inst(wingMat); inst(rock23); inst(birdMat);")
