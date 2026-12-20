# edits76: the artist's people's shadows drawn only where they can be seen, each body in one draw (the owner, 20 December:
# "It's literally unplayable because it's so choppy and so laggy ... It needs to play smooth as possible").
#
# A model's body is four to six parts (18,800 to 31,600 triangles), each part a draw of its own in the shadow picture, and
# every model shown was drawn into it, those behind the camera too: in the nearest town of seed 4242 the people were
# 254,000 of the shadow picture's 463,000 triangles and 64 of its 155 draws. While the shadow picture is drawn for the
# camera's picture, a model whose shadow cannot fall in the camera's view is left out of it (with what it holds and
# wears), and the rest draw their bodies in one draw (two for a soldier whose hair is hidden under the helm). The camera's
# picture is the same to the pixel.

r("function makeModelRig(key,o){ o=o||{}; if(!pplInit()) return null;",
  "// (edits76) the artist's people's shadows drawn only where they can be seen, each body in one draw. A model whose\n"
  "// shadow cannot fall in the camera's view is left out of the shadow picture while it is drawn for the camera's picture\n"
  "// (`SHP`, round `renderer.shadowMap.render`): its bounds (the body's sphere, as three.js culls it, and 1.2 m for what it\n"
  "// carries) swept along the light to 30 m under its feet miss the view (`shpSees`). Nothing the camera shows can be shaded\n"
  "// by it: all it shows is in the view, and a person in view is kept, for it shades itself. The rest draw their bodies in\n"
  "// one draw (`shpGeo`: the body's own buffers, its shown parts in runs; the depth picture draws every part alike, all\n"
  "// front-sided, none see-through or cut out), two for a soldier whose hair is hidden under the helm. (Should the scene be\n"
  "// drawn some day from a second camera that uses the shadows, a mirror for the water, this is to be done for its view too)\n"
  "const SHP={on:true,rigs:new Set(),hid:[],swp:[],fr:new THREE.Frustum(),m4:new THREE.Matrix4(),L:new THREE.Vector3(),c:new THREE.Vector3(),cut:0,one:0,FLOOR:30,PAD:1.2};\n"
  "function shpAdd(F){ SHP.rigs.add(F); return F; }\n"
  "// the body's buffers drawn as its shown parts in runs: one geometry for each body and each way of showing its parts,\n"
  "// sharing the body's buffers (nothing more is sent to the graphics card); a part whose side differs starts a run of its own\n"
  "function shpGeo(M){ const G=M.geometry, mats=M.material; let key=0; for(let i=0;i<mats.length;i++){ const m=mats[i]; key+=((m&&m.visible?1:0)+2*(m?m.side:0))*Math.pow(8,i); }\n"
  "  const S=G.userData.shp||(G.userData.shp={}); let g=S[key]; if(g) return g;\n"
  "  g=new THREE.BufferGeometry(); for(const k in G.attributes) g.setAttribute(k,G.attributes[k]); g.setIndex(G.index); g.boundingSphere=G.boundingSphere; g.boundingBox=G.boundingBox;\n"
  "  let run=null; for(const gr of G.groups){ const m=mats[gr.materialIndex]; if(!m||!m.visible){ run=null; continue; }\n"
  "    if(run&&run.start+run.count===gr.start&&mats[run.materialIndex].side===m.side) run.count+=gr.count; else g.groups.push(run={start:gr.start,count:gr.count,materialIndex:gr.materialIndex}); }\n"
  "  return S[key]=g; }\n"
  "// does the shadow of a ball of radius r about (x,y,z), cast along L for T metres, touch the camera's view? (if both ends of\n"
  "// the sweep lie outside one of the view's planes by more than r, all of it does)\n"
  "function shpSees(x,y,z,r,L,T){ const P=SHP.fr.planes;\n"
  "  for(let i=0;i<6;i++){ const p=P[i], n=p.normal, a=n.x*x+n.y*y+n.z*z+p.constant; if(a<-r&&a+T*(n.x*L.x+n.y*L.y+n.z*L.z)<-r) return false; }\n"
  "  return true; }\n"
  "function shpBefore(){\n"
  "  SHP.m4.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse); SHP.fr.setFromProjectionMatrix(SHP.m4);\n"
  "  const L=SHP.L.subVectors(sun.target.position,sun.position).normalize(), dn=Math.max(0.05,-L.y), c=SHP.c;\n"
  "  for(const F of SHP.rigs){ const g=F.g, M=F.mesh;\n"
  "    if(!g.parent){ SHP.rigs.delete(F); continue; }   // (dropped from the pool)\n"
  "    if(!g.visible||!M.visible||!M.castShadow) continue;\n"
  "    const bs=M.geometry.boundingSphere, e=M.matrixWorld.elements; c.copy(bs.center).applyMatrix4(M.matrixWorld);\n"
  "    const s=Math.sqrt(Math.max(e[0]*e[0]+e[1]*e[1]+e[2]*e[2],e[4]*e[4]+e[5]*e[5]+e[6]*e[6],e[8]*e[8]+e[9]*e[9]+e[10]*e[10])), r=bs.radius*s+SHP.PAD, T=Math.min(400,(c.y+r-(e[13]-SHP.FLOOR))/dn);\n"
  "    if(!shpSees(c.x,c.y,c.z,r,L,T)){ g.visible=false; SHP.hid.push(g); SHP.cut++; continue; }\n"
  "    if(Array.isArray(M.material)&&M.geometry.groups.length>1){ SHP.swp.push(M,M.geometry); M.geometry=shpGeo(M); SHP.one++; } } }\n"
  "function shpAfter(){ const H=SHP.hid, W=SHP.swp; for(let i=0;i<H.length;i++) H[i].visible=true; H.length=0; for(let i=0;i<W.length;i+=2) W[i].geometry=W[i+1]; W.length=0; }\n"
  "{ const SM=renderer.shadowMap, R0=SM.render;\n"
  "  SM.render=function(lights,scn,cam){\n"
  "    if(!SHP.on||!SM.enabled||!SM.needsUpdate&&!SM.autoUpdate||cam!==camera||!lights.length) return R0.call(this,lights,scn,cam);\n"
  "    shpBefore(); try{ return R0.call(this,lights,scn,cam); } finally{ shpAfter(); } }; }\n"
  "function makeModelRig(key,o){ o=o||{}; if(!pplInit()) return null;")
r("  return {g,mesh,slots:{},mat:mats,model:M,", "  return shpAdd({g,mesh,slots:{},mat:mats,model:M,")
r("cape:null,phase:0,amt:0,swimK:0};", "cape:null,phase:0,amt:0,swimK:0});")
# for the tests
r("PPL_POOL,", "PPL_POOL,SHP,")
