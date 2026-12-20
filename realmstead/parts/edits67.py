# edits67: no new shaders in play (the owner, 20 December: "It's literally unplayable because it's so choppy and so laggy ...
# It needs to play smooth as possible"). A shader the graphics card has not drawn with is made the first time something is
# drawn with it, and the frame waits for it (on a laptop's graphics a twentieth to a seventh of a second each). edits59 made
# the opening's shaders behind the loading card, but the first town one came to still made five or six (seed 4242: the towns'
# shadow, people's tools, the trampled ground, the name plates; a bigger town's details fading in), the land round it more (the
# far land, birds, a tree seen through, the caves' caps, crystals, rocks and pools), and three.js unmakes a shader once every
# material drawn with it is thrown away, so each time the signposts were made again (every 20 s while a new world's roads are
# laid) their boards' shader was made again. Every shader made is kept now, and a stand-in for each of those kinds of thing is
# drawn behind the loading card, in the picture and the shadow picture, with every pass of the picture's development
# (tests/play/shaders.test.mjs).
r("""function prewarm(){ if(window.__noDraw||!running) return; const t0=performance.now();
  try{ if(POST.on) postTargets(); const rt=renderer.getRenderTarget(); renderer.setRenderTarget(POST.on?POST.rt:null); renderer.compile(scene,camera); renderer.setRenderTarget(rt); render(0.001); render(0.001); }
  catch(e){ console.error(e); }
  PROF.warm=performance.now()-t0; }""",
"""// (edits67) a stand-in for each kind of thing the first minutes of play bring that may not be in the scene at the start, drawn
// with the very material the game draws that kind with (or one made as the game makes it), as the same kind of object (an
// instanced mesh where the game's are instanced): a town's walls and their shadow, a town's details fading in, the far land,
// people's tools, birds, the trampled ground, the signposts and their boards, a tree seen through, the caves' caps, crystals,
// rocks and pools, the name plates. Too small to see, at the camera, drawn whatever the camera sees.
const WARM={list:null};
function warmKinds(){
  if(WARM.list) return WARM.list;
  const g=new THREE.BufferGeometry(); g.setAttribute('position',new THREE.Float32BufferAttribute([0,0,0,0.001,0,0,0,0.001,0],3));
  g.setAttribute('normal',new THREE.Float32BufferAttribute([0,0,1,0,0,1,0,0,1],3)); g.setAttribute('uv',new THREE.Float32BufferAttribute([0,0,1,0,0,1],2));
  g.setAttribute('color',new THREE.Float32BufferAttribute([1,1,1,1,1,1,1,1,1],3));   // a shader for colours at the corners is keyed by whether they carry an alpha: three of them, as the game's do
  const tex=new THREE.DataTexture(new Uint8Array([255,255,255,255]),1,1); tex.needsUpdate=true;
  const L=[], mesh=m=>{ const o=new THREE.Mesh(g,m); L.push(o); return o; }, inst=m=>{ const o=new THREE.InstancedMesh(g,m,1); L.push(o); return o; };
  mesh(cityMat).customDepthMaterial=cityDepthMat; mesh(detailMat(1)).customDepthMaterial=cityDepthMat;
  mesh(FARL.mat); mesh(wingMat); inst(rock23); mesh(birdMat); mesh(FOOT_MAT[0]); mesh(signPostMat); mesh(new THREE.MeshLambertMaterial({map:tex}));
  mesh(ghostPool[0].mt); inst(capM23); inst(crysMat23[0]); mesh(pool23);
  L.push(new THREE.Sprite(new THREE.SpriteMaterial({transparent:true,depthWrite:false,toneMapped:false,map:tex})));
  for(const o of L){ o.frustumCulled=false; o.castShadow=true; o.receiveShadow=true; }
  return WARM.list=L;
}
// (edits67) three.js unmakes a shader once every material drawn with it is thrown away, and the next thing of that kind makes it
// again: every shader made is kept now, for the whole visit (a few dozen; each is small)
function pinShaders(){ const P=renderer.info.programs; for(let i=0;i<P.length;i++){ const p=P[i]; if(!p._pin){ p._pin=1; p.usedTimes++; } } }
function prewarm(){ if(window.__noDraw||!running) return; const t0=performance.now();
  const kinds=warmKinds(); for(const o of kinds){ o.position.copy(camera.position); scene.add(o); }
  try{ if(POST.on) postTargets(); const rt=renderer.getRenderTarget(); renderer.setRenderTarget(POST.on?POST.rt:null); renderer.compile(scene,camera);
    for(const m of [fxCopy,fxAO,fxAOB,fxTAA,fxDown,fxUp,postFinal]){ postQuad.material=m; renderer.compile(postScene,postCam); }   // (edits67) every pass of the picture's development, whichever the drawing size uses now
    renderer.setRenderTarget(rt); render(0.001); render(0.001); }
  catch(e){ console.error(e); }
  for(const o of kinds) scene.remove(o);
  pinShaders(); PROF.warm=performance.now()-t0; }""")
r("""  const mapOpen=!$('mapview').hidden; if(!mapOpen||(mapFrameN=(mapFrameN+1)%3)===0) renderFrame(dl,dusk); rtMark('draw');""",
  """  const mapOpen=!$('mapview').hidden; if(!mapOpen||(mapFrameN=(mapFrameN+1)%3)===0){ renderFrame(dl,dusk); pinShaders(); } rtMark('draw');""")
