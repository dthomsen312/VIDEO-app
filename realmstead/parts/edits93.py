# edits93: an animal's figure made once for its kind, coat and variety (the owner, 20 December: "It's literally unplayable because
# it's so choppy and so laggy ... It needs to play smooth as possible"). Each animal that appears (about one every 1.6 s walking on
# seed 4242) built its whole figure afresh (`makeAnimal`, `SkinB.build`: every point of every part placed, turned and coloured, 0.3
# to 1.1 ms), though the figure is the same for the same kind, coat and variety, and none was ever let go: each figure drawn stayed
# on the graphics card for the rest of the visit (an animal's figure is never repainted or changed after it is made; only people's
# are, `rigColor`). Now an animal's figure's shape is kept by its kind, coat and variety (`SKINGEO`, `build(mat,key)`) and taken
# again for the next of the same (its slots too, which no one changes); its bones, skeleton and mesh are its own as before.

r("SkinB.prototype.build=function(mat){\n",
  "// (edits93) a figure's shape kept by its key (an animal's kind, coat and variety) and taken again for the next of the same\n"
  "const SKINGEO=new Map();\n"
  "SkinB.prototype.build=function(mat,key){\n"
  "  const had=key!==undefined?SKINGEO.get(key):null;\n"
  "  if(had){ const mesh=new THREE.SkinnedMesh(had.geo,mat||rigMat); mesh.castShadow=true; mesh.receiveShadow=true; mesh.add(this.list[0]); mesh.updateMatrixWorld(true); mesh.bind(new THREE.Skeleton(this.list)); return {mesh,slots:had.slots}; }\n")
r("  return {mesh,slots};\n",
  "  if(key!==undefined) SKINGEO.set(key,{geo,slots});\n"
  "  return {mesh,slots};\n")
r("  const {mesh,slots}=B.build(), g=new THREE.Group(); g.add(mesh); scene.add(g);",
  "  const {mesh,slots}=B.build(undefined,'a|'+kind+'|'+(coat||'')+'|'+(VARIANTS[kind]||[]).indexOf(V)), g=new THREE.Group(); g.add(mesh); scene.add(g);")
