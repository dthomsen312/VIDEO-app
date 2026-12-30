# edits207: names you can read, whole and as sharp as the screen (parts/plates.js); clean edges and calmer lamplight
r("const PLATES={pool:[],on:[],t:0,px:1e9,pz:1e9,tex:new Map(),fw:new THREE.Vector3()};","const PLATES={pool:[],on:[],t:0,px:1e9,pz:1e9,tex:new Map(),fw:new THREE.Vector3()};\n"+rd('plates.js'))
r("sp=PLATES.pool[i]=new THREE.Sprite(new THREE.SpriteMaterial({transparent:true,depthWrite:false,toneMapped:false})); sp.renderOrder=6; }\n    if(sp.parent!==scene) scene.add(sp);","sp=PLATES.pool[i]=plateSprite(); }\n    { const S=POST.on?PLSC:scene; if(sp.parent!==S) S.add(sp); }")
r("  if(!taa){ fxPass(postFinal,null); if(CLK.f) clkTo(null); return; }","  if(!taa){ fxPass(postFinal,null); platesDraw(); if(CLK.f) clkTo(null); return; }")
r("fxShow.uniforms.fr.value=N%32; fxPass(fxShow,null); if(CLK.f) clkTo(null);","fxShow.uniforms.fr.value=N%32; fxPass(fxShow,null); platesDraw(); if(CLK.f) clkTo(null);")
