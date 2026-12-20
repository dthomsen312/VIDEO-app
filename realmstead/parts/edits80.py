# edits80: the people's gear drawn in a draw for each shape (the owner, 20 December: "It's literally unplayable because it's
# so choppy and so laggy ... It needs to play smooth as possible").
#
# What the artist's people carry (a soldier's spear, shield and helm, a worker's tool, the ruler's crown, a friend's tools)
# hangs from their hands, spine and head, each piece a mesh of its own with a material of its own: in the nearest town of
# seed 4242 18 draws in the picture and 19 in the shadow picture, a few dozen triangles each. Now, while the scene is drawn
# for the camera (`scene.onBeforeRender`: after three.js has worked out every matrix, before it lists what to draw), every
# shown piece is written as an instance of one drawing for its shape (`GEAR`: one InstancedMesh for each geometry, kind,
# and casting and taking of shadows; the plain-coloured pieces, each a material of its own colour, take one white material
# and their colour as the instance's), and hidden for that picture; after it (`renderer.render`'s wrapper) the pieces show
# again and the drawings hide. A shape is drawn in the picture while one of its pieces is in the camera's view (three.js does
# not cull an instanced drawing piece by piece: all its pieces go through, a few dozen small ones), and in the shadow picture
# whenever a piece of it casts a shadow (one out of view can shade what is in it). A piece with things hung from it, drawn in
# front of others, or mirrored keeps a draw of its own.

