# edits77: the artist's people drawn with fewer triangles where the eye cannot tell (the owner, 20 December: "It's literally
# unplayable because it's so choppy and so laggy ... It needs to play smooth as possible").
#
# A body is 18,800 to 31,600 triangles, drawn whole at every distance: a townsperson 15 m off, some 50 pixels tall in a
# picture 540 rows high, was 20,000 triangles, a few hundred to each row it covers, every corner moved by its skeleton on
# the graphics card. In the nearest town of seed 4242 the people were 141,000 of the picture's 712,000 triangles. Each body
# now has two simpler levels (parts/peoplelod.js, made by art-tools/peoplelod.mjs: the body's own corners, skin and
# pictures, its parts simplified each on its own with their edges held), within 0.7 cm and 3 cm of the body as made, about
# a quarter and an eighth of its triangles. A model is drawn at the simplest level whose error comes to at most a pixel of
# the picture at its distance (`pplLodTick`, before each picture: the drawing's height, the camera's field and zoom, so a
# smaller drawing size takes the simpler levels nearer), and into the shadow picture at the simplest whose error is under
# three quarters of a texel of it.

# (the pack's line stands as @@PACK@@ until the build puts it back at the end)
r('@@PACK@@', '@@PACK@@\n<script id="people-lod">' + rd('peoplelod.js') + '</script>')
r("    for(const k in P.bodies) PEOPLE.bodies[k]=pplBody(P.bodies[k]);",
  "    for(const k in P.bodies){ PEOPLE.bodies[k]=pplBody(P.bodies[k]); pplLodMake(k,PEOPLE.bodies[k]); }")
r("function pplClip(c,names){",
  "// (edits77) a body's simpler levels (window.PEOPLE_LOD): each a geometry over the body's own buffers with its own index\n"
  "// list and parts; B.lod[0] is the body as made, B.lodE each level's error in metres at the body's own size\n"
  "function pplLodMake(k,B){ const D=window.PEOPLE_LOD&&window.PEOPLE_LOD[k]; B.lod=[B.geo]; B.lodE=[0]; if(!D) return;\n"
  "  for(const l of D){ const g=new THREE.BufferGeometry(); for(const a in B.geo.attributes) g.setAttribute(a,B.geo.attributes[a]);\n"
  "    g.setIndex(new THREE.BufferAttribute(pplB64(l.i,l.i32?Uint32Array:Uint16Array),1)); l.g.forEach((q,i)=>g.addGroup(q[0],q[1],i));\n"
  "    g.boundingSphere=B.geo.boundingSphere; B.lod.push(g); B.lodE.push(l.e); } }\n"
  "function pplClip(c,names){")
# the level for the picture, before each picture is drawn
r("  if(window.__noDraw) return;\n  wallCull();", "  if(window.__noDraw) return;\n  pplLodTick(); wallCull();")
# shadows: the simplest level under three quarters of a texel of the shadow picture
r("function shpGeo(M){ const G=M.geometry, mats=M.material;", "function shpGeo(M,G){ G=G||M.geometry; const mats=M.material;")
r("    if(Array.isArray(M.material)&&M.geometry.groups.length>1){ SHP.swp.push(M,M.geometry); M.geometry=shpGeo(M); SHP.one++; } } }",
  "    if(Array.isArray(M.material)){ const G=pplLodShadow(F,s); if(G.groups.length>1||G!==M.geometry){ SHP.swp.push(M,M.geometry); M.geometry=shpGeo(M,G); SHP.one++; } } } }")
r("function shpAfter(){",
  "// (edits77) the artist's people drawn at the simplest level whose error comes to at most `px` pixels of the picture at its\n"
  "// distance (the nearest of the body taken as half a metre nearer than its middle; a simpler level only when it comes to\n"
  "// under 0.85 of that, so one at the edge does not switch to and fro), and into the shadow picture at the simplest whose\n"
  "// error is under `shK` of a texel of it\n"
  "const PLOD={on:true,px:1,shK:0.75,c:new THREE.Vector3()};\n"
  "function pplLodTick(){ const H=renderer.domElement.height, k=H*camera.zoom/(2*Math.tan(camera.fov*Math.PI/360)), c=PLOD.c, cp=camera.position;\n"
  "  for(const F of SHP.rigs){ const M=F.mesh, B=F.model&&F.model.B, g=F.g; if(!B||!B.lod||!g.visible||!M.visible) continue;\n"
  "    // (where it stands this frame: its group is placed before the picture, its matrices only while it is drawn; one ridden\n"
  "    // or carried, under another group, by its matrices of the frame before)\n"
  "    let L=0; if(PLOD.on&&B.lod.length>1){ const s=M.scale.x; if(g.parent===scene) c.set(g.position.x,g.position.y+0.9*s,g.position.z); else { c.setFromMatrixPosition(M.matrixWorld); c.y+=0.9*s; }\n"
  "      const d=Math.max(0.1,c.distanceTo(cp)-0.5), cur=F.lodL||0;\n"
  "      for(let l=B.lod.length-1;l>0;l--){ if(B.lodE[l]*s*k/d<=PLOD.px*(l>cur?0.85:1)){ L=l; break; } } }\n"
  "    F.lodL=L; if(M.geometry!==B.lod[L]) M.geometry=B.lod[L]; } }\n"
  "function pplLodShadow(F,s){ const M=F.mesh, B=F.model&&F.model.B; if(!PLOD.on||!B||!B.lod||B.lod.length<2) return M.geometry;\n"
  "  const SC=sun.shadow.camera, tx=(SC.right-SC.left)/sun.shadow.mapSize.x;\n"
  "  for(let l=B.lod.length-1;l>0;l--) if(B.lodE[l]*s<=PLOD.shK*tx) return B.lod[l];\n"
  "  return M.geometry; }\n"
  "function shpAfter(){")
# for the tests
r("PPL_POOL,SHP,", "PPL_POOL,SHP,PLOD,pplLodTick,pplInit,")