# (after the picture's wrapper of edits79)
r("{ const SM=renderer.shadowMap, R2=SM.render; SM.render=function(l,s,c){ pplPicUnswap(); return R2.call(this,l,s,c); }; }",
  """{ const SM=renderer.shadowMap, R2=SM.render; SM.render=function(l,s,c){ pplPicUnswap(); return R2.call(this,l,s,c); }; }
// (edits80) the people's gear drawn in a draw for each shape: each shown piece an instance of its shape's drawing for the
// camera's picture and its shadow picture, the piece itself hidden meanwhile
const GEAR={on:true,sets:new Map(),hid:[],live:[],colMat:toonMat({color:'#ffffff'}),pick:[F=>F.handR,F=>F.handL,F=>F.spineA,F=>F.headA],fr:new THREE.Frustum(),m4:new THREE.Matrix4(),sp:new THREE.Sphere()};
GEAR.KEYS=['shininess','transparent','opacity','side','vertexColors','flatShading','wireframe','alphaTest','depthTest','depthWrite','polygonOffset','fog','blending','visible','toneMapped','dithering','colorWrite','skinning','morphTargets','morphNormals','onBeforeCompile','customProgramCacheKey','clippingPlanes'];
GEAR.MAPS=['map','lightMap','aoMap','emissiveMap','bumpMap','normalMap','displacementMap','specularMap','alphaMap','envMap'];
// what a piece can be drawn as: the game's colours-at-the-corners clay ('vc'), or the clay look in one colour ('col', as
// GEAR.colMat in all but its colour); null keeps it drawn on its own
function gearKind(o){ if(!o.isMesh||o.isSkinnedMesh||o.isInstancedMesh||o.children.length||o.renderOrder!==0||o.onBeforeRender!==THREE.Object3D.prototype.onBeforeRender) return null;
  const m=o.material; if(m===vcMat) return 'vc'; if(!m||!m.isMeshPhongMaterial||Array.isArray(m)) return null;
  const C=GEAR.colMat; for(const k of GEAR.KEYS) if(m[k]!==C[k]) return null; for(const k of GEAR.MAPS) if(m[k]) return null;
  if(m.emissive.getHex()!==C.emissive.getHex()||m.specular.getHex()!==C.specular.getHex()) return null;
  return 'col'; }
function gearSet(key,o,k,cap,old){ const I=new THREE.InstancedMesh(o.geometry,k==='vc'?vcMat:GEAR.colMat,cap);
  I.frustumCulled=false; I.castShadow=o.castShadow; I.receiveShadow=o.receiveShadow; I.matrixAutoUpdate=false; I.userData.gear=true;
  I.instanceMatrix.setUsage(THREE.DynamicDrawUsage); I.instanceColor=new THREE.InstancedBufferAttribute(k==='col'?new Float32Array(cap*3):new Float32Array(cap*3).fill(1),3); if(k==='col') I.instanceColor.setUsage(THREE.DynamicDrawUsage);
  const e={mesh:I,n:0,cap,k,idle:0,pic:false};
  if(old){ I.instanceMatrix.array.set(old.mesh.instanceMatrix.array.subarray(0,old.n*16)); if(k==='col') I.instanceColor.array.set(old.mesh.instanceColor.array.subarray(0,old.n*3)); e.n=old.n; e.pic=old.pic;
    scene.remove(old.mesh); old.mesh.dispose(); }
  I.count=0; I.visible=false; scene.add(I); GEAR.sets.set(key,e); return e; }
function gearAdd(o,k){
  if(o.matrixWorld.determinant()<0) return;   // (an instance cannot turn its faces as a mirrored piece's are turned)
  const key=o.geometry.id*8+(k==='vc'?0:4)+(o.castShadow?2:0)+(o.receiveShadow?1:0);
  let e=GEAR.sets.get(key); if(!e) e=gearSet(key,o,k,16); else if(e.n>=e.cap) e=gearSet(key,o,k,e.cap*2,e);
  const I=e.mesh; I.instanceMatrix.array.set(o.matrixWorld.elements,e.n*16); if(k==='col') o.material.color.toArray(I.instanceColor.array,e.n*3);
  if(!e.pic){ const g=o.geometry; if(!g.boundingSphere) g.computeBoundingSphere(); if(GEAR.fr.intersectsSphere(GEAR.sp.copy(g.boundingSphere).applyMatrix4(o.matrixWorld))) e.pic=true; }   // (one in the camera's view: the shape is drawn in the picture)
  e.n++; o.visible=false; GEAR.hid.push(o); }
function gearScan(o){ const C=o.children; for(let i=0;i<C.length;i++){ const c=C[i]; if(!c.visible) continue; const k=gearKind(c); if(k) gearAdd(c,k); else if(c.children.length) gearScan(c); } }
function gearBefore(){ const S=GEAR.sets; for(const e of S.values()){ e.n=0; e.pic=false; }
  GEAR.m4.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse); GEAR.fr.setFromProjectionMatrix(GEAR.m4);
  for(const F of SHP.rigs){ const g=F.g, M=F.mesh; if(!F.model||!g.parent||!g.visible||!M.visible) continue;
    let on=true; for(let p=g.parent;p&&p!==scene;p=p.parent) if(!p.visible){ on=false; break; } if(!on) continue;   // (one ridden or carried, under another group)
    for(let i=0;i<4;i++){ const a=GEAR.pick[i](F); if(!a||!a.visible||!a.children.length) continue;
      let ok=true; for(let p=a.parent;p&&p!==M;p=p.parent) if(!p.visible){ ok=false; break; } if(ok) gearScan(a); } }
  for(const [key,e] of S){ const I=e.mesh; I.count=e.n;
    if(e.n){ e.idle=0; I.visible=e.pic; I.instanceMatrix.needsUpdate=true; if(e.k==='col') I.instanceColor.needsUpdate=true; GEAR.live.push(I); }
    else if(++e.idle>1800){ scene.remove(I); I.dispose(); S.delete(key); } } }   // (a shape no one has carried for a while)
// (the shadow picture is drawn after the picture's list is made: every shape with a piece that casts a shadow is drawn in it,
// in view or not; a shadow from out of view can fall in it)
{ const SM=renderer.shadowMap, R3=SM.render; SM.render=function(l,s,c){ const L=GEAR.live; for(let i=0;i<L.length;i++) if(L[i].castShadow) L[i].visible=true; return R3.call(this,l,s,c); }; }
function gearAfter(){ const H=GEAR.hid, L=GEAR.live; for(let i=0;i<H.length;i++) H[i].visible=true; H.length=0; for(let i=0;i<L.length;i++) L[i].visible=false; L.length=0; }
scene.onBeforeRender=function(r,s,c){ if(GEAR.on&&c===camera) try{ gearBefore(); }catch(e){ GEAR.on=false; gearAfter(); console.error(e); } };   // (should it ever fail, the gear is drawn as before)
{ const RR=renderer.render; renderer.render=function(scn,cam){ try{ return RR.call(this,scn,cam); } finally{ if(GEAR.hid.length||GEAR.live.length) gearAfter(); } }; }""")

# behind the loading card: the two drawings' shaders made (the clay with colours at the corners, and in one colour with the
# instance's colour)
r("mesh(FARL.mat); mesh(wingMat); inst(wingMat); inst(rock23); inst(birdMat);",
  "mesh(FARL.mat); mesh(wingMat); inst(wingMat); inst(rock23); inst(birdMat); inst(vcMat).instanceColor=new THREE.InstancedBufferAttribute(new Float32Array([1,1,1]),3); inst(GEAR.colMat).instanceColor=new THREE.InstancedBufferAttribute(new Float32Array([1,1,1]),3);")

r("PPL_POOL,SHP,PLOD,PPLA,", "PPL_POOL,SHP,PLOD,PPLA,GEAR,")
